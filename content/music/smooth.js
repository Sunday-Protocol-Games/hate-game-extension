// Copyright 2027 Sunday Protocol Games

// 94 Smooth Deductions. It isn't in a hurry, and doesn't see why you are.

const PATTERNS = {
  stroll: {
    bass: '1 - - - . . 5 - 8 - - - . . 5 -',
    bells: '1 . 2 . 3 . 4 . 3 . 2 . 3 . 2 .',
    drums: 'k . h . h . h . s . h . h . h .',
  },
  fill: 'k . h . h . h . s . h . t . T .',
}; // prettier-ignore

export default {
  beats: 96,
  patterns: PATTERNS,
  isCalm: true, // checkpoints don't impress it
  sections: [
    {
      pattern: 'stroll',
      bars: [
        ['C', 'E5 - - - - - G5 - C6 - - - - - B5 -'],
        ['Am', 'A5 - - - - - G5 - E5 - - - - - - -'],
        ['Dm', 'F5 - - - - - A5 - D6 - - - - - C6 -'],
        ['G', 'B5 - - - - - A5 - G5 - - - - - - -'],
        ['C', 'E5 - - - G5 - - - C6 - - - E6 - - -'],
        ['Am', 'C6 - - - - - A5 - E5 - - - - - G5 -'],
        ['F', 'A5 - - - G5 - F5 - E5 - F5 - A5 - - -'],
        ['G', 'G5 - - - - - - - . . . . D5 - G5 -'],
      ],
    },
  ],
};
