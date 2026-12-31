// Two tabs of one garden must not save over each other (2026-12-31).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const code = fs.readFileSync(path.resolve(__dirname, "../LettersState.js"), "utf8");
const P = "quran-trainer:letters:";

const storage = (data = {}) => ({ data, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); } });
function tab(localStorage, sessionStorage = storage()) {
  const heard = {}, page = { reloads: 0, show() { heard.visibilitychange(); } };
  const window = { MiftahGame: {}, addEventListener() {} };
  const document = { hidden: false, addEventListener: (n, f) => { heard[n] = f; } };
  vm.runInNewContext(code, { window, document, localStorage, sessionStorage, Date, Math, console,
    location: { reload: () => { page.reloads += 1; } }, setTimeout: (f) => f() });
  return Object.assign(page, { S: window.MiftahGame.LettersState, session: sessionStorage });
}
const done = (S) => [...S.read(`${P}progress`, { done: [] }).done];
const save = (S, ...ids) => S.write(`${P}progress`, { done: ids, skipped: false });

test("a brother's tab saves to his own garden while his sister plays in another", () => {
  const disk = storage({ [`${P}profiles`]: '[{"id":"p1"},{"id":"p2"}]' });
  const his = tab(disk);
  save(his.S, "a", "b");
  const pick = tab(disk); pick.S.setActive("p2");
  const hers = tab(disk, pick.session);
  save(hers.S, "a");
  save(his.S, "a", "b", "c");
  assert.deepEqual(done(hers.S), ["a"]);
  assert.deepEqual(done(his.S), ["a", "b", "c"]);
  assert.equal(his.reloads + hers.reloads, 0, "two children, two gardens: nobody has to start again");
});

test("a tab that reloads keeps the child who was playing in it", () => {
  const disk = storage({ [`${P}profiles`]: '[{"id":"p1"},{"id":"p2"}]' });
  const his = tab(disk); his.S.setActive("p1");
  const hers = tab(disk); hers.S.setActive("p2");
  assert.equal(tab(disk, his.session).S.activeProfile(), "p1");
  assert.equal(tab(disk, hers.session).S.activeProfile(), "p2");
});

test("an old tab never saves over newer progress; it opens again with it", () => {
  const disk = storage(), old = tab(disk);
  save(old.S, "a");
  const now = tab(disk);
  save(now.S, "a", "b", "c");
  assert.equal(save(old.S, "a", "b"), false);
  assert.equal(old.reloads, 1);
  assert.deepEqual(done(now.S), ["a", "b", "c"]);
  const again = tab(disk, old.session);
  assert.equal(save(again.S, "a", "b", "c", "d"), true);
  now.show();
  assert.equal(now.reloads, 1, "coming back to the tab is enough");
});

test("one tab on its own never reopens itself", () => {
  const page = tab(storage());
  for (const n of ["a", "b", "c"]) assert.equal(save(page.S, n), true);
  page.show();
  assert.equal(page.reloads, 0);
});
