import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { hudData, renderHudSvg } from "./generate-hud.mjs";

const svg = renderHudSvg();

test("status card is animated svg without script", () => {
  assert.match(svg, /^<\?xml version="1.0"/);
  assert.match(svg, /<svg\b/);
  assert.match(svg, /<\/svg>\s*$/);
  assert.match(svg, /<style[\s>]/);
  assert.match(svg, /<animate[\s>]/);
  assert.match(svg, /<animateTransform[\s>]/);
  assert.match(svg, /id="tw-clip"/);
  assert.match(svg, /class="scanlines"/);
  assert.match(svg, /wordglow/);
  assert.match(svg, /CODE CORE/);
  assert.match(svg, /SIGNAL CORE/);
  assert.match(svg, /PLACEHOLDER DATA/);
  assert.match(svg, new RegExp(hudData.operator));
  assert.match(svg, /NOT A COMMIT HISTORY/);
  assert.match(svg, /NOT A LIVE X/);
  assert.doesNotMatch(svg, /<script/i);
  assert.doesNotMatch(svg, /foreignObject/i);
  assert.doesNotMatch(svg, /javascript:/i);
  assert.doesNotMatch(svg, /\son[a-z]+=/i);
  assert.ok(svg.length < 200_000, `svg is unexpectedly large (${svg.length})`);
});

test("status card is well-formed xml", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "hud-"));
  const file = path.join(dir, "hud.svg");
  writeFileSync(file, svg);
  execFileSync("python3", [
    "-c",
    "import xml.etree.ElementTree as ET, sys; ET.parse(sys.argv[1])",
    file,
  ]);
});
