// Copyright 2027 Sunday Protocol Games
// SPDX-License-Identifier: Apache-2.0

// The sound of a 16-bit console: one plain wave that shakes another one's pitch, hundreds of times a second. That's
// called frequency modulation. How hard it shakes decides how bright the note is, and a voice is little more than how
// fast that dies away. A bass that starts very bright and goes dull at once sounds like a thumb on a string.

import { FASTER, HIGHER, TUNES } from '../content/music/index.js';
import { noteOf, pitchOf, readTune } from './song.js';

const AHEAD = 0.18; // seconds of music that are always written down already

/**
 * ratio: the shaker's pitch, against the note's. bright: how hard it shakes. dull: how soon that's over. echo: how much
 * of it comes back. pan: left is -1.
 */
const VOICES = {
  bass: { ratio: 1, bright: 6, dull: 0.07, loud: 0.3, ring: 0.12, rest: 0.18 },
  lead: {
    ratio: 1,
    bright: 3.4,
    dull: 0.4,
    loud: 0.15,
    ring: 0.1,
    rest: 0.45,
    sway: true,
    echo: 0.35,
    pan: -0.12,
  },
  second: {
    ratio: 1,
    bright: 2.6,
    dull: 0.4,
    loud: 0.085,
    ring: 0.1,
    rest: 0.45,
    sway: true,
    echo: 0.25,
    pan: 0.35,
  },
  guitar: { ratio: 1.003, bright: 7, dull: 0.6, loud: 0.042, ring: 0.09, rest: 0.7, pan: 0.1 },
  bells: {
    ratio: 2,
    bright: 1.5,
    dull: 0.06,
    loud: 0.045,
    ring: 0.14,
    rest: 0.1,
    echo: 0.4,
    pan: -0.45,
  },
  cowbell: { ratio: 1.51, bright: 1.2, dull: 0.03, loud: 0.1, ring: 0.08, rest: 0.3, pan: 0.25 },
  bell: { ratio: 3.5, bright: 3, dull: 0.4, loud: 0.16, ring: 0.6, rest: 0.18 },
};

export class Sound {
  constructor() {
    this.isOn = true;
    this.next = 0;
    this.gates = 0;
  }

  /** A browser stays silent until somebody has pressed something, so this waits for that. */
  start() {
    if (this.audio) return void this.audio.resume();
    this.audio = new AudioContext();
    this.out = this.audio.createGain();
    this.out.gain.value = this.isOn ? 0.8 : 0;
    const guard = this.audio.createDynamicsCompressor();
    this.out.connect(guard).connect(this.audio.destination);
    this.hiss = this.audio.createBuffer(1, this.audio.sampleRate, this.audio.sampleRate);
    const samples = this.hiss.getChannelData(0);
    for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
    this.#startMotor();
    this.#startGuide();
    if (this.tune) this.play(this.tune);
  }

