// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Turns content/course.js into a road: a long row of short pieces, each with a bend and a height.

export const PIECE = 200; // how long one piece is. Everything on the road is measured in these units
export const HALF_ROAD = 1700; // from the middle of the road to its edge

const EASE = 0.3; // this part of a stretch leads into the bend, and as much leads out of it

const smooth = (t) => t * t * (3 - 2 * t);

/** A bend comes gradually, or it would feel like a wall. */
function bendAt(part, bend) {
  if (part < EASE) return bend * smooth(part / EASE);
  if (part > 1 - EASE) return bend * smooth((1 - part) / EASE);
  return bend;
}

/** A road that can still grow at its far end, because the player hasn't chosen all of it yet. */
export class Road {
  constructor() {
    this.pieces = [];
    this.gates = [];
    this.height = 0;
    this.light = undefined;
  }

  get length() {
    return this.pieces.length * PIECE;
  }

  /** Adds a leg's stretches, and says where they begin. */
  add(stretches) {
    const start = this.pieces.length;
    for (const stretch of stretches) this.#addStretch(stretch);
    return start;
  }

  #addStretch({ go, bend = 0, climb = 0, beside = [], once = [], gate, light = this.light }) {
    this.light = light;
    for (let step = 0; step < go; step++) {
      const things = [];
      for (const [what, side, apart] of beside) {
        // Both sides at the same moment looks like a machine, so the left is half a gap behind.
        if (step % apart === (side < 0 ? apart >> 1 : 0)) things.push({ what, side });
      }
      for (const [what, side, at] of once) if (step === at) things.push({ what, side });
      const isGate = gate && step === go >> 1;
      if (isGate) this.gates.push(this.pieces.length);
      this.pieces.push({
        bend: bendAt(step / go, bend),
        height: this.height + climb * smooth(step / go),
        light,
        things,
        gate: isGate ? gate : undefined,
      });
    }
    this.height += climb;
  }
}

/** How high the road is at any point, and not only at the ends of its pieces. */
export function heightAt(road, distance) {
  const at = Math.max(0, distance / PIECE);
  const index = Math.min(road.pieces.length - 1, Math.floor(at));
  const here = road.pieces[index].height;
  const next = road.pieces[Math.min(road.pieces.length - 1, index + 1)].height;
  return here + (next - here) * (at - index);
}
