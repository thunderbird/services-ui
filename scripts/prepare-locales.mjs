import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = 'https://github.com/thunderbird/thundermail-l10n';
const checkout = process.argv[2] ?? process.env.SERVICES_UI_L10N_PATH;
const cache = fileURLToPath(new URL('../.cache/thundermail-l10n', import.meta.url));
const source = checkout ? resolve(checkout) : cache;
const gitEnv = { ...process.env };
delete gitEnv.GIT_DIR;
delete gitEnv.GIT_WORK_TREE;
delete gitEnv.GIT_COMMON_DIR;

if (!checkout && !existsSync(source)) {
  mkdirSync(dirname(source), { recursive: true });
  execFileSync('git', ['clone', '--depth', '1', '--branch', 'main', `${repo}.git`, source], {
    env: gitEnv,
    stdio: 'inherit',
  });
}

const gitDir = resolve(source, '.git');
if (existsSync(gitDir)) {
  const sha = execFileSync('git', ['--git-dir', gitDir, 'rev-parse', 'HEAD'], {
    encoding: 'utf8',
    env: gitEnv,
  }).trim();
  console.log(`Using thundermail-l10n commit ${sha}`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `Translation catalogs from [\`${sha}\`](${repo}/commit/${sha}).\n`);
  }
}

const catalogs = {};
for (const locale of ['de', 'fr', 'it', 'ja']) {
  const path = resolve(source, locale, 'services-ui/messages.json');
  const catalog = JSON.parse(readFileSync(path, 'utf8'));
  if (!catalog || typeof catalog !== 'object' || Array.isArray(catalog)) {
    throw new Error(`Expected a message object in ${path}`);
  }
  catalogs[locale] = catalog;
}

const destination = new URL('../src/locales/generated.json', import.meta.url);
writeFileSync(destination, JSON.stringify(catalogs));
