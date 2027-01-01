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
  assert.match(story, /this\.idlePoint\?\.\(el, 6000, "\.sg-next"\)/);
});
