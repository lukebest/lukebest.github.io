/**
 * Build public/hud.svg (Chinese, the default card) and public/hud.en.svg
 * from public/neural-status.json. Animation is CSS and SMIL only.
 * Code Core uses the snapshot. Signal Core reads public/x-status.json.
 * A snapshot with no documented handle stays "not yet synced".
 * Missing numbers stay unavailable. The SVG has no script.
 *
 * Martian Mono and Tektur are OFL and embedded so the card still renders
 * when an <img> cannot fetch external fonts. CJK falls back to a system font.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildHeatmap, unavailableActivity } from "./public-signals.mjs";
import { emptyXStatus, normalizeXStatus } from "./x-status.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Measured from Martian Mono latin-400 (unitsPerEm 1000, average advance). */
const MONO_EM = 0.69;

const MONO_FAMILY =
  "Martian Mono, 'Noto Sans SC', 'Source Han Sans SC', 'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', 'WenQuanYi Micro Hei Mono', 'WenQuanYi Micro Hei', 'Droid Sans Fallback', ui-monospace, monospace";
const DISPLAY_FAMILY =
  "Tektur, 'Noto Sans SC', 'Source Han Sans SC', 'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', 'WenQuanYi Micro Hei', 'Droid Sans Fallback', 'Arial Narrow', sans-serif";

export function measureText(text, fontSize) {
  let units = 0;
  for (const ch of String(text)) {
    units += (ch.codePointAt(0) ?? 0) > 0xff ? 1 : MONO_EM;
  }
  return Math.ceil(units * fontSize);
}

function tracking(text) {
  for (const ch of String(text)) {
    if ((ch.codePointAt(0) ?? 0) > 0xff) return "1.2";
  }
  return "1.8";
}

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

function fit(text, fontSize, maxPx) {
  const raw = String(text ?? "");
  if (measureText(raw, fontSize) <= maxPx) return raw;
  let out = "";
  for (const ch of raw) {
    if (measureText(`${out}${ch}…`, fontSize) > maxPx) break;
    out += ch;
  }
  return `${out}…`;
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
.frame { animation: framepulse 2.8s ease-in-out infinite; }
.blink { animation: caret 1.05s steps(1, end) infinite; }
@keyframes wordglow {
  0%, 100% { fill: #dff25a; }
  50% { fill: #f4ffc4; }
}
@keyframes framepulse {
  0%, 100% { stroke-opacity: 0.35; }
  50% { stroke-opacity: 1; }
}
@keyframes caret {
  0%, 45% { opacity: 1; }
  50%, 100% { opacity: 0; }
}
.reduced-only { display: none; }
@media (prefers-reduced-motion: reduce) {
  .motion { display: none; }
  .reduced-only { display: inline; }
  .wordmark, .frame, .blink { animation: none; }
}`;

  const safe = css.replaceAll("]]>", "]]]]><![CDATA[>");
  return `<style><![CDATA[\n${safe}\n]]></style>`;
}

function heatPaint(count) {
  if (count <= 0) return { fill: "#1c2618", opacity: "1" };
  if (count === 1) return { fill: "#dff25a", opacity: "0.45" };
  if (count === 2) return { fill: "#dff25a", opacity: "0.72" };
  return { fill: "#dff25a", opacity: "1" };
}

function dayStamp(iso) {
  return String(iso || "").slice(0, 10) || "----";
}

function shortRepo(name) {
  const text = String(name || "");
  const slash = text.indexOf("/");
  return slash >= 0 ? text.slice(slash + 1) : text;
}

function padRows(items, empty) {
  const rows = items.slice(0, 3);
  while (rows.length < 3) rows.push(empty);
  return rows;
}

function languageRows(activity, zh) {
  const repos = activity.ok ? activity.repos.slice(0, 3) : [];
  return padRows(
    repos.map((repo) => {
      const bytes = activity.languages?.[repo.full_name];
      if (bytes && typeof bytes === "object") {
        const entries = Object.entries(bytes).filter((entry) => Number.isFinite(entry[1]));
        const total = entries.reduce((sum, entry) => sum + entry[1], 0);
        entries.sort((a, b) => b[1] - a[1]);
        if (entries.length && total > 0) {
          const [name, count] = entries[0];
          return {
            slot: shortRepo(repo.full_name),
            ratio: count / total,
            label: `${name} ${Math.round((count / total) * 100)}%`,
          };
        }
      }
      if (repo.language) {
        return {
          slot: shortRepo(repo.full_name),
          ratio: null,
          label: zh ? `${repo.language} 占比不可用` : `${repo.language} share unavailable`,
        };
      }
      return {
        slot: shortRepo(repo.full_name),
        ratio: null,
        label: zh ? "语言未标明" : "language unset",
      };
    }),
    {
      slot: zh ? "空" : "none",
      ratio: null,
      label: zh ? "不可用" : "unavailable",
    },
  );
}

function eventRows(activity, zh) {
  const events = activity.ok ? activity.events.slice(0, 3) : [];
  return padRows(
    events.map((event) => {
      const action = event.action ? ` ${event.action}` : "";
      const commit =
        event.kind === "push"
          ? event.commit_count_state === "known"
            ? ` · commits ${event.commit_count}`
            : " · commit count unavailable"
          : "";
      const number = event.number ? ` #${event.number}` : "";
      return {
        title: `${dayStamp(event.at)} · ${event.kind}${action}`,
        detail: `${event.repo}${number}${commit}`,
      };
    }),
    {
      title: zh ? "没有更多公开事件" : "no further public event",
      detail: zh ? "此行留空" : "left blank",
    },
  );
}

