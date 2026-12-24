import React, { useMemo, useState } from 'react';
import { DashaNode, DashaSystemId, HoroscopeChart } from '../engine/types';
import { computeDasha } from '../engine/dashas';
import { formatDateShort } from '../engine/julian';
import { t } from '../i18n/labels';
import { HelpTipBanner } from '../components/HelpTipBanner';
import { DateSelectInput } from '../components/DateSelectInput';
import { ChevronDown, ChevronRight, Columns } from 'lucide-react';

interface DashasPageProps {
  chart: HoroscopeChart;
  onOpenGuide?: () => void;
}

const SYSTEMS: Array<{ id: DashaSystemId; label: string; years: string }> = [
  { id: 'vimshottari', label: 'Vimshottari', years: '120y' },
  { id: 'yogini', label: 'Yogini', years: '36y' },
  { id: 'ashtottari', label: 'Ashtottari', years: '108y' },
  { id: 'chara', label: 'Chara', years: 'Jaimini' },
  { id: 'kalachakra', label: 'Kalachakra', years: 'Chakra' },
  { id: 'narayana', label: 'Narayana', years: 'Rashi' },
  { id: 'sthira', label: 'Sthira', years: 'Ayur' },
  { id: 'chakra', label: 'Chakra', years: '120y' },
  { id: 'shastihayani', label: 'Shasti Hayani', years: '60y' },
  { id: 'dwadashottari', label: 'Dwadashottari', years: '112y' },
  { id: 'shodashottari', label: 'Shodashottari', years: '116y' },
  { id: 'chaturashiti', label: 'Chaturashiti', years: '84y' },
  { id: 'dwisaptati', label: 'Dwisaptati', years: '72y' },
  { id: 'nirayanashoola', label: 'Nirayana Shoola', years: '108y' },
  { id: 'mandook', label: 'Mandook', years: 'Leap' },
];

