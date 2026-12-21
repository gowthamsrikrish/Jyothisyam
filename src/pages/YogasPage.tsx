import React, { useMemo, useState } from 'react';
import { HoroscopeChart, YogaMatch } from '../engine/types';
import { TOTAL_YOGA_RULE_COUNT, evaluateYogas } from '../engine/yogas';
import { t } from '../i18n/labels';
import { HelpTipBanner } from '../components/HelpTipBanner';
import { Search, Sparkles } from 'lucide-react';

interface YogasPageProps {
  chart: HoroscopeChart;
  calculatedForId: string | null;
  yogas: YogaMatch[];
  onCalculate: (matches: YogaMatch[]) => void;
  onOpenGuide?: () => void;
}

export const YogasPage: React.FC<YogasPageProps> = ({
  chart,
  calculatedForId,
  yogas,
  onCalculate,
  onOpenGuide,
}) => {
  const lang = chart.preferences.language;
  const [category, setCategory] = useState<string>('All');
  const [nature, setNature] = useState<string>('All');
  const [search, setSearch] = useState('');

  const isFresh = calculatedForId === `${chart.birth.id}_${chart.birth.date}_${chart.birth.time}_${chart.preferences.ayanamsha}`;

  const categories = useMemo(() => {
    const set = new Set(yogas.map((y) => y.category));
    return ['All', ...Array.from(set)];
  }, [yogas]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return yogas.filter((y) => {
      if (category !== 'All' && y.category !== category) return false;
      if (nature !== 'All' && y.nature !== nature) return false;
      if (q && !y.name.toLowerCase().includes(q) && !y.result.toLowerCase().includes(q) && !y.placements.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [yogas, category, nature, search]);

  const handleRun = () => {
    const matches = evaluateYogas(chart);
    onCalculate(matches);
  };

  return (
    <div className="space-y-4">
      {onOpenGuide && (
        <HelpTipBanner lang={lang} text={t(lang, 'learnTermHelp')} onOpenGuide={onOpenGuide} />
      )}
      <div className="surface-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--saffron)' }}>
            <Sparkles className="w-4 h-4" />
            {t(lang, 'yogasTitle')}
          </h3>
          <p className="text-xs text-muted-theme mt-0.5">
            <strong>{TOTAL_YOGA_RULE_COUNT}+</strong> BPHS / Phaladeepika / Jataka Parijata / Uttara Kalamrita (144 Bhava-lord rules)
          </p>
        </div>
        <button
          type="button"
          onClick={handleRun}
          className="px-5 py-2.5 rounded-xl bg-maroon text-amber-50 text-xs font-bold hover:opacity-90 transition cursor-pointer shadow-sm"
        >
          {isFresh ? t(lang, 'recalculateYogas') : t(lang, 'calculateYogas')}
        </button>
      </div>

      {!isFresh && yogas.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center space-y-2">
          <Sparkles className="w-8 h-8 mx-auto opacity-50" style={{ color: 'var(--saffron)' }} />
          <div className="text-sm font-bold">{t(lang, 'yogasReady')}: {chart.birth.name}</div>
          <p className="text-xs text-muted-theme max-w-md mx-auto">
            {t(lang, 'yogasPrompt')}
          </p>
        </div>
      ) : (
        <>
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-muted-theme" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t(lang, 'searchYogasPlaceholder')}
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-theme surface-card text-xs"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 rounded-xl border border-theme surface-card text-xs"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c === 'All' ? `${t(lang, 'allCategories')} (${yogas.length})` : c}</option>
              ))}
            </select>
            <select
              value={nature}
              onChange={(e) => setNature(e.target.value)}
              className="px-3 py-2 rounded-xl border border-theme surface-card text-xs"
            >
              <option value="All">{t(lang, 'allNatures')}</option>
              <option value="Benefic">{t(lang, 'benefic')}</option>
              <option value="Mixed">{t(lang, 'mixed')}</option>
              <option value="Challenging">{t(lang, 'challenging')}</option>
            </select>
          </div>

          <div className="text-xs text-muted-theme">
            {t(lang, 'showing')} <strong>{filtered.length}</strong> {t(lang, 'activeYogas')}
            {!isFresh && <span className="ml-2 text-amber-700 dark:text-amber-400 font-semibold">({t(lang, 'yogasStale')})</span>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map((y) => (
              <div key={y.id} className="surface-card rounded-2xl p-4 space-y-1.5 border-l-4"
                style={{
                  borderLeftColor:
                    y.nature === 'Benefic' ? '#15803d' : y.nature === 'Challenging' ? '#b91c1c' : '#d97706',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-sm">{y.name}</div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold surface-muted border border-theme">
                      {y.category}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      y.strength === 'Strong'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : y.strength === 'Moderate'
                          ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                          : 'bg-stone-500/15 text-stone-600 dark:text-stone-300'
                    }`}>
                      {y.strength}
                    </span>
                  </div>
                </div>
                <div className="text-[11px] font-medium" style={{ color: 'var(--saffron)' }}>
                  {y.placements}
                </div>
                <p className="text-xs text-muted-theme leading-relaxed">{y.result}</p>
                <div className="text-[10px] text-muted-theme opacity-75 pt-0.5">Source: {y.source}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
