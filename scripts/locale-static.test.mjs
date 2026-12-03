import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const email = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

test("index.html defaults to Chinese and does not read the browser language", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /<html lang="zh-CN">/);
  assert.match(html, /<title>lukebest \/\/ 数字孪生<\/title>/);
  assert.match(html, /神经链路未上线/);
  assert.match(html, /lukebest\.locale/);
  assert.match(html, /saved !== "en"/);
  assert.doesNotMatch(html, /navigator\.language/);
  assert.doesNotMatch(html, /navigator\.languages/);
});

test("404 defaults to Chinese and can follow the saved locale", () => {
  const html = readFileSync(new URL("../public/404.html", import.meta.url), "utf8");
  assert.match(html, /<html lang="zh-CN">/);
  assert.match(html, /此路径不在 lukebest 的 digital twin 终端上/);
  assert.match(html, /lukebest\.locale/);
  assert.match(html, /return to the terminal/);
  assert.doesNotMatch(html, /navigator\.language/);
  assert.doesNotMatch(html, /navigator\.languages/);
});

test("locale provider remembers a choice and does not sniff the browser", () => {
  const text = readFileSync(new URL("../src/i18n/LocaleProvider.tsx", import.meta.url), "utf8");
  assert.match(text, /lukebest\.locale/);
  assert.doesNotMatch(text, /navigator/);
});

test("locale copy does not invent a biography", () => {
  const text = readFileSync(new URL("../src/i18n/copy.ts", import.meta.url), "utf8");
  assert.match(text, /lukebest/);
  assert.match(text, /数字孪生/);
  assert.match(text, /数字分身/);
  assert.match(text, /未连接 X/);
  assert.doesNotMatch(text, email);
  assert.doesNotMatch(text, /Shenzhen|深圳/);
  assert.doesNotMatch(text, /刘|Liu /);
  assert.doesNotMatch(text, /xai-|XAI_API|api\.x\.ai|sk-/i);
});

test("the chat uplink stub has no endpoint and no key", () => {
  const text = readFileSync(new URL("../src/phase2/uplink.ts", import.meta.url), "utf8");
  assert.match(text, /CHAT_ENDPOINT: null = null/);
  assert.doesNotMatch(text, /xai-|XAI_API|api\.x\.ai|sk-/i);
  assert.doesNotMatch(text, /fetch\(/);
});
