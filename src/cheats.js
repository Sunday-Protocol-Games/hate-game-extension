// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Words that do something when they're typed on the road. A letter still does what it always does, so no code has an
// E, M, P or R in it: those are driving by ear, the sound, the pause and the radio. docs/walkthrough.txt lists them all,
// and a test checks that it does.

import { CHEATS } from '../content/words.js';
import { PIECE } from './road.js';

const BEFORE_THE_GATE = 90; // pieces: a second and a half, to see it coming

export const cheats = {
  holiday: (drive) => (drive.isHoliday = true),
  static: (drive) => drive.stickPapers(),
  duck: (drive) => drive.callDucks(),
  divinity: (drive) => drive.callRival(),
  audit: (drive) => {
    const gate = drive.road.gates[drive.leg] - BEFORE_THE_GATE;
    drive.distance = Math.max(drive.distance, gate * PIECE);
    drive.side = 0;
  },
};

const LONGEST = Math.max(...Object.keys(cheats).map((code) => code.length));

export class CheatListener {
  #typed = '';

  /** Hears one key. If it finishes a code, does it to the drive, and gives back what to say about it. */
  hear(key, drive) {
    if (!/^[a-z]$/i.test(key)) return undefined;
    this.#typed = (this.#typed + key.toLowerCase()).slice(-LONGEST);
    const code = Object.keys(cheats).find((name) => this.#typed.endsWith(name));
    if (!code) return undefined;
    this.#typed = '';
    cheats[code](drive);
    drive.isCheated = true;
    return CHEATS[code];
  }
}
