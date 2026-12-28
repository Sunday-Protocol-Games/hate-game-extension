// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEGS, ROUTE } from '../content/course.js';
import { makeDice } from '../src/dice.js';
import { BY_EAR, Drive, PAGES } from '../src/drive.js';
import { isTooFast, steerBy } from '../src/guide.js';
import { Navigator } from '../src/navigator.js';
import { PIECE } from '../src/road.js';

const STEP = 1 / 60;
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** Somebody who watches the road, slows down for bends, and goes `way` at the fork. */
function careful(way, care = 3) {
  return (drive) => {
    let off = steerBy(drive);
    if (drive.leg === 1 && drive.progressInLeg > 0.93)
      off = (way === 'left' ? -0.35 : 0.35) - drive.side;
    return { gas: !isTooFast(drive, care), left: off < -0.09, right: off > 0.09 };
  };
}

function play(choose, seed, hurry = 1) {
  const drive = new Drive(seed);
  drive.hurry = hurry;
  const happened = [];
  let seconds = 0;
  while (drive.state === 'driving' && seconds < 400) {
    drive.step(STEP, choose(drive));
    happened.push(...drive.news());
    seconds += STEP;
  }
  return { drive, seconds, happened };
}

for (const way of ['left', 'right']) {
  test(`somebody careful gets there by the ${way} road, with most of the return`, () => {
    const runs = SEEDS.map((seed) => play(careful(way), seed));
    for (const { drive, seconds } of runs) {
      console.log(
        way,
        drive.state,
        `${seconds.toFixed(0)} s, ${drive.time.toFixed(0)} left,`,
        drive.papers.left,
        'pages, bought',
        drive.bought.length,
        drive.beatRival,
        drive.refund,
      );
    }
    assert.ok(runs.every(({ drive }) => drive.route[2] === (way === 'left' ? 'short' : 'long')));
    assert.ok(runs.filter(({ drive }) => drive.state === 'done').length >= 9);
    assert.ok(runs.filter(({ drive }) => drive.papers.left > PAGES / 2).length >= 8);
  });
}

test('one can drive by ear: only left, right, and when to stop', () => {
  // What the tone tells: a side, and nothing at all when one is close. A person also takes a moment to answer it.
  const byEar = () => {
    const heard = [];
    return (drive) => {
      const off = steerBy(drive);
      heard.push(Math.abs(off) > 0.1 ? Math.sign(off) : 0);
      const now = heard.length > 15 ? heard.shift() : 0; // a quarter of a second ago
      return { gas: !isTooFast(drive), left: now < 0, right: now > 0 };
    };
  };
  const runs = SEEDS.map((seed) => play(byEar(), seed, BY_EAR));
  for (const { drive } of runs)
    console.log(
      'by ear',
      drive.state,
      drive.progress.toFixed(2),
      drive.time.toFixed(0),
      drive.papers.left,
    );
  assert.ok(runs.filter(({ drive }) => drive.state === 'done').length >= 9);
});

test('whoever does nothing is late', () => {
  assert.equal(play(() => ({}), 1).drive.state, 'late');
});

test('whoever only steps on the gas is late, or has lost half of the return', () => {
  for (const seed of SEEDS) {
    const { drive } = play(() => ({ gas: true }), seed);
    assert.ok(drive.state === 'late' || drive.papers.left < PAGES / 2);
  }
});

test('there are never more pages than there were, or fewer than none', () => {
  for (let seed = 0; seed < 5; seed++) {
    const drive = new Drive(seed);
    for (let step = 0; step < 9000; step++) {
      drive.step(STEP, { gas: true, left: step % 200 < 90, right: step % 200 > 110 });
      assert.ok(drive.papers.left >= 0 && drive.papers.left + drive.loose.length <= PAGES);
      assert.ok(Math.abs(drive.papers.at) <= 1);
    }
  }
});

test('the garage sale can be driven through, once', () => {
  const drive = new Drive(1);
  drive.cars = [];
  while (drive.leg === 0 && drive.state === 'driving') {
    const off = (drive.distance / PIECE < 480 ? 0.2 : 0) - drive.side;
    drive.step(STEP, { gas: true, left: off < -0.05, right: off > 0.05 });
  }
  assert.ok(drive.bought.length >= 1);
  assert.equal(new Set(drive.bought).size, drive.bought.length);
});

test('every leg ends at a gate, and there is always road to see', () => {
  assert.deepEqual(new Set(ROUTE.flat()), new Set(Object.keys(LEGS)));
  for (const way of ['left', 'right']) {
    const drive = new Drive(3);
    const choose = careful(way);
    while (drive.state === 'driving') {
      drive.time = 60;
      drive.step(STEP, choose(drive));
      assert.ok(drive.road.pieces.length - drive.distance / PIECE > 150);
    }
    assert.equal(drive.state, 'done');
    assert.equal(drive.road.gates.length, ROUTE.length);
  }
});

test('the navigator is right about most bends, corrects itself, and never lies to whoever drives by ear', () => {
  for (const isHonest of [false, true]) {
    let right = 0;
    let wrong = 0;
    let corrected = 0;
    for (const seed of SEEDS) {
      const drive = new Drive(seed);
      const navigator = new Navigator(makeDice(seed), { isHonest });
      const choose = careful('left');
      let call;
      let line;
      while (drive.state === 'driving') {
        drive.step(STEP, choose(drive));
        navigator.step(drive, STEP);
        if (navigator.called !== call) {
          call = navigator.called;
          let bend = 0;
          for (let at = call.at; at < call.at + 20; at++) bend += drive.road.pieces[at]?.bend ?? 0;
          if ((bend < 0 ? 'left' : 'right') === call.said) right++;
          else wrong++;
        }
        if (navigator.line !== line && /OTHER|I SAID/.test(navigator.line?.text)) corrected++;
        line = navigator.line;
      }
    }
    console.log('navigator', { isHonest, right, wrong, corrected });
    assert.ok(right > 80);
    if (isHonest) assert.equal(wrong, 0);
    else assert.ok(wrong > 8 && wrong < right / 3 && corrected > wrong / 2);
  }
});
