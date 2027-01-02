// The sign over the lesson gate holds its letters inside the white circle (v458).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
test("the gate's letters are fitted to a box that stays inside the circle", () => {
  const src = fs.readFileSync(path.join(path.resolve(__dirname, "../../.."), "src/letters/VillageBuildings.js"), "utf8");
  const disc = Number(src.match(/<circle cy="42" r="(\d+)" fill="#fffdf7"/)[1]);
  const [cx, cy, w, h] = src.match(/data-fit-box="([\d.,]+)">\$\{letter\}/)[1].split(",").map(Number);
  assert.deepEqual([cx, cy], [0, 42]);
  assert.ok(Math.hypot(w, h) / 2 <= disc - 1, "corners clear of the rim");
});
