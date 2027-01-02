// A sleeping pet has closed lids and a quiet mouth, and its own face back on waking.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const node = (attrs = {}, kids = []) => { const n = { attrs, style: {}, children: kids, parentNode: null, nextSibling: null,
  getAttribute: (k) => attrs[k], setAttribute(k, v) { attrs[k] = v; }, getBBox: () => ({ x: -8, y: 13, width: 16, height: 7 }),
  insertBefore(el, next) { const at = n.children.indexOf(next); el.parentNode = n; n.children.splice(at < 0 ? n.children.length : at, 0, el); } };
  kids.forEach((k) => { k.parentNode = n; }); return n; };

function sleepFace(kind) {
  const window = {}, document = { createElementNS: () => node() };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "..", "LettersPetRig.js"), "utf8"), { window, document, Math, Number, Object });
  const whites = [-14, 14].map((cx) => node({ cx, cy: 0, rx: 10, ry: 12 }));
  const blink = node(); blink.querySelectorAll = () => whites;
  const mouth = node({}, kind === "chick" ? [node(), node(), node()] : [node(), node()]), face = node({}, [blink, mouth]);
  const svg = { dataset: { rigSpecies: "blob", rigKind: kind }, querySelector: () => mouth, querySelectorAll: () => [] };
  return { set: window.MiftahGame.LettersPetRig.sleepFace(svg, blink), blink, mouth, face };
}
const drawn = (n) => n.children.filter((c) => c.attrs.class === "rig-asleep");

test("asleep: no open eye and no open mouth, and both come back", () => {
  const f = sleepFace(); const own = [...f.mouth.children].filter((c) => c.attrs.class !== "rig-asleep");
  f.set(true);
  assert.equal(f.blink.style.display, "none"); assert.equal(drawn(f.face).length, 2); assert.equal(drawn(f.mouth).length, 1);
  assert.ok(own.every((c) => c.style.display === "none"));
  f.set(false);
  assert.equal(f.blink.style.display, ""); assert.ok(own.every((c) => c.style.display === ""));
  assert.ok([...drawn(f.face), ...drawn(f.mouth)].every((c) => c.style.display === "none"));
});

test("a beak closes and stays a beak", () => {
  const f = sleepFace("chick"); f.set(true);
  assert.deepEqual(f.mouth.children.map((c) => c.style.display || ""), ["none", "", ""]);
});
