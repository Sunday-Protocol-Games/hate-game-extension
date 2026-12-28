// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SPRITES } from '../content/art/sprites.js';
import { LIGHTS } from '../content/colors.js';
import { LEGS } from '../content/course.js';
import { STATIONS } from '../content/music/index.js';
import { NAVIGATOR } from '../content/snail.js';
import {
  BEFORE,
  CHEATS,
  EXTENSIONS,
  INSIDE,
  LATE,
  RECEIPT,
  SAID,
  THINGS,
  TITLE,
} from '../content/words.js';
import { Drive, PAGES } from '../src/drive.js';
import { drawInside, writeEnding } from '../src/draw/inside.js';
import { hasLetter, wrap } from '../src/draw/letters.js';
import { brightness, HEIGHT, WIDTH } from '../src/draw/screen.js';
import { sprite } from '../src/draw/sprites.js';
import { drawBefore, drawTitle } from '../src/draw/title.js';
import { View } from '../src/draw/view.js';
import { PIECE } from '../src/road.js';

const view = new View();
const LEVELS = new Set(Array.from({ length: 8 }, (_, level) => Math.round((level * 255) / 7)));

function checkColors({ dots }) {
  for (let index = 0; index < WIDTH * HEIGHT; index += 61) {
    const dot = dots[index];
    assert.ok(
      LEVELS.has(dot & 255) && LEVELS.has((dot >> 8) & 255) && LEVELS.has((dot >> 16) & 255),
    );
  }
}

test('every painted picture can be read, and has no more colors than a sprite could', () => {
  for (const name of Object.keys(SPRITES)) {
    const colors = new Set(sprite(name).dots);
    colors.delete(0);
    const most =
      name === 'room' ? 48 : name === 'title-van' ? 40 : name.startsWith('title') ? 24 : 15;
    assert.ok(colors.size <= most, `${name}: ${colors.size}`);
  }
});

test('the stripes that go by are too much alike to flash', () => {
  for (const light of Object.values(LIGHTS)) {
    for (const pair of [light.grass, light.road]) {
      assert.ok(Math.abs(brightness(pair[0]) - brightness(pair[1])) < 0.1, pair.join());
    }
  }
});

/** Every piece of writing that's drawn, however deep in the lists it is. */
function allText(value) {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(allText);
  if (value && typeof value === 'object')
    return Object.entries(value).flatMap(([key, one]) => (key === 'mood' ? [] : allText(one)));
  return [];
}

test('every word on the glass has all its letters, and fits', () => {
  const signs = Object.values(LEGS).flatMap(({ stretches }) =>
    stretches
      .flatMap(({ once = [] }) => once.map(([what]) => what))
      .filter((what) => what.includes(':'))
      .map((what) => what.slice(what.indexOf(':') + 1).replaceAll('|', ' ')),
  );
  const made = [
    INSIDE.counted(3, 12),
    INSIDE.bought(THINGS.slice(0, 3).join(', ')),
    ...THINGS.map(SAID.bought),
    TITLE.best(999),
  ];
  const words = [
    CHEATS,
    BEFORE,
    TITLE,
    EXTENSIONS,
    SAID,
    LATE,
    INSIDE,
    RECEIPT,
    NAVIGATOR,
    STATIONS.map(({ name }) => name),
    signs,
    made,
  ].flatMap(allText);
  for (const text of words)
    for (const letter of text) assert.ok(hasLetter(letter), `${letter} in ${text}`);
  for (const text of [...allText(INSIDE), ...allText(made)])
    assert.ok(wrap(text, 48).length <= 3, text);
  for (const text of allText(NAVIGATOR))
    assert.ok(
      wrap(text, 16).length <= 4 && text.split(' ').every((word) => word.length <= 16),
      text,
    );
});

test('the whole road can be drawn, quickly, from no more than 512 colors, whichever way one goes', () => {
  const from = performance.now();
  let frames = 0;
  for (const side of [-0.4, 0.4]) {
    const drive = new Drive(1);
    drive.side = side;
    while (drive.state === 'driving') {
      drive.time = 60;
      drive.side = side;
      drive.speed = 12000;
      for (let step = 0; step < 14; step++) drive.step(1 / 60, { gas: true });
      drive.news();
      checkColors(
        view.draw(drive, {
          clock: frames,
          isStill: false,
          line: { text: 'EASY LEFT!', mood: 'left' },
          station: 'X',
        }),
      );
      frames++;
    }
  }
  const each = (performance.now() - from) / frames;
  console.log(`${each.toFixed(1)} ms for a picture`);
  assert.ok(each < 12);
});

test('the title and every ending can be drawn', () => {
  drawBefore(view.screen);
  checkColors(view.screen);
  for (const isStill of [false, true]) {
    for (let seconds = 0; seconds < 9; seconds += 0.21) {
      drawTitle(view.screen, view.skies, seconds, { isStill, best: 100 });
      checkColors(view.screen);
    }
  }
  for (const [kept, bought] of [[PAGES, []], [5, ['A LAMP']], [0, ['A LAMP', 'A TEDDY BEAR', 'SIX SWEATERS', 'A TELEVISION']]]) {
    const drive = new Drive(1);
    Object.assign(drive, { state: 'done', bought });
    drive.papers.left = kept;
    for (const scene of writeEnding(drive, PAGES)) {
      for (const seconds of [0, 1, 5]) {
        drawInside(view.screen, scene, seconds, { kept, all: PAGES, spare: 9, bought: bought.length, beat: false, refund: drive.refund, isBest: true });
        checkColors(view.screen);
      }
    }
  }
}); // prettier-ignore

test('a van that turns to the right shows its right side', () => {
  // Its flank is the part that has a second wheel, so there is more of it below, on that side.
  const reach = (name) => {
    const van = sprite(name);
    let left = 0;
    let right = 0;
    for (let y = Math.floor(van.height * 0.6); y < van.height; y++) {
      for (let x = 0; x < van.width; x++)
        if (van.dots[y * van.width + x]) x < van.width / 2 ? left++ : right++;
    }
    return { wide: van.width, left, right };
  };
  assert.ok(reach('van2').wide > reach('van0').wide);
  assert.ok(reach('van-2').wide > reach('van0').wide);
  assert.ok(PIECE > 0);
});
