// Copyright 2027 Sunday Protocol Games

// 88.5 The Bop. A small bouncing tune that slides down two steps, climbs all the way back, and won't sit still.

const PATTERNS = {
  bounce: {
    bass: '1 . 8 1 . 8 . 1 7 . 8 . 5 . 7 8',
    guitar: '. . x . . . x . . . x . . x . .',
    drums: 'K . h k S . h k . k K . S . h k',
  },
  sing: {
    isSung: true,
    bass: '1 . 1 8 . 1 8 . 1 . 1 8 . 5 7 8',
    guitar: 'x - . x - . x - . x - . x . x .',
    bells: '1 2 3 4 1 2 3 4 1 2 3 4 1 2 3 4',
    drums: 'K . b k S . b . K . b k S . b s',
  },
  stop: {
    bass: '1 . . . . . 8 . 1 . . . . . . 7',
    guitar: 'x . . . . . x . x . . . . . . .',
    drums: 'C . . . h h S . K . h . h h h h',
  },
  run: {
    bass: '1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1',
    guitar: 'x . x . x . x . x x x x x x x x',
    drums: 'K . S . K . S . K s S s S s S s',
  },
  fill: 'S . s s . s S . t t s t T T s T',
}; // prettier-ignore

const HOOK = [
  ['A', 'E5 . C#5 E5 . A5 . E5 . C#5 . E5 G5 . E5 .'],
  ['A', 'A5 . A5 . G5 . E5 . C#5 D5 E5 . . . . .'],
  ['G', 'D5 . B4 D5 . G5 . D5 . B4 . D5 F5 . D5 .'],
  ['G', 'G5 . G5 . F5 . D5 . B4 C5 D5 . . . . .'],
  ['F', 'C5 . A4 C5 . F5 . C5 . A4 . C5 D5 . C5 .'],
  ['F', 'F5 . F5 . E5 . C5 . A4 B4 C5 . . . . .'],
  ['G', 'D5 . D5 D5 . G5 . A5 . B5 . A5 G5 . D5 .'],
  ['E', 'E5 . G#5 . B5 . D6 . E6 . E6 E6 . E6 . .'],
];

const CHORUS = [
  ['D', 'F#5 - - A5 - - D6 - - - C#6 - B5 - A5 -'],
  ['E', 'G#5 - - B5 - - E6 - - - D6 - C#6 - B5 -'],
  ['C#m', 'C#6 - - B5 - - G#5 - E5 - G#5 - B5 - C#6 -'],
  ['F#m', 'A5 - - - F#5 - A5 - C#6 - - - . . A5 B5'],
  ['D', 'D6 . D6 . C#6 . A5 . F#5 . A5 . D6 . E6 .'],
  ['E', 'E6 . E6 . D6 . B5 . G#5 . B5 . E6 . F#6 .'],
  ['A', 'E6 - - - - - C#6 - A5 - C#6 - E6 - A6 -'],
  ['A', 'A6 - - - - - - - . . E5 . E5 E5 E5 .'],
];

export default {
  beats: 168,
  patterns: PATTERNS,
  sections: [
    { pattern: 'bounce', bars: HOOK },
    { pattern: 'sing', bars: CHORUS },
    { pattern: 'bounce', bars: HOOK },
    {
      pattern: 'stop',
      bars: [
        ['F', '. . F5 A5 C6 A5 . . . . F5 A5 C6 D6 C6 .'],
        ['G', '. . G5 B5 D6 B5 . . . . G5 B5 D6 E6 D6 .'],
        ['F', '. . A5 C6 F6 C6 . . . . A5 C6 F6 G6 F6 .'],
        ['G', '. . B5 D6 G6 D6 . . G6 . F6 . D6 . B5 .'],
      ],
    },
    {
      pattern: 'run',
      bars: [
        ['E', 'E6 D6 B5 G#5 E6 D6 B5 G#5 E6 D6 B5 G#5 E6 D6 B5 G#5'],
        ['E', 'E6 . E6 . E6 E6 E6 E6 B6 - - - - - - -'],
      ],
    },
    { pattern: 'sing', bars: CHORUS },
  ],
};
