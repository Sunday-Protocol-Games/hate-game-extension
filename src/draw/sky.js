// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// What's behind the road: a sky in bands, clouds, hills and the town. Each lies on a strip that is wider than the
// screen and goes round, and the ones that are farther away move less.

import { LIGHTS } from '../../content/colors.js';
import { color, Dots, WIDTH } from './screen.js';
import { Pen } from './pen.js';

export const STRIP = 640;
const SKY_HEIGHT = 130;
const CHECKER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // which dots of a 4 by 4 go first

const ridge = (x, parts) => parts.reduce((sum, [times, tall, start]) => sum + Math.sin((x / STRIP) * Math.PI * 2 * times + start) * tall, 0); // prettier-ignore

function paintSky({ sky, sun, cloud, shade }) {
  const strip = new Pen(STRIP, SKY_HEIGHT);
  for (let y = 0; y < SKY_HEIGHT; y++) {
    const at = (y / SKY_HEIGHT) * (sky.length - 1);
    const band = Math.floor(at);
    for (let x = 0; x < STRIP; x++) {
      const later = (at - band) * 16 > CHECKER[(y & 3) * 4 + (x & 3)] + 0.5;
      strip.dot(x, y, color(sky[band + (later ? 1 : 0)]));
    }
  }
  strip.oval(430, 66, 15, 15, sun);
  for (const [x, y, size] of [
    [70, 30, 1],
    [230, 52, 0.7],
    [330, 22, 0.9],
    [545, 40, 1.1],
  ]) {
    for (const [paint, down] of [
      [shade, 3],
      [cloud, 0],
    ]) {
      strip.oval(x, y + down, 34 * size, 6 * size, paint).oval(x - 12 * size, y - 5 * size + down, 13 * size, 8 * size, paint).oval(x + 9 * size, y - 7 * size + down, 15 * size, 9 * size, paint); // prettier-ignore
    }
  }
  return strip;
}

function paintHills(paint, base, parts) {
  const strip = new Dots(STRIP, SKY_HEIGHT);
  for (let x = 0; x < STRIP; x++) {
    for (let y = Math.round(base - ridge(x, parts)); y < SKY_HEIGHT; y++)
      strip.dot(x, y, color(paint));
  }
  return strip;
}

function paintTown({ town, near }) {
  const strip = new Pen(STRIP, SKY_HEIGHT);
  for (const [x, wide, high] of [
    [90, 20, 12],
    [112, 14, 20],
    [128, 26, 9],
    [156, 12, 16],
    [400, 30, 10],
    [432, 16, 18],
    [450, 22, 12],
  ]) {
    strip.rect(x, 104 - high, wide, high + 12, town);
  }
  // A steeple, and the water tower, which has the town's name on it, too small to read.
  strip.rect(180, 84, 10, 30, town).shape(
    [
      [178, 84],
      [185, 66],
      [192, 84],
    ],
    town,
  );
  strip.oval(250, 72, 13, 8, town).rect(240, 78, 2, 34, town).rect(259, 78, 2, 34, town).rect(249, 78, 3, 34, town).rect(242, 72, 17, 1, near); // prettier-ignore
  return strip;
}

/** Everything behind the road, for each light. */
export function makeSkies() {
  return Object.fromEntries(
    Object.entries(LIGHTS).map(([name, light]) => [
      name,
      [
        [paintSky(light), 0.12],
        [paintHills(light.far, 94, [[2, 7, 1], [5, 4, 2], [9, 2, 0]]), 0.3],
        [paintTown(light), 0.5],
        [paintHills(light.near, 107, [[3, 3, 0], [7, 2, 1], [13, 1, 4]]), 0.75],
      ],
    ]),
  ); // prettier-ignore
}

/** Lays a strip behind everything, `turned` dots to the left, and `lift` dots up. */
export function layStrip(screen, strip, turned, lift, rows) {
  const start = ((Math.round(turned) % STRIP) + STRIP) % STRIP;
  for (let y = 0; y < rows; y++) {
    const from = Math.min(SKY_HEIGHT - 1, Math.max(0, y + Math.round(lift))) * STRIP;
    for (let x = 0; x < WIDTH; x++) {
      const paint = strip.dots[from + ((start + x) % STRIP)];
      if (paint) screen.dots[y * WIDTH + x] = paint;
    }
  }
}
