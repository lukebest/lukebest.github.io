/**
 * Build public/hud.svg — a standalone status card.
 * Animation is CSS and SMIL only. No script, no foreignObject.
 * Numbers in the card are placeholder samples, not live GitHub or X data.
 *
 * Martian Mono and Tektur are OFL and embedded so the card still renders
 * when an <img> cannot fetch external fonts.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Measured from Martian Mono latin-400 (unitsPerEm 1000, average advance). */
const MONO_EM = 0.69;

export const hudData = {
  operator: "lukebest",
  wordmark: "LUKEBEST",
  badge: "PLACEHOLDER DATA",
  tty: "STANDBY // lukebest // public digital twin // uplink not commissioned",
  codeCaption: "SAMPLE GRID · NOT A COMMIT HISTORY",
  langsNote: "LANG SLOTS · SAMPLE",
  langs: [
    { slot: "SLOT A", ratio: 0.78, label: "unset" },
    { slot: "SLOT B", ratio: 0.46, label: "unset" },
    { slot: "SLOT C", ratio: 0.22, label: "unset" },
  ],
  reposNote: "ACTIVE REPOS · NONE LINKED",
  repos: ["UNLINKED", "UNLINKED", "UNLINKED"],
  signalNote: "NOT A LIVE X / SIGNAL FEED",
  signalRows: [
    { title: "NO LIVE FEED", detail: "nothing fetched" },
    { title: "NO TOKEN", detail: "no credentials in this card" },
    { title: "BUFFER EMPTY", detail: "no posts loaded" },
  ],
};

function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&apos;";
    }
  });
}

function fontCss(family, weight, relPath) {
  const file = path.join(root, relPath);
  if (!existsSync(file)) return "";
  const b64 = readFileSync(file).toString("base64");
  return `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};src:url("data:font/woff2;base64,${b64}") format("woff2");}`;
}

function styleBlock() {
  const faces = [
    fontCss(
      "Martian Mono",
      400,
      "node_modules/@fontsource/martian-mono/files/martian-mono-latin-400-normal.woff2",
    ),
    fontCss(
      "Martian Mono",
      600,
      "node_modules/@fontsource/martian-mono/files/martian-mono-latin-600-normal.woff2",
    ),
    fontCss(
      "Tektur",
      700,
      "node_modules/@fontsource/tektur/files/tektur-latin-700-normal.woff2",
    ),
  ].join("");

  const css = `${faces}
.wordmark { animation: wordglow 2.8s ease-in-out infinite; }
@keyframes wordglow {
  0%, 100% { fill: #dff25a; }
  50% { fill: #f4ffc4; }
}
.caret { animation: caret 1.05s steps(1, end) infinite; }
@keyframes caret {
  0%, 45% { opacity: 1; }
  50%, 100% { opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .wordmark, .caret { animation: none; }
}`;

  const safe = css.replaceAll("]]>", "]]]]><![CDATA[>");
  return `<style><![CDATA[\n${safe}\n]]></style>`;
}

function lcg(seed) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function heatCells(x, y) {
  const rand = lcg(0x48554431);
  const cols = 16;
  const rows = 7;
  const step = 13;
  const size = 10;
  const parts = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const roll = rand();
      const level = roll < 0.2 ? 0 : roll < 0.48 ? 0.28 : roll < 0.74 ? 0.58 : 1;
      const fill = level === 0 ? "#1c2618" : "#dff25a";
      parts.push(
        `<rect x="${x + col * step}" y="${y + row * step}" width="${size}" height="${size}" fill="${fill}" opacity="${level === 0 ? 1 : level}"/>`,
      );
    }
  }
  return parts.join("");
}

function hazardTape() {
  const parts = [`<rect x="16" y="14" width="928" height="8" fill="#140e08"/>`];
  for (let x = -8; x < 980; x += 16) {
    parts.push(
      `<polygon points="${x},14 ${x + 8},14 ${x + 15},22 ${x + 7},22" fill="#ff6a1a"/>`,
    );
  }
  return `<g clip-path="url(#tape)">${parts.join("")}</g>`;
}

function scanlines(height) {
  const parts = [];
  for (let y = -4; y < height + 8; y += 4) {
    parts.push(`<rect x="0" y="${y}" width="960" height="1" fill="#000"/>`);
  }
  return parts.join("");
}

