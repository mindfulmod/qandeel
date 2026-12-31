// A wrist on the glass must not switch the game off (2026-12-31).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const game = fs.readFileSync(path.resolve(__dirname, "../../../src/letters/LettersGame.js"), "utf8");
const method = (name, args) => {
  const from = game.indexOf(`    ${name}(${args}) {`);
  return game.slice(from, game.indexOf("\n    }\n", from) + 6).trim();
};

function page() {
  const on = {}, clicks = [], given = [], surface = { isConnected: true, dispatchEvent: (e) => { given.push(e.pointerId); on[e.type](e); } }, target = { isConnected: true, dispatchEvent: (e) => clicks.push(e) }, clock = { now: 1000 }, later = [];
  const context = { Map, Math, Object, window: {}, Date: { now: () => clock.now }, setTimeout: (f) => later.push(f), PointerEvent: class { constructor(type, init) { Object.assign(this, init, { type }); } }, MouseEvent: class { constructor(type, init) { Object.assign(this, init, { type }); } },
    document: { addEventListener: (t, f) => { on[t] = f; }, elementFromPoint: () => target } };
  context.globalThis = context;
  vm.runInNewContext(`g = { ${method("initRestingHand", "")} }`, context);
  context.g.root = { contains: () => true };
  context.g.initRestingHand();
  const send = (type, pointerId, isPrimary, x, y, wait = 0) => { clock.now += wait; const e = { type, pointerId, isPrimary, clientX: x, clientY: y, pointerType: "touch", target: surface }; on[type](e); later.splice(0).forEach((f) => f()); return e; };
  return { send, clicks, on, given };
}
test("a tap beside a resting hand becomes one click, and the finger counts as the only one", () => {
  const { send, clicks } = page();
  send("pointerdown", 1, true, 300, 835);
  assert.equal(send("pointerdown", 2, false, 100, 200, 400).isPrimary, true);
  assert.equal(send("pointermove", 2, false, 103, 202, 30).isPrimary, true);
  assert.equal(send("pointerup", 2, false, 103, 202, 40).isPrimary, true);
  assert.equal(clicks.length, 1);
  assert.equal(clicks[0].besideRestingHand, true);
  send("pointerdown", 3, false, 100, 200, 500); send("pointerup", 3, false, 100, 200, 60);
  assert.equal(clicks.length, 2, "the hand may stay down");
});
test("two fingers together, a moving hand, a drag and a single tap make no extra click", () => {
  for (const steps of [
    [["pointerdown", 1, true, 300, 835], ["pointerdown", 2, false, 100, 200, 50], ["pointerup", 2, false, 100, 200, 60]],
    [["pointerdown", 1, true, 300, 835], ["pointermove", 1, true, 200, 700, 200], ["pointerdown", 2, false, 100, 200, 300], ["pointerup", 2, false, 100, 200, 60]],
    [["pointerdown", 1, true, 300, 835], ["pointerdown", 2, false, 100, 200, 400], ["pointermove", 2, false, 180, 260, 60], ["pointerup", 2, false, 180, 260, 60]],
    [["pointerdown", 1, true, 100, 200], ["pointerup", 1, true, 100, 200, 60]],
  ]) { const p = page(); steps.forEach((s) => p.send(...s)); assert.equal(p.clicks.length, 0); }
});
test("if the browser clicks as well, the child gets one click", () => {
  const { send, on } = page();
  send("pointerdown", 1, true, 300, 835); send("pointerdown", 2, false, 100, 200, 400); send("pointerup", 2, false, 100, 200, 60);
  let stopped = 0;
  on.click({ isTrusted: true, clientX: 101, clientY: 200, preventDefault() {}, stopImmediatePropagation() { stopped += 1; } });
  assert.equal(stopped, 1);
});
test("a hand resting on the drawing gives the page to the finger above it, and stays a hand", () => {
  const { send, given, clicks } = page();
  send("pointerdown", 1, true, 100, 620);
  assert.equal(send("pointerdown", 2, false, 280, 400, 400).isPrimary, true);
  assert.deepEqual(given, [1], "the drawing lets go of the hand");
  send("pointermove", 2, false, 200, 460, 100); send("pointerup", 2, false, 200, 460, 100);
  send("pointermove", 1, true, 160, 620, 50);
  assert.equal(send("pointerdown", 3, false, 200, 460, 50).isPrimary, true, "the hand slid with the arm");
  assert.deepEqual(given, [1]);
  assert.equal(clicks.length, 0);
});
test("a hand that lands while the finger writes does not stop the next stroke", () => {
  const { send, given } = page();
  send("pointerdown", 1, true, 280, 400); send("pointerdown", 2, false, 100, 620, 60);
  send("pointermove", 1, true, 200, 460, 60); send("pointerup", 1, true, 200, 460, 60);
  assert.equal(send("pointerdown", 3, false, 200, 460, 40).isPrimary, true);
  assert.deepEqual(given, []);
});
test("a finger waiting on the letter keeps its place when something lands lower or level", () => {
  const { send, given } = page();
  send("pointerdown", 1, true, 280, 400); send("pointerdown", 2, false, 100, 620, 500);
  assert.deepEqual(given, []);
});
