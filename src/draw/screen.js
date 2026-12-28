// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The screen: 320 by 224 dots, and a color for each. Colors are written as in content/colors.js, '752', and kept as
// the number that a canvas wants.

import { eachBlock, LETTER_WIDTH } from './letters.js';

export const WIDTH = 320;
export const HEIGHT = 224;

const known = new Map();

export function color(name) {
  let value = known.get(name);
  if (value === undefined) {
    const [red, green, blue] = [...name].map((digit) => Math.round((Number(digit) * 255) / 7));
    value = ((255 << 24) | (blue << 16) | (green << 8) | red) >>> 0;
    known.set(name, value);
  }
  return value;
}

/** How bright a color is to the eye, from 0 to 1, as the accessibility guidelines work it out. */
export function brightness(name) {
  const [red, green, blue] = [...name].map((digit) => {
    const share = Number(digit) / 7;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** Any picture made of dots, the screen included. A dot that is 0 is clear. */
export class Dots {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.dots = new Uint32Array(width * height);
  }

  dot(x, y, paint) {
    if (x >= 0 && y >= 0 && x < this.width && y < this.height)
      this.dots[y * this.width + x] = paint;
  }

  /** A row of dots from `from` up to, not including, `to`. */
  row(y, from, to, paint) {
    if (y < 0 || y >= this.height) return;
    const start = Math.max(0, Math.round(from));
    const end = Math.min(this.width, Math.round(to));
    if (end > start) this.dots.fill(paint, y * this.width + start, y * this.width + end);
  }

  box(x, y, width, height, paint) {
    for (let row = 0; row < height; row++) this.row(y + row, x, x + width, paint);
  }

  text(words, x, y, paint, { size = 1, edge } = {}) {
    if (edge !== undefined) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [2, 2]]) this.text(words, x + dx, y + dy, edge, { size }); // prettier-ignore
    }
    eachBlock(words, (column, row) =>
      this.box(x + column * size, y + row * size, size, size, paint),
    );
  }

  centered(words, middle, y, paint, options = {}) {
    const wide = (words.length * LETTER_WIDTH - 1) * (options.size ?? 1);
    this.text(words, Math.round(middle - wide / 2), y, paint, options);
  }

  /** Another picture, standing on `bottom` with its middle at `x`, as large as `scale` makes it. */
  stamp(picture, x, bottom, scale, floor = this.height) {
    const width = picture.width * scale;
    const height = picture.height * scale;
    const left = Math.round(x - width / 2);
    const top = Math.round(bottom - height);
    const rows = Math.min(floor, Math.round(bottom), this.height);
    const from = Math.max(0, left);
    const to = Math.min(this.width, Math.round(left + width));
    if (to <= from) return;
    for (let y = Math.max(0, top); y < rows; y++) {
      const source = Math.min(picture.height - 1, Math.floor((y - top) / scale)) * picture.width;
      for (let at = from; at < to; at++) {
        const paint =
          picture.dots[source + Math.min(picture.width - 1, Math.floor((at - left) / scale))];
        if (paint) this.dots[y * this.width + at] = paint;
      }
    }
  }
}
