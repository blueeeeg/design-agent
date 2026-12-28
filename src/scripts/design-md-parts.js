// DESIGN.md의 앞머리 값과 Motion·Voice 섹션 줄. 사이트 /plan/(plan.js)과 스킬 recommend.mjs가 같이 쓴다. 가져오는 것이 없어 브라우저와 node 둘 다에서 돈다
// DESIGN.md 규격(google-labs-code/design.md)이 2026-11-17에 Motion·Voice 섹션을 더했다. 토큰 이름(state-change 등)은 규격을 따르고 값은 스킬 visual-basics.md 「움직임」
// 매일 쓰면 자주 여는 메뉴·시트는 열 때 움직이지 않고 닫을 때만(jakub.kr better-motion, 2026-11-18)

// 앞머리 첫 줄과 크기 값. 규격에 없는 이름(예전의 layout:)에 적은 값은 다른 도구로 내보낼 때 버려질 수 있어 typography·spacing에 둔다(규격 0.5.0, 2026-12-28 확인)
export const SIZE_KEYS = { targetMin: 'target-min', fontBase: 'fontSize', rowHeight: 'row-height', space: 'base' };
export const headTokens = () => ['version: alpha', 'name: "(채울 곳: 서비스 이름)"'];
// line(값 이름, 앞머리 이름) → 「이름: 값   # 출처」
export function sizeTokens(line, note = '') {
  // 누를 곳을 먼저 정해야 행 높이가 그보다 작지 않은지 볼 수 있다
  const [target, font, row, space] = ['targetMin', 'fontBase', 'rowHeight', 'space'].map(p => line(p, SIZE_KEYS[p]));
  return [`typography:${note}`, '  body:', `    ${font}`, `spacing:${note}`, `  ${space}`, `  ${target}`, `  ${row}`];
}

export function motionTokens(skill, onSystem = false) {
  const daily = skill === 'daily';
  return [
    `motion:   # ${onSystem ? '스킬 권장. 시스템에 움직임 토큰이 있으면 그 값' : '스킬 권장'}`,
    '  state-change: { duration: 150ms, timingFunction: ease-out }   # 버튼·탭·행 hover. 바로 바꿔도 된다',
    `  surface-enter: { duration: ${daily ? '0ms' : '300ms'}, timingFunction: ease-out }   # ${daily ? '매일 여는 메뉴·시트는 열 때 움직이지 않는다' : '메뉴·시트·창이 들어올 때'}`,
    '  surface-exit: { duration: 150ms, timingFunction: ease-in }   # 나갈 때는 들어올 때보다 짧게',
  ];
}

export function motionSection(skill) {
  return [
    '## Motion',
    '- 자주 하는 동작(버튼, 탭 바꾸기, 행 hover)은 바로 바꾸거나 150ms 이하로 한다. `transition`에는 속성을 적는다(`all`을 쓰지 않는다)',
    skill === 'daily' ? '- 하루에 여러 번 여는 메뉴·시트는 열 때 움직이지 않고, 닫을 때만 짧게 움직인다' : '- 처음 한 번 보는 화면의 등장 움직임은 괜찮다. 섹션마다 떠오르게 하지 않는다',
    '- 움직임만으로 결과를 알리지 않는다. 색·아이콘·글자 표시를 같이 남긴다',
    '- 기기의 「움직임 줄이기」(`prefers-reduced-motion: reduce`)에서는 등장·반복 움직임을 끈다 (WCAG 2.2 · 2.3.3)',
    '',
  ];
}

// uxRules: data/ux.json의 rules. copy: 서비스가 정한 말투(design-rules.json decided.copy), 없으면 채울 곳으로 둔다
export function voiceSection(uxRules, copy) {
  const r = id => uxRules.find(x => x.id === id);
  return [
    '## Voice & Content Strategy',
    `- 말투: ${copy || '(채울 곳: 사용자에게 하는 말을 합니다체·해요체 중 하나로 정한다)'}. ${r('글-2').rule}`,
    `- 버튼: ${r('글-1').rule}. ${r('글-1').detail.split('. ')[0]}`,
    `- 숫자·날짜: ${r('글-3').rule}`,
    '- 빈 화면·로딩·오류 문구: 아래 「패턴별 방식」의 고른 방식대로 쓴다. 오류는 무엇이 안 됐는지와 고칠 방법을 같이 쓴다',
    '',
  ];
}