function repoRows(activity, zh) {
  const repos = activity.ok ? activity.repos.slice(0, 3) : [];
  return padRows(
    repos.map((repo) => ({
      name: shortRepo(repo.full_name),
      meta:
        repo.stargazers_count === null
          ? zh
            ? "星不可用"
            : "stars unavailable"
          : zh
            ? `星 ${repo.stargazers_count} · ${dayStamp(repo.pushed_at)}`
            : `stars ${repo.stargazers_count} · ${dayStamp(repo.pushed_at)}`,
    })),
    {
      name: zh ? "不可用" : "unavailable",
      meta: zh ? "无仓库行" : "no repo row",
    },
  );
}

function signalCopy(xStatus, zh) {
  const synced = xStatus?.status === "synced" && xStatus.handle;
  if (!synced) {
    return {
      rxTag: zh ? "接收关" : "RX OFF",
      signalNote: zh ? "不是实时 X 接口 · 没有已记录账号" : "not a live X API · no handle recorded",
      signalBit: zh ? "X 尚未同步" : "X not yet synced",
      rows: zh
        ? [
            { title: "尚未同步", detail: "没有已记录的公开账号" },
            { title: "无令牌", detail: "此仓库不发布到 X" },
            { title: "无帖子", detail: "快照里没有帖子" },
          ]
        : [
            { title: "NOT YET SYNCED", detail: "no handle recorded" },
            { title: "NO TOKEN", detail: "this repo does not publish" },
            { title: "NO POSTS", detail: "snapshot has no posts" },
          ],
    };
  }
  const posts = Array.isArray(xStatus.posts) ? xStatus.posts.slice(0, 3) : [];
  const rows = posts.map((post) => ({
    title: `${dayStamp(post.created_at)} · ${xStatus.handle}`,
    detail: post.text || (zh ? "帖子无正文" : "post has no text"),
  }));
  if (rows.length === 0) {
    rows.push({
      title: zh ? `已同步 ${xStatus.handle}` : `SYNCED ${xStatus.handle}`,
      detail: zh ? "快照没有公开帖" : "snapshot lists no posts",
    });
  }
  while (rows.length < 3) {
    rows.push({
      title: zh ? "仅草稿" : "DRAFT ONLY",
      detail: zh ? "不会自动发布" : "nothing here publishes",
    });
  }
  return {
    rxTag: posts.length ? (zh ? "接收开" : "RX ON") : zh ? "接收关" : "RX OFF",
    signalNote: zh ? `公开帖快照 · ${xStatus.handle}` : `public post snapshot · ${xStatus.handle}`,
    signalBit: zh ? `X @${xStatus.handle}` : `X @${xStatus.handle}`,
    rows: rows.slice(0, 3),
  };
}

