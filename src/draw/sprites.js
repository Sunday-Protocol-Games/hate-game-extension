// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Reads the pictures in content/art/sprites.js. 'A3.2B' is three dots of the first color, two that are clear, and one
// of the second color. It's called run-length encoding, and it's about as old as pictures on screens.

import { SPRITES } from '../../content/art/sprites.js';
import { color, Dots } from './screen.js';
import { Pen } from './pen.js';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const read = new Map();

export function sprite(name) {
  if (!read.has(name)) read.set(name, readSprite(...SPRITES[name]));
  return read.get(name);
}

export function readSprite(width, height, colors, text) {
  const paints = colors.split(' ').map(color);
  const picture = new Pen(width, height);
  let at = 0;
  for (const [, letter, count] of text.matchAll(/([A-Za-z.])(\d*)/g)) {
    const end = at + Number(count || 1);
    if (letter !== '.') picture.dots.fill(paints[LETTERS.indexOf(letter)], at, end);
    at = end;
  }
  if (at !== width * height) throw new Error(`a picture has ${at} dots, and not ${width * height}`);
  return picture;
}

/** The same picture again, to write or draw on. */
export function copyOf(picture) {
  const copy = new Pen(picture.width, picture.height);
  copy.dots.set(picture.dots);
  return copy;
}

export { Dots };
