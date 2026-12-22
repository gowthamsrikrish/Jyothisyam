import React, { useState } from 'react';
import { HoroscopeChart, VargaCode } from '../engine/types';
import { VARGA_LIST } from '../engine/vargas';
import { ChartSvg } from '../components/ChartSvg';
import { formatDMS } from '../engine/constants';
import { planetLabel, signLabel, t } from '../i18n/labels';
import { HelpTipBanner } from '../components/HelpTipBanner';
import { Grid3X3, LayoutList } from 'lucide-react';

interface VargasPageProps {
  chart: HoroscopeChart;
  onUpdatePref: (patch: Partial<HoroscopeChart['preferences']>) => void;
  onOpenGuide?: () => void;
}

export const VargasPage: React.FC<VargasPageProps> = ({ chart, onUpdatePref, onOpenGuide }) => {
  const lang = chart.preferences.language;
  const [selectedCode, setSelectedCode] = useState<VargaCode>('D9');
  const [layout, setLayout] = useState<'study' | 'grid'>('study');
  const [onlyShodasha, setOnlyShodasha] = useState(false);

  const visibleList = onlyShodasha ? VARGA_LIST.filter((v) => v.isShodasha) : VARGA_LIST;
  const activeVarga = chart.vargas[selectedCode];

  return (
    <div className="space-y-4">
      {onOpenGuide && (
        <HelpTipBanner lang={lang} text={t(lang, 'learnTermHelp')} onOpenGuide={onOpenGuide} />
      )}
      {/* Header Controls */}
      <div className="surface-card rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLayout('study')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
              layout === 'study' ? 'bg-maroon text-amber-50 border-maroon' : 'surface-muted border-theme'
            }`}
          >
            <LayoutList className="w-3.5 h-3.5" /> {t(lang, 'study')}
          </button>
          <button
            type="button"
            onClick={() => setLayout('grid')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
              layout === 'grid' ? 'bg-maroon text-amber-50 border-maroon' : 'surface-muted border-theme'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" /> {t(lang, 'grid')} ({visibleList.length})
          </button>
          <label className="inline-flex items-center gap-1.5 text-xs ml-2 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyShodasha}
              onChange={(e) => setOnlyShodasha(e.target.checked)}
              className="accent-amber-700"
            />
            {t(lang, 'shodashavarga')}
          </label>
        </div>

        {/* Variant Methods */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={chart.preferences.horaMethod}
            onChange={(e) => onUpdatePref({ horaMethod: e.target.value as any })}
            className="px-2.5 py-1 rounded-lg border border-theme surface-card text-xs"
            title="D2 Hora Calculation Method"
          >
            <option value="parashara">D2: Parashara</option>
            <option value="kashinath">D2: Kashinath</option>
          </select>
          <select
            value={chart.preferences.drekkanaMethod}
            onChange={(e) => onUpdatePref({ drekkanaMethod: e.target.value as any })}
            className="px-2.5 py-1 rounded-lg border border-theme surface-card text-xs"
            title="D3 Drekkana Calculation Method"
          >
            <option value="parashara">D3: Parashara</option>
            <option value="jagannatha">D3: Jagannatha</option>
          </select>
        </div>
      </div>

      {/* Varga Chip Selector */}
      <div className="flex flex-wrap gap-1.5">
        {visibleList.map((v) => (
          <button
            key={v.code}
            type="button"
            onClick={() => {
              setSelectedCode(v.code);
              setLayout('study');
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
              selectedCode === v.code && layout === 'study'
                ? 'bg-amber-600 text-white border-amber-600'
                : 'surface-card border-theme hover:border-amber-500/60'
            }`}
          >
            {v.code} <span className="font-normal opacity-80 hidden sm:inline">· {v.name}</span>
          </button>
        ))}
      </div>

      {layout === 'study' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ChartSvg
            title={`${activeVarga.code} — ${activeVarga.name}`}
            subtitle={activeVarga.meaning}
            style={chart.preferences.chartStyle}
            language={lang}
            lagnaSign={activeVarga.lagnaSign}
            planets={chart.planetList.map((p) => ({
              id: p.id,
              sign: activeVarga.planets[p.id].sign,
              house: activeVarga.planets[p.id].house,
              deg: activeVarga.planets[p.id].deg,
              isRetrograde: p.isRetrograde,
              isVargottama: activeVarga.planets[p.id].sign === p.sign,
            }))}
            showDegrees={chart.preferences.showDegreesInChart}
            showRetro={chart.preferences.showRetroInChart}
          />

          <div className="surface-card rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-theme">
              <div className="text-sm font-bold" style={{ color: 'var(--saffron)' }}>
                {activeVarga.code} ({activeVarga.name}) {t(lang, 'placements')}
              </div>
              <div className="text-xs text-muted-theme mt-0.5">
                {activeVarga.meaning} · Vargottama vs D1: <strong>{activeVarga.vargottamaCount}</strong>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="surface-muted text-[11px] uppercase text-muted-theme">
                  <tr>
                    <th className="py-2 px-3">{t(lang, 'graha')}</th>
                    <th className="py-2 px-2">{t(lang, 'sign')}</th>
                    <th className="py-2 px-2">{t(lang, 'scaledDeg')}</th>
                    <th className="py-2 px-2">{t(lang, 'house')}</th>
                    <th className="py-2 px-3">{t(lang, 'amshaDeity')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-main)]">
                  <tr className="bg-amber-500/5">
                    <td className="py-2 px-3 font-bold" style={{ color: 'var(--saffron)' }}>Lagna</td>
                    <td className="py-2 px-2">{signLabel(lang, activeVarga.lagnaSign)}</td>
                    <td className="py-2 px-2 font-mono">{formatDMS(activeVarga.lagnaDeg, false)}</td>
                    <td className="py-2 px-2">1</td>
                    <td className="py-2 px-3 text-muted-theme">—</td>
                  </tr>
                  {chart.planetList.map((p) => {
                    const vp = activeVarga.planets[p.id];
                    const isSame = vp.sign === p.sign;
                    return (
                      <tr key={p.id}>
                        <td className="py-2 px-3 font-bold">
                          {planetLabel(lang, p.id)}
                          {isSame && <span className="ml-1 text-[10px] text-emerald-600 dark:text-emerald-400">V</span>}
                        </td>
                        <td className="py-2 px-2">{signLabel(lang, vp.sign)}</td>
                        <td className="py-2 px-2 font-mono">{formatDMS(vp.deg, false)}</td>
                        <td className="py-2 px-2 font-semibold">{vp.house}</td>
                        <td className="py-2 px-3 text-muted-theme">{vp.deity || '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="p-3 surface-muted text-[11px] text-muted-theme border-t border-theme">
              All <strong>23 divisional charts</strong> up to <strong>D108</strong> (Ashtottaramsha), including Shodashavarga (16), D72 &amp; D81 (Navanavamsha), are active offline.
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {visibleList.map((v) => {
            const vc = chart.vargas[v.code];
            return (
              <div
                key={v.code}
                onClick={() => {
                  setSelectedCode(v.code);
                  setLayout('study');
                }}
                className="cursor-pointer transition hover:scale-[1.01]"
              >
                <ChartSvg
                  title={`${vc.code} · ${vc.name}`}
                  style={chart.preferences.chartStyle}
                  language={lang}
                  lagnaSign={vc.lagnaSign}
                  planets={chart.planetList.map((p) => ({
                    id: p.id,
                    sign: vc.planets[p.id].sign,
                    house: vc.planets[p.id].house,
                  }))}
                  showDegrees={false}
                  compact
                  allowPngExport={false}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
