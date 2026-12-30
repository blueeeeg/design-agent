#!/usr/bin/env node
// 만든 화면(HTML 파일)에서 흔한 실수를 찾는다. 사람이 볼 것을 줄이는 1차 검사이고, 다 잡지는 못한다
// 쓰는 법: node check-screen.mjs page.html --sel platform=mobile,skill=first,device=shared,content=photo --action once
//          --rules design-rules.json  (그 서비스에서 정한 것. 정한 주제는 빼고, 안 정한 취향 항목은 끝에 「정한 건지 확인」으로)
//          --house                    (규칙 파일은 없지만 사내 시스템·브랜드 규칙이 있는 서비스)
//          --run-scripts              (화면을 자바스크립트로 그리면. 스크립트를 돌린 뒤의 화면을 본다. 페이지 스크립트를 실행하니 내가 만든 파일에만. 밖으로 보내는 요청은 막는다)
//          --wait 2500                (--run-scripts에서 그릴 시간, ms)
// 한계: <style> 안 CSS만 읽는다(<link> 파일은 안 읽는다). 레이아웃 계산이 없어 크기는 CSS에 적힌 값으로만 본다
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { loadJsdom } from './load-jsdom.mjs';
import { paramsFor } from './params.mjs';
import { readBrowsers, findUnsupported, supportLine } from './css-support.mjs';

const args = process.argv.slice(2);
const file = args.find((a, i) => !a.startsWith('--') && !['--sel', '--action', '--rules', '--wait'].includes(args[i - 1]));
const arg = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
if (!file) { console.error('검사할 HTML 파일을 넣어 주세요. 예: node check-screen.mjs page.html --sel platform=mobile,skill=first'); process.exit(1); }
const sel = Object.fromEntries((arg('--sel') || '').split(',').filter(Boolean).map(kv => kv.split('=')));
const action = arg('--action') || 'none';
const rules = arg('--rules') ? JSON.parse(readFileSync(arg('--rules'), 'utf8')) : args.includes('--house') ? {} : null;
if (rules && args.includes('--house')) rules.house = true;

