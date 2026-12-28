// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Draws pictures out of dots, with hard edges and no colors in between, as they were made by hand.

import { color, Dots } from './screen.js';

export class Pen extends Dots {
  rect(x, y, width, height, paint) {
    this.box(x, y, width, height, color(paint));
    return this;
  }

  oval(x, y, across, down, paint) {
    for (let row = -down; row <= down; row++) {
      const half = across * Math.sqrt(Math.max(0, 1 - (row / (down + 0.4)) ** 2));
      this.row(Math.round(y + row), x - half, x + half + 1, color(paint));
    }
    return this;
  }

  /** Fills the shape between the corners [x, y]. */
  shape(corners, paint) {
    const rows = corners.map(([, y]) => y);
    for (let y = Math.floor(Math.min(...rows)); y <= Math.max(...rows); y++) {
      const crossings = [];
      for (const [index, [x1, y1]] of corners.entries()) {
        const [x2, y2] = corners[(index + 1) % corners.length];
        if (y1 <= y + 0.5 !== y2 <= y + 0.5)
          crossings.push(x1 + ((y + 0.5 - y1) / (y2 - y1)) * (x2 - x1));
      }
      crossings.sort((a, b) => a - b);
      for (let pair = 0; pair + 1 < crossings.length; pair += 2) {
        this.row(y, crossings[pair], crossings[pair + 1], color(paint));
      }
    }
    return this;
  }

  write(words, x, y, paint, size = 1) {
    this.text(words, x, y, color(paint), { size });
    return this;
  }

  /** Every other dot of a box, which is how one got a color that wasn't there. */
  mist(x, y, width, height, paint) {
    for (let row = 0; row < height; row++) {
      for (let column = (y + row) & 1; column < width; column += 2)
        this.dot(x + column, y + row, color(paint));
    }
    return this;
  }

  /** Puts a dark line around whatever has been drawn. */
  outlined(paint = '001') {
    const line = color(paint);
    const before = this.dots.slice();
    const isFilled = (x, y) =>
      x >= 0 && y >= 0 && x < this.width && y < this.height && before[y * this.width + x];
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (before[y * this.width + x]) continue;
        if (isFilled(x - 1, y) || isFilled(x + 1, y) || isFilled(x, y - 1) || isFilled(x, y + 1))
          this.dot(x, y, line);
      }
    }
    return this;
  }
}
