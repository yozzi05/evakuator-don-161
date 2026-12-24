// Архив для обычного хостинга (Apache): npm run build:hosting → sait-dlya-hostinga.zip
// Содержимое архива распаковывается в корень сайта (public_html или www).
// Счётчик и реквизиты берутся из переменных репозитория GitHub, как и при публикации.
import { execSync } from 'node:child_process';
import { copyFileSync, rmSync } from 'node:fs';

const vars = Object.fromEntries(JSON.parse(execSync('gh variable list --json name,value', { encoding: 'utf8' })).map((v) => [v.name, v.value]));
for (const k of ['YM_ID', 'OPERATOR_LEGAL_NAME', 'OPERATOR_INN', 'OPERATOR_OGRN']) if (!vars[k]) throw new Error(`Нет переменной ${k}`);

execSync('npm run build:pages', { stdio: 'inherit', env: { ...process.env, ...vars, NEXT_PUBLIC_YM_ID: vars.YM_ID } });
rmSync('out/CNAME', { force: true });
rmSync('out/.nojekyll', { force: true });
copyFileSync('hosting/.htaccess', 'out/.htaccess');
rmSync('sait-dlya-hostinga.zip', { force: true });
execSync('python -c "import shutil; shutil.make_archive(\'sait-dlya-hostinga\', \'zip\', \'out\')"', { stdio: 'inherit' });
