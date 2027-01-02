const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const source = file => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const root = path.join(__dirname, "..", "..", "..");
const palette = (() => {
  const art = fs.readFileSync(path.join(root, "ART.md"), "utf8");
  return new Set((art.slice(art.indexOf("## 2."), art.indexOf("## 3.")).match(/#[0-9a-fA-F]{6}/g) || []).map(h => h.toLowerCase()));
})();
const offPalette = text => (text.match(/#[0-9a-fA-F]{6}/g) || []).map(h => h.toLowerCase()).filter(h => !palette.has(h));

test("every sticker animal is drawn whole, once, in the allowed colours", () => {
  const ns = {}, context = { window: { MiftahGame: ns } };
  require("node:vm").runInNewContext(source("GardenAnimals.js"), context);
  const A = ns.GardenAnimals;
  assert.deepEqual(offPalette(source("GardenAnimals.js")), [], "colours listed in ART.md section 2");
  const art = source("LettersArt.js");
  for (const id of ["cat", "camel", "hoopoe", "elephant", "whale", "turtle", "ant", "fish", "dove", "bee", "butterfly", "snake", "crow", "spider"]) {
    assert.match(art, new RegExp(`^    ${id}: null,$`, "m"), `${id} has no second drawing`);
    assert.ok(A.sticker(id).length > 400, id);
  }
  for (const id of A.ids) {
    assert.doesNotMatch(A.body(id), /NaN|undefined/, id);
    const [x, y, w, h] = A.box(id);
    assert.ok(x > -40 && y > -20 && x + w < 240 && y + h < 205, `${id} stays in its box`);
  }
});

test("the hatch egg is flat with an ink contour, sits in its nest, and only the shell wobbles", () => {
  const art = source("LettersArt.js");
  const egg = art.slice(art.indexOf("  function egg({"), art.indexOf("  // The hatched egg ("));
  assert.doesNotMatch(egg, /Gradient/, "no shaded gradient (the flat cast was chosen over 3D)");
  assert.deepEqual(offPalette(egg), []);
  assert.ok(egg.indexOf('class="art-egg-tap"') < egg.indexOf('class="art-egg-nest"'), "the nest front is drawn over the egg");
  // 2027-01-01: AM picked the pet peeking over the edge for the second tap.
  assert.match(egg, /open \? openShell\(shell, ink\)/, "the second tap lifts the top of the shell");
  assert.doesNotMatch(egg, /#3b2a19/, "no black hole in the egg");
  assert.match(egg, /art-egg-peek/, "the pet peeks out before hatching");
  const css = fs.readFileSync(path.join(root, "styles", "letters.css"), "utf8");
  assert.match(css, /\.art-egg\.is-wobble \.art-egg-tap \{ animation: lg-egg-wobble/);
});

test("a reward with no growth still shows seedlings, and later regions reuse their map landmark", () => {
  const garden = source("LettersGardenArt.js");
  assert.match(garden, /\$\{!stage \? seedlings\(\) : ''\}/);
  const game = source("LettersGame.js");
  assert.match(game, /const mark = ns\.LettersMapArt\?\.landmark\?\.\(biome, 0\)/);
  const rooms = fs.readFileSync(path.join(root, "styles", "letters-rooms.css"), "utf8");
  assert.match(rooms, /width:min\(100%,400px,calc\(\(100vh - 64px\) \* 600 \/ 430\)\)/, "short landscape gives the reward scene its column");
});
