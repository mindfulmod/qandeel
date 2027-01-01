// The letter speaks alone (2026-12-31): the answer's note fades before the voice starts.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = file => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const tick = () => new Promise(resolve => setTimeout(resolve, 5));

function setup() {
  const window = { MiftahGame: {} }, starts = [], stops = [];
  for (const f of ["LettersSound.js", "LettersVoice.js"]) vm.runInNewContext(source(f), { window, setTimeout, clearTimeout, performance: { now: () => 0 }, Math });
  const ctx = {
    currentTime: 10, state: "running", destination: {},
    createGain: () => ({ gain: { value: 1 }, connect() {}, disconnect() {} }),
    createBufferSource: () => ({ connect() {}, disconnect() {}, start(at) { starts.push(at ?? ctx.currentTime); }, stop() { stops.push(ctx.currentTime); } }),
    decodeAudioData: async () => ({}),
  };
  const base = { enabled: true, ctx, master: { gain: { value: 1 } }, unlock() {}, tone() {}, noise() {}, play() {}, streakMelody() {} };
  const sound = new window.MiftahGame.LettersSound(base);
  const voice = new window.MiftahGame.LettersVoice({ clips: { "فِي": "a.wav", "حِي": "b.wav" }, names: [], getContext: () => ctx, waitFor: () => sound.noteLeft(), fetch: async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(0) }) });
  return { ctx, base, sound, voice, starts, stops };
}

test("a letter waits for the right-answer note, and never for long", async () => {
  const s = setup();
  s.sound.streakMelody(1); s.sound.play("ripple");
  s.voice.play("فِي"); await tick();
  const wait = s.starts[0] - 10;
  assert.ok(wait > 0.12 && wait <= 0.3, `waited ${wait}`);
  s.sound.streakMelody(2);
  assert.ok(s.sound.noteLeft() < 0.26);
});

test("a letter with no note before it starts at once", async () => {
  const s = setup();
  s.voice.play("فِي"); await tick();
  for (const cue of ["click", "ripple", "splash", "chime"]) s.sound.play(cue);
  s.voice.play("حِي"); await tick();
  assert.deepEqual(s.starts, [10, 10]);
  s.sound.play("correct"); s.ctx.currentTime = 11;
  s.voice.play("فِي"); await tick();
  assert.equal(s.starts[2], 11, "a note that has faded holds nothing back");
});

test("a quick next tap drops a letter that has not begun, and muting leaves no wait", async () => {
  const s = setup();
  s.sound.play("correct"); s.voice.play("فِي"); await tick();
  s.voice.cancel();
  assert.equal(s.stops.length, 1);
  s.sound.play("correct"); s.voice.play("حِي"); await tick();
  assert.equal(s.starts.length, 2);
  s.base.enabled = false;
  assert.equal(s.sound.noteLeft(), 0);
});

test("the phone's own voice and the reciter wait as well, unless something newer spoke", async () => {
  const game = source("LettersGame.js"), body = game.match(/\n    afterNote\(turn, speak\) \{\n([\s\S]*?)\n    \}\n/)[1];
  const afterNote = new Function("turn", "speak", body), said = [];
  const g = { speechTurn: 1, sound: { noteLeft: () => 0.02 } };
  afterNote.call(g, 1, () => said.push("old")); g.speechTurn = 2;
  afterNote.call(g, 2, () => said.push("new"));
  assert.deepEqual(said, []);
  await new Promise(resolve => setTimeout(resolve, 40));
  assert.deepEqual(said, ["new"]);
  g.sound.noteLeft = () => 0; afterNote.call(g, 2, () => said.push("now"));
  assert.deepEqual(said, ["new", "now"]);
  assert.match(game, /this\.afterNote\(turn, \(\) => r\.playWord/);
  assert.match(game, /this\.afterNote\(this\.speechTurn, \(\) => \{ try \{ speechSynthesis\.speak/);
});

test("the extra ring after a miss stays out while the letter is spoken", async () => {
  const s = setup(), rung = [];
  s.base.play = name => rung.push(name); s.base.tone = () => rung.push("tone");
  s.sound.streakMelody(1); s.sound.setSpeaking(true); s.voice.play("فِي"); await tick();
  s.ctx.currentTime += 0.16; s.sound.encourage();
  assert.deepEqual(rung, [], "nothing rings over the letter");
  s.sound.setSpeaking(false);
  s.ctx.currentTime += 1; s.sound.encourage();
  assert.ok(rung.length > 0, "a game that says nothing still rings");
  assert.ok(s.sound.noteLeft() > 0.25, "a letter that follows the ring waits for it");
  const game = source("LettersGame.js");
  assert.match(game, /if \(comeback\) setTimeout\(\(\) => \{ try \{ this\.sound\.encourage\?\.\(\); \} catch \{\} \}, 160\);/);
});
