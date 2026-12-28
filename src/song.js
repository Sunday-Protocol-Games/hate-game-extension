// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Turns a tune (content/music) into a list of bars, each a list of { part, step, steps, notes }. A note is a number of
// half tones: 69 is the A that orchestras tune to. For the drums, it's a letter.

import { CHORDS } from '../content/music/index.js';

const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const BASS = { 1: 0, b: 3, 4: 5, 5: 7, 7: 10, 8: 12 };

/** 'F#' is 6 half tones above C. */
const nameToNumber = (name) => NAMES[name[0]] + (name[1] === '#' ? 1 : 0);

export function noteOf(name) {
  const [, letter, octave] = /^([A-G]#?)(\d)$/.exec(name);
  return nameToNumber(letter) + (Number(octave) + 1) * 12;
}

export const pitchOf = (note) => 440 * 2 ** ((note - 69) / 12);

/** 'E5 - . G5' is an E for two steps, and a G in the fourth. */
function readSteps(line, read) {
  const found = [];
  for (const [step, word] of (line ?? '.').split(' ').entries()) {
    if (word === '-') found.at(-1).steps++;
    else if (word !== '.') found.push({ step, steps: 1, notes: read(word) });
  }
  return found;
}

/** The chord's note that is next below the melody, for a second player who agrees with the first. */
function below(note, chord) {
  let lower = note - 3;
  while (!chord.includes(lower % 12)) lower--;
  return lower;
}

function readBar([name, melody], pattern, fill) {
  const [letter, ...steps] = CHORDS[name];
  const root = nameToNumber(letter);
  const low = root + (root < 4 ? 36 : 24); // the bass has nothing below E
  const chord = steps.map((step) => (root + step) % 12);
  const lead = readSteps(melody, (word) => [noteOf(word)]);
  const parts = {
    lead,
    second: pattern.isSung
      ? lead.map((sung) => ({ ...sung, notes: [below(sung.notes[0], chord)] }))
      : [],
    bass: readSteps(pattern.bass, (word) => [low + BASS[word]]),
    guitar: readSteps(pattern.guitar, () => [low + 12, low + 19, low + 24]),
    bells: readSteps(pattern.bells, (word) => [60 + root + [...steps, 12][word - 1]]),
    drums: readSteps(fill ?? pattern.drums, (word) => [word]),
  };
  return Object.entries(parts).flatMap(([part, played]) => played.map((one) => ({ part, ...one })));
}

export function readTune({ sections, patterns }) {
  return sections.flatMap(({ pattern, bars }) =>
    bars.map((bar, index) => {
      const read = readBar(
        bar,
        patterns[pattern],
        index === bars.length - 1 ? patterns.fill : undefined,
      );
      // Every section comes in with a crash.
      if (index === 0) read.find(({ part }) => part === 'drums').notes = ['C'];
      return read;
    }),
  );
}
