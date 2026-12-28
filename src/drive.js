// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The rules: the van, the papers on its dashboard, everybody else, and the clock. Nothing here knows how any of it
// is drawn or heard, so the tests can play the whole game without a screen.

import { LEGS, ROUTE } from '../content/course.js';
import { THINGS } from '../content/words.js';
import { makeDice } from './dice.js';
import { HALF_ROAD, PIECE, Road } from './road.js';

export const PAGES = 12;
export const TOP_SPEED = 60 * PIECE; // a second
/** Whoever can't see a car coming meets more of them, so their clock is slower. */
export const BY_EAR = 0.75;
export const TOP_MPH = 74; // downhill, says the brochure

// A couch has a great deal of weight and very little opinion. What you ask for arrives late.
const GAS = TOP_SPEED / 5.5;
const BRAKE = TOP_SPEED / 1.7;
const COAST = TOP_SPEED / 9;
const GRASS = TOP_SPEED / 2.2;
const GRASS_SPEED = TOP_SPEED * 0.3;
const TURN = 1.75; // roads a second, at full speed
const LAG = 5; // how quickly the van does as it's told
const PULL = 0.27; // how hard a bend pushes you outward

const SLIDE = 2.3; // how readily the papers slide
const STICK = 2.6; // and how soon they stop

// How wide things are where you'd hit them, against half the road.
const VAN_WIDTH = 0.4;
const WIDTHS = {
  sedan: 0.4, mattress: 0.4, wagon: 0.4, hatchback: 0.38, pickup: 0.4, beetle: 0.34, bus: 0.48, truck: 0.46,
  duck: 0.56, cake: 0.56, pencil: 0.44, tubas: 0.54, clowns: 0.38, mayor: 0.46, early: 0.42,
}; // prettier-ignore
const SOLID = {
  tree: 0.2, autumn: 0.2, pine: 0.2, house: 1.1, shop: 1, lamp: 0.1, mailbox: 0.12, sign: 0.15, board: 0.5, postoffice: 1.5, townhall: 1.2,
  barrier: 0.3, digger: 0.6, snail: 0.7, diner: 1.1, station: 1, motel: 1.2, barn: 1.1, gazebo: 0.9,
}; // prettier-ignore
/** What you can drive right through, and then own. */
const FOR_SALE = { sale: 0.5, rack: 0.4 };

