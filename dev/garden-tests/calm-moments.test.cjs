// What scares small children or makes them give up (2026-12-31): voices that
// jump in loudness, taps nobody answers, and chapters that stay hard.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..", "..", "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const load = file => { const window = { MiftahGame: {} }; new Function("window", read(file))(window); return window.MiftahGame; };

const RATE = 48000;
const clip = (level, { silence = 0, spike = 0 } = {}) => {
  const data = new Float32Array(RATE * (0.5 + silence));
  for (let i = 0; i < RATE * 0.5; i += 1) data[i + RATE * silence] = level * Math.SQRT2 * Math.sin(i / 20);
  if (spike) data[RATE * silence + 9] = spike;
  return { sampleRate: RATE, getChannelData: () => data, level };
};

test("a whispered and a loud recording come out at one level", () => {
  const { levelGain } = load("src/letters/LettersVoice.js").LettersVoice;
  const out = [0.05, 0.1, 0.18].map(l => l * levelGain(clip(l)));
  assert.ok(Math.max(...out) / Math.min(...out) < 1.03, out.join());
  assert.ok(Math.abs(levelGain(clip(0.05, { silence: 1.5 })) - levelGain(clip(0.05))) < 0.05, "silence around a word does not count");
});

test("levelling never clips, never shouts a near-silent file, and survives odd buffers", () => {
  const { levelGain } = load("src/letters/LettersVoice.js").LettersVoice;
  assert.ok(levelGain(clip(0.05, { spike: 0.9 })) * 0.9 <= 0.951);
  assert.ok(levelGain(clip(0.01)) <= 2.5);
  assert.equal(levelGain({}), 0.9);
  assert.equal(levelGain(clip(0)), 0.9);
});

test("a hard patch eases chapters too, but never a check-up", () => {
  const game = read("src/letters/LettersGame.js");
  assert.match(game, /const easing = \(\) => !!this\.easeUp && !s\.checkup;/);
  assert.match(game, /beginner: firstAttempt \|\| easing\(\)/);
  assert.match(game, /this\.sprout \|\| easing\(\)\) && target\) this\.glowAnswer/);
});

test("rounds still to come shrink to two choices once the patch turns hard", () => {
  const mini = read("src/letters/MiniGames.js");
  const body = mini.match(/  function presentRound\([\s\S]*?\n  }\n/)[0];
  const present = new Function(`${body}; return presentRound;`)();
  const items = ["a", "b", "c"].map(id => ({ id }));
  let hard = false, said = 0;
  const ctx = { supportedItemIds: [], easing: () => hard, setPrompt() {}, say() { said += 1; } };
  const round = () => ({ target: items[1], options: [...items], promptMode: "listen", movement: "gentle" });
  const before = round(); present(ctx, before);
  assert.equal(before.options.length, 3); assert.equal(before.promptMode, "listen");
  hard = true; const after = round(); present(ctx, after);
  assert.equal(after.options.length, 2); assert.ok(after.options.includes(items[1]));
  assert.equal(after.promptMode, "match"); assert.equal(said, 2);
});

test("a tap while a letter is spoken is answered quietly and never counted", () => {
  const game = read("src/letters/LettersGame.js");
  const block = game.slice(game.indexOf("const speaking = () =>"), game.indexOf("// Sliding off a button lets it rise"));
  assert.match(block, /listeningTo/); assert.match(block, /is-listen-nod/);
  assert.doesNotMatch(block, /sound\.|feel\.miss|report|guide|point\(/);
  for (const file of ["EarsGames", "PuzzleGames"]) assert.match(read(`src/letters/${file}.js`), /listeningTo\(\) \{/);
});
