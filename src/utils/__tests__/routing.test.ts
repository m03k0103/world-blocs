import { describe, it, expect } from 'vitest';
import {
  DEFAULT_MAX_YEAR,
  parseRouteFromUrl,
  getTargetUrl,
  formatFrameworkSlug,
} from '../routing';
import { findFramework } from '../frameworkUtils';
import { resolveDynamicOgp, isSocialCrawler } from '../../../functions/ogpMeta';

describe('routing', () => {
  const base = '';

  it('parses root path as framework home', () => {
    const res = parseRouteFromUrl(base, '/', '', '');
    expect(res.mode).toBe('framework');
    expect(res.framework).toBeNull();
  });

  it('parses framework path /{ACRONYM} and legacy /world-blocs/{ACRONYM}', () => {
    const res = parseRouteFromUrl(base, '/NATO', '', '');
    expect(res.mode).toBe('framework');
    expect(res.framework?.id).toBe('nato');

    const resLegacy = parseRouteFromUrl(base, '/world-blocs/NATO', '', '');
    expect(resLegacy.mode).toBe('framework');
    expect(resLegacy.framework?.id).toBe('nato');
  });

  it('parses stats and countries paths', () => {
    expect(parseRouteFromUrl(base, '/stats', '', '').mode).toBe('stats');
    expect(parseRouteFromUrl(base, '/countries', '', '').mode).toBe('country');
    expect(parseRouteFromUrl(base, '/country', '', '').mode).toBe('country');
  });

  it('parses compare paths with two segments or combined -vs- slug', () => {
    const res1 = parseRouteFromUrl(base, '/compare/NATO/EU', '', '');
    expect(res1.mode).toBe('compare');
    expect(res1.compareA?.id).toBe('nato');
    expect(res1.compareB?.id).toBe('eu');

    const res2 = parseRouteFromUrl(base, '/compare/G7-vs-BRICS', '', '');
    expect(res2.mode).toBe('compare');
    expect(res2.compareA?.id).toBe('g7');
    expect(res2.compareB?.id).toBe('brics');
  });

  it('parses query parameter fallbacks', () => {
    const resCompare = parseRouteFromUrl(base, '/', '?mode=compare&a=g7&b=brics', '');
    expect(resCompare.mode).toBe('compare');
    expect(resCompare.compareA?.id).toBe('g7');
    expect(resCompare.compareB?.id).toBe('brics');

    const resFw = parseRouteFromUrl(base, '/', '?f=asean', '');
    expect(resFw.mode).toBe('framework');
    expect(resFw.framework?.id).toBe('asean');
  });

  it('parses hash fallbacks', () => {
    const resHashCompare = parseRouteFromUrl(base, '/', '', '#/compare/NATO/EU');
    expect(resHashCompare.mode).toBe('compare');
    expect(resHashCompare.compareA?.id).toBe('nato');
    expect(resHashCompare.compareB?.id).toBe('eu');

    const resHashFw = parseRouteFromUrl(base, '/', '', '#/G20');
    expect(resHashFw.mode).toBe('framework');
    expect(resHashFw.framework?.id).toBe('g20');
  });

  it('builds root-relative target URLs correctly via getTargetUrl', () => {
    const nato = findFramework('nato')!;
    const eu = findFramework('eu')!;

    expect(getTargetUrl(base, 'stats', null, null, null)).toBe('/stats');
    expect(getTargetUrl(base, 'country', null, null, null)).toBe('/countries');
    expect(getTargetUrl(base, 'framework', null, null, null)).toBe('/');
    expect(getTargetUrl(base, 'framework', nato, null, null)).toBe(
      `/${formatFrameworkSlug(nato)}`
    );
    expect(getTargetUrl(base, 'compare', null, null, null)).toBe('/compare');
    expect(getTargetUrl(base, 'compare', null, nato, null)).toBe(
      `/compare/${formatFrameworkSlug(nato)}`
    );
    expect(getTargetUrl(base, 'compare', null, nato, eu)).toBe(
      `/compare/${formatFrameworkSlug(nato)}/${formatFrameworkSlug(eu)}`
    );
  });

  it('parses deep-link query parameters (country, indicator, f, year, tab)', () => {
    const resFw = parseRouteFromUrl(base, '/NATO', '?year=1999&tab=table&country=jpn', '');
    expect(resFw.mode).toBe('framework');
    expect(resFw.framework?.id).toBe('nato');
    expect(resFw.frameworkYear).toBe(1999);
    expect(resFw.frameworkTab).toBe('table');
    expect(resFw.countryCode).toBe('JPN');

    const resStats = parseRouteFromUrl(
      base,
      '/stats',
      '?indicator=income_level&f=g20&country=usa',
      ''
    );
    expect(resStats.mode).toBe('stats');
    expect(resStats.statsIndicator).toBe('income_level');
    expect(resStats.statsFrameworkId).toBe('g20');
    expect(resStats.countryCode).toBe('USA');

    const resQueryFallback = parseRouteFromUrl(
      base,
      '/',
      '?mode=stats&indicator=gdp&f=g7&country=EUR',
      ''
    );
    expect(resQueryFallback.mode).toBe('stats');
    expect(resQueryFallback.statsIndicator).toBe('gdp');
    expect(resQueryFallback.statsFrameworkId).toBe('g7');
    expect(resQueryFallback.countryCode).toBe('EUR');
  });

  it('ignores invalid deep-link parameter values safely', () => {
    const res = parseRouteFromUrl(
      base,
      '/stats',
      '?indicator=unknown_ind&country=INVALID999&year=9999&tab=other',
      ''
    );
    expect(res.statsIndicator).toBe('population');
    expect(res.countryCode).toBeNull();
    expect(res.frameworkYear).toBeNull();
    expect(res.frameworkTab).toBe('map');
  });

  it('builds URLs with non-default options and omits defaults via getTargetUrl', () => {
    const nato = findFramework('nato')!;

    expect(
      getTargetUrl(base, 'framework', nato, null, null, {
        frameworkYear: 1999,
        frameworkTab: 'table',
        countryCode: 'POL',
      })
    ).toBe('/NATO?year=1999&tab=table&country=POL');

    // Default year (2026) and default tab ('map') are omitted
    expect(
      getTargetUrl(base, 'framework', nato, null, null, {
        frameworkYear: DEFAULT_MAX_YEAR,
        frameworkTab: 'map',
      })
    ).toBe('/NATO');

    expect(
      getTargetUrl(base, 'stats', null, null, null, {
        statsIndicator: 'income_level',
        statsFrameworkId: 'g20',
        countryCode: 'JPN',
      })
    ).toBe('/stats?indicator=income_level&f=g20&country=JPN');

    // Default stats options are omitted
    expect(
      getTargetUrl(base, 'stats', null, null, null, {
        statsIndicator: 'population',
        statsFrameworkId: 'all',
      })
    ).toBe('/stats');
  });

  it('resolves dynamic OGP metadata and detects social crawlers', () => {
    expect(isSocialCrawler('Twitterbot/1.0')).toBe(true);
    expect(isSocialCrawler('facebookexternalhit/1.1')).toBe(true);
    expect(isSocialCrawler('Mozilla/5.0 Chrome/120.0.0.0')).toBe(false);

    const ogpDefault = resolveDynamicOgp(new URL('https://blocs.sibw.dev/'));
    expect(ogpDefault.isDefault).toBe(true);

    const ogpNato = resolveDynamicOgp(
      new URL('https://blocs.sibw.dev/NATO?year=1999&country=JPN')
    );
    expect(ogpNato.isDefault).toBe(false);
    expect(ogpNato.title).toContain('NATO');
    expect(ogpNato.title).toContain('北大西洋条約機構');
    expect(ogpNato.title).toContain('1999年時点');
    expect(ogpNato.title).toContain('日本');

    const ogpStats = resolveDynamicOgp(
      new URL('https://blocs.sibw.dev/stats?indicator=income_level&f=g20')
    );
    expect(ogpStats.isDefault).toBe(false);
    expect(ogpStats.title).toContain('所得水準別分類');
    expect(ogpStats.title).toContain('G20');
  });
});
