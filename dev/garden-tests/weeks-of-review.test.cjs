// Four weeks of review must reach what a child was taught, not circle a few
// items (2026-12-31, found with dev/autoplay.cjs).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const DAY = 86400000;

function garden() {
  const store = new Map(), clock = { now: 1e12 };
  class Moved extends Date { static now() { return clock.now; } }
  const window = {};
  const context = { window, Date: Moved, Math, JSON, localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) } };
  for (const f of ["LettersStrength.js", "GardenLearning.js"]) vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), context);
  return { ...window.MiftahGame, clock };
}
const answer = (g, id, correct, evidence = "supported_visible_matching") => {
  g.clock.now += 1000;
  g.LettersStrength.recordOutcome({ itemId: id, correct, evidence, skill: "letter-name", sessionId: String(g.clock.now) });
};
const items = (n) => Array.from({ length: n }, (_, i) => ({ id: `i${i}`, display: `i${i}`, objective: "letter-name" }));

test("daily review reaches every item a child has met within four weeks, answered by eye", () => {
  const g = garden(), pool = items(300), met = pool.slice(0, 80);
  met.forEach((item) => answer(g, item.id, true));
  const seen = new Map();
  for (let day = 1; day <= 28; day += 1) {
    g.clock.now += DAY;
    const today = g.LettersStrength.reviewItems(pool, 6);
    assert.equal(new Set(today.map((i) => i.id)).size, 6);
    g.LettersStrength.beginReview(today);
    today.forEach((item) => { answer(g, item.id, true); seen.set(item.id, (seen.get(item.id) || 0) + 1); });
  }
  const back = met.filter((item) => seen.has(item.id)).length;
  assert.ok(back >= 75, `${back} of 80 came back`);
  assert.ok(Math.max(...seen.values()) <= 6, `one item came ${Math.max(...seen.values())} times`);
});

test("a missed item still comes back before one answered well on the same day", () => {
  const g = garden(), pool = items(20);
  pool.forEach((item) => answer(g, item.id, true, "independent_listening"));
  answer(g, "i7", false, "independent_listening");
  g.clock.now += 2 * DAY;
  assert.ok(g.LettersStrength.reviewItems(pool, 3).some((item) => item.id === "i7"));
});

test("adventures do not open with the same two letters again and again", () => {
  const g = garden(), known = items(28);
  known.slice(0, 6).forEach((item) => { for (let n = 0; n < 3; n += 1) answer(g, item.id, true, "independent_listening"); });
  answer(g, "i5", false, "independent_listening");
  for (let n = 0; n < 5; n += 1) answer(g, "i0", true, "independent_listening");
  let recent = [];
  const openers = [], seconds = [];
  for (let n = 0; n < 12; n += 1) {
    g.clock.now += DAY / 2;
    const plan = g.GardenLearning.plan(g.LettersStrength, known, { now: g.clock.now, recentIds: recent }).map((i) => i.id);
    assert.equal(new Set(plan).size, 3);
    openers.push(plan[0]); seconds.push(plan[1]);
    plan.forEach((id) => answer(g, id, true)); // by eye, as a gentle adventure asks
    recent = [...recent.filter((id) => !plan.includes(id)), ...plan].slice(-28);
  }
  const most = (list) => Math.max(...list.map((id) => list.filter((x) => x === id).length));
  assert.ok(most(openers) <= 4, openers.join());
  assert.ok(most(seconds) <= 6, seconds.join());
  assert.ok(seconds.every((id, n) => n === 0 || id !== seconds[n - 1]), seconds.join());
  assert.ok(seconds.includes("i5"), "the missed letter is among them");
});

test("a child who seldom answers by ear gets a change of letters too", () => {
  const g = garden(), known = items(28);
  known.forEach((item) => { for (let n = 0; n < 3; n += 1) answer(g, item.id, true); });
  answer(g, "i3", true, "independent_listening");
  for (const id of ["i4", "i9"]) answer(g, id, false, "independent_listening");
  let recent = ["i3", "i4", "i0"];
  const all = [];
  for (let n = 0; n < 15; n += 1) {
    g.clock.now += DAY / 2;
    const plan = g.GardenLearning.plan(g.LettersStrength, known, { now: g.clock.now, recentIds: recent }).map((i) => i.id);
    plan.forEach((id) => { answer(g, id, true); all.push(id); });
    recent = [...recent.filter((id) => !plan.includes(id)), ...plan].slice(-28);
  }
  const most = Math.max(...all.map((id) => all.filter((x) => x === id).length));
  assert.ok(most <= 5, `one letter was in ${most} of 15 adventures`);
  assert.ok(new Set(all).size >= 20, `${new Set(all).size} letters in 15 adventures`);
});
