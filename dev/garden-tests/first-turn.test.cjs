// A new game shows its move again to a child who only waits (2027-01-01).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const read = (f) => fs.readFileSync(path.resolve(__dirname, "../../..", f), "utf8");
const game = read("src/letters/LettersGame.js");
const load = () => { const window = { MiftahGame: {} }; vm.runInNewContext(read("src/letters/FirstShow.js"), { window }); return window.MiftahGame.FirstShow; };

test("the move comes back twice at most, and never after the child has answered", () => {
  const { repeats } = load(); let shown = 0;
  const waiting = repeats({ kind: "pop", show: () => { shown += 1; return true; } });
  assert.deepEqual([waiting.again(), waiting.again(), waiting.again()], [true, true, false]); assert.equal(shown, 2);
  const answered = repeats({ kind: "pop", show: () => { shown += 1; return true; } });
  answered.done(); assert.equal(answered.again(), false); assert.equal(shown, 2);
  const hidden = repeats({ kind: "pop", show: () => false });
  assert.equal(hidden.again(), false); assert.equal(hidden.waiting(), true, "nothing to show yet does not use up a turn");
});

test("a toy without questions stops showing once the child presses something", () => {
  const { repeats } = load(); let press;
  const stage = { addEventListener: (_, f) => { press = f; } };
  const toy = repeats({ kind: "SoundLab", stage, show: () => true });
  press({ target: { closest: () => null } }); assert.equal(toy.waiting(), true, "the bare table is no move");
  press({ target: { closest: () => ({}) } }); assert.equal(toy.again(), false);
  press = null; repeats({ kind: "FriendFind", stage, show: () => true }); assert.equal(press, null, "a question waits for an answer");
});

test("a pause shows the move before it points at the loudspeaker, and only on a first visit", async () => {
  const from = game.indexOf("    watchIdlePrompt("), body = game.slice(from, game.indexOf("\n    }\n", from) + 6);
  const timers = [], waits = [], seen = [];
  const ctx = { setTimeout: (f, ms) => { timers.push(f); waits.push(ms); return 1; }, clearTimeout() { timers.length = 0; } };
  vm.runInNewContext(`g = { ${body} }`, ctx);
  const screen = { isConnected: true, dataset: {}, addEventListener() {} };
  Object.assign(ctx.g, { idleControls: () => ({ next: null, replay: null }), feel: { guide: () => seen.push("speaker"), point: () => seen.push("next") } });
  const run = () => timers.splice(0).forEach((f) => f());
  ctx.g.watchIdlePrompt(screen, 14000, 1); assert.equal(ctx.g.firstMove, null, "an old game's help never follows into a new one");
  ctx.g.firstMove = load().repeats({ kind: "pop", show: () => seen.push("move") }); ctx.g.rearmIdle();
  assert.equal(waits.at(-1), 8000); run(); run(); assert.equal(waits.at(-1), 14000); run(); run();
  assert.deepEqual(seen, ["move", "move", "speaker"]);
  assert.match(game, /this\.firstMove = ctx\.firstActionDemo && /); assert.match(game, /this\.firstMove=firstActionVisit&&/);
});

test("what the hand shows is the answer being asked for now", () => {
  const { resolve } = load();
  const piece = (data, label = "") => ({ isConnected: true, dataset: data, getClientRects: () => [1], getAttribute: () => label });
  const stage = (all) => ({ querySelectorAll: () => all, querySelector: () => all[0] });
  const spots = [piece({ spot: "4" }), piece({ spot: "1" })];
  assert.equal(resolve("LetterHunt", { letters: [null, { id: "ب" }], target: { id: "ب" } }, stage(spots)).source, spots[1], "by its number, not its place on the page");
  const tiles = [piece({}, "ا"), piece({}, "ب")];
  assert.equal(resolve("EchoParade", { seq: ["ا", "ب"], at: 1 }, stage(tiles)).source, tiles[1], "the next friend in the line");
  const words = [piece({ i: "0" }, "x"), piece({ i: "1" }, "y")];
  assert.equal(resolve("ListenFind", { choiceRecords: [{ id: 7 }, { id: 9 }], target: { id: 9 } }, stage(words)).source, words[1]);
});
