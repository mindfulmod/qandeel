// "Which one did you hear?" answered faster than it is asked (2026-12-31).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "..", "LettersGame.js"), "utf8");

function part(classes = []) {
  const list = new Set(classes), on = {};
  return {
    hidden: false, on,
    classList: { add: (...c) => c.forEach(x => list.add(x)), remove: (...c) => c.forEach(x => list.delete(x)), contains: c => list.has(c), toggle: (c, yes) => (yes ? list.add(c) : list.delete(c)) },
    addEventListener: (type, fn) => { on[type] = fn; },
    click() { on.click?.(); },
  };
}

function open() {
  let now = 0;
  const timers = [], said = [], asked = [];
  const setTimeout = (fn, ms) => timers.push({ at: now + ms, fn });
  const until = time => {
    for (;;) {
      const next = timers.filter(t => t.at <= time).sort((a, b) => a.at - b.at)[0];
      if (!next) break;
      timers.splice(timers.indexOf(next), 1);
      now = next.at; next.fn();
    }
    now = time;
  };
  const window = { MiftahGame: { LettersArt: { icon: () => "", blobCard: () => "" } } };
  // Never shuffled: the first letter is on the right and is asked first.
  const math = Object.create(Math, { random: { value: () => 0 } });
  vm.runInNewContext(source, { window, Date, console, Math: math, JSON, setTimeout, clearTimeout() {} });
  const game = Object.create(window.MiftahGame.LettersGame.prototype);
  const pieces = [part(), part()], hear = part(), next = part();
  next.hidden = true;
  const el = { isConnected: true, querySelectorAll: () => pieces, querySelector: q => ({ ".meet-hear": hear, ".meet-next": next })[q] || null };
  Object.assign(game, {
    session: { world: { hue: 20 } }, sound: { enabled: true, play() {} },
    screen: () => el, topBar: () => "", journeyRoute: () => "", meetTrail: () => "", petSVG: () => "", wireTopBar() {}, sceneRig: () => null, confettiAt() {}, idlePoint() {}, canSpeak: () => true,
    say: c => said.push(c.display), sayForLearning: c => { asked.push(c.display); return Promise.resolve(true); },
  });
  game.renderQuickFind([{ display: "ب" }, { display: "ت" }], () => {});
  return { pieces, hear, next, said, asked, until };
}

test("two fast answers leave both letters found and still speaking", () => {
  const s = open();
  s.until(150); s.pieces[0].click();
  s.until(900);
  assert.ok(s.pieces[0].classList.contains("is-found"), "the letter just found keeps its mark");
  s.pieces[1].click(); // the next question has not opened yet
  s.until(2600); s.pieces[1].click();
  s.until(6000);
  assert.ok(s.pieces[1].classList.contains("is-found"));
  assert.equal(s.next.hidden, false);
  s.said.length = 0;
  s.pieces.forEach(p => p.click()); s.hear.click();
  assert.deepEqual(s.said, ["ب", "ت", "ت"], "both letters and the pet still speak");
  assert.ok(s.pieces.every(p => !p.classList.contains("is-resting")));
});

test("a child who listens first hears each question once", () => {
  const s = open();
  s.until(2000); s.pieces[0].click();
  s.until(5000); s.pieces[1].click();
  s.until(9000);
  assert.deepEqual(s.asked, ["ب", "ت"]);
});
