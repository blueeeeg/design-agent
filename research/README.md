# 조사 목록

「이거 찾아봐」「파악해봐」로 살펴본 것을 한곳에 모은다. 항목마다 언제 어떻게 봤는지, 정리가 어디 있는지, 가져온 것과 남은 것을 적는다. 자세한 내용은 정리 파일에 두고 여기에는 한 덩어리만 적는다.

새로 조사하면 이 목록에 한 항목을 더한다. 형식:

- **이름** — 주소 · 확인한 날짜 · 어떻게 봤나(직접, 서브에이전트, 원문 / 소개 글)
  - 정리: 파일 위치
  - 가져온 것: 이 저장소에 반영한 것
  - 남은 것: 아직 안 한 것(없으면 줄을 뺀다)
  - 다시 볼 곳: 바뀐 것을 확인할 주소(커밋 기록, 릴리스, 블로그 목록) · 마지막 확인 날짜

다시 보기와 새로 찾기는 `.claude/skills/research-check/`의 순서대로 한다. 고칠 거리는 사용자가 고른 것만 반영한다.

생각만 가져오고 문장·이미지는 옮기지 않는다. 남의 이미지는 `refs-private/`에만 둔다(`CLAUDE.md` 원칙). 회사 안 자료는 이름과 주소를 적지 않는다.

## 같은 목적의 도구·스킬

- **Anthropic frontend-design 스킬** — https://github.com/anthropics/skills (`skills/frontend-design`, Apache 2.0) · 2026-11-06 · 원문 SKILL.md를 읽음. 2026-11-03 조사에서는 이름과 평만 봤다
  - 정리: `LEARNED.md` 2026-11-06, `.claude/skills/design-agent/references/failures.md` 근거 줄
  - 가져온 것: 「흔한 기본값」 검사 8개(카드 세트, 제목 한 단어 강조, 01·02·03 번호, 작은 고정폭 라벨, 글 끝 화살표, 섹션마다 등장 움직임, 모든 카드 hover, 움직임 줄이기 대응 없음), 만들기 전 계획을 쓰고 거르기, 눈에 띄는 것은 한 곳, 버튼·오류 문구 점검
  - 넣지 않은 것: 「검정 대신 #111」(Material은 어두운 바탕으로 #121212를 권한다), 가운뎃점 메타 글(한국어에서 흔한 표기)
  - 다시 볼 곳: 그 경로의 커밋 기록 · 2026-12-28(바뀐 것 없음)
