// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The two screens before the drive: who made it, and the title. EXTENSION flies in, on fire, and GRANTED is stamped on
// it. Then the van comes over the hill.

import { BEFORE, TITLE } from '../../content/words.js';
import { color, Dots, HEIGHT, WIDTH } from './screen.js';
import { layStrip } from './sky.js';
import { sprite } from './sprites.js';

export const STAMPED = 1.15; // seconds: when the stamp comes down, which is heard as well
const STILL = 20; // by then everything has arrived

const between = (value, low, high) => Math.min(1, Math.max(0, (value - low) / (high - low)));
const slowly = (part) => 1 - (1 - part) ** 3;

export function drawBefore(screen) {
  screen.dots.fill(color('001'));
  for (const [row, line] of BEFORE.entries()) {
    screen.centered(line, WIDTH / 2, 58 + row * 13, color(row < 2 ? '774' : '667'), { size: 1 });
  }
  screen.centered(TITLE.go, WIDTH / 2, 176, color('776'));
}

export function drawTitle(screen, skies, seconds, { isStill, best }) {
  const clock = isStill ? STILL : seconds;
  const flown = isStill ? 0 : clock * 110;
  for (const [strip, share] of skies.gold) layStrip(screen, strip, flown * share + 260, 6, HEIGHT);
  drawGround(screen, flown);

  // The van, once it has come over the hill, hangs in the air and rocks a little.
  const jump = slowly(between(clock, 1.5, 2.5));
  const rock = isStill ? 0 : Math.sin(clock * 2.1) * 3;
  const van = sprite('title-van');
  if (clock > 1.5) {
    screen.stamp(van, -110 + jump * 300, 262 - jump * 56 - Math.sin(jump * Math.PI) * 30 + rock, 1);
    if (!isStill) drawPages(screen, clock);
  }

  const word = sprite('title-extension');
  const stamp = sprite('title-granted');
  const slide = slowly(between(clock, 0.15, 0.8));
  const knocked = !isStill && clock > STAMPED && clock < STAMPED + 0.2 ? 2 : 0;
  screen.stamp(word, 158 - (1 - slide) * 300, 4 + word.height + knocked, 1);
  if (clock > STAMPED - 0.22) {
    const down = between(clock, STAMPED - 0.22, STAMPED);
    const scale = 1 + (1 - down) * 1.6;
    const middle = 50 + stamp.height / 2;
    screen.stamp(stamp, 160, middle + (stamp.height * scale) / 2 + knocked, scale);
  }

  screen.box(0, HEIGHT - 27, WIDTH, 27, color('001'));
  screen.centered(TITLE.when, WIDTH / 2, HEIGHT - 22, color('776'));
  // Slowly on and off, about once in a second and a half.
  const isShown = isStill || clock % 1.6 < 1.1;
  const low = clock % 8 > 4 && best ? TITLE.best(best) : TITLE.series;
  screen.centered(
    clock > 3 && !isShown ? '' : clock % 8 > 2 ? low : TITLE.go,
    WIDTH / 2,
    HEIGHT - 11,
    color('774'),
  );
}

function drawGround(screen, flown) {
  const top = HEIGHT - 66;
  for (let y = top; y < HEIGHT; y++) {
    const wide = 14 + (y - top) * 1.6;
    for (let x = 0; x < WIDTH; x++) {
      const stripe = Math.floor((x + flown * (0.9 + (y - top) * 0.03)) / (wide * 3)) & 1;
      screen.dots[y * WIDTH + x] = color(stripe ? '431' : '421');
    }
  }
  for (const [name, start, speed, bottom, scale] of [['autumn', 0, 1.3, top + 14, 0.5], ['pine', 190, 1.3, top + 12, 0.55], ['house', 420, 1.5, top + 22, 0.45], ['autumn', 260, 2.4, top + 48, 0.9], ['lamp', 40, 2.4, top + 46, 0.9]]) {
    const x = 460 - ((flown * speed + start) % 620);
    screen.stamp(sprite(name), x, bottom, scale);
  } // prettier-ignore
}

/** Pages out of the window, going past. */
function drawPages(screen, clock) {
  for (let page = 0; page < 5; page++) {
    const age = (clock * 0.7 + page * 0.21) % 1;
    const x = 96 - age * 150;
    const y = 150 + Math.sin(clock * 3 + page * 2) * 8 - age * 40 + page * 5;
    const wide = 6 + Math.round(Math.abs(Math.sin(clock * 5 + page)) * 5);
    screen.box(Math.round(x) - 1, Math.round(y) - 1, wide + 2, 9, color('001'));
    screen.box(Math.round(x), Math.round(y), wide, 7, color('777'));
    screen.box(Math.round(x) + 1, Math.round(y) + 2, Math.max(1, wide - 3), 1, color('445'));
  }
}

export { Dots };
