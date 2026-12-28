// Copyright 2027 Sunday Protocol Games

// The title screen's music: a verse, a chorus, a bridge that runs, and the chorus again. How to read it is in
// music/index.js.

const PATTERNS = {
  start: {
    bass: '1 . . 1 . . 1 . 1 . . 1 . . 1 .',
    bells: '1 2 3 4 3 2 1 2 3 4 3 2 1 2 3 4',
    drums: 'k . h . k . h . k . h . k . h h',
  },
  verse: {
    bass: '1 . 8 1 . 1 8 . 1 . 8 1 . 1 8 8',
    guitar: 'x . . x . . x . . x . . x . x .',
    drums: 'K . h k S . h . h k K . S . h k',
  },
  chorus: {
    isSung: true,
    bass: '1 1 8 1 1 1 8 1 1 1 8 1 1 1 8 1',
    guitar: 'x - - x - - x - x - - x - - x -',
    bells: '4 3 2 1 4 3 2 1 4 3 2 1 4 3 2 1',
    drums: 'K . h k S . K . K . h k S . K h',
  },
  bridge: {
    bass: '1 - - 1 - - 1 - 1 - - 1 - - 8 -',
    guitar: 'x - - - - - - - x - - - - - x -',
    drums: 'K . K . S . K . K . K . S . K .',
  },
  fill: 'S . s s S . s s t t t t T T T T',
}; // prettier-ignore

const CHORUS = [
  ['C', 'G5 - . G5 - . E5 - G5 - . A5 - . G5 -'],
  ['D', 'F#5 - . F#5 - . D5 - F#5 - . G5 - . F#5 -'],
  ['Em', 'E5 - . E5 - . B4 - E5 - . F#5 - . G5 -'],
  ['G', 'D5 - - - B4 - D5 - G5 - - - - - . .'],
  ['C', 'G5 - . G5 - . E5 - G5 - . A5 - . B5 -'],
  ['D', 'A5 - . A5 - . F#5 - A5 - . B5 - . C6 -'],
  ['E', 'B5 - - - - - G#5 - - - E5 - - - G#5 -'],
  ['E', 'B5 - B5 B5 . B5 . B5 E6 - - - - - . .'],
];

const NOTHING = '. . . . . . . . . . . . . . . .';

const SECTIONS = [
  { pattern: 'start', bars: [['Em', NOTHING], ['Em', NOTHING], ['C', NOTHING], ['D', '. . . . . . . . B4 . D5 . E5 . F#5 .']] },
  {
    pattern: 'verse',
    bars: [
      ['Em', 'E5 . E5 . G5 . E5 D5 . E5 . B4 . D5 . E5'],
      ['Em', '. . E5 . G5 . A5 B5 . A5 . G5 . E5 . .'],
      ['C', 'E5 . E5 . G5 . E5 D5 . E5 . C5 . D5 . E5'],
      ['D', '. . F#5 . A5 . F#5 D5 . F#5 . A5 . F#5 . .'],
      ['Em', 'E5 . E5 . G5 . E5 D5 . E5 . B4 . D5 . E5'],
      ['Em', '. . E5 . G5 . A5 B5 . D6 . B5 . A5 . G5'],
      ['C', 'G5 - - F#5 - - E5 - D5 - - E5 - - C5 -'],
      ['B', 'D#5 - F#5 - A5 - F#5 - B5 - - - A5 - F#5 -'],
    ],
  },
  { pattern: 'chorus', bars: CHORUS },
  {
    pattern: 'bridge',
    bars: [
      ['Am', 'A4 C5 E5 A5 E5 C5 A4 C5 E5 A5 C6 A5 E5 C5 E5 A5'],
      ['Bm', 'B4 D5 F#5 B5 F#5 D5 B4 D5 F#5 B5 D6 B5 F#5 D5 F#5 B5'],
      ['C', 'C5 E5 G5 C6 G5 E5 C5 E5 G5 C6 E6 C6 G5 E5 G5 C6'],
      ['D', 'D5 F#5 A5 D6 A5 F#5 D5 F#5 A5 D6 F#6 D6 A5 F#5 A5 D6'],
      ['Am', 'E6 - - C6 - - A5 - E6 - - C6 - - A5 -'],
      ['Bm', 'F#6 - - D6 - - B5 - F#6 - - D6 - - B5 -'],
      ['C', 'G6 - - E6 - - C6 - G6 - - E6 - - C6 -'],
      ['B', 'F#6 - D#6 - B5 - D#6 - F#6 F#6 F#6 F#6 A6 - - -'],
    ],
  },
  { pattern: 'chorus', bars: CHORUS },
]; // prettier-ignore

export default { beats: 172, patterns: PATTERNS, sections: SECTIONS };
