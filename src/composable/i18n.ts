// init localization
import { createI18n, type Composer, type I18n } from 'vue-i18n';

// language source files
import en from '@/locales/en.json';

const [importedCatalogs] = Object.values(
  import.meta.glob<Record<string, typeof en>>('../locales/generated.json', {
    eager: true,
    import: 'default',
  }),
);
const messages = {
  ...importedCatalogs,
  en,
};

function canonicalLocale(language?: string): string | undefined {
  const tag = language?.trim();
  if (!tag) {
    return undefined;
  }

  try {
    return Intl.getCanonicalLocales(tag)[0];
  } catch {
    return undefined;
  }
}

const locale = canonicalLocale(globalThis.document?.documentElement?.lang)
  ?? canonicalLocale(globalThis.navigator?.language)?.split('-')[0]
  ?? 'en';
const instance: I18n<typeof messages, Record<string, never>, Record<string, never>, string, false> = createI18n({
  legacy: false,
  globalInjection: true,
  locale,
  fallbackLocale: 'en',
  messages,
});

export default instance;
export const i18n: Composer<typeof messages, Record<string, never>, Record<string, never>, string> = instance.global;
export const t: Composer<typeof messages, Record<string, never>, Record<string, never>, string>['t'] = i18n.t;