function syncedSentence(xStatus, zh) {
  if (xStatus?.status === "synced" && xStatus.handle) {
    const count = Array.isArray(xStatus.posts) ? xStatus.posts.length : 0;
    return zh
      ? `信号核读取公开 X 快照 @${xStatus.handle}，帖子 ${count} 条，不编造。`
      : `Signal Core reads the public X snapshot @${xStatus.handle}, ${count} posts, none invented.`;
  }
  return zh ? "信号核尚未同步 X，没有已记录的公开账号，也没有帖子。" : "Signal Core is not yet synced to X and has no recorded handle or posts.";
}

function copyFor(lang, activity, xStatus = emptyXStatus()) {
  const zh = lang === "zh";
  const day = dayStamp(activity.fetched_at);
  const newest = activity.ok ? activity.events[0] : null;
  const newestBit = newest
    ? `${dayStamp(newest.at)} ${newest.kind} ${newest.repo}`
    : zh
      ? "这次抓取没有公开事件"
      : "no public event in this fetch";
  const star = !activity.ok || activity.public_star_sum === null
    ? zh
      ? "公开仓库星标合计：不可用"
      : "public repo stars: unavailable"
    : zh
      ? `公开仓库星标合计 ${activity.public_star_sum}`
      : `public repo stars ${activity.public_star_sum}`;
  const signal = signalCopy(xStatus, zh);
  const signalSentence = syncedSentence(xStatus, zh);
  return {
    lang: zh ? "zh-CN" : "en",
    wordmark: "LUKEBEST",
    operator: "lukebest",
    badge: activity.ok ? (zh ? `公开 GH · ${day.slice(5)}` : `PUBLIC GH · ${day.slice(5)}`) : zh ? "数据不可用" : "DATA UNAVAILABLE",
    title: activity.ok
      ? zh
        ? "lukebest 状态卡，公开 GitHub 数据"
        : "lukebest status card, public GitHub data"
      : zh
        ? "lukebest 状态卡，数据不可用"
        : "lukebest status card, data unavailable",
    description: activity.ok
      ? zh
        ? `代码核来自 GitHub 公开 API 快照 ${activity.fetched_at}。格子是公开事件，不是贡献图。${signalSentence}`
        : `Code Core is the public GitHub API snapshot ${activity.fetched_at}. Cells are public events, not a contribution graph. ${signalSentence}`
      : zh
        ? `没有可用的 GitHub 快照。代码核不为缺失字段填写样本数字。${signalSentence}`
        : `No GitHub snapshot is available. Code Core does not fill missing fields with sample numbers. ${signalSentence}`,
    statusLabel: zh ? "// 状态卡" : "// STATUS CARD",
    operatorLabel: zh ? "操作员" : "OP",
    codeTitle: zh ? "代码核" : "CODE CORE",
    signalTitle: zh ? "信号核" : "SIGNAL CORE",
    rxTag: signal.rxTag,
    ttyLabel: zh ? "终端" : "TTY",
    tty: activity.ok
      ? `${newestBit} · ${signal.signalBit}`
      : zh
        ? `快照不可用 · ${signal.signalBit}`
        : `snapshot unavailable · ${signal.signalBit}`,
    sourceLine: activity.ok
      ? zh
        ? `来源 GitHub API · ${day}`
        : `source GitHub API · ${day}`
      : zh
        ? "GitHub API 不可用"
        : "GitHub API unavailable",
    heatCaption: activity.ok
      ? zh
        ? "不是贡献图 · 公开事件/日，空格表示当天没有抓到事件"
        : "not a contribution graph · events/day, dark means none"
      : zh
        ? `无快照 · ${activity.reason}`
        : `no snapshot · ${activity.reason}`,
    starLine: star,
    langsNote: zh ? "仓库主语言 · 字节占比，未知则不画条" : "byte share · blank if unknown",
    langs: languageRows(activity, zh),
    events: eventRows(activity, zh),
    reposNote: zh ? "最近推送的公开仓库" : "recently pushed public repos",
    repos: repoRows(activity, zh),
    signalNote: signal.signalNote,
    signalRows: signal.rows,
    heat: buildHeatmap(activity.ok ? activity.events : [], activity.fetched_at),
  };
}

