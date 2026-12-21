import React, { useState } from 'react';
import { HoroscopeChart, SevenPlanetId } from '../engine/types';
import { SEVEN_PLANETS, formatDMS } from '../engine/constants';
import { nakshatraLabel, planetLabel, signLabel, t } from '../i18n/labels';
import { HelpTipBanner } from '../components/HelpTipBanner';

interface StrengthsPageProps {
  chart: HoroscopeChart;
  onOpenGuide?: () => void;
}

type SubTab = 'shadbala' | 'bhava' | 'vimshopaka' | 'ashtakavarga' | 'special';

export const StrengthsPage: React.FC<StrengthsPageProps> = ({ chart, onOpenGuide }) => {
  const lang = chart.preferences.language;
  const [subTab, setSubTab] = useState<SubTab>('shadbala');
  const [prastaraPlanet, setPrastaraPlanet] = useState<SevenPlanetId>('Jupiter');

  const tabs: Array<{ id: SubTab; label: string }> = [
    { id: 'shadbala', label: t(lang, 'shadbala') },
    { id: 'bhava', label: t(lang, 'bhavaBala') },
    { id: 'vimshopaka', label: t(lang, 'vimshopaka') },
    { id: 'ashtakavarga', label: t(lang, 'ashtakavarga') },
    { id: 'special', label: t(lang, 'specialPoints') },
  ];

  return (
    <div className="space-y-4">
      {onOpenGuide && (
        <HelpTipBanner lang={lang} text={t(lang, 'learnTermHelp')} onOpenGuide={onOpenGuide} />
      )}
      <div className="flex flex-wrap gap-1.5">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            type="button"
            onClick={() => setSubTab(tb.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              subTab === tb.id
                ? 'bg-maroon text-amber-50 border-maroon'
                : 'surface-card border-theme hover:border-amber-500/60'
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {subTab === 'shadbala' && (
        <div className="space-y-3.5">
          {/* Visual Ratio Bars */}
          <div className="surface-card rounded-2xl p-4 space-y-2.5">
            <h3 className="text-sm font-bold" style={{ color: 'var(--saffron)' }}>{t(lang, 'strengthRatio')}</h3>
            <div className="space-y-2">
              {chart.shadbala.map((r) => {
                const pct = Math.min(100, (r.ratio / 2.0) * 100);
                return (
                  <div key={r.planet} className="flex items-center gap-3 text-xs">
                    <div className="w-16 font-bold shrink-0">{planetLabel(lang, r.planet)}</div>
                    <div className="flex-1 h-4 rounded-full surface-muted overflow-hidden relative">
                      <div
                        className={`h-full rounded-full transition-all ${r.isStrong ? 'bg-emerald-600' : 'bg-amber-600'}`}
                        style={{ width: `${pct}%` }}
                      />
                      <div className="absolute top-0 bottom-0 left-1/2 w-px bg-black/30 dark:bg-white/40" title="1.0x required threshold" />
                    </div>
                    <div className="w-24 text-right font-mono shrink-0">
                      <strong>{r.ratio.toFixed(2)}x</strong> <span className="text-[10px] text-muted-theme">#{r.rank}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Full Table */}
          <div className="surface-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left whitespace-nowrap">
                <thead className="surface-muted text-[11px] uppercase text-muted-theme">
                  <tr>
                    <th className="py-2 px-3">{t(lang, 'graha')}</th>
                    <th className="py-2 px-2">Sthana</th>
                    <th className="py-2 px-2">Dig</th>
                    <th className="py-2 px-2">Kala</th>
                    <th className="py-2 px-2">Chesta</th>
                    <th className="py-2 px-2">Nais.</th>
                    <th className="py-2 px-2">Drik</th>
                    <th className="py-2 px-2">Total V.</th>
                    <th className="py-2 px-2">Rupas</th>
                    <th className="py-2 px-2">Ishta</th>
                    <th className="py-2 px-3">Kashta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-main)]">
                  {chart.shadbala.map((r) => (
                    <tr key={r.planet}>
                      <td className="py-2 px-3 font-bold">{planetLabel(lang, r.planet)}</td>
                      <td className="py-2 px-2 font-mono">{r.sthana.total}</td>
                      <td className="py-2 px-2 font-mono">{r.dig}</td>
                      <td className="py-2 px-2 font-mono">{r.kala.total}</td>
                      <td className="py-2 px-2 font-mono">{r.chesta}</td>
                      <td className="py-2 px-2 font-mono">{r.naisargika}</td>
                      <td className="py-2 px-2 font-mono">{r.drik}</td>
                      <td className="py-2 px-2 font-mono font-bold">{r.totalVirupas}</td>
                      <td className="py-2 px-2 font-mono">
                        <span className={r.isStrong ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-orange-700 dark:text-orange-400 font-bold'}>
                          {r.totalRupas}
                        </span>/{r.requiredRupas}
                      </td>
                      <td className="py-2 px-2 font-mono text-emerald-700 dark:text-emerald-400">{r.ishtaPhala}</td>
                      <td className="py-2 px-3 font-mono text-red-700 dark:text-red-400">{r.kashtaPhala}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'bhava' && (
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left whitespace-nowrap">
              <thead className="surface-muted text-[11px] uppercase text-muted-theme">
                <tr>
                  <th className="py-2 px-3">House</th>
                  <th className="py-2 px-2">Sign</th>
                  <th className="py-2 px-2">Lord</th>
                  <th className="py-2 px-2">Bhavadhipati</th>
                  <th className="py-2 px-2">Bhav Dig</th>
                  <th className="py-2 px-2">Bhav Drishti</th>
                  <th className="py-2 px-2">Total V.</th>
                  <th className="py-2 px-2">Rupas</th>
                  <th className="py-2 px-3">Rank</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-main)]">
                {chart.bhavaBala.map((b) => (
                  <tr key={b.house}>
                    <td className="py-2 px-3 font-bold">House {b.house}</td>
                    <td className="py-2 px-2">{signLabel(lang, b.sign)}</td>
                    <td className="py-2 px-2 font-semibold">{planetLabel(lang, b.lord)}</td>
                    <td className="py-2 px-2 font-mono">{b.bhavadhipati}</td>
                    <td className="py-2 px-2 font-mono">{b.bhavDig}</td>
                    <td className="py-2 px-2 font-mono">{b.bhavDrishti}</td>
                    <td className="py-2 px-2 font-mono font-bold">{b.totalVirupas}</td>
                    <td className="py-2 px-2 font-mono">{b.totalRupas}</td>
                    <td className="py-2 px-3 font-bold">#{b.rank}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'vimshopaka' && (
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-theme text-xs text-muted-theme">
            Classical 20-point dignity weighting across divisional chart families (higher = stronger karma delivery).
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left whitespace-nowrap">
              <thead className="surface-muted text-[11px] uppercase text-muted-theme">
                <tr>
                  <th className="py-2.5 px-3">Graha</th>
                  <th className="py-2.5 px-3">Shadvarga (6)</th>
                  <th className="py-2.5 px-3">Saptavarga (7)</th>
                  <th className="py-2.5 px-3">Dashavarga (10)</th>
                  <th className="py-2.5 px-3">Shodashavarga (16)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-main)]">
                {chart.vimshopaka.map((v) => (
                  <tr key={v.planet}>
                    <td className="py-2.5 px-3 font-bold">{planetLabel(lang, v.planet)}</td>
                    <td className="py-2.5 px-3 font-mono">{v.shadvarga.toFixed(2)} / 20</td>
                    <td className="py-2.5 px-3 font-mono">{v.saptavarga.toFixed(2)} / 20</td>
                    <td className="py-2.5 px-3 font-mono">{v.dashavarga.toFixed(2)} / 20</td>
                    <td className="py-2.5 px-3 font-mono font-bold">{v.shodashavarga.toFixed(2)} / 20</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'ashtakavarga' && (
        <div className="space-y-4">
          <div className="surface-card rounded-2xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-theme flex items-center justify-between text-xs">
              <strong style={{ color: 'var(--saffron)' }}>{t(lang, 'ashtakavarga')} (SAV / BAV)</strong>
              <span className="font-mono font-bold">{t(lang, 'sum')}: {chart.ashtakavarga.sarvaTotal} / 337</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-center whitespace-nowrap">
                <thead className="surface-muted text-[11px] text-muted-theme">
                  <tr>
                    <th className="py-2 px-3 text-left">{t(lang, 'graha')}</th>
                    {Array.from({ length: 12 }, (_, i) => (
                      <th key={i} className="py-2 px-1.5">{signLabel(lang, i, true)}</th>
                    ))}
                    <th className="py-2 px-2">{t(lang, 'sum')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-main)]">
                  {SEVEN_PLANETS.map((p) => (
                    <tr key={p}>
                      <td className="py-2 px-3 text-left font-bold">{planetLabel(lang, p)}</td>
                      {chart.ashtakavarga.bav[p].map((v, idx) => (
                        <td
                          key={idx}
                          className={`py-2 px-1.5 font-mono ${
                            v >= 5 ? 'bg-emerald-500/15 font-bold text-emerald-700 dark:text-emerald-300' : v <= 2 ? 'text-red-600 dark:text-red-400' : ''
                          }`}
                        >
                          {v}
                        </td>
                      ))}
                      <td className="py-2 px-2 font-mono font-bold">{chart.ashtakavarga.bav[p].reduce((a, b) => a + b, 0)}</td>
                    </tr>
                  ))}
                  <tr className="bg-amber-500/15 font-bold">
                    <td className="py-2 px-3 text-left">SAV</td>
                    {chart.ashtakavarga.sav.map((v, idx) => (
                      <td
                        key={idx}
                        className={`py-2 px-1.5 font-mono ${v >= 30 ? 'text-emerald-700 dark:text-emerald-300' : v <= 24 ? 'text-red-700 dark:text-red-400' : ''}`}
                      >
                        {v}
                      </td>
                    ))}
                    <td className="py-2 px-2 font-mono">{chart.ashtakavarga.sarvaTotal}</td>
                  </tr>
                  <tr className="text-muted-theme">
                    <td className="py-1.5 px-3 text-left">Trikona</td>
                    {chart.ashtakavarga.savTrikona.map((v, idx) => <td key={idx} className="py-1.5 px-1.5 font-mono">{v}</td>)}
                    <td className="py-1.5 px-2 font-mono">{chart.ashtakavarga.savTrikona.reduce((a, b) => a + b, 0)}</td>
                  </tr>
                  <tr className="text-muted-theme">
                    <td className="py-1.5 px-3 text-left">Ekadhipatya</td>
                    {chart.ashtakavarga.savEkadhipatya.map((v, idx) => <td key={idx} className="py-1.5 px-1.5 font-mono">{v}</td>)}
                    <td className="py-1.5 px-2 font-mono">{chart.ashtakavarga.savEkadhipatya.reduce((a, b) => a + b, 0)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Prastara Breakdown */}
          <div className="surface-card rounded-2xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-theme flex flex-wrap items-center justify-between gap-2 text-xs">
              <strong>Prastara Ashtakavarga</strong>
              <div className="flex flex-wrap gap-1">
                {SEVEN_PLANETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPrastaraPlanet(p)}
                    className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold cursor-pointer ${
                      prastaraPlanet === p ? 'bg-maroon text-amber-50 border-maroon' : 'surface-muted border-theme'
                    }`}
                  >
                    {planetLabel(lang, p, true)}
                  </button>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-center whitespace-nowrap">
                <thead className="surface-muted text-[11px] text-muted-theme">
                  <tr>
                    <th className="py-1.5 px-3 text-left">{t(lang, 'from')}</th>
                    {Array.from({ length: 12 }, (_, i) => (
                      <th key={i} className="py-1.5 px-1.5">{signLabel(lang, i, true)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-main)]">
                  {[...SEVEN_PLANETS, 'Lagna' as const].map((contrib, rIdx) => (
                    <tr key={contrib}>
                      <td className="py-1.5 px-3 text-left font-semibold">{contrib === 'Lagna' ? 'Lagna' : planetLabel(lang, contrib)}</td>
                      {chart.ashtakavarga.prastara[prastaraPlanet][rIdx].map((bit, sIdx) => (
                        <td key={sIdx} className={`py-1.5 px-1.5 font-mono ${bit ? 'font-bold text-emerald-700 dark:text-emerald-400' : 'opacity-30'}`}>
                          {bit}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {subTab === 'special' && (
        <div className="space-y-4">
          <div className="surface-muted rounded-xl p-3 text-xs flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong style={{ color: 'var(--saffron)' }}>Prarabdha Graha:</strong>{' '}
              {planetLabel(lang, chart.prarabdhaGraha.lord)} (lord of 6th star from Moon:{' '}
              {nakshatraLabel(lang, chart.prarabdhaGraha.nakshatraIndex)}) — placed in{' '}
              {signLabel(lang, chart.prarabdhaGraha.sign)} (House {chart.prarabdhaGraha.house})
            </div>
          </div>

          {(['Lagna', 'Sphuta', 'Upagraha'] as const).map((cat) => (
            <div key={cat} className="surface-card rounded-2xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-theme font-bold text-xs uppercase tracking-wide" style={{ color: 'var(--saffron)' }}>
                {cat === 'Lagna' ? t(lang, 'specialLagnas') : cat === 'Sphuta' ? t(lang, 'classicalSphutas') : t(lang, 'upagrahas')}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="surface-muted text-[11px] uppercase text-muted-theme">
                    <tr>
                      <th className="py-2 px-3">{t(lang, 'point')}</th>
                      <th className="py-2 px-2">{t(lang, 'sign')}</th>
                      <th className="py-2 px-2">{t(lang, 'degree')}</th>
                      <th className="py-2 px-2">{t(lang, 'house')}</th>
                      <th className="py-2 px-2">{t(lang, 'nakshatra')}</th>
                      <th className="py-2 px-3">{t(lang, 'meaning')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-main)]">
                    {chart.specialPoints
                      .filter((sp) => sp.category === cat)
                      .map((sp) => (
                        <tr key={sp.key}>
                          <td className="py-2 px-3 font-bold whitespace-nowrap">{sp.label}</td>
                          <td className="py-2 px-2 whitespace-nowrap">{signLabel(lang, sp.sign)}</td>
                          <td className="py-2 px-2 font-mono whitespace-nowrap">{formatDMS(sp.degreeInSign, false)}</td>
                          <td className="py-2 px-2 font-semibold">{sp.house}</td>
                          <td className="py-2 px-2 whitespace-nowrap">{nakshatraLabel(lang, sp.nakshatraIndex)} ({sp.nakshatraPada})</td>
                          <td className="py-2 px-3 text-muted-theme">{sp.description}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
