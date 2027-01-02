// Storybook layer: silent-phone sound, one progress marker, first shows, one letter shape.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.join(__dirname, "..", "..", "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

function sound({ audioSession, userAgent, enabled = true }) {
  const plays = [];
  class Audio { constructor(src) { this.src = src; this.paused = true; } setAttribute() {} play() { this.paused = false; plays.push("play"); return Promise.resolve(); } pause() { this.paused = true; plays.push("pause"); } }
  const node = () => ({ connect() {}, gain: { value: 1, setTargetAtTime() {} } });
  class AudioContext { constructor() { this.state = "interrupted"; this.currentTime = 0; } resume() { this.state = "running"; } createGain() { return node(); } }
  const store = new Map([["miftah-oasis:sound", JSON.stringify(enabled)]]);
  const window = { MiftahGame: {}, AudioContext, localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) } };
  const context = vm.createContext({ window, Audio, Blob, URL: { createObjectURL: () => "blob:x" }, Uint8Array, DataView, Math, Map, Set, JSON, setTimeout, clearTimeout,
    localStorage: window.localStorage, document: { hidden: false, addEventListener() {} }, navigator: { audioSession, userAgent, maxTouchPoints: 5 } });
  vm.runInContext(read("src/core/SoundSystem.js"), context);
  return { system: new window.MiftahGame.SoundSystem(), plays };
}

test("an iPhone on silent still plays: iOS 17+ asks for the playback session, mute hands it back", () => {
  const audioSession = { type: "auto" };
  const { system, plays } = sound({ audioSession, userAgent: "iPhone" });
  system.unlock();
  assert.equal(audioSession.type, "playback");
  assert.equal(system.ctx.state, "running", "an interrupted context is resumed too");
  system.toggle();
  assert.equal(audioSession.type, "auto");
  assert.deepEqual(plays, []);
});

test("older iPhones move to the media channel with one silent loop; other devices never do", () => {
  const old = sound({ userAgent: "iPhone OS 15_0" });
  old.system.unlock(); old.system.unlock();
  assert.deepEqual(old.plays, ["play"]);
  old.system.toggle();
  assert.deepEqual(old.plays, ["play", "pause"]);
  const android = sound({ userAgent: "Android" });
  android.system.unlock();
  assert.deepEqual(android.plays, []);
});

test("the stars read every game's own progress the same way", () => {
  const window = { MiftahGame: {} };
  vm.runInContext(read("src/letters/StoryStars.js"), vm.createContext({ window }));
  const { read: states } = window.MiftahGame.StoryStars;
  const source = (name, marks) => ({ matches: s => s.split(",").includes(`.${name}`), querySelectorAll: () => marks.map(m => ({ classList: { contains: c => m.split(" ").includes(c) } })) });
  assert.deepEqual([...states(source("pz-progress", ["is-done", "is-on", ""]))], ["won", "next", "open"]);
  assert.deepEqual([...states(source("dot-progress", ["is-on", "", ""]))], ["won", "open", "open"]);
  assert.deepEqual([...states(source("path-progress", ["is-on", "is-on", ""]))], ["won", "next", "open"]);
  assert.deepEqual([...states(source("meet-dots", ["is-met", "is-on"]))], ["won", "next"]);
});

test("a first show only points at pieces that are really there, and never presses them", () => {
  const window = { MiftahGame: {} };
  vm.runInContext(read("src/letters/FirstShow.js"), vm.createContext({ window }));
  const { resolve, has } = window.MiftahGame.FirstShow;
  let clicks = 0;
  const tile = (label, disabled = false) => ({ isConnected: true, disabled, getClientRects: () => [1], getAttribute: () => label, click: () => { clicks += 1; } });
  const stage = tiles => ({ querySelectorAll: () => tiles, querySelector: () => tiles[0] });
  const want = tile("ب");
  assert.equal(resolve("EchoParade", { seq: ["ب"] }, stage([tile("ت"), want])).source, want);
  assert.equal(resolve("EchoParade", { seq: ["ب"] }, stage([tile("ب", true)])), null, "waits while the pieces are locked");
  assert.equal(resolve("EchoParade", {}, stage([])), null);
  assert.equal(clicks, 0);
  const cued = ["Feed", "Workshop", "LetterTrain", "DotsLast", "SameLetter", "PeekFlaps", "SoundSort", "HoopoeTrip", "FriendShapes", "BusyMarket", "WordGap", "WaterGarden", "LetterFishing", "DotNests"];
  for (const kind of cued) assert.equal(has(kind), false, `${kind} keeps its own cue`);
});

