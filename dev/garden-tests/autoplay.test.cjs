// The auto-player (dev/autoplay.cjs) must report honestly when a child hits a wall.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { maxDry, chance, CHILDREN } = require(path.resolve(__dirname, "../../../.qa/autoplay.js"));

test("maxDry is the longest run of taps without a success, also one that never ends", () => {
  assert.equal(maxDry([]), 0);
  assert.equal(maxDry(["hit", "hit"]), 0);
  assert.equal(maxDry(["miss", "hit", "miss", "dead", "miss", "hit", "miss"]), 3);
  assert.equal(maxDry(["hit", "miss", "miss", "dead", "dead"]), 4);
});

test("the made-up children learn with practice and forget with days away", () => {
  for (const child of Object.values(CHILDREN)) {
    assert.ok(chance(child, 10, 0) >= chance(child, 0, 0));
    assert.ok(chance(child, 10, 7) < chance(child, 10, 0));
    assert.ok(chance(child, 0, 30) >= 0.25 && chance(child, 999, 0) <= child.most);
  }
  assert.ok(chance(CHILDREN.strong, 3, 1) > chance(CHILDREN.struggling, 3, 1));
});