  /** The melody comes back once or twice, a little later: cheap, and it makes a small band sound like a large one. */
  #makeEcho(beats) {
    this.echo = this.audio.createDelay(1);
    const again = this.audio.createGain();
    this.echo.delayTime.value = (60 / beats / 4) * 3;
    again.gain.value = 0.32;
    this.echo.connect(again).connect(this.echo);
    this.echo.connect(this.band);
  }

  turn(isOn) {
    this.isOn = isOn;
    if (this.audio) this.out.gain.setTargetAtTime(isOn ? 0.8 : 0, this.audio.currentTime, 0.02);
  }

  pause(isPaused) {
    if (!this.audio) return;
    if (isPaused) this.audio.suspend();
    else this.audio.resume();
  }

  /** `name` is one of content/music, or nothing at all. What was playing stops. */
  play(name) {
    this.tune = name;
    if (!this.audio) return;
    const now = this.audio.currentTime;
    if (this.band) {
      const before = this.band;
      before.gain.setTargetAtTime(0, now, 0.02);
      setTimeout(() => before.disconnect(), 300);
    }
    this.band = this.audio.createGain();
    this.band.connect(this.out);
    if (!name) return;
    this.bars = readTune(TUNES[name]);
    this.bar = 0;
    this.next = now + 0.08;
    this.#makeEcho(TUNES[name].beats);
  }

  /**
   * Call this often. It writes down whatever music comes soon, and keeps the motor going: `share` is how fast the van
   * is, against its top speed, or nothing at all when there's no van.
   */
  tick(share, isRough) {
    if (!this.audio) return;
    const now = this.audio.currentTime;
    this.motor.frequency.setTargetAtTime(
      34 + (share ?? 0) * 74 + (isRough ? Math.random() * 14 : 0),
      now,
      0.06,
    );
    this.motorLoud.gain.setTargetAtTime(share === undefined ? 0 : 0.03 + share * 0.02, now, 0.1);
    if (!this.tune) return;
    if (this.next < now - 1) this.next = now + 0.05; // the page was asleep
    while (this.next < now + AHEAD) this.#writeBar();
  }

  /** How many checkpoints there have been. Each makes the tune higher and faster, from the next bar on. */
  hurry(gates) {
    this.gates = gates;
  }

  #writeBar() {
    const { beats, isCalm } = TUNES[this.tune];
    const gates = isCalm ? 0 : this.gates;
    const length = 60 / (beats * FASTER ** gates) / 4;
    for (const { part, step, steps, notes } of this.bars[this.bar % this.bars.length]) {
      const at = this.next + step * length;
      for (const note of notes) {
        if (part === 'drums') this.#drum(note, at);
        else this.#note(part, pitchOf(note + HIGHER * gates), at, steps * length * 0.92, this.band);
      }
    }
    this.next += length * 16;
    this.bar++;
  }

  #note(voice, pitch, at, length, to = this.out) {
    const { ratio, bright, dull, loud, ring, rest, sway, echo, pan = 0 } = VOICES[voice];
    const { audio } = this;
    const tone = audio.createOscillator();
    const shaker = audio.createOscillator();
    const depth = audio.createGain();
    const volume = audio.createGain();
    tone.frequency.value = pitch;
    shaker.frequency.value = pitch * ratio;
    depth.gain.setValueAtTime(pitch * bright, at);
    depth.gain.setTargetAtTime(pitch * bright * rest, at, dull);
    volume.gain.setValueAtTime(0, at);
    volume.gain.linearRampToValueAtTime(loud, at + 0.006);
    volume.gain.setTargetAtTime(loud * 0.6, at + 0.01, 0.15);
    volume.gain.setTargetAtTime(0, at + length, ring / 4);
    shaker.connect(depth).connect(tone.frequency);
    const place = audio.createStereoPanner();
    place.pan.value = pan;
    tone.connect(volume).connect(place).connect(to);
    if (echo && to === this.band) {
      const sent = audio.createGain();
      sent.gain.value = echo;
      place.connect(sent).connect(this.echo);
    }
    const parts = [tone, shaker];
    if (sway && length > 0.3) {
      const wave = audio.createOscillator();
      const wide = audio.createGain();
      wave.frequency.value = 5.6;
      wide.gain.setValueAtTime(0, at + 0.18);
      wide.gain.linearRampToValueAtTime(pitch * 0.008, at + 0.4);
      wave.connect(wide).connect(tone.frequency);
      parts.push(wave);
    }
    for (const part of parts) {
      part.start(at);
      part.stop(at + length + ring);
    }
  }

  #drum(name, at) {
    const { band } = this;
    if ('kKC'.includes(name)) {
      this.#thump(190, 46, 0.62, 0.12, at, band);
      this.#noise(3000, 0.16, 0.012, at, band); // the click of the beater, which is what one hears on a small speaker
    }
    if (name === 's' || name === 'S') {
      this.#thump(260, 160, 0.34, 0.07, at, band);
      this.#noise(1500, name === 'S' ? 0.42 : 0.24, name === 'S' ? 0.16 : 0.08, at, band);
    }
    if ('hKS'.includes(name)) this.#noise(7600, 0.08, 0.035, at, band);
    if (name === 'C') this.#noise(4200, 0.24, 0.9, at, band);
    if (name === 't') this.#thump(280, 140, 0.5, 0.12, at, band);
    if (name === 'T') this.#thump(180, 85, 0.55, 0.15, at, band);
    if (name === 'b') this.#note('cowbell', 560, at, 0.05, band);
  }

  #thump(from, to, loud, length, at, out = this.out) {
    const tone = this.audio.createOscillator();
    const volume = this.audio.createGain();
    tone.frequency.setValueAtTime(from, at);
    tone.frequency.exponentialRampToValueAtTime(to, at + length);
    volume.gain.setValueAtTime(loud, at);
    volume.gain.exponentialRampToValueAtTime(0.001, at + length * 1.4);
    tone.connect(volume).connect(out);
    tone.start(at);
    tone.stop(at + length * 1.5);
  }

  #noise(above, loud, length, at, out = this.out) {
    const source = this.audio.createBufferSource();
    const filter = this.audio.createBiquadFilter();
    const volume = this.audio.createGain();
    source.buffer = this.hiss;
    filter.type = 'highpass';
    filter.frequency.value = above;
    volume.gain.setValueAtTime(loud, at);
    volume.gain.exponentialRampToValueAtTime(0.001, at + length);
    source.connect(filter).connect(volume).connect(out);
    source.start(at, Math.random() * 0.5, length + 0.05);
  }

  /** The van, which has seen better years. */
  #startMotor() {
    const { audio } = this;
    this.motor = audio.createOscillator();
    this.motorLoud = audio.createGain();
    const dull = audio.createBiquadFilter();
    this.motor.type = 'sawtooth';
    this.motor.frequency.value = 34;
    dull.frequency.value = 420;
    this.motorLoud.gain.value = 0;
    this.motor.connect(dull).connect(this.motorLoud).connect(this.out);
    this.motor.start();
  }

  /** For driving by ear: a tone that is on the side where one should go, and is gone when one is there. */
  #startGuide() {
    this.tone = this.audio.createOscillator();
    this.toneLoud = this.audio.createGain();
    this.toneSide = this.audio.createStereoPanner();
    this.toneLoud.gain.value = 0;
    this.tone.connect(this.toneLoud).connect(this.toneSide).connect(this.out);
    this.tone.start();
  }

  /** `off` is how far: below 0 is to the left. The two sides have different notes as well, for one ear or one speaker. */
  guide(off) {
    if (!this.audio) return;
    const now = this.audio.currentTime;
    const far = Math.min(1, Math.abs(off));
    this.toneLoud.gain.setTargetAtTime(far > 0.1 ? 0.12 + far * 0.2 : 0, now, 0.02);
    this.toneSide.pan.setTargetAtTime(Math.sign(off), now, 0.01);
    this.tone.frequency.setTargetAtTime(off < 0 ? 440 : 880, now, 0.01);
  }

  /** What happened, as a noise. */
  effect(what) {
    if (!this.audio) return;
    const now = this.audio.currentTime + 0.01;
    if (what === 'granted' || what === 'done') {
      for (const [index, note] of ['E5', 'G#5', 'B5', 'E6'].entries())
        this.#note('bell', pitchOf(noteOf(note)), now + index * 0.09, 0.25);
    } else if (what === 'back') {
      this.#note('bell', pitchOf(noteOf('B5')), now, 0.08);
      this.#note('bell', pitchOf(noteOf('E6')), now + 0.08, 0.15);
    } else if (what === 'lost') {
      for (let flap = 0; flap < 5; flap++)
        this.#noise(2600 + flap * 300, 0.2 - flap * 0.03, 0.05, now + flap * 0.07);
    } else if (what === 'bought') {
      this.#noise(900, 0.35, 0.18, now);
      for (const [index, note] of ['B5', 'G#5', 'E6'].entries())
        this.#note('bell', pitchOf(noteOf(note)), now + 0.05 + index * 0.05, 0.05);
    } else if (what === 'stamp') {
      this.#thump(140, 34, 0.9, 0.3, now);
      this.#noise(700, 0.5, 0.12, now);
    } else if (what === 'rival') {
      for (const [index, note] of ['B5', 'D#6', 'F#6', 'B6', 'F#6', 'D#6'].entries())
        this.#note('bell', pitchOf(noteOf(note)), now + index * 0.07, 0.2);
    } else if (what === 'bump') {
      this.#thump(120, 38, 0.7, 0.25, now);
      this.#noise(500, 0.4, 0.22, now);
    } else if (what === 'late') {
      for (const [index, note] of ['E4', 'D#4', 'D4', 'C#4'].entries())
        this.#note('lead', pitchOf(noteOf(note)), now + index * 0.32, index === 3 ? 1.1 : 0.28);
    }
  }
}
