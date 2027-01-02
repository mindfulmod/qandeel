// Back from a game returns to the same picture (rewritten 2027-01-02: the book
// corner and the puzzle tree became village places, GamePlaces.js).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

test("Back returns to the same toy tile with hub scroll and focus restored", () => {
  const window = { MiftahGame: { LettersArt: { icon: () => "" } } };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "LettersGame.js"), "utf8"), { window });
  const game = Object.create(window.MiftahGame.LettersGame.prototype), focused = [];
  const hub = () => ({ scrollTop: 0, querySelectorAll: () => ["Feed", "BathTime"].map((kind) => ({ dataset: { kind }, focus: (o) => focused.push([kind, o.preventScroll]) })) });
  const before = { ...hub(), scrollTop: 187 }; let now = before;
  game.root = { querySelector: () => now };
  const back = game.practiceReturn({ querySelector: () => before }, "BathTime", () => { now = hub(); });
  back();
  assert.equal(now.scrollTop, 187); assert.deepEqual(focused, [["BathTime", true]]);
});
