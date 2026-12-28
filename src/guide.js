// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Knows where on the road one would like to be. Driving by ear uses it to make its tone, and the tests use it to play.

import { TOP_SPEED } from './drive.js';
import { PIECE } from './road.js';

const LANES = [-0.62, 0, 0.62];

/** The best place across the road for the next second or two. */
export function wantedSide(drive) {
  const here = drive.distance / PIECE;
  const reach = 8 + (drive.speed / TOP_SPEED) * 26;
  const inTheWay = [...drive.cars, ...(drive.rival ? [drive.rival] : [])]
    .map((car) => ({ gap: car.at / PIECE - here, side: car.side, wide: 0.58 }))
    .filter(({ gap }) => gap > 0 && gap < reach);
  for (let step = 1; step < reach; step++) {
    for (const { what, side } of drive.road.pieces[Math.floor(here) + step]?.things ?? []) {
      if (Math.abs(side) < 1 && what === 'barrier') inTheWay.push({ gap: step, side, wide: 0.44 });
    }
  }
  const page = drive.loose.find(({ at }) => at > drive.distance);
  let best = drive.side;
  let least = Infinity;
  for (const lane of [...LANES, -0.3, 0.3, ...(page ? [page.side] : [])]) {
    let cost = Math.abs(lane - drive.side) * 0.5 + Math.abs(lane) * 0.15;
    if (page && Math.abs(lane - page.side) < 0.2) cost -= 0.6;
    for (const { gap, side, wide } of inTheWay) {
      if (Math.abs(lane - side) < wide) cost += 3 - (gap / reach) * 2;
    }
    if (cost < least) [best, least] = [lane, cost];
  }
  return best;
}

/** Whether it would be wiser to let go of the gas: a sharp bend is coming, or the papers are nearly at the window. */
export function isTooFast(drive, care = 3) {
  const at = Math.floor(drive.distance / PIECE);
  let sharpest = 0;
  for (let step = 0; step < 45; step++) {
    sharpest = Math.max(sharpest, Math.abs(drive.road.pieces[at + step]?.bend ?? 0));
  }
  return sharpest > care && drive.speed / TOP_SPEED > 1 - (sharpest - care) * 0.13;
}

/** How far off you are, and which way to steer: below 0 is to the left. The van's own drift is counted in. */
export function steerBy(drive) {
  return wantedSide(drive) - drive.side - drive.drift * 0.2;
}
