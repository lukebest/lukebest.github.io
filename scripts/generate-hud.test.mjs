import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { hudData, hudEn, renderHudSvg } from "./generate-hud.mjs";

function assertSafeSvg(svg) {
  assert.match(svg, /^<\?xml version="1.0"/);
  assert.match(svg, /<svg\b/);
  assert.match(svg, /<\/svg>\s*$/);
  assert.match(svg, /<style[\s>]/);
  assert.match(svg, /<animate[\s>]/);
  assert.match(svg, /<animateTransform[\s>]/);
  assert.match(svg, /id="tw-clip"/);
  assert.match(svg, /class="scanlines"/);
  assert.match(svg, /wordglow/);
  assert.match(svg, new RegExp(hudData.operator));
  assert.doesNotMatch(svg, /<script/i);
  assert.doesNotMatch(svg, /foreignObject/i);
  assert.doesNotMatch(svg, /javascript:/i);
  assert.doesNotMatch(svg, /\son[a-z]+=/i);
  assert.ok(svg.length < 200_000, `svg is unexpectedly large (${svg.length})`);
  const clip = svg.match(/values="0;(\d+);\1;0"/);
  assert.ok(clip, "tty clip animation missing");
  const width = Number(clip[1]);
  assert.ok(width > 40 && width < 860, `tty clip width ${width} is outside the card`);
}

function assertWellFormed(svg) {
  const dir = mkdtempSync(path.join(tmpdir(), "hud-"));
  const file = path.join(dir, "hud.svg");
  writeFileSync(file, svg);
  execFileSync("python3", [
    "-c",
    "import xml.etree.ElementTree as ET, sys; ET.parse(sys.argv[1])",
    file,
  ]);
}

test("default status card is the Chinese placeholder card", () => {
  const svg = renderHudSvg();
  assert.equal(hudData.badge, "占位数据");
  assertSafeSvg(svg);
  assert.match(svg, /占位数据/);
  assert.match(svg, /代码核/);
  assert.match(svg, /信号核/);
  assert.match(svg, /非提交记录/);
  assert.match(svg, /非实时/);
  assert.match(svg, /lukebest/);
  assert.doesNotMatch(svg, /PLACEHOLDER DATA/);
  assert.doesNotMatch(svg, /CODE CORE/);
  assertWellFormed(svg);
});

test("english status card keeps the previous english labels", () => {
  const svg = renderHudSvg(hudEn);
  assert.equal(hudEn.badge, "PLACEHOLDER DATA");
  assertSafeSvg(svg);
  assert.match(svg, /CODE CORE/);
  assert.match(svg, /SIGNAL CORE/);
  assert.match(svg, /PLACEHOLDER DATA/);
  assert.match(svg, /NOT A COMMIT HISTORY/);
  assert.match(svg, /NOT A LIVE X/);
  assert.doesNotMatch(svg, /占位数据/);
  assert.doesNotMatch(svg, /代码核/);
  assertWellFormed(svg);
});

test("committed /hud.svg stays the Chinese card and /hud.en.svg is English", () => {
  const zh = readFileSync(new URL("../public/hud.svg", import.meta.url), "utf8");
  const en = readFileSync(new URL("../public/hud.en.svg", import.meta.url), "utf8");
  assert.match(zh, /占位数据/);
  assert.match(zh, /代码核/);
  assert.doesNotMatch(zh, /PLACEHOLDER DATA/);
  assert.match(en, /PLACEHOLDER DATA/);
  assert.match(en, /CODE CORE/);
  assert.doesNotMatch(en, /<script/i);
  assert.doesNotMatch(en, /foreignObject/i);
});
