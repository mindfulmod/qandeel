// The dot puzzle (DotPuzzle.js): dots sit where the real letter has them, filling
// holes never counts as knowing, and no touch is lost.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const src = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const window = { MiftahGame: { GardenPractice: { draggable() {} }, LettersArt: { inkBox: () => ({ left: 0.4, right: 0.4, up: 0.3, down: 0.2 }) } } };
for (const f of ["StoryKit.js", "DotPuzzle.js"]) new Function("window", src(f))(window);
const DotPuzzle = window.MiftahGame.DotPuzzle, L = DotPuzzle.LETTERS, item = (id) => ({ id, display: id });
const classes = () => { const on = new Set(); return { on, add: (...c) => c.forEach((x) => on.add(x)), remove: (...c) => c.forEach((x) => on.delete(x)), contains: (c) => on.has(c), toggle: (c, v) => (v ? on.add(c) : on.delete(c)) }; };
function game(more = {}) {
  const said = [], out = [];
  const g = Object.assign(Object.create(DotPuzzle.prototype), { alive: true, token: 1, round: 0, rounds: 5, resets: [], timers: new Set(), attempt: 0, queued: -1,
    targets: [item("ب"), item("ت"), item("ث")], root: { querySelector: () => null }, later() {}, after() {}, shake() { this.shook = true; },
    ctx: { reducedMotion: () => true, say: (i) => { said.push(i.id); return true; }, reportOutcome: (o) => out.push(o) } }, more);
  return { g, said, out };
}

test("it answers to the Dot garden's name and knows every dotted letter", () => {
  assert.equal(window.MiftahGame.GardenPractice.DotGarden, DotPuzzle);
  const count = { "ب": 1, "ت": 2, "ث": 3, "ن": 1, "ي": 2, "ج": 1, "خ": 1, "ذ": 1, "ز": 1, "ش": 3, "ض": 1, "ظ": 1, "غ": 1, "ف": 1, "ق": 2 };
  assert.deepEqual(Object.fromEntries(Object.entries(L).map(([k, v]) => [k, v[1]])), count);
  for (const c of Object.keys(L)) assert.equal(DotPuzzle.places(c).dots.length, count[c]);
});

test("the dots of ف ق ض ش stand over the loop or teeth on the right, and under for ب ي", () => {
  for (const c of "فقضشظ") assert.ok(L[c][4] > 0.1, c);
  for (const c of "بي") assert.equal(L[c][2], -1);
});

test("letters with the same body come together, and letters without dots are left out", () => {
  const ids = DotPuzzle.chooseLetters({ items: ["م", "ت", "ج", "ب", "ث"].map(item) }).map((i) => i.id);
  assert.deepEqual(ids, ["ت", "ب", "ث"]);
  assert.deepEqual(DotPuzzle.chooseLetters({ items: [item("م")], knownLetters: () => [item("ل"), item("ن")] }).map((i) => i.id), ["ن"]);
  assert.deepEqual(DotPuzzle.chooseLetters({ items: [item("م")] }), []);
});

test("every piece finds a hole, even two at once, and the board counts as taking part only", () => {
  const el = (extra) => ({ classList: classes(), querySelector: () => null, ...extra });
  const { g, out } = game({ phase: "board", target: item("ت"), filled: [false, false], pieces: [el({ disabled: false }), el({ disabled: false })], holes: [el(), el()] });
  g.put(1, g.nextHole()); g.put(1, g.nextHole()); assert.deepEqual(g.filled, [true, false]);
  g.put(0, g.nextHole()); assert.equal(g.phase, "done");
  assert.equal(out.length, 1); assert.equal(out[0].evidence, "motor_assembly_participation"); assert.equal(out[0].affectsStrength, false); assert.equal(out[0].correct, undefined);
});

test("only a letter heard and found without help counts as heard", async () => {
  const ta = item("ت"), ask = () => game({ phase: "ask", target: ta, offered: [ta, item("ب")], cards: [{ classList: classes() }, { classList: classes() }], listening: true, heard: true, assisted: false, visible: false, waiting: false, round: 3 });
  let { g, out, said } = ask(); g.choose(0); assert.equal(out[0].evidence, "independent_listening");
  ({ g, out, said } = ask()); g.choose(1); g.choose(1);
  assert.equal(out.length, 1); assert.equal(out[0].correct, false); assert.ok(g.cards[0].classList.contains("is-help")); assert.deepEqual(said, ["ت"]);
  g.choose(0); assert.equal(out[1].evidence, "supported_visible_matching");
  ({ g, out } = ask()); let heard; g.heard = false; g.ctx.say = () => new Promise((r) => { heard = r; });
  g.speak(); g.choose(0); assert.equal(out.length, 0); heard(true); await new Promise((r) => setImmediate(r));
  assert.equal(out.length, 1); assert.equal(out[0].evidence, "independent_listening");
});
