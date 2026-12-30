#!/usr/bin/env node
// 만든 화면의 색·글자·여백을 재고 기준과 견줘 말해 준다. 「어디가 어떻다, 이렇게 고친다」까지
// 쓰는 법: node check-visual.mjs page.html            (같은 폴더의 <link> CSS도 읽는다)
//          node check-visual.mjs page.html --json     (숫자만)
//          node check-visual.mjs page.html --run-scripts  (화면을 자바스크립트로 그리면. 페이지 스크립트를 실행하니 내가 만든 파일에만 쓴다)
//          --rules design-rules.json  (그 서비스에서 정한 것. 정한 주제는 빼고, 안 정한 취향 항목은 끝에 「정한 건지 확인」으로 모은다)
//          --house                    (규칙 파일은 없지만 사내 시스템·브랜드 규칙이 있는 서비스. 취향 항목을 모두 끝으로)
//          --sel platform=tablet,skill=first,device=shared,content=text  (조건. 본문·누를 곳·입력칸 기준이 조건에 따라 바뀐다. 없으면 흔한 기준)
// 브라우저에서 띄운 앱은 visual-audit.js 내용을 그 페이지에서 실행하고 visualAudit(document, window) 결과를 --from-json 파일로 넣는다
// 한계: 그라데이션·사진 위 글자 대비는 못 잰다. 레이아웃 계산이 없어 겹침·잘림은 스크린샷으로 본다
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { loadJsdom } from './load-jsdom.mjs';
import { condFor } from './params.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = n => args.includes(n);
const val = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const file = args.find((a, i) => !a.startsWith('--') && !['--from-json', '--rules', '--sel', '--wait'].includes(args[i - 1]));
const cond = val('--sel') ? condFor(Object.fromEntries(val('--sel').split(',').filter(Boolean).map(kv => kv.split('=')))) : null;
const rules = val('--rules') ? JSON.parse(readFileSync(val('--rules'), 'utf8')) : flag('--house') ? {} : null;
if (rules && flag('--house')) rules.house = true;

