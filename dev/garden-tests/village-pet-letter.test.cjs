// The village pet says a letter it has learned (2027-01-01).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const game = fs.readFileSync(path.join(__dirname, "..", "LettersGame.js"), "utf8");
const at = game.indexOf("\n    patVillagePet("), code = game.slice(at + 1, game.indexOf("\n    }\n", at) + 6);

function village({ known = [{ char: "ا" }, { char: "ب" }], street } = {}) {
  let now = 10000; const jobs = [], log = [];
  const box = { left: 0, top: 0, width: 390, height: 664 };
  const el = { isConnected: true, street, addEventListener() {}, removeEventListener() {}, append() {}, getBoundingClientRect: () => box, querySelector: (q) => (q === ".vs-pet" ? null : { getBoundingClientRect: () => box }) };
  const context = { Date: { now: () => now }, setTimeout: (go, ms) => jobs.push([now + ms, go]), Math, g: null, document: { createElement: () => ({ style: { setProperty() {} }, setAttribute() {}, remove() {} }) } };
  vm.runInNewContext(`g = { ${code} }`, context);
  const g = Object.assign(context.g, { pet: {}, sound: { voice: () => log.push("call") }, feel: { point: () => log.push("gate") }, petKnowledge: () => known, petSays: (l) => log.push(l.char) });
  const run = (ms) => { now += ms; for (const j of jobs.splice(0)) if (j[0] <= now) j[1](); else jobs.push(j); };
  return { g, log, pat: (wait = 0) => { g.patVillagePet(el, null); run(wait); } };
}
const letters = (log) => log.filter((x) => x.length === 1);

test("quick pats say one letter, and a later pat says another", () => {
  const v = village(); for (let i = 0; i < 3; i += 1) v.pat(300);
  assert.equal(letters(v.log).length, 1);
  v.pat(3000); v.pat(500);
  const said = letters(v.log); assert.equal(said.length, 2); assert.notEqual(said[0], said[1]);
});

test("it is quiet over a voice, in a doorway, and before the first letters", () => {
  const a = village(); a.g.sound.speaking = true; a.pat(900); assert.deepEqual(a.log, []);
  const b = village({ street: { busy: true } }); b.pat(900); assert.deepEqual(b.log, []);
  const c = village({ known: [] }); c.pat(900); assert.deepEqual(c.log, ["call"]);
});

test("every fourth pat points to the lessons, where the street doesn't", () => {
  const v = village(); for (let i = 0; i < 8; i += 1) v.pat(200);
  assert.equal(v.log.filter((x) => x === "gate").length, 2);
  const s = village({ street: { busy: false } }); for (let i = 0; i < 8; i += 1) s.pat(200);
  assert.ok(!s.log.includes("gate"));
});
