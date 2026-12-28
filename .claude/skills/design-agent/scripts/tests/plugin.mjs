// 플러그인으로 깔린 모양을 흉내 내 돌려 본다. run.mjs가 전체를 돌릴 때 부른다
// Claude Code는 플러그인 폴더만 복사하고, 같은 저장소 안을 가리키는 링크는 내용으로 바꾼다
// (code.claude.com/docs/en/plugins/host-marketplace.md 「Share files within a marketplace with symlinks」, 2026-12-28 확인)
import { readFileSync, readdirSync, realpathSync, cpSync, mkdtempSync, mkdirSync, rmSync, existsSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';

// 저장소의 다른 곳을 가리켜도 되는 링크. 여기 없는 것(screens/ 등)이 플러그인에 딸려 가면 실패한다
const LINKS = { 'data': 'data', 'scripts/design-md-parts.js': 'src/scripts/design-md-parts.js' };
const SEL = ['--sel', 'platform=mobile,skill=occasional,device=personal,content=photo'];

export function checkPlugin(repo) {
  const problems = [];
  const entry = JSON.parse(readFileSync(join(repo, '.claude-plugin', 'marketplace.json'), 'utf8')).plugins.find(p => p.name === 'design-agent');
  const src = join(repo, entry.source);

  const links = {};
  for (const e of readdirSync(src, { recursive: true, withFileTypes: true })) {
    if (!e.isSymbolicLink() || /(^|\/)node_modules(\/|$)/.test(relative(src, e.parentPath))) continue;
    links[relative(src, join(e.parentPath, e.name))] = relative(realpathSync(repo), realpathSync(join(e.parentPath, e.name)));
  }
  if (JSON.stringify(Object.entries(links).sort()) !== JSON.stringify(Object.entries(LINKS).sort())) problems.push(`저장소를 가리키는 링크가 정한 것과 다르다: ${JSON.stringify(links)}`);

  const ver = f => JSON.parse(readFileSync(f, 'utf8')).packages['node_modules/jsdom'].version;
  const [a, b] = [ver(join(repo, 'package-lock.json')), ver(join(src, 'package-lock.json'))];
  if (a !== b) problems.push(`jsdom 버전이 저장소(${a})와 플러그인(${b})에서 다르다`);

  const tmp = mkdtempSync(join(tmpdir(), 'design-agent-plugin-'));
  try {
    const dir = join(tmp, 'plugin'), cwd = join(tmp, 'service');
    mkdirSync(cwd);
    cpSync(src, dir, { recursive: true, dereference: true, filter: p => !/\/(node_modules|tests\/out)$/.test(p) });
    symlinkSync(dir, join(tmp, 'link'));
    const run = (script, args, code, has, base = dir) => {
      const r = spawnSync(process.execPath, [join(base, 'scripts', script), ...args], { cwd, encoding: 'utf8' });
      const out = r.stdout + r.stderr;
      if (r.status !== code || !out.includes(has)) problems.push(`${script} ${args[0]}: 끝 코드 ${r.status}(기대 ${code}), 「${has}」 ${out.includes(has) ? '있음' : '없음'}\n${out.slice(0, 400)}`);
      return out;
    };
    const page = join(dir, 'examples', 'shop-list', 'index.html');
    run('recommend.mjs', [...SEL, '--patterns', 'loading'], 0, '불러오는 동안');
    run('recommend.mjs', [...SEL, '--design-md', '--picks', 'loading=skeleton'], 0, '## Motion');
    run('component.mjs', ['바텀시트'], 0, 'giting.kr/menu/ui-menu/bottom-sheet');
    run('params.mjs', SEL, 0, 'window.__designCond');
    run('params.mjs', SEL, 0, 'window.__designCond', join(tmp, 'link'));
    run('css-support.mjs', ['--browsers', 'chrome=92', join(dir, 'scripts', 'fixtures', 'old-browser.scss')], 1, 'dvh·svh·lvh');
    for (const [s, args] of [['check-screen.mjs', [page]], ['check-visual.mjs', [page]], ['compare-pages.mjs', [page, page]], ['check-tokens.mjs', ['--tokens', join(dir, 'scripts', 'fixtures', 'tokens.css'), page]]]) {
      const out = run(s, args, 2, 'jsdom이 없어');
      if (out.trim().split('\n').length !== 1) problems.push(`${s}: jsdom이 없을 때 한 줄로 알리지 않는다\n${out.slice(0, 400)}`);
    }
    if (readdirSync(cwd).length) problems.push(`현재 폴더에 파일이 생겼다: ${readdirSync(cwd).join(', ')}`);
    if (existsSync(join(dir, 'node_modules'))) problems.push('검사가 묻지 않고 node_modules를 만들었다');
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  return problems;
}
