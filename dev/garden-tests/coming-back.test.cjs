// What brings a child back (2026-12-31): being greeted, knowing where to go,
// and finding the same toy again. Never a streak, a loss or a missed day.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const game = fs.readFileSync(path.join(__dirname, "..", "LettersGame.js"), "utf8");
const from = game.indexOf("    greetInVillage(el, rig) {");
const source = game.slice(from, game.indexOf("\n    }\n", from) + 6).trim();

function visit({ greeted = "", audio = "running" } = {}) {
  const calls = [], timers = [], taps = [], saved = {};
  const make = new Function("todayStr", "GREET_KEY", "setTimeout", `return ({ ${source} });`);
  const g = Object.assign(make(() => "2026-12-31", "greeted", fn => timers.push(fn)), {
    pet: { species: "blob" }, sound: { base: { ctx: { state: audio } }, voice: () => calls.push("voice") },
    loadJSON: () => greeted, saveJSON: (k, v) => { saved[k] = v; },
  });
  const el = { isConnected: true, addEventListener: (_, fn) => taps.push(fn) };
  const flush = () => { while (timers.length) timers.shift()(); };
  return { g, el, rig: { wave: () => calls.push("wave") }, calls, taps, saved, flush };
}

test("the first village visit of the day waves and calls, once", () => {
  const v = visit();
  assert.equal(v.g.greetInVillage(v.el, v.rig), true); v.flush();
  assert.deepEqual(v.calls, ["wave", "voice"]); assert.equal(v.saved.greeted, "2026-12-31");
  assert.equal(v.g.greetInVillage(v.el, v.rig), false);
  const again = visit({ greeted: "2026-12-31" });
  assert.equal(again.g.greetInVillage(again.el, again.rig), false);
});

test("a phone that is silent until touched keeps the call for the first tap", () => {
  const v = visit({ audio: "suspended" });
  v.g.greetInVillage(v.el, v.rig); v.flush();
  assert.deepEqual(v.calls, ["wave"]);
  v.taps[0](); v.flush();
  assert.deepEqual(v.calls, ["wave", "wave", "voice"]);
});

test("a child who left at once is greeted next time", () => {
  const v = visit(); v.g.greetInVillage(v.el, v.rig); v.el.isConnected = false; v.flush();
  assert.deepEqual(v.calls, []); assert.equal(v.saved.greeted, undefined);
});

test("a still returning child is shown the gate, and the toy chest remembers its shelf", () => {
  assert.match(game, /if \(this\.progress\.done\.length\) this\.idlePoint\(el, 12000, '\.vg-spot\[data-go="journey"\]'\);/);
  assert.match(game, /this\.loadJSON\(SHELF_KEY,null\)/); assert.match(game, /this\.saveJSON\(SHELF_KEY,/);
});
