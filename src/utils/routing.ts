import type { ViewMode, Framework, StatIndicatorId } from '../types';
import { findFramework, normalizeFrameworkKey } from './frameworkUtils';
import { getEntity } from './countryUtils';

export const DEFAULT_MAX_YEAR = 2026;

export const VALID_STAT_INDICATORS: readonly StatIndicatorId[] = [
  'population',
  'gdp',
  'gdp_per_capita',
  'gender_gap',
  'income_level',
];

// 文字列を正規化して比較（後方互換）
export function normalizeKey(str: string): string {
  return normalizeFrameworkKey(str);
}

// 枠組み特定ヘルパーは frameworkUtils に一元化（完全後方互換 re-export）
export { findFramework };

// URL用スラッグの生成（スペースをハイフンに変換）
export function formatFrameworkSlug(f: Framework): string {
  return encodeURIComponent(f.acronym.replace(/\s+/g, '-'));
}

export interface ParsedRoute {
  mode: ViewMode;
  framework: Framework | null;
  compareA: Framework | null;
  compareB: Framework | null;
  countryCode: string | null;
  statsIndicator: StatIndicatorId;
  statsFrameworkId: string;
  frameworkYear: number | null;
  frameworkTab: 'map' | 'table';
}

export interface TargetUrlOptions {
  countryCode?: string | null;
  statsIndicator?: StatIndicatorId;
  statsFrameworkId?: string;
  frameworkYear?: number | null;
  frameworkTab?: 'map' | 'table';
}

function parseDetailParams(params: URLSearchParams) {
  const rawCountry = (params.get('country') || params.get('c') || '').trim().toUpperCase();
  const resolvedEntity = rawCountry ? getEntity(rawCountry) : undefined;
  const countryCode = resolvedEntity ? resolvedEntity.alpha3 : null;

  const rawIndicator = (params.get('indicator') || params.get('ind') || '').trim() as StatIndicatorId;
  const statsIndicator: StatIndicatorId = VALID_STAT_INDICATORS.includes(rawIndicator)
    ? rawIndicator
    : 'population';

  const rawFrameworkFilter = (params.get('f') || params.get('framework') || '').trim();
  const matchedFilterFw =
    rawFrameworkFilter && rawFrameworkFilter.toLowerCase() !== 'all'
      ? findFramework(rawFrameworkFilter)
      : null;
  const statsFrameworkId = matchedFilterFw ? matchedFilterFw.id : 'all';

  const rawYear = (params.get('year') || params.get('y') || '').trim();
  const parsedYear = rawYear ? Number.parseInt(rawYear, 10) : NaN;
  const frameworkYear =
    Number.isInteger(parsedYear) && parsedYear >= 1900 && parsedYear <= DEFAULT_MAX_YEAR
      ? parsedYear
      : null;

  const rawTab = (params.get('tab') || '').trim().toLowerCase();
  const frameworkTab: 'map' | 'table' = rawTab === 'table' ? 'table' : 'map';

  return {
    countryCode,
    statsIndicator,
    statsFrameworkId,
    frameworkYear,
    frameworkTab,
  };
}

