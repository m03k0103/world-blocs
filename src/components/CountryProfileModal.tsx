import React, { useMemo, useEffect } from 'react';
import type { Country, Framework } from '../types';
import { FRAMEWORKS, CATEGORY_LABELS, STATUS_LABELS } from '../data/frameworks';
import { COUNTRY_STATS, formatStatValue, INCOME_LEVEL_CONFIG } from '../data/countryStats';
import { HISTORICAL_ENTITY_BY_ALPHA3 } from '../data/countries';
import { X, Award, History, Users, DollarSign, TrendingUp, Sparkles, Landmark } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { getMembershipDateDetail, getEffectiveMembershipYear, formatDateString } from '../utils/date';
import { ShareUrlButton } from './ShareUrlButton';

interface CountryProfileModalProps {
  country: Country | null;
  onClose: () => void;
  onSelectFramework: (framework: Framework) => void;
  onShareCopied?: () => void;
}

export const CountryProfileModal: React.FC<CountryProfileModalProps> = ({
  country,
  onClose,
  onSelectFramework,
  onShareCopied,
}) => {
  const { t, language } = useLanguage();

  // Escapeキー押下でモーダルを閉じる
  useEffect(() => {
    if (!country) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [country, onClose]);

  const historical = country ? HISTORICAL_ENTITY_BY_ALPHA3[country.alpha3] : undefined;

  // この国が参加している全枠組みを取得
  const joinedFrameworks = useMemo(() => {
    if (!country) return [];
    const list: (Framework['members'][number] & { framework: Framework })[] = [];

    FRAMEWORKS.forEach((f) => {
      const mem = f.members.find((m) => m.countryCode === country.alpha3);
      if (mem) {
        list.push({
          ...mem,
          framework: f,
        });
      }
    });

    // 加盟年順にソート
    return list.sort((a, b) => {
      const ya = getEffectiveMembershipYear(a) ?? 9999;
      const yb = getEffectiveMembershipYear(b) ?? 9999;
      return ya - yb;
    });
  }, [country]);

  // カテゴリ別にグルーピング
  const groupedByCategory = useMemo(() => {
    const map = new Map<string, typeof joinedFrameworks>();
    joinedFrameworks.forEach((item) => {
      const cat = item.framework.category;
      if (!map.has(cat)) {
        map.set(cat, []);
      }
      map.get(cat)!.push(item);
    });
    return map;
  }, [joinedFrameworks]);

  if (!country) return null;

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={language === 'ja' ? '国・地域詳細プロフィール' : 'Country profile'}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* モーダルヘッダー */}
        <div className="p-6 bg-gradient-to-r from-slate-900 to-indigo-950 text-white relative flex items-start justify-between">
          <div className="flex items-center gap-4">
            <span className="text-5xl">{country.flagEmoji || '🌐'}</span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs px-2 py-0.5 rounded-full bg-white/20 text-slate-200 font-medium">
                  {country.region}
                </span>
                <span className="text-xs font-mono text-slate-300">
                  ISO: {country.alpha3} / {country.numeric}
                </span>
                {historical && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/30 text-amber-200 border border-amber-400/40 font-semibold inline-flex items-center gap-1">
                    <History className="w-3 h-3" />
                    {language === 'ja' ? '歴史的国家' : 'Historical State'}
                    {historical.period.end && ` (〜${formatDateString(historical.period.end, language)})`}
                  </span>
                )}
              </div>
              <h2 className="text-2xl sm:text-3xl font-black mt-1">
                {language === 'en' ? country.nameEn : country.nameJa}
              </h2>
              <div className="text-sm text-slate-300 font-medium">
                {language === 'en' ? country.nameJa : country.nameEn}
              </div>
              {historical && (
                <div className="mt-2 text-xs bg-amber-950/70 border border-amber-500/30 text-amber-200 p-2.5 rounded-xl leading-relaxed">
                  {language === 'ja'
                    ? `【国家継承】${historical.succession.descriptionJa}`
                    : `【State Succession】${historical.succession.descriptionEn}`}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <ShareUrlButton variant="modal" onCopied={onShareCopied} />
            <button
              onClick={onClose}
              aria-label={language === 'ja' ? '閉じる' : 'Close'}
              title={language === 'ja' ? '閉じる' : 'Close'}
              className="p-2 hover:bg-white/10 rounded-full text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* モーダルボディ（スクロール領域） */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* サマリーバー */}
          <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/60">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <Award className="w-4 h-4 text-amber-500" />
              {t('modalFrameworksCount')}
            </div>
            <div className="text-lg font-black font-mono tabular-nums text-blue-600 dark:text-blue-400">
              {joinedFrameworks.length}
              <span className="text-xs font-normal text-slate-500 ml-1">
                {language === 'ja' ? '件' : 'blocs'}
              </span>
            </div>
          </div>
          {/* 基本統計指標 (人口・名目GDP・一人当たりGDP・ジェンダーギャップ指数) */}
          {(() => {
            const stats = COUNTRY_STATS[country.alpha3];
            if (!stats) return null;
            return (
              <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/50 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {language === 'ja' ? '基本統計・主要指標' : 'Key Statistics & Indicators'}
                  </div>
                  {stats.incomeLevel && INCOME_LEVEL_CONFIG[stats.incomeLevel] && (
                    <span
                      className="px-2 py-0.5 rounded-md text-[10px] font-bold text-white shadow-xs inline-flex items-center gap-1"
                      style={{ backgroundColor: INCOME_LEVEL_CONFIG[stats.incomeLevel].color }}
                    >
                      <Landmark className="w-2.5 h-2.5" />
                      <span>
                        {language === 'ja'
                          ? `世銀: ${INCOME_LEVEL_CONFIG[stats.incomeLevel].nameJa} (${stats.incomeLevel})`
                          : `WB: ${INCOME_LEVEL_CONFIG[stats.incomeLevel].nameEn} (${stats.incomeLevel})`}
                      </span>
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-2.5 bg-white dark:bg-slate-800/90 rounded-xl border border-slate-200/80 dark:border-slate-700/60 shadow-xs">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                      <Users className="w-3 h-3 text-emerald-500 shrink-0" />
                      {language === 'ja' ? '人口' : 'Population'}
                    </div>
                    <div className="text-sm font-bold tabular-nums text-slate-800 dark:text-slate-100 mt-1">
                      {formatStatValue('population', stats.population, language)}
                    </div>
                  </div>
                  <div className="p-2.5 bg-white dark:bg-slate-800/90 rounded-xl border border-slate-200/80 dark:border-slate-700/60 shadow-xs">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                      <DollarSign className="w-3 h-3 text-blue-500 shrink-0" />
                      {language === 'ja' ? '名目GDP' : 'Nominal GDP'}
                    </div>
                    <div className="text-sm font-bold tabular-nums text-slate-800 dark:text-slate-100 mt-1">
                      {formatStatValue('gdp', stats.gdp, language)}
                    </div>
                  </div>
                  <div className="p-2.5 bg-white dark:bg-slate-800/90 rounded-xl border border-slate-200/80 dark:border-slate-700/60 shadow-xs">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                      <TrendingUp className="w-3 h-3 text-indigo-500 shrink-0" />
                      {language === 'ja' ? '一人当たりGDP' : 'GDP per Capita'}
                    </div>
                    <div className="text-sm font-bold tabular-nums text-slate-800 dark:text-slate-100 mt-1">
                      {formatStatValue('gdp_per_capita', stats.gdpPerCapita, language)}
                    </div>
                  </div>
                  <div className="p-2.5 bg-white dark:bg-slate-800/90 rounded-xl border border-slate-200/80 dark:border-slate-700/60 shadow-xs">
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                      <Sparkles className="w-3 h-3 text-purple-500 shrink-0" />
                      {language === 'ja' ? 'ジェンダーギャップ' : 'Gender Gap'}
                    </div>
                    <div className="text-sm font-bold tabular-nums text-slate-800 dark:text-slate-100 mt-1 flex items-baseline gap-1">
                      {stats.genderGapScore !== undefined ? (
                        <>
                          <span>{formatStatValue('gender_gap', stats.genderGapScore, language)}</span>
                          {stats.genderGapRank && (
                            <span className="text-[11px] font-normal text-purple-600 dark:text-purple-400 font-mono">
                              (#{stats.genderGapRank})
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-slate-400 text-xs font-normal">
                          {language === 'ja' ? '対象外' : 'N/A'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}


          {joinedFrameworks.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              {t('modalNoFrameworks')}
            </div>
          ) : (
            <div className="space-y-6">
              {/* カテゴリ別参加一覧 */}
              {Array.from(groupedByCategory.entries()).map(([catKey, items]) => {
                const catMeta = CATEGORY_LABELS[catKey];
                return (
                  <div key={catKey} className="space-y-3">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <span>{catMeta ? (language === 'en' ? catMeta.labelEn : catMeta.labelJa) : catKey}</span>
                      <span className="text-slate-300 font-mono tabular-nums">({items.length})</span>
                    </h3>

                    <div className="grid grid-cols-1 gap-2.5">
                      {items.map((item) => {
                        const statusMeta = STATUS_LABELS[item.status];
                        return (
                          <div
                            key={item.framework.id}
                            onClick={() => {
                              onSelectFramework(item.framework);
                              onClose();
                            }}
                            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 hover:border-blue-400 dark:hover:border-blue-500 cursor-pointer transition-all shadow-xs group"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                    {item.framework.acronym}
                                  </span>
                                  <span className="text-xs text-slate-500 dark:text-slate-400">
                                    {language === 'en' ? item.framework.nameEn : item.framework.nameJa}
                                  </span>
                                </div>

                                {item.notes && (
                                  <div className="text-xs text-slate-500 dark:text-slate-400">
                                    {item.notes}
                                  </div>
                                )}
                              </div>

                              <div className="text-right shrink-0 flex flex-col items-end gap-1">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                    statusMeta ? statusMeta.color : 'bg-slate-200 text-slate-700'
                                  }`}
                                >
                                  {statusMeta
                                    ? (language === 'en' ? statusMeta.labelEn : statusMeta.labelJa)
                                    : item.status}
                                </span>

                                <div className="text-[11px] font-mono tabular-nums text-slate-400">
                                  {getMembershipDateDetail(item, language).displayText}
                                  {(item.inForce || item.inForceDate) && (
                                    <span className="ml-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                                      {language === 'ja'
                                        ? `(${formatDateString(item.inForce || item.inForceDate, language)}発効)`
                                        : `(In force ${formatDateString(item.inForce || item.inForceDate, language)})`}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* モーダルフッター */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
};

