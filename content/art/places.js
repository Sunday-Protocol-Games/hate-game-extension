// Copyright 2027 Sunday Protocol Games

// What stands beside the road. Most of it is painted (sprites.js), and some of it has something written on it here. A
// sign or a board is made out of its own words: 'sign:SPEED LIMIT 25'.

import { wrap } from '../../src/draw/letters.js';
import { Pen } from '../../src/draw/pen.js';
import { color } from '../../src/draw/screen.js';
import { copyOf, sprite } from '../../src/draw/sprites.js';

/** A painted picture with words on its empty sign, whose middle is at x, y. */
function named(name, words, x, y, paint, size = 1) {
  const picture = copyOf(sprite(name));
  picture.centered(words, x, y - 3 * size, color(paint), { size });
  return picture;
}

/** A small sign on a post, in large letters, because it goes by quickly. */
function sign(words) {
  const lines = wrap(words, 8);
  const wide = Math.max(...lines.map((line) => line.length)) * 12 + 10;
  const high = lines.length * 18 + 8;
  const pen = new Pen(wide + 4, high + 40);
  pen
    .rect(wide / 2 - 1, high, 6, 39, '444')
    .rect(1, 1, wide, high, '777')
    .rect(3, 3, wide - 4, high - 4, '224')
    .rect(5, 5, wide - 8, high - 8, '777');
  for (const [row, line] of lines.entries())
    pen.centered(line, wide / 2 + 1, 7 + row * 18, color('112'), { size: 2 });
  return pen.outlined();
}

/** A billboard. Its lines are divided by |. */
function board(words) {
  const lines = words.split('|');
  const wide = Math.max(...lines.map((line) => line.length)) * 12 + 20;
  const high = lines.length * 20 + 18;
  const pen = new Pen(wide + 4, high + 52);
  pen
    .rect(24, high, 9, 51, '421')
    .rect(wide - 30, high, 9, 51, '421')
    .rect(1, 1, wide, high, '532')
    .rect(5, 5, wide - 8, high - 8, '774');
  for (const [row, line] of lines.entries())
    pen.centered(line, wide / 2 + 1, 12 + row * 20, color('401'), { size: 2 });
  return pen.outlined();
}

/** The one that hangs across the road at a checkpoint. */
function gate(words, paint, bar) {
  const pen = new Pen(360, 132);
  pen
    .rect(4, 10, 8, 121, '555')
    .rect(348, 10, 8, 121, '555')
    .rect(6, 10, 2, 121, '777')
    .rect(350, 10, 2, 121, '777');
  pen.rect(2, 8, 356, 32, bar).rect(5, 11, 350, 26, '776');
  pen.centered(words, 180, 17, color(paint), { size: 2 });
  return pen.outlined();
}

export const makeGates = () => ({
  true: gate('EXTENSION', '611', '611'),
  fork: gate('< SHORT FORM   LONG FORM >', '225', '225'),
  end: gate('POST OFFICE', '225', '611'),
});

export function makePage() {
  const pen = new Pen(30, 22);
  pen
    .shape(
      [
        [4, 3],
        [25, 1],
        [28, 17],
        [6, 20],
      ],
      '777',
    )
    .rect(9, 6, 12, 1, '225')
    .rect(9, 9, 15, 1, '445')
    .rect(10, 12, 14, 1, '445')
    .rect(10, 15, 8, 1, '445');
  return pen.outlined();
}

const MAKERS = {
  house: () => ['house', 'house2', 'house3'].map(sprite),
  shop: () => [
    named('shop', 'DEDUCTIONS & SON', 73, 51, '611'),
    named('shop2', 'SHOES, SINGLY', 71, 48, '131'),
    named('shop3', 'CAFE NEARLY', 81, 46, '225'),
  ],
  diner: () => [named('diner', 'EAT, PROBABLY', 88, 20, '611')],
  motel: () => [named('motel', 'VACANT-ISH', 92, 36, '611')],
  postoffice: () => [named('postoffice', 'POST OFFICE', 105, 74, '225', 2)],
}; // prettier-ignore

/** A list of pictures for `what`, to take turns with. */
export function makePlace(what) {
  const [kind, words] = what.split(':');
  if (kind === 'sign') return [sign(words)];
  if (kind === 'board') return [board(words)];
  return MAKERS[kind]?.() ?? [sprite(kind)];
}