// URLからルート情報（mode, framework, compareA, compareB, 詳細切り口パラメータ）を特定するパーサー
export function parseRouteFromUrl(
  basePath: string,
  pathnameArg?: string,
  searchArg?: string,
  hashArg?: string
): ParsedRoute {
  const rawSearch = searchArg ?? (typeof window !== 'undefined' ? window.location.search : '');
  const params = new URLSearchParams(rawSearch);
  const detail = parseDetailParams(params);

  // 1. パス解析
  const rawPathname =
    pathnameArg ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const pathname = decodeURIComponent(rawPathname);
  let relativePath = pathname;
  if (basePath && basePath !== '.' && relativePath.toLowerCase().startsWith(basePath.toLowerCase())) {
    relativePath = relativePath.slice(basePath.length);
  }
  const segments = relativePath.split('/').filter(Boolean);
  if (segments.length > 0 && segments[0].toLowerCase() === 'world-blocs') {
    segments.shift();
  }

  // 1-0. 統計マップパス: /stats
  if (segments.length > 0 && segments[0].toLowerCase() === 'stats') {
    return {
      mode: 'stats',
      framework: null,
      compareA: null,
      compareB: null,
      countryCode: detail.countryCode,
      statsIndicator: detail.statsIndicator,
      statsFrameworkId: detail.statsFrameworkId,
      frameworkYear: null,
      frameworkTab: 'map',
    };
  }

  // 1-1. 掛け合わせ比較パス: /compare/...
  if (segments.length > 0 && segments[0].toLowerCase() === 'compare') {
    let compA: Framework | null = null;
    let compB: Framework | null = null;
    if (segments.length >= 3) {
      compA = findFramework(segments[1]);
      compB = findFramework(segments[2]);
    } else if (segments.length === 2) {
      // /compare/A-vs-B や /compare/AxB
      const combined = segments[1];
      const vsMatch = combined.split(/-vs-|x/i);
      if (vsMatch.length === 2) {
        compA = findFramework(vsMatch[0]);
        compB = findFramework(vsMatch[1]);
      } else {
        compA = findFramework(combined);
      }
    }

    return {
      mode: 'compare',
      framework: null,
      compareA: compA,
      compareB: compB,
      countryCode: detail.countryCode,
      statsIndicator: 'population',
      statsFrameworkId: 'all',
      frameworkYear: null,
      frameworkTab: 'map',
    };
  }

  // 1-2. 国一覧パス: /countries または /country
  if (
    segments.length > 0 &&
    (segments[0].toLowerCase() === 'countries' || segments[0].toLowerCase() === 'country')
  ) {
    return {
      mode: 'country',
      framework: null,
      compareA: null,
      compareB: null,
      countryCode: detail.countryCode,
      statsIndicator: 'population',
      statsFrameworkId: 'all',
      frameworkYear: null,
      frameworkTab: 'map',
    };
  }

  // 1-3. 枠組み個別パス: /{ACRONYM}（例: /NATO, /Pax-Silica）
  if (segments.length > 0 && segments[0] !== 'index.html') {
    const matched = findFramework(segments[0]);
    if (matched) {
      return {
        mode: 'framework',
        framework: matched,
        compareA: null,
        compareB: null,
        countryCode: detail.countryCode,
        statsIndicator: 'population',
        statsFrameworkId: 'all',
        frameworkYear: detail.frameworkYear,
        frameworkTab: detail.frameworkTab,
      };
    }
  }

  // 2. クエリパラメータフォールバック
  const rawTabParam = (params.get('tab') || '').trim().toLowerCase();
  const qMode = (
    params.get('mode') ||
    (rawTabParam !== 'map' && rawTabParam !== 'table' ? rawTabParam : '')
  )
    .trim()
    .toLowerCase();
  const qCompare = params.get('compare');
  const qParamA = params.get('a');
  const qParamB = params.get('b');
  const qFramework = params.get('f') || params.get('framework');

  if (qMode === 'compare' || qCompare || qParamA || qParamB) {
    let compA: Framework | null = null;
    let compB: Framework | null = null;

    if (qCompare) {
      const parts = qCompare.split(',');
      if (parts[0]) compA = findFramework(parts[0]);
      if (parts[1]) compB = findFramework(parts[1]);
    }
    if (qParamA) compA = findFramework(qParamA);
    if (qParamB) compB = findFramework(qParamB);

    return {
      mode: 'compare',
      framework: null,
      compareA: compA,
      compareB: compB,
      countryCode: detail.countryCode,
      statsIndicator: 'population',
      statsFrameworkId: 'all',
      frameworkYear: null,
      frameworkTab: 'map',
    };
  }

  if (qMode === 'stats') {
    return {
      mode: 'stats',
      framework: null,
      compareA: null,
      compareB: null,
      countryCode: detail.countryCode,
      statsIndicator: detail.statsIndicator,
      statsFrameworkId: detail.statsFrameworkId,
      frameworkYear: null,
      frameworkTab: 'map',
    };
  }

  if (qMode === 'country' || qMode === 'countries') {
    return {
      mode: 'country',
      framework: null,
      compareA: null,
      compareB: null,
      countryCode: detail.countryCode,
      statsIndicator: 'population',
      statsFrameworkId: 'all',
      frameworkYear: null,
      frameworkTab: 'map',
    };
  }

  if (qFramework) {
    const matched = findFramework(qFramework);
    if (matched) {
      return {
        mode: 'framework',
        framework: matched,
        compareA: null,
        compareB: null,
        countryCode: detail.countryCode,
        statsIndicator: 'population',
        statsFrameworkId: 'all',
        frameworkYear: detail.frameworkYear,
        frameworkTab: detail.frameworkTab,
      };
    }
  }

  // 3. ハッシュフォールバック: #/compare/... や #/NATO
  const rawHash = hashArg ?? (typeof window !== 'undefined' ? window.location.hash : '');
  const hashVal = rawHash.replace(/^#\/?/, '');
  if (hashVal) {
    const hashSegments = hashVal.split('/').filter(Boolean);
    if (hashSegments.length > 0 && hashSegments[0].toLowerCase() === 'compare') {
      const compA = hashSegments[1] ? findFramework(hashSegments[1]) : null;
      const compB = hashSegments[2] ? findFramework(hashSegments[2]) : null;
      return {
        mode: 'compare',
        framework: null,
        compareA: compA,
        compareB: compB,
        countryCode: detail.countryCode,
        statsIndicator: 'population',
        statsFrameworkId: 'all',
        frameworkYear: null,
        frameworkTab: 'map',
      };
    }
    if (hashSegments.length > 0 && hashSegments[0].toLowerCase() === 'stats') {
      return {
        mode: 'stats',
        framework: null,
        compareA: null,
        compareB: null,
        countryCode: detail.countryCode,
        statsIndicator: detail.statsIndicator,
        statsFrameworkId: detail.statsFrameworkId,
        frameworkYear: null,
        frameworkTab: 'map',
      };
    }
    if (hashSegments.length > 0) {
      const matched = findFramework(hashSegments[0]);
      if (matched) {
        return {
          mode: 'framework',
          framework: matched,
          compareA: null,
          compareB: null,
          countryCode: detail.countryCode,
          statsIndicator: 'population',
          statsFrameworkId: 'all',
          frameworkYear: detail.frameworkYear,
          frameworkTab: detail.frameworkTab,
        };
      }
    }
  }

  // デフォルト: 枠組み未選択（ホーム画面）
  return {
    mode: 'framework',
    framework: null,
    compareA: null,
    compareB: null,
    countryCode: detail.countryCode,
    statsIndicator: 'population',
    statsFrameworkId: 'all',
    frameworkYear: null,
    frameworkTab: 'map',
  };
}

// 状態から目標URLを生成するヘルパー
export function getTargetUrl(
  basePath: string,
  mode: ViewMode,
  framework: Framework | null,
  compA: Framework | null,
  compB: Framework | null,
  options?: TargetUrlOptions
): string {
  let pathUrl = `${basePath}/`;

  if (mode === 'stats') {
    pathUrl = `${basePath}/stats`;
  } else if (mode === 'compare') {
    if (compA && compB) {
      pathUrl = `${basePath}/compare/${formatFrameworkSlug(compA)}/${formatFrameworkSlug(compB)}`;
    } else if (compA) {
      pathUrl = `${basePath}/compare/${formatFrameworkSlug(compA)}`;
    } else {
      pathUrl = `${basePath}/compare`;
    }
  } else if (mode === 'country') {
    pathUrl = `${basePath}/countries`;
  } else if (framework) {
    pathUrl = `${basePath}/${formatFrameworkSlug(framework)}`;
  }

  if (!options) {
    return pathUrl;
  }

  const query = new URLSearchParams();
  if (mode === 'stats') {
    if (options.statsIndicator && options.statsIndicator !== 'population') {
      query.set('indicator', options.statsIndicator);
    }
    if (options.statsFrameworkId && options.statsFrameworkId !== 'all') {
      query.set('f', options.statsFrameworkId);
    }
  } else if (mode === 'framework' && framework) {
    if (
      options.frameworkYear != null &&
      options.frameworkYear !== DEFAULT_MAX_YEAR
    ) {
      query.set('year', String(options.frameworkYear));
    }
    if (options.frameworkTab === 'table') {
      query.set('tab', 'table');
    }
  }

  if (options.countryCode) {
    query.set('country', options.countryCode);
  }

  const qs = query.toString();
  return qs ? `${pathUrl}?${qs}` : pathUrl;
}
