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
  assert.ok(text.includes('대신 써 드리지 않습니다'));
});

test('외부 스크립트·추적 0', () => {
  assert.doesNotMatch(html, /<script/);
});