function renderLangs(data, x, y) {
  return data.langs
    .map((lang, index) => {
      const rowY = y + index * 28;
      const track = 148;
      const fill = Math.round(track * lang.ratio);
      return `<text x="${x}" y="${rowY}" fill="#a3b08a" font-size="11">${esc(lang.slot)}</text>
<rect x="${x + 62}" y="${rowY - 10}" width="${track}" height="10" fill="#1c2618"/>
<rect x="${x + 62}" y="${rowY - 10}" width="${fill}" height="10" fill="#dff25a" opacity="0.85"/>
<text x="${x + 218}" y="${rowY}" fill="#ff6a1a" font-size="11">${esc(lang.label)}</text>`;
    })
    .join("");
}

function renderRepos(data, x, y) {
  return data.repos
    .map((label, index) => {
      const chipX = x + index * 184;
      return `<rect x="${chipX}" y="${y}" width="172" height="34" fill="#10160f" stroke="#dff25a" stroke-opacity="0.45"/>
<text x="${chipX + 10}" y="${y + 22}" fill="#ff6a1a" font-size="12" font-weight="600">${String(index + 1).padStart(2, "0")}</text>
<text x="${chipX + 36}" y="${y + 22}" fill="#e7f0c8" font-size="12">${esc(label)}</text>`;
    })
    .join("");
}

function renderSignals(data, x, y) {
  return data.signalRows
    .map((row, index) => {
      const rowY = y + index * 54;
      return `<rect x="${x}" y="${rowY}" width="306" height="48" fill="#10160f" stroke="#dff25a" stroke-opacity="0.35"/>
<text x="${x + 12}" y="${rowY + 20}" fill="#ff6a1a" font-size="12" font-weight="600">${String(index + 1).padStart(2, "0")}</text>
<text x="${x + 40}" y="${rowY + 20}" fill="#f3ffb0" font-size="13" font-weight="600">${esc(row.title)}</text>
<text x="${x + 40}" y="${rowY + 38}" fill="#a3b08a" font-size="11">${esc(row.detail)}</text>`;
    })
    .join("");
}

