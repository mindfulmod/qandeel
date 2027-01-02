// A parent who can't read Arabic can check a letter by ear (2027-01-01).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const game = fs.readFileSync(path.join(__dirname, "..", "LettersGame.js"), "utf8");
const at = game.indexOf("\n    renderGrownup() {"), page = game.slice(at, game.indexOf("\n    }\n", at));

test("every letter on the grown-ups' page is a button that names what it says", () => {
  assert.match(page, /<button type="button" class="gu-cell [^>]*data-hear="\$\{r\.l\.char\}" aria-label="Hear \$\{r\.l\.name\}, /);
  assert.match(page, /<button type="button" class="gu-ask-card" data-hear="\$\{r\.l\.char\}" aria-label="Hear \$\{r\.l\.name\}">/);
  assert.match(page, /querySelectorAll\("\[data-hear\]"\)[\s\S]{0,240}this\.say\(\{ display: letter\.char, speak: letter\.arName \}\)/);
});

test("the page invites asking first and hearing second, only when there are letters to ask about", () => {
  const ask = page.indexOf("What’s this one?"), hear = page.indexOf("tap the letter and hear it together");
  assert.ok(ask > 0 && hear > ask);
  assert.match(page, /askThese\.length \? '<p class="gu-sub">Ask/);
});

test("a child who answers with the sound is right too, in both places", () => {
  assert.match(page, /letter’s name, like “seen”\. If your child says its sound, like “sss”, that’s right too/);
  assert.match(page, /For a single letter, its name and its sound are both right\./);
});
