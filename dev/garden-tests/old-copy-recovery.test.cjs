// A page handed old files by the pre-v431 offline copy drops that copy once and writes the page again.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const html = fs.readFileSync(path.resolve(__dirname, "../../..", "letters.html"), "utf8");
const boot = html.slice(html.lastIndexOf("<script>") + 8, html.lastIndexOf("</script>"));

async function open({ fresh, online = true, tried = false }) {
  const log = { started: 0, written: [], deleted: [] };
  const Fresh = class { constructor() { log.started += 1; } name() { return "StoryStars"; } }, Old = class { constructor() { log.started += 1; } };
  const caches = { keys: async () => ["shell-qandeel-garden-miftah-v324", "data-qandeel-garden-miftah-v324", "someone-else"], delete: async n => log.deleted.push(n) };
  const context = { window: { gardenAgain: tried, caches, MiftahGame: { LettersArt: fresh ? { storybook() {} } : {}, LettersGame: fresh ? Fresh : Old } }, caches, AbortSignal, String, Promise,
    localStorage: {}, sessionStorage: { getItem: () => null, setItem() {} },
    document: { querySelectorAll: () => [], getElementById: () => ({}), open() {}, write: h => log.written.push(h), close() {} }, navigator: {}, location: { protocol: "https:" },
    fetch: async () => { if (!online) throw new Error("offline"); return { ok: true, text: async () => '<script src="a.js?v=9">' }; } };
  vm.runInNewContext(boot, context);
  await new Promise(r => setTimeout(r, 20));
  return log;
}
test("matching files start straight away", async () => assert.deepEqual(await open({ fresh: true }), { started: 1, written: [], deleted: [] }));
test("old files are dropped and the page is written again under new addresses, leaving other caches alone", async () =>
  assert.deepEqual(await open({ fresh: false }), { started: 0, written: ['<script src="a.js?v=9&again=1">'], deleted: ["shell-qandeel-garden-miftah-v324"] }));
test("it never loops, and offline it plays what it has", async () => {
  assert.deepEqual(await open({ fresh: false, tried: true }), { started: 1, written: [], deleted: [] });
  assert.deepEqual(await open({ fresh: false, online: false }), { started: 1, written: [], deleted: [] });
});
