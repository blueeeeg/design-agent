// 화면을 읽는 검사(check-screen, check-visual, check-tokens, compare-pages)만 jsdom을 쓴다. 없으면 스택 오류 대신 할 일을 알리고 2로 끝낸다. 여기서 설치하지 않는다
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export async function loadJsdom() {
  try { return await import('jsdom'); } catch (e) {
    if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e;
    const skill = dirname(dirname(fileURLToPath(import.meta.url)));
    console.error(`jsdom이 없어 이 검사를 돌리지 못했습니다. 사용자에게 물어본 뒤 npm ci --prefix "${skill}" 를 한 번 실행하고 다시 돌리세요(스킬 폴더에만 설치되고 서비스 저장소는 그대로입니다).`);
    process.exit(2);
  }
}
