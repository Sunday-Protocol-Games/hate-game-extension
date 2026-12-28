// Copyright 2027 Sunday Protocol Games

// All the music. Every tune is an original one.
//
// A tune is a list of sections, a section is a list of bars, and a bar is a chord and the melody over it, in sixteen
// steps. A note is its name and octave, `-` holds it, and `.` is a rest. The rest of the band plays a pattern on the
// bar's chord, so it's never written out:
//
//   bass    1 is the root, 8 is the same note an octave up, and what's between them is counted as musicians do:
//           4 and 5 are the strong ones, 7 is the bluesy one, and b is the sad one
//   guitar  x is a stroke
//   bells   1 to 4 are the chord's notes, going up
//   drums   k is the kick, s the snare, h the hat, t and T are toms, b is a cowbell. K and S have a hat on top, and C
//           is a kick with a crash

import bop from './bop.js';
import smooth from './smooth.js';
import title from './title.js';
import wedge from './wedge.js';

/** The notes in each chord, counted in half tones up from its root. */
export const CHORDS = {
  A: ['A', 0, 4, 7], B: ['B', 0, 4, 7], C: ['C', 0, 4, 7], D: ['D', 0, 4, 7], E: ['E', 0, 4, 7], F: ['F', 0, 4, 7], G: ['G', 0, 4, 7],
  Am: ['A', 0, 3, 7], Bm: ['B', 0, 3, 7], Dm: ['D', 0, 3, 7], Em: ['E', 0, 3, 7], 'C#m': ['C#', 0, 3, 7], 'F#m': ['F#', 0, 3, 7],
}; // prettier-ignore

/** On the road, each checkpoint takes the tune up by this many half tones, and makes it this much faster. */
export const HIGHER = 2;
export const FASTER = 1.035;

export const TUNES = { title, bop, wedge, smooth };

/** What's on the van's radio. */
export const STATIONS = [
  { tune: 'bop', name: '88.5 THE BOP' },
  { tune: 'wedge', name: '101 THE WEDGE' },
  { tune: 'smooth', name: '94 SMOOTH DEDUCTIONS' },
  { tune: undefined, name: 'RADIO OFF' },
];
