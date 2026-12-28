// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// Puts the game on the page: the keys, the buttons, the clock that makes it all go, and what is said about it.

import { STATIONS } from '../content/music/index.js';
import { EXTENSIONS, INSIDE, LATE, SAID, TOLD } from '../content/words.js';
import { CheatListener } from './cheats.js';
import { makeDice } from './dice.js';
import { BY_EAR, Drive, PAGES, TOP_SPEED } from './drive.js';
import { drawInside, lineAt, writeEnding } from './draw/inside.js';
import { HEIGHT, WIDTH } from './draw/screen.js';
import { drawBefore, drawTitle, STAMPED } from './draw/title.js';
import { View } from './draw/view.js';
import { isTooFast, steerBy } from './guide.js';
import { Navigator } from './navigator.js';
import { Sound } from './sound.js';

const STEP = 1 / 60;
const KEYS = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake',
}; // prettier-ignore
const BEST = 'extension.best'; // kept in this browser, and nowhere else

const find = (id) => document.getElementById(id);
const canvas = find('screen');
const pen = canvas.getContext('2d');
const image = pen.createImageData(WIDTH, HEIGHT);
const wantsStillness = matchMedia('(prefers-reduced-motion: reduce)');

const view = new View();
const sound = new Sound();
const held = new Set();
const cheats = new CheatListener();

let mode = 'before'; // then 'title', 'driving', 'over' (late), 'arriving' and 'inside'
let since = 0; // when that began
let clock = 0;
let isPaused = false;
let goesByItself = false;
let isByEar = false;
let station = 0;
let drive;
let navigator;
let spoken; // the navigator's last line that was told
let words;
let wordsUntil = 0;
let ending = [];
let results;
let best = readBest();
let stamped = false;
newDrive();

function readBest() {
  try {
    return Number(localStorage.getItem(BEST)) || 0;
  } catch {
    return 0; // some browsers don't allow it, and the game doesn't need it
  }
}

function keepBest(refund) {
  if (refund <= best) return false;
  best = refund;
  try {
    localStorage.setItem(BEST, String(refund));
  } catch {
    // Then it's only for today.
  }
  return true;
}

function newDrive() {
  const seed = Math.floor(Math.random() * 1e9);
  drive = new Drive(seed);
  drive.hurry = isByEar ? BY_EAR : 1;
  navigator = new Navigator(makeDice(seed + 1), { isHonest: isByEar });
}

function go(next) {
  mode = next;
  since = clock;
  stamped = false;
  words = undefined;
}

function tell(text) {
  find('told').textContent = text;
}

function say(lines, small, seconds = 2.6) {
  words = { kind: 'said', lines, small };
  wordsUntil = clock + seconds;
}

function showTitle() {
  go('title');
  sound.start();
  sound.hurry(0);
  sound.play('title');
  tell(TOLD.title);
}

function begin() {
  newDrive();
  go('driving');
  sound.hurry(0);
  sound.play(STATIONS[station].tune);
  navigator.remark('start');
  tell(TOLD.start);
}

/** What happened on the road. */
function hear({ what, more, number, isLast, chosen, bought }) {
  sound.effect(what);
  const kept = drive.papers.left;
  navigator.remark(chosen ?? what);
  if (what === 'granted') {
    const reason = EXTENSIONS[number % EXTENSIONS.length];
    sound.hurry(drive.leg);
    say(
      [isLast ? SAID.last : SAID.granted],
      [chosen ? SAID[chosen] : reason, `+${more} SECONDS`],
      3,
    );
    tell(TOLD.granted(chosen ? SAID[chosen] : reason, more));
    if (drive.leg === 1) forkSoon = true;
  } else if (what === 'lost') {
    say([], [SAID.lost], 1.2);
    tell(TOLD.lost(kept));
  } else if (what === 'back') {
    say([], [SAID.back], 1);
    tell(TOLD.back(kept));
  } else if (what === 'bought') {
    say([], [SAID.bought(bought)], 2);
    tell(TOLD.bought(bought));
  } else if (what === 'bump') {
    tell(TOLD.bump);
  } else if (what === 'rival') {
    tell(TOLD.rival);
  } else if (what === 'late') {
    go('over');
    sound.play();
    words = { kind: 'over', lines: [LATE.title], small: LATE.small };
    wordsUntil = Infinity;
    tell(TOLD.late);
  } else if (what === 'done') {
    go('arriving');
    sound.play();
    tell(TOLD.done);
    const { refund } = drive;
    results = {
      kept,
      all: PAGES,
      spare: Math.floor(drive.time),
      bought: drive.bought.length,
      beat: drive.beatRival,
      refund,
      isCheated: drive.isCheated,
      isBest: !drive.isCheated && keepBest(refund),
    };
  }
}

