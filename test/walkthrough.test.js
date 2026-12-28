// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// A walkthrough that's wrong is worse than none, so its tables are compared with the road.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { LEGS } from '../content/course.js';
import { Drive, PAGES } from '../src/drive.js';
import { isTooFast, steerBy } from '../src/guide.js';
import { Navigator } from '../src/navigator.js';
import { PIECE, Road } from '../src/road.js';

const read = (name) => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8');
const guide = read('docs/walkthrough.txt');

/** The bends of one leg, as an honest navigator calls them, in the words of the guide. */
function bendsOf(name) {
  const road = new Road();
  road.add(LEGS[name].stretches);
  const navigator = new Navigator(() => 0.5, { isHonest: true });
  const rows = [];
  let last;
  for (let piece = 0; piece < road.gates[0]; piece++) {
    navigator.step({ road, distance: piece * PIECE, time: 60, progress: 0 }, 0);
    const { called } = navigator;
    if (!called || called === last || called.at > road.gates[0]) continue;
    last = called;
    const ahead = road.pieces.slice(called.at, called.at + 90).map(({ bend }) => Math.abs(bend));
    const how = Math.max(...ahead) >= 4.5 ? 'HARD' : 'EASY';
    rows.push(`${String(Math.round(called.at / 60)).padStart(2)}  ${how}  ${called.side}`);
  }
  return rows;
}

test('every bend is in the walkthrough, in order', () => {
  const tables = guide.split(/^ {2}LEG \d.*you are given /m).slice(1);
  const names = ['street', 'main', 'short', 'long', 'night', 'town'];
  assert.equal(tables.length, names.length);
  tables.forEach((table, index) => {
    const written = [...table.matchAll(/^ {8}([ \d]\d {2}(?:EASY|HARD) {2}\w+)$/gm)];
    assert.deepEqual(
      written.map(([, row]) => row),
      bendsOf(names[index]),
      names[index],
    );
    assert.equal(Number.parseInt(table, 10), LEGS[names[index]].seconds);
  });
});

test('the way through the garage sale buys nothing', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const drive = new Drive(seed);
    while (drive.leg === 0 && drive.state === 'driving') {
      const at = drive.distance / PIECE;
      let off = steerBy(drive);
      if (at > 440 && at < 545) off = (at < 485 ? -0.65 : 1.04) - drive.side - drive.drift * 0.2;
      drive.step(1 / 60, { gas: true, left: off < -0.07, right: off > 0.07 });
    }
    assert.equal(drive.bought.length, 0, `trip ${seed}`);
  }
});

test('the way through the parade hits nobody', () => {
  const lines = [-0.05, -0.05, -0.05, -0.62, -0.98, -0.98, -0.98, -0.98]; // one for each float, in order
  const drive = new Drive(1);
  drive.isHoliday = true;
  drive.cars = drive.cars.filter((car) => car.waitsUntil);
  const parade = [...drive.cars];
  while (drive.leg < 2) {
    const next = parade.findIndex(({ at }) => at > drive.distance);
    let off = steerBy(drive);
    if (drive.leg === 0) drive.news();
    if (drive.leg === 1 && next >= 0 && parade[next].at - drive.distance < PIECE * 60) {
      off = lines[next] - drive.side - drive.drift * 0.2 - drive.here.bend * 0.05;
    }
    drive.step(1 / 60, { gas: !isTooFast(drive), left: off < -0.05, right: off > 0.05 });
  }
  const bumps = drive.news().filter(({ what }) => what === 'bump');
  assert.deepEqual(bumps, []);
  assert.ok(parade.every(({ at }) => at < drive.distance));
});

test('the way past the lady in white works every time, on an empty road', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const drive = new Drive(seed);
    drive.isHoliday = true;
    drive.stickPapers();
    while (drive.state === 'driving') {
      let off = steerBy(drive);
      let gas = !isTooFast(drive);
      if (drive.leg === 4) {
        drive.cars = [];
        const isPastTheSign = drive.progressInLeg > 0.72;
        const isBehindHer = drive.rival.at > drive.distance - PIECE;
        const from = drive.side + drive.drift * 0.2;
        if (isPastTheSign) gas = true;
        if (isPastTheSign && isBehindHer) off = 0.7 - from;
        else if (!isPastTheSign && drive.progressInLeg > 0.6) off = -0.7 - from;
      }
      drive.step(1 / 60, { gas, left: off < -0.09, right: off > 0.09 });
    }
    assert.ok(drive.beatRival, `trip ${seed}`);
  }
});

test('it is about this version, and about this many pages', () => {
  assert.ok(guide.includes(`Game version ${JSON.parse(read('package.json')).version} `));
  assert.equal(PAGES, 12);
});
