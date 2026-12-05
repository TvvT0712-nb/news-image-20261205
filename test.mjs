// Tests for news-image-20261205 (main.ts copy script + src/page.html)
// Run: node --test test.mjs   (from this directory)
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";

const ROOT = process.cwd();
const PAGE = readFileSync(join(ROOT, "src", "page.html"), "utf8");
const MAIN_TS = readFileSync(join(ROOT, "main.ts"), "utf8");
const ENTRY = readFileSync(join(ROOT, "entry.png"));
const README = readFileSync(join(ROOT, "README.md"), "utf8");

function crc32(data) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table.push(c >>> 0);
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = table[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const MARKERS = [
  // masthead + day sentence
  "SATURDAY 5 DECEMBER 2026",
  "Papua counts",
  "62 dead",
  "Kyiv mourns under fresh missiles",
  "Wall Street sinks on a jobs shock",
  // numbers strip (6 numerals, 2 contrast pairs)
  "62",
  "6,000",
  "+90K",
  "5.5",
  "3.5",
  "6 MO",
  "5 YRS",
  "2.37%",
  "1.79BN",
  // hero + tier-2
  "Papua unrest toll hits 62 dead as towns burn",
  "Kyiv mourns its dead",
  "US sheds 6,000 jobs in shock miss",
  // tier-3 smalls
  "Tehran claims 3 more tankers hit mines",
  "Kim home after first state visit in 44 years",
  "draw; Sindarov 5.5",
  "Bolton gets 6 months over classified diaries",
  "Lula draws red line as Mercosur splits",
  "home after 27 months in exile",
  "Grenade wounds 3 soldiers in Lebanon protests",
  "Myanmar airstrike kills 23 civilians",
  // briefs 12-27
  "Houthi strike on Saudi base kills Syrian navy chief",
  "Gaza winter floods drown a boy, 5",
  "EU pays Ukraine",
  "Poland backs downing Russian missiles",
  "Fake Macron",
  "Serbia",
  "Yoon",
  "Duterte testifies",
  "Thailand mall shooting",
  "DRC rebels advance to 60 km from Uvira",
  "Migrant boat sinks off Tunisia",
  "Madagascar issues warrant",
  "UAE quits the Sudan mediation quartet",
  "Democrats retake the US House",
  "Huang faces House intel panel",
  "Fort Hood execution",
  // date check + footer
  "DATE CHECK",
  "Scenes are editorial illustrations, not photographs",
  // map region counts (must sum to 27: 6+6+4+7+4)
  "EUROPE 6",
  "ASIA-PACIFIC 6",
  "AMERICAS 7",
  "MIDDLE EAST 4",
  "AFRICA 4",
];

test("page contains every story marker", () => {
  for (const m of MARKERS) assert.ok(PAGE.includes(m), `missing marker: ${m}`);
});

test("region counts on the map sum to the story count (27)", () => {
  const counts = [...PAGE.matchAll(/(EUROPE|ASIA-PACIFIC|AMERICAS|MIDDLE EAST|AFRICA) (\d+)/g)]
    .map((m) => Number(m[2]));
  assert.equal(counts.length, 5);
  assert.equal(counts.reduce((a, b) => a + b, 0), 27);
});

test("entry.png is a valid whole PNG, 1024x1024, <= 1 MiB", () => {
  assert.equal(ENTRY.length <= 1048576, true, `entry.png is ${ENTRY.length} bytes`);
  assert.deepEqual([...ENTRY.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(ENTRY.readUInt32BE(16), 1024, "width");
  assert.equal(ENTRY.readUInt32BE(20), 1024, "height");
  // IEND chunk present at the end
  assert.equal(ENTRY.subarray(ENTRY.length - 12).toString("latin1").includes("IEND"), true);
  // every chunk CRC checks
  let off = 8;
  while (off < ENTRY.length) {
    const len = ENTRY.readUInt32BE(off);
    const type = ENTRY.toString("latin1", off + 4, off + 8);
    const data = ENTRY.subarray(off + 8, off + 8 + len);
    const stored = ENTRY.readUInt32BE(off + 8 + len);
    const computed = crc32(Buffer.concat([Buffer.from(type, "latin1"), data]));
    assert.equal(stored, computed, `bad CRC in ${type} chunk`);
    off += 12 + len;
    if (type === "IEND") break;
  }
  assert.equal(off, ENTRY.length, "trailing bytes after IEND");
});

test("main.ts is a stdlib-only copy program", () => {
  assert.ok(MAIN_TS.includes("copyFileSync"), "copies the committed image");
  assert.ok(MAIN_TS.includes("MAKEFUN_OUTPUT_DIR"), "honours the sandbox output dir");
  assert.ok(!MAIN_TS.includes("fetch("), "no network");
  assert.ok(!MAIN_TS.includes("http"), "no network");
  assert.ok(!MAIN_TS.includes("exec"), "no shell");
});

test("main.ts runs twice and writes byte-identical files", () => {
  const dir1 = mkdtempSync(join(tmpdir(), "n1205-a-"));
  const dir2 = mkdtempSync(join(tmpdir(), "n1205-b-"));
  execFileSync("node", ["main.ts"], { cwd: ROOT, env: { ...process.env, MAKEFUN_OUTPUT_DIR: dir1 }, stdio: "pipe" });
  execFileSync("node", ["main.ts"], { cwd: ROOT, env: { ...process.env, MAKEFUN_OUTPUT_DIR: dir2 }, stdio: "pipe" });
  const a = readFileSync(join(dir1, "entry.png"));
  const b = readFileSync(join(dir2, "entry.png"));
  assert.equal(createHash("sha256").update(a).digest("hex"), createHash("sha256").update(b).digest("hex"));
  assert.equal(createHash("sha256").update(a).digest("hex"), createHash("sha256").update(ENTRY).digest("hex"));
});

test("README carries the three make.fun badge lines for this slug", () => {
  assert.ok(README.includes("news-image-20261205"));
  assert.ok(README.includes("make.fun"));
  assert.ok(README.includes("!["));
});