- **Claude Design** (Anthropic Labs) — https://www.anthropic.com/news/claude-design-anthropic-labs · 2026-11-06 · 공식 글 세 개(출시 2026-04-17, 업데이트 2026-06-17, 옮기기 안내)
  - 내용: 코드와 디자인 파일에서 디자인 시스템을 읽어 만들고, 결과를 시스템에 맞춰 스스로 검사한다. Claude Code `/design-sync`·`/design`. 따로 있던 사이트는 2026-12-14에 닫힌다
  - 우리와 다른 곳: 상황별 패턴 방식 고르기, 흔한 AI 기본값 거르기, 조건별 기준은 공식 글에 없다
  - 바뀐 것(2026-11-26): 따로 있던 사이트는 2026-12-14에 닫힌다는 것이 그대로다(옮기기 안내 https://support.claude.com/en/articles/17440474 원문. 디자인 시스템·프로젝트는 옮겨 가고 대화·코멘트는 옮겨 가지 않는다). `/design-sync`·Claude Design MCP도 영향을 받는다는 말은 2차 글에만 있다(원문 못 봄). 블로그에 「MCP 서버가 스킬을 같이 실어 보낸다」 공개 베타(2026-11-24, 규격 https://modelcontextprotocol.io/extensions/skills/overview). design-agent를 나눠 주는 길이 될 수 있다(`HANDOFF.md` 다음 할 일 16번)
  - 남은 것: Claude Design이 만든 화면에 우리 검사를 돌려 「시스템은 지켰는데 쓰기 어려운 곳」 찾기
  - 다시 볼 곳: https://claude.com/blog, https://support.claude.com/en/articles/12138966-release-notes · 2026-11-26
- **Stageshow** — https://benji.org/stageshow · 소스 https://github.com/benjitaylor/skills `stageshow/`(그 폴더 LICENSE가 MIT) · 2026-11-04 소개 글과 소스, 2026-11-06 다시 봄
  - 정리: `LEARNED.md` 2026-11-04, `HANDOFF.md` 14번
  - 가져온 것: 실패 이름 아홉 가지(`references/failures.md`), 잘 만든 예시(`examples/`), 다른 눈 리뷰, 「확인 못 한 것」, 상자 관계·아이콘 검사
  - 바뀐 것: 1.1.0(2026-11-04) 크기를 정하지 않은 글자 찾기(기본 글자 크기를 살짝 바꿔 따라 변하는 글자), 포커스 링이 이웃 글자를 덮는지, 실패하면 종료 코드 1. 1.1.1(2026-11-05) 스크롤바 흔들림 수정
  - 남은 것: 한 프레임 튐 같은 움직임(StyleSeed가 2026-11-12에 재는 법을 냈다. 아래 StyleSeed), 목록 아래 빈 공간, 예시 더 늘리기
  - 다시 볼 곳: 저장소 `stageshow/` 커밋 기록 · 2026-12-28(바뀐 것 없음)
- **Impeccable** — https://github.com/pbakaus/impeccable (Apache 2.0), https://impeccable.style · 2026-10-26 이름만, 2026-11-06 원문(SKILL, craft-floor)을 읽음
  - 내용: 페이지 목적 넷(설득·조작·읽기·경험)으로 과감함을 정하고, 바닥 기준과 거부 목록을 둔다. 거부 목록 상당수가 우리 「흔한 기본값」과 겹친다
  - 우리에게 없는 것: 브라우저 기본으로 남은 포커스 링·글자 선택색, 1px 테두리 + 넓고 옅은 그림자 카드, 이유 없는 모달
  - 가져온 것: 제목 위 여백이 아래 여백보다 커야 함(검사, 2026-11-06)
  - 바뀐 것(skill 4.8.1~4.11.0, 2026-11-08~24): 긴 DESIGN.md는 짧은 지도만 주고 필요한 부분을 찾아 읽게 함(`design-compact`), 코드가 DESIGN.md와 어긋나면 어느 줄과 어긋나는지 이름을 댐, 만든 움직임을 찍어 그 증거로 리뷰. 4.9.0부터 로그인하면 DESIGN.md와 리뷰를 올린다(끄는 명령이 있다). 남에게 권할 때 알릴 점이다. 우리 DESIGN.md가 길어지면 「지도」 생각을 쓴다
  - 다시 볼 곳: 저장소 릴리스(마지막 skill-v4.11.0, 2026-11-24)와 커밋 · 2026-12-28(skill 4.13.22 베타. 대부분 커밋 제목만 봄)
- **Taste Skill** — https://github.com/Leonxlnx/taste-skill (MIT, 포크가 많고 이것이 원본) · 2026-11-06 원문과 CHANGELOG를 읽음
  - 내용: 회사 웹사이트·랜딩 전용. 업종(가게·상품·서비스·소프트웨어)이 사진·효과·서체를 정하고, 팔레트·첫 화면을 무작위로 뽑아 기록해 겹치지 않게 한다. 앱 안 패턴은 다루지 않는다
  - 다시 볼 곳: `CHANGELOG.md`(2.5.1, 2026-11-07. 랜딩용 다듬기라 반영할 것 없음) · 2026-12-28(2.6.0. 반영할 것 없음)
- **Hallmark** — https://github.com/Nutlope/hallmark (MIT), usehallmark.com · 2026-10-26 이름, 2026-11-06 ROADMAP을 읽음
  - 바뀐 것: 테마 50개(2026-10-27). ROADMAP에 새 AI 기본값(크림 바탕만, 알약 버튼, 거의 검정 + 형광 하나, 가는 선 신문 모양), 다시 만들 때 링크·입력칸이 빠지면 실패
  - 가져온 것: 알약 버튼 검사(2026-11-06). 링크·입력칸 수 견주기는 미룸
  - 다시 볼 곳: 커밋 기록, `ROADMAP.md` · 2026-12-28(바뀐 것 없음)
- **StyleSeed** — https://github.com/bitjaru/styleseed (MIT) · 2026-10-26 이름, 2026-11-06 원문
  - 바뀐 것(2026-11-05 PR): 「항상·절대」 규칙에 적용 범위를 붙이고 그런 말투를 검사로 막음, 막는 규칙 위반은 점수와 따로 실패, 여러 화면 견주기, 결정 사례에 근거 등급
  - 가져온 것: 단정 문장에 적용 범위 붙이기(`visual-basics.md`, `design-rules.json` `guide.always.where`, 2026-11-06)
  - 바뀐 것(2026-11-11~25, PR #125~#151): 그린 화면에서만 보이는 결함을 잰다(금액이 두 줄로 갈림, 글자끼리 겹침, 글자가 상자 밖으로). 전환 중 「한 프레임 튐」을 애니메이션 시계를 멈추고 한 프레임씩 넘기며 잰다(#132). 디자인 시스템 7곳을 실제로 잰 값(버튼·입력칸 높이, 모서리, 표 행)을 「7곳 중 6곳에서 약 32px」처럼 보인다(#147)
  - 가져온 것: 금액이 두 줄로 갈림 검사(`visual-audit.js`, 브라우저, 2026-11-26)
  - 남은 것: 프레임 튐 재기, 7곳 실측값을 우리 `systems.json` 기본 크기 근거와 견주기
  - 다시 볼 곳: 닫힌 PR 목록 · 2026-12-28(반영할 것 없음)
- **ko-design-md** — https://github.com/CaesiumY/ko-design-md (MIT) · 2026-11-06
  - 바뀐 것(2026-10-30~11-02): 브랜드가 실제로 쓴 역할 이름만 남김, 그라데이션 위 글자 대비를 그라데이션 색 전부로 판정
  - 가져온 것: 그라데이션 글자·바탕 위 글자를 색 단계마다 재기(2026-11-06)
  - 바뀐 것(2026-11-08~25): 가상 요소(::before·::after)가 글자 위에 칠해지는지 아래에 칠해지는지 가려 대비를 판정하고, 확실하지 않으면 보류. 카탈로그 항목 추가. 반영할 것 없음(우리 대비 검사는 가상 요소 바탕을 보지 않는다는 것만 기억해 둔다)
  - 다시 볼 곳: 커밋 기록 · 2026-11-26
- **ui-ux-pro-max-skill** — https://github.com/nextlevelbuilder/ui-ux-pro-max-skill (MIT) · 2026-11-02 원문, 2026-11-06 다시 봄(오른쪽→왼쪽 언어 등급, Apple 스타일 추가. 반영할 것 없음)
  - 정리: `LEARNED.md` 3절
  - 바뀐 것(2026-11-07~25): 폼 오류 지침 11줄(2026-11-21: 고치면 오류 지우기, 너무 이른 검사, 실패해도 값 남기기, 공백·하이픈 받기, 붙여넣기, 사라지지 않는 오류), 한글·일본어·중국어 조합 중 Enter(2026-11-07), 지도·Qt 갈래
  - 가져온 것(2026-11-26): 근거를 따라가 원문(Chrome Modern Web Guidance, GOV.UK)을 읽고 UX 기준 입력-13~15와 검사 「한글 조합 중 Enter로 보냄」. 나머지는 이미 있다(입력-3·4·6·7, 「실패했을 때」 토스트의 피하는 곳)
  - 다시 볼 곳: 커밋 기록 · 2026-12-28(반영할 것 없음)
- **giting.kr 메뉴판** — https://github.com/hanmariyang/giting-skills (MIT) · 2026-10-28~29 데이터를 받음, 2026-11-06 다시 봄
  - 가져온 것: 컴포넌트 사전 235개(`/components/`), 패턴 방식마다 데모 링크. 고지는 `NOTICE.md`
  - 바뀐 것: flow-menu(2026-10-30, 결제·가입·예약 등을 화면 다섯 장 흐름으로), hangul-wrap 0.2.0(글자 200%·확대 200%에서 버튼이 잘리나), motion-menu(2026-11-04). 2026-11-17 chart-menu 0.1.0(질문으로 차트 48종 고르기), app-menu 라이브 액티비티 16종. 차트 고르기는 대시보드 패턴을 만들 때 링크 거리
  - 다시 볼 곳: 커밋 기록 · 2026-12-28(바뀐 것 없음)
- **jakub.kr** (Jakub Krehel) — https://jakub.kr, 스킬 https://github.com/jakubkrehel/skills (MIT) · 2026-11-10 · 서브에이전트가 글 8편과 SKILL.md 9개를 읽음
  - 정리: `jakub-kr.md`
  - 가져온 것(2026-11-10): 검사 11개(겹친 모서리, 묶음 사이 여백, 숫자 자리, 얇은 굵기, hover 미디어 쿼리, transition all, 매일 쓰는 화면의 움직임 길이, 브라우저 확인창·대화상자 버튼 문구·「정말」 제목, 제출 잠금, 멈춤 없는 자동 넘김, 끌기로만), `palette.mjs`(브랜드 색 단계·역할별 색), `references/try-pages.md`(상태 바꿔 보기·방식 끼워 보기·극단 상황 나란히·틀렸다고 증명해 보기), 리뷰 쓰는 법(싼 고치기부터, 원인 하나는 한 줄, 잰 것·계산한 것·짐작한 것), 리뷰 전에 그 서비스 문서 읽기
  - 넣지 않은 것: 영문 조판(자간 음수, 한 줄 60~75자, 곡선 따옴표), 취향 값(세 겹 그림자, 사진 외곽선), 서로 어긋나는 값(등장 움직임 길이, 아이콘 선 굵기), `disable-model-invocation`(말로 부르는 스킬이 안 돈다)
  - 바뀐 것(2026-11-12~19): `better-motion` 스킬(2026-11-18. 얼마나 자주 보나가 움직일지를 정한다, 하루에 여러 번 여는 메뉴는 열 때 움직이지 않고 닫을 때만, 움직임만으로 알리지 않는다), `upskill`(작업 기록을 읽어 도구를 제안. 우리 일과 맞지 않다), `teardown` 뺌, 스킬 문장 정리
  - 가져온 것(2026-11-26): DESIGN.md 「움직임」에 매일 쓰면 열 때 움직이지 않기(`src/scripts/design-md-parts.js`)
  - 다시 볼 곳: 저장소 커밋 기록, https://jakub.kr/writing/notes · 2026-12-28(저장소만. `viewport-audit`, 폼 오류색)
- **DESIGN.md 규격** — https://github.com/google-labs-code/design.md (Apache 2.0) · 2026-11-06: main은 2026-10-16 뒤로 그대로, 움직임·말투 섹션 PR이 열려 있었다
  - 바뀐 것(2026-11-17~18): Motion & Micro-interaction(목적 이름 토큰 state-change·surface-enter·surface-exit)과 Voice & Content Strategy(말투, 용어, 버튼 이름, 빈·로딩·오류 문구, 숫자·날짜) 섹션이 합쳐졌다. 섹션 순서는 Shapes 다음 Motion, Voice, Components. 파일을 가리키는 `@경로` 참조, 묶음 토큰도 들어왔다. 열린 PR: 아이콘 섹션, 색각 대비 린트
  - 가져온 것(2026-11-26): DESIGN.md 초안에 `motion:` 토큰과 「움직임」「화면 글」 섹션(`src/scripts/design-md-parts.js`를 스킬 `recommend.mjs`와 사이트 /plan/이 같이 쓴다)
  - 다시 볼 곳: 릴리스, PR · 2026-12-28(0.5.0은 태그만 있고 릴리스는 0.4.0이라 태그를 본다)
- **Chrome Modern Web Guidance** — https://github.com/GoogleChrome/modern-web-guidance-src (Apache 2.0, Chrome·Edge·Firefox·MDN 팀이 관리, 문서 https://developer.chrome.com/docs/modern-web-guidance) · 2026-11-26 · ui-ux-pro-max 근거를 따라가 찾음. 폼 안내 셋(한글 조합 중 Enter, 입력 뒤 검증, 필수 칸)을 직접 읽음
  - 내용: 코딩 에이전트용 웹 플랫폼 안내. 폼(자동 채우기, 문자 인증번호, 입력 뒤 검증), 화면 동작(대화상자 닫기, 모달 뒤 스크롤 막기, 밀어서 지우기, 전환), 접근성·성능 갈래. 무엇을 고를지보다 어떻게 만들지(브라우저 기능)를 말한다
  - 가져온 것(2026-11-26): UX 기준 입력-13(한글 조합 중 Enter, 검사 「한글 조합 중 Enter로 보냄」), 입력-14(고치면 오류를 바로 지움)의 근거. 출처 주소는 `research/ux-rules.md`
  - 남은 것: 화면 동작 갈래(대화상자 닫기, 모달 뒤 스크롤)를 우리 「가벼운 메뉴 열기」·누구나-2 근거와 견주기
  - 다시 볼 곳: 저장소 커밋 기록 · 2026-12-28(폼 안내 #3828)
- **바뀐 게 없는 곳**(2026-11-06, 2026-11-26 다시 봐도 그대로): Vercel Web Interface Guidelines(https://github.com/vercel-labs/web-interface-guidelines, 마지막 2026-10-05), uxpatterns.dev(https://github.com/thedaviddias/ux-patterns-for-developers, MCP와 llms.txt가 있다. 라이선스 파일 종류 확인 필요), oh-my-design(사이트 작업뿐), supanova(https://github.com/uxjoseph/supanova-design-skill, 라이선스 표시 없음, 2026-03 뒤로 그대로)
- **다른 팀의 화면 제작 스킬** — 비공개라 이름·주소를 적지 않는다 · 2026-11-05
  - 가져온 것: 디자인 시스템 위에서 만들 때 값마다 출처 달기(`HANDOFF.md` 2026-11-05)

## 디자인 시스템

- **국내외 14곳** — 당근 SEED, KRDS, 원티드 Montage, 토스, Material, Apple, Fluent, Ant, Polaris, Carbon, Atlassian, Primer, GOV.UK(2026-10-29, 서브에이전트 셋이 공개 문서를 읽음), shadcn/ui(나중에 더함) · 2026-11-06 다시 봄
  - 정리: `design-systems/`(요약은 `design-systems/README.md`), 데이터는 `data/systems.json`
  - 가져온 것: 여러 곳이 같은 말을 하는 기준(로딩 1초, 토스트는 가벼운 성공만 등)을 근거로, 카탈로그 `/systems/`
  - 바뀐 것(2026-11-06 점검): Apple HIG에 터치 화면 Mac 지침(2026-10-28, 터치할 때 컨트롤을 키운다. 숫자 없음), Polaris 2.0 정식(2026-10-22). 우리 데이터에 빠진 AI 연결: Ant(MCP·에이전트 안내), Primer(`@primer/mcp`), Atlassian(llms.txt·MCP 얼리 액세스), 토스(MCP·Claude 플러그인), Polaris(Shopify Dev MCP), Montage(비공개 MCP)
  - 바뀐 것(2026-11-26 점검, 서브에이전트가 릴리스를 읽음): Carbon v11.121.0(2026-11-18, 진행 막대가 실패하면 「Loading」 대신 오류를 알리고 바쁨 상태를 푼다), Primer 38.45~38.47(로딩 중인 버튼이 초점을 잃지 않은 채 누를 수 없게, 움직임 줄이기면 로딩 깜빡임을 건너뜀), SEED(입력칸 단위를 sp로 바꿔 시스템 글자 크기를 따름), Apple(UI 키트만). GOV.UK·Polaris·Fluent·Ant·Montage·KRDS는 우리 패턴에 닿는 것 없음. 「불러오는 동안」 실패 처리와 로딩 버튼 초점은 아직 반영하지 않았다(`HANDOFF.md` 다음 할 일 16번)
  - 다시 볼 곳: 시스템마다 릴리스·새 소식 페이지(SEED·Ant·Carbon·Fluent·Primer·Montage는 GitHub 릴리스, GOV.UK https://design-system.service.gov.uk/community/whats-new/, Apple https://developer.apple.com/design/whats-new/, Polaris https://shopify.dev/changelog, KRDS https://github.com/KRDS-uiux/krds-uiux) · 2026-11-26. Material 블로그(스크립트로 그려 제목만), KRDS 공지(「0건」으로 나옴)는 이번에도 확인하지 못했다

## 실제 화면 레퍼런스

- **UIBOWL, Lazyweb, 찐망고 레퍼런스, Nicelydone, Mobbin, Refero, Page Flows** — 2026-10-26~29 · 2026-11-06 다시 봄
  - 정리: `SOURCES.md`(이용 조건과 링크), 찐망고는 `LEARNED.md` 3절
  - 가져온 것: Lazyweb 285장·찐망고 832장을 개인 참고용으로 받아 판정(`refs-private/`, 공개 안 함)
  - 바뀐 것(2026-11-06 점검): Lazyweb 약관 개정(2026-11-01, 대량 수집·체계적 재배포 금지, 업무 목적 전제), UIBOWL MCP 배너(조건은 Notion이라 못 읽음), Mobbin MCP(유료), 찐망고 446곳·2,154개
  - 바뀐 것(2026-11-26 점검): Lazyweb 약관·저작권 페이지 그대로. 찐망고 457곳·2,232개, MCP 연결 언급이 새로 보임(날짜 없음). Mobbin MCP는 Pro 이상·60초에 60번. Refero MCP는 유료·한 달 8,000번. Page Flows는 MCP 없음·분기 $39·연 $99. `SOURCES.md`에 반영
  - 다시 볼 곳: https://www.lazyweb.com/terms, https://www.lazyweb.com/copyright, https://uibowl.io, https://mobbin.com/mcp, https://ref.jjinmango.kr, https://doc.refero.design/mcp/getting-started, https://pageflows.com/pricing/ · 2026-11-26

## 사람들의 글과 영상

- **마디아 「UXUI 디자인」 재생목록 131편** — 2026-10-28 · 서브에이전트 여덟이 자막을 끝까지 읽음
  - 정리: `madia-uxui.md`, `LEARNED.md` 5절
- **AI로 화면을 만들고 고칠 때의 불만, 공개 글 약 130개**(국내 40, 해외 34, Threads 약 60) — 2026-11-03
  - 정리: `ai-design-posts.md`
  - 남은 것: 그 파일의 「남은 것」(랜딩 뼈대, 하드코딩 값). `HANDOFF.md` 12번
  - 다시 볼 곳: GeekNews·요즘IT·Threads 검색 · 2026-11-26(GeekNews에 D:bo 소개 글 하나, 아래 후보. 요즘IT 목록은 스크립트로 그려 못 읽음)

## 스킬을 시험해 본 공개 서비스

- **Money Kalkulačka, CareerConnect, R10 Reviewer**(Lovable·Bolt로 만든 오픈소스 앱) — 2026-10-30에 고르고 2026-11-02에 시험
  - 정리: `HANDOFF.md` 2026-11-02
- **pogomate.com** — 2026-11-02 · 메인과 대표 페이지, 데스크톱과 390px
  - 정리: `HANDOFF.md` 2026-11-02. 리뷰에서 나온 오판은 커밋 fd98f37에서 고쳤다

## UX 규칙의 틀

- **UX 규칙을 어떻게 잡나** — NN/g 휴리스틱·심각도, GOV.UK 서비스 기준·Design System, KRDS(필수·권장·우수, 자체 검증), Baymard, WCAG 2.2·WAI-ARIA APG, Apple·Material·Carbon·Polaris·Atlassian·Fluent·Primer, 토스·당근 SEED, 린트와 AI 에이전트용 규칙 · 2026-11-11 · 서브에이전트 둘이 공개 문서를 읽음(Material 3은 검색 요약만)
  - 정리: `research/ux-rules.md`
  - 가져온 것: 확인 창이 위험 버튼에 첫 초점을 두는 검사의 근거(APG, Carbon, Primer, NN/g). 규칙 15개(사고 위험·키보드와 초점·할 일이 보이나·누른 뒤·말)를 KRDS 식 수준(꼭·권장·확인)과 「한 문장 · 예외 · 눈으로 · 검사 · 근거」 칸으로 `data/ux.json`에 두고, 스킬 문서 `references/ux-basics.md`와 사이트 `/ux/`(규칙마다 나쁜 예·좋은 예 데모), `/llms.txt`가 같이 쓴다(2026-11-11). 근거 링크는 `research/ux-rules.md` 「출처 주소」에 적은 주소만 건다
  - 남은 것: 원문 주소가 없는 출처(Primer·Shopify를 묶어 부른 것, 토스 「해요체 필수」, 키보드-4(지금 누구나-4)의 Esc·버튼 순서 출처). KRDS 체크리스트 원문과 기본 패턴 「확인」「오류」 읽기
  - 다시 볼 곳: https://www.krds.go.kr/html/site/outline/outline_05.html (체크리스트), https://primer.style/accessibility/tools-and-resources/checklists/designer-checklist/ · 2026-11-11

- **UX 기준을 어떤 갈래로 모으나** — 해외(NN/g, Laws of UX, A11y Project, Primer, Vercel, Built for Shopify, GOV.UK·Carbon·Apple 패턴, deceptive.design, FTC, W3C COGA)와 국내(KRDS 기본·서비스 패턴, KWCAG 2.2, 고령자 금융앱 지침, 앱인토스, 당근 SEED, 공정위 다크패턴 기준) · 2026-11-11 · 서브에이전트 둘이 공개 자료를 읽음(공정위·KWCAG 신규 항목은 기사로만)
  - 정리: `research/ux-taxonomy.md`
  - 가져온 것: UX 기준을 다섯 묶음에서 아홉 묶음으로(사고 위험, 할 일이 보이나, 누른 뒤, 입력, 길과 뒤로 가기, 누구나(예전 키보드와 초점), 끼어들지 않기, 속이지 않기, 화면 글) 늘리고 규칙 15개를 52개로(2026-11-11, `data/ux.json`). 2026-11-12에 흐름 규칙을 더해 67개. 공정위 다크패턴 기준은 원문을 못 열어 근거에 「간접」으로 단다. 새 패턴 후보 8개 중 6개를 2026-11-12에 패턴으로 만들었다(아래 「새 패턴 여섯의 근거」). 로그인 권유·해지·탈퇴 경로는 UX 기준 방해-5·속임-5가 답 하나를 주니 패턴으로 만들지 않았다
  - 남은 것: 앱인토스 블로그(점수의 뜻)·출시 체크리스트 원문 주소, KRDS 디지털 포용·KWCAG 2.2 원문, KRDS 체크리스트 HWP, 공정위 가이드라인 원문 읽기
  - 다시 볼 곳: https://www.krds.go.kr/html/site/global/global_summary.html , https://www.deceptive.design/types , 공정위 보도자료 목록 · 2026-11-26(KRDS 기본 패턴 12개·deceptive.design 18종 그대로)

- **화면을 오가는 흐름의 UX** — 로그인·로그아웃, 가입·본인 확인, 결제·제출, 여러 단계 폼, 목록·필터, 모바일 오버레이, 링크로 들어오기, 여러 탭, 오프라인, 새로 고침. KRDS 로그인·신청·검색 서비스 패턴, GOV.UK·DfE·DWP, NN/g, Baymard, web.dev·MDN, Android·Apple, OWASP, WCAG, 앱인토스, 당근 Stackflow, Google 검색 「뒤로 가기 가로채기」 · 2026-11-11 · 서브에이전트 하나가 읽음
  - 정리: `research/ux-flows.md`
  - 가져온 것: `data/ux.json`에 흐름 규칙 10개(사고-5·6, 입력-6·7, 길-5~10)와 방해-3의 가로채기(O6). 데모는 `tools/ux-demos.mjs`의 흉내 낸 브라우저(주소 줄·기록 띠·뒤로·새로 고침)로 그린다. 겹치는 누른 뒤-2·4는 「그 자리에 이유」로 좁히고 적은 값 지키기는 입력-6으로 모았다(2026-11-11). 2026-11-12에 15개를 더 넣었다: 사고-7(두 탭 충돌 T2, 확인), 할 일-4(결과 없음 S5), 누른 뒤-5~9(완료 화면 P5, 시간이 지난 링크 D3, 저장 실패 되돌리기 N1, 한 번만 보일 안내 R3, 연결 끊김 N2), 입력-8~12(인증번호 칸 J2, 번호가 안 올 때 J3, 임시 저장 F4, 앞 답이 뒤를 바꿀 때 F5, 확인 화면 「변경」 P6), 길-11·12(뒤로 가기와 「이전」 F2, 다른 탭 로그아웃 T1), 방해-5(로그인 권유 L8). 누구나-8에 L6의 「끝나도 이어 쓰기」를 합쳤다. 인증번호 칸은 검사 「인증번호 칸 설정 빠짐」(`check-screen.mjs`)도 만들었다. S4(필터 기록)는 길-7 본문에 있다
  - 남은 것: 브라우저에서 흐름을 재는 스크립트(기록 수, 주소 쿼리, 스크롤, 재제출), L1·L2의 1차 출처. 넣지 않은 것: L2(로그인한 사람이 로그인 주소를 열 때), L7(소셜 로그인 돌아오기), O2·O3(시트 기록 정리·겹친 오버레이, 길-9 본문에 일부), O4(오버레이 안 입력, 입력-7과 닿음), O5(오버레이를 주소로, 확인), D2(알림으로 들어오기, 길-6·10과 닿음), R1(길-7과 겹침)
  - 바뀐 것(2026-11-26): Baymard 「Progress Indicators」(2026-11-12, https://baymard.com/blog/progress-indicator-ui-ux, 서브에이전트가 읽음). 단계를 다 보이고 끝낸 단계로 돌아갈 수 있게, 단계 상태를 색만으로 나누지 않기, 약 5초가 넘으면 문구를 바꾸기. 아직 반영하지 않았다(`HANDOFF.md` 다음 할 일 16번)
  - 다시 볼 곳: https://www.krds.go.kr/html/site/service/service_03_01.html , https://baymard.com/blog/back-button-expectations , https://baymard.com/blog · 2026-11-26

- **새 패턴 여섯의 근거** — 동의 받기, 권한 요청, 세션 만료 알림, 만족도 요청, 도움말 방식, 신청 뒤 진행 상태 · 2026-11-12 · 직접 원문을 읽음(Apple 문서 둘은 페이지를 스크립트로 그려 검색 요약으로만, 개인정보보호위원회 안내서는 법무법인 소식지로만 = 간접)
  - 읽은 곳: KRDS 기본 패턴 동의 https://www.krds.go.kr/html/site/global/global_03.html (모두 동의는 하나라도 풀면 풀림, [필수]·[선택], 동의 안 함), 도움 https://www.krds.go.kr/html/site/global/global_02.html (쉽고 익숙한 화면은 늘 보이는 도움말, 처음·복잡한 화면은 눌러서 여는 도움말, 자주 묻는 질문은 따로), 사용자 피드백 https://www.krds.go.kr/html/site/global/global_05.html (마친 뒤 아래쪽, 두 가지 평가로 시작, 추가 질문 3개까지, 건너뛰기), 모바일 알림 https://www.krds.go.kr/html/site/global/global_12.html , 서비스 패턴 로그인 https://www.krds.go.kr/html/site/service/service_03_01.html (만료 20초 전, 창에 연장·로그아웃, 하위 쪽 service_03_07), 신청 https://www.krds.go.kr/html/site/service/service_04_01.html · 신청 결과 확인 https://www.krds.go.kr/html/site/service/service_04_08.html (처리 단계 전체와 지금 단계, 내역·이력)
  - 읽은 곳(해외): Android 런타임 권한 요청 https://developer.android.com/training/permissions/requesting (쓰는 순간에, 이유 설명 화면, 두 번 거절하면 다시 묻지 못함, 거절을 존중하고 설정으로 조르지 않기), NN/g 「3 Design Considerations for Effective Mobile-App Permission Requests」(2019-04-28) https://www.nngroup.com/articles/permission-requests/ , Google Play 인앱 리뷰 https://developer.android.com/guide/playcore/in-app-review (앞에 묻지 않기, 버튼에 걸지 않기, 횟수 제한), Apple StoreKit https://developer.apple.com/documentation/storekit/requesting-app-store-reviews (365일에 세 번, 검색 요약), Apple HIG Ratings and reviews https://developer.apple.com/design/human-interface-guidelines/ratings-and-reviews (본문을 못 읽음), WCAG 2.2 2.2.1 이해 문서 https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html (공용 단말은 아직 있는지 묻고 20초), 3.2.6 이해 문서 https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html , DWP 세션 만료 https://design-system.dwp.gov.uk/patterns/manage-a-session-timeout (2분 전, 꼭 필요할 때만 끊기), GOV.UK 완료 화면 https://design-system.service.gov.uk/patterns/confirmation-pages/ · 연락처 https://design-system.service.gov.uk/patterns/contact-a-department-or-service-team/ · details https://design-system.service.gov.uk/components/details/ , NN/g 도움말 휴리스틱(2020-12-13) https://www.nngroup.com/articles/help-and-documentation/ , Baymard 주문 추적 https://baymard.com/blog/integrate-tracking-info (진행 막대, 사이트 안 배송 기록, 예상 날짜), 개인정보보호위원회 「알기 쉬운 개인정보 처리 동의 안내서」(2022-03, 간접 https://www.shinkim.com/kor/media/newsletter/1747 : 미리 체크 금지, 필요한 때에 필요한 만큼)
  - 가져온 것: `data/elements.json` 패턴 6개·방식 20개(쓰는 곳·피하는 곳 줄에 출처 이름), `data/systems.json` 패턴별 디자인 시스템 말(KRDS·GOV.UK 링크), 스킬 `references/extra-questions.md`(축에 없는 질문 여섯), `references/service-bundles.md`(묶음마다 새 패턴, 「공공·신청 서비스」 묶음)
  - 남은 것: Apple HIG 권한(Privacy)·평가 쪽 본문(스크립트로 그려 못 읽음). 이유 설명 화면을 Apple이 어떻게 보는지 확인하지 못했다. 개인정보보호위원회 안내서 원문. 실제 서비스 화면으로 방식마다 예시 찾기(지금 그림은 지어낸 것)
  - 다시 볼 곳: https://www.krds.go.kr/html/site/global/global_summary.html , https://developer.android.com/training/permissions/requesting · 2026-11-12

## 브라우저 지원

- **MDN browser-compat-data** — https://github.com/mdn/browser-compat-data (npm `@mdn/browser-compat-data` 8.1.14, 2026-12-17 데이터) · 2026-12-28 · 데이터 파일을 받아 기능마다 처음 지원한 버전을 뽑음
  - 정리: `.claude/skills/design-agent/scripts/css-support.mjs` `FEATURES`
  - 가져온 것: CSS·HTML 기능 32가지의 Chrome·Safari·Firefox·삼성 인터넷 최소 버전
  - 남은 것: 표에 없는 기능, 자바스크립트 API
  - 다시 볼 곳: 저장소 릴리스 · 2026-12-28

## 후보

2026-11-06 새로 찾기에서 나온 것. 원문(README·SKILL)을 읽었다. 「반영」은 같은 날 사용자가 골라 넣은 것, 「미룸」은 `HANDOFF.md` 다음 할 일 15번에 둔 것이다.

- **ai-design-check** — https://github.com/enmerasoftware/ai-design-check (MIT, 2026-10-28) · 규칙 141개 검사. AI 페이지 72개와 사람 사이트 34개를 같은 규칙으로 재서 둘을 가르는 규칙만 강하게 둔다(크림 바탕 AI 40%·사람 3%, 보라 그라데이션 AI 0%·사람 24%). 반영: 보라 그라데이션 「확인」으로 낮춤, 크림 알림에 숫자, 제목 앞 아이콘 상자·알약 배지·알약 버튼 검사
- **unslop** — https://github.com/heydamir/unslop (CC BY 4.0, 2026-10-29) · 고칠 곳 목록 → 방향 → 여백·색·아이콘·문구·글자·배치 순서로 한 겹씩. 괜찮으면 괜찮다고 말한다. 출처 표시 조건이 있다. 반영: 걸린 것이 없으면 「고칠 것 없음」 한 줄
- **Figma Specs와 디자인 시스템 가이드라인 글** — https://www.figma.com/blog/introducing-figma-specs/ (2026-10-15), https://www.figma.com/blog/how-to-put-your-design-system-to-work-with-the-figma-agent/ (2026-10-23) · 에이전트용 규칙을 「늘 지킬 것 / 예외 / 흔한 실수와 대신 할 것 / 비슷한 컴포넌트 고르는 기준」으로 나눈다. 반영: `design-rules.json` `guide`
- **designspec** — https://github.com/Eronred/designspec (MIT, 2026-10-31) · 코드에서 토큰을 뽑고, 지금 있는 위반은 기준선으로 두고 새 위반만 막는다. 미룸
- **dashboard-design-skill** — https://github.com/abdiraimov-otabek/dashboard-design-skill (MIT, 2026-10-20) · 지표 카드 아래 문장 0개, 작은 수의 변화율(1→0을 −100%로 쓰지 않기). 미룸
- **UXKIN** — https://github.com/uxkin/agent (저장소 MIT, 데이터 유료·재게시 금지, 조건 2026-10-07) · 실제 iOS 화면 MCP와 무료 스킬(ui-states 등)
- **unslop-skill** — https://github.com/SalvatoreCampagnese/unslop-skill (MIT, 2026-11-01) · 브랜드 팔레트와 허용 오차로 「누가 고른 색인가」 판정
- **Kill AI Slop** — https://github.com/yetone/kill-ai-slop (Apache 2.0, 2026-07-10) · AI 티 33가지를 한국어 포함 4개 언어로, 고치기 전·후 데모. 미룸
- 보고 뺀 것: 비공식 Mobbin MCP(라이선스 없음, Mobbin 조건과 부딪힘), 회사 160곳 DESIGN.md 모음(실제 회사 모양 흉내), 유료 책 규칙을 옮긴 스킬(권리 불분명), 너무 새거나 라이선스 없는 MCP 둘

## 후보(2026-11-26)

새로 찾기에서 나온 것. 서브에이전트가 README·SKILL.md를 읽었다(별 수와 날짜는 2026-11-26 GitHub API 값). 아직 아무것도 반영하지 않았다.

- **craft** — https://github.com/diego3g/craft (MIT, 2026-11-15) · DESIGN.md를 쓰고, 화면마다 상태 목록을 먼저 승인받은 뒤 그린다. 상태를 데이터·시스템·활동·사람·조작 다섯 묶음으로 나누고, 「다른 사람이 이미 처리함」「보는 사이 바뀜」처럼 우리 카탈로그에 없는 상황이 있다. design-agent가 그리기 전에 빠진 상황을 점검하는 데 쓸 수 있다
- **interaction-design-skills** — https://github.com/ans-4175/interaction-design-skills (MIT, 2026-11-15, 별 6) · 설계·검토·선택 세 갈래. 고르는 기준(주 과업, 사용자, 빈도, 무게, 플랫폼)이 우리 조건과 거의 같고, 「무엇이 바뀌면 추천이 바뀌나」「가장 싸게 확인하는 법」을 붙인다. 방식 추천에 더할 만하다
- **emilkowalski/skills `learn-taste`** — https://github.com/emilkowalski/skills (MIT, 2026-11-12에 추가) · 한 세션에서 사용자가 고친 것을 이유 붙은 규칙으로 바꾼다. 이유를 듣지 못했으면 「추정」으로 적고 확인받는다, 코드로 잡을 수 있으면 문장보다 검사로 남긴다. `LEARNED.md`·`cases.json` 운영에 맞다. 같은 저장소의 break-ui(최악의 데이터로 화면 깨 보기)도 참고
- **unslop-anything** — https://github.com/erkamyaman/unslop-anything (MIT, 2026-11-09) · 앱 리뷰 약 500만 건에서 불만을 세어 겉모양보다 불편을 먼저 본다. `package.json`으로 앱인지 웹인지 가려 같은 hover를 다르게 판정한다. 리뷰 원문은 공개하지 않아 숫자는 링크로만
- **charles-color-analysis** — https://github.com/LemonFace0309/charles-skills/tree/main/skills/design/charles-color-analysis (MIT) · 화면의 쓰임(포스터류·랜딩·앱·팔레트)마다 색 기준을 달리 둔다(앱 바탕 채도 상한, 본문·보조 글 대비). 스크린샷 분석이라 우리와 방식이 다르다
- **Agent with Figma Design System** — https://github.com/Tuzibaobaobai/Agent-with-Figma-Design-System (MIT, 2026-11-04) · 컴포넌트를 「있는 것 → 변형 → 새로 제안」 순서로 고르고, 하드코딩 값의 개수는 줄어들기만 하게 막는다(위 designspec 기준선과 같은 생각)
- **D:bo** — GeekNews 소개 글 https://news.hada.io/topic?id=37112 (2026-11-13) · 질문 15개로 개인 디자인 기준을 받아 AI 도구에 넘긴다. 원문 못 봄, 라이선스 모름
- 보고 뺀 것: 남의 화면을 복제하는 도구, 실제 회사 캡처 모음, 라이선스가 「All Rights Reserved」인 것, 이미 있는 검사기와 겹치는 것(규칙 72개짜리 검사기, 대비·팔레트 MCP), 서비스 가입이 있어야 도는 것, 스타일 묶음
- 못 읽은 것: Owl-Listener/designer-skills(MIT, 별 약 3.5천, 2026-11-19 마지막 push), GitHub 검색어 넷(로그인 없는 API 한도), Figma 블로그 새 글 둘(2026-11-20·23, 제목만)

## 후보(2026-12-28)

GitHub에서 별이 많은 디자인 스킬을 찾았다. 검색어 15개와 주제 6개로 454개를 모으고, 디자인과 관련 있고 별 300개 이상인 102개에서 우리 일과 겹치는 13곳을 골라 서브에이전트가 원문을 일부씩 읽었다. 별 수는 그날 API 값이고, 별 준 사람 목록은 볼 수 없어 진위는 모른다. 사용자가 고른 1~5번을 같은 날 반영했다(5번의 「초점이 가도 오류색 유지」는 빼고). 6~9번도 같은 날 이어서 넣었다.

반영 후보(우리 문서와 스크립트를 다시 찾아 없거나 일부만 있는 것을 확인했다):

1. **반영** — 후기·수치·로고·인증은 받은 것만 쓰고, 없으면 「채울 곳」으로 둔다 — anti-slop. 넣기 전에는 「근거 없는 큰 숫자」 검사와 `on-system.md`의 토큰만 있다
2. **반영** — 만든 화면의 버튼과 링크를 모두 눌러 결과를 남긴다. 빈 링크(`href="#"`) 검사 — anti-slop, oil-ui. 넣기 전에는 리뷰에만 「눌러 본다」가 있다
3. **반영** — 늦게 온 글꼴·이미지·데이터로 누르려던 것이 밀리지 않는다. 깨진 그림·크기 없는 그림 검사 — emilkowalski `fix-layout-shift`, oil-ui
4. **반영** — DESIGN.md를 규격 0.5.0에 맞춘다. `layout:`은 규격에 없는 키라 내보낼 때 버려질 수 있고, 「움직임」「화면 글」은 규격의 섹션 이름으로 읽히지 않는다 — 규격 문서와 린터 소스를 읽고 판단했다. 린터는 돌리지 않았다
5. **반영** — 로그인 칸의 `autocomplete` 값(username, current-password, new-password), 초점이 가도 오류색 유지 — modern-web-guidance, jakubkrehel
6. **반영** — hover·focus 때의 대비, 삭제 버튼이 주 버튼 색인지 — ux-ui-agent-skills
7. **반영** — 끝나지 않는 로딩(지연 안내, 시간 초과, 다시 시도 한도) — open-design. 10초가 넘으면 얼마나 됐는지 보이라는 것은 NN/g에 있고, 몇 초에서 끊을지는 정해진 값을 찾지 못했다
8. **반영** — 한 일을 끝내는 데 누르는 횟수·칸·화면을 세어 고치기 전후를 견준다 — product-engineer-skills
9. **반영** — 줄여 쓴 숫자는 올림하지 않는다, 아주 작은 수의 변화는 % 대신 이전 값 — dashboard-design-skill. 직접 뒷받침하는 원문을 찾지 못해 우리 규칙(「확인」)으로 두고, 목표·한도처럼 선이 있는 수로 좁혔다

읽은 곳:

- **ui-skills** — https://github.com/ibelick/ui-skills (MIT, 별 12,749) · 지적마다 기준·닿는 화면·고치는 법을 증명하고 못 하면 뺀다. 실행 중에 원격 스킬을 받아 따르는 구조라 그대로 쓰지 않는다
- **anti-slop** — https://github.com/miqdadbadjuber/anti-slop (MIT, 11,977) · 규칙 40개. 줄표 금지처럼 절대적인 규칙은 우리와 맞지 않는다
- **oil-ui** — https://github.com/oil-oil/oil-ui (MIT, 4,923) · 첫 화면을 작게 줄여 3초 보기, 「무엇이 보이면 다 된 것인가」를 먼저 적기
- **antialgorithm** — https://github.com/mankidev/antialgorithm (MIT, 2,524) · 기본값을 먼저 말하고 피한다. 난수로 방향을 뽑는 것은 조건으로 고르는 우리와 반대다
- **designer-skills** — https://github.com/Owl-Listener/designer-skills (MIT, 3,814) · 열 개 남짓만 읽음. 평가 문제에 「그럴듯하지만 얕은 답」을 가르는 함정을 둔다
- **ai-design-skills** — https://github.com/elayadesign/ai-design-skills (MIT, 18,002) · 랜딩과 Figma 스킬. 두 스킬끼리 값이 어긋나고 근거가 없다. 가져올 것 없음
- **product-engineer-skills** — https://github.com/Trystan-SA/product-engineer-skills (MIT, 2,095) · 흐름 비용 세기, 토큰 사용률
- **ux-ui-agent-skills** — https://github.com/plugin87/ux-ui-agent-skills (MIT, 3,366) · 검사 52개 중 일부만 읽음. 상태별 대비, 잰 파일의 해시 남기기
- **platform-design-skills** — https://github.com/ehmo/platform-design-skills (MIT, 728) · 네이티브 앱을 다룰 때 참고. 일부만 읽음
- **tinte** — https://github.com/Railly/tinte (MIT, 642) · 토큰을 우회한 색을 파일과 줄로 찾는다. 같은 날 만든 `check-tokens.mjs`와 같은 일이다
- **stitch-skills** — https://github.com/google-labs-code/stitch-skills (Apache 2.0, 19,100) · 코드나 주소에서 DESIGN.md를 거꾸로 뽑는다. 긁어 온 글은 지시가 아니라 데이터로 다룬다
- **open-design** — https://github.com/nexu-io/open-design (Apache 2.0, 113,762) · 스킬 171개 중 규칙 문서 몇 개만 읽음. 규칙마다 「자동 검사함 / 안내만」을 구분한다
- **huashu-design** — https://github.com/alchaincyf/huashu-design (MIT, 32,929) · 깨진 그림·큰 빈 상자·잘린 제목 검사. 교훈을 관찰 → 재현 → 문서 → 검사 순으로 올린다

## 새로 찾을 곳

- GitHub: anthropics/skills, 「design skill」「ui skill」「DESIGN.md」「design tokens agent」「ai slop」 검색, 별이 빠르게 느는 저장소
- 스킬 목록 사이트: skills.sh, Claude 플러그인 마켓플레이스, awesome-claude-design-skills 같은 모음(원본 찾는 입구로만)
- Anthropic·Claude 공식: anthropic.com/news, claude.com/blog, Claude Code 릴리스 노트
- 다른 AI 디자인 도구의 공식 글: Figma 블로그(Make, Specs, MCP), v0, Lovable, Google Stitch
- 국내 글: GeekNews(news.hada.io), 요즘IT, 브런치, Threads 「AI 디자인」「클로드 디자인」
- 화면 레퍼런스: Lazyweb(MCP), Mobbin, Refero, Page Flows, UIBOWL, UXKIN의 새 기능과 이용 조건

## 점검 기록

- 2026-12-28: 별이 많은 GitHub 저장소를 찾고(위 「후보(2026-12-28)」), 이미 본 저장소의 바뀐 것을 봤다. 웹 출처·디자인 시스템·레퍼런스 사이트는 보지 않았다. ko-design-md는 새 커밋이 있는 것만 확인하고 내용은 못 봤다. 반영한 것 — 후보 1~5번(지어낸 사실 금지, 모두 눌러 보기, 밀림·깨진 그림·빈 링크 검사, DESIGN.md 규격 0.5.0, 로그인 자동 채우기) 이어서 6~9번(올렸을 때·초점 때의 대비, 주 버튼 색 지우기, 끝나지 않는 로딩, 품 세기, 줄여 쓴 숫자)
- 2026-11-26: 두 번째 점검. GitHub 저장소는 직접, 웹 출처와 새로 찾기는 서브에이전트 둘이 봤다. 반영한 것 — DESIGN.md 「움직임」「화면 글」(규격 합쳐짐), UX 기준 입력-13~15와 검사 「한글 조합 중 Enter로 보냄」, 검사 「금액이 두 줄로 갈림」(브라우저), `SOURCES.md` 사실 고치기. 미룬 것은 `HANDOFF.md` 다음 할 일 16번. 못 연 곳: Material 블로그, KRDS 공지, UIBOWL MCP 조건(Notion), 요즘IT 목록, GeekNews 검색
- 2026-11-06: 반영한 것 — 사실 고치기(SOURCES, systems.json AI 연결, Apple·Polaris), 새 검사 넷, 숨김 버그, 기준 세기·「고칠 것 없음」·적용 범위·규칙 네 갈래. 자세한 것은 `HANDOFF.md` 2026-11-06(오후)
- 2026-11-06: 목록을 처음 만들고 첫 점검을 했다(기존 도구·스킬 14곳, 디자인 시스템 14곳, 레퍼런스 사이트 7곳, 새로 찾기). 못 연 곳: UIBOWL MCP 안내(Notion), Mobbin 약관(403), Refero 약관 본문, Atlassian 「with AI」, Material 블로그, KRDS 공지
