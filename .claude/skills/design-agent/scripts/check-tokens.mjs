#!/usr/bin/env node
// 화면에 직접 쓴 색·글자 크기·여백·모서리를 디자인 토큰과 견줘 「토큰에 없는 값」을 찾는다
// 쓰는 법: node check-tokens.mjs --tokens tokens.css page.html
//          node check-tokens.mjs --tokens color.json --tokens size.json src/Card.vue src/card.scss   (토큰 파일마다 --tokens)
//          --rem 10   (1rem이 16px이 아닐 때)
// 토큰 파일: CSS 변수(.css .scss .html .vue .svelte)나 JSON({"$value"}, {"value"}, 단순 중첩). 검사할 파일: .html .css .scss .vue .svelte
// 크기 토큰은 이름으로 종류를 가린다(font-size·text, space·gap·padding, radius). 가리지 못한 것은 견주지 않고 끝에 이름을 적는다
// 끝 코드: 토큰에 없는 값이 있으면 1, 없으면 0, 재지 못한 것이 있으면 2
// 한계: 자바스크립트·:style로 넣는 값, Tailwind 클래스, SVG 속성(fill="…"), SCSS $변수 정의, <link>로 부른 CSS(같이 넣는다)는 못 본다
import { readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { loadJsdom } from './load-jsdom.mjs';
import { readRules, splitSource } from './css-support.mjs';

const { JSDOM } = await loadJsdom();

const stop = msg => { console.error(msg); process.exit(2); };
const args = process.argv.slice(2);
const tokenFiles = args.filter((a, i) => args[i - 1] === '--tokens');
const files = args.filter((a, i) => !a.startsWith('--') && !['--tokens', '--rem'].includes(args[i - 1]));
const REM = args.includes('--rem') ? Number(args[args.indexOf('--rem') + 1]) : 16;
const read = f => { try { return readFileSync(f, 'utf8'); } catch { return stop(`파일을 읽지 못해 재지 않았다: ${f}`); } };
if (!tokenFiles.length) stop('견줄 토큰이 없어 재지 않음. 예: node check-tokens.mjs --tokens tokens.css page.html');
if (!files.length) stop('검사할 파일을 넣어 주세요. 예: node check-tokens.mjs --tokens tokens.css page.html');
if (!(REM > 0)) stop('--rem에는 1rem이 몇 px인지 숫자로 넣는다. 예: --rem 10');
for (const f of files) if (!/\.(html?|css|scss|vue|svelte)$/i.test(f)) stop(`읽지 않는 종류: ${f}${/\.json$/i.test(f) ? ' (토큰 파일이면 앞에 --tokens를 붙인다)' : ''}`);

// ---- 값 읽기 ----
const ctx = {};
vm.runInNewContext(`${readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'visual-audit.js'), 'utf8')}\nthis.visualColor = visualColor;`, ctx);
// 색 이름(tomato)과 hwb()처럼 visualColor가 모르는 것은 jsdom에 맡긴다
const { window } = new JSDOM(''), probe = window.document.body;
const NOT_COLOR = /^(currentcolor|inherit|initial|unset|revert|revert-layer|transparent|canvas|canvastext|linktext|visitedtext|activetext|buttonface|buttontext|buttonborder|field|fieldtext|highlight|highlighttext|selecteditem|selecteditemtext|mark|marktext|graytext|accentcolor|accentcolortext)$/i;
function color(word) {
  if (NOT_COLOR.test(word)) return null;
  const c = ctx.visualColor(word, {}, { __jsdom: true });
  // hex·rgb끼리는 똑같아야 같은 색이고, oklch·hsl에서 바꾼 색은 반올림 때문에 1 차이까지 같은 색으로 본다
  if (c || !/^[a-z]+($|\()/i.test(word)) return c && { ...c, exact: /^(#|rgb)/i.test(word) };
  probe.style.color = ''; probe.style.color = word;
  return probe.style.color ? ctx.visualColor(window.getComputedStyle(probe).color, {}, { __jsdom: true }) : null;
}
function px(word, bare = false) {
  const calc = word.match(/^calc(\(.*\))$/is);
  const s = (calc ? calc[1] : word).replace(/([\d.]+)rem\b/gi, (_, n) => `${n * REM}px`);
  if (!calc) { const m = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+))(px)?$/i); return m && (m[2] || bare || +m[1] === 0) ? +m[1] : null; }
  const sum = s.replace(/px\b/gi, '');
  if (sum === s || !/^[\d\s.+\-*/()]+$/.test(sum)) return null;
  try { const n = vm.runInNewContext(sum); return Number.isFinite(n) ? Math.round(n * 100) / 100 : null; } catch { return null; }
}
// 값을 낱말로 나눈다. 그라데이션처럼 색을 담는 함수는 안까지 들어가고, 변수가 든 함수(calc(var(--x) * 2))는 토큰에서 온 값이라 뺀다
const INSIDE = /^((repeating-)?(linear|radial|conic)-gradient|color-mix|drop-shadow|light-dark)$/i;
function words(value) {
  const out = []; let d = 0, q = '', cur = '';
  const push = () => {
    const w = cur.trim(), fn = w.match(/^([\w-]+)\((.*)\)$/s); cur = '';
    if (!w) return;
    if (fn && INSIDE.test(fn[1])) out.push(...words(fn[2]));
    else if (!/["'$@{]|var\(|\(\s*from\s/.test(w)) out.push(w);
  };
  for (const c of `${value} `) {
    if (q) { cur += c; if (c === q) q = ''; continue; }
    if (c === '"' || c === "'") q = c; else if (c === '(') d++; else if (c === ')') d--;
    if (!d && /[\s,/]/.test(c)) push(); else cur += c;
  }
  return out;
}

// ---- 토큰 모으기. 같은 이름의 여러 값(다크 모드)은 모두 허용값이다 ----
const defs = new Map(); // 이름 → 값 글자들
let defined = 0;
const define = (name, value, bare) => { defined++; defs.set(name, [...(defs.get(name) || []), { value: String(value).trim(), bare }]); };
const styleRules = (file, text) => splitSource(file, text).flatMap(p => (p.css !== undefined ? readRules(p.css, p.sass)
  : [...p.html.matchAll(/<([\w-]+)[^<>]*?\sstyle=("([^"{]*)"|'([^'{]*)')/g)].flatMap(m => readRules(`<${m[1]} style>{${m[3] ?? m[4]}}`))));
function walkJson(node, path) {
  if (node === null || typeof node === 'boolean') return;
  if (typeof node !== 'object') return define(path.join('.'), node, true);
  if (!Array.isArray(node)) {
    if ('$value' in node) return walkJson(node.$value, path);
    if ('value' in node && !('unit' in node)) return walkJson(node.value, path);
    if (typeof node.value === 'number') return define(path.join('.'), `${node.value}${node.unit}`, true);
    if (node.colorSpace) {
      const [a, b, c] = node.components || [], v = node.hex || (node.colorSpace === 'srgb' ? `color(srgb ${a} ${b} ${c})` : node.colorSpace === 'hsl' ? `hsl(${a} ${b}% ${c}%)` : `${node.colorSpace}(${a} ${b} ${c})`);
      return define(path.join('.'), node.alpha === undefined || node.alpha === 1 ? v : node.hex ? `${v.slice(0, 7)}${Math.round(node.alpha * 255).toString(16).padStart(2, '0')}` : v.replace(/\)$/, ` / ${node.alpha})`), true);
    }
  }
  for (const [k, v] of Object.entries(node)) if (!k.startsWith('$')) walkJson(v, [...path, k]);
}
const emptyFiles = [];
for (const f of tokenFiles) {
  const before = defined, text = read(f);
  if (/\.json$/i.test(f)) { let j; try { j = JSON.parse(text); } catch (e) { stop(`토큰 파일을 읽지 못해 재지 않았다: ${f} (${e.message.split('\n')[0]})`); } walkJson(j, []); }
  else if (/\.(css|scss|html?|vue|svelte)$/i.test(f)) for (const r of styleRules(f, text)) for (const d of r.decls) if (d.prop.startsWith('--')) define(d.prop, d.value, false);
  if (defined === before) emptyFiles.push(f);
}
// 다른 토큰을 가리키는 값({color.blue}, var(--blue))을 푼다. 못 풀면 빈 목록
function resolve(value, depth = 0) {
  const m = value.match(/\{([^{}]+)\}|var\(\s*(--[^\s,()]+)\s*(?:,([^()]*(?:\([^()]*\))?[^()]*))?\)/);
  if (!m) return [value];
  if (depth > 8) return [];
  const ref = m[2] || m[1].replace(/\.value$/, '');
  const hit = defs.get(ref) || (m[1] && [...defs].find(([n]) => n.endsWith(`.${ref}`))?.[1]) || (m[3] ? [{ value: m[3] }] : []);
  return [...new Set(hit.flatMap(h => resolve(value.replace(m[0], () => h.value), depth + 1)))].slice(0, 20);
}
const KINDS = { color: '색', font: '글자 크기', space: '여백', radius: '모서리' };
function kindOf(name) {
  const n = name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).join('-'), has = re => new RegExp(`(^|-)(${re})(-|$)`).test(n);
  if (has('line-height|leading|letter|tracking|weight|family|shadow|width|height|duration|breakpoint|screen')) return null;
  if (has('radius|radii|rounded|corners?|round|r')) return 'radius';
  if (has('space|spaces|spacing|gap|gutter|pad|padding|margin|inset|sp')) return 'space';
  if (has('font|text|fs|type|typography|heading|h[1-6]')) return 'font';
  return /^([a-z]+-)?size-\d+$/.test(n) ? 'space' : null;
}
const tokens = { color: [], font: [], space: [], radius: [] }, unknownSize = new Set(), unread = new Set();
for (const [name, list] of defs) for (const { value, bare } of list) {
  const values = resolve(value);
  if (!values.length) unread.add(name);
  for (const raw of values) {
    // shadcn은 색을 「222 47% 11%」처럼 hsl() 없이 적는다
    const v = /^[\d.]+(deg)?\s+[\d.]+%\s+[\d.]+%$/.test(raw) ? `hsl(${raw})` : raw, kind = kindOf(name);
    const ws = /^color-mix\(/i.test(v) ? [] : words(v), cs = ws.map(color).filter(Boolean);
    for (const c of cs) if (c.a) tokens.color.push({ name, c });
    if (cs.length) continue;
    const ns = ws.map(w => px(w, bare)).filter(n => n !== null);
    if (kind && !ns.length && /^(clamp|min|max|calc)\(/i.test(v)) unread.add(name);
    if (kind) for (const n of ns) tokens[kind].push({ name, n });
    else if (ns.some(n => n) && !/^[\d.\s]+$/.test(v)) unknownSize.add(name);
  }
}

// ---- 화면 값 견주기 ----
const lab = ({ r, g, b }) => {
  const [R, G, B] = [r, g, b].map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const sameRgb = (a, b) => ['r', 'g', 'b'].every(k => Math.abs(a[k] - b[k]) <= (a.exact && b.exact ? 0 : 1));
const CLOSE = 0.025; // OKLab 거리. #2563eb와 #2a5fe0가 0.019. 0.03이면 흐린 파랑 바탕을 회색 바탕의 오타로 본다
const gapOf = (kind, v, t) => {
  if (kind !== 'color') return Math.abs(v - t.n);
  if (sameRgb(v, t.c) && Math.abs(v.a - t.c.a) <= 0.01) return 0;
  const A = lab(v), B = lab(t.c);
  return Math.max(1e-6, Math.hypot(...A.map((x, i) => x - B[i])) + Math.abs(v.a - t.c.a) / 2);
};
const showColor = c => `#${[c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('')}${c.a < 0.995 ? ` ${Math.round(c.a * 100)}%` : ''}`;
const PROP = [
  ['color', /^(color|background|background-image|fill|stroke|filter|backdrop-filter|border(-(top|right|bottom|left|block|inline)(-(start|end))?)?|outline|column-rule|text-decoration|(-webkit-)?box-shadow|text-shadow|scrollbar-color|.+-color)$/],
  ['font', /^font(-size)?$/],
  ['space', /^((padding|margin)(-(top|right|bottom|left|block|inline)(-(start|end))?)?|(grid-)?((row|column)-)?gap)$/],
  ['radius', /^border-(.+-)?radius$/],
];
const spots = new Map(), linked = [];
let seen = 0, skipped = 0;
const add = (kind, v, text, where) => {
  const key = `${kind}|${kind === 'color' ? showColor(v) : v}`, s = spots.get(key) || spots.set(key, { kind, v, texts: new Set(), where: [] }).get(key);
  s.texts.add(text.toLowerCase()); s.where.push(where);
};
for (const f of files) {
  const text = read(f);
  for (const r of styleRules(f, text)) for (const d of r.decls) {
    const own = d.prop.startsWith('--');
    if (own && defs.has(d.prop)) continue; // 토큰 정의와 다크 모드에서 다시 정한 것
    const kinds = own ? ['color', kindOf(d.prop)] : PROP.filter(([, re]) => re.test(d.prop)).map(([k]) => k);
    if (kinds.length && !own) seen++;
    const where = `${basename(f)} ${r.head.replace(/\s+/g, ' ').slice(0, 40)} { ${d.prop} }`;
    const ws = words(d.prop === 'font' ? d.value.split('/')[0] : d.value);
    for (const kind of kinds) {
      if (!kind) continue;
      const found = new Map();
      for (const w of ws) {
        if (kind === 'color') { const c = color(w); if (c?.a) found.set(showColor(c), [c, w]); else if (!c && /^(color|rgba?|hsla?|hwb|(ok)?lab|(ok)?lch)\(/i.test(w)) skipped++; continue; }
        if (/^(min|max|clamp)\(|^[+-]?[\d.]+(r?em|ch|[dsl]?v(w|h|min|max))$/i.test(w) && px(w) === null) { skipped++; continue; }
        const n = px(w), v = n === null ? 0 : Math.abs(n); // 음수 여백은 부호를 떼고 견준다
        if (!v || (kind === 'space' && v === 1) || (kind === 'radius' && v >= 99)) continue;
        if (d.prop === 'font' && found.size) continue;
        found.set(v, [v, w]);
      }
      for (const [v, w] of found.values()) add(kind, v, w, where);
    }
  }
  for (const [tag] of /\.(html?)$/i.test(f) ? text.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<link\b[^>]*\bstylesheet\b[^>]*>/gi) : []) {
    const href = (tag.match(/href=["']?([^"'\s>]+)/i) || [])[1]?.split(/[?#]/)[0];
    if (href && !/^(https?:)?\/\//.test(href) && ![...files, ...tokenFiles].some(x => basename(x) === basename(href))) linked.push(href);
  }
}

const near = [], off = [], same = [], unmeasured = {};
for (const s of spots.values()) {
  const list = tokens[s.kind];
  if (!list.length) { unmeasured[s.kind] = (unmeasured[s.kind] || 0) + s.where.length; continue; }
  // Tailwind의 --spacing은 한 칸 크기라 그 배수도 토큰 값이다
  const step = s.kind === 'space' && list.find(t => t.name === '--spacing' && t.n && s.v % t.n === 0);
  const gaps = list.map(t => [t, gapOf(s.kind, s.v, t)]), min = step ? 0 : Math.min(...gaps.map(g => g[1]));
  const best = step ? [step] : gaps.filter(g => g[1] === min).map(g => g[0]);
  const names = [...new Set(best.map(t => `${t.name} ${t.c ? showColor(t.c) : `${t.n}px`}`))];
  s.token = names.slice(0, 2).join(', ') + (names.length > 2 ? ` 외 ${names.length - 2}개` : '');
  if (min && s.kind === 'color' && sameRgb(s.v, best[0].c)) s.token += '(투명도만 다름)';
  else if (s.kind === 'color' && min > 0.12) s.token += '(많이 다름)';
  (min === 0 ? same : s.kind === 'color' && min <= CLOSE ? near : off).push(s);
}
const total = list => list.reduce((n, s) => n + s.where.length, 0);
const print = (list, label) => {
  list.sort((a, b) => b.where.length - a.where.length);
  for (const s of list.slice(0, 12)) {
    const at = [...new Set(s.where)], texts = [...s.texts];
    console.log(`- ${texts.slice(0, 2).join(', ')} · ${s.where.length}곳 · ${at.slice(0, 3).join(', ')}${at.length > 3 ? ' 등' : ''} · ${label} ${s.token}`);
  }
  if (list.length > 12) console.log(`- 그 밖에 ${list.length - 12}가지`);
};
console.log(`토큰 대조: ${files.join(', ')}\n읽은 토큰(${tokenFiles.join(', ')}): ${Object.entries(KINDS).map(([k, n]) => `${n} ${new Set(tokens[k].map(t => t.name)).size}개`).join(' · ')}`);
if (emptyFiles.length) console.log(`토큰을 찾지 못한 파일: ${emptyFiles.join(', ')}`);
if (near.length) { console.log(`\n[고치기 권함] 토큰과 비슷하지만 다른 색 ${near.length}가지 ${total(near)}곳. 잘못 옮겨 적었을 수 있다. 토큰으로 바꾼다`); print(near, '가장 가까운 토큰'); }
for (const [k, n] of Object.entries(KINDS)) {
  const list = off.filter(s => s.kind === k);
  if (list.length) { console.log(`\n[고치기 권함] 토큰에 없는 ${n} ${list.length}가지 ${total(list)}곳`); print(list, '가장 가까운 토큰'); }
}
if (same.length) { console.log(`\n[확인] 토큰과 값이 같은데 직접 쓴 값 ${same.length}가지 ${total(same)}곳. 토큰이 바뀌면 따라가지 못한다. 변수로 바꾼다`); print(same, '같은 토큰'); }

const none = Object.keys(KINDS).filter(k => !tokens[k].length);
console.log('');
if (none.length) console.log(`견줄 토큰이 없어 재지 않음: ${none.map(k => `${KINDS[k]}(직접 쓴 값 ${unmeasured[k] || 0}곳)`).join(', ')}`);
if (linked.length) console.log(`읽지 않은 CSS: ${[...new Set(linked)].join(', ')}. 검사할 파일에 같이 넣는다`);
if (unread.size) console.log(`값을 풀지 못한 토큰 ${unread.size}개: ${[...unread].slice(0, 5).join(', ')}`);
if (unknownSize.size) console.log(`이름으로 종류를 가리지 못해 견주지 않은 크기 토큰 ${unknownSize.size}개: ${[...unknownSize].slice(0, 5).join(', ')}`);
if (skipped) console.log(`한 값으로 읽을 수 없어 견주지 않은 값 ${skipped}곳(em, vw, clamp(), display-p3 등)`);
if (!seen) console.log('색·글자 크기·여백·모서리를 정한 CSS를 찾지 못해 재지 않음');
const bad = near.length + off.length, blind = !seen || linked.length || Object.keys(unmeasured).length || none.length === 4;
console.log(bad ? `토큰에 없는 값 ${bad}가지 ${total(near) + total(off)}곳` : blind ? '다 재지 못했다(통과가 아니다)' : '토큰에 없는 값 없음(읽은 CSS만 봤다)');
process.exit(bad ? 1 : blind ? 2 : 0);
