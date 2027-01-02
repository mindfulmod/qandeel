// Every village place has its own drawing (2027-01-02).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const read = (f) => fs.readFileSync(path.resolve(__dirname, "../../../src/letters/", f), "utf8");

test("nine places, each drawn, and only animals sit on the friends' bench", () => {
  const V = { shadow: () => "", cottage: () => "<cottage/>" };
  const ns = { VillageArt: V, LettersArt: { inkBox: () => ({ left: 0.3, right: 0.3, up: 0.3, down: 0.3 }) }, GardenAnimals: { has: (id) => id === "duck" || id === "rabbit" },
    LetterFriends: { FRIENDS: { "ا": { id: "rabbit" }, "ب": { id: "duck" }, "و": { id: "rose" } } }, ThingToLetter: { art: (c) => `<svg class="rt" viewBox="-36 -36 72 72" width="9"><i data-c="${c}"/></svg>` } };
  const window = { MiftahGame: ns };
  vm.runInNewContext(read("StoryKit.js"), { window });
  vm.runInNewContext(read("VillagePlaces.js"), { window });
  const drawn = ["listen", "draw", "pet", "daily", "puzzle", "books", "words", "garden"].map((id) => V[id]());
  assert.equal(new Set(drawn).size, 8);
  drawn.forEach((d) => assert.doesNotMatch(d, /undefined|NaN/));
  const sit = (chars) => [...V.bench(chars, () => "").matchAll(/data-c="(.)"/g)].map((m) => m[1]);
  assert.deepEqual(sit(["ا", "ب", "و"]), ["ا", "ب"]);
  assert.deepEqual(sit([]), ["ا"], "a new child still finds somebody there");
  assert.match(V.daily(true), /#7fce54/, "today's practice done shows a tick");
});