export const DashasPage: React.FC<DashasPageProps> = ({ chart, onOpenGuide }) => {
  const lang = chart.preferences.language;
  const [system, setSystem] = useState<DashaSystemId>('vimshottari');
  const [compareMode, setCompareMode] = useState(false);
  const [expandedMd, setExpandedMd] = useState<string | null>(null);
  const [expandedAd, setExpandedAd] = useState<string | null>(null);
  const [targetDateStr, setTargetDateStr] = useState(() => new Date().toISOString().slice(0, 10));

  const targetDate = useMemo(() => new Date(`${targetDateStr}T12:00:00Z`), [targetDateStr]);

  const result = useMemo(() => computeDasha(chart, system, targetDate, 3), [chart, system, targetDate]);
  const vimCmp = useMemo(() => (compareMode ? computeDasha(chart, 'vimshottari', targetDate, 2) : null), [chart, compareMode, targetDate]);
  const yogCmp = useMemo(() => (compareMode ? computeDasha(chart, 'yogini', targetDate, 2) : null), [chart, compareMode, targetDate]);
  const chCmp = useMemo(() => (compareMode ? computeDasha(chart, 'chara', targetDate, 2) : null), [chart, compareMode, targetDate]);

  const isActive = (n: DashaNode) => {
    const ms = targetDate.getTime();
    return ms >= n.startDate.getTime() && ms < n.endDate.getTime();
  };

  return (
    <div className="space-y-4">
      {onOpenGuide && (
        <HelpTipBanner lang={lang} text={t(lang, 'learnTermHelp')} onOpenGuide={onOpenGuide} />
      )}
      {/* System switcher */}
      <div className="surface-card rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-1.5">
          {SYSTEMS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSystem(s.id);
                setCompareMode(false);
                setExpandedMd(null);
                setExpandedAd(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                system === s.id && !compareMode
                  ? 'bg-maroon text-amber-50 border-maroon'
                  : 'surface-muted border-theme hover:border-amber-500/60'
              }`}
            >
              {s.label} <span className="opacity-70 font-normal">({s.years})</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label className="text-muted-theme hidden sm:inline">{t(lang, 'refDate')}:</label>
          <DateSelectInput
            value={targetDateStr}
            onChange={setTargetDateStr}
            language={lang}
            compact
            ariaLabelPrefix="Dasha reference date"
            className="min-w-[196px]"
          />
          <button
            type="button"
            onClick={() => setCompareMode((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
              compareMode ? 'bg-amber-600 text-white border-amber-600' : 'surface-card border-theme'
            }`}
          >
            <Columns className="w-3.5 h-3.5" /> {t(lang, 'compare')}
          </button>
        </div>
      </div>

      {compareMode ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {[vimCmp, yogCmp, chCmp].map((cmp) =>
            cmp ? (
              <div key={cmp.system} className="surface-card rounded-2xl p-3.5 space-y-2.5">
                <div>
                  <div className="text-sm font-bold" style={{ color: 'var(--saffron)' }}>{cmp.name}</div>
                  <div className="text-[11px] text-muted-theme">{cmp.applicability}</div>
                </div>
                <div className="surface-muted rounded-xl p-2.5 text-xs">
                  <div className="text-[10px] uppercase font-bold text-muted-theme mb-1">Active on {targetDateStr}</div>
                  {cmp.currentChain.map((n, i) => (
                    <div key={i} className="flex justify-between py-0.5">
                      <span className="font-bold">{['MD', 'AD', 'PD'][n.level - 1]}: {n.lord}</span>
                      <span className="font-mono text-[10px] text-muted-theme">{formatDateShort(n.endDate)}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-1 max-h-72 overflow-y-auto">
                  {cmp.periods.slice(0, 14).map((md, idx) => (
                    <div
                      key={idx}
                      className={`px-2.5 py-1.5 rounded-lg text-xs flex justify-between ${
                        isActive(md) ? 'bg-amber-500/20 font-bold' : 'surface-muted'
                      }`}
                    >
                      <span>{md.lord}</span>
                      <span className="font-mono text-[10px] text-muted-theme">
                        {formatDateShort(md.startDate)} – {formatDateShort(md.endDate)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null,
          )}
        </div>
      ) : (
        <>
          {/* Active Dasha Info Banner */}
          <div className="surface-card rounded-2xl p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold" style={{ color: 'var(--saffron)' }}>{result.name}</h3>
                <p className="text-xs text-muted-theme">{result.description}</p>
              </div>
              <div className="text-right text-xs">
                <div className="font-semibold">{result.applicability}</div>
                <div className="text-muted-theme">{t(lang, 'birthBalance')}: <strong>{result.balanceText}</strong></div>
              </div>
            </div>
            {result.currentChain.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] font-semibold text-muted-theme">{t(lang, 'current')} ({targetDateStr}):</span>
                {result.currentChain.map((n, i) => (
                  <span key={i} className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-xs font-bold">
                    {['MD', 'AD', 'PD', 'SD'][n.level - 1]}: {n.lord}
                    <span className="font-normal opacity-75 ml-1">{t(lang, 'till')} {formatDateShort(n.endDate)}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Drill-down Tree */}
          <div className="surface-card rounded-2xl overflow-hidden divide-y divide-[var(--border-main)]">
            {result.periods.slice(0, 14).map((md, idx) => {
              const mdKey = `${md.lord}_${idx}`;
              const open = expandedMd === mdKey || (expandedMd === null && isActive(md));
              const activeMd = isActive(md);
              return (
                <div key={mdKey}>
                  <button
                    type="button"
                    onClick={() => setExpandedMd(open ? '' : mdKey)}
                    className={`w-full px-4 py-3 flex items-center justify-between text-left text-xs transition cursor-pointer ${
                      activeMd ? 'bg-amber-500/12' : 'hover:bg-amber-500/5'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      <span className="font-bold text-sm">{md.lord}</span>
                      <span className="text-[10px] text-muted-theme">({(md.durationDays / 365.2425).toFixed(1)}y)</span>
                      {activeMd && (
                        <span className="px-1.5 py-0.5 rounded bg-maroon text-amber-50 text-[10px] font-bold">{t(lang, 'current')}</span>
                      )}
                    </div>
                    <div className="font-mono text-[11px] text-muted-theme">
                      {formatDateShort(md.startDate)} — {formatDateShort(md.endDate)}
                    </div>
                  </button>

                  {open && md.subPeriods && (
                    <div className="pl-7 pr-3 pb-2.5 pt-1 space-y-1 bg-black/[0.02] dark:bg-white/[0.02]">
                      {md.subPeriods.map((ad, aIdx) => {
                        const adKey = `${mdKey}_${ad.lord}_${aIdx}`;
                        const adOpen = expandedAd === adKey;
                        const activeAd = isActive(ad);
                        return (
                          <div key={adKey} className="rounded-xl border border-theme overflow-hidden">
                            <button
                              type="button"
                              onClick={() => ad.subPeriods && setExpandedAd(adOpen ? null : adKey)}
                              className={`w-full px-3 py-2 flex items-center justify-between text-xs cursor-pointer ${
                                activeAd ? 'bg-amber-500/15 font-bold' : 'surface-card hover:bg-amber-500/5'
                              }`}
                            >
                              <div className="flex items-center gap-1.5">
                                {ad.subPeriods && (adOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />)}
                                <span>{md.lord} / <strong>{ad.lord}</strong></span>
                                {activeAd && <span className="w-2 h-2 rounded-full bg-amber-600" />}
                              </div>
                              <span className="font-mono text-[10px] text-muted-theme">
                                {formatDateShort(ad.startDate)} — {formatDateShort(ad.endDate)}
                              </span>
                            </button>

                            {adOpen && ad.subPeriods && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1 p-2 surface-muted">
                                {ad.subPeriods.map((pd, pIdx) => (
                                  <div
                                    key={pIdx}
                                    className={`px-2 py-1 rounded-lg text-[11px] flex justify-between gap-2 ${
                                      isActive(pd) ? 'bg-amber-600 text-white font-bold' : 'surface-card'
                                    }`}
                                  >
                                    <span>{pd.lord}</span>
                                    <span className="font-mono text-[10px] opacity-80">
                                      {formatDateShort(pd.startDate)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
