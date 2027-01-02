// The sticker book: four to a page, one present, no numbers (v459). It replaces
// the grid of grey outlines and v221's savings row; AM chose it on 2027-01-02.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const read = (f) => fs.readFileSync(path.join(path.resolve(__dirname, "../../.."), f), "utf8");
const window = {}; vm.runInNewContext(read("src/letters/StickerBook.js"), { window, Date, Math });
const Book = window.MiftahGame.StickerBook;

function shelf() {
  const make = () => ({ on: {}, dataset: {}, classList: { toggle(c, v) { this[c] = v; } }, addEventListener(t, f) { (this.on[t] ||= []).push(f); } });
  const page = make(), mid = make(), book = make(), back = make(), next = make(); back.dataset.turn = "-1"; next.dataset.turn = "1";
  return { page, mid, back, next, book, isConnected: true, querySelector: (q) => ({ ".stb-page": page, ".stb-mid": mid, ".stb-book": book })[q], querySelectorAll: () => [back, next] };
}
const open = (n, more = {}) => { const el = shelf(); const ids = Array.from({ length: n }, (_, i) => `s${i}`); return { el, book: Book.open(el, { owned: ids, slot: (id) => `[${id}]`, stars: 2, free: false, all: false, rosette: "ROSETTE", still: () => true, ...more }) }; };

test("the book opens on the newest page, and the present takes the next free place", () => {
  const { el, book } = open(6);
  assert.equal(book.pages, 2); assert.match(el.page.innerHTML, /^\[s4\]\[s5\]<button/); assert.equal(el.mid.innerHTML, "");
  assert.equal(el.next.disabled, true, "no arrow that does nothing"); assert.equal(el.back.disabled, false);
  book.turn(-1); assert.equal(el.page.innerHTML, "[s0][s1][s2][s3]"); assert.match(el.mid.innerHTML, /stb-gift/, "the present is there on every page");
  book.turn(-1); assert.equal(book.page, 0, "stops at the cover");
});
test("a full page keeps the present below; a full book shows the rosette", () => {
  assert.match(open(4).el.mid.innerHTML, /stb-gift/); assert.equal(open(4).book.pages, 1);
  const full = open(36, { all: true }); assert.equal(full.el.mid.innerHTML, "ROSETTE"); assert.doesNotMatch(full.el.page.innerHTML, /stb-gift/);
});
test("a new sticker opens its own page; an empty book is one present", () => {
  assert.equal(open(9, { show: "s2" }).book.page, 0);
  const { el } = open(0, { free: true }); assert.match(el.page.innerHTML, /^<button[^>]*is-ready/); assert.equal(el.page.classList["is-alone"], true);
});
test("the present's stars say when it opens, without a number on screen", () => {
  const on = (h) => (h.match(/class="is-on"/g) || []).length, text = (h) => h.replace(/<[^>]*>/g, "").trim();
  for (const [stars, free, n] of [[0, false, 0], [3, false, 3], [5, false, 5], [0, true, 5]]) { const h = Book.gift(stars, free); assert.equal(on(h), n); assert.equal(/is-ready/.test(h), n === 5); assert.equal(text(h), ""); }
});
