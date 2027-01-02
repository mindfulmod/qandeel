// Small faults found by playing every game as a child who can't read (2027-01-02).
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", "..", "..", f), "utf8");
const JS = (n) => read(`src/letters/${n}.js`);

test("the sponge scrubs when it is carried out of its tray, as the hand shows", () => {
  const s = JS("ToyBoxGames"), a = s.indexOf("    wireCarry(token){"), b = s.indexOf("    updateTool(){");
  assert.ok(a > 0 && b > a);
  const wireCarry = new Function("inRoot", `return function ${s.slice(a, b).trim()}`)(() => true);
  const on = {}, button = { dataset: { tool: "rinse" }, addEventListener: (k, f) => { on[k] = f; }, setPointerCapture() {} };
  const moves = [], late = [], g = { alive: true, roundToken: 1, scrubPointer: null, root: { querySelectorAll: () => [button] }, updateTool() {},
    scrubMove: (e) => moves.push(e.clientX), endScrub() { this.scrubPointer = null; }, later: (f) => late.push(f) };
  wireCarry.call(g, 1);
  const at = (x) => ({ clientX: x, clientY: 0, pointerId: 7, button: 0, isPrimary: true });
  on.pointerdown(at(0)); on.pointermove(at(4));
  assert.deepEqual(moves, [], "a small wobble is still a tap");
  on.pointermove(at(40)); on.pointermove(at(60)); on.pointerup(at(60));
  assert.deepEqual(moves, [40, 60]); assert.equal(g.tool, "rinse"); assert.equal(g.scrubPointer, null);
  assert.equal(g.carriedTool, true, "the click after the drag is not a second press");
  late.forEach((f) => f()); assert.equal(g.carriedTool, false);
  on.pointerdown(at(0)); on.pointerup(at(0)); assert.equal(g.carriedTool, false, "a plain tap still works");
});

test("letter shapes are fitted to their cards, never typed into them", () => {
  const s = JS("CostumeHouse");
  assert.match(s, /data-fit-box="50,50,84,80,74"/);
  for (const bare of ['lang="ar">${c.text}</button>', 'lang="ar">${costume(letter,f)}</button>', 'lang="ar">${costume(q.letter, f)}</button>', "textContent=costume("]) assert.ok(!s.includes(bare), bare);
});

test("a touch on the pet is answered in every game", () => {
  const s = JS("LettersGame"), i = s.indexOf("querySelector('.practice-heading')?.addEventListener?.('click'");
  assert.ok(i > 0); assert.match(s.slice(i, i + 420), /replay\.hidden.*voice.*replay\.click\(\)/s);
});

test("a writing page shows where to start, and the mark leaves with the first ink", () => {
  const s = JS("GardenPractice"); assert.match(s, /startMark\(target\.display,this\.inkColor\)/);
  const a = s.indexOf("  function startMark"), b = s.indexOf("  class GardenPaths{");
  const box = {}; new Function("window", JS("LettersStrokes"))({ MiftahGame: box });
  const ns = { LettersStrokes: box.LettersStrokes, LettersArt: { inkBox: () => ({ left: 0.3, right: 0.3, up: 0.5, down: 0.2 }) } };
  const mark = new Function("ns", `${s.slice(a, b)}; return startMark`)(ns);
  for (const letter of "ابتثجحخدذرزسشصضطظعغفقكلمنهوي") {
    const svg = mark(letter, "#62cdf4"), [, x, y] = svg.match(/cx="([\d.-]+)" cy="([\d.-]+)"/) || [];
    assert.ok(+x > 5 && +x < 95 && +y > 5 && +y < 95, `${letter} starts on the page, at ${x},${y}`);
  }
  assert.match(s, /\.path-start'\);if\(start\)start\.style\.display=this\.hasInk/);
});

test("Friend jigsaw starts with a puzzle and offers the child's own picture afterwards", () => {
  const s = JS("ToyBoxGames"), c = s.slice(s.indexOf("class FriendJigsaw"), s.indexOf("class BathTime"));
  assert.doesNotMatch(c, /choosePictureMode/); assert.match(c, /chooseJigsawPicture && ns\.JigsawPicture && !this\.customPicture \? this\.offerPicture\(\) : this\.finish\(\)/);
});

test("the page carries no merge marks and loads no file twice", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "..", "..", "letters.html"), "utf8");
  assert.doesNotMatch(html, /^(<{7}|={7}|>{7})/m);
  const files = [...html.matchAll(/(?:src|href)="((?:src|styles)\/[^"?]+)/g)].map((m) => m[1]);
  assert.deepEqual(files.filter((f, i) => files.indexOf(f) !== i), []);
});
