const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const text = html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');

const AWARDS = [
  'KISTI 개방형 XR 협업 플랫폼 서비스 아이디어 경진대회',
  '세종리더십 실천사례 공모전',
  '지식재산처 탄소중립제품 아이디어 국민공모',
  '대학(원)생 품질경영 아이디어 경진대회',
  '2026 창업 경진대회 안동',
];

test('실적 5건이 원문 확인 목록과 같다', () => {
  const items = [...html.matchAll(/<li class="award[^"]*"[^>]*>[\s\S]*?<strong>([^<]+)<\/strong>/g)].map(m => m[1].trim());
  assert.deepStrictEqual(items, AWARDS);
});

test('연락처는 크몽 프로필 하나뿐', () => {
  const links = new Set([...html.matchAll(/href="(https?:[^"]+)"/g)].map(m => m[1]));
  assert.deepStrictEqual([...links], ['https://kmong.com/@Ryugi62']);
  assert.doesNotMatch(text, /[\w.+-]+@[\w-]+\.[\w.]+/);
  assert.doesNotMatch(text, /0\d{1,2}[-. ]?\d{3,4}[-. ]?\d{4}/);
});

test('과장 표현 0', () => {
  for (const w of ['100%', '보장', '무조건', '1위', '최고의']) assert.ok(!text.includes(w), w);
});

test('필수 절 4개와 대필 금지 원칙', () => {
  for (const h of ['만드는 문서', '일하는 방식', '실적', '문의']) assert.match(html, new RegExp(`<h2[^>]*>${h}</h2>`));
  assert.ok(text.includes('구조 검토와 피드백'));
});

test('외부 스크립트·추적 0', () => {
  assert.doesNotMatch(html, /<script/);
});

test('주 행동은 하단 고정 CTA 하나, 첫 화면에 실적 숫자와 그래픽 1개', () => {
  assert.strictEqual([...html.matchAll(/class="cta[^"]*"/g)].length, 1);
  assert.match(html, /\.bottom-cta\s*\{[^}]*position:\s*fixed/);
  assert.match(html, /\.cta:hover/);
  assert.match(html, /\.cta:active/);
  assert.match(html, /:focus-visible/);
  assert.match(html, /<img[^>]+src="assets\/memo\.png"[^>]*alt=""/);
  assert.match(text, /수상·선정\s+5건/);
});

test('2차 검수 반영 — CTA 문구는 도착지와 맞고, 상단바 불투명, 보조 글자 대비, 눌릴 듯한 칩 0', () => {
  assert.match(html, /<a class="cta"[^>]*>크몽에서 문의하기<\/a>/);
  assert.match(html, /\.topbar\s*\{[^}]*background:#fff;/);
  assert.doesNotMatch(html, /\.note\s*\{[^}]*var\(--weak\)/);
  assert.doesNotMatch(html, /\.stat\s*\{[^}]*background/);
});

test('회색 상자 카드 대신 목록 행, 실적 결과는 배지', () => {
  assert.doesNotMatch(html, /class="[^"]*\bcard\b/);
  assert.strictEqual([...html.matchAll(/class="badge[^"]*"/g)].length, 5);
});
