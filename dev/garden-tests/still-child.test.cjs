// A still child is always shown the way (2026-12-31).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const game = fs.readFileSync(path.resolve(__dirname, "../../../src/letters/LettersGame.js"), "utf8");
const story = fs.readFileSync(path.resolve(__dirname, "../../../src/letters/StoryGarden.js"), "utf8");
const method = (name, args) => {
  const from = game.indexOf(`    ${name}(${args}) {`);
  return game.slice(from, game.indexOf("\n    }\n", from) + 6).trim();
};

test("a child who touches once and then waits is shown the way again, and the first story points at its arrow", () => {
  let press, target = { getClientRects: () => [1], getBoundingClientRect: () => ({ bottom: 400, top: 300 }) }; const timers = [], points = [];
  const context = { window: { innerHeight: 844 }, clearTimeout() { timers.length = 0; }, setTimeout: (f, ms) => { timers.push({ f, ms }); return {}; } };
  vm.runInNewContext(`g = { ${method("idlePoint", 'screenEl, ms = 10000, pick = ".meet-bud, .meet-piece:not(.is-set), .stars-next, .meet-next, .party-next"')} }`, context);
  Object.assign(context.g, { progress: { done: ["a"] }, feel: { point: (t) => points.push(t) } });
  const screen = { isConnected: true, addEventListener: (_, f) => { press = f; }, querySelectorAll: () => [target] };
  const run = () => timers.splice(0).forEach((t) => t.f());
  context.g.idlePoint(screen); run(); run(); run();
  assert.equal(points.length, 2, "two hands, then quiet");
  press(); assert.equal(timers[0].ms, 10000); run();
  assert.equal(points.length, 3);
  // The arrow comes late, after a letter's story: shown soon after, not a whole wait later.
  const late = target; target = { ...late, hidden: true }; press(); run(); run();
  assert.equal(points.length, 3); assert.equal(timers[0].ms, 1000);
  target = late; run(); assert.equal(points.length, 4);
  assert.match(story, /this\.idlePoint\?\.\(el, 6000, "\.sg-next"\)/);
});

test("a child who only walks about the village is shown the lessons at a pause, twice at most, and not once the pet yawns", () => {
  let press, now = 0, sleepy = false; const timers = [], points = [], gate = {};
  const context = { Date: { now: () => now }, clearTimeout() { timers.length = 0; }, setTimeout: (f, ms) => { timers.push({ f, ms }); return {}; } };
  vm.runInNewContext(`g = { ${method("wanderPoint", "el, after = 30000, pause = 1600")} }`, context);
  Object.assign(context.g, { isSleepy: () => sleepy, feel: { point: (t) => points.push(t) } });
  const village = { isConnected: true, addEventListener: (_, f) => { press = f; }, querySelector: () => gate };
  const ground = { target: { closest: () => null } }, place = { target: { closest: () => ({}) } };
  const touch = (at, e = ground) => { now = at; press(e); timers.splice(0).forEach((t) => t.f()); };
  context.g.wanderPoint(village);
  touch(3000); touch(20000); assert.equal(points.length, 0, "free to look around first");
  touch(31000, place); assert.equal(points.length, 0, "on the way to a place they chose");
  sleepy = true; touch(32000); assert.equal(points.length, 0, "a yawning pet asks for no more"); sleepy = false;
  touch(33000); assert.deepEqual(points, [gate]);
  touch(40000); assert.equal(points.length, 1);
  touch(64000); touch(99000); touch(140000); assert.equal(points.length, 2, "two hands, then quiet");
});
