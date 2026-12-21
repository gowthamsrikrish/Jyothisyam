import React from 'react';
import { HoroscopeChart } from '../engine/types';
import { ChartSvg } from '../components/ChartSvg';
import { formatDMS } from '../engine/constants';
import { planetLabel, signLabel, t } from '../i18n/labels';
import { HelpTipBanner } from '../components/HelpTipBanner';

interface JaiminiPageProps {
  chart: HoroscopeChart;
  onUpdatePref: (patch: Partial<HoroscopeChart['preferences']>) => void;
  onOpenGuide?: () => void;
}

export const JaiminiPage: React.FC<JaiminiPageProps> = ({ chart, onUpdatePref, onOpenGuide }) => {
  const lang = chart.preferences.language;
  const j = chart.jaimini;

  const d9Planets = chart.planetList.map((p) => ({
    id: p.id,
    sign: chart.vargas.D9.planets[p.id].sign,
    house: (((chart.vargas.D9.planets[p.id].sign - j.karakamshaSign) % 12) + 12) % 12 + 1,
    deg: chart.vargas.D9.planets[p.id].deg,
  }));

  const arudhaBadges: Record<number, string[]> = {};
  for (const a of j.arudhaPadas) {
    if (!arudhaBadges[a.sign]) arudhaBadges[a.sign] = [];
    arudhaBadges[a.sign].push(a.code);
  }

  return (
    <div className="space-y-4">
      {onOpenGuide && (
        <HelpTipBanner lang={lang} text={t(lang, 'learnTermHelp')} onOpenGuide={onOpenGuide} />
      )}
      <div className="surface-card rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span>Atmakaraka: <strong style={{ color: 'var(--saffron)' }}>{planetLabel(lang, j.atmakaraka)}</strong></span>
          <span>Amatyakaraka: <strong>{planetLabel(lang, j.amatyakaraka)}</strong></span>
          <span>Rudra: <strong>{planetLabel(lang, j.rudra)}</strong></span>
          <span>Maheshwara: <strong>{planetLabel(lang, j.maheshwara)}</strong></span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-muted-theme mr-1">{t(lang, 'scheme')}:</span>
          {([7, 8] as const).map((sc) => (
            <button
              key={sc}
              type="button"
              onClick={() => onUpdatePref({ karakaScheme: sc })}
              className={`px-2.5 py-1 rounded-lg border font-semibold cursor-pointer ${
                chart.preferences.karakaScheme === sc
                  ? 'bg-maroon text-amber-50 border-maroon'
                  : 'surface-muted border-theme'
              }`}
            >
              {sc} {t(lang, 'karakas')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartSvg
          title="Rashi with Arudha Padas"
          subtitle="AL, A2–A11, UL overlaid on D1"
          style={chart.preferences.chartStyle}
          language={lang}
          lagnaSign={chart.lagnaSign}
          planets={chart.planetList.map((p) => ({
            id: p.id,
            sign: p.sign,
            house: p.house,
            isRetrograde: p.isRetrograde,
          }))}
          badgesBySign={arudhaBadges}
          showDegrees={false}
        />

        <ChartSvg
          title="Karakamsha (Swamsha)"
          subtitle={`D9 rotated with AK (${planetLabel(lang, j.atmakaraka)}) sign ${signLabel(lang, j.karakamshaSign)} as Lagna`}
          style={chart.preferences.chartStyle}
          language={lang}
          lagnaSign={j.karakamshaSign}
          planets={d9Planets}
          showDegrees={false}
        />
      </div>

      {/* Chara Karakas Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-theme font-bold text-xs uppercase" style={{ color: 'var(--saffron)' }}>
            {t(lang, 'charaKarakas')} ({chart.preferences.karakaScheme})
          </div>
          <table className="w-full text-xs text-left">
            <thead className="surface-muted text-[11px] text-muted-theme uppercase">
              <tr>
                <th className="py-2 px-3">Code</th>
                <th className="py-2 px-2">{t(lang, 'meaning')}</th>
                <th className="py-2 px-2">{t(lang, 'graha')}</th>
                <th className="py-2 px-2">{t(lang, 'degree')}</th>
                <th className="py-2 px-3">{t(lang, 'sign')} (H)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-main)]">
              {j.karakas.map((k) => (
                <tr key={k.code}>
                  <td className="py-2 px-3 font-bold" style={{ color: 'var(--saffron)' }}>{k.code}</td>
                  <td className="py-2 px-2">{k.name}</td>
                  <td className="py-2 px-2 font-bold">{planetLabel(lang, k.planet)}</td>
                  <td className="py-2 px-2 font-mono">{formatDMS(k.degInSign, false)}</td>
                  <td className="py-2 px-3">{signLabel(lang, k.sign)} (H{k.house})</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Arudha Padas Table */}
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-theme font-bold text-xs uppercase" style={{ color: 'var(--saffron)' }}>
            {t(lang, 'arudhaPadas')} (AL · A2–A11 · UL)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3">
            {j.arudhaPadas.map((a) => (
              <div key={a.code} className="surface-muted rounded-xl p-2.5 text-xs">
                <div className="flex justify-between font-bold">
                  <span style={{ color: 'var(--saffron)' }}>{a.code}</span>
                  <span className="text-[10px] text-muted-theme">H{a.house}</span>
                </div>
                <div className="font-semibold mt-0.5">{signLabel(lang, a.sign)}</div>
                <div className="text-[10px] text-muted-theme">In H{a.houseFromLagna} from Lagna</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Argala Table */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="px-4 py-2.5 border-b border-theme font-bold text-xs uppercase" style={{ color: 'var(--saffron)' }}>
          {t(lang, 'argalaTitle')}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="surface-muted text-[11px] text-muted-theme uppercase">
              <tr>
                <th className="py-2 px-3">{t(lang, 'house')}</th>
                <th className="py-2 px-3">{t(lang, 'primaryArgala')}</th>
                <th className="py-2 px-3">{t(lang, 'virodhargala')}</th>
                <th className="py-2 px-3">{t(lang, 'secondaryArgala')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-main)]">
              {j.argala.map((row) => (
                <tr key={row.house}>
                  <td className="py-1.5 px-3 font-bold">House {row.house}</td>
                  <td className="py-1.5 px-3">{row.primary.length ? row.primary.map((p) => planetLabel(lang, p, true)).join(', ') : '—'}</td>
                  <td className="py-1.5 px-3 text-muted-theme">{row.virodha.length ? row.virodha.map((p) => planetLabel(lang, p, true)).join(', ') : '—'}</td>
                  <td className="py-1.5 px-3">{row.secondary.length ? row.secondary.map((p) => planetLabel(lang, p, true)).join(', ') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
