import { useState, useEffect, useCallback } from 'react';
import type { ViewMode, Framework, StatIndicatorId } from '../types';
import { findFramework } from '../utils/frameworkUtils';
import { getEntity } from '../utils/countryUtils';
import { STAT_INDICATORS } from '../data/statIndicators';
import {
  DEFAULT_MAX_YEAR,
  parseRouteFromUrl,
  getTargetUrl,
  type TargetUrlOptions,
} from '../utils/routing';

export interface AppRouterState {
  basePath: string;
  currentMode: ViewMode;
  selectedFramework: Framework | null;
  compareAId: string;
  compareBId: string;
  selectedCountryCode: string | null;
  statsIndicator: StatIndicatorId;
  statsFrameworkId: string;
  frameworkYear: number;
  frameworkTab: 'map' | 'table';
  handleSelectFramework: (framework: Framework | null) => void;
  handleCompareChange: (aId: string, bId: string) => void;
  handleModeChange: (mode: ViewMode) => void;
  handleSelectCountryCode: (code: string | null) => void;
  handleStatsChange: (indicator: StatIndicatorId, frameworkId: string) => void;
  handleFrameworkYearChange: (year: number) => void;
  handleFrameworkTabChange: (tab: 'map' | 'table') => void;
}

export function useAppRouter(): AppRouterState {
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');

  const [initialRoute] = useState(() => parseRouteFromUrl(basePath));
  const [currentMode, setCurrentMode] = useState<ViewMode>(initialRoute.mode);
  const [selectedFramework, setSelectedFramework] = useState<Framework | null>(
    initialRoute.framework
  );
  const [compareAId, setCompareAId] = useState<string>(initialRoute.compareA?.id || '');
  const [compareBId, setCompareBId] = useState<string>(initialRoute.compareB?.id || '');
  const [selectedCountryCode, setSelectedCountryCode] = useState<string | null>(
    initialRoute.countryCode
  );
  const [statsIndicator, setStatsIndicator] = useState<StatIndicatorId>(
    initialRoute.statsIndicator
  );
  const [statsFrameworkId, setStatsFrameworkId] = useState<string>(
    initialRoute.statsFrameworkId
  );
  const [frameworkYear, setFrameworkYear] = useState<number>(
    initialRoute.frameworkYear ?? DEFAULT_MAX_YEAR
  );
  const [frameworkTab, setFrameworkTab] = useState<'map' | 'table'>(initialRoute.frameworkTab);

  const syncHistory = useCallback(
    (
      mode: ViewMode,
      framework: Framework | null,
      aId: string,
      bId: string,
      opts: TargetUrlOptions,
      replace = false
    ) => {
      const fA = aId ? findFramework(aId) : null;
      const fB = bId ? findFramework(bId) : null;
      const targetUrl = getTargetUrl(basePath, mode, framework, fA, fB, opts);
      const currentFullUrl = window.location.pathname + window.location.search;
      if (currentFullUrl !== targetUrl) {
        if (replace) {
          window.history.replaceState({ mode }, '', targetUrl);
        } else {
          window.history.pushState({ mode }, '', targetUrl);
        }
      }
    },
    [basePath]
  );

  // 枠組み変更時のURL同期ハンドラ
  const handleSelectFramework = useCallback(
    (framework: Framework | null) => {
      setSelectedFramework(framework);
      setCurrentMode('framework');
      setFrameworkYear(DEFAULT_MAX_YEAR);
      setFrameworkTab('map');

      syncHistory('framework', framework, compareAId, compareBId, {
        countryCode: selectedCountryCode,
        frameworkYear: DEFAULT_MAX_YEAR,
        frameworkTab: 'map',
      });
    },
    [compareAId, compareBId, selectedCountryCode, syncHistory]
  );

  // 掛け合わせ比較変更時のURL同期ハンドラ
  const handleCompareChange = useCallback(
    (aId: string, bId: string) => {
      setCompareAId(aId);
      setCompareBId(bId);
      setCurrentMode('compare');

      syncHistory('compare', null, aId, bId, {
        countryCode: selectedCountryCode,
      });
    },
    [selectedCountryCode, syncHistory]
  );

  // モード切替ハンドラ
  const handleModeChange = useCallback(
    (mode: ViewMode) => {
      setCurrentMode(mode);

      syncHistory(mode, selectedFramework, compareAId, compareBId, {
        countryCode: selectedCountryCode,
        statsIndicator,
        statsFrameworkId,
        frameworkYear,
        frameworkTab,
      });
    },
    [
      selectedFramework,
      compareAId,
      compareBId,
      selectedCountryCode,
      statsIndicator,
      statsFrameworkId,
      frameworkYear,
      frameworkTab,
      syncHistory,
    ]
  );

  // 国プロファイルモーダル選択時のURL同期ハンドラ
  const handleSelectCountryCode = useCallback(
    (code: string | null) => {
      setSelectedCountryCode(code);

      syncHistory(currentMode, selectedFramework, compareAId, compareBId, {
        countryCode: code,
        statsIndicator,
        statsFrameworkId,
        frameworkYear,
        frameworkTab,
      });
    },
    [
      currentMode,
      selectedFramework,
      compareAId,
      compareBId,
      statsIndicator,
      statsFrameworkId,
      frameworkYear,
      frameworkTab,
      syncHistory,
    ]
  );

  // 統計マップ（指標・対象枠組み）変更時のURL同期ハンドラ
  const handleStatsChange = useCallback(
    (indicator: StatIndicatorId, frameworkId: string) => {
      setStatsIndicator(indicator);
      setStatsFrameworkId(frameworkId);
      setCurrentMode('stats');

      syncHistory('stats', null, compareAId, compareBId, {
        countryCode: selectedCountryCode,
        statsIndicator: indicator,
        statsFrameworkId: frameworkId,
      });
    },
    [compareAId, compareBId, selectedCountryCode, syncHistory]
  );

  // 枠組みタイムライン年変更時のURL同期ハンドラ（スライダー操作のため replaceState）
  const handleFrameworkYearChange = useCallback(
    (year: number) => {
      setFrameworkYear(year);
      if (currentMode === 'framework' && selectedFramework) {
        syncHistory(
          'framework',
          selectedFramework,
          compareAId,
          compareBId,
          {
            countryCode: selectedCountryCode,
            frameworkYear: year,
            frameworkTab,
          },
          true
        );
      }
    },
    [
      currentMode,
      selectedFramework,
      compareAId,
      compareBId,
      selectedCountryCode,
      frameworkTab,
      syncHistory,
    ]
  );

  // 枠組み表示タブ（地図 / テーブル）変更時のURL同期ハンドラ
  const handleFrameworkTabChange = useCallback(
    (tab: 'map' | 'table') => {
      setFrameworkTab(tab);
      if (currentMode === 'framework' && selectedFramework) {
        syncHistory('framework', selectedFramework, compareAId, compareBId, {
          countryCode: selectedCountryCode,
          frameworkYear,
          frameworkTab: tab,
        });
      }
    },
    [
      currentMode,
      selectedFramework,
      compareAId,
      compareBId,
      selectedCountryCode,
      frameworkYear,
      syncHistory,
    ]
  );

  // ブラウザの戻る・進むボタン（popstate）対応
  useEffect(() => {
    const handlePopState = () => {
      const route = parseRouteFromUrl(basePath);
      setCurrentMode(route.mode);
      setSelectedFramework(route.framework);
      setCompareAId(route.compareA?.id || '');
      setCompareBId(route.compareB?.id || '');
      setSelectedCountryCode(route.countryCode);
      setStatsIndicator(route.statsIndicator);
      setStatsFrameworkId(route.statsFrameworkId);
      setFrameworkYear(route.frameworkYear ?? DEFAULT_MAX_YEAR);
      setFrameworkTab(route.frameworkTab);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [basePath]);

  // 初回ロード時、URLを正規化
  useEffect(() => {
    const route = parseRouteFromUrl(basePath);
    const normalizedUrl = getTargetUrl(
      basePath,
      route.mode,
      route.framework,
      route.compareA,
      route.compareB,
      {
        countryCode: route.countryCode,
        statsIndicator: route.statsIndicator,
        statsFrameworkId: route.statsFrameworkId,
        frameworkYear: route.frameworkYear,
        frameworkTab: route.frameworkTab,
      }
    );
    const currentFullUrl = window.location.pathname + window.location.search;
    if (
      currentFullUrl.toLowerCase() !== normalizedUrl.toLowerCase() &&
      window.location.pathname !== `${basePath}/` &&
      window.location.pathname !== `${basePath}`
    ) {
      window.history.replaceState({ mode: route.mode }, '', normalizedUrl);
    }
  }, [basePath]);

  // 表示中の切り口に応じてドキュメントタイトルを動的更新
  useEffect(() => {
    const baseTitle = 'World Blocs | 国際関係・同盟・条約データベース';
    const countryEntity = selectedCountryCode ? getEntity(selectedCountryCode) : undefined;
    const countrySuffix = countryEntity ? ` - ${countryEntity.nameJa}` : '';

    if (currentMode === 'stats') {
      const indMeta = STAT_INDICATORS[statsIndicator];
      const fw = statsFrameworkId !== 'all' ? findFramework(statsFrameworkId) : null;
      const fwPart = fw ? ` (${fw.acronym})` : '';
      document.title = `統計マップ: ${indMeta.nameJa}${fwPart}${countrySuffix} | World Blocs`;
      return;
    }

    if (currentMode === 'compare') {
      const fA = compareAId ? findFramework(compareAId) : null;
      const fB = compareBId ? findFramework(compareBId) : null;
      if (fA && fB) {
        document.title = `${fA.acronym} × ${fB.acronym} 比較${countrySuffix} | World Blocs`;
      } else {
        document.title = `枠組み比較${countrySuffix} | World Blocs`;
      }
      return;
    }

    if (currentMode === 'country') {
      document.title = `国・地域一覧${countrySuffix} | World Blocs`;
      return;
    }

    if (selectedFramework) {
      const yearPart =
        frameworkYear !== DEFAULT_MAX_YEAR ? ` (${frameworkYear}年)` : '';
      document.title = `${selectedFramework.acronym} (${selectedFramework.nameJa})${yearPart}${countrySuffix} | World Blocs`;
      return;
    }

    document.title = countryEntity
      ? `${countryEntity.nameJa} (${countryEntity.alpha3}) | World Blocs`
      : baseTitle;
  }, [
    currentMode,
    selectedFramework,
    compareAId,
    compareBId,
    selectedCountryCode,
    statsIndicator,
    statsFrameworkId,
    frameworkYear,
  ]);

  return {
    basePath,
    currentMode,
    selectedFramework,
    compareAId,
    compareBId,
    selectedCountryCode,
    statsIndicator,
    statsFrameworkId,
    frameworkYear,
    frameworkTab,
    handleSelectFramework,
    handleCompareChange,
    handleModeChange,
    handleSelectCountryCode,
    handleStatsChange,
    handleFrameworkYearChange,
    handleFrameworkTabChange,
  };
}
