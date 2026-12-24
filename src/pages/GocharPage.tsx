import React, { useMemo, useState } from 'react';
import { HoroscopeChart, TransitEvent } from '../engine/types';
import { ALL_PLANETS, formatDMS } from '../engine/constants';
import { computeTransitOverlay, searchTransitEvents } from '../engine/gochar';
import { computeLifeStatus, computeSadeSatiTimeline, statusBadgeLabel } from '../engine/sadeSati';
import { computeDoubleTransit } from '../engine/analysis';
import { formatDateShort } from '../engine/julian';
import { ChartSvg } from '../components/ChartSvg';
import { nakshatraLabel, planetLabel, signLabel, t } from '../i18n/labels';
import { HelpTipBanner } from '../components/HelpTipBanner';
import { DateSelectInput } from '../components/DateSelectInput';
import { Calendar, Radar } from 'lucide-react';

interface GocharPageProps {
  chart: HoroscopeChart;
  onOpenGuide?: () => void;
}

function localizePhase(lang: 'en' | 'hi' | 'te', phase: string): string {
  if (lang === 'en') return phase;
  const mapHi: Record<string, string> = {
    'None': 'नहीं',
    'Rising (12th)': 'प्रथम चरण (12वाँ)',
    'Peak (1st)': 'मध्य चरण (1ला)',
    'Setting (2nd)': 'अंतिम चरण (2रा)',
    'Dhaiya (4th)': 'अर्धाष्टम (4था)',
    'Dhaiya (8th)': 'अष्टम शनि (8वाँ)',
  };
  const mapTe: Record<string, string> = {
    'None': 'లేదు',
    'Rising (12th)': 'ప్రారంభం (12వ)',
    'Peak (1st)': 'శిఖరం (1వ)',
    'Setting (2nd)': 'చివరి (2వ)',
    'Dhaiya (4th)': 'అర్ధాష్టమ (4వ)',
    'Dhaiya (8th)': 'అష్టమ శని (8వ)',
  };
  return (lang === 'hi' ? mapHi[phase] : mapTe[phase]) ?? phase;
}

