// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Draws the drive. The road isn't really three-dimensional. Each piece of it is a flat strip, and the only sum is
// this one: whatever is twice as far away is half as large. The pieces are drawn from near to far, a row of dots at a
// time, and never over what's there already, so a hill hides what's behind it. What stands on the road is drawn
// afterward, from far to near.

import { makeGates, makePage, makePlace } from '../../content/art/places.js';
import { LIGHTS } from '../../content/colors.js';
import { ROUTE } from '../../content/course.js';
import { HALF_ROAD, PAGES, TOP_MPH, TOP_SPEED } from '../drive.js';
import { heightAt, PIECE } from '../road.js';
import { wrap } from './letters.js';
import { color, Dots, HEIGHT, WIDTH } from './screen.js';
import { layStrip, makeSkies } from './sky.js';
import { sprite } from './sprites.js';

const DASH = 186; // the dashboard begins here
const HORIZON = 84;
const LENS = 160; // how much the lens takes in: more is narrower
const EYE = 1113; // how high the camera is
const VAN_AT = 1818; // how far in front of it the van is, which is where a picture has its own size
const FAR = 150; // pieces
const BAND = 4; // pieces to a stripe
const EYES_APART = 5; // dots, for the paper glasses

export class View {
  constructor() {
    this.screen = new Dots(WIDTH, HEIGHT);
    this.skies = makeSkies();
    this.page = makePage();
    this.gates = makeGates();
    this.places = new Map();
    this.heading = 0;
    this.isForGlasses = false;
    this.other = new Dots(WIDTH, HEIGHT);
  }

