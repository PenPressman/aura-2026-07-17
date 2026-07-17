// Aura Ledger test suite. Run with: node test.js
// Covers the pure scoring logic and a smoke check that the page wires
// together the expected elements and scripts.

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const Aura = require("./aura.js");

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log("  ok - " + name);
}

console.log("Aura scoring:");

test("known positive keyword awards points", () => {
  const r = Aura.scoreEntry("Went to the gym this morning");
  assert.strictEqual(r.points, 200);
  assert.ok(r.note.length > 0);
});

test("known negative keyword docks points", () => {
  const r = Aura.scoreEntry("doomscrolled for an hour");
  assert.strictEqual(r.points, -220);
});

test("positive and negative stack in one entry", () => {
  const r = Aura.scoreEntry("read a book then ate junk food");
  assert.strictEqual(r.points, 180 - 120);
});

test("empty entry scores zero", () => {
  assert.strictEqual(Aura.scoreEntry("").points, 0);
  assert.strictEqual(Aura.scoreEntry("   ").points, 0);
});

test("unknown entry is deterministic and bounded", () => {
  const a = Aura.scoreEntry("bought a lava lamp");
  const b = Aura.scoreEntry("bought a lava lamp");
  assert.strictEqual(a.points, b.points);
  assert.ok(a.points >= -100 && a.points <= 100);
});

console.log("Tiers & totals:");

test("totalOf sums entry points", () => {
  assert.strictEqual(Aura.totalOf([{ points: 200 }, { points: -50 }, { points: 10 }]), 160);
  assert.strictEqual(Aura.totalOf([]), 0);
});

test("tierFor maps totals to tiers", () => {
  assert.strictEqual(Aura.tierFor(2500).label, "Radiant");
  assert.strictEqual(Aura.tierFor(0).label, "Flickering");
  assert.strictEqual(Aura.tierFor(-2000).label, "Void");
});

console.log("Streak logic:");

test("no history starts a streak at 1", () => {
  assert.strictEqual(Aura.updateStreak(null, "2026-07-17", 0), 1);
});

test("same day does not change the streak", () => {
  assert.strictEqual(Aura.updateStreak("2026-07-17", "2026-07-17", 4), 4);
});

test("consecutive day increments the streak", () => {
  assert.strictEqual(Aura.updateStreak("2026-07-16", "2026-07-17", 4), 5);
});

test("a gap resets the streak to 1", () => {
  assert.strictEqual(Aura.updateStreak("2026-07-10", "2026-07-17", 9), 1);
});

console.log("Page smoke test:");

test("index.html includes key elements and scripts", () => {
  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  for (const needle of [
    'id="log-form"',
    'id="total"',
    'id="streak"',
    'id="ledger"',
    'src="aura.js"',
    'src="app.js"',
    "Aura Ledger",
  ]) {
    assert.ok(html.includes(needle), "index.html is missing: " + needle);
  }
});

console.log("\nAll " + passed + " tests passed.");