export const GocharPage: React.FC<GocharPageProps> = ({ chart, onOpenGuide }) => {
  const lang = chart.preferences.language;
  const [dateStr, setDateStr] = useState(() => new Date().toISOString().slice(0, 10));
  const [searchDays, setSearchDays] = useState(180);
  const [events, setEvents] = useState<TransitEvent[] | null>(null);

  const transitDate = useMemo(() => new Date(`${dateStr}T12:00:00Z`), [dateStr]);
  const overlay = useMemo(() => computeTransitOverlay(chart, transitDate), [chart, transitDate]);
  const lifeStatus = useMemo(() => computeLifeStatus(chart, transitDate), [chart, transitDate]);
  const doubleTransit = useMemo(() => computeDoubleTransit(chart, transitDate), [chart, transitDate]);
  const timeline = useMemo(() => computeSadeSatiTimeline(chart, 90, transitDate), [chart, transitDate]);

  const handleSearch = () => {
    setEvents(searchTransitEvents(transitDate, searchDays, chart));
  };

  return (
    <div className="space-y-4">
      {onOpenGuide && (
        <HelpTipBanner lang={lang} text={t(lang, 'learnTermHelp')} onOpenGuide={onOpenGuide} />
      )}
      <div className="surface-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <Calendar className="w-4 h-4 shrink-0" style={{ color: 'var(--saffron)' }} />
          <label className="font-semibold">{t(lang, 'transitDate')}:</label>
          <DateSelectInput
            value={dateStr}
            onChange={setDateStr}
            language={lang}
            compact
            ariaLabelPrefix="Transit date"
            className="min-w-[196px]"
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
          {lifeStatus.sadeSati.label[lang]}
        </div>
      </div>

      {/* Plain-Language Status Cards: Sade Sati, Guru Bala, Rahu/Ketu */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className={`surface-card rounded-2xl p-3.5 border-l-4 space-y-1 ${
          lifeStatus.sadeSati.tone === 'intense'
            ? 'border-l-red-600'
            : lifeStatus.sadeSati.tone === 'caution'
              ? 'border-l-amber-600'
              : 'border-l-emerald-600'
        }`}>
          <div className="text-xs font-bold">{lifeStatus.sadeSati.label[lang]}</div>
          <p className="text-[11px] text-muted-theme leading-relaxed">{lifeStatus.sadeSati.note[lang]}</p>
          <div className="text-[10px] font-semibold opacity-80">
            {signLabel(lang, lifeStatus.sadeSati.saturnSign)} · H{lifeStatus.sadeSati.saturnHouseFromMoon} (Moon) · H{lifeStatus.sadeSati.saturnHouseFromLagna} (Lagna)
          </div>
        </div>
        <div className={`surface-card rounded-2xl p-3.5 border-l-4 space-y-1 ${
          lifeStatus.guruBala.favorable ? 'border-l-emerald-600' : 'border-l-slate-400'
        }`}>
          <div className="text-xs font-bold">{lifeStatus.guruBala.label[lang]}</div>
          <p className="text-[11px] text-muted-theme leading-relaxed">{lifeStatus.guruBala.note[lang]}</p>
          <div className="text-[10px] font-semibold opacity-80">
            {signLabel(lang, lifeStatus.guruBala.jupiterSign)} · BAV {lifeStatus.guruBala.bavScore}/8
          </div>
        </div>
        <div className="surface-card rounded-2xl p-3.5 border-l-4 border-l-teal-600 space-y-1">
          <div className="text-xs font-bold">{lifeStatus.rahuKetu.label[lang]}</div>
          <p className="text-[11px] text-muted-theme leading-relaxed">{lifeStatus.rahuKetu.note[lang]}</p>
          <div className="text-[10px] font-semibold opacity-80">
            {signLabel(lang, lifeStatus.rahuKetu.rahuSign)} / {signLabel(lang, lifeStatus.rahuKetu.ketuSign)}
          </div>
        </div>
      </div>

      {/* K.N. Rao Double Transit (Saturn + Jupiter simultaneous activation) */}
      <div className="surface-card rounded-2xl p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold" style={{ color: 'var(--saffron)' }}>
            {lang === 'hi'
              ? 'द्वि-गोचर (शनि + गुरु संयुक्त सक्रिय भाव)'
              : lang === 'te'
                ? 'ద్వి-గోచారం (శని + గురు సక్రియ భావాలు)'
                : 'Double Transit Activation (K.N. Rao: Saturn + Jupiter)'}
          </h3>
          <span className="text-[11px] text-muted-theme">
            {planetLabel(lang, 'Saturn', true)}: {signLabel(lang, doubleTransit.saturnSign)} · {planetLabel(lang, 'Jupiter', true)}: {signLabel(lang, doubleTransit.jupiterSign)}
          </span>
        </div>
        {doubleTransit.activatedHouses.length === 0 ? (
          <div className="text-xs text-muted-theme">No house receives both Saturn & Jupiter influence simultaneously on this date.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {doubleTransit.activatedHouses.map((ah) => (
              <div key={ah.house} className="surface-muted rounded-xl p-2.5 text-xs space-y-0.5 border border-theme">
                <div className="font-bold">
                  H{ah.house} · {signLabel(lang, ah.sign, true)}
                  <span className="ml-1.5 text-[10px] font-normal text-muted-theme">
                    Sa:{ah.bySaturn === 'Occupy' ? '●' : '∠'} Ju:{ah.byJupiter === 'Occupy' ? '●' : '∠'}
                  </span>
                </div>
                <div className="text-[11px] text-muted-theme">{ah.theme[lang]}</div>
              </div>
            ))}
          </div>
        )}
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

      {/* Lifetime Sade Sati & Dhaiya Timeline */}
      <div className="surface-card rounded-2xl p-4 space-y-3">
        <div>
          <h3 className="text-sm font-bold" style={{ color: 'var(--saffron)' }}>
            {lang === 'hi'
              ? 'जीवनकाल की साढ़ेसाती और ढैय्या समय-सारणी'
              : lang === 'te'
                ? 'జీవితకాల ఏలినాటి శని & అష్టమ శని కాలక్రమం'
                : 'Lifetime Sade Sati & Dhaiya Timeline'}
          </h3>
          <p className="text-[11px] text-muted-theme">
            {lang === 'hi'
              ? `आपकी जन्म चन्द्र राशि (${signLabel(lang, chart.moonSign)}) के अनुसार 90 वर्षों के सभी शनि चक्र।`
              : lang === 'te'
                ? `మీ జన్మ చంద్ర రాశి (${signLabel(lang, chart.moonSign)}) ఆధారంగా 90 సంవత్సరాల శని చక్రాలు.`
                : `Approximate 90-year Saturn cycles computed from your birth Moon (${signLabel(lang, chart.moonSign)}), refined to ~1-day accuracy.`}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {timeline.sadeSatiCycles.map((cyc) => (
            <div key={cyc.cycleNumber} className="surface-muted rounded-xl p-3 space-y-2 border border-theme">
              <div className="flex items-center justify-between gap-2 text-xs">
                <strong style={{ color: 'var(--saffron)' }}>
                  {lang === 'hi'
                    ? `साढ़ेसाती चक्र ${cyc.cycleNumber}`
                    : lang === 'te'
                      ? `ఏలినాటి శని చక్రం ${cyc.cycleNumber}`
                      : `Sade Sati Cycle ${cyc.cycleNumber}`}
                </strong>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  cyc.status === 'active'
                    ? 'bg-red-600 text-white'
                    : cyc.status === 'upcoming'
                      ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
                      : 'bg-stone-500/15 text-stone-600 dark:text-stone-300'
                }`}>
                  {statusBadgeLabel(lang, cyc.status)}
                </span>
              </div>
              <div className="text-[11px] font-mono font-semibold">
                {formatDateShort(cyc.startDate)} → {formatDateShort(cyc.endDate)}
              </div>
              <div className="space-y-1">
                {cyc.segments.map((seg, i) => (
                  <div
                    key={i}
                    className={`px-2 py-1 rounded-lg text-[10px] flex items-center justify-between gap-2 ${
                      seg.status === 'active' ? 'bg-red-500/15 font-bold' : 'surface-card'
                    }`}
                  >
                    <span>{localizePhase(lang, seg.phase)} · {signLabel(lang, seg.sign, true)}</span>
                    <span className="font-mono text-muted-theme">
                      {formatDateShort(seg.startDate)} – {formatDateShort(seg.endDate)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Dhaiya (4th & 8th) Windows */}
        {timeline.dhaiyaPeriods.length > 0 && (
          <div className="pt-2 border-t border-theme space-y-2">
            <div className="text-xs font-bold">
              {lang === 'hi'
                ? 'ढैय्या (अर्धाष्टम 4था व अष्टम 8वाँ शनि)'
                : lang === 'te'
                  ? 'అర్ధాష్టమ (4వ) & అష్టమ (8వ) శని దశలు'
                  : 'Dhaiya Windows (4th Ardhashtama & 8th Ashtama Shani)'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {timeline.dhaiyaPeriods.map((dp, idx) => (
                <div
                  key={idx}
                  className={`px-3 py-2 rounded-xl text-[11px] flex items-center justify-between gap-2 border border-theme ${
                    dp.status === 'active' ? 'bg-amber-500/20 font-bold' : 'surface-muted'
                  }`}
                >
                  <div>
                    <div className="font-semibold">{localizePhase(lang, dp.phase)} · {signLabel(lang, dp.sign)}</div>
                    <div className="font-mono text-[10px] text-muted-theme">
                      {formatDateShort(dp.startDate)} → {formatDateShort(dp.endDate)}
                    </div>
                  </div>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded surface-card border border-theme">
                    {statusBadgeLabel(lang, dp.status)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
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
