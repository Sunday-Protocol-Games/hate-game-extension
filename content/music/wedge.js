// Copyright 2027 Sunday Protocol Games

// 101 The Wedge. All guitars. It's faster than anything a minivan should be playing.

const PATTERNS = {
  riff: {
    bass: '1 1 1 b . 1 1 4 . 1 1 5 . 4 b .',
    guitar: 'x x x x . x x x . x x x . x x .',
    drums: 'K . K . S . k k K . K . S . k .',
  },
  hymn: {
    isSung: true,
    bass: '1 1 1 1 1 1 1 1 1 1 1 1 1 1 8 8',
    guitar: 'x - - - - - x - x - - - - - x -',
    bells: '1 3 4 3 1 3 4 3 1 3 4 3 1 3 4 3',
    drums: 'K k h k S k h k K k h k S k h k',
  },
  fill: 'S s s s S s s s t t t t T T T T',
}; // prettier-ignore

const RIFF = [
  ['Em', 'E5 . G5 A5 . B5 . A5 G5 . E5 . G5 . A5 .'],
  ['Em', 'B5 - - - - - D6 - B5 - A5 - G5 - A5 -'],
  ['G', 'B5 . D6 . B5 . G5 . A5 . B5 . D6 . E6 .'],
  ['A', 'E6 - - - C#6 - - - A5 - - - E5 - - -'],
  ['Em', 'E5 . G5 A5 . B5 . A5 G5 . E5 . G5 . A5 .'],
  ['Em', 'B5 - - - - - E6 - D6 - B5 - A5 - G5 -'],
  ['C', 'G5 . C6 . E6 . C6 . G5 . C6 . E6 . G6 .'],
  ['D', 'F#6 - - - D6 - - - A5 - D6 - F#6 - - -'],
];

export default {
  beats: 184,
  patterns: PATTERNS,
  sections: [
    { pattern: 'riff', bars: RIFF },
    {
      pattern: 'hymn',
      bars: [
        ['C', 'E6 - - - - - D6 - C6 - - - G5 - - -'],
        ['D', 'F#6 - - - - - E6 - D6 - - - A5 - - -'],
        ['Em', 'G6 - - - F#6 - E6 - B5 - - - - - E6 -'],
        ['Em', 'E6 D6 B5 E6 D6 B5 E6 D6 B5 E6 D6 B5 A5 B5 D6 E6'],
        ['C', 'E6 - - - - - D6 - C6 - - - E6 - - -'],
        ['D', 'F#6 - - - - - E6 - F#6 - - - A6 - - -'],
        ['B', 'B6 - - A6 - - F#6 - D#6 - - F#6 - - B5 -'],
        ['B', 'D#6 F#6 B6 F#6 D#6 F#6 B6 F#6 D#6 F#6 B6 F#6 A6 - B6 -'],
      ],
    },
  ],
};
