import React, { useMemo, useState } from 'react';
import { HoroscopeChart, TransitEvent } from '../engine/types';
import { ALL_PLANETS, formatDMS } from '../engine/constants';
import { computeTransitOverlay, searchTransitEvents } from '../engine/gochar';
import { formatDateShort } from '../engine/julian';
import { ChartSvg } from '../components/ChartSvg';
import { nakshatraLabel, planetLabel, signLabel, t } from '../i18n/labels';
import { HelpTipBanner } from '../components/HelpTipBanner';
import { Calendar, Radar } from 'lucide-react';

interface GocharPageProps {
  chart: HoroscopeChart;
  onOpenGuide?: () => void;
}

export const GocharPage: React.FC<GocharPageProps> = ({ chart, onOpenGuide }) => {
  const lang = chart.preferences.language;
  const [dateStr, setDateStr] = useState(() => new Date().toISOString().slice(0, 10));
  const [searchDays, setSearchDays] = useState(180);
  const [events, setEvents] = useState<TransitEvent[] | null>(null);

  const transitDate = useMemo(() => new Date(`${dateStr}T12:00:00Z`), [dateStr]);
  const overlay = useMemo(() => computeTransitOverlay(chart, transitDate), [chart, transitDate]);

  const handleSearch = () => {
    setEvents(searchTransitEvents(transitDate, searchDays, chart));
  };

  return (
    <div className="space-y-4">
      {onOpenGuide && (
        <HelpTipBanner lang={lang} text={t(lang, 'learnTermHelp')} onOpenGuide={onOpenGuide} />
      )}
      <div className="surface-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4" style={{ color: 'var(--saffron)' }} />
          <label className="font-semibold">{t(lang, 'transitDate')}:</label>
          <input
            type="date"
            value={dateStr}
            onChange={(e) => setDateStr(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-theme surface-card text-xs"
          />
          <button
            type="button"
            onClick={() => setDateStr(new Date().toISOString().slice(0, 10))}
            className="px-2.5 py-1.5 rounded-lg border border-theme surface-muted font-semibold cursor-pointer"
          >
            {t(lang, 'today')}
          </button>
        </div>

        <div className={`px-3 py-1.5 rounded-full font-bold border ${
          overlay.sadeSati.active
            ? 'bg-orange-500/15 border-orange-500/40 text-orange-800 dark:text-orange-300'
            : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
        }`}>
          {overlay.sadeSati.active
            ? `Saturn Transit: ${overlay.sadeSati.phase} (H${overlay.sadeSati.saturnHouseFromMoon} from Moon)`
            : `No Sade Sati / Dhaiya (Saturn H${overlay.sadeSati.saturnHouseFromMoon} from Moon)`}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartSvg
          title="Natal + Gochar Overlay"
          subtitle={`T: Transits on ${dateStr}`}
          style={chart.preferences.chartStyle}
          language={lang}
          lagnaSign={chart.lagnaSign}
          planets={chart.planetList.map((p) => ({
            id: p.id,
            sign: p.sign,
            house: p.house,
            isRetrograde: p.isRetrograde,
          }))}
          transitPlanets={ALL_PLANETS.map((p) => ({
            id: p,
            sign: overlay.planets[p].sign,
            house: overlay.planets[p].houseFromLagna,
            isTransit: true,
          }))}
          savBySign={chart.ashtakavarga.sav}
          showDegrees={false}
        />

        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-theme font-bold text-xs uppercase" style={{ color: 'var(--saffron)' }}>
            {t(lang, 'transitDetails')}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left whitespace-nowrap">
              <thead className="surface-muted text-[11px] text-muted-theme uppercase">
                <tr>
                  <th className="py-2 px-3">{t(lang, 'graha')}</th>
                  <th className="py-2 px-2">{t(lang, 'sign')} (°)</th>
                  <th className="py-2 px-2">H(L)</th>
                  <th className="py-2 px-2">H(Mo)</th>
                  <th className="py-2 px-2">BAV/SAV</th>
                  <th className="py-2 px-3">{t(lang, 'gochar')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-main)]">
                {ALL_PLANETS.map((p) => {
                  const tp = overlay.planets[p];
                  return (
                    <tr key={p}>
                      <td className="py-2 px-3 font-bold">
                        {planetLabel(lang, p)}
                        {tp.isRetrograde && p !== 'Rahu' && p !== 'Ketu' && <span className="ml-1 text-[10px] text-indigo-600">R</span>}
                      </td>
                      <td className="py-2 px-2">
                        {signLabel(lang, tp.sign)} <span className="font-mono text-[10px] text-muted-theme">{formatDMS(tp.degreeInSign, false)}</span>
                        <div className="text-[10px] text-muted-theme">{nakshatraLabel(lang, tp.nakshatraIndex)} (P{tp.nakshatraPada})</div>
                      </td>
                      <td className="py-2 px-2 font-semibold">{tp.houseFromLagna}</td>
                      <td className="py-2 px-2 font-semibold">{tp.houseFromMoon}</td>
                      <td className="py-2 px-2 font-mono">{p === 'Rahu' || p === 'Ketu' ? `—/${tp.savScore}` : `${tp.bavScore}/${tp.savScore}`}</td>
                      <td className="py-2 px-3">
                        {tp.isFavorableFromMoon ? (
                          tp.hasVedha ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-semibold">
                              Vedha ({tp.vedhaBy?.join(',')})
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                              {t(lang, 'favorable')}
                            </span>
                          )
                        ) : (
                          <span className="px-2 py-0.5 rounded-full surface-muted text-muted-theme text-[10px]">
                            {t(lang, 'neutralMixed')}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Transit Event Search */}
      <div className="surface-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
            <Radar className="w-4 h-4" />
            {t(lang, 'upcomingTransits')}
          </h3>
          <div className="flex items-center gap-2 text-xs">
            <select
              value={searchDays}
              onChange={(e) => setSearchDays(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg border border-theme surface-card text-xs"
            >
              <option value={30}>30d</option>
              <option value={90}>90d</option>
              <option value={180}>180d</option>
              <option value={365}>365d</option>
            </select>
            <button
              type="button"
              onClick={handleSearch}
              className="px-4 py-1.5 rounded-lg bg-maroon text-amber-50 font-semibold cursor-pointer"
            >
              {t(lang, 'searchTransits')}
            </button>
          </div>
        </div>

        {events && (
          <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-main)] border border-theme rounded-xl">
            {events.length === 0 ? (
              <div className="p-4 text-xs text-muted-theme text-center">No events found in this window.</div>
            ) : (
              events.map((ev, i) => (
                <div key={i} className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-muted-theme w-24 shrink-0">{formatDateShort(ev.date)}</span>
                    <span className="px-2 py-0.5 rounded surface-muted border border-theme text-[10px] font-bold">{ev.type}</span>
                    <span className="font-medium">{ev.detail}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
