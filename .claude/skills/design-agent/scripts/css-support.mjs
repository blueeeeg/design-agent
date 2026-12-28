#!/usr/bin/env node
// 서비스가 지원하는 가장 낮은 브라우저에서 안 되는 CSS·HTML 기능을 찾는다
// 쓰는 법: node css-support.mjs --rules design-rules.json 파일…      (.css .scss .less .vue .svelte .html)
//          node css-support.mjs --browsers chrome=92,safari=15.4 dist/assets/index.css
// 빌드가 옛 브라우저용으로 바꿔 주면(Autoprefixer, Lightning CSS, Sass) 소스가 아니라 빌드한 CSS를 넣는다
// check-screen.mjs(--rules)와 recommend.mjs(--design-md --rules)가 같은 표를 쓴다
// 한계: 여기 적은 기능만 본다. 자바스크립트 API, 클래스 이름으로만 쓰는 Tailwind 소스, 다른 규칙에 따로 둔 대안은 못 본다
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// 처음 지원한 버전. MDN browser-compat-data 8.1.14(2026-12-17)에서 확인. 일부만 되던 버전은 빼고, 데스크톱과 휴대폰이 다르면 늦은 쪽이다
// null은 아직 안 되는 브라우저. soft: 안 되어도 꾸밈만 빠지고 쓸 수 있다
const f = (name, chrome, safari, firefox, samsung, instead, test, soft = false) => ({ name, min: { chrome, safari, firefox, samsung }, instead, test, soft });
// 따옴표 안 글자(content 등)는 값이 아니다
const val = re => r => r.decls.filter(d => re.test(d.value.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '')));
const prop = re => r => r.decls.filter(d => re.test(d.prop));
const selector = re => r => (!r.at && re.test(r.head) ? [r] : []);
const at = name => r => (r.at === name ? [r] : []);
export const FEATURES = [
  f(':has()', 105, 15.4, 121, 20, '부모에 클래스를 붙인다', selector(/:has\(/)),
  f(':is()', 88, 14, 79, 15, '선택자를 풀어 쓴다', selector(/:is\(/)),
  f(':where()', 88, 14, 79, 15, '선택자를 풀어 쓴다', selector(/:where\(/)),
  f(':focus-visible', 86, 15.4, 85, 14, ':focus로 표시를 두고, 되는 브라우저에서만 :focus:not(:focus-visible)로 걷는다', selector(/:focus-visible/)),
  f('CSS 중첩', 120, 17.2, 117, 25, '선택자를 풀어 쓰거나 빌드에서 푼다', r => (!r.sass && r.inStyle ? [r] : [])),
  f('@layer', 99, 15.4, 97, 18, '층 없이 순서로 정한다. 안 되는 브라우저는 안의 규칙을 통째로 버린다', at('layer')),
  f('@container', 105, 16, 110, 20, '@media로 나눈다', at('container')),
  f('@scope', 118, 26.4, 146, 25, '클래스 이름으로 범위를 나눈다', at('scope')),
  f('@media 부등호', 104, 16.4, 102, 20, 'min-width·max-width로 쓴다', r => (r.at === 'media' && /[<>]/.test(r.head) ? [r] : [])),
  f('color-mix()', 111, 16.2, 113, 22, '섞은 색을 미리 계산해 토큰으로 둔다', val(/color-mix\(/i)),
  f('oklch()·oklab()', 111, 15.4, 113, 22, 'hex 값을 앞줄에 둔다', val(/okl(ch|ab)\(/i)),
  f('light-dark()', 123, 17.5, 120, 27, 'prefers-color-scheme로 변수를 바꾼다', val(/light-dark\(/i)),
  f('색 바꿔 쓰기(from)', 122, 18, 128, 26, '바꾼 색을 미리 계산해 토큰으로 둔다', val(/(rgb|hsl|hwb|oklch|oklab|lch|lab|color)a?\(\s*from\s/i)),
  f('dvh·svh·lvh', 108, 15.4, 101, 21, 'vh 값을 앞줄에 둔다', val(/\d[dsl]v(h|w|min|max|b|i)\b/i)),
  f('clamp()·min()·max()', 79, 13.4, 79, 12, '고정값을 앞줄에 두거나 @media로 나눈다', val(/(^|[^\w-])(clamp|min|max)\(/i)),
  f('subgrid', 117, 16, 79, 24, '칸 높이를 고정하거나 안쪽 그리드를 따로 둔다', val(/\bsubgrid\b/i)),
  f('aspect-ratio', 88, 15, 89, 15, 'padding-top 비율로 자리를 잡는다', prop(/^aspect-ratio$/)),
  f('inset', 87, 14.5, 66, 14, 'top·right·bottom·left로 쓴다', r => (r.decls.some(d => /^(top|left|right|bottom)$/.test(d.prop)) ? [] : prop(/^inset$/)(r))),
  f('flex 안의 gap', 84, 14.5, 63, 14, '이웃 항목에 margin을 준다', r => (r.decls.some(d => d.prop === 'display' && /\bflex\b/.test(d.value)) ? prop(/^((row|column)-)?gap$/)(r) : [])),
  f('translate·scale·rotate 속성', 104, 14.5, 79, 20, 'transform으로 쓴다', prop(/^(translate|scale|rotate)$/)),
  f('overflow: clip', 90, 16, 81, 15, 'overflow: hidden을 앞줄에 둔다', r => r.decls.filter(d => /^overflow(-[xy])?$/.test(d.prop) && /\bclip\b/.test(d.value))),
  f('<dialog>', 37, 15.4, 98, 3, 'role="dialog"로 만들고 초점 가두기와 Esc를 직접 넣는다', { html: /<dialog[\s>]/i }),
  f('popover 속성', 114, 17, 125, 23, '여닫기를 스크립트로 만든다', { html: /<[a-z][^<>]*\spopover(\s|=|>)/i }),
  f('inert 속성', 102, 15.5, 112, 19, 'aria-hidden과 tabindex로 막는다', { html: /<[a-z][^<>]*\sinert(\s|=|>)/i }),
  f('text-wrap: balance', 114, 17.5, 121, 23, '두지 않아도 된다', r => r.decls.filter(d => /^text-wrap(-style)?$/.test(d.prop) && /\bbalance\b/.test(d.value)), true),
  f('accent-color', 93, 26.2, 92, 17, '기본 색으로 보인다. 색이 꼭 필요하면 칸을 직접 그린다', prop(/^accent-color$/), true),
  f('field-sizing', 123, 26.2, 152, 27, '칸 크기를 정해 둔다', prop(/^field-sizing$/), true),
  f('scrollbar-gutter', 94, 18.2, 97, 17, '두지 않아도 된다', prop(/^scrollbar-gutter$/), true),
  f('content-visibility', 85, 18, 125, 14, '두지 않아도 된다', prop(/^content-visibility$/), true),
  f('backdrop-filter', 76, 18, 103, 12, '흐림 없이도 글이 읽히게 바탕을 불투명하게 둔다', prop(/^backdrop-filter$/), true),
  f('@starting-style', 117, 17.5, 129, 24, '나타나는 움직임이 빠진다', at('starting-style'), true),
  f('animation-timeline', 115, 26, 159, 23, '스크롤 움직임 없이도 내용이 보이게 둔다', prop(/^animation-timeline$/), true),
];
export const BROWSERS = { chrome: 'Chrome·안드로이드 웹뷰', safari: 'Safari·iOS', firefox: 'Firefox', samsung: '삼성 인터넷' };
const ALIAS = { webview: 'chrome', android: 'chrome', ios: 'safari' };

// "15.4"와 "15.10"을 소수로 견주면 틀리므로 자리마다 견준다
const lower = (a, b) => { const A = String(a).split('.').map(Number), B = String(b).split('.').map(Number); for (let i = 0; i < Math.max(A.length, B.length); i++) { const d = (A[i] || 0) - (B[i] || 0); if (d) return d < 0; } return false; };

// 모르는 브라우저나 읽을 수 없는 버전은 조용히 넘기지 않는다. 넘기면 「걸린 것 없음」이 통과로 읽힌다
export function readBrowsers(raw) {
  const browsers = {}, bad = [];
  for (const [k, v] of Object.entries(raw || {})) {
    const key = ALIAS[k.toLowerCase()] || k.toLowerCase();
    if (!BROWSERS[key]) bad.push(`모르는 브라우저 ${k}(쓸 수 있는 것: ${[...Object.keys(BROWSERS), ...Object.keys(ALIAS)].join(', ')})`);
    else if (!/^\d+(\.\d+)*$/.test(String(v))) bad.push(`${k} 버전을 읽을 수 없음: ${v}`);
    else if (!browsers[key] || lower(v, browsers[key])) browsers[key] = v;
  }
  return { browsers, bad };
}
export const browsersText = b => Object.entries(b).map(([k, v]) => `${BROWSERS[k]} ${v}`).join(', ');
export const unsupported = browsers => FEATURES.map(x => ({ ...x, on: Object.keys(browsers).filter(b => x.min[b] === null || lower(browsers[b], x.min[b])) })).filter(x => x.on.length);

const splitTop = (s, sep) => { const out = []; let d = 0, q = '', cur = ''; for (const c of s) { if (q) { if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '(') d++; else if (c === ')') d--; if (c === sep && !d && !q) { out.push(cur); cur = ''; } else cur += c; } return [...out, cur]; };
// 규칙마다 { head, at, decls, inStyle }. @supports 안은 쓰는 쪽이 이미 갈라 둔 것이라 보지 않는다
export function readRules(css, sass = false) {
  let s = css.replace(/\/\*[\s\S]*?\*\//g, '');
  if (sass) s = s.replace(/(^|[^:])\/\/[^\n]*/g, '$1');
  const out = [];
  const walk = (body, parentIsStyle, own) => {
    let cur = '', q = '', paren = 0;
    for (let i = 0; i < body.length; i++) {
      const c = body[i];
      if (q) { cur += c; if (c === '\\') cur += body[++i] ?? ''; else if (c === q) q = ''; continue; }
      if (c === '"' || c === "'") { q = c; cur += c; continue; }
      if (c === '(') paren++; else if (c === ')') paren--;
      if (c === ';' && paren <= 0) { statement(cur, own, parentIsStyle); cur = ''; continue; }
      if (c !== '{' || body[i - 1] === '#') { cur += c; continue; }
      let d = 1, j = i + 1, qq = '';
      for (; j < body.length && d; j++) { const e = body[j]; if (qq) { if (e === '\\') j++; else if (e === qq) qq = ''; } else if (e === '"' || e === "'") qq = e; else if (e === '{') d++; else if (e === '}') d--; }
      const head = cur.trim(), name = (head.match(/^@([\w-]+)/) || [])[1] || '';
      const inner = body.slice(i + 1, j - 1);
      cur = ''; i = j - 1;
      if (name === 'supports') continue;
      const rule = { head, at: name, decls: [], inStyle: parentIsStyle, sass };
      out.push(rule);
      const isKeyframes = /keyframes$/.test(name);
      walk(inner, isKeyframes ? false : name ? parentIsStyle : true, rule);
    }
    statement(cur, own, parentIsStyle);
  };
  const statement = (text, own) => {
    const t = text.trim(); if (!t) return;
    if (t[0] === '@') { const name = t.match(/^@([\w-]+)/)?.[1] || ''; if (name === 'layer') out.push({ head: t, at: name, decls: [], inStyle: false, sass }); return; }
    const [p, ...v] = splitTop(t, ':');
    if (own && v.length) own.decls.push({ prop: p.trim().toLowerCase(), value: v.join(':').trim() });
  };
  walk(s, false, null);
  return out;
}

// 앞줄에 되는 값을 둔 선언은 옛 브라우저가 그 값을 쓰므로 뺀다. CSS 변수(--x)는 뒤 값이 늘 이겨서 이 방법이 통하지 않는다
const hasFallback = (rule, decl, tests) => !decl.prop.startsWith('--') && rule.decls.slice(0, rule.decls.indexOf(decl)).some(d => d.prop === decl.prop && !tests.some(t => t({ ...rule, decls: [d] }).length));
export function findUnsupported({ css = '', html = '', sass = false }, browsers) {
  const bad = unsupported(browsers), rules = readRules(css, sass);
  // 값에 거는 검사만 대안을 찾는 데 쓴다. aspect-ratio처럼 속성 자체가 안 되면 앞줄에 같은 속성을 둬도 소용없다
  const tests = bad.filter(x => typeof x.test === 'function').map(x => x.test);
  return bad.map(x => {
    const spots = x.test.html ? (html.match(new RegExp(x.test.html.source, 'gi')) || []).map(m => m.trim().slice(0, 40))
      : rules.flatMap(r => x.test(r).filter(h => h === r || !hasFallback(r, h, tests)).map(h => (h === r ? r.head : `${r.head} { ${h.prop}: ${h.value} }`).replace(/\s+/g, ' ').slice(0, 70)));
    return { ...x, spots };
  }).filter(x => x.spots.length);
}
export const supportLine = (x, browsers) => `${x.name} ${x.spots.length}곳 — ${x.on.map(b => `${BROWSERS[b]} ${x.min[b]}부터 되는데 이 서비스는 ${browsers[b]}부터`).join(', ')}. ${x.instead}. 예: ${x.spots[0]}`;

export function splitSource(file, text) {
  if (/\.(css|scss|less)$/i.test(file)) return [{ css: text, sass: !/\.css$/i.test(file) }];
  const parts = [...text.matchAll(/<style([^>]*)>([\s\S]*?)<\/style>/gi)].map(m => ({ css: m[2], sass: /lang=["'](scss|sass|less)/i.test(m[1]) }));
  return [...parts, { html: text.replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, '').replace(/<!--[\s\S]*?-->/g, '') }];
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) { // ~/.claude가 링크여도 돌게
  const args = process.argv.slice(2);
  const arg = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
  const files = args.filter((a, i) => !a.startsWith('--') && !['--rules', '--browsers'].includes(args[i - 1]));
  const raw = arg('--browsers') ? Object.fromEntries(arg('--browsers').split(',').map(x => x.split('='))) : arg('--rules') ? JSON.parse(readFileSync(arg('--rules'), 'utf8')).constraints?.browsers : null;
  const { browsers, bad } = readBrowsers(raw);
  if (bad.length) { console.error(bad.join('\n')); process.exit(2); }
  if (!Object.keys(browsers).length) { console.error('지원하는 가장 낮은 브라우저를 모른다. design-rules.json의 constraints.browsers에 적거나 --browsers chrome=92를 넣는다'); process.exit(2); }
  if (!files.length) { console.error('검사할 파일을 넣어 주세요. 예: node css-support.mjs --browsers chrome=92 dist/assets/index.css'); process.exit(2); }
  console.log(`지원 브라우저: ${browsersText(browsers)}`);
  let hard = 0;
  for (const file of files) {
    if (!/\.(css|scss|less|vue|svelte|html?)$/i.test(file)) { console.error(`읽지 않는 종류: ${file}`); process.exit(2); }
    const found = splitSource(file, readFileSync(file, 'utf8')).flatMap(p => findUnsupported(p, browsers));
    console.log(`\n${file}${found.length ? '' : ': 걸린 것 없음(표에 있는 기능만 봤다)'}`);
    for (const x of found.sort((a, b) => a.soft - b.soft)) { if (!x.soft) hard++; console.log(`- [${x.soft ? '확인' : '꼭 고칠 것'}] ${supportLine(x, browsers)}`); }
  }
  process.exit(hard ? 1 : 0);
}