export function renderHudSvg(data = hudData) {
  const fontSize = 12;
  const ttyWidth = Math.ceil(data.tty.length * MONO_EM * fontSize);
  const ttyX = 78;
  const clipWidth = ttyWidth + 14;
  const caretTravel = `${ttyX};${ttyX + ttyWidth};${ttyX + ttyWidth};${ttyX}`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="380" viewBox="0 0 960 380" role="img" aria-labelledby="hud-title hud-desc" overflow="hidden">
  <title id="hud-title">lukebest status card, placeholder data</title>
  <desc id="hud-desc">Dual-pane status card for GitHub user lukebest. Code Core and Signal Core use labeled sample data. This is not live commit activity and not a live X feed. The neural link is not commissioned.</desc>
  ${styleBlock()}
  <defs>
    <clipPath id="tape"><rect x="16" y="14" width="928" height="8"/></clipPath>
    <clipPath id="tw-clip">
      <rect x="${ttyX}" y="328" width="0" height="28">
        <animate attributeName="width" values="0;${clipWidth};${clipWidth};0" keyTimes="0;0.62;0.86;1" dur="8s" repeatCount="indefinite"/>
      </rect>
    </clipPath>
    <filter id="glow" x="-40%" y="-80%" width="180%" height="260%">
      <feGaussianBlur stdDeviation="2.2" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <linearGradient id="sweep" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#dff25a" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#dff25a" stop-opacity="0.16"/>
      <stop offset="1" stop-color="#dff25a" stop-opacity="0"/>
    </linearGradient>
    <pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse">
      <path d="M 22 0 L 0 0 0 22" fill="none" stroke="#dff25a" stroke-opacity="0.07"/>
    </pattern>
  </defs>
  <rect width="960" height="380" fill="#070806"/>
  <rect x="18" y="74" width="574" height="242" fill="#0c110b"/>
  <rect x="18" y="74" width="574" height="242" fill="url(#grid)"/>
  <rect x="604" y="74" width="338" height="242" fill="#0c110b"/>
  <rect x="604" y="74" width="338" height="242" fill="url(#grid)"/>
  ${hazardTape()}
  <path class="frame" d="M28 12 H932 L948 28 V352 L932 368 H28 L12 352 V28 Z" fill="none" stroke="#dff25a" stroke-width="1.5" stroke-opacity="0.45">
    <animate attributeName="stroke-opacity" values="0.35;1;0.35" dur="2.8s" repeatCount="indefinite"/>
  </path>
  <g font-family="Martian Mono, ui-monospace, monospace">
    <text class="wordmark" x="28" y="48" fill="#dff25a" stroke="none" font-family="Tektur, Arial Narrow, sans-serif" font-size="22" font-weight="700" letter-spacing="1.6" filter="url(#glow)">${esc(data.wordmark)}</text>
    <text x="248" y="48" fill="#a3b08a" font-size="12">// STATUS CARD</text>
    <text x="612" y="48" fill="#e7f0c8" font-size="12">OP ${esc(data.operator)}</text>
    <rect x="742" y="32" width="186" height="22" fill="#241208" stroke="#ff6a1a"/>
    <text x="754" y="47" fill="#ff6a1a" font-size="11" font-weight="600">${esc(data.badge)}</text>
    <line x1="24" y1="62" x2="936" y2="62" stroke="#dff25a" stroke-opacity="0.35"/>

    <text x="34" y="98" fill="#dff25a" font-family="Tektur, Arial Narrow, sans-serif" font-size="16" font-weight="700" letter-spacing="1.8">CODE CORE</text>
    <text x="430" y="98" fill="#ff6a1a" font-size="11">SAMPLE</text>
    <text x="34" y="118" fill="#a3b08a" font-size="11">decorative sample</text>
    ${heatCells(34, 132)}
    <text x="34" y="236" fill="#ff6a1a" font-size="10">${esc(data.codeCaption)}</text>
    <text x="268" y="146" fill="#a3b08a" font-size="10">${esc(data.langsNote)}</text>
    ${renderLangs(data, 268, 156)}
    <text x="34" y="262" fill="#a3b08a" font-size="10">${esc(data.reposNote)}</text>
    ${renderRepos(data, 34, 272)}

    <text x="620" y="98" fill="#dff25a" font-family="Tektur, Arial Narrow, sans-serif" font-size="16" font-weight="700" letter-spacing="1.8">SIGNAL CORE</text>
    <text x="868" y="98" fill="#ff6a1a" font-size="11">RX OFF</text>
    <text x="620" y="118" fill="#a3b08a" font-size="11">${esc(data.signalNote)}</text>
    ${renderSignals(data, 620, 132)}

    <line x1="24" y1="326" x2="936" y2="326" stroke="#dff25a" stroke-opacity="0.35"/>
    <text x="28" y="348" fill="#ff6a1a" font-size="12" font-weight="600">TTY</text>
    <text x="${ttyX}" y="348" fill="#f3ffb0" font-size="${fontSize}" clip-path="url(#tw-clip)">${esc(data.tty)}</text>
    <rect class="caret" x="${ttyX}" y="336" width="8" height="14" fill="#dff25a">
      <animate attributeName="x" values="${caretTravel}" keyTimes="0;0.62;0.86;1" dur="8s" repeatCount="indefinite"/>
    </rect>
  </g>
  <g class="scanlines" opacity="0.28" style="pointer-events:none">
    <g>
      <animateTransform attributeName="transform" type="translate" from="0 0" to="0 4" dur="0.8s" repeatCount="indefinite"/>
      ${scanlines(380)}
    </g>
  </g>
  <rect x="0" y="-40" width="960" height="46" fill="url(#sweep)" style="pointer-events:none">
    <animate attributeName="y" from="-46" to="380" dur="7.5s" repeatCount="indefinite"/>
  </rect>
</svg>
`;
}

function isMain() {
  const self = fileURLToPath(import.meta.url);
  const invoked = process.argv[1] ? path.resolve(process.argv[1]) : "";
  return invoked === self;
}

if (isMain()) {
  const out = path.join(root, "public", "hud.svg");
  const svg = renderHudSvg();
  writeFileSync(out, svg);
  process.stdout.write(`wrote ${out} (${svg.length} bytes)\n`);
}