const PARADE_SPEED = TOP_SPEED * 0.13;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export class Drive {
  constructor(seed = 1) {
    this.road = new Road();
    this.dice = makeDice(seed);
    this.distance = 0;
    this.side = 0; // -1 and 1 are the edges of the road
    this.drift = 0; // how fast it's moving sideways
    this.speed = 0;
    this.leg = 0;
    this.legStarts = [];
    this.route = [];
    this.papers = { at: 0, drift: 0, left: PAGES, wait: 0 };
    this.loose = []; // the pages that are out on the road
    this.bought = [];
    this.cars = [];
    this.rival = undefined;
    this.hurry = 1; // how fast the clock goes: BY_EAR for whoever drives by ear
    this.isHoliday = false; // these four belong to src/cheats.js
    this.isStuck = false;
    this.isDucks = false;
    this.isCheated = false;
    this.state = 'driving'; // or 'late', or 'done'
    this.shaken = 0;
    this.happened = []; // since the last time that somebody looked
    this.#addLeg(ROUTE[0]);
    this.#addLeg(ROUTE[1]);
    this.time = LEGS[ROUTE[0]].seconds;
  }

  /** Every page is back, and none will ever move again. */
  stickPapers() {
    this.isStuck = true;
    Object.assign(this.papers, { at: 0, drift: 0, left: PAGES });
    this.loose = [];
  }

  /** Whoever is on the road is a duck, and so is whoever comes later. */
  callDucks() {
    this.isDucks = true;
    for (const car of this.cars) car.what = 'duck';
  }

  /** She's here. */
  callRival() {
    if (this.rival) return;
    this.rival = {
      what: 'early',
      at: this.distance + PIECE * 3,
      side: -0.75,
      speed: TOP_SPEED,
      lean: 0,
    };
    this.happened.push({ what: 'rival' });
  }

  #addLeg(name) {
    const { stretches, others, parade = [] } = LEGS[name];
    const start = this.road.add(stretches);
    this.legStarts.push(start);
    this.route.push(name);
    const end = this.road.gates.at(-1);
    const first = start + (this.route.length === 1 ? 90 : 20);
    for (const [what, pace, count] of others) {
      for (let one = 0; one < count; one++) {
        this.cars.push({
          what,
          at: (first + this.dice() * (end - first - 60)) * PIECE,
          side: [-0.62, 0, 0.62][Math.floor(this.dice() * 3)],
          speed: TOP_SPEED * pace * (0.85 + this.dice() * 0.3),
        });
      }
    }
    // The parade waits for you, or you would only see the end of it.
    for (const [what, side, at] of parade) {
      this.cars.push({
        what,
        side,
        at: (start + at) * PIECE,
        speed: PARADE_SPEED,
        waitsUntil: (start + at - 170) * PIECE,
      });
    }
    if (this.isDucks) this.callDucks();
  }

  get here() {
    return this.road.pieces[
      Math.min(this.road.pieces.length - 1, Math.floor(this.distance / PIECE))
    ];
  }

  /** One small step. `keys` has `left`, `right`, `gas` and `brake`. */
  step(seconds, keys) {
    const stopped = this.state !== 'driving';
    this.#steer(seconds, stopped ? {} : keys);
    this.#goFaster(seconds, stopped ? { brake: true } : keys);
    const before = this.distance;
    this.distance = Math.min(this.distance + this.speed * seconds, this.road.length - PIECE * 160);
    this.#moveCars(seconds);
    this.#moveRival(seconds);
    this.shaken = Math.max(0, this.shaken - seconds);
    if (stopped) return;
    this.#slidePapers(seconds);
    this.#hitThings(before);
    this.#meetPages(before);
    this.#passGates(before);
    if (!this.isHoliday) this.time -= seconds * this.hurry;
    if (this.time <= 0 && this.state === 'driving') {
      this.time = 0;
      this.state = 'late';
      this.happened.push({ what: 'late' });
    }
  }

  #steer(seconds, { left, right }) {
    const share = this.speed / TOP_SPEED;
    const wanted = ((right ? 1 : 0) - (left ? 1 : 0)) * TURN * Math.min(1, share * 1.6);
    this.drift += (wanted - this.drift) * Math.min(1, LAG * seconds);
    this.side += (this.drift - this.here.bend * PULL * share * share) * seconds;
    this.side = clamp(this.side, -2.3, 2.3);
  }

  #goFaster(seconds, { gas, brake }) {
    const climb = this.#slope();
    if (brake) this.speed -= BRAKE * seconds;
    else if (gas) this.speed += (GAS * (1.05 - 0.75 * (this.speed / TOP_SPEED)) - climb) * seconds;
    else this.speed -= (COAST + climb) * seconds;
    if (Math.abs(this.side) > 1.05 && this.speed > GRASS_SPEED) this.speed -= GRASS * seconds;
    this.speed = clamp(this.speed, 0, TOP_SPEED);
  }

  /** It's a heavy van. It notices hills. */
  #slope() {
    const index = Math.min(this.road.pieces.length - 2, Math.floor(this.distance / PIECE));
    const rise = this.road.pieces[index + 1].height - this.road.pieces[index].height;
    return (rise / PIECE) * TOP_SPEED * 0.4;
  }

  #slidePapers(seconds) {
    if (this.isStuck) return;
    const { papers } = this;
    const share = this.speed / TOP_SPEED;
    // They go wherever the van is not going: outward in a bend, and away from where you steer.
    const push = -(this.here.bend / 6) * share * share - this.drift * share * 0.42;
    papers.drift += (push * SLIDE - papers.drift * STICK) * seconds;
    papers.at += papers.drift * seconds;
    papers.at -= papers.at * 0.55 * seconds; // the dashboard is a little hollow
    papers.wait = Math.max(0, papers.wait - seconds);
    if (Math.abs(papers.at) < 1) return;
    const side = Math.sign(papers.at);
    papers.at = side * 0.97;
    papers.drift = -side * 0.5;
    if (papers.wait === 0) this.#losePage(side);
  }

  #losePage(side) {
    const { papers } = this;
    if (papers.left === 0 || this.isStuck) return;
    papers.left--;
    papers.wait = 1.3;
    // The wind takes it ahead of you, so there's a chance to get it back.
    this.loose.push({
      at: this.distance + PIECE * (70 + this.dice() * 30),
      side: clamp(this.side + side * 0.2 + (this.dice() - 0.5) * 0.9, -0.8, 0.8),
    });
    this.happened.push({ what: 'lost', side });
  }

  #moveCars(seconds) {
    for (const car of this.cars) {
      if (car.waitsUntil > this.distance) continue;
      car.at += car.speed * seconds;
      const ahead = car.at - this.distance;
      // They would rather not. Whoever is slow and right in front of you moves over a little. A parade doesn't.
      if (
        !car.waitsUntil &&
        ahead > 0 &&
        ahead < PIECE * 14 &&
        Math.abs(car.side - this.side) < 0.3
      ) {
        car.side = clamp(
          car.side + Math.sign(car.side - this.side || 1) * 0.12 * seconds,
          -0.72,
          0.72,
        );
      }
    }
  }

  /**
   * The lady in white. She stays just ahead, and drifts over to wherever you are, without ever seeming to notice you.
   * Near the end she stops being polite and simply drives.
   */
  #moveRival(seconds) {
    const { rival } = this;
    if (!rival) return;
    const gap = rival.at - this.distance;
    const last = this.progressInLeg;
    const isLastLeg = this.leg === ROUTE.length - 1;
    const wantedGap = PIECE * (isLastLeg ? 22 - last * 18 : 24);
    const isRacing = isLastLeg && last > 0.72;
    const wanted = isRacing ? TOP_SPEED * 0.86 : this.speed + (wantedGap - gap) * 0.7;
    rival.speed +=
      (clamp(wanted, TOP_SPEED * 0.3, TOP_SPEED * 1.05) - rival.speed) * Math.min(1, 3 * seconds);
    rival.at += rival.speed * seconds;
    const move = clamp((this.side - rival.side) * 0.9, -0.34, 0.34);
    rival.lean = gap > 0 ? move : 0;
    rival.side = clamp(rival.side + rival.lean * seconds, -0.75, 0.75);
  }

  #hitThings(before) {
    this.#driveThroughTheSale(before);
    if (this.shaken > 0) return;
    for (const car of [...this.cars, ...(this.rival ? [this.rival] : [])]) {
      const gap = car.at - this.distance;
      const touching = Math.abs(car.side - this.side) < (WIDTHS[car.what] + VAN_WIDTH) / 2;
      if (gap < 0 || gap > PIECE * 1.6 || !touching || this.speed <= car.speed) continue;
      this.speed = car.speed * (car.waitsUntil ? 0.9 : 0.55);
      this.#bump(car.what, 1);
      return;
    }
    this.#thingsPassed(before, ({ what, side }) => {
      const kind = what.split(':')[0];
      if (
        this.shaken > 0 ||
        !SOLID[kind] ||
        Math.abs(side - this.side) > (SOLID[kind] + VAN_WIDTH) / 2
      )
        return;
      this.speed *= kind === 'barrier' ? 0.45 : 0.15;
      this.side += Math.sign(this.side - side || -this.side) * 0.25;
      this.#bump(kind, kind === 'barrier' ? 1 : 2);
    });
  }

  #thingsPassed(before, meet) {
    for (
      let piece = Math.floor(before / PIECE) + 1;
      piece <= Math.floor(this.distance / PIECE);
      piece++
    ) {
      for (const thing of this.road.pieces[piece]?.things ?? [])
        meet(thing, this.road.pieces[piece]);
    }
  }

  #driveThroughTheSale(before) {
    this.#thingsPassed(before, (thing, piece) => {
      const wide = FOR_SALE[thing.what];
      if (!wide || Math.abs(thing.side - this.side) > (wide + VAN_WIDTH) / 2) return;
      piece.things = piece.things.filter((other) => other !== thing);
      this.speed *= 0.82;
      const bought = THINGS[this.bought.length % THINGS.length];
      this.bought.push(bought);
      this.happened.push({ what: 'bought', bought });
    });
  }

  #bump(into, pages) {
    this.shaken = 0.9;
    this.happened.push({ what: 'bump', into });
    for (let page = 0; page < pages; page++) this.#losePage(this.dice() < 0.5 ? -1 : 1);
  }

  #meetPages(before) {
    this.loose = this.loose.filter((page) => {
      if (page.at > this.distance) return true;
      if (page.at < before - PIECE) return false;
      if (Math.abs(page.side - this.side) > 0.42) return false;
      this.papers.left++;
      this.happened.push({ what: 'back' });
      return false;
    });
  }

  #passGates(before) {
    const next = this.road.gates[this.leg];
    if (next === undefined || this.distance < next * PIECE || before >= next * PIECE) return;
    if (this.road.pieces[next].gate === 'end') {
      this.state = 'done';
      this.happened.push({ what: 'done' });
      return;
    }
    this.leg++;
    const choice = ROUTE[this.leg];
    let chosen;
    if (Array.isArray(choice)) {
      chosen = this.side < 0 ? choice[0] : choice[1];
      this.#addLeg(chosen);
    }
    const after = ROUTE[this.leg + 1];
    if (after && !Array.isArray(after)) this.#addLeg(after);
    const leg = LEGS[this.route[this.leg]];
    this.time += leg.seconds;
    this.happened.push({
      what: 'granted',
      more: leg.seconds,
      number: this.leg - 1,
      isLast: this.leg === ROUTE.length - 1,
      chosen,
    });
    if (leg.rival) this.callRival();
  }

  /** What happened since the last time this was asked. */
  news() {
    return this.happened.splice(0);
  }

  /** From 0 to 1, how much of this leg is behind you. */
  get progressInLeg() {
    const start = this.leg === 0 ? 0 : this.road.gates[this.leg - 1];
    return clamp((this.distance / PIECE - start) / (this.road.gates[this.leg] - start), 0, 1);
  }

  /** From 0, at home, to 1, at the post office. */
  get progress() {
    return this.state === 'done' ? 1 : (this.leg + this.progressInLeg) / ROUTE.length;
  }

  get beatRival() {
    return Boolean(this.rival) && this.rival.at < this.distance;
  }

  /** In dollars. Ten a page, two for each second left, fifty for being first, and you did buy those things. */
  get refund() {
    if (this.state !== 'done') return 0;
    const sum =
      this.papers.left * 10 +
      Math.floor(this.time) * 2 +
      (this.beatRival ? 50 : 0) -
      this.bought.length * 4;
    return Math.max(0, sum);
  }
}

export { HALF_ROAD };
