import { describe, it, expect, afterEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import StandardFooter from '@/patterns/StandardFooter.vue';

// Mounted without the vue-i18n plugin on purpose, to match a consumer app that doesn't have it installed
describe('StandardFooter', () => {
  let wrapper;

  const contributeToThisSiteUrl = 'https://example.org/contribute';

  afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
    vi.unstubAllGlobals();
  });

  it('renders the copyright text without a global vue-i18n instance', () => {
    wrapper = mount(StandardFooter, {
      propsData: { contributeToThisSiteUrl },
    });

    const copyright = wrapper.find('.mozilla-navigation-content p');
    expect(copyright.exists()).toBe(true);
    expect(wrapper.find('i18n-t').exists()).toBe(false);

    const text = copyright.text();
    expect(text).toContain(new Date().getFullYear().toString());
    expect(text).not.toContain('footer.');
  });

  it.each([
    ['the page declares English', 'en', 'en', 'en'],
    ['the page declares German', 'de', 'de', 'de'],
    ['the page omits its language', null, 'de', 'de'],
    ['the page has a malformed language tag', 'en_US', 'de', 'de'],
    ['there is no catalog for the page language', 'xx', 'xx', 'en'],
  ])('renders the copyright when %s', async (_, pageLanguage, locale, catalogLocale) => {
    const html = document.documentElement;
    const previousLanguage = html.getAttribute('lang');
    if (pageLanguage === null) {
      html.removeAttribute('lang');
    } else {
      html.lang = pageLanguage;
    }
    vi.stubGlobal('navigator', { language: 'de-DE' });
    vi.resetModules();

    try {
      const { i18n } = await import('@/composable/i18n');
      const { default: LocalizedFooter } = await import('@/patterns/StandardFooter.vue');
      wrapper = mount(LocalizedFooter, {
        propsData: { contributeToThisSiteUrl },
      });

      const copyright = wrapper.find('.mozilla-navigation-content p');
      const text = copyright.text();
      expect(i18n.te('footer.copywrite', catalogLocale), `Missing ${catalogLocale} footer copyright`).toBe(true);
      expect(i18n.locale.value).toBe(locale);
      const year = String(new Date().getFullYear());
      const expected = i18n.t('footer.copywrite', { currentYear: year }, { locale: catalogLocale });
      expect(text).toBe(expected.trim());
      expect(text).toContain(year);
      expect(text).toContain('Thunderbird Technologies Corporation');
      expect(text).not.toContain('MZLA');
      expect(copyright.findAll('a')).toHaveLength(0);
    } finally {
      if (previousLanguage === null) {
        html.removeAttribute('lang');
      } else {
        html.lang = previousLanguage;
      }
    }
  });
});
