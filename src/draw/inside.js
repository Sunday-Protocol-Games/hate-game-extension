// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The end: the line, the clerk, and what she stamped.

import { INSIDE, RECEIPT } from '../../content/words.js';
import { wrap } from './letters.js';
import { color, HEIGHT, WIDTH } from './screen.js';
import { sprite } from './sprites.js';
import { shade } from './view.js';

const CLOCK = [149, 41]; // where it hangs on the wall
const HANDS = 23;

/** The scenes of an ending, in order. Each waits for a key, but for the line, which goes by itself. */
export function writeEnding(drive, all) {
  const { left: kept } = drive.papers;
  const scenes = [{ kind: 'line', seconds: 6 }];
  const says = (one) => scenes.push({ kind: 'clerk', ...one });
  if (kept === 0) says(INSIDE.nothing);
  else {
    says(INSIDE.counted(kept, all));
    if (kept === all) says(INSIDE.whole);
    else [INSIDE.missing, INSIDE.explained].forEach(says);
  }
  if (drive.bought.length) says(INSIDE.bought(drive.bought.slice(0, 3).join(', ')));
  says(drive.beatRival ? INSIDE.beaten : INSIDE.behind);
  scenes.push({ kind: 'receipt' });
  says(INSIDE.last);
  scenes.push({ kind: 'snail', says: INSIDE.snail });
  return scenes;
}

/** Which of the three lines about the line it is, `part` of the way through. */
export const lineAt = (part) => INSIDE.line[Math.min(2, Math.floor(part * 3))];

export function drawInside(screen, scene, seconds, results) {
  screen.stamp(sprite('room'), WIDTH / 2, HEIGHT, 1);
  if (scene.kind === 'line') {
    const part = Math.min(1, seconds / scene.seconds);
    drawClockHands(screen, 5 + part * 6.87);
    drawBox(screen, [lineAt(part)]);
    return;
  }
  drawClockHands(screen, 11.87);
  shade(screen);
  if (scene.kind === 'receipt') return drawReceipt(screen, seconds, results);
  if (scene.kind === 'snail') screen.stamp(sprite('face-proud'), WIDTH / 2, 164, 2.2);
  else screen.stamp(sprite(`clerk-${scene.mood}`), WIDTH / 2, 166, 1);
  drawBox(screen, wrap(scene.says, 48));
}

function drawBox(screen, lines) {
  screen.box(8, 166, WIDTH - 16, 50, color('776'));
  screen.box(10, 168, WIDTH - 20, 46, color('001'));
  const top = 192 - lines.length * 6;
  for (const [row, line] of lines.entries())
    screen.centered(line, WIDTH / 2, top + row * 12, color('776'));
}

function drawClockHands(screen, hours) {
  const hand = (turn, long, paint) => {
    const angle = turn * Math.PI * 2;
    for (let at = 0; at < long; at += 0.5) {
      const x = Math.round(CLOCK[0] + Math.sin(angle) * at);
      const y = Math.round(CLOCK[1] - Math.cos(angle) * at);
      screen.box(x, y, 2, 2, color(paint));
    }
  };
  hand(hours / 12, HANDS * 0.55, '001');
  hand(hours % 1, HANDS * 0.85, '001');
}

function drawReceipt(
  screen,
  seconds,
  { kept, all, spare, bought, beat, refund, isBest, isCheated },
) {
  const left = 60;
  screen.box(left - 2, 18, 204, 186, color('001'));
  screen.box(left, 20, 200, 182, color('776'));
  const ink = color('112');
  const row = (y, words, value) => {
    screen.text(words, left + 12, y, ink);
    screen.text(value, left + 188 - value.length * 6, y, ink);
    screen.box(left + 12, y + 10, 176, 1, color('445'));
  };
  row(34, RECEIPT.pages, `${kept} OF ${all}`);
  row(50, RECEIPT.seconds, `${spare}`);
  row(66, RECEIPT.bought, `${bought}`);
  row(82, RECEIPT.rival, beat ? 'BEHIND YOU' : 'FIRST');
  screen.centered(RECEIPT.refund, 160, 106, ink);
  screen.centered(`$${refund}`, 160, 118, color('131'), { size: 3 });
  const remark = isCheated ? RECEIPT.cheated : isBest ? RECEIPT.best : '';
  screen.centered(remark, 160, 144, color('611'));
  // The stamp comes down.
  if (seconds > 0.7) {
    screen.box(84, 158, 152, 28, color('611'));
    screen.box(87, 161, 146, 22, color('776'));
    screen.centered(RECEIPT.title, 160, 165, color('611'), { size: 2 });
  }
  screen.centered(RECEIPT.again, 160, 191, color('445'));
}
