// Parents read where progress is kept, and the browser is asked to keep it (2027-01-01).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const game = fs.readFileSync(path.resolve(__dirname, "../../..", "src/letters/LettersGame.js"), "utf8");
const from = (name) => { const at = game.indexOf(`    ${name}() {`); return game.slice(at, game.indexOf("\n    }\n", at) + 6); };
const make = (name, navigator, window = {}) => new Function("navigator", "window", `return ({ ${from(name)} });`)(navigator, window);

test("the grown-ups' page says where progress is kept and what starts it again", () => {
  const page = game.slice(game.indexOf('<h3>Where progress is kept</h3>'), game.indexOf("<h3>Read together</h3>"));
  for (const words of ["only in this browser", "new phone", "another browser", "website data"]) assert.ok(page.includes(words), words);
});

test("only Apple devices read about Safari and the home screen", () => {
  assert.equal(make("appleNote", { vendor: "Google Inc." }).appleNote(), "");
  assert.match(make("appleNote", { vendor: "Apple Computer, Inc." }).appleNote(), /week or more.*home screen.*new egg/);
  assert.match(make("appleNote", { vendor: "Apple Computer, Inc.", standalone: true }).appleNote(), /its own gardens/);
});

test("the browser is asked once there is a pet, never twice, and never where it would show a question", async () => {
  const asked = async (pet, kept, window) => {
    let n = 0;
    const self = make("keepGarden", { storage: { persisted: async () => kept, persist: async () => { n += 1; throw new Error("no"); } } }, window);
    self.pet = pet; self.keepGarden(); await new Promise((r) => setTimeout(r, 0)); return n;
  };
  assert.equal(await asked({}, false), 1);
  assert.equal(await asked(null, false), 0, "a first visit has nothing to keep yet");
  assert.equal(await asked({}, true), 0);
  assert.equal(await asked({}, false, { mozInnerScreenX: 0 }), 0, "Firefox asks with a pop-up");
  const old = make("keepGarden", {}); old.pet = {}; old.keepGarden();
});
