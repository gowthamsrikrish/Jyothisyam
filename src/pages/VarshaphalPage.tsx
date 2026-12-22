import React, { useMemo, useState } from 'react';
import { HoroscopeChart } from '../engine/types';
import { computeTajakaAnnual } from '../engine/tajaka';
import { findArdraPraveshaUTC, findEclipsesInYear, findSolarIngressesInYear } from '../engine/mundane';
import { formatDateShort } from '../engine/julian';
import { formatDMS } from '../engine/constants';
import { ChartSvg } from '../components/ChartSvg';
import { planetLabel, signLabel, t } from '../i18n/labels';
import { HelpTipBanner } from '../components/HelpTipBanner';
import { Globe, Sun } from 'lucide-react';

interface VarshaphalPageProps {
  chart: HoroscopeChart;
  onOpenGuide?: () => void;
}

export const VarshaphalPage: React.FC<VarshaphalPageProps> = ({ chart, onOpenGuide }) => {
  const lang = chart.preferences.language;
  const [sub, setSub] = useState<'tajaka' | 'mundane'>('tajaka');
  const [year, setYear] = useState(() => new Date().getFullYear());

  const tajaka = useMemo(() => computeTajakaAnnual(chart, year), [chart, year]);
  const eclipses = useMemo(() => findEclipsesInYear(year), [year]);
  const ingresses = useMemo(() => findSolarIngressesInYear(year, chart.preferences.ayanamsha), [year, chart.preferences.ayanamsha]);
  const ardra = useMemo(() => findArdraPraveshaUTC(year, chart.preferences.ayanamsha), [year, chart.preferences.ayanamsha]);

  return (
    <div className="space-y-4">
      {onOpenGuide && (
        <HelpTipBanner lang={lang} text={t(lang, 'learnTermHelp')} onOpenGuide={onOpenGuide} />
      )}

      <div className="surface-card rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setSub('tajaka')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold border cursor-pointer ${
              sub === 'tajaka' ? 'bg-maroon text-amber-50 border-maroon' : 'surface-muted border-theme'
            }`}
          >
            <Sun className="w-3.5 h-3.5" /> Tajaka (Varshaphal)
          </button>
          <button
            type="button"
            onClick={() => setSub('mundane')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold border cursor-pointer ${
              sub === 'mundane' ? 'bg-maroon text-amber-50 border-maroon' : 'surface-muted border-theme'
            }`}
          >
            <Globe className="w-3.5 h-3.5" /> Mundane & Eclipses
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setYear((y) => y - 1)}
            className="px-2.5 py-1 rounded-lg surface-muted border border-theme font-bold cursor-pointer"
          >
            −1y
          </button>
          <span className="font-mono font-bold px-2">{year}</span>
          <button
            type="button"
            onClick={() => setYear((y) => y + 1)}
            className="px-2.5 py-1 rounded-lg surface-muted border border-theme font-bold cursor-pointer"
          >
            +1y
          </button>
        </div>
      </div>

      {sub === 'tajaka' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="surface-card rounded-xl p-3">
              <div className="text-[10px] text-muted-theme font-semibold">Solar Return</div>
              <div className="font-bold mt-0.5">{tajaka.chart.birth.date}</div>
              <div className="text-[10px] text-muted-theme">{tajaka.chart.birth.time}</div>
            </div>
            <div className="surface-card rounded-xl p-3">
              <div className="text-[10px] text-muted-theme font-semibold">Muntha (Age {tajaka.ageYears})</div>
              <div className="font-bold mt-0.5" style={{ color: 'var(--saffron)' }}>
                {signLabel(lang, tajaka.munthaSign)} (H{tajaka.munthaHouse})
              </div>
              <div className="text-[10px] text-muted-theme">Lord: {planetLabel(lang, tajaka.munthaLord)}</div>
            </div>
            <div className="surface-card rounded-xl p-3">
              <div className="text-[10px] text-muted-theme font-semibold">Year Lord (Varsheshwara)</div>
              <div className="font-bold mt-0.5" style={{ color: 'var(--saffron)' }}>
                {planetLabel(lang, tajaka.yearLord)}
              </div>
              <div className="text-[10px] text-muted-theme">Strongest Panchadhikari</div>
            </div>
            <div className="surface-card rounded-xl p-3">
              <div className="text-[10px] text-muted-theme font-semibold">Varsha Lagna</div>
              <div className="font-bold mt-0.5">{signLabel(lang, tajaka.chart.lagnaSign)}</div>
              <div className="text-[10px] text-muted-theme">{formatDMS(tajaka.chart.lagnaDegreeInSign, false)}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartSvg
              title={`Annual Rashi (Varsha D1 · ${year})`}
              subtitle={`Solar Return · Muntha in ${signLabel(lang, tajaka.munthaSign)}`}
              style={chart.preferences.chartStyle}
              language={lang}
              lagnaSign={tajaka.chart.lagnaSign}
              planets={tajaka.chart.planetList.map((p) => ({
                id: p.id, sign: p.sign, house: p.house, deg: p.degreeInSign, isRetrograde: p.isRetrograde,
              }))}
              badgesBySign={{ [tajaka.munthaSign]: ['Mu'] }}
              showDegrees={false}
            />
            <ChartSvg
              title={`Annual Navamsha (Varsha D9 · ${year})`}
              subtitle={`Year Lord: ${planetLabel(lang, tajaka.yearLord)}`}
              style={chart.preferences.chartStyle}
              language={lang}
              lagnaSign={tajaka.chart.vargas.D9.lagnaSign}
              planets={tajaka.chart.planetList.map((p) => ({
                id: p.id, sign: tajaka.chart.vargas.D9.planets[p.id].sign, house: tajaka.chart.vargas.D9.planets[p.id].house,
              }))}
              showDegrees={false}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Sahams */}
            <div className="surface-card rounded-2xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-theme text-xs font-bold uppercase" style={{ color: 'var(--saffron)' }}>
                Key Tajaka Sahams (Annual Points)
              </div>
              <div className="divide-y divide-[var(--border-main)] text-xs">
                {tajaka.sahams.map((s) => (
                  <div key={s.name} className="px-4 py-2 flex items-center justify-between gap-2">
                    <div>
                      <strong>{s.name}</strong>
                      <div className="text-[10px] text-muted-theme">{s.meaning}</div>
                    </div>
                    <span className="font-mono font-semibold whitespace-nowrap">
                      {signLabel(lang, s.sign, true)} {formatDMS(s.degreeInSign, false)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Patyayini Dasha */}
            <div className="surface-card rounded-2xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-theme text-xs font-bold uppercase" style={{ color: 'var(--saffron)' }}>
                Patyayini Dasha ({year})
              </div>
              <div className="divide-y divide-[var(--border-main)] text-xs">
                {tajaka.patyayiniDasha.map((pd, i) => (
                  <div key={i} className="px-4 py-2 flex items-center justify-between gap-2">
                    <div>
                      <strong>{planetLabel(lang, pd.planet)}</strong>{' '}
                      <span className="text-[10px] text-muted-theme">({pd.days}d)</span>
                    </div>
                    <span className="font-mono text-[11px] text-muted-theme">
                      {formatDateShort(pd.startDate)} → {formatDateShort(pd.endDate)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="surface-card rounded-2xl p-4 text-xs">
            <strong style={{ color: 'var(--saffron)' }}>Ardra Pravesha {year}:</strong>{' '}
            <span className="font-mono">{ardra.toISOString().replace('T', ' ').slice(0, 16)} UTC</span>{' '}
            <span className="text-muted-theme">(classical mundane rainfall & seasonal forecast chart)</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="surface-card rounded-2xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-theme text-xs font-bold uppercase" style={{ color: 'var(--saffron)' }}>
                Solar & Lunar Eclipses ({year})
              </div>
              <div className="divide-y divide-[var(--border-main)] text-xs">
                {eclipses.map((e, i) => (
                  <div key={i} className="px-4 py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold mr-2 ${
                        e.type === 'Solar' ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300' : 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                      }`}>
                        {e.type}
                      </span>
                      <strong>{e.kind}</strong>
                    </div>
                    <span className="font-mono text-[11px] text-muted-theme">
                      {e.peakUTC.toISOString().replace('T', ' ').slice(0, 16)} UTC
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="surface-card rounded-2xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-theme text-xs font-bold uppercase" style={{ color: 'var(--saffron)' }}>
                12 Solar Ingresses / Sankrantis ({year})
              </div>
              <div className="divide-y divide-[var(--border-main)] text-xs">
                {ingresses.map((ing) => (
                  <div key={ing.sign} className="px-4 py-2 flex items-center justify-between gap-2">
                    <strong>{ing.name}</strong>
                    <span className="font-mono text-[11px] text-muted-theme">
                      {ing.utcDate.toISOString().replace('T', ' ').slice(0, 16)} UTC
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
