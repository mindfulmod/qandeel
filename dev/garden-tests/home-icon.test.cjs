// The home screen icon is the blue pet's face (AM's pick, 2027-01-01).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "../../..");
const page = fs.readFileSync(path.join(root, "letters.html"), "utf8");
const size = (file) => { const b = fs.readFileSync(path.join(root, file)); return [b.toString("latin1", 1, 4), b.readUInt32BE(16), b.readUInt32BE(20)]; };

test("phones get a real picture for the home screen", () => {
  assert.match(page, /<link rel="apple-touch-icon" href="apple-touch-icon\.png" \/>/);
  assert.match(page, /<link rel="icon" href="icon-192\.png" sizes="192x192"/);
  assert.deepEqual(size("apple-touch-icon.png"), ["PNG", 180, 180]);
  assert.deepEqual(size("icon-192.png"), ["PNG", 192, 192]);
});
test("the browser tab shows the same pet", () => {
  assert.match(fs.readFileSync(path.join(root, "favicon.svg"), "utf8"), /data-rig-species="blob"/);
});
