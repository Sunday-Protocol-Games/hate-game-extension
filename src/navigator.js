// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// S.N.A.I.L. reads the road ahead and says something about it. What it says is in content/snail.js.

import { MOODS, NAVIGATOR } from '../content/snail.js';
import { PIECE } from './road.js';

const LOOK_AHEAD = 52; // pieces: a little under a second at full speed
const BEND = 2.2; // what counts as one
const WRONG = 1 / 6;
const LASTS = 2.1; // seconds
const QUIET = 7; // after this long, it finds something to say

export class Navigator {
  constructor(dice, { isHonest = false } = {}) {
    this.dice = dice;
    this.isHonest = isHonest; // driving by ear, one has to be able to rely on it
    this.looked = 0;
    this.left = 0;
    this.quiet = 0;
    this.line = undefined;
    this.used = {};
    this.corrections = [];
    this.saidHurry = false;
    this.saidClose = false;
  }

  #pick(kind, list) {
    const start = this.used[kind] ?? Math.floor(this.dice() * list.length);
    this.used[kind] = start + 1;
    return list[start % list.length];
  }

  #say(text, mood, isBend = false) {
    this.line = { text, mood, isBend };
    this.left = LASTS;
    this.quiet = 0;
  }

  /** Something happened: a key of NAVIGATOR. A bend that it's just calling is more important. */
  remark(what) {
    if (!NAVIGATOR[what] || (this.line?.isBend && what !== 'fork')) return;
    this.#say(this.#pick(what, NAVIGATOR[what]), MOODS[what]);
  }

  step(drive, seconds) {
    this.left -= seconds;
    this.quiet += seconds;
    if (this.left <= 0) this.line = undefined;
    const here = Math.floor(drive.distance / PIECE);
    this.#callBends(drive.road.pieces, here);
    if (this.corrections[0]?.at <= here) {
      const { side } = this.corrections.shift();
      this.#say(this.#pick(`corrected ${side}`, NAVIGATOR.corrected[side]), 'oops', true);
    }
    if (drive.time < 10 && !this.saidHurry) {
      this.saidHurry = true;
      this.remark('hurry');
    } else if (drive.time > 12) this.saidHurry = false;
    if (drive.progress > 0.95 && !this.saidClose) {
      this.saidClose = true;
      this.remark('close');
    }
    if (this.quiet > QUIET) this.remark('idle');
  }

  #callBends(pieces, here) {
    const until = Math.min(pieces.length - 1, here + LOOK_AHEAD);
    // If the van has come a long way at once (see cheats.js), what's behind it is no longer news.
    if (here > this.looked + LOOK_AHEAD) [this.looked, this.corrections] = [here, []];
    for (let at = Math.max(1, this.looked + 1); at <= until; at++) {
      const before = Math.abs(pieces[at - 1].bend);
      const now = pieces[at].bend;
      if (before >= BEND || Math.abs(now) < BEND) continue;
      let sharpest = 0;
      for (let step = 0; step < 90; step++)
        sharpest = Math.max(sharpest, Math.abs(pieces[at + step]?.bend ?? 0));
      const side = now < 0 ? 'left' : 'right';
      const other = now < 0 ? 'right' : 'left';
      const isWrong = !this.isHonest && this.dice() < WRONG;
      const said = isWrong ? other : side;
      if (isWrong) this.corrections.push({ at: at + 8, side });
      const how = sharpest >= 4.5 ? 'hard' : 'easy';
      this.#say(this.#pick(`${said} ${how}`, NAVIGATOR.bends[said][how]), said, true);
      this.called = { said, side, at };
    }
    this.looked = Math.max(this.looked, until);
  }
}
