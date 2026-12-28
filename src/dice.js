// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

/** Chance that comes out the same each time for the same `seed`, so that a run can be tested, and played again. */
export function makeDice(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}
