// Two Quran words are heard from the reciter until their recordings are made
// again; everything else keeps the garden's voice.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const game = fs.readFileSync(path.resolve(__dirname, "../../..", "src/letters/LettersGame.js"), "utf8");
const RECITER_WORDS = new Function(`${game.match(/const RECITER_WORDS = .*?;(?=\n)/)[0]} return RECITER_WORDS;`)();
const ANTS = [...RECITER_WORDS][1];

test("only the two words that came out wrong go to the reciter", () => {
  const body = game.slice(game.indexOf("    say(item, onEnd) {"), game.indexOf("    reciter() {"));
  const say = new Function("ns", "navigator", "RECITER_WORDS", `return ({ ${body} }).say;`)({ RecitationAudio: class {} }, { onLine: true }, RECITER_WORDS);
  const calls = [], self = { sound: { enabled: true }, voice: { has: () => true }, recite: (i) => calls.push(["reciter", i.display]), speak: (t) => calls.push(["garden", t]) };
  const data = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../..", "data/surah-111.json"), "utf8"));
  for (const w of data.ayahs[3].words) say.call(self, { display: w.arabic, speak: w.arabic, audioPath: "wbw/111_004_003.mp3" });
  say.call(self, { display: ANTS, speak: ANTS.normalize("NFD"), audioPath: "wbw/027_018_006.mp3" });
  say.call(self, { display: "ب", speak: "بَاءْ" });
  assert.deepEqual(calls.map((c) => c[0]), ["garden", "garden", "reciter", "reciter", "garden"]);
});

test("the butterfly and the drop stay out of the picture games, and their letters keep a picture", () => {
  const ns = {};
  new Function("window", fs.readFileSync(path.resolve(__dirname, "../../..", "src/letters/PictureWords.js"), "utf8"))({ MiftahGame: ns });
  assert.deepEqual(ns.PictureWords.LIST.filter((p) => /butterfly|drop/.test(p.id)), []);
  assert.ok(ns.PictureWords.byChar("\u0641").length >= 2 && ns.PictureWords.byChar("\u0642").length >= 2);
});

test("the first finished tap opens the reciter's player with real silence, once", () => {
  const src = new Function(`${game.match(/const SILENCE = .*?;(?=\n)/)[0]} return SILENCE;`)();
  const wav = Buffer.from(src.split(",")[1], "base64");
  assert.equal(wav.toString("latin1", 0, 4), "RIFF");
  assert.equal(wav.length, wav.readUInt32LE(4) + 8);
  assert.ok(wav.subarray(44).every((b) => b === 0x80));
  const body = game.slice(game.indexOf("    reciter() {"), game.indexOf("    recite(item, onEnd) {")).replace("    unlockReciter", "    ,unlockReciter");
  const plays = [];
  class Audio { constructor() { this.paused = true; } play() { plays.push(this.src); return Promise.resolve(); } }
  const self = new Function("ns", "Audio", "SILENCE", `return ({ ${body} });`)({ RecitationAudio: class {} }, Audio, src);
  self.sound = { enabled: true };
  self.unlockReciter(); self.unlockReciter();
  assert.deepEqual(plays, [src]);
  assert.match(game, /isTrusted\) \{ this\.unlockSpeech\(true\); this\.unlockReciter\(\)/);
});

// One player, one clock: what the child hears when the connection is good, slow or gone.
function garden() {
  const body = game.slice(game.indexOf("    say(item, onEnd) {"), game.indexOf("    canSpeak(item) {")).replace(/\n    (reciter|unlockReciter|recite)\(/g, "\n    ,$1(");
  const clock = { now: 1000, timers: [] }, heard = [], ends = [];
  const el = { src: "", paused: true, duration: 1, currentTime: 0, pause() { this.paused = true; }, play() { this.paused = false; return Promise.resolve(); } };
  class RecitationAudio { constructor() { this.el = el; } playWord(path) { el.src = `https://host/${path}`; el.play(); } }
  const self = new Function("ns", "navigator", "Audio", "SILENCE", "setTimeout", "clearTimeout", "Date", "RECITER_WORDS", `return ({ ${body} });`)(
    { RecitationAudio }, { onLine: true }, class {}, "data:silence",
    (f, ms) => { const t = { f, at: clock.now + ms }; clock.timers.push(t); return t; }, (t) => { if (t) t.off = true; }, { now: () => clock.now }, RECITER_WORDS);
  Object.assign(self, { sound: { enabled: true, setSpeaking() {} }, stopSpeech() { this.speechTurn = (this.speechTurn || 0) + 1; el.pause(); },
    voice: { play(text, job) { heard.push(text); job.onstart(); return true; } }, speak(text) { this.stopSpeech(); heard.push(text); }, afterNote: (turn, f) => f() });
  const pass = (ms) => { clock.now += ms; for (const t of [...clock.timers]) if (!t.off && t.at <= clock.now) { t.off = true; t.f(); } };
  const word = (n) => self.recite({ display: `w${n}`, audioPath: `wbw/${n}.mp3` }, () => ends.push(n));
  return { self, el, pass, word, heard, ends };
}

test("a good connection: only the reciter is heard, and the word ends once", () => {
  const g = garden(); g.word(1);
  g.el.onplaying(); g.pass(1000); g.el.onended(); g.pass(60000);
  assert.deepEqual([g.heard, g.ends], [[], [1]]);
});

test("the first tap's silence can't start or end the word that follows it", () => {
  const g = garden(); g.word(1); g.el.src = "data:silence";
  g.el.onplaying(); g.el.onended(); g.el.onerror();
  assert.deepEqual([g.heard, g.ends], [[], []]);
});

test("a slow or broken connection: the garden's voice steps in, and reads the next half minute", () => {
  const g = garden(); g.word(1); g.pass(2500);
  assert.deepEqual(g.heard, ["w1"]);
  g.pass(5000); g.word(2);
  assert.deepEqual(g.heard, ["w1", "w2"], "no second wait");
  g.pass(30000); g.word(3); g.el.onerror();
  assert.deepEqual(g.heard, ["w1", "w2", "w3"]);
});

test("a word that stops halfway is read by the garden instead of never ending", () => {
  const g = garden(); g.word(1); g.el.onplaying(); g.pass(2600);
  assert.deepEqual(g.heard, ["w1"]);
});

test("a child who taps another word first hears only that one", () => {
  const g = garden(); g.word(1); g.pass(500); g.word(2); g.pass(600);
  assert.deepEqual(g.heard, []);
  g.el.onplaying(); g.el.onended();
  assert.deepEqual(g.ends, [2]);
});

test("a quick child on a slow connection still hears the next word", () => {
  const g = garden(); g.word(1); g.pass(900); g.word(2); g.pass(5000);
  assert.deepEqual(g.heard, ["w2"]);
});
