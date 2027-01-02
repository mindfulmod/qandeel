// Thing to letter (v456): the real thing, its letter-shaped friend, the plain letter.
const { test } = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const root = path.join(__dirname, "../../.."), read = (f) => fs.readFileSync(path.join(root, f), "utf8");

function load() {
  const timers = []; let now = 0;
  const made = [];
  const document = { createElement: () => {
    const on = {}, el = { dataset: {}, isConnected: false, disabled: false, innerHTML: "", setAttribute() {}, addEventListener: (k, f) => { on[k] = f; }, click: () => on.click(), remove() { el.isConnected = false; } };
    made.push(el); return el;
  } };
  const window = { MiftahGame: {} };
  const ctx = vm.createContext({ window, document, setTimeout: (fn, ms) => { const t = { fn, at: now + ms }; timers.push(t); return t; }, clearTimeout: (t) => { const i = timers.indexOf(t); if (i >= 0) timers.splice(i, 1); } });
  for (const f of ["LettersStrokes", "GardenAnimals", "LetterFriends", "LetterVoiceClips", "ThingToLetter"]) vm.runInContext(read(`src/letters/${f}.js`), ctx);
  const ns = window.MiftahGame, art = read("src/letters/LettersArt.js");
  ns.LettersArt = { stickerMotif: (id) => new RegExp(`\\n    ${id}: \``).test(art) ? "<svg ><path d=''/></svg>" : "<svg ></svg>", letterSign: () => "<svg></svg>" };
  const run = (ms) => { const end = now + ms; for (;;) { const t = timers.filter((x) => x.at <= end).sort((a, b) => a.at - b.at)[0]; if (!t) break; timers.splice(timers.indexOf(t), 1); now = t.at; t.fn(); } now = end; };
  return { ns, T: ns.ThingToLetter, run, made };
}
const start = (o = {}) => {
  const f = load(), said = [], heard = []; let letters = 0, end;
  const layer = f.T.play({ host: { appendChild: (el) => { el.isConnected = true; } }, char: o.char || "ب", quiet: o.quiet, sfx: (n) => heard.push(n), say: (i, done) => { said.push(i.speak); end = done; }, then: () => { letters += 1; } });
  return { ...f, layer, said, heard, letters: () => letters, endSpeech: () => end() };
};

test("every letter has a real thing that starts with it, and a voice for its name", () => {
  const { T, ns } = load();
  for (const c of ns.LetterFriends.CHARS) {
    assert.ok(T.has(c), `${c} has a real thing`);
    const word = ns.LetterFriends.item(c).speak;
    assert.equal([...word][0] === "أ" ? "ا" : [...word][0], c);
    if (!T.QUIET.includes(c)) assert.ok(ns.LETTER_VOICE_CLIPS[word.normalize("NFC")], `${word} is recorded`);
  }
  assert.equal(T.has("بَ"), false, "a letter with its mark keeps its own lesson");
});

test("thing, friend, letter: the name is heard out, and the letter comes once", () => {
  const g = start();
  assert.equal(g.layer.dataset.step, "thing");
  g.run(500); assert.deepEqual(g.said, ["بَطَّة"]);
  g.run(900); assert.equal(g.layer.dataset.step, "thing", "waits for the voice");
  g.endSpeech(); g.run(400); assert.equal(g.layer.dataset.step, "friend");
  g.run(1500); assert.equal(g.layer.dataset.step, "letter"); assert.equal(g.letters(), 1);
  g.run(9000); assert.equal(g.letters(), 1); assert.equal(g.layer.isConnected, false);
});

test("it goes on by itself when no voice comes, and taps move it along", () => {
  const silent = start(); silent.run(6000); assert.equal(silent.letters(), 1);
  const muted = start({ quiet: true }); muted.run(3500); assert.equal(muted.letters(), 1); assert.deepEqual(muted.said, []);
  const taps = start(); taps.layer.click(); assert.equal(taps.layer.dataset.step, "friend"); taps.layer.click(); taps.run(9000); assert.equal(taps.letters(), 1);
  const late = start(); late.run(500); late.layer.click(); late.endSpeech(); late.run(1400); assert.equal(late.layer.dataset.step, "friend", "a late voice does not restart the step");
});

test("the frog only croaks until its recording is right; leaving stops everything", () => {
  const frog = start({ char: "ض" }); frog.run(6000);
  assert.deepEqual(frog.said, []); assert.equal(frog.heard[0], "friend-frog"); assert.equal(frog.letters(), 1);
  const left = start(); left.layer.isConnected = false; left.run(9000); assert.equal(left.letters(), 0); assert.deepEqual(left.said, []);
});

test("only the first meeting of a plain letter is told, and a hidden letter never takes a tap", () => {
  const game = read("src/letters/LettersGame.js");
  assert.match(game, /const thing = !parts && ns\.ThingToLetter\?\.has\(card\.display\)/);
  assert.match(game, /if \(thing\) return tellThing\(born\);/);
  assert.match(read("styles/letters-thing.css"), /\.lf \.lf-type \{ pointer-events: none; \}/);
});