test("bare letters are the Quran's script; the thick body is only a friend", () => {
  assert.match(read("src/letters/LetterFriends.js"), /class="lf-type"[^`]*font-family="'Amiri Quran', serif"/);
  const css = read("styles/letters-storybook.css");
  assert.match(css, /\.lf\.is-plain \.lf-type \{ opacity: 1; \}/);
  assert.match(css, /\.lf\.is-plain \.lf-body \{ opacity: 0; \}/);
});

test("the way forward arrives after the letter and its friend, not before", () => {
  const game = read("src/letters/LettersGame.js");
  const reveal = game.slice(game.indexOf("const reveal = () =>"), game.indexOf("const friendArrives ="));
  assert.ok(reveal.indexOf("friendArrives(") < reveal.indexOf(".meet-next"));
  assert.match(reveal, /hasFriend && !thing \? 4300 : 2400/);
});

test("every friend has a face, whatever kind of thing it is", () => {
  const window = { MiftahGame: { LettersStrokes: null } };
  const context = vm.createContext({ window });
  vm.runInContext(read("src/letters/LettersStrokes.js"), context);
  vm.runInContext(read("src/letters/GardenAnimals.js"), context);
  vm.runInContext(read("src/letters/LetterFriends.js"), context);
  const { CHARS, art } = window.MiftahGame.LetterFriends;
  assert.equal(CHARS.length, 28);
  for (const char of CHARS) assert.ok((art(char).match(/class="lf-eye"/g) || []).length >= 1, `${char} has an eye`);
});

test("motion: one set of timings, scenery still during lessons, everything still on request", () => {
  const files = fs.readdirSync(path.join(root, "styles")).filter(f => /^letters.*\.css$/.test(f));
  const loose = files.flatMap(f => (read(`styles/${f}`).match(/(?:animation|transition)\s*:[^;}]*cubic-bezier\([^)]*\)/g) || []).filter(d => !/\(\.5, 0, \.8, \.4\)/.test(d)).map(d => `${f}: ${d}`));
  assert.deepEqual(loose, [], "springs and easings come from the --lg-* tokens");
  const css = read("styles/letters-storybook-motion.css");
  assert.match(css, /:not\(:has\(\.lg-play, \.lg-meet\)\) \.art-storybook \.art-clouds/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /\.lg-reduce-motion :is\(/);
});

test("a won star flies from the child's touch, and simply lands when motion is off", () => {
  const stars = read("src/letters/StoryStars.js");
  assert.match(stars, /if \(still \|\| !from \|\| !target\?\.animate\) return false;/);
  assert.match(stars, /classList\.add\("is-landing"\); else land\(\)/);
});

test("Ramadan: lanterns on the street for the month only, and lessons stay in daylight", () => {
  const ns = { VillageKit: { ink: () => "", line: () => "", tuft: () => "" }, LettersArt: { season: () => "ramadan" } };
  const context = vm.createContext({ window: { MiftahGame: ns } });
  vm.runInContext(read("src/letters/StreetLanterns.js"), context);
  const S = ns.StreetLanterns;
  assert.equal(S.on(), true);
  ns.LettersArt.season = () => "eid-fitr"; assert.equal(S.on(), false);
  ns.LettersArt.season = () => null; assert.equal(S.on(), false);
  const src = read("src/letters/StreetLanterns.js");
  assert.doesNotMatch(src, /saveJSON|localStorage|addStars/, "nothing is counted or lost");
  assert.match(read("src/letters/LettersArt.js"), /function dayPhase\(hour = 12\)/, "other screens keep their daylight");
  const street = read("src/letters/VillageStreet.js");
  assert.match(street, /closest\?\.\("\.vs-lamp"\); if \(lamp\) \{ Lamps\.ring/, "a touched lantern answers, and the pet does not walk off");
  assert.match(read("styles/letters-storybook.css"), /prefers-reduced-motion: reduce\) \{ \.is-evening \.is-rung \.sl-swing \{ animation: none/);
});
