// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHORDS, STATIONS, TUNES } from '../content/music/index.js';
import { noteOf, readTune } from '../src/song.js';

for (const [name, tune] of Object.entries(TUNES)) {
  test(`${name}: every bar and every pattern has sixteen steps`, () => {
    const melodies = tune.sections.flatMap(({ bars }) => bars.map(([, melody]) => melody));
    const patterns = Object.values(tune.patterns).flatMap((pattern) =>
      typeof pattern === 'string'
        ? [pattern]
        : Object.values(pattern).filter((line) => typeof line === 'string'),
    );
    for (const line of [...melodies, ...patterns]) assert.equal(line.split(' ').length, 16, line);
    const bars = readTune(tune);
    assert.equal(bars.length, melodies.length);
    for (const { notes } of bars.flat())
      for (const note of notes) assert.ok(typeof note === 'string' || note > 20, String(note));
  });

  test(`${name}: the melody begins every bar on a note of its chord`, () => {
    for (const { bars } of tune.sections) {
      for (const [chordName, melody] of bars) {
        const [first] = melody.split(' ');
        if (first === '.') continue;
        const [root, ...steps] = CHORDS[chordName];
        const chord = steps.map((step) => (noteOf(`${root}4`) + step) % 12);
        assert.ok(chord.includes(noteOf(first) % 12), `${first} over ${chordName}`);
      }
    }
  });
}

test('every station has a tune, but for the one that is off', () => {
  assert.deepEqual(STATIONS.filter(({ tune }) => !tune).length, 1);
  for (const { tune } of STATIONS) assert.ok(!tune || TUNES[tune]);
});
