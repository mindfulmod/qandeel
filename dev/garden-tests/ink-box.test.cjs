// Safari's measureText misreports marks under a letter, so a letter's size must
// come from its painted pixels.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const art = fs.readFileSync(path.resolve(__dirname, "../../..", "src/letters/LettersArt.js"), "utf8");

test("a letter is measured from the pixels it paints, not from the browser's guess", () => {
  const body = art.slice(art.indexOf("  const INK_EM = 64;"), art.indexOf("  function fitStickerArt(root)")).replace(/\/\/ Measure[\s\S]*$/, "");
  const canvas = { width: 0, height: 0 };
  // Paint a block 32 left, 16 right, 64 up and 96 down of the anchor.
  const ctx = { canvas, measureText: () => ({ width: 64, actualBoundingBoxLeft: 1, actualBoundingBoxRight: 1, actualBoundingBoxAscent: 1, actualBoundingBoxDescent: 1 }),
    fillText(_, x, y) { this.at = [x, y]; },
    getImageData(_x, _y, w, h) { const data = new Uint8ClampedArray(w * h * 4), [x, y] = this.at; for (let j = y - 64; j < y + 96; j += 1) for (let i = x - 32; i < x + 16; i += 1) data[(j * w + i) * 4 + 3] = 255; return { data }; } };
  const inkBox = new Function("document", "inkCtx", "AMIRI", `${body}; return inkBox;`)({ createElement: () => ({ getContext: () => ctx }) }, ctx, "Amiri Quran");
  assert.deepEqual(inkBox("جِ"), { width: 1, left: .5, right: .25, up: 1, down: 1.5 });
});