const raw = readFileSync(file, 'utf8');
const { JSDOM, VirtualConsole } = await loadJsdom();
// 스크립트로 그리는 화면은 정적 HTML이 뼈대뿐이라 검사할 것이 거의 없다(2026-11-06 효과 비교에서 스킬이 만든 화면 둘이 정적 글자 8~9자)
const runScripts = args.includes('--run-scripts');
let html = raw;
const scriptErrors = [];
if (runScripts) {
  // 페이지가 밖으로 요청을 보내지 못하게 막는다(XHR·fetch·WebSocket). <script src>와 외부 파일은 jsdom 기본값대로 받지 않는다
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) scriptErrors.push(e.message.split('\n')[0].slice(0, 120)); });
  const d = new JSDOM(raw, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) { w.XMLHttpRequest = undefined; w.fetch = undefined; w.WebSocket = undefined; w.EventSource = undefined; w.scrollTo = w.Element.prototype.scrollTo = w.Element.prototype.scrollIntoView = () => {}; } });
  const wait = Number(arg('--wait') || 2500);
  await new Promise(res => setTimeout(res, Number.isFinite(wait) && wait >= 0 ? wait : 2500));
  html = d.serialize();
  d.window.close();
}
const { document: doc, getComputedStyle } = new JSDOM(html).window;
const css = [...doc.querySelectorAll('style')].map(s => s.textContent).join('\n');
const scripts = [...doc.querySelectorAll('script')].map(s => s.textContent).join('\n');
const text = el => (el.textContent || '').replace(/\s+/g, ' ').trim();
const visible = el => !el.closest('[hidden], [aria-hidden="true"], template');
const where = el => {
  const id = el.id ? `#${el.id}` : '';
  const cls = typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}` : '';
  return `<${el.tagName.toLowerCase()}${id}${cls}>`;
};

// 안에 넣은 스크립트가 화면을 그리는데 --run-scripts 없이 돌렸으면 알린다. 뼈대만 보고 「걸린 것 없음」이라고 하면 통과로 읽힌다
const inlineJs = [...doc.querySelectorAll('script:not([src])')].reduce((n, s) => n + s.textContent.length, 0);
const bodyShown = doc.body.cloneNode(true); bodyShown.querySelectorAll('script, style, template, noscript').forEach(x => x.remove());
// 대략의 기준이다: 정적 글자가 80자를 넘는 껍데기(머리·바닥 글만 정적)는 놓친다
const thin = inlineJs > 1500 && text(bodyShown).replace(/\s/g, '').length < 80;
const drawnByJs = !runScripts && thin;
// 스크립트를 돌렸는데도 그려진 것이 거의 없으면(오류로 멈춤 등) 통과로 읽히지 않게 한다
const notDrawn = runScripts && (thin || scriptErrors.length > 0);
// 확대 막기: 글자가 작아 보이는 사람이 손가락으로 키울 수 없다 — WCAG 2.2 1.4.4. 빈 껍데기 index.html에도 있으니 먼저 본다
const viewport = doc.querySelector('meta[name="viewport"]')?.getAttribute('content') || '';
// maximum-scale이 2보다 작아도 200%까지 못 키운다(1.5 같은 값, 2026-11-11)
const maxScale = Number((viewport.match(/maximum-scale\s*=\s*([\d.]+)/i) || [])[1]);
const badViewport = /user-scalable\s*=\s*(no|0)(\s|,|;|$)/i.test(viewport) || (Number.isFinite(maxScale) && maxScale < 2);
const zoomWhy = `viewport에 「${viewport.trim()}」. 글자가 작아 보이는 사람이 손가락으로 200%까지 키울 수 없다. user-scalable=no를 지우고 maximum-scale은 빼거나 2 이상으로 둔다(WCAG 2.2 1.4.4)`;
// React·Vue 앱의 index.html은 빈 <div id="root">뿐이다. 여기에 「걸린 것 없음」이라고 하면 통과로 읽힌다(2026-11-02 실제 서비스 시험)
if (!text(doc.body) && doc.querySelector('script[src], script[type="module"]')) {
  console.log(`검사: ${file}\n화면이 JS로 그려지는 빈 껍데기라 검사할 것이 없다(통과가 아니다). 띄운 페이지를 브라우저에서 재거나(references/review.md 「재는 법」) 화면을 그리는 소스를 읽는다`);
  if (badViewport) console.log(`- [꼭 고칠 것] 확대 막기: ${zoomWhy}`);
  process.exit(badViewport ? 1 : 2);
}

const found = [];
// 세기: 꼭 = 꼭 고칠 것(규격·사고), 권장 = 고치기를 권함, 확인 = 사람이 한 번 볼 것
// 서비스가 일부러 정했을 수 있는 항목(visual-audit.js HOUSE_TOPICS와 같은 주제 이름)
const TOPIC = { '사진 목록에 스피너': 'pattern.loading', '굵은 글자가 너무 많음': 'weight', '보라·파랑 그라데이션': 'palette', 'Inter 한 가지 서체': 'font', '이모지 제목 표시': 'decor', '과장 문구': 'copy', '「A가 아니라 B」 문장': 'copy', '대시(—) 남발': 'copy', '말투가 섞임': 'copy' };
// 실패 이름(references/failures.md, visual-audit.js FAILS)
const FAIL = { '갈 곳 없는 링크': 'confusing', '깨진 그림': 'missing', '크기 없는 그림': 'hard', '비밀번호 칸 자동 채우기 빠짐': 'hard', '지원 브라우저에서 안 되는 기능': 'mismatch', '지원 브라우저에서 빠지는 꾸밈': 'mismatch', '확대 막기': 'hard', '이름 없는 버튼': 'confusing', '기호만 있는 버튼': 'confusing', '처음 쓰는 사람에게 아이콘만 있는 버튼': 'confusing', '두 번 눌림 방지 없음': 'accident', '오류를 토스트로만 알림': 'accident', '위험 버튼에 첫 초점': 'accident', '지우기 버튼이 가장 눈에 띔': 'accident', '사진 목록에 스피너': 'mismatch', '빈 화면 없음': 'missing', '같은 목록 안 항목 구조가 다름': 'uneven', '경계가 없는 띄운 층': 'confusing', '굵은 글자가 너무 많음': 'flat', '상태를 색만으로 표시': 'confusing', '보라·파랑 그라데이션': 'generic', 'Inter 한 가지 서체': 'generic', '이모지 제목 표시': 'generic', 'hover로만 보이는 것': 'confusing', '과장 문구': 'generic', '「A가 아니라 B」 문장': 'generic', '근거를 밝히지 않은 큰 숫자': 'generic', '대시(—) 남발': 'generic', '누를 곳이 작음': 'hard', '번호가 두 번 붙음': 'confusing', '브라우저 기본 확인창': 'confusing', '대화상자 버튼이 「확인·예」': 'confusing', '「정말 ~하시겠어요?」 제목': 'confusing', '입력이 맞을 때까지 제출 잠금': 'confusing', '저절로 움직이는데 멈춤 없음': 'hard', '끌기로만 하는 동작': 'hard', '키보드로 못 누르는 곳': 'hard', '꺼진 이유가 title에만 있음': 'confusing', '말투가 섞임': 'confusing', 'placeholder만 있는 입력': 'confusing', '미리 체크된 동의': 'deceive', '붙여넣기 막기': 'hard', '한글 조합 중 Enter로 보냄': 'accident', '인증번호 칸 설정 빠짐': 'hard', '소리 나는 자동 재생': 'hard', '처음부터 열린 창': 'interrupt', '링크가 아닌 이동': 'confusing' };
const add = (level, rule, why, els = []) => found.push({ level, rule, why, at: els.slice(0, 3).map(where), fail: FAIL[rule], ...(TOPIC[rule] && { topic: TOPIC[rule] }) });

if (badViewport) add('꼭', '확대 막기', zoomWhy, [doc.querySelector('meta[name="viewport"]')]);


// 1. 이름 없는 버튼: 글자도 aria-label도 없으면 스크린리더가 읽을 게 없다. 처음 쓰는 사람에게는 아이콘만 있는 버튼도 피한다
const buttons = [...doc.querySelectorAll('button, [role="button"], a[href]')].filter(visible);
const nameless = buttons.filter(b => !text(b) && !b.getAttribute('aria-label') && !b.getAttribute('title') && !b.querySelector('img[alt]:not([alt=""])'));
if (nameless.length) add('꼭', '이름 없는 버튼', '글자·aria-label이 없어 무엇을 하는 버튼인지 알 수 없다 (WCAG 2.2 · 4.1.2)', nameless);
const symbolOnly = buttons.filter(b => /^[✕✖×xX+＋\-−–‹›<>«»⋯…☰≡⌄⌃^∨∧↑↓←→⟵⟶·•?!*]$/.test(text(b)) && !b.getAttribute('aria-label') && !b.getAttribute('aria-labelledby') && !b.getAttribute('title'));
if (symbolOnly.length) add('권장', '기호만 있는 버튼', '「✕」「‹」「⋯」는 화면 읽기 프로그램이 기호 이름(곱하기, 작다)으로 읽는다. aria-label에 하는 일을 적는다(예: 「돼지국밥 빼기」) (WCAG 2.2 · 2.4.6)', symbolOnly);
const iconOnly = buttons.filter(b => !text(b) && (b.getAttribute('aria-label') || b.getAttribute('title')));
if (iconOnly.length && sel.skill === 'first') add('권장', '처음 쓰는 사람에게 아이콘만 있는 버튼', '아이콘만으로는 뜻을 모른다. 글자 라벨을 같이 둔다', iconOnly);

// 2. 결제·송금·주문 버튼을 누른 뒤 두 번 눌리지 않게 막았나
// 다른 사이트로 가는 링크(「첫 결제 30% 할인」)는 여기서 결제하지 않는다
const goesOut = b => b.matches('a[href]') && /^(https?:)?\/\//i.test(b.getAttribute('href'));
const money = buttons.filter(b => !goesOut(b) && /결제|송금|이체|주문하기|주문 완료|구매|pay|order|checkout|transfer/i.test(text(b)));
// 누른 뒤 잠그는 코드는 스크립트나 상태 CSS에 있다. HTML에 처음부터 박힌 disabled는 누른 뒤 잠금이 아니라 세지 않는다
const guarded = /\.disabled\s*=|setAttribute\(\s*['"](disabled|aria-busy)|toggleAttribute\(\s*['"]disabled|aria-busy/.test(scripts) || /\[aria-busy|:disabled/.test(css);
if (money.length && !guarded && action !== 'light') add('꼭', '두 번 눌림 방지 없음', '결제·주문·송금 버튼을 누른 뒤 잠그는 코드(disabled, aria-busy)가 보이지 않는다. 두 번 결제될 수 있다', money);

// 3. 오류를 사라지는 토스트로만 알림
const toasts = [...doc.querySelectorAll('[class*="toast" i], [class*="snackbar" i]')];
const errToasts = toasts.filter(t => /실패|오류|에러|error|fail/i.test(text(t)));
// 결제·주문처럼 무거운 작업이나 공용 기기에서 놓치면 사고(사고 위험), 가벼운 입력 오류면 무엇이 틀렸는지 모르는 것(헷갈림)
const heavyErr = sel.device === 'shared' || action === 'once' || action === 'irreversible';
if (errToasts.length) { add(heavyErr ? '꼭' : '권장', '오류를 토스트로만 알림', '금방 사라져 놓친다. 입력 오류는 그 칸 아래에, 결제 실패는 남는 문구나 대화상자로', errToasts); if (!heavyErr) found[found.length - 1].fail = 'confusing'; }

// 4. 사진 목록에 스피너
const imgs = doc.querySelectorAll('img, [class*="thumb" i], [class*="photo" i]').length;
const spinners = [...doc.querySelectorAll('[class*="spinner" i], [class*="loader" i], [class*="loading" i] svg, [role="progressbar"]:not([aria-valuenow])')];
if (spinners.length && (sel.content === 'photo' || imgs >= 6)) add('권장', '사진 목록에 스피너', '다 오면 레이아웃이 한꺼번에 튄다. 사진 자리를 미리 잡는 스켈레톤을 쓴다', spinners);

// 5. 목록이 비었을 때 화면
const lists = [...doc.querySelectorAll('ul, ol, [role="list"], tbody')].filter(l => l.children.length >= 2);
if (lists.length && !/없습니다|없어요|비어 있|비었|아직 .*없|empty/i.test(html)) add('확인', '빈 화면 없음', '목록이 비었을 때 보일 문구·다음 행동이 페이지에 없다. 처음·검색 결과 없음·오류를 나눠 쓴다', lists);

// 6. 같은 목록 안 항목 모양이 제각각
const shape = el => [...el.children].map(c => c.tagName).join('>');
const uneven = lists.filter(l => l.children.length >= 3 && new Set([...l.children].map(shape)).size > 1);
if (uneven.length) add('확인', '같은 목록 안 항목 구조가 다름', '같은 종류는 같은 자리에 같은 정보를 둔다(사진·이름·시간 위치)', uneven);
// <ol>은 브라우저가 번호를 붙인다. 글에도 「1」「1.」을 넣으면 「1. 1 고르기」가 된다(2026-11-06 효과 비교에서 단계 표시줄 두 번)
// CSS로 번호를 끄지 않았는지는 <style> 글로 본다(jsdom은 기본 번호 값을 주지 않는다)
const olOff = sel => new RegExp(`(^|[},\\s])${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*(>\\s*li\\s*)?[^{]*\\{[^}]*list-style(-type)?\\s*:\\s*none`).test(css);
const doubleNum = [...doc.querySelectorAll('ol')].filter(ol => visible(ol)).filter(ol => {
  const items = [...ol.children].filter(li => li.tagName === 'LI');
  if (items.length < 2 || !items.every(li => /^\s*\d+\s*[.)]?(\s|$)/.test(li.textContent))) return false;
  const names = ['ol', ...(ol.id ? [`#${ol.id}`] : []), ...[...ol.classList].map(c => `.${c}`), ...[...ol.classList].map(c => `ol.${c}`)];
  return !names.some(olOff) && !/list-style(-type)?\s*:\s*none/.test(ol.getAttribute('style') || '');
});
if (doubleNum.length) add('권장', '번호가 두 번 붙음', '<ol>이 번호를 붙이는데 글에도 번호가 있어 「1. 1 고르기」처럼 보인다. 글의 번호를 지우거나 CSS로 list-style: none', doubleNum);

// 7. 띄운 층(모달·시트·팝오버)에 테두리도 그림자도 없음
const layers = [...doc.querySelectorAll('dialog, [role="dialog"], [class*="modal" i], [class*="sheet" i], [class*="popover" i], [class*="dropdown" i]')];
const flat = layers.filter(l => { const s = getComputedStyle(l); return (!s.boxShadow || s.boxShadow === 'none') && (!s.borderTopWidth || s.borderTopWidth === '0px' || s.borderTopStyle === 'none'); });
if (flat.length) add('권장', '경계가 없는 띄운 층', '테두리도 그림자도 없어 뒤 화면과 구분이 안 된다', flat);

