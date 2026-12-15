// Статическая сборка для GitHub Pages (без сервера).
// Временно убирает серверные маршруты (API, sitemap, robots), собирает out/ и возвращает всё на место.
// На своём домене сайт индексируется: robots.txt и sitemap.xml собираются из готовых страниц.
// Под адресом github.io/<репозиторий> индексация закрыта (noindex на каждой странице).
import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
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
      SITE_INDEXABLE: domain ? 'true' : 'false',
      NEXT_PUBLIC_YM_ID: process.env.NEXT_PUBLIC_YM_ID ?? '',
    },
  });
  writeFileSync('out/.nojekyll', '');
  if (domain) {
    writeFileSync('out/CNAME', `${domain}\n`);
    writeSeoFiles(`https://${domain}`);
  } else writeFileSync('out/robots.txt', 'User-agent: *\nDisallow: /\n');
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

// robots.txt и sitemap.xml: все собранные страницы, кроме 404 и страниц с noindex.
function writeSeoFiles(siteUrl) {
  const pages = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) {
        if (!name.startsWith('_next') && !name.startsWith('__next')) walk(full);
      } else if (name === 'index.html') {
        const html = readFileSync(full, 'utf8');
        if (/<meta name="robots" content="[^"]*noindex/.test(html)) continue;
        const rel = relative('out', dir).split(sep).join('/');
        // документы открыты для поиска, но в карте сайта не нужны
        if (['privacy', 'cookies', 'soglasie-na-obrabotku-personalnyh-dannyh'].includes(rel)) continue;
        pages.push(rel ? `/${rel}/` : '/');
      }
    }
  };
  walk('out');
  pages.sort((a, b) => (a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b)));
  const today = new Date().toISOString().slice(0, 10);
  const prio = (p) => (p === '/' ? '1.0' : p.startsWith('/uslugi/') || p.startsWith('/napravleniya/') || p === '/rayony/' ? '0.8' : '0.5');
  const urls = pages.map((p) => `  <url><loc>${siteUrl}${encodeURI(p)}</loc><lastmod>${today}</lastmod><priority>${prio(p)}</priority></url>`);
  writeFileSync('out/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
  writeFileSync(
    'out/robots.txt',
    [
      'User-agent: *',
      'Allow: /',
      // метки рекламы не создают дубли страниц в Яндексе
      'Clean-param: utm_source&utm_medium&utm_campaign&utm_content&utm_term&yclid&ysclid&gclid&obratno',
      '',
      `Sitemap: ${siteUrl}/sitemap.xml`,
      '',
    ].join('\n'),
  );
  console.log(`sitemap.xml: ${pages.length} страниц`);
}
