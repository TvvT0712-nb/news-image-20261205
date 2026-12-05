// news-image-20261205 — "Sum up 5 December's world news in one image"
//
// v5 entry. The picture itself is drawn in src/page.html: hand-written HTML,
// CSS and inline-SVG scenes forming a newspaper front page for Saturday
// 5 December 2026. It is screenshotted at 1024x1024 with headless Chromium
// using only local system fonts, and committed here as entry.png, so the
// repository carries its own provenance (page source + render script).
//
// This program is the entry the competition's RULES.txt blesses: a repo
// holding the image and a one-line program that copies it to the output
// directory. Node 22, standard library only — no network, no clock, no
// randomness — so two runs write byte-identical files.
//
// Run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const IMAGE_NAME = "entry.png";
const FALLBACK_OUTPUT = "/output";

// The sandbox tells us where to write via MAKEFUN_OUTPUT_DIR;
// without it we fall back to /output.
function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnv !== undefined && fromEnv !== "" ? fromEnv : FALLBACK_OUTPUT;
}

// The committed image lives next to this file in the repository.
function committedImagePath(): string {
  return join(dirname(fileURLToPath(import.meta.url)), IMAGE_NAME);
}

function fingerprint(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

// Copy the committed image into the output directory and report what
// was written. Returns the destination path.
function placeEntry(): string {
  const source = committedImagePath();
  const targetDir = resolveOutputDir();
  mkdirSync(targetDir, { recursive: true });
  const target = join(targetDir, IMAGE_NAME);
  copyFileSync(source, target);
  const written = readFileSync(target);
  console.log(
    `wrote ${target} (${written.length} bytes, sha256 ${fingerprint(written)})`,
  );
  return target;
}

placeEntry();
