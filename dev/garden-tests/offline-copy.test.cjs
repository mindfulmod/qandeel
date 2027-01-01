// A release never mixes old and new files (2026-12-31).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "../../..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const html = read("letters.html"), worker = read("garden-sw.js");

function serviceWorker(respond) {
  const on = {}, asked = [], stores = new Map();
  const key = (k) => new URL(typeof k === "string" ? k : k.url, "https://garden.test/garden/").href;
  const fetcher = async (r, o) => { asked.push({ url: key(r), cache: o?.cache }); return respond(key(r)); };
  const open = async (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const m = stores.get(name);
    return { put: async (k, v) => void m.set(key(k), v), addAll: async (l) => { for (const u of l) m.set(key(u), await fetcher(u)); },
      match: async (k, o) => m.get(key(k)) || (o?.ignoreSearch ? [...m].find(([u]) => u.split("?")[0] === key(k).split("?")[0])?.[1] : undefined) };
  };
  vm.runInNewContext(worker, { self: { addEventListener: (t, f) => { on[t] = f; }, skipWaiting() {}, clients: { claim() {} } }, caches: { open, keys: async () => [...stores.keys()], delete: async (n) => stores.delete(n) },
    fetch: fetcher, URL, Map, Set, Promise, Error, location: { origin: "https://garden.test" } });
  const run = async (type, event = {}) => { let p; on[type]({ ...event, waitUntil: (x) => { p = x; }, respondWith: (x) => { p = x; } }); return p; };
  const get = (url, mode = "no-cors") => run("fetch", { request: { method: "GET", url: "https://garden.test/garden/" + url, mode } });
  return { run, get, asked };
}
const reply = (body) => ({ ok: true, body, clone: () => reply(body), text: async () => body });

test("a new release never keeps an old file, and asks for each file once", async () => {
  let offline = false;
  // The host still holds the old file under its bare address.
  const sw = serviceWorker((u) => { if (offline) throw new Error("offline"); return reply(/\/garden\/(index\.html)?$/.test(u) ? html : /\?v=/.test(u) ? "new" : "old"); });
  await sw.run("install");
  const game = html.match(/src\/letters\/LettersGame\.js\?v=[^"]+/)[0];
  assert.ok(sw.asked.some((a) => a.url.endsWith(game)));
  assert.ok(!sw.asked.some((a) => a.url.endsWith("LettersGame.js")), "never the bare address");
  assert.equal(sw.asked.find((a) => a.url.endsWith("index.html")).cache, "no-cache");
  const before = sw.asked.length;
  assert.equal((await sw.get(game)).body, "new");
  assert.equal(sw.asked.length, before, "a kept ?v= file is not asked for again");
  assert.equal((await sw.get("src/letters/LettersGame.js?v=next-release")).body, "new");
  await sw.get("", "navigate");
  assert.equal(sw.asked.at(-1).cache, "no-cache", "the page is always checked");
  offline = true;
  assert.equal((await sw.get("src/letters/LettersGame.js?v=other")).body, "new", "offline, any copy will do");
});

test("one visit is enough to open the garden offline", async () => {
  let offline = false;
  const sw = serviceWorker((u) => { if (offline) throw new Error("offline"); return reply(/\/garden\/(index\.html)?$/.test(u) ? html : "file"); });
  await sw.run("install");
  offline = true;
  for (const [, file] of html.matchAll(/(?:src|href)="((?:src|styles|vendor)\/[^"]+)"/g)) assert.equal((await sw.get(file)).body, "file", file);
  assert.equal((await sw.get("data/surah-112.json")).body, "file");
});