// 재는 함수와 판단 함수는 visual-audit.js 하나에 있다(브라우저와 같은 코드)
const AUDIT = readFileSync(join(HERE, 'visual-audit.js'), 'utf8');
let r, judged;
if (val('--from-json')) {
  r = JSON.parse(readFileSync(val('--from-json'), 'utf8'));
  const ctx = {};
  vm.runInNewContext(`${AUDIT}\nthis.visualJudge = visualJudge;`, ctx);
  judged = JSON.parse(JSON.stringify(ctx.visualJudge(r, cond)));
} else {
  if (!file) { console.error('검사할 HTML 파일을 넣어 주세요. 예: node check-visual.mjs page.html'); process.exit(1); }
  let html = readFileSync(file, 'utf8');
  const { JSDOM } = await loadJsdom();
  // 같은 폴더의 <link rel=stylesheet>를 <style>로 끼워 넣는다(외부 주소는 건너뛴다)
  html = html.replace(/<link[^>]+rel=["']?stylesheet["']?[^>]*>/gi, tag => {
    const href = (tag.match(/href=["']([^"']+)["']/) || [])[1];
    if (!href || /^(https?:)?\/\//.test(href)) return tag;
    // 「/_astro/a.css」처럼 사이트 맨 위 기준 경로는 하위 페이지(dist/plan/index.html)에서 위 폴더로 올라가며 찾는다
    const tries = [];
    for (let d = dirname(file), i = 0; i < (href.startsWith('/') ? 5 : 1); i++, d = dirname(d)) tries.push(resolve(d, href.replace(/^\//, '')));
    const p = tries.find(existsSync);
    return p ? `<style>${readFileSync(p, 'utf8')}</style>` : tag;
  });
  // jsdom은 @layer·@supports 안의 규칙을 읽기만 하고 걸지 않는다. Tailwind 4·shadcn은 거의 모든 규칙이 @layer 안이라 재는 것이 비었다.
  // 겉을 벗겨 보통 규칙으로 둔다(층 순서는 무시한다. 브라우저에서 재는 쪽이 정확하다). @layer a, b; 같은 순서 선언은 지운다. @media는 그대로 둔다(2026-11-10)
  const unwrap = css => {
    let out = '', i = 0;
    const re = /@(layer|supports)\b[^{;]*([{;])/g; let m;
    while ((m = re.exec(css))) {
      out += css.slice(i, m.index);
      if (m[2] === ';') { i = re.lastIndex; continue; }
      let d = 1, j = re.lastIndex;
      for (; j < css.length && d; j++) { if (css[j] === '{') d++; else if (css[j] === '}') d--; }
      out += unwrap(css.slice(re.lastIndex, j - 1)); i = j; re.lastIndex = j;
    }
    return out + css.slice(i);
  };
  html = html.replace(/<style([^>]*)>([\s\S]*?)<\/style>/gi, (_, a, css) => `<style${a}>${unwrap(css)}</style>`);
  // jsdom은 CSS 변수(var())를 풀지 못한다. 선언을 모아 값으로 바꿔 넣는다(기본값 지원).
  // 이 페이지에 실제로 걸리는 선언만 모은다: @media 안(다크 모드, 좁은 폭, 인쇄)은 jsdom이 규칙을 걸지 않으니 변수도 빼고,
  // 맨 위 요소(:root, html, body)에 맞는 규칙의 값이 이긴다. 예전에는 「가장 나중 선언」이라 다크 모드 값이 이겨서
  // 다크 모드가 있는 페이지를 어두운 색으로 쟀다(2026-11-10 리뷰 페이지에서 찾음). 다른 요소에만 거는 변수는 맨 위에 없는 이름만 쓴다
  const vars = {}, scoped = {};
  { const pre = new JSDOM(html).window.document;
    for (const sh of pre.styleSheets) { let rules = []; try { rules = [...sh.cssRules]; } catch (e) {}
      for (const r of rules) { if (r.type !== 1 || !r.style) continue;
        let top = false; try { top = [pre.documentElement, pre.body].some(e => e && e.matches(r.selectorText)); } catch (e) {}
        for (let i = 0; i < r.style.length; i++) { const k = r.style[i]; if (k.startsWith('--')) (top ? vars : scoped)[k] = r.style.getPropertyValue(k).trim(); } } }
    for (const [k, v] of Object.entries(scoped)) if (!(k in vars)) vars[k] = v; }
  const sub = (s, depth = 0) => (depth > 8 ? s : s.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\))?[^()]*))?\)/g, (_, n, fb) => sub(vars[n] ?? (fb || '').trim(), depth + 1)));
  // 바탕색 변수의 값이 스타일시트에 없으면(스크립트가 style="--c:…"로 넣는 책 표지 등) 흰 바탕으로 치지 않고 못 잰 것으로 둔다(2026-12-30, 짙은 표지 위 흰 글자를 1:1로 잘못 잡았다)
  const unknownBg = css => css.replace(/(?<![\w-])background(?:-color)?\s*:[^;{}"]*?var\(\s*(--[\w-]+)\s*\)[^;{}"]*/g, (m, n) => (n in vars ? m : 'background:url(#unknown)'));
  html = html.replace(/<style([^>]*)>([\s\S]*?)<\/style>/gi, (_, a, css) => `<style${a}>${sub(unknownBg(css))}</style>`).replace(/style="([^"]*)"/g, (_, s) => `style="${sub(s)}"`);
  // --run-scripts에서도 페이지가 밖으로 요청을 보내지 못하게 막는다(XHR·fetch·WebSocket)
  const dom = new JSDOM(html, { runScripts: flag('--run-scripts') ? 'dangerously' : 'outside-only', pretendToBeVisual: true, beforeParse(w) { if (flag('--run-scripts')) { w.XMLHttpRequest = undefined; w.fetch = undefined; w.WebSocket = undefined; w.EventSource = undefined; w.scrollTo = w.Element.prototype.scrollTo = w.Element.prototype.scrollIntoView = () => {}; } } });
  dom.window.__jsdom = true;
  // 스크립트가 그린 화면은 그릴 시간을 조금 준다(타이머로 스켈레톤을 걷는 화면 등)
  if (flag('--run-scripts')) await new Promise(res => setTimeout(res, Number(val('--wait') || 2500)));
  dom.window.eval(AUDIT);
  r = JSON.parse(dom.window.eval('JSON.stringify(visualAudit(document, window))'));
  judged = JSON.parse(dom.window.eval(`JSON.stringify(visualJudge(${JSON.stringify(r)}, ${JSON.stringify(cond)}))`));
}
if (flag('--json')) { console.log(JSON.stringify(r, null, 2)); process.exit(0); }
if (!r.textCount) {
  console.log('글자를 하나도 찾지 못했다. 화면을 자바스크립트로 그리는 페이지라면 --run-scripts를 붙이거나(내가 만든 파일만), 브라우저에서 visual-audit.js로 잰다');
  process.exit(2);
}

const ctx = {};
vm.runInNewContext(`${AUDIT}\nthis.visualHouse = visualHouse; this.houseName = houseName; this.failSummary = failSummary; this.cleanNote = cleanNote; this.FAILS = FAILS;`, ctx);
const house = ctx.visualHouse(judged, rules);
const LABEL = { 꼭: '꼭 고칠 것', 권장: '고치기 권함', 확인: '확인', 좋음: '좋음', 정보: '재 본 값' };
console.log(`색·글자·여백 진단${file ? `: ${file}` : ''}${rules ? ` · 서비스 규칙 있음${val('--rules') ? `(${val('--rules')})` : ''}` : ''}`);
if (ctx.failSummary(house.main)) console.log(`${ctx.failSummary(house.main)} (이름 뜻과 고치는 순서: references/failures.md)`);
else if (ctx.cleanNote(house.main, house.ask)) console.log(ctx.cleanNote(house.main, house.ask));
for (const sec of ['색', '글자', '여백·모양']) {
  console.log(`\n[${sec}]`);
  for (const f of house.main.filter(x => x.sec === sec)) console.log(`- ${LABEL[f.level]}${f.fail ? ` · ${ctx.FAILS[f.fail]}` : ''}: ${f.text}`);
}
if (house.ask.length) {
  console.log('\n[정한 건지 확인] 서비스에서 일부러 정한 거면 그대로 두고, 아니면 고친다. 답은 design-rules.json에 적는다');
  for (const f of house.ask) console.log(`- ${ctx.houseName(f.topic)}${f.fail ? ` · ${ctx.FAILS[f.fail]}` : ''}: ${f.text}`);
}
if (house.skipped.length) console.log(`\n정해 둬서 뺀 것: ${house.skipped.join(', ')}. 색·글자 크기·여백·모서리가 토큰과 맞는지는 check-tokens.mjs로 따로 잰다`);
process.exit(house.main.some(f => f.level === '꼭') ? 1 : 0);
