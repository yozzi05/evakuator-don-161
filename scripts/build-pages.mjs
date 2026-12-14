// Статическая сборка для GitHub Pages (без сервера).
// Временно убирает серверные маршруты (API, sitemap, robots), собирает out/ и возвращает всё на место.
// Индексация закрыта метатегом robots noindex на каждой странице (SITE_INDEXABLE не задан).
import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const repo = process.env.PAGES_REPO || 'evakuator-don-161';
const owner = process.env.PAGES_OWNER || 'yozzi05';
// Свой домен (эвакуатор-дон.рф в punycode). PAGES_DOMAIN="" — сборка под адрес github.io/<репозиторий>.
const domain = process.env.PAGES_DOMAIN ?? 'xn----7sbagn7ayfcruk0k.xn--p1ai';
const moved = ['src/app/api', 'src/app/sitemap.ts', 'src/app/robots.ts'];
const stash = '.pages-stash';

rmSync('out', { recursive: true, force: true });
mkdirSync(stash, { recursive: true });
moved.forEach((p, i) => existsSync(p) && renameSync(p, `${stash}/${i}`));
try {
  execSync('npx next build', {
    stdio: 'inherit',
    env: {
      ...process.env,
      STATIC_EXPORT: 'true',
      NEXT_PUBLIC_STATIC_EXPORT: 'true',
      NEXT_PUBLIC_BASE_PATH: domain ? '' : `/${repo}`,
      NEXT_PUBLIC_SITE_URL: domain ? `https://${domain}` : `https://${owner}.github.io/${repo}`,
    },
  });
  writeFileSync('out/.nojekyll', '');
  if (domain) writeFileSync('out/CNAME', `${domain}\n`);
  flattenSegments('out');
} finally {
  moved.forEach((p, i) => existsSync(`${stash}/${i}`) && renameSync(`${stash}/${i}`, p));
  rmSync(stash, { recursive: true, force: true });
}

// Next кладёт сегменты предзагрузки во вложенные папки (__next.uslugi/m4-don/__PAGE__.txt),
// а браузер запрашивает их одним именем через точку (__next.uslugi.m4-don.__PAGE__.txt).
// Статический хостинг не делает такой подмены — копируем файлы под ожидаемыми именами.
function flattenSegments(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (!statSync(full).isDirectory()) continue;
    if (name.startsWith('__next.')) copyFlat(full, dir);
    else flattenSegments(full);
  }
}
function copyFlat(segDir, parent) {
  for (const name of readdirSync(segDir)) {
    const full = join(segDir, name);
    if (statSync(full).isDirectory()) copyFlat(full, parent);
    else copyFileSync(full, join(parent, relative(parent, full).split(sep).join('.')));
  }
}