export function hudView(activity, lang, xStatus) {
  return copyFor(
    lang === "zh" ? "zh" : "en",
    activity ?? unavailableActivity("", "no activity"),
    xStatus ?? emptyXStatus(),
  );
}

function hazardTape() {
  const parts = [`<rect x="16" y="14" width="928" height="8" fill="#140e08"/>`];
  for (let x = -8; x < 980; x += 16) {
    parts.push(`<polygon points="${x},14 ${x + 8},14 ${x + 15},22 ${x + 7},22" fill="#ff6a1a"/>`);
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

function renderHeat(cells) {
  const originX = 34;
  const originY = 122;
  const step = 11;
  return cells
    .map((cell, index) => {
      const col = Math.floor(index / 7);
      const row = index % 7;
      const paint = heatPaint(cell.count);
      return `<rect data-date="${esc(cell.date)}" data-count="${cell.count}" x="${originX + col * step}" y="${originY + row * step}" width="8" height="8" fill="${paint.fill}" opacity="${paint.opacity}"><title>${esc(cell.date)} · ${cell.count}</title></rect>`;
    })
    .join("");
}

function renderLangs(rows) {
  return rows
    .map((row, index) => {
      const y = 136 + index * 24;
      const track = 64;
      const fill = row.ratio == null ? 0 : Math.max(0, Math.min(track, Math.round(track * row.ratio)));
      return `<text x="252" y="${y}" fill="#a3b08a" font-size="10">${esc(fit(row.slot, 10, 136))}</text>
<rect x="394" y="${y - 8}" width="${track}" height="6" fill="#1c2618"/>
<rect x="394" y="${y - 8}" width="${fill}" height="6" fill="#dff25a" opacity="0.9"/>
<text x="466" y="${y}" fill="#ff6a1a" font-size="10">${esc(fit(row.label, 10, 108))}</text>`;
    })
    .join("");
}

function renderEvents(rows) {
  return rows
    .map((row, index) => {
      const y = 232 + index * 14;
      const line = fit(`${row.title} · ${row.detail}`, 11, 540);
      return `<text x="34" y="${y}" fill="${index === 0 ? "#f3ffb0" : "#c5d2a4"}" font-size="11">${esc(line)}</text>`;
    })
    .join("");
}

function renderRepos(rows) {
  return rows
    .map((row, index) => {
      const x = 34 + index * 184;
      return `<rect x="${x}" y="284" width="176" height="34" fill="#10160f" stroke="#dff25a" stroke-opacity="0.4"/>
<text x="${x + 8}" y="296" fill="#e7f0c8" font-size="11" font-weight="600">${esc(fit(row.name, 11, 160))}</text>
<text x="${x + 8}" y="312" fill="#a3b08a" font-size="10">${esc(fit(row.meta, 10, 160))}</text>`;
    })
    .join("");
}

function renderSignals(rows) {
  return rows
    .map((row, index) => {
      const y = 132 + index * 42;
      return `<rect x="620" y="${y}" width="196" height="36" fill="#10160f" stroke="#dff25a" stroke-opacity="0.35"/>
<text x="630" y="${y + 15}" fill="#f3ffb0" font-size="11" font-weight="600">${esc(fit(row.title, 11, 176))}</text>
<text x="630" y="${y + 29}" fill="#a3b08a" font-size="10">${esc(fit(row.detail, 10, 176))}</text>`;
    })
    .join("");
}

function radar() {
  return `<g id="radar" transform="translate(868,196)" fill="none" stroke="#dff25a">
    <circle r="48" stroke-opacity="0.28"/>
    <circle r="32" stroke-opacity="0.22"/>
    <circle r="16" stroke-opacity="0.4"/>
    <path d="M-48 0 H48 M0 -48 V48" stroke-opacity="0.18"/>
    <g class="motion">
      <path d="M0 0 L0 -48 A48 48 0 0 1 34 -34 Z" fill="#dff25a" stroke="none" opacity="0.2">
        <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="5.5s" repeatCount="indefinite"/>
      </path>
    </g>
    <circle r="2.5" fill="#ff6a1a" stroke="none"/>
  </g>`;
}

export function renderHudSvg(data) {
  const fontSize = 12;
  const tty = fit(data.tty, fontSize, 820);
  const ttyWidth = measureText(tty, fontSize);
  const ttyX = 78;
  const clipWidth = Math.max(ttyWidth + 14, 16);
  const caretTravel = `${ttyX};${ttyX + ttyWidth};${ttyX + ttyWidth};${ttyX}`;
  const badgeWidth = measureText(data.badge, 11) + 22;
  const badgeX = 936 - badgeWidth;
  const opText = `${data.operatorLabel} ${data.operator}`;
  const opWidth = measureText(opText, 12);
  const opX = Math.max(360, badgeX - 14 - opWidth);
  const rxX = 812 - measureText(data.rxTag, 11);
  const starWidth = measureText(data.starLine, 10);
  const starX = 574 - starWidth;
  const heatMax = Math.max(80, starX - 34 - 12);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="380" viewBox="0 0 960 380" role="img" xml:lang="${esc(data.lang)}" aria-labelledby="hud-title hud-desc" overflow="hidden">
  <title id="hud-title">${esc(data.title)}</title>
  <desc id="hud-desc">${esc(data.description)}</desc>
  ${styleBlock()}
  <defs>
    <clipPath id="tape"><rect x="16" y="14" width="928" height="8"/></clipPath>
    <clipPath id="tw-clip">
      <rect x="${ttyX}" y="328" width="0" height="28">
        <animate attributeName="width" values="0;${clipWidth};${clipWidth};0" keyTimes="0;0.62;0.86;1" dur="8s" repeatCount="indefinite"/>
      </rect>
    </clipPath>
    <filter id="glow" x="-40%" y="-80%" width="180%" height="260%">
      <feGaussianBlur stdDeviation="2.4" result="blur"/>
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
  <rect x="18" y="70" width="574" height="248" fill="#0c110b"/>
  <rect x="18" y="70" width="574" height="248" fill="url(#grid)"/>
  <rect x="604" y="70" width="338" height="248" fill="#0c110b"/>
  <rect x="604" y="70" width="338" height="248" fill="url(#grid)"/>
  ${hazardTape()}
  <path class="frame" d="M28 12 H932 L948 28 V352 L932 368 H28 L12 352 V28 Z" fill="none" stroke="#dff25a" stroke-width="1.5" filter="url(#glow)"/>
  <g font-family="${MONO_FAMILY}">
    <text class="wordmark" x="28" y="48" fill="#dff25a" stroke="none" font-family="${DISPLAY_FAMILY}" font-size="22" font-weight="700" letter-spacing="1.6" filter="url(#glow)">${esc(data.wordmark)}</text>
    <text x="236" y="48" fill="#a3b08a" font-size="12">${esc(data.statusLabel)}</text>
    <text x="${opX}" y="48" fill="#e7f0c8" font-size="12">${esc(opText)}</text>
    <rect x="${badgeX}" y="32" width="${badgeWidth}" height="22" fill="#241208" stroke="#ff6a1a"/>
    <text x="${badgeX + 10}" y="47" fill="#ff6a1a" font-size="11" font-weight="600">${esc(data.badge)}</text>
    <line x1="24" y1="60" x2="936" y2="60" stroke="#dff25a" stroke-opacity="0.35"/>

    <g id="code-core">
      <text x="34" y="92" fill="#dff25a" font-family="${DISPLAY_FAMILY}" font-size="16" font-weight="700" letter-spacing="${tracking(data.codeTitle)}">${esc(data.codeTitle)}</text>
      <text id="source-line" x="34" y="110" fill="#a3b08a" font-size="10">${esc(fit(data.sourceLine, 10, 210))}</text>
      <g id="activity-grid">${renderHeat(data.heat)}</g>
      <text x="252" y="118" fill="#a3b08a" font-size="10">${esc(fit(data.langsNote, 10, 318))}</text>
      ${renderLangs(data.langs)}
      <text x="34" y="214" fill="#ff6a1a" font-size="10">${esc(fit(data.heatCaption, 10, heatMax))}</text>
      <text id="star-sum" x="${starX}" y="214" fill="#e7f0c8" font-size="10">${esc(data.starLine)}</text>
      ${renderEvents(data.events)}
      <text x="34" y="276" fill="#a3b08a" font-size="10">${esc(data.reposNote)}</text>
      ${renderRepos(data.repos)}
    </g>

    <g id="signal-core">
      <text x="620" y="92" fill="#dff25a" font-family="${DISPLAY_FAMILY}" font-size="16" font-weight="700" letter-spacing="${tracking(data.signalTitle)}">${esc(data.signalTitle)}</text>
      <text x="${rxX}" y="92" fill="#ff6a1a" font-size="11">${esc(data.rxTag)}</text>
      <text x="620" y="112" fill="#a3b08a" font-size="10">${esc(fit(data.signalNote, 10, 300))}</text>
      ${renderSignals(data.signalRows)}
      ${radar()}
    </g>

    <line x1="24" y1="326" x2="936" y2="326" stroke="#dff25a" stroke-opacity="0.35"/>
    <text x="28" y="350" fill="#ff6a1a" font-size="12" font-weight="600">${esc(data.ttyLabel)}</text>
    <text class="motion" x="${ttyX}" y="350" fill="#f3ffb0" font-size="${fontSize}" clip-path="url(#tw-clip)">${esc(tty)}</text>
    <rect class="motion blink" x="${ttyX}" y="338" width="8" height="14" fill="#dff25a">
      <animate attributeName="x" values="${caretTravel}" keyTimes="0;0.62;0.86;1" dur="8s" repeatCount="indefinite"/>
    </rect>
    <g class="reduced-only">
      <text x="${ttyX}" y="350" fill="#f3ffb0" font-size="${fontSize}">${esc(tty)}</text>
      <rect x="${ttyX + ttyWidth + 4}" y="338" width="8" height="14" fill="#dff25a"/>
    </g>
  </g>
  <g class="scanlines" opacity="0.16">${scanlines(380)}</g>
  <g class="motion" opacity="0.2">
    <g>
      <animateTransform attributeName="transform" type="translate" from="0 0" to="0 4" dur="0.9s" repeatCount="indefinite"/>
      ${scanlines(380)}
    </g>
  </g>
  <rect class="motion" x="0" y="-46" width="960" height="46" fill="url(#sweep)">
    <animate attributeName="y" from="-46" to="380" dur="7.5s" repeatCount="indefinite"/>
  </rect>
</svg>
`;
}

export function renderHudFiles(activity, xStatus) {
  const signal = xStatus ?? emptyXStatus();
  return {
    "public/hud.svg": renderHudSvg(hudView(activity, "zh", signal)),
    "public/hud.en.svg": renderHudSvg(hudView(activity, "en", signal)),
  };
}

function loadActivity() {
  const file = path.join(root, "public", "neural-status.json");
  if (!existsSync(file)) return unavailableActivity(new Date().toISOString(), "no local snapshot");
  return JSON.parse(readFileSync(file, "utf8"));
}

function loadXStatus() {
  const file = path.join(root, "public", "x-status.json");
  if (!existsSync(file)) return emptyXStatus();
  return normalizeXStatus(JSON.parse(readFileSync(file, "utf8")));
}

function isMain() {
  const self = fileURLToPath(import.meta.url);
  const invoked = process.argv[1] ? path.resolve(process.argv[1]) : "";
  return invoked === self;
}

if (isMain()) {
  const activity = loadActivity();
  const xStatus = loadXStatus();
  for (const [name, svg] of Object.entries(renderHudFiles(activity, xStatus))) {
    const out = path.join(root, name);
    writeFileSync(out, svg);
    process.stdout.write(`wrote ${out} (${svg.length} bytes)\n`);
  }
}