  #placeOf(what) {
    if (!this.places.has(what)) this.places.set(what, makePlace(what));
    return this.places.get(what);
  }

  /** The background turns with the road. Call it once for each step, however often that's drawn. */
  turn(drive, seconds) {
    this.heading += drive.here.bend * (drive.speed / TOP_SPEED) * 34 * seconds;
  }

  draw(drive, { clock, words, isStill, line, station }) {
    if (!this.isForGlasses) {
      this.#drawWorld(this.screen, drive, 0, clock, isStill);
    } else {
      this.#drawWorld(this.screen, drive, -1, clock, isStill);
      this.#drawWorld(this.other, drive, 1, clock, isStill);
      this.#mixForGlasses();
    }
    this.#drawDash(drive, station);
    this.#drawClock(drive);
    if (line) this.#drawNavigator(line, clock, isStill);
    if (words) this.#drawWords(words);
    return this.screen;
  }

  /** The left eye gets the red of its picture, and the right eye gets the green and the blue of its own. */
  #mixForGlasses() {
    const left = this.screen.dots;
    const right = this.other.dots;
    const gray = (dot) =>
      ((dot & 255) * 77 + ((dot >> 8) & 255) * 150 + ((dot >> 16) & 255) * 29) >> 8;
    for (let index = 0; index < DASH * WIDTH; index++) {
      const cyan = gray(right[index]);
      left[index] = ((255 << 24) | (cyan << 16) | (cyan << 8) | gray(left[index])) >>> 0;
    }
  }

  #drawWorld(screen, drive, eye, clock, isStill) {
    const { road, distance } = drive;
    const first = Math.floor(distance / PIECE);
    const into = (distance % PIECE) / PIECE;
    const vanGround = heightAt(road, distance + VAN_AT);
    const eyeHeight = EYE + vanGround;
    const light = LIGHTS[drive.here.light];

    const slope = heightAt(road, distance + VAN_AT * 6) - vanGround;
    const horizon = HORIZON;
    for (const [strip, share] of this.skies[drive.here.light]) {
      layStrip(
        screen,
        strip,
        this.heading * share + eye * EYES_APART * -0.5,
        14 + slope * 0.004 * share,
        DASH,
      );
    }

    // From near to far.
    const seen = [];
    let floor = DASH;
    let bendX = 0;
    let bendDX = -road.pieces[Math.min(first, road.pieces.length - 1)].bend * into;
    let before;
    for (let step = 0; step <= FAR; step++) {
      const piece = road.pieces[first + step];
      if (!piece) break;
      const z = Math.max(1, (step - into) * PIECE);
      const scale = LENS / z;
      const spot = {
        z,
        scale,
        x:
          WIDTH / 2 +
          (bendX - drive.side * HALF_ROAD) * scale +
          eye * EYES_APART * 0.5 * (1 - VAN_AT / Math.max(z, VAN_AT / 3)),
        y: horizon + (eyeHeight - piece.height) * scale,
        half: HALF_ROAD * scale,
        index: first + step,
        piece,
      };
      bendX += bendDX;
      bendDX += piece.bend;
      if (before && before.z > EYE / 5) floor = this.#drawPiece(screen, light, before, spot, floor);
      spot.floor = floor;
      seen.push(spot);
      before = spot;
    }
    this.#drawThings(screen, drive, seen, clock, isStill);
    this.#drawVan(screen, drive, clock, isStill);
  }

  /** One piece of road, and the grass beside it. Returns the row where the next one has to stop. */
  #drawPiece(screen, light, near, far, floor) {
    const top = Math.max(0, Math.ceil(far.y));
    if (top >= floor) return floor;
    const odd = Math.floor(near.index / BAND) & 1;
    const grass = color(light.grass[odd]);
    const road = color(light.road[odd]);
    const curb = color(light.curb[odd]);
    const line = color(light.line);
    for (let y = Math.min(floor, Math.ceil(near.y)) - 1; y >= top; y--) {
      const part = (near.y - y) / Math.max(0.001, near.y - far.y);
      const x = near.x + (far.x - near.x) * part;
      const half = near.half + (far.half - near.half) * part;
      screen.row(y, 0, WIDTH, grass);
      screen.row(y, x - half * 1.07, x + half * 1.07, curb);
      screen.row(y, x - half, x + half, road);
      if (odd) {
        const wide = Math.max(1, half * 0.02);
        for (const lane of [-0.33, 0.33])
          screen.row(y, x + half * lane - wide / 2, x + half * lane + wide / 2, line);
      }
    }
    return Math.min(floor, top);
  }

  #drawThings(screen, drive, seen, clock, isStill) {
    const start = drive.distance;
    const moving = [
      ...drive.cars.map((car) => ({ at: car.at + VAN_AT, side: car.side, picture: sprite(car.what) })),
      ...(drive.rival ? [{ at: drive.rival.at + VAN_AT, side: drive.rival.side, picture: sprite(`early${Math.sign(Math.round(drive.rival.lean * 4))}`) }] : []),
      ...drive.loose.map((page) => ({ at: page.at + VAN_AT, side: page.side, picture: this.page, lift: isStill ? 6 : 6 + Math.sin(clock * 7 + page.at) * 5 })),
    ].filter(({ at }) => at > start && at < start + FAR * PIECE); // prettier-ignore

    for (let step = seen.length - 1; step > 1; step--) {
      const spot = seen[step];
      const near = seen[step - 1];
      // Nothing stands closer than the van, or it would cover it.
      const scale = VAN_AT / spot.z;
      if (scale < 2.4) {
        for (const [place, { what, side }] of spot.piece.things.entries()) {
          const pictures = this.#placeOf(what);
          const picture = pictures[(Math.floor(spot.index / 7) + place) % pictures.length];
          screen.stamp(picture, spot.x + side * spot.half, spot.y + 1, scale, near.floor);
        }
        if (spot.piece.gate)
          screen.stamp(this.gates[spot.piece.gate], spot.x, spot.y + 1, scale * 1.02, near.floor);
      }
      for (const thing of moving) {
        if (thing.at < start + near.z || thing.at >= start + spot.z) continue;
        const z = thing.at - start;
        const part = (z - near.z) / (spot.z - near.z);
        const x = near.x + (spot.x - near.x) * part;
        const y = near.y + (spot.y - near.y) * part;
        const size = VAN_AT / z;
        if (size < 1.7)
          screen.stamp(
            thing.picture,
            x + thing.side * HALF_ROAD * (LENS / z),
            y + 1 - (thing.lift ?? 0) * size,
            size,
            near.floor,
          );
      }
    }
  }

  #drawVan(screen, drive, clock, isStill) {
    const lean = Math.max(-2, Math.min(2, Math.round(drive.drift * 1.7)));
    const share = drive.speed / TOP_SPEED;
    const rough = Math.abs(drive.side) > 1.05 ? 3 : 1;
    const bounce =
      isStill || share < 0.05
        ? 0
        : Math.round(Math.abs(Math.sin(clock * 17 * (0.4 + share))) * rough * share);
    const wobble =
      drive.shaken > 0 && !isStill ? Math.round(Math.sin(clock * 40) * drive.shaken * 4) : 0;
    const bottom = HORIZON + (EYE * LENS) / VAN_AT + 2;
    for (let row = 0; row < 4; row++)
      screen.row(Math.round(bottom) - 2 + row, 160 - 34 + row, 160 + 34 - row, color('111'));
    screen.stamp(sprite(`van${lean}`), WIDTH / 2 + wobble, bottom - bounce, 1);
  }

  /** The dashboard, with the return on it. */
  #drawDash(drive, station = '') {
    const { screen } = this;
    const { papers } = drive;
    screen.box(0, DASH, WIDTH, HEIGHT - DASH, color('321'));
    screen.box(0, DASH, WIDTH, 1, color('001'));
    screen.box(0, DASH + 1, WIDTH, 2, color('543'));
    screen.box(0, DASH + 3, WIDTH, 13, color('432'));
    screen.box(0, DASH + 16, WIDTH, 1, color('210'));

    // The return, as thick as it still is.
    const x = Math.round(160 + papers.at * 138);
    for (let page = 0; page < papers.left; page++) {
      const nudge = ((page * 7) % 5) - 2;
      screen.box(
        x - 16 + nudge,
        DASH + 12 - page,
        32,
        2,
        color(page === papers.left - 1 ? '777' : page % 2 ? '556' : '667'),
      );
    }
    if (papers.left) {
      screen.box(x - 11, DASH + 12 - papers.left + 1, 22, 1, color('225'));
      if (Math.abs(papers.at) > 0.72)
        screen.centered('!', x, DASH - 9, color('770'), { edge: color('001') });
    }

    const mph = Math.round((drive.speed / TOP_SPEED) * TOP_MPH);
    screen.text(`${mph}`.padStart(2), 8, DASH + 20, color('774'), { size: 2 });
    screen.text('MPH', 34, DASH + 27, color('654'));
    screen.text(
      `PAGES ${papers.left}/${PAGES}`,
      248,
      DASH + 24,
      color(papers.left < 5 ? '740' : '776'),
    );
    // The radio, and how far it still is.
    screen.box(76, DASH + 18, 160, 11, color('111'));
    screen.centered(station, 156, DASH + 20, color('463'));
    screen.box(76, DASH + 32, 160, 3, color('110'));
    screen.box(76, DASH + 32, Math.round(160 * drive.progress), 3, color('774'));
    for (let leg = 1; leg <= ROUTE.length; leg++)
      screen.box(75 + Math.round((160 * leg) / ROUTE.length), DASH + 31, 2, 5, color('776'));
  }

  /** S.N.A.I.L. looks in from the corner, and says it. */
  #drawNavigator({ text, mood }, clock, isStill) {
    const { screen } = this;
    const face = sprite(`face-${mood}`);
    const nod = isStill ? 0 : Math.round(Math.sin(clock * 9));
    screen.box(4, 4, 60, 60, color('001'));
    screen.box(5, 5, 58, 58, color('245'));
    screen.stamp(face, 34, 63 + nod, 1, 63);
    const lines = wrap(text, 16);
    const wide = Math.max(...lines.map((line) => line.length)) * 6 + 7;
    screen.box(4, 66, wide + 2, lines.length * 9 + 6, color('001'));
    screen.box(5, 67, wide, lines.length * 9 + 4, color('776'));
    for (const [row, line] of lines.entries()) screen.text(line, 9, 70 + row * 9, color('112'));
  }

  #drawClock({ time }) {
    const { screen } = this;
    const left = Math.ceil(time);
    screen.centered('CLOSES IN', 160, 6, color('777'), { edge: color('001') });
    screen.centered(`${left}`, 160, 16, color(left <= 10 ? '740' : '775'), {
      size: 3,
      edge: color('001'),
    });
  }

  #drawWords({ kind, lines, small }) {
    const { screen } = this;
    const edge = color('001');
    if (kind === 'over') this.#shade();
    const most = kind === 'over' ? 26 : 25;
    let y = kind === 'over' ? 60 : 68;
    for (const line of lines.flatMap((line) => wrap(line, most))) {
      screen.centered(line, 160, y, color('774'), { size: 2, edge });
      y += 19;
    }
    for (const line of (small ?? []).flatMap((line) => wrap(line, 48))) {
      screen.centered(line, 160, y + 3, color('777'), { edge });
      y += 12;
    }
  }

  #shade() {
    shade(this.screen, DASH);
  }
}

/** Darkens every other dot of the upper `rows`, so that words can be read. */
export function shade(screen, rows = HEIGHT) {
  const dark = color('002');
  for (let y = 0; y < rows; y++)
    for (let x = y & 1; x < WIDTH; x += 2) screen.dots[y * WIDTH + x] = dark;
}
