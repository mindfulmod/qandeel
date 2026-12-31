// Found by playing everything together (2026-12-31).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const game = fs.readFileSync(path.join(__dirname, "..", "LettersGame.js"), "utf8");

test("the pet repeats the question, and the hand points at an answer that is already lit", () => {
  assert.match(game, /if \(currentTarget\) sayWithPose\(currentTarget\); else this\.petRecite\(null\);/);
  assert.match(game, /idle \? null : \[\.\.\.stage\.querySelectorAll\("\.is-sprout-glow, \.is-helpful"\)\]/);
});
