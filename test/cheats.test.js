// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CHEATS } from '../content/words.js';
import { CheatListener, cheats } from '../src/cheats.js';
import { Drive, PAGES } from '../src/drive.js';
import { steerBy } from '../src/guide.js';

const STEP = 1 / 60;

function type(word, drive = new Drive(1)) {
  const listener = new CheatListener();
  let said;
  for (const letter of `xx${word.toUpperCase()}`) said = listener.hear(letter, drive);
  return { drive, said };
}

function goOn(drive, seconds) {
  for (let step = 0; step < seconds * 60 && drive.state === 'driving'; step++) {
    const off = steerBy(drive);
    drive.step(STEP, { gas: true, left: off < -0.09, right: off > 0.09 });
  }
}

test('every code can be typed without changing the station, and the walkthrough knows it', () => {
  const guide = readFileSync(new URL('../docs/walkthrough.txt', import.meta.url), 'utf8');
  for (const code of Object.keys(cheats)) {
    assert.doesNotMatch(code, /[empr]/);
    assert.ok(guide.includes(code.toUpperCase()), code);
    const { drive, said } = type(code);
    assert.equal(said, CHEATS[code]);
    assert.ok(drive.isCheated);
  }
  assert.equal(type('nothing').said, undefined);
});

test('HOLIDAY stops the clock', () => {
  const { drive } = type('holiday');
  const { time } = drive;
  goOn(drive, 5);
  assert.equal(drive.time, time);
});

test('STATIC brings back every page, and keeps them', () => {
  const drive = new Drive(1);
  drive.papers.left = 2;
  type('static', drive);
  for (let step = 0; step < 1500; step++)
    drive.step(STEP, { gas: true, left: step % 100 < 50, right: step % 100 >= 50 });
  assert.equal(drive.papers.left, PAGES);
  assert.equal(drive.loose.length, 0);
});

test('DUCK is for everybody, on the legs to come as well', () => {
  const { drive } = type('duck');
  drive.isHoliday = true;
  while (drive.leg < 3) goOn(drive, 1);
  assert.ok(drive.cars.length > 20 && drive.cars.every(({ what }) => what === 'duck'));
});

test('DIVINITY brings her at once, and there is only one of her', () => {
  const { drive } = type('divinity');
  assert.deepEqual(drive.news(), [{ what: 'rival' }]);
  const { rival } = drive;
  drive.isHoliday = true;
  while (drive.leg < 3) goOn(drive, 1);
  assert.equal(drive.rival, rival);
});

test('AUDIT goes to the end of the leg, on every leg, and all the way', () => {
  const drive = new Drive(1);
  for (let leg = 0; leg < 5; leg++) {
    assert.equal(drive.leg, leg);
    type('audit', drive);
    goOn(drive, 6);
  }
  assert.equal(drive.state, 'done');
});
