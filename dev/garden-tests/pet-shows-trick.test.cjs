// The pet shows what it learned after a game, not only in its room (2027-01-01).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const game = fs.readFileSync(path.join(__dirname, "..", "LettersGame.js"), "utf8");
const method = (name) => { const at = game.indexOf(`\n    ${name}(`); assert.ok(at > 0, name); return game.slice(at + 1, game.indexOf("\n    }\n", at) + 6); };

function play({ seen = [], speaking = false } = {}) {
  let now = 1e6; const jobs = [], log = [], store = { seen }, touch = [];
  const classes = new Set(["party-pet"]);
  const pet = { isConnected: true, classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c) }, matches: (s) => s === ".pet-big" && classes.has("pet-big"), querySelector: () => ({}) };
  const el = { isConnected: true, addEventListener: (type, go) => touch.push(go) };
  const context = { Date: { now: () => now }, setTimeout: (go, ms) => jobs.push([now + ms, go]), Math, Set, g: null,
    PET_TRICKS: [{ id: "spin", family: "boat" }, { id: "hop", family: "smile" }],
    ns: { LETTERS_DATA: { packs: [{ id: "boat", letters: [{ char: "ا" }, { char: "ب" }] }, { id: "smile", letters: [{ char: "ج" }] }] }, LettersStrength: { mastery: (c) => (c === "ا" ? 0.2 : 0.9) } } };
  vm.runInNewContext(`g = { ${method("freshTrick")}, ${method("showFreshTrick")} }`, context);
  const g = Object.assign(context.g, { pet: {}, sound: { speaking, noteLeft: () => 0 }, petTricks: () => ["spin"], grownMark: (a, b, v) => v,
    loadJSON: () => store.seen, saveJSON: (k, v) => { store.seen = v; }, performTrick: (e, id) => log.push(id), confettiAt() {}, petSays: (l) => log.push(l.char) });
  const run = (ms) => { const end = now + ms; for (;;) { jobs.sort((a, b) => a[0] - b[0]); if (!jobs.length || jobs[0][0] > end) break; const [t, go] = jobs.shift(); now = t; go(); } now = end; };
  return { g, el, pet, log, store, run, touch: () => touch.forEach((go) => go()) };
}

test("a strong letter is said, then the trick it taught, once", () => {
  const p = play(); p.g.showFreshTrick(p.el, p.pet, null, 1000);
  p.run(900); assert.deepEqual(p.log, []);
  p.run(4000); assert.deepEqual(p.log, ["ب", "spin"]); assert.deepEqual([...p.store.seen], ["spin"]);
  p.g.showFreshTrick(p.el, p.pet, null, 0); p.run(4000); assert.equal(p.log.length, 2);
});

test("it waits for a voice and for busy fingers", () => {
  const p = play({ speaking: true }); p.g.showFreshTrick(p.el, p.pet, null, 0);
  p.run(3000); assert.deepEqual(p.log, []);
  p.g.sound.speaking = false; p.touch(); p.run(1000); assert.deepEqual(p.log, []);
  p.run(3000); assert.deepEqual(p.log, ["ب", "spin"]);
});

test("poking the pet starts it and never stops it", () => {
  const p = play(), poke = p.g.showFreshTrick(p.el, p.pet, null, 5000);
  p.run(500); p.touch(); assert.equal(poke(), true); p.run(300); p.touch(); assert.equal(poke(), true); p.run(3000);
  assert.deepEqual(p.log, ["ب", "spin"]); assert.equal(poke(), false);
});

test("a child who leaves before the trick sees it another time", () => {
  const p = play(); p.g.showFreshTrick(p.el, p.pet, null, 0);
  p.run(300); p.el.isConnected = false; p.run(9000);
  assert.deepEqual(p.log, ["ب"]); assert.deepEqual([...p.store.seen], []);
});

test("the family just played with goes first", () => {
  const p = play(); p.g.petTricks = () => ["spin", "hop"]; p.g.session = { items: [{ display: "ج" }] };
  assert.equal(p.g.freshTrick().id, "hop");
  p.g.session = null; assert.equal(p.g.freshTrick().id, "spin");
});

test("it belongs to endings: the chapter's party, a finished toy and the pet's room", () => {
  assert.equal(game.match(/this\.showFreshTrick\??\.?\(/g).length, 3);
});