// 8. 굵은 글자 비율
const textEls = [...doc.body.querySelectorAll('*')].filter(e => visible(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
const bold = textEls.filter(e => { const w = getComputedStyle(e).fontWeight; return /bold/.test(w) || Number(w) >= 600 || /^(B|STRONG|H\d)$/.test(e.tagName); });
if (textEls.length >= 10 && bold.length / textEls.length > 0.4) add('권장', '굵은 글자가 너무 많음', `글자 덩어리 ${textEls.length}개 중 ${bold.length}개가 굵다. 굵기와 크기로 위계가 서지 않는다`);

// 9. 상태를 색만으로
const marks = [...doc.querySelectorAll('[class*="status" i], [class*="badge" i], [class*="dot" i]')].filter(m => visible(m) && !text(m) && !m.getAttribute('aria-label') && !m.querySelector('img, svg, picture') && !m.matches('img, svg, picture'));
if (marks.length) add('꼭', '상태를 색만으로 표시', '색을 못 구분하는 사람은 모른다. 글자나 아이콘을 같이 쓴다 (WCAG 2.2 · 1.4.1)', marks);

// 10. AI가 흔히 넣는 기본값
if (/linear-gradient\([^)]*(#(?:[6-9a-f][0-9a-f])[0-4][0-9a-f]{3}|purple|violet|indigo|#7c3aed|#8b5cf6|#6366f1)/i.test(css)) add('확인', '보라·파랑 그라데이션', '흔히 AI 티로 꼽히지만 사람이 만든 사이트에도 많아 이것만으로 AI 화면이라 할 수 없다(ai-design-check 2026-10-28 측정: AI 페이지 0%, 사람 사이트 24%). 브랜드 색이 정한 게 아니고 다른 기본값과 같이 나오면 뺀다');
const fonts = [...css.matchAll(/font-family\s*:\s*([^;}]+)/gi)].map(m => m[1]);
if (fonts.length && fonts.every(f => /^\s*['"]?Inter['"]?\s*(,\s*(sans-serif|system-ui|-apple-system).*)?$/i.test(f))) add('확인', 'Inter 한 가지 서체', '한글은 Inter에 없어 대체 글꼴로 섞인다. 한글 서체를 정한다');
const emojiHeads = [...doc.querySelectorAll('h1, h2, h3, h4')].filter(h => /^\p{Extended_Pictographic}/u.test(text(h)));
if (emojiHeads.length) add('권장', '이모지 제목 표시', '이모지를 섹션 표시로 쓰지 않는다', emojiHeads);
if (/:hover[^{]*\{[^}]*(display\s*:\s*(block|flex)|visibility\s*:\s*visible|opacity\s*:\s*1)/i.test(css) && sel.platform !== 'desktop') add('확인', 'hover로만 보이는 것', '터치 화면에는 hover가 없다. 꼭 필요한 동작을 hover 뒤에 숨기지 않는다');

// 10-1. AI가 흔히 쓰는 문구: 과장, 「A가 아니라 B」 대비, 근거 없어 보이는 큰 숫자, 대시 남발(2026-11-03 조사)
const shown = doc.body.cloneNode(true);
shown.querySelectorAll('script, style, template, [hidden], [aria-hidden="true"]').forEach(e => e.remove());
const copy = (shown.textContent || '').replace(/\s+/g, ' ');
const hits = re => [...new Set([...copy.matchAll(re)].map(m => m[0].replace(/^[.!?]\s*/, '').trim()))].slice(0, 4).map(s => `「${s}」`).join(', ');
// 「완벽한」「원활한」은 평범한 문장에도 나온다. 한 번 나온 것은 넘기고, 두 번 넘게 나올 때만 알린다
const HYPE = /혁신적인?|획기적인?|압도적인?|차원이 다른|완벽한|놀라운|새로운 경험|게임 ?체인저|원활한|강력한|supercharge\w*|seamless\w*|revolutioni[sz]\w*|world-class|cutting-edge|game-?chang\w*|next-gen\w*|effortless\w*|unlock (?:your|the)\b/gi;
if ((copy.match(HYPE) || []).length >= 2) add('확인', '과장 문구', `${hits(HYPE)}. 무엇이 어떻게 좋은지 구체적인 사실로 바꾼다`);
// 짧게 단정하는 「X가 아니라 Y입니다」만 잡는다. 「드롭다운이 아니라 시트로 열린다」 같은 사실 비교는 넘긴다
const FOIL = /(?:^|[.!?] )[^.!?]{0,12}(?:이|가) 아니라 [^.!?\s]{1,12}(?: [^.!?\s]{1,8})?(?:입니다|이에요|예요)[.!]|\bnot (?:just )?an? [\w-]+\. An? [\w-]+\./gi;
if (hits(FOIL)) add('확인', '「A가 아니라 B」 문장', `${hits(FOIL)}. AI 글투로 많이 꼽힌다. 하고 싶은 말을 바로 쓴다`);
// 100%·200%(확대 비율) 같은 평범한 값은 넘기고 1,000% 넘는 값과 「10배 빠른」만 본다
const BIG = /\d{1,3}(?:,\d{3})+\s?%|\d{4,}\s?%|\d{2,}\s?배 (?:빠|늘|많)|\d{2,}x (?:faster|more)/gi;
if (hits(BIG)) add('확인', '근거를 밝히지 않은 큰 숫자', `${hits(BIG)}. 실제 수치가 아니면 빼고, 실제면 출처나 기준을 옆에 적는다`);
const dashes = (copy.match(/—/g) || []).length;
if (dashes >= 3) add('확인', '대시(—) 남발', `화면 글에 「—」가 ${dashes}번 나온다. 문장을 나누거나 쉼표로`);

// 10-2. 대화상자 문구·제출·저절로 움직이는 것·끌기(jakub.kr 스킬 모음 better-writing·better-accessibility(MIT)에서 생각을 얻었다, 2026-11-10)
// 브라우저 기본 확인창은 버튼 이름을 「확인·취소」에서 바꿀 수 없고 서비스 화면 밖 모양이다
if (/(^|[^.\w])confirm\s*\(|window\.confirm\s*\(/.test(scripts)) add('권장', '브라우저 기본 확인창', 'confirm()은 버튼이 「확인·취소」로 고정돼 무엇을 하는지 말하지 못한다. 되돌릴 수 있으면 확인창 대신 되돌리기, 아니면 「주문 취소」처럼 하는 일을 적은 버튼의 대화상자로(recommend.mjs 「지울 때」·「확인 단계」)');
// 버튼이 둘 넘는 대화상자에서 「확인·예」는 무엇을 하는지 말하지 않는다. 버튼 하나뿐인 알림의 「확인」은 괜찮다
const dialogs = [...doc.querySelectorAll('dialog, [role="dialog"], [role="alertdialog"], [class*="modal" i]')].filter(d => !d.parentElement?.closest('dialog, [role="dialog"], [role="alertdialog"], [class*="modal" i]'));
const vagueDlg = dialogs.filter(d => { const bs = [...d.querySelectorAll('button, [role="button"], input[type="submit"], input[type="button"]')]; return bs.length >= 2 && bs.some(b => /^(확인|예|네|아니(오|요)|ok|yes|no)$/i.test(text(b) || b.value || '')); });
if (vagueDlg.length) add('권장', '대화상자 버튼이 「확인·예」', '버튼만 읽어도 무슨 일이 일어나는지 알게 「삭제」「주문 취소」처럼 하는 일을 적는다. 닫는 쪽은 「취소」「그대로 두기」', vagueDlg);
// 창 안의 자주 묻는 질문(「정말 무료인가요?」)은 확인 창 제목이 아니다
const dlgAsk = d => { const c = d.cloneNode(true); c.querySelectorAll('details, dl').forEach(x => x.remove()); return text(c); };
const sureDlg = dialogs.filter(d => /정말\s?[^?.!]{0,30}(하시겠|할까|인가|이에요|입니까|나요)|are you sure/i.test(dlgAsk(d)));
if (sureDlg.length) add('확인', '「정말 ~하시겠어요?」 제목', '무엇을 하는지(무엇을 지우는지) 제목에 적는다. 예: 「‘3분기 보고서’를 지울까요?」. 되돌릴 수 없으면 그 사실을 한 줄로', sureDlg);
// 지우기 확인창이 위험 버튼에 첫 초점을 두고 열린다. showModal()은 autofocus가 없으면 안의 첫 초점 자리로 간다
// 그래서 위험 버튼이 앞에 있으면 열리자마자 Enter·Space 한 번에 지워진다(2026-11-11 직접 만든 내부 도구 화면 비교)
// 스크립트로 .focus()를 옮기는 것은 보지 않는다(autofocus만 본다)
const btnName = b => `${text(b) || b.value || ''} ${b.getAttribute('aria-label') || ''}`.trim();
const isCancel = b => /^(취소|닫기|아니(요|오)|그대로 두기|cancel|close|no|keep)$/i.test(text(b) || b.value || b.getAttribute('aria-label') || '');
const isDanger = b => b.matches('button, [role="button"], input[type="submit"], input[type="button"]') && !isCancel(b) && (/danger|destructive|delete|warn/i.test(b.getAttribute('class') || '') || /삭제|지우기|종료|탈퇴|해지|비우기|초기화|\b(delete|remove|discard|reset)\b/i.test(btnName(b)));
const FOCUSABLE = 'button, [href], input:not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])';
const dangerFirst = [...doc.querySelectorAll('dialog, [role="dialog"], [role="alertdialog"]')].filter(d => !d.parentElement?.closest('dialog, [role="dialog"], [role="alertdialog"]')).flatMap(d => {
  const bs = [...d.querySelectorAll('button, [role="button"], input[type="submit"], input[type="button"]')];
  if (!bs.some(isDanger) || !bs.some(isCancel) || d.hasAttribute('autofocus')) return [];
  const first = d.querySelector('[autofocus]') || [...d.querySelectorAll(FOCUSABLE)].find(e => { const h = e.closest('[hidden]'); return !e.disabled && (!h || h === d || !d.contains(h)); });
  return first && isDanger(first) ? [first] : [];
});
if (dangerFirst.length) add('꼭', '위험 버튼에 첫 초점', `대화상자의 ${dangerFirst.slice(0, 3).map(b => `「${text(b) || b.value || b.getAttribute('aria-label')}」`).join(', ')} 버튼에 첫 초점이 간다. 창이 열리자마자 Enter나 Space를 누르면 바로 지운다. 첫 초점을 취소에 둔다(autofocus). 위험 버튼은 취소 다음 자리에`, dangerFirst);
// 지우기 버튼이 주 버튼과 같은 색이거나, 화면에서 혼자 색으로 채워져 있다(references/ux-basics.md 사고-3)
// 이름으로만 본다. 「초기화」「종료」는 필터·상담처럼 되돌릴 수 있는 것이 많아 뺀다. 마지막 확인 창 안의 빨간 버튼은 괜찮다
const fillOf = b => { const m = (getComputedStyle(b).backgroundColor || '').match(/^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/); return m && (m[4] == null || +m[4] > 0.5) && Math.max(+m[1], +m[2], +m[3]) - Math.min(+m[1], +m[2], +m[3]) >= 40 ? `${m[1]},${m[2]},${m[3]}` : null; };
const pushes = [...doc.querySelectorAll('button, [role="button"], input[type="submit"], input[type="button"]')].filter(b => !b.disabled && !isCancel(b) && btnName(b));
const erases = b => /삭제|지우기|탈퇴|비우기|\b(delete|remove)\b/i.test(btnName(b));
const inDlg = b => !!b.closest('dialog, [role="dialog"], [role="alertdialog"]');
const others = pushes.filter(b => !erases(b) && !isDanger(b));
const mainFills = new Set(others.map(fillOf).filter(Boolean));
const loudErase = pushes.filter(b => erases(b) && fillOf(b) && (mainFills.has(fillOf(b)) || (visible(b) && !inDlg(b) && !mainFills.size && others.some(o => visible(o) && !inDlg(o)))));
if (loudErase.length) add('확인', '지우기 버튼이 가장 눈에 띔', `${loudErase.slice(0, 3).map(b => `「${text(b) || b.value || b.getAttribute('aria-label')}」`).join(', ')}. 주 버튼과 같은 색이거나 화면에서 혼자 색으로 채워져 있다. 읽지 않고 누르기 쉽다. 첫 입구는 보통 버튼으로 두고, 마지막 확인 창에서만 주 버튼과 다른 위험 색을 쓴다. 탈퇴 화면처럼 그 일만 하는 화면이면 그대로 둔다`, loudErase);
// 입력이 다 맞을 때까지 제출 버튼을 잠그면 무엇이 틀렸는지 모른다. 누를 때 검사하고 첫 오류 칸으로 옮긴다
// HTML에 처음부터 박힌 disabled(--run-scripts 전 원본)나 「disabled = !valid」 같은 코드를 본다
const rawDoc = runScripts ? new JSDOM(raw).window.document : doc;
const lockedSubmit = [...rawDoc.querySelectorAll('form')].filter(f => f.querySelector('input:not([type="hidden"]), textarea, select')).flatMap(f => [...f.querySelectorAll('button[type="submit"][disabled], input[type="submit"][disabled], button:not([type])[disabled]')]);
if (lockedSubmit.length || /\.disabled\s*=\s*!\s*[\w.$]*(valid|ok|filled|complete|ready|can\w*)/i.test(scripts)) add('권장', '입력이 맞을 때까지 제출 잠금', '잠긴 버튼은 왜 못 누르는지 알려 주지 않는다. 버튼은 열어 두고, 누르면 검사해서 틀린 칸 아래에 고칠 말을 쓰고 첫 오류 칸으로 옮긴다. 결제처럼 두 번 눌림을 막는 잠금은 누른 뒤에 건다', lockedSubmit);
// 5초 넘게 저절로 움직이는 것(자동 넘김 배너, 소리 없는 반복 영상)에는 멈춤이 있어야 한다 — WCAG 2.2 2.2.2
const pauseBtn = buttons.some(b => /멈춤|일시\s?정지|정지|pause|stop/i.test(`${text(b)} ${b.getAttribute('aria-label') || ''} ${b.getAttribute('title') || ''}`));
const autoVideo = [...doc.querySelectorAll('video[autoplay]')].filter(v => visible(v) && !v.hasAttribute('controls'));
const autoSlide = [...doc.querySelectorAll('[data-autoplay], [data-bs-ride="carousel"], [data-ride="carousel"], [class*="autoplay" i]')].filter(visible);
// 타이머 하나만으로는 판단하지 않는다(처리 중 표시 뒤 다음 단계로 넘기는 setTimeout도 많다). setInterval 가까이에 슬라이드·배너 말이 있을 때만
const slideTimer = /setInterval\s*\([^]{0,300}(slide|carousel|banner|swiper|배너|슬라이드)/i.test(scripts) || /autoplay\s*:\s*(true|\{)/i.test(scripts);
if ((autoVideo.length || autoSlide.length || slideTimer) && !pauseBtn) add('권장', '저절로 움직이는데 멈춤 없음', '자동 넘김 배너·반복 영상이 5초 넘게 움직이면 멈추는 버튼이 있어야 한다(WCAG 2.2 2.2.2). 읽는 도중 넘어가면 놓친다. 멈춤 버튼을 두거나 자동 넘김을 뺀다', [...autoVideo, ...autoSlide]);
// 끌어서만 하는 동작(순서 바꾸기, 옮기기)에는 한 번 눌러서 하는 다른 길이 있어야 한다 — WCAG 2.2 2.5.7
const dragEls = [...doc.querySelectorAll('[draggable="true"], [class*="sortable" i], [class*="draggable" i], [data-sortable]')].filter(visible);
const dragJs = /addEventListener\(\s*['"](dragstart|drop)['"]|ondragstart|Sortable\.create|new Sortable\b|useSortable|useDrag\b|DndContext/.test(scripts);
const moveBtn = buttons.some(b => /위로|아래로|올리기|내리기|이동|옮기기|순서|\b(move|up|down)\b/i.test(`${text(b)} ${b.getAttribute('aria-label') || ''}`));
if ((dragEls.length || dragJs) && !moveBtn) add('권장', '끌기로만 하는 동작', '끌기가 어려운 사람(떨림, 한 손가락, 스위치 기기)은 못 한다(WCAG 2.2 2.5.7). 「위로·아래로」 버튼이나 옮길 곳을 고르는 메뉴를 같이 둔다', dragEls);

// 10-3. 키보드와 말투(references/ux-basics.md 누구나-1·누구나-3·글-2, 2026-11-11)
const short = (s, n = 16) => (s.length > n ? `${s.slice(0, n)}…` : s);
// 키보드-1: 클릭은 받는데 키보드로 갈 수도 누를 수도 없는 곳(div·span·li·td·img에 onclick)
// HTML 속성(onclick, @click, v-on:click, x-on:click)만 본다. 스크립트에서 addEventListener로 붙인 클릭은 이 정적 검사에 안 보인다
// 안에 버튼·링크가 있으면(이벤트 위임) 키보드는 그 버튼으로 누르니 넘긴다. 버튼·링크 안의 span도 넘긴다
const CLICK_ATTR = /^(onclick|@click|(v|x)-on:click)(\.|$)/i;
const NATIVE = 'a[href], button, input, select, textarea, summary, label, option, details, dialog, area[href], video[controls], audio[controls], body, html';
const ROLE_OK = /^(button|link|checkbox|radio|tab|menuitem|menuitemcheckbox|menuitemradio|switch|option|treeitem)$/;
const clickOnly = [...doc.body.querySelectorAll('*')].filter(e => visible(e) && [...e.attributes].some(a => CLICK_ATTR.test(a.name))
  && !e.matches(NATIVE) && !e.parentElement?.closest('a[href], button, summary, label')
  && !ROLE_OK.test((e.getAttribute('role') || '').trim().split(/\s+/)[0])
  && !/^\s*\d+\s*$/.test(e.getAttribute('tabindex') || '')
  && !e.querySelector(FOCUSABLE));
if (clickOnly.length) add('꼭', '키보드로 못 누르는 곳', `${clickOnly.length}곳(${clickOnly.slice(0, 3).map(e => `「${short(text(e)) || e.getAttribute('alt') || e.tagName.toLowerCase()}」`).join(', ')})이 클릭은 받지만 키보드로는 갈 수도 누를 수도 없다. button 요소로 바꾼다. 못 바꾸면 role="button"과 tabindex="0"을 달고 Enter·Space에도 같은 일을 하게 한다 (WCAG 2.2 · 2.1.1)`, clickOnly);
// 키보드-3: 꺼진 버튼의 이유가 title(마우스 올림 설명)에만 있다. 꺼진 버튼은 초점을 받지 않아 키보드로도, 터치로도 그 설명을 못 본다
// 꺼진 버튼은 마우스 이벤트도 안 받아 title을 감싼 span에 다는 일이 많다. 바로 위 span·div의 title도 본다
// title 없이 꺼진 것은 여기서 보지 않는다(제출 잠금은 「입력이 맞을 때까지 제출 잠금」)
const DISABLED = 'button[disabled], input[disabled], select[disabled], textarea[disabled], [aria-disabled="true"]';
const describedShown = e => (e.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean).some(id => { const t = doc.getElementById(id); return t && visible(t) && text(t) && !/sr-only|visually-hidden|screen-reader/i.test(t.getAttribute('class') || ''); });
const tipOf = e => (e.getAttribute('title') || '').trim() || (e.parentElement?.matches('span, div') ? (e.parentElement.getAttribute('title') || '').trim() : '');
// title이 버튼 이름과 같으면(「‹」의 「이전 페이지」) 꺼진 이유가 아니라 이름이다
const tipIsName = e => [text(e), e.getAttribute('aria-label'), e.value].some(n => (n || '').trim() === tipOf(e));
const titleOnly = [...doc.querySelectorAll(DISABLED)].filter(e => visible(e) && tipOf(e) && !tipIsName(e) && !describedShown(e));
if (titleOnly.length) add('권장', '꺼진 이유가 title에만 있음', `꺼진 ${titleOnly.slice(0, 3).map(e => `「${short(text(e) || e.value || e.getAttribute('aria-label') || e.tagName.toLowerCase())}」`).join(', ')}의 이유가 마우스를 올려야 보이는 설명(title 「${short(tipOf(titleOnly[0]), 24)}」)에만 있다. 키보드·터치로는 볼 수 없다. 이유를 버튼 옆 글로 두고 aria-describedby로 잇는다`, titleOnly);
// 글-2: 한 화면에 해요체·합니다체·한다체가 섞임. 끝맺음이 있는 문장만 센다(라벨·제목은 끝맺음이 없어 세지 않는다)
// 한다체는 마침표로 끝나는 동사 끝(받침 ㄴ·ㅆ + 다: 한다·보낸다·했다·있다, 는다, 없다)만 센다. 「좋다.」「책이다.」 같은 형용사·이다는 세지 않는다
// 「필요」「중요」로 끝나는 라벨은 해요체로 치지 않는다
// 「」 안에 든 예시 글은 끝이 「」라 세지 않는다. 코드·입력값·숨긴 글은 뺀다
// 쓰는 사람의 말일 수 있는 곳(자주 묻는 질문의 summary·dt, 버튼·탭·라벨)도 뺀다. 「배송은 얼마나 걸리나요」 질문에 합니다체 답을 다는 것은 섞인 게 아니다
const talk = doc.body.cloneNode(true);
talk.querySelectorAll('script, style, template, noscript, code, pre, kbd, samp, textarea, [hidden], [aria-hidden="true"], summary, dt, button, [role="button"], [role="tab"], label, legend, option').forEach(e => e.remove());
const INLINE = new Set(['A', 'ABBR', 'B', 'BDI', 'BDO', 'CITE', 'DATA', 'DFN', 'EM', 'I', 'MARK', 'Q', 'S', 'SMALL', 'SPAN', 'STRONG', 'SUB', 'SUP', 'TIME', 'U', 'WBR', 'LABEL']);
talk.querySelectorAll('*').forEach(e => { if (!INLINE.has(e.tagName)) { e.before('\n'); e.append('\n'); } });
const SPEECH = [['해요체', /(?:(?<![필중개수주])요|죠)[.!?…~]*$/], ['합니다체', /(?:니다|니까)[.!?…]*$/], ['한다체', { test: x => { const m = x.match(/([가-힣])다\.$/); if (!m) return false; const j = (m[1].charCodeAt(0) - 0xac00) % 28; return j === 4 || j === 20 || /(는|없)다\.$/.test(x); } }]];
const speech = SPEECH.map(([name]) => ({ name, n: 0, ex: '' }));
for (const line of (talk.textContent || '').split('\n')) for (const s of line.replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/)) {
  if (!/[가-힣]/.test(s) || s.replace(/\s/g, '').length < 6) continue;
  const k = SPEECH.findIndex(([, re]) => re.test(s));
  if (k >= 0) { speech[k].n++; speech[k].ex ||= s.length > 16 ? `…${s.slice(-16)}` : s; }
}
const mixed = speech.filter(x => x.n >= 2);
if (mixed.length >= 2) add('확인', '말투가 섞임', `${mixed.map(x => `${x.name} ${x.n}문장(「${x.ex}」)`).join(', ')}이 한 화면에 섞였다. 한 화면은 한 말투로 두고, 오류는 같은 말투로 더 짧게 쓴다. 서비스가 정한 말투가 있으면 그쪽에 맞춘다`);

// 10-4. 입력칸 이름표·동의·붙여넣기·저절로 나는 소리·열자마자 뜨는 창·이동(2026-11-11)
// HTML에 적힌 속성만 본다. 스크립트에서 addEventListener로 붙인 것, 나중에 바꾼 속성은 안 보인다
// 칸의 이름표 글: <label for>, 감싼 label(안의 입력칸은 뺀다), aria-label, aria-labelledby
const labelText = e => {
  const parts = [(e.getAttribute('aria-label') || '').trim()];
  for (const id of (e.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean)) { const t = doc.getElementById(id); if (t) parts.push(text(t)); }
  const ls = [...(e.id ? [...doc.querySelectorAll('label[for]')].filter(l => l.getAttribute('for') === e.id) : []), ...(e.closest('label') ? [e.closest('label')] : [])];
  for (const l of ls) { const c = l.cloneNode(true); c.querySelectorAll('input, textarea, select').forEach(x => x.remove()); parts.push(text(c)); }
  return parts.filter(Boolean).join(' ');
};
// placeholder는 적기 시작하면 사라지고 옅은 회색이다. 이름표 대신 쓰면 무슨 칸인지 잊는다 — WCAG 2.2 3.3.2, KRDS 도움 패턴
const NO_LABEL_TYPE = /^(hidden|submit|button|reset|image|checkbox|radio|range|color|file)$/i;
// for 없이 칸 옆에 둔 <label>도 보이는 이름표는 있는 것이라 넘긴다(같은 묶음에 칸이 하나일 때). 이어지지 않은 것은 이 검사가 잡지 않는다
const looseLabel = e => { const p = e.parentElement, l = p?.querySelector(':scope > label:not([for])'); return l && p.querySelectorAll('input:not([type="hidden"]), textarea, select').length === 1 ? text(l) : ''; };
const phOnly = [...doc.querySelectorAll('input[placeholder], textarea[placeholder]')].filter(e => visible(e) && (e.getAttribute('placeholder') || '').trim() && !NO_LABEL_TYPE.test(e.getAttribute('type') || 'text') && !labelText(e) && !looseLabel(e));
if (phOnly.length) add('권장', 'placeholder만 있는 입력', `${phOnly.length}칸(${phOnly.slice(0, 3).map(e => `「${short(e.getAttribute('placeholder').trim())}」`).join(', ')})에 placeholder만 있고 이름표(label)가 없다. 적기 시작하면 placeholder가 사라져 무슨 칸인지 잊고, 옅은 회색이라 잘 안 읽힌다. 칸 위에 보이는 label을 두고(<label for>) placeholder는 「예: 010-1234-5678」 같은 예시로만 쓴다 (W3C WAI 폼 튜토리얼: placeholder는 레이블을 대신하지 못한다, KRDS 도움 패턴)`, phOnly);
// 선택 동의(마케팅·광고 수신, 제3자 제공)가 처음부터 체크돼 있으면 읽지 않고 넘긴 사람도 동의한 것이 된다
// 「혜택 있는 상품만」 같은 거르기 칸을 빼려고 동의·받기 말이 같이 있을 때만 센다. 이름표가 없으면 바로 위 요소의 짧은 글을 본다
const OPT_CONSENT = /마케팅|광고|수신|이벤트|혜택|제3자|선택\s*동의|\(선택\)|newsletter|marketing|promotional/i;
const CONSENT_WORD = /동의|수신|받기|받을|받겠|구독|허용|제공|agree|consent|subscribe|newsletter|opt.?in|send me/i;
const consentText = e => labelText(e) || (e.parentElement && text(e.parentElement).length <= 80 ? text(e.parentElement) : '');
const preChecked = [...doc.querySelectorAll('input[type="checkbox"][checked]')].filter(e => { const t = consentText(e); return visible(e) && OPT_CONSENT.test(t) && CONSENT_WORD.test(t) && !/필수|required/i.test(t); });
if (preChecked.length) add('꼭', '미리 체크된 동의', `${preChecked.slice(0, 3).map(e => `「${short(consentText(e), 24)}」`).join(', ')}가 처음부터 체크돼 있다. 읽지 않고 넘긴 사람도 동의한 것이 된다. 선택 동의는 비워 두고 쓰는 사람이 직접 고르게 하고, [필수]·[선택]을 나눠 적는다 (전자상거래법 사전선택 금지, 2025-02-14 시행 · KRDS 동의 패턴)`, preChecked);
// 붙여넣기·복사를 막으면 비밀번호 관리자·인증 문자에서 옮기지 못한다 — KRDS 개인 식별 정보 입력·로그인(붙여넣기 허용), WCAG 2.2 3.3.8
const PASTE_ATTR = /^(on(paste|copy|cut)|(@|v-on:|x-on:)(paste|copy|cut))(\.|$)/i;
const blocksPaste = a => PASTE_ATTR.test(a.name) && (/\.prevent(\.|$)/i.test(a.name) || /return\s+false|preventDefault/.test(a.value));
const pasteBlocked = [doc.documentElement, ...doc.documentElement.querySelectorAll('*')].filter(e => [...e.attributes].some(blocksPaste));
if (pasteBlocked.length) add('꼭', '붙여넣기 막기', `${pasteBlocked.slice(0, 3).map(e => `「${short(labelText(e) || e.getAttribute('placeholder') || e.tagName.toLowerCase())}」`).join(', ')}에서 붙여넣기·복사를 막았다(onpaste·oncopy의 return false·preventDefault). 비밀번호 관리자나 인증 문자에서 옮기지 못해 손으로 다시 치다 틀린다. 막는 코드를 지운다. 확인하려고 한 번 더 적게 하는 칸이면 그 칸을 없앤다 (KRDS 개인 식별 정보 입력·로그인 패턴(붙여넣기 허용), WCAG 2.2 · 3.3.8)`, pasteBlocked);
// 한글 조합 중 Enter로 보냄: 입력기는 Enter로 마지막 글자를 확정한다. Enter를 직접 받아 값을 보내는 코드가 이것을 가리지 않으면
// 덜 쓴 말이 가고 칸에 마지막 글자가 남는다 — Chrome Modern Web Guidance(IME-safe enter-to-submit)
// Enter를 본 줄부터 세 줄(250자) 안에서 값을 쓰거나 보내는 코드만 센다(키보드로 누르게 한 div처럼 값을 안 쓰는 Enter, 아래 다른 함수의 .value는 넘긴다)
const handlerJs = [scripts, ...[...doc.querySelectorAll('*')].flatMap(e => [...e.attributes].filter(a => /^on(keydown|keypress|keyup)$/i.test(a.name)).map(a => a.value))].join('\n');
const ENTER_KEY = /\.key\s*===?\s*['"]Enter['"]|['"]Enter['"]\s*===?\s*[\w.]*\.key\b|(keyCode|which)\s*===?\s*13\b/g;
const enterSends = [...handlerJs.matchAll(ENTER_KEY)].some(m => /\.value\b|submit|send|보내|post\s*\(/i.test(handlerJs.slice(m.index, m.index + 250).split('\n').slice(0, 3).join('\n')));
const typeBoxes = [...doc.querySelectorAll('textarea, input:not([type]), input[type="text"], input[type="search"], [contenteditable="true"]')].filter(visible);
if (enterSends && typeBoxes.length && !/isComposing|\b229\b|composition(start|end|update)|onComposition/.test(handlerJs)) add('꼭', '한글 조합 중 Enter로 보냄', 'Enter를 직접 받아 값을 보내는데 입력기가 글자를 조합하는 중인지 보지 않는다. 한글은 Enter로 마지막 글자를 확정해서, 「봬요」를 치고 Enter를 누르면 「봬」까지만 가거나 보낸 뒤 칸에 「요」가 남는다. keydown에서 event.isComposing(옛 브라우저는 keyCode === 229)이면 보내지 않고 돌아간다 (Chrome Modern Web Guidance · IME-safe enter-to-submit)', typeBoxes);
	// 인증번호 칸 설정 빠짐: OTP 입력칸에 type=number, autocomplete 없음, 숫자 자판 없음
	// web.dev SMS OTP 폼 모범 사례, GOV.UK 전화번호 확인 패턴, KRDS 로그인(붙여넣기 허용)
	// 비밀번호·전화번호 칸은 잡지 않는다
	const OTP_KW = /인증\s*번호|확인\s*번호|인증\s*코드|\botp\b|one[-_\s]?time|verification[-_\s]?code/i;
	const isOtpField = e => {
	  if ((e.getAttribute('type') || '').toLowerCase() === 'password') return false;
	  const ac = (e.getAttribute('autocomplete') || '').trim();
	  if (ac === 'one-time-code') return true;
	  const str = `${labelText(e)} ${e.getAttribute('name') || ''} ${e.getAttribute('id') || ''} ${e.getAttribute('placeholder') || ''}`;
	  return OTP_KW.test(str);
	};
	const otpInputs = [...doc.querySelectorAll('input')].filter(e => visible(e) && isOtpField(e));
	const otpBad = otpInputs.filter(e => {
	  const type = (e.getAttribute('type') || 'text').toLowerCase();
	  const ac = (e.getAttribute('autocomplete') || '').trim();
	  const im = (e.getAttribute('inputmode') || '').toLowerCase();
	  return type === 'number' || ac !== 'one-time-code' || (im !== 'numeric' && type !== 'tel');
	});
	if (otpBad.length) {
	  const details = otpBad.slice(0, 3).map(e => {
	    const type = (e.getAttribute('type') || 'text').toLowerCase();
	    const ac = (e.getAttribute('autocomplete') || '').trim();
	    const im = (e.getAttribute('inputmode') || '').toLowerCase();
	    const lbl = short(labelText(e) || e.getAttribute('placeholder') || e.getAttribute('name') || e.getAttribute('id') || 'OTP 칸');
	    const issues = [];
	    if (type === 'number') issues.push('type="number"(앞자리 0 소실, 붙여넣기·자동 채움 오류)');
	    if (ac !== 'one-time-code') issues.push('autocomplete="one-time-code" 없음(SMS 자동 채움 불가)');
	    if (im !== 'numeric' && type !== 'tel' && type !== 'number') issues.push('inputmode="numeric" 없음(숫자 자판 미표시)');
	    return `「${lbl}」 ${issues.join(', ')}`;
	  }).join(' / ');
	  add('권장', '인증번호 칸 설정 빠짐', `${details}. type="text" inputmode="numeric" autocomplete="one-time-code"로 두고 붙여넣기와 띄어쓰기를 막지 않는다(web.dev SMS OTP 폼 모범 사례, GOV.UK 전화번호 확인 패턴, KRDS 로그인)`, otpBad);
	}
// 열자마자 소리 나는 영상·소리 — KWCAG 2.2 자동 재생 금지, WCAG 2.2 1.4.2. muted면 소리가 없으니 넘긴다(멈춤은 「저절로 움직이는데 멈춤 없음」)
const loud = [...doc.querySelectorAll('video[autoplay]:not([muted]), audio[autoplay]:not([muted])')];
if (loud.length) add('꼭', '소리 나는 자동 재생', `${loud.length}개(${[...new Set(loud.map(e => `<${e.tagName.toLowerCase()} autoplay>`))].join(', ')})가 페이지를 열자마자 소리를 낸다. 화면 읽기 프로그램 소리를 덮고, 조용한 곳에서 갑자기 소리가 난다. autoplay를 빼거나 muted를 달고, 소리는 쓰는 사람이 켜게 한다 (KWCAG 2.2 자동 재생 금지, WCAG 2.2 · 1.4.2)`, loud);
// 열자마자 떠 있는 창(대화상자·시트) — 앱인토스 소비자 UX 가이드(들어오자마자 뜨는 광고·알림 시트), Built for Shopify 4.3.3
// hidden·aria-hidden·display:none·visibility:hidden(인라인이나 <style>)이면 닫힌 것으로 본다. 스크립트가 여는 것(showModal)은 안 보인다
const hiddenByStyle = e => { for (let n = e; n && n !== doc.documentElement; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden') return true; } return false; };
const OPEN_DLG = 'dialog[open], [role="dialog"], [role="alertdialog"], [aria-modal="true"]';
const openAtLoad = [...doc.querySelectorAll(OPEN_DLG)].filter(e => (e.tagName !== 'DIALOG' || e.hasAttribute('open')) && visible(e) && !hiddenByStyle(e) && !e.parentElement?.closest(OPEN_DLG));
if (openAtLoad.length) add('권장', '처음부터 열린 창', `${openAtLoad.length}개 창이 페이지를 열 때부터 떠 있다. 들어오자마자 뜨는 창은 하던 일을 막고 닫기부터 찾게 한다. 창은 쓰는 사람이 무언가를 눌렀을 때 열고, 알릴 것은 화면 안 글이나 배너로 둔다. 눌러서 여는 창을 펼쳐 그린 시안이면 그대로 둔다 (앱인토스 소비자 UX 가이드: 들어오자마자 뜨는 광고·알림 시트, Built for Shopify 4.3.3)`, openAtLoad);
// 버튼·div의 onclick으로 다른 페이지로 간다. 링크가 아니라 새 탭으로 열기·주소 복사가 안 된다 — Vercel Web Interface Guidelines 「Links are links」
const NAV_JS = /\blocation(\.href)?\s*=(?!=)|\blocation\.(assign|replace)\s*\(|\bwindow\.open\s*\(|\bnavigate\s*\(|router\.push\s*\(/;
const fakeLinks = [...doc.body.querySelectorAll('*')].filter(e => visible(e) && !e.matches('a[href], area[href]') && [...e.attributes].some(a => CLICK_ATTR.test(a.name) && NAV_JS.test(a.value)));
if (fakeLinks.length) add('권장', '링크가 아닌 이동', `${fakeLinks.length}곳(${fakeLinks.slice(0, 3).map(e => `「${short(text(e) || e.getAttribute('aria-label') || e.tagName.toLowerCase())}」`).join(', ')})이 onclick으로 다른 페이지로 간다. 링크가 아니라 새 탭으로 열기·주소 복사·가운데 클릭이 안 되고, 화면 읽기 프로그램은 버튼으로 읽어 이동인 줄 모른다. 다른 페이지로 가는 것은 <a href>로 만든다. 저장·결제처럼 일을 한 뒤 넘어가는 버튼은 그대로 둔다 (Vercel Web Interface Guidelines 「Links are links」)`, fakeLinks);

// 갈 곳 없는 링크: 눌러도 아무 데도 안 간다. 스크립트가 처리하는지는 알 수 없어 「확인」으로 둔다. #top과 해시 주소(#/path)는 뺀다
const anchorOk = id => { try { id = decodeURIComponent(id); } catch { /* 깨진 % 표기는 그대로 견준다 */ } return !!doc.getElementById(id) || [...doc.getElementsByName(id)].length > 0; };
// 「맨 위로」의 #은 브라우저가 맨 위로 옮기니 제대로 된 링크다
const toTop = a => /맨\s?위|위로|^\s*[↑⬆▲]\s*$|\btop\b/i.test(`${text(a)} ${a.getAttribute('aria-label') || ''}`);
const deadLinks = [...doc.querySelectorAll('a[href]')].filter(visible).filter(a => {
  const h = a.getAttribute('href').trim();
  if (h === '#' && toTop(a)) return false;
  if (h === '' || h === '#' || /^javascript:/i.test(h)) return true;
  return /^#[^/!]/.test(h) && !/^#top$/i.test(h) && !anchorOk(h.slice(1));
});
if (deadLinks.length) add('확인', '갈 곳 없는 링크', `${deadLinks.length}곳(${deadLinks.slice(0, 3).map(e => `「${short(text(e) || e.getAttribute('aria-label') || 'a')}」 ${short(e.getAttribute('href')) || '빈 주소'}`).join(', ')})의 주소가 비었거나 페이지에 없는 자리를 가리킨다. 눌러서 정말 옮겨지는지 본다. 화면 안에서 일을 하는 것이면 button으로, 갈 화면이 아직 없으면 넘길 때 그렇다고 적는다`, deadLinks);
// 깨진 그림: 같은 PC의 파일을 가리키는데 그 파일이 없다. 웹 주소·data:·틀 표시({{…}})는 여기서 못 본다(브라우저에서는 visual-audit.js가 본다)
// 꾸밈(aria-hidden) 그림도 눈에는 보이고 자리를 차지하므로 함께 본다
const drawn = e => !e.closest('[hidden], template');
const localSrc = s => s && !/^([a-z][a-z\d+.-]*:|\/|#)/i.test(s) && !/[{}$<]/.test(s);
const missingImgs = [...doc.querySelectorAll('img[src]')].filter(drawn).filter(e => {
  const s = e.getAttribute('src').trim(); if (s === '') return true; if (!localSrc(s)) return false;
  let f = s.split(/[?#]/)[0]; try { f = decodeURIComponent(f); } catch { /* 그대로 찾는다 */ }
  return !existsSync(join(dirname(file), f));
});
// 웹에서 저장한 화면은 그림 파일이 옆에 없는 것이 당연하다. 원래 주소가 적혀 있고 옆에 있는 그림이 하나도 없으면 깨졌다고 하지 않고, 못 봤다고 알린다
const localImgs = [...doc.querySelectorAll('img[src]')].filter(e => drawn(e) && localSrc(e.getAttribute('src').trim()));
const fromWeb = !!doc.querySelector('base[href^="http"], link[rel~="canonical"][href^="http"], meta[property="og:url"][content^="http"]') && localImgs.length > 0 && localImgs.every(e => missingImgs.includes(e));
const brokenImgs = fromWeb ? missingImgs.filter(e => !localImgs.includes(e)) : missingImgs;
if (brokenImgs.length) add('권장', '깨진 그림', `${brokenImgs.length}개(${brokenImgs.slice(0, 3).map(e => short(e.getAttribute('src')) || '빈 주소').join(', ')})의 파일이 없다. 쓰는 사람에게는 깨진 표시가 보인다. 파일을 넣거나, 아직 없으면 자리와 「채울 곳」을 보인다`, brokenImgs);
// 크기 없는 그림·영상: 늦게 오면 아래 것이 밀려 누르려던 것 대신 다른 것이 눌린다 — web.dev 「Optimize CLS」
// 화면 높이만큼의 min-height(100vh)는 페이지 틀이지 그림 자리가 아니다
// width·height 속성, 높이나 비율을 정한 CSS(자신이나 가까운 부모 둘), absolute·fixed면 자리가 있는 것으로 본다. 밖에서 부른 CSS는 못 읽으니 있으면 재지 않는다
const cssRules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({ sel: m[1].trim(), body: m[2] })).filter(r => !/^@|^(from|to|[\d.]+%)/.test(r.sel));
const HOLDS = /(?:^|[;\s])(?:height|min-height|block-size)\s*:(?!\s*(?:auto|0(?:px)?\s*(?:;|$)|initial|unset|100%|inherit|fit-content|min-content|max-content))[^;]+|(?:^|[;\s])aspect-ratio\s*:(?!\s*auto\s*(?:;|$))[^;]+|(?:^|[;\s])position\s*:\s*(?:absolute|fixed)/i;
const PAGE_MIN = /min-height\s*:\s*(?:calc\([^;]*)?\d+[sld]?v[hb][^;]*/gi;
const holds = e => !!e && e !== doc.body && (HOLDS.test((e.getAttribute('style') || '').replace(PAGE_MIN, '')) || cssRules.some(r => { try { return HOLDS.test(r.body.replace(PAGE_MIN, '')) && e.matches(r.sel); } catch { return false; } }));
const unsized = doc.querySelector('link[rel~="stylesheet"]') || /@import/.test(css) ? [] : [...doc.querySelectorAll('img, video')].filter(drawn).filter(e => !(e.hasAttribute('width') && e.hasAttribute('height')) && !holds(e) && !holds(e.parentElement) && !holds(e.parentElement?.parentElement));
if (unsized.length) add('확인', '크기 없는 그림', `${unsized.length}개의 자리를 미리 잡아 두지 않았다. 늦게 뜨면 아래 버튼이 밀려 다른 것을 누르게 된다. width·height를 적거나 CSS aspect-ratio로 자리를 잡는다(web.dev 「Optimize CLS」)`, unsized);
// 비밀번호 칸: 저장해 둔 비밀번호를 채우거나 새 비밀번호를 만들어 주려면 로그인과 가입을 구분해 줘야 한다 — web.dev 로그인·가입 폼 모범 사례
// 숫자 몇 자리짜리 PIN은 비밀번호 관리자가 채울 것이 아니라 뺀다
const pwBad = [...doc.querySelectorAll('input[type="password"]')].filter(visible).filter(e => {
  const pin = /numeric/i.test(e.getAttribute('inputmode') || '') && Number(e.getAttribute('maxlength')) > 0 && Number(e.getAttribute('maxlength')) <= 6;
  return !pin && !/\b(current-password|new-password|one-time-code)\b/i.test(e.getAttribute('autocomplete') || '');
});
if (pwBad.length) add('권장', '비밀번호 칸 자동 채우기 빠짐', `${pwBad.length}칸에 autocomplete 값이 없거나 꺼 두었다. 로그인은 current-password, 가입·바꾸기는 new-password로 두고, 로그인 아이디 칸은 이메일이어도 username으로 둔다(web.dev 로그인·가입 폼 모범 사례, WCAG 2.2 1.3.5)`, pwBad);

// 11. 누를 곳 크기(CSS에 적힌 값만)
// 조건의 최소 누를 곳(params.mjs, recommend.mjs DESIGN.md와 같은 값). 플랫폼을 안 주면 모바일 기준 44px
const minTouch = sel.platform ? paramsFor(sel).params.targetMin : 44;
// 같은 선택자를 나중에 덮어쓰면 마지막 값을, height와 min-height가 같이 있으면 큰 값을 본다. 미디어 쿼리 안의 값은 따로 가리지 않는다
const touchH = new Map();
for (const [, sel, body] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]*(?:button|btn|\.icon)[^{}]*)\{([^{}]*)\}/gi)) {
  // 버튼 안의 아이콘(.btn svg)과 가상 요소는 누를 곳이 아니다
  const key = sel.trim().replace(/\s+/g, ' ').split(',').map(s => s.trim()).filter(s => !/(?:^|[\s>+~])(?:svg|img|i|path|picture)(?:[.#:[][^\s>+~]*)?$|::?(?:before|after)$/i.test(s)).join(', ');
  if (!key) continue;
  for (const [, min, v] of body.matchAll(/(?:^|[;\s])(min-)?height\s*:\s*(\d+)px/gi)) touchH.set(key, { ...touchH.get(key), [min ? 'min' : 'h']: Number(v) });
}
const small = [...touchH].map(([key, { h = 0, min = 0 }]) => ['', key, Math.max(h, min)]).filter(m => m[2] < minTouch);
if (small.length) add('꼭', '누를 곳이 작음', `CSS에 ${small.map(m => `${m[1].trim().slice(0, 30)} ${m[2]}px`).slice(0, 3).join(', ')}. 이 조건의 최소는 ${minTouch}px`);

// 12. 서비스가 지원하는 가장 낮은 브라우저에서 안 되는 기능(design-rules.json constraints.browsers)
if (rules?.constraints?.browsers) {
  const { browsers, bad } = readBrowsers(rules.constraints.browsers);
  if (bad.length) { console.error(`constraints.browsers: ${bad.join(' / ')}`); process.exit(2); }
  const page = doc.documentElement.cloneNode(true); page.querySelectorAll('style, script').forEach(x => x.remove());
  const missing = findUnsupported({ css, html: page.outerHTML }, browsers);
  for (const [soft, level, rule] of [[false, '꼭', '지원 브라우저에서 안 되는 기능'], [true, '확인', '지원 브라우저에서 빠지는 꾸밈']]) {
    const hit = missing.filter(x => x.soft === soft);
    if (hit.length) add(level, rule, hit.map(x => supportLine(x, browsers)).join(' / '));
  }
}

const order = { 꼭: 0, 권장: 1, 확인: 2 };
found.sort((a, b) => order[a.level] - order[b.level]);
const ctx = {};
vm.runInNewContext(`${readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'visual-audit.js'), 'utf8')}\nthis.visualHouse = visualHouse; this.houseName = houseName; this.failSummary = failSummary; this.FAILS = FAILS;`, ctx);
const house = ctx.visualHouse(found, rules);
const line = f => `${f.rule}: ${f.why}${f.at.length ? `\n    위치: ${f.at.join(', ')}` : ''}`;
console.log(`검사: ${file}${Object.keys(sel).length ? ` · ${Object.entries(sel).map(([k, v]) => `${k}=${v}`).join(', ')}` : ''}${action !== 'none' ? ` · action=${action}` : ''}${rules ? ' · 서비스 규칙 있음' : ''}`);
if (fromWeb) console.log(`웹에서 저장한 화면으로 보인다. 그림 ${localImgs.length}개는 파일이 옆에 없어 깨졌는지 보지 않았다. 그 주소를 브라우저에서 열고 visual-audit.js로 본다`);
if (drawnByJs) console.log('화면을 자바스크립트로 그리는 파일로 보인다. 지금은 뼈대만 봤다. --run-scripts를 붙여 다시 돌린다(내가 만든 파일만)');
if (notDrawn) console.log(`스크립트를 돌렸지만 ${thin ? '그려진 것이 거의 없다' : '오류가 났다'}. 검사 결과를 통과로 보지 않는다. 브라우저에서 띄워 본다${scriptErrors.length ? `\n  스크립트 오류: ${scriptErrors.slice(0, 3).join(' / ')}` : ''}`);
if (ctx.failSummary(house.main)) console.log(`${ctx.failSummary(house.main)} (이름 뜻과 고치는 순서: references/failures.md)`);
if (!house.main.length && !drawnByJs && !notDrawn) console.log(`${house.ask.length ? '규격·동작에서 ' : ''}걸린 것 없음. 이 검사가 못 보는 것(실제 크기, 대비, 흐름)은 스크린샷으로 확인한다`);
for (const f of house.main) console.log(`- [${f.level === '꼭' ? '꼭 고칠 것' : f.level === '권장' ? '고치기 권함' : '확인'} · ${ctx.FAILS[f.fail]}] ${line(f)}`);
if (house.ask.length) {
  console.log('\n정한 건지 확인(서비스에서 일부러 정한 거면 그대로 두고, 아니면 고친다. 답은 design-rules.json에 적는다)');
  for (const f of house.ask) console.log(`- [${ctx.houseName(f.topic)} · ${ctx.FAILS[f.fail]}] ${line(f)}`);
}
if (house.skipped.length) console.log(`\n정해 둬서 뺀 것: ${house.skipped.join(', ')}`);
process.exit(house.main.some(f => f.level === '꼭') ? 1 : 0);
