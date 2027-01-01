// The Eid gift waits about a week for a child who was away (2026-12-31).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const root = path.resolve(__dirname, "../../..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

const window = { MiftahGame: {} };
const document = { createElement: () => ({ getContext: () => ({}) }) };
vm.runInNewContext(read("src/letters/LettersArt.js"), { window, document, Intl, Date, console, Math });
const Art = window.MiftahGame.LettersArt;
const day = (y, m, d) => new Date(y, m - 1, d, 12);

test("the gift is there on Eid and for about a week after, under Eid's own name", () => {
  const at = (...d) => Art.giftSeason(day(...d));
  assert.equal(at(2027, 3, 8), null, "still Ramadan");
  assert.equal(at(2027, 3, 9), "eid-fitr");
  assert.equal(at(2027, 3, 12), "eid-fitr", "the flags are down, the gift still waits");
  assert.equal(at(2027, 3, 18), "eid-fitr");
  assert.equal(at(2027, 3, 19), null);
  assert.equal(at(2027, 5, 15), null);
  assert.equal(at(2027, 5, 16), "eid-adha");
  assert.equal(at(2027, 5, 26), "eid-adha");
  assert.equal(at(2027, 5, 27), null);
});
test("the flags themselves keep to Eid, and both days share one yearly tag", () => {
  assert.equal(Art.season(day(2027, 3, 11)), "eid-fitr");
  assert.equal(Art.season(day(2027, 3, 12)), null);
  assert.equal(Art.hijri(day(2027, 3, 9)).year, Art.hijri(day(2027, 3, 18)).year);
  assert.equal(Art.hijri(day(2027, 5, 16)).year, Art.hijri(day(2027, 5, 26)).year);
  assert.match(read("src/letters/LettersGame.js"), /const kind = Art\.giftSeason\?\.\(\);\n\s*if \(!kind \|\| !this\.pet\) return;/);
});
test("the crescent treasure on the path waits just as long, once, and the lantern keeps to Ramadan", () => {
  const body = read("src/letters/LettersGame.js").match(/\n    todaysFind\(\) \{[\s\S]*?\n    \}/)[0];
  const find = (owned, ...d) => vm.runInNewContext(`({${body}})`, { Math, FINDS_KEY: "", todayStr: () => "today",
    Art: { season: () => Art.season(day(...d)), giftSeason: () => Art.giftSeason(day(...d)) } })
    .todaysFind.call({ pet: {}, treasureIds: () => ["shell"], findsState: () => ({ owned, day: "", pending: null }), saveJSON() {} });
  assert.equal(find([], 2027, 3, 8), "fanous");
  assert.equal(find([], 2027, 3, 9), "crescent");
  assert.equal(find([], 2027, 3, 18), "crescent", "the last day of grace");
  assert.equal(find(["crescent"], 2027, 3, 18), "shell", "found once only");
  assert.equal(find([], 2027, 3, 19), "shell");
  assert.equal(find([], 2027, 5, 26), "crescent");
  assert.equal(find([], 2027, 5, 27), "shell");
});
