import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import type { Country, StatIndicatorId } from './types';
import { FRAMEWORKS } from './data/frameworks';
import { getEntity } from './utils/countryUtils';
import { Navbar } from './components/Navbar';
import { FrameworkView } from './components/FrameworkView';
import { CompareView } from './components/CompareView';
import { CountryListView } from './components/CountryListView';
import { StatsView } from './components/StatsView';
import { CountryProfileModal } from './components/CountryProfileModal';
import { Globe, ExternalLink, CheckCircle2 } from 'lucide-react';
import { LanguageProvider } from './context/LanguageProvider';
import { useLanguage } from './context/LanguageContext';
import { useAppRouter } from './hooks/useAppRouter';

const CREATOR_GITHUB_URL = 'https://github.com/m03k0103';
const PORTAL_URL = 'https://sibw.dev';

function AppContent() {
  const { t } = useLanguage();
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  // ルーティング・URL・ブラウザ履歴同期フック
  const {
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
  } = useAppRouter();

  const modalCountry = useMemo<Country | null>(() => {
    if (!selectedCountryCode) return null;
    return (getEntity(selectedCountryCode) as Country | undefined) ?? null;
  }, [selectedCountryCode]);

  const handleSelectCountry = useCallback(
    (country: Country) => {
      handleSelectCountryCode(country.alpha3);
    },
    [handleSelectCountryCode]
  );

  const showShareToast = useCallback(() => {
    setToastVisible(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const sisterTools = [
    {
      name: 'Giin',
      url: 'https://giin.sibw.dev/',
      desc: t('sisterGiinDesc'),
    },
    {
      name: 'PMHub',
      url: 'https://pmhub.sibw.dev/',
      desc: t('sisterPmhubDesc'),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans antialiased">
      {/* ナビゲーションバー */}
      <Navbar
        currentMode={currentMode}
        onModeChange={handleModeChange}
        onSelectCountry={handleSelectCountry}
        onSelectFramework={handleSelectFramework}
        onShareCopied={showShareToast}
      />

      {/* メインコンテンツ */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {currentMode === 'framework' && (
          <FrameworkView
            selectedFramework={selectedFramework}
            onSelectFramework={handleSelectFramework}
            onSelectCountry={handleSelectCountry}
            selectedCountryAlpha3={modalCountry?.alpha3}
            selectedYear={frameworkYear}
            onYearChange={handleFrameworkYearChange}
            activeTab={frameworkTab}
            onTabChange={handleFrameworkTabChange}
          />
        )}

        {currentMode === 'compare' && (
          <CompareView
            onSelectCountry={handleSelectCountry}
            selectedCountryAlpha3={modalCountry?.alpha3}
            frameworkAId={compareAId}
            frameworkBId={compareBId}
            onCompareChange={handleCompareChange}
          />
        )}

        {currentMode === 'stats' && (
          <StatsView
            onSelectCountry={handleSelectCountry}
            selectedCountryAlpha3={modalCountry?.alpha3}
            activeIndicator={statsIndicator}
            selectedFrameworkId={statsFrameworkId}
            onIndicatorChange={(ind: StatIndicatorId) => handleStatsChange(ind, statsFrameworkId)}
            onFrameworkChange={(fwId: string) => handleStatsChange(statsIndicator, fwId)}
          />
        )}

        {currentMode === 'country' && (
          <CountryListView onSelectCountry={handleSelectCountry} />
        )}
      </main>

      {/* 国詳細プロファイルモーダル */}
      <CountryProfileModal
        country={modalCountry}
        onClose={() => handleSelectCountryCode(null)}
        onSelectFramework={handleSelectFramework}
        onShareCopied={showShareToast}
      />

      {/* URLコピー完了トースト通知 */}
      {toastVisible && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold shadow-lg border border-slate-700/80"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{t('shareUrlCopied')}</span>
        </div>
      )}

      {/* フッター */}
      <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 py-6 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-500 shrink-0" />
                <span>{t('rights')}</span>
              </span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="inline-flex items-center gap-1">
                <span>{t('footerCreator')}:</span>
                <a
                  href={CREATOR_GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <span>m03k0103</span>
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </a>
              </span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <a
                href={PORTAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <span>sibw.dev</span>
                <ExternalLink className="w-3 h-3 opacity-70" />
              </a>
            </div>

            <div className="flex items-center gap-6 tabular-nums">
              <span>
                {t('footerRecorded')}: {FRAMEWORKS.length}
              </span>
            </div>
          </div>

          <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1.5 text-[11px] text-slate-400 dark:text-slate-500">
            <span className="font-medium text-slate-500 dark:text-slate-400">
              {t('footerSisterTools')}:
            </span>
            {sisterTools.map((tool) => (
              <a
                key={tool.name}
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                title={tool.desc}
                className="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <span className="font-semibold text-slate-600 dark:text-slate-300">{tool.name}</span>
                <span className="hidden sm:inline">（{tool.desc}）</span>
                <ExternalLink className="w-2.5 h-2.5 opacity-70 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

export default App;
