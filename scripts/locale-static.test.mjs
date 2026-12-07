import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const email = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

test("index.html defaults to English and does not read the browser language", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<title>lukebest \/\/ digital twin<\/title>/);
  assert.match(html, /The neural link calls a Cloudflare Worker/);
  assert.match(html, /does not invent a reply/);
  assert.match(html, /lukebest\.locale/);
  assert.match(html, /saved !== "zh"/);
  assert.match(html, /document\.title = "lukebest \/\/ 数字孪生"/);
  assert.match(html, /不会编造回复/);
  assert.doesNotMatch(html, /数字弉生/);
  assert.doesNotMatch(html, /navigator\.language/);
  assert.doesNotMatch(html, /navigator\.languages/);
});

test("404 defaults to English and follows a saved Chinese locale", () => {
  const html = readFileSync(new URL("../public/404.html", import.meta.url), "utf8");
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<title>404 \/\/ not on this host<\/title>/);
  assert.match(html, /<h1 data-lang="en">404 \/\/ NOT ON THIS HOST<\/h1>/);
  assert.match(html, /<h1 data-lang="zh" hidden>404 \/\/ 此主机无此路径<\/h1>/);
  assert.match(html, /<p data-lang="en">This path is not part of the digital-twin terminal/);
  assert.match(html, /<p data-lang="zh" hidden>此路径不在 lukebest 的 digital twin 终端上/);
  assert.match(html, /<a data-lang="en" href="\/">return to the terminal<\/a>/);
  assert.match(html, /<a data-lang="zh" href="\/" hidden>返回终端<\/a>/);
  assert.match(html, /lukebest\.locale/);
  assert.match(html, /saved !== "zh"/);
  assert.match(html, /document\.title = "404 \/\/ 此主机无此路径"/);
  const nodes = html.indexOf('data-lang="zh"');
  const apply = html.indexOf('querySelectorAll("[data-lang]")');
  assert.ok(nodes !== -1 && apply > nodes, "saved-locale script must run after the language nodes exist");
  assert.doesNotMatch(html, /navigator\.language/);
  assert.doesNotMatch(html, /navigator\.languages/);
});

test("locale provider remembers a choice and does not sniff the browser", () => {
  const text = readFileSync(new URL("../src/i18n/LocaleProvider.tsx", import.meta.url), "utf8");
  assert.match(text, /lukebest\.locale/);
  assert.match(text, /return "en"/);
  assert.doesNotMatch(text, /navigator/);
});

test("locale copy does not invent a biography", () => {
  const text = readFileSync(new URL("../src/i18n/copy.ts", import.meta.url), "utf8");
  assert.match(text, /lukebest/);
  assert.match(text, /数字孪生/);
  assert.match(text, /数字分身/);
  assert.match(text, /尚未同步/);
  assert.match(text, /数字孪生/);
  assert.doesNotMatch(text, email);
  assert.doesNotMatch(text, /Shenzhen|深圳/);
  assert.doesNotMatch(text, /刘|Liu /);
  assert.doesNotMatch(text, /xai-|XAI_API|api\.x\.ai|sk-/i);
  assert.doesNotMatch(text, /记忆库|Memory bank|公开活动草稿|public activity draft/);
  assert.doesNotMatch(text, /SCHEMA\.md|tech_stack\.md|recent_memory\.md|public_x_memory\.md/);
});

test("homepage data does not list brain files", () => {
  const text = readFileSync(new URL("../src/data/content.ts", import.meta.url), "utf8");
  assert.doesNotMatch(text, /memoryFiles|SCHEMA\.md|\/brain\//);
});

test("the chat uplink calls the Worker and does not carry an xAI key", () => {
  const text = readFileSync(new URL("../src/phase2/uplink.ts", import.meta.url), "utf8");
  assert.match(text, /https:\/\/neural-link\.lukebest\.workers\.dev\/chat/);
  assert.doesNotMatch(text, /xai-|XAI_API|api\.x\.ai|sk-/i);
  assert.match(text, /does not invent a reply/);
});
