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
  "Gambia votes by",
  "marble",
  "Ukraine",
  "missiles hit Kyiv and Kaniv dam",
  "firing squad",
  "Fort Hood",
  // numbers strip (6 numerals, superscript-linked to cards 1-6)
  "1.15M",
  "65 YRS",
  "148",
  "6,750",
  "6 DAYS",
  "3RD NIGHT",
  // hero + tier-2
  "Gambians vote by marble as Barrow seeks a third term",
  "Firing squad waits at Fort Hood",
  "Missiles hit Kyiv and Kaniv dam, killing four",
  // tier-3 smalls
  "Doha Forum opens: 6,750 delegates, 126 nations",
  "SpiceJet grounds its flights for six days",
  "Riyadh hit for a third straight night",
  "Gunmen seize foreigners at Reko Diq mine",
  "Gales topple a lighthouse on the KZN coast",
  "Bolivia",
  "diesel strike enters day six",
  "Meloni opens Atreju at the Circus Maximus",
  "Eight ties decide seven World Cup places",
  // briefs 12-38
  "Coromoto pilgrimage draws",
  "Sydney cools to the high 20s",
  "Chelsea beat Liverpool 3",
  "SpaceX targets a Falcon 9 NROL-132",
  "NBA Cup quarterfinals",
  "Title Saturday",
  "FENZ warns of fire risk",
  "Somalia",
  "president flies to the Doha Forum",
  "Mercosur summit opens in Montevideo",
  "Sixers win the WBBL final",
  "Tokyo Grand Slam opens",
  "Modi and Shah lead",
  "Jamaica face Canada",
  "Orlando Pirates host RS Berkane",
  "Greek PM Mitsotakis opens Gulf tour",
  "Deep M6.4 quake south of Fiji",
  "Verstappen takes Abu Dhabi pole",
  "Thailand marks National Day",
  "Hanukkah",
  "second night",
  "Narang takes charge as IOA chief",
  "Bitcoin crashes below $42,000",
  "Storms flood 12 tent camps in Gaza",
  "30+ killed, 1,000+ homes burnt",
  "Indian tanker hit off Fujairah",
  "Rare winter downpour hits Korea",
  "M6.1 quake strikes the East Pacific Rise",
  "Lavrov rules out Ukraine ever joining NATO",
  // date check + footer
  "DATE CHECK",
  "Papua 62 (4 Dec)",
  "F-16 Hormuz crash (4 Dec)",
  "King Charles AI principles (4 Dec)",
  "Fujian tunnel fire 26 (4 Dec)",
  "Tunisia boat 23 (4 Dec)",
  "Scenes are editorial illustrations, not photographs",
  // map region counts (must sum to 38: 5+15+4+6+3+5)
  "AFRICA 5",
  "ASIA 15",
  "EUROPE 4",
  "N. AMERICA 6",
  "S. AMERICA 3",
  "OCEANIA 5",
  "38 STORIES",
];

test("page contains every story marker", () => {
  for (const m of MARKERS) assert.ok(PAGE.includes(m), `missing marker: ${m}`);
});

test("region counts on the map sum to the story count (38)", () => {
  const counts = [...PAGE.matchAll(/(AFRICA|ASIA|EUROPE|N\. AMERICA|S\. AMERICA|OCEANIA) (\d+)/g)]
    .map((m) => Number(m[2]));
  assert.equal(counts.length, 6);
  assert.equal(counts.reduce((a, b) => a + b, 0), 38);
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
