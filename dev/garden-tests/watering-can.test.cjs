// The thirsty flowers (WateringCan.js): same learning record and saved state as
// the gates it replaces, and no touch is ever lost.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const src = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const window = { MiftahGame: {} };
for (const f of ["WaterGarden.js", "StoryKit.js", "WateringCan.js"]) new Function("window", src(f))(window);
const ns = window.MiftahGame, WateringCan = ns.WateringCan, item = (id) => ({ id, display: id });
const pots = (n) => Array.from({ length: n }, () => { const on = new Set(); return { classList: { add: (c) => on.add(c), remove: (c) => on.delete(c), contains: (c) => on.has(c) } }; });
function game(more = {}) {
  const said = [], outcomes = [], want = item("ب"), g = Object.assign(Object.create(WateringCan.prototype), { alive: true, round: 0, rounds: 3, token: 1, attempt: 0, queued: -1, helped: new Set(),
    offered: [want, item("م")], target: want, pots: pots(2), heard: true, visible: false, assisted: false, listening: true, allowRecall: true, bloomed: [false, false, false],
    ctx: { reportOutcome: (o) => outcomes.push(o), say: (i) => { said.push(i.id); return true; } },
    pour(i, done) { this.poured = i; this.done = done; }, over(i) { this.hovering = i; }, rest() {}, shake() { this.shook = true; }, teach() {}, later() {}, stars() {} }, more);
  return { g, said, outcomes };
}

test("the watering can answers to the water game's name and keeps its saved state", () => {
  assert.equal(ns.GardenPractice.WaterGarden, WateringCan);
  assert.deepEqual(WateringCan.state({ bloomed: [true], open: [false, true] }), { open: [false, true, false], away: [false, false, false], bloomed: [true, false, false] });
});

test("the letter heard and found without help counts as heard; once shown it counts as matched", () => {
  let { g, outcomes } = game(); g.choose(0);
  assert.equal(outcomes[0].evidence, "independent_listening"); assert.equal(outcomes[0].correct, true); assert.equal(g.poured, 0);
  ({ g, outcomes } = game({ visible: true })); g.choose(0);
  assert.equal(outcomes[0].evidence, "supported_visible_matching"); assert.equal(outcomes[0].independent, false);
});

test("a wrong flower only shakes its head, the letter is shown and said again, and it can't be wrong twice", () => {
  const { g, said, outcomes } = game({ ctx: null }); const outs = []; g.ctx = { reportOutcome: (o) => outs.push(o), say: (i) => { said.push(i.id); return true; } };
  g.choose(1);
  assert.equal(outs[0].correct, false); assert.ok(g.shook && g.assisted && g.visible); assert.ok(g.pots[0].classList.contains("is-help")); assert.deepEqual(said, ["ب"]);
  g.choose(1); assert.equal(outs.length, 1); assert.equal(g.poured, undefined);
  g.choose(0); assert.equal(outs[1].evidence, "supported_visible_matching"); assert.equal(g.poured, 0); assert.equal(outcomes.length, 0);
});

test("a flower touched while the voice still speaks is answered when it has finished", async () => {
  let heard; const { g, outcomes } = game({ heard: false }); g.ctx.say = () => new Promise((r) => { heard = r; });
  g.speak(); assert.equal(g.waiting, true); g.choose(0);
  assert.equal(g.hovering, 0); assert.equal(outcomes.length, 0);
  heard(true); await new Promise((r) => setImmediate(r));
  assert.equal(outcomes.length, 1); assert.equal(outcomes[0].evidence, "independent_listening"); assert.equal(g.poured, 0);
});

test("a flower that drank is saved, and earlier blooms are never lost", () => {
  const saved = []; const { g } = game({ bloomed: [false, true, false] }); g.ctx.saveWaterState = (s) => saved.push(s);
  g.choose(0); g.done(); assert.deepEqual(saved, [{ bloomed: [true, true, false] }]); assert.equal(g.round, 1);
});