let forkSoon = false;
let sawParade = false;

/** Two things that S.N.A.I.L. talks about before they happen. */
function lookOut() {
  if (drive.leg !== 1) return void (sawParade = false);
  if (!sawParade && drive.progressInLeg > 0.25) {
    sawParade = true;
    navigator.remark('parade');
  }
  if (forkSoon && drive.progressInLeg > 0.8) {
    forkSoon = false;
    navigator.remark('fork');
    tell(TOLD.fork);
  }
}

// --- The post office.

function goInside() {
  ending = writeEnding(drive, PAGES);
  go('inside');
  sound.play('smooth');
  tellScene();
}

function tellScene() {
  const [scene] = ending;
  if (scene.kind === 'line') tell(INSIDE.line.join(' '));
  else if (scene.kind === 'receipt') tell(receiptInWords());
  else tell(`${scene.kind === 'snail' ? 'S.N.A.I.L.' : 'The clerk'}: ${scene.says}`);
}

function receiptInWords() {
  const { kept, all, spare, bought, beat, refund, isBest, isCheated } = results;
  return `Received. ${kept} pages of ${all}, ${spare} seconds to spare, ${bought} things bought on the way, and the lady in white was ${beat ? 'behind you' : 'first'}. Your refund: ${refund} dollars.${isBest ? ' It is your best yet.' : ''}${isCheated ? ' We know what you typed.' : ''} Press any key.`;
}

function nextScene() {
  ending.shift();
  if (ending.length === 0) return showTitle();
  go('inside');
  tellScene();
}

/** A press of anything, when the game is waiting for one. True if it was. */
function wake() {
  const waited = clock - since;
  if (isPaused) return false;
  if (mode === 'before') showTitle();
  else if (mode === 'title' && waited > 0.3) begin();
  else if (mode === 'over' && waited > 1.2) begin();
  else if (mode === 'inside' && waited > 0.5) nextScene();
  else return false;
  return true;
}

// --- Keys and buttons.

function pause(wanted) {
  if ((mode !== 'driving' && !isPaused) || wanted === isPaused) return;
  isPaused = wanted;
  held.clear();
  find('pause').setAttribute('aria-pressed', isPaused);
  sound.pause(isPaused);
}

const press = (id, isOn) => find(id).setAttribute('aria-pressed', isOn);

const toggles = {
  pause: () => pause(!isPaused),
  sound: () => {
    sound.turn(!sound.isOn);
    press('sound', sound.isOn);
  },
  radio: () => {
    station = (station + 1) % STATIONS.length;
    find('station').textContent = STATIONS[station].name;
    if (mode === 'driving') sound.play(STATIONS[station].tune);
    tell(TOLD.radio(STATIONS[station].name));
  },
  cruise: () => {
    goesByItself = !goesByItself;
    press('cruise', goesByItself);
  },
  ear: () => {
    isByEar = !isByEar;
    navigator.isHonest = isByEar;
    drive.hurry = isByEar ? BY_EAR : 1;
    press('ear', isByEar);
    tell(TOLD.listening(isByEar));
  },
  glasses: () => {
    view.isForGlasses = !view.isForGlasses;
    press('glasses', view.isForGlasses);
  },
};
for (const [id, turn] of Object.entries(toggles)) find(id).addEventListener('click', turn);
find('station').textContent = STATIONS[station].name;

const SHORTCUTS = { KeyP: 'pause', KeyM: 'sound', KeyR: 'radio', KeyE: 'ear', Digit3: 'glasses' };

addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || ['Tab', 'Shift'].includes(event.key))
    return;
  if (event.target instanceof HTMLButtonElement && (event.key === 'Enter' || event.key === ' '))
    return;
  if (mode === 'driving' && !isPaused && !event.repeat) {
    const answer = cheats.hear(event.key, drive);
    if (answer) {
      say([], [answer], 3);
      tell(answer);
    }
  }
  if (SHORTCUTS[event.code]) {
    if (!event.repeat) toggles[SHORTCUTS[event.code]]();
    return;
  }
  const key = KEYS[event.code];
  if (key || event.code === 'Space') event.preventDefault();
  if (key) held.add(key);
  if (event.key !== 'Escape' && !event.repeat) wake();
});
addEventListener('keyup', (event) => held.delete(KEYS[event.code]));
addEventListener('blur', () => pause(true));
find('glass').addEventListener('click', () => {
  if (!wake()) pause(!isPaused);
});

for (const pad of document.querySelectorAll('[data-key]')) {
  const key = pad.dataset.key;
  pad.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    pad.setPointerCapture(event.pointerId);
    if (mode === 'driving') pause(false);
    wake();
    held.add(key);
  });
  for (const end of ['pointerup', 'pointercancel', 'lostpointercapture'])
    pad.addEventListener(end, () => held.delete(key));
}

// --- The clock.

function keysHeld() {
  const keys = Object.fromEntries([...held].map((key) => [key, true]));
  if (isByEar) {
    keys.gas = !isTooFast(drive);
    keys.brake = false;
  } else if (goesByItself && !keys.brake) keys.gas = true;
  return keys;
}

function step() {
  clock += STEP;
  const waited = clock - since;
  if (mode === 'title' && !stamped && waited > STAMPED) {
    stamped = true;
    if (!wantsStillness.matches) sound.effect('stamp');
  }
  if (mode === 'inside') {
    const [scene] = ending;
    if (scene.kind === 'line' && waited > scene.seconds) return nextScene();
    if (scene.kind === 'receipt' && !stamped && waited > 0.7) {
      stamped = true;
      sound.effect('stamp');
    }
  }
  if (!['driving', 'over', 'arriving'].includes(mode)) return;
  drive.step(STEP, keysHeld());
  view.turn(drive, STEP);
  for (const event of drive.news()) hear(event);
  if (mode === 'driving') {
    navigator.step(drive, STEP);
    lookOut();
    if (isByEar && navigator.line?.isBend && navigator.line !== spoken) {
      spoken = navigator.line;
      tell(spoken.text);
    }
  }
  if (mode === 'arriving' && waited > 2.2) goInside();
}

function draw() {
  const { screen } = view;
  const waited = clock - since;
  const isStill = wantsStillness.matches;
  if (mode === 'before') drawBefore(screen);
  else if (mode === 'title') drawTitle(screen, view.skies, waited, { isStill, best });
  else if (mode === 'inside') drawInside(screen, ending[0], waited, results);
  else {
    const shown = isPaused ? { kind: 'over', lines: [SAID.paused] } : words;
    const line = mode === 'driving' && !isPaused ? navigator.line : undefined;
    view.draw(drive, { clock, words: shown, isStill, line, station: STATIONS[station].name });
  }
  image.data.set(new Uint8ClampedArray(screen.dots.buffer));
  pen.putImageData(image, 0, 0);
}

let before = performance.now();
let owed = 0;

function frame(now) {
  requestAnimationFrame(frame);
  owed = Math.min(0.1, owed + (now - before) / 1000);
  before = now;
  while (owed >= STEP) {
    owed -= STEP;
    if (!isPaused) step();
  }
  if (clock > wordsUntil) words = undefined;
  if (!isPaused) {
    const isOnTheRoad = mode === 'driving' || mode === 'arriving';
    sound.tick(isOnTheRoad ? drive.speed / TOP_SPEED : undefined, Math.abs(drive.side) > 1.05);
    sound.guide(mode === 'driving' && isByEar ? steerBy(drive) : 0);
  }
  draw();
}

tell(TOLD.before);
requestAnimationFrame(frame);
