import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const source = process.argv[2];
if (!source) {
  throw new Error('Usage: pnpm run l10n:prepare <thundermail-l10n checkout>');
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
