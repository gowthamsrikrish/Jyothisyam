import React, { useMemo, useState } from 'react';
import { HoroscopeChart, LanguageCode } from '../engine/types';
import { ChartPlanetItem, ChartSvg } from '../components/ChartSvg';
import { formatDMS } from '../engine/constants';
import { formatDateShort } from '../engine/julian';
import { computeDasha } from '../engine/dashas';
import { computeTransitOverlay } from '../engine/gochar';
import { computeLifeStatus } from '../engine/sadeSati';
import {
  MASA_NAMES,
  NITYA_YOGA_NAMES,
  TITHI_NAMES,
  VARA_NAMES,
  dignityLabel,
  nakshatraLabel,
  planetLabel,
  signLabel,
  t,
} from '../i18n/labels';
import { HelpTipBanner } from '../components/HelpTipBanner';
import { MugguCorner, MugguDivider } from '../components/AgraharamMotifs';
import { AlertTriangle, Sparkles, Sun, Sunrise, Sunset, Clock, Compass } from 'lucide-react';

interface WorkbenchPageProps {
  chart: HoroscopeChart;
  onNavigate: (tab: string) => void;
  onToggleTransit: () => void;
}

function dignityBadgeClass(dignity: string): string {
  switch (dignity) {
    case 'Exalted':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
    case 'Moolatrikona':
    case 'Own':
      return 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30';
    case 'GreatFriend':
    case 'Friend':
      return 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30';
    case 'Debilitated':
      return 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30';
    case 'Enemy':
    case 'GreatEnemy':
      return 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30';
    default:
      return 'bg-stone-500/10 text-stone-600 dark:text-stone-300 border-stone-500/20';
  }
}

export const WorkbenchPage: React.FC<WorkbenchPageProps> = ({
  chart,
  onNavigate,
  onToggleTransit,
}) => {
  const lang: LanguageCode = chart.preferences.language;
  const [selectedHouse, setSelectedHouse] = useState<number | null>(null);
  const [showArudhas, setShowArudhas] = useState(true);

  const vimshottari = useMemo(() => computeDasha(chart, 'vimshottari', new Date(), 3), [chart]);
  const lifeStatus = useMemo(() => computeLifeStatus(chart, new Date()), [chart]);
  const transit = useMemo(
    () => (chart.preferences.showTransitsInWorkbench ? computeTransitOverlay(chart, new Date()) : null),
    [chart],
  );

  const d1Planets: ChartPlanetItem[] = chart.planetList.map((p) => ({
    id: p.id,
    sign: p.sign,
    house: p.house,
    deg: p.degreeInSign,
    isRetrograde: p.isRetrograde,
    isCombust: p.isCombust,
    isVargottama: p.isVargottama,
  }));

  const transitItems: ChartPlanetItem[] | undefined = transit
    ? (Object.keys(transit.planets) as Array<keyof typeof transit.planets>).map((pid) => ({
        id: pid,
        sign: transit.planets[pid].sign,
        house: transit.planets[pid].houseFromLagna,
        isTransit: true,
      }))
    : undefined;

  const d9 = chart.vargas.D9;
  const d9Planets: ChartPlanetItem[] = chart.planetList.map((p) => ({
    id: p.id,
    sign: d9.planets[p.id].sign,
    house: d9.planets[p.id].house,
    deg: d9.planets[p.id].deg,
    isRetrograde: p.isRetrograde,
    isVargottama: p.isVargottama,
  }));

  const d7 = chart.vargas.D7;
  const d7Planets: ChartPlanetItem[] = chart.planetList.map((p) => ({
    id: p.id,
    sign: d7.planets[p.id].sign,
    house: d7.planets[p.id].house,
    deg: d7.planets[p.id].deg,
    isRetrograde: p.isRetrograde,
  }));

  const badgesBySign = useMemo(() => {
    if (!showArudhas) return undefined;
    const map: Record<number, string[]> = {};
    for (const a of chart.jaimini.arudhaPadas) {
      if (a.code === 'AL' || a.code === 'UL') {
        if (!map[a.sign]) map[a.sign] = [];
        map[a.sign].push(a.code);
      }
    }
    return map;
  }, [chart.jaimini.arudhaPadas, showArudhas]);

  const ascendantStatus = (chart as { ascendantStatus?: string }).ascendantStatus;
  const solarStatus =
    (chart as { solarStatus?: string }).solarStatus ??
    (chart.panchang as { solarStatus?: string }).solarStatus;
  const hasHighLatAscendant = ascendantStatus === 'high_latitude_unstable';
  const hasNonStandardSolar = Boolean(solarStatus) && solarStatus !== 'calculated';
  const showMethodologyNotice = hasHighLatAscendant || hasNonStandardSolar;

  return (
    <div className="space-y-4">
      <HelpTipBanner
        lang={lang}
        text={t(lang, 'quickStartHint')}
        onOpenGuide={() => onNavigate('guide')}
      />
      {/* Editorial Telugu Agraharam Patrika Hero Masthead */}
      <section className="surface-patrika rounded-2xl px-5 sm:px-7 py-5 space-y-3.5 overflow-hidden">
        {/* Rice-flour Muggu corner motifs */}
        <MugguCorner className="absolute top-1 left-1" />
        <MugguCorner className="absolute top-1 right-1 -scale-x-100" />

        <div className="text-center relative z-10">
          <div className="text-[11px] font-semibold tracking-wider lang-te" style={{ color: 'var(--kumkum)' }}>
            {lang === 'hi' ? '॥ श्री गणेशाय नमः · शुभं भवतु ॥' : '॥ శ్రీ గణేశాయ నమః · శుభం భవతు ॥'}
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-2 relative z-10">
          <div className="min-w-0">
            <div className="text-[9.5px] uppercase tracking-[0.2em] font-bold text-muted-theme">
              {t(lang, 'rashi')} · {lang === 'te' ? 'జన్మ పత్రిక' : 'Janma Patrika'}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight truncate mt-0.5" style={{ color: 'var(--text-main)' }}>
              {chart.birth.name}
            </h1>
          </div>
          <div className="text-[11.5px] text-muted-theme tabular-nums text-left sm:text-right">
            <div className="font-semibold text-[var(--text-main)]">
              {chart.birth.date} · {chart.birth.time}
            </div>
            <div>{chart.birth.placeName}</div>
          </div>
        </div>

        <div className="relative z-10">
          <MugguDivider />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-0 sm:divide-x divide-[var(--border-main)] relative z-10">
          <div className="sm:pr-4">
            <div className="text-[9.5px] uppercase tracking-[0.14em] text-muted-theme font-bold">{t(lang, 'lagna')}</div>
            <div className="font-display text-lg font-bold leading-snug mt-0.5 tabular-nums" style={{ color: 'var(--saffron)' }}>
              {signLabel(lang, chart.lagnaSign)} <span className="text-sm font-sans font-semibold">{formatDMS(chart.lagnaDegreeInSign, false)}</span>
            </div>
            <div className="text-[10.5px] text-muted-theme">
              {nakshatraLabel(lang, chart.lagnaNakshatraIndex)} (P{chart.lagnaNakshatraPada})
            </div>
          </div>
          <div className="sm:px-4">
            <div className="text-[9.5px] uppercase tracking-[0.14em] text-muted-theme font-bold">{t(lang, 'moonRashi')}</div>
            <div className="font-display text-lg font-bold leading-snug mt-0.5">
              {signLabel(lang, chart.moonSign)}
            </div>
            <div className="text-[10.5px] text-muted-theme">
              {nakshatraLabel(lang, chart.panchang.nakshatraIndex)} (P{chart.panchang.nakshatraPada})
            </div>
          </div>
          <div className="sm:px-4">
            <div className="text-[9.5px] uppercase tracking-[0.14em] text-muted-theme font-bold">{t(lang, 'runningDasha')}</div>
            <div className="font-display text-lg font-bold leading-snug mt-0.5 truncate">
              {vimshottari.currentChain.map((n) => planetLabel(lang, n.lord as any, true)).join(' / ') || '—'}
            </div>
            <div className="text-[10.5px] text-muted-theme truncate tabular-nums">
              Bal: {vimshottari.balanceText}
            </div>
          </div>
          <div className="sm:pl-4">
            <div className="text-[9.5px] uppercase tracking-[0.14em] text-muted-theme font-bold">{t(lang, 'ayanamshaLmt')}</div>
            <div className="font-display text-lg font-bold leading-snug mt-0.5 tabular-nums">
              {chart.ayanamshaValue.toFixed(4)}°
            </div>
            <div className="text-[10.5px] text-muted-theme truncate tabular-nums">
              {chart.preferences.ayanamsha.toUpperCase()} · LMT {chart.localMeanTimeStr.slice(0, 5)}
            </div>
          </div>
        </div>
      </section>

      {showMethodologyNotice && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
          <div className="space-y-1">
            <div className="font-bold">
              {lang === 'te'
                ? 'గణన విధాన సూచన (అధిక అక్షాంశం / ధ్రువ ప్రాంతం)'
                : lang === 'hi'
                  ? 'गणना पद्धति सूचना (उच्च अक्षांश / ध्रुवीय क्षेत्र)'
                  : 'Methodology Notice (High-Latitude / Polar Coordinates)'}
            </div>
            {hasHighLatAscendant && (
              <p className="text-[11.5px] leading-snug opacity-90">
                {lang === 'te'
                  ? 'ఈ స్థలం ధ్రువ వృత్తం దగ్గర (|అక్షాంశం| ≥ 66°) ఉంది. కృత్రిమ పరిమితి లేకుండా లగ్న గణన జరిగింది; హోల్ సైన్ రాశులు స్థిరంగా ఉంటాయి కానీ అంశ/భావ మధ్యాలు వేగంగా మారవచ్చు.'
                  : lang === 'hi'
                    ? 'यह स्थान ध्रुवीय वृत्त के निकट (|अक्षांश| ≥ 66°) है। लग्न की गणना बिना कृत्रिम सीमा के हुई है; संपूर्ण राशि (Whole Sign) भाव स्थिर रहते हैं, पर असमान भाव मध्य तेज़ी से बदल सकते हैं।'
                    : 'This location lies near or inside a polar circle (|latitude| ≥ 66°). The Ascendant is computed without artificial latitude clamping; Whole Sign houses remain defined, while unequal house cusps and ascendant degrees can shift rapidly.'}
              </p>
            )}
            {hasNonStandardSolar && (
              <p className="text-[11.5px] leading-snug opacity-90">
                {solarStatus === 'polar_day'
                  ? lang === 'te'
                    ? 'ధ్రువ పగలు (Polar Day): ఈ తేదీన సూర్యుడు అస్తమించడు. కృత్రిమ 06:00/18:00 సమయాలకు బదులుగా సూర్యోదయ/సూర్యాస్తమయ వివరాలు "—" గా చూపబడ్డాయి.'
                    : lang === 'hi'
                      ? 'ध्रुवीय दिन (Polar Day): इस तिथि पर सूर्य अस्त नहीं होता। काल्पनिक 06:00/18:00 समय के बजाय सूर्योदय/सूर्यास्त "—" दिखाए गए हैं।'
                      : 'Polar Day (Midnight Sun): the Sun remains above the horizon on this date, so sunrise/sunset-dependent timings display explicitly rather than using synthetic 06:00/18:00 fallbacks.'
                  : solarStatus === 'polar_night'
                    ? lang === 'te'
                      ? 'ధ్రువ రాత్రి (Polar Night): ఈ తేదీన సూర్యుడు ఉదయించడు. కృత్రిమ 06:00/18:00 సమయాలకు బదులుగా సూర్యోదయ/సూర్యాస్తమయ వివరాలు "—" గా చూపబడ్డాయి.'
                      : lang === 'hi'
                        ? 'ध्रुवीय रात्रि (Polar Night): इस तिथि पर सूर्य उदय नहीं होता। काल्पनिक 06:00/18:00 समय के बजाय सूर्योदय/सूर्यास्त "—" दिखाए गए हैं।'
                        : 'Polar Night: the Sun remains below the horizon on this date, so sunrise/sunset-dependent timings display explicitly rather than using synthetic 06:00/18:00 fallbacks.'
                    : lang === 'te'
                      ? 'ఈ ప్రాంతం/తేదీకి సూర్యోదయ/సూర్యాస్తమయ సమయాలు లభించలేదు; కృత్రిమ విలువలు ఉపయోగించబడలేదు.'
                      : lang === 'hi'
                        ? 'इस स्थान/तिथि के लिए सूर्योदय/सूर्यास्त उपलब्ध नहीं है; काल्पनिक मान उपयोग नहीं किए गए हैं।'
                        : 'Sunrise and sunset could not be determined for this location and date; no synthetic placeholder times are substituted.'}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Current Planetary Status Strip (Sade Sati, Guru Bala, Rahu/Ketu) */}
      <button
        type="button"
        onClick={() => onNavigate('gochar')}
        className="w-full text-left surface-card rounded-2xl p-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 hover:border-[var(--border-strong)] hover:shadow-md transition cursor-pointer"
        title="Tap for full Gochar & lifetime Sade Sati timeline"
        aria-label="Open Gochar and Sade Sati lifetime timeline"
      >
        <div className={`rounded-xl px-3.5 py-2.5 border-l-3 text-xs ${
          lifeStatus.sadeSati.tone === 'intense'
            ? 'bg-red-500/10 border-l-red-700'
            : lifeStatus.sadeSati.tone === 'caution'
              ? 'bg-amber-500/12 border-l-amber-600'
              : 'bg-emerald-500/10 border-l-emerald-700'
        }`}>
          <div className="font-bold text-[var(--text-main)]">{lifeStatus.sadeSati.label[lang]}</div>
          <div className="text-[11px] text-muted-theme mt-0.5 line-clamp-2">{lifeStatus.sadeSati.note[lang]}</div>
        </div>
        <div className={`rounded-xl px-3.5 py-2.5 border-l-3 text-xs ${
          lifeStatus.guruBala.favorable
            ? 'bg-emerald-500/10 border-l-emerald-700'
            : 'surface-muted border-l-stone-400'
        }`}>
          <div className="font-bold text-[var(--text-main)]">{lifeStatus.guruBala.label[lang]}</div>
          <div className="text-[11px] text-muted-theme mt-0.5 line-clamp-2">{lifeStatus.guruBala.note[lang]}</div>
        </div>
        <div className="rounded-xl px-3.5 py-2.5 border-l-3 border-l-teal-700 text-xs surface-muted">
          <div className="font-bold text-[var(--text-main)]">{lifeStatus.rahuKetu.label[lang]}</div>
          <div className="text-[11px] text-muted-theme mt-0.5 line-clamp-2">{lifeStatus.rahuKetu.note[lang]}</div>
        </div>
      </button>

      {/* Chart overlay toggles */}
      <div className="no-print flex flex-wrap items-center gap-2 text-xs">
        <button
          type="button"
          onClick={onToggleTransit}
          className={`px-3 py-1.5 rounded-full border font-semibold transition cursor-pointer ${
            chart.preferences.showTransitsInWorkbench
              ? 'bg-sky-600 text-white border-sky-600'
              : 'surface-card border-theme hover:border-amber-500/60'
          }`}
        >
          {t(lang, 'overlayTransits')}
        </button>
        <button
          type="button"
          onClick={() => setShowArudhas((v) => !v)}
          className={`px-3 py-1.5 rounded-full border font-semibold transition cursor-pointer ${
            showArudhas
              ? 'bg-teal-700 text-white border-teal-700'
              : 'surface-card border-theme hover:border-amber-500/60'
          }`}
        >
          {t(lang, 'arudhaBadges')}
        </button>
        <span className="text-[11px] text-muted-theme ml-auto hidden sm:inline">
          {t(lang, 'prarabdhaGraha')}: <strong className="text-amber-700 dark:text-amber-400">{planetLabel(lang, chart.prarabdhaGraha.lord)}</strong> (H{chart.prarabdhaGraha.house})
        </span>
      </div>

      {/* Main 3-Chart Workbench: D1, D9, D7 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        <ChartSvg
          title={t(lang, 'rashi')}
          subtitle={`${chart.birth.date} · ${chart.birth.time}`}
          style={chart.preferences.chartStyle}
          language={lang}
          lagnaSign={chart.lagnaSign}
          planets={d1Planets}
          transitPlanets={transitItems}
          savBySign={chart.ashtakavarga.sav}
          badgesBySign={badgesBySign}
          showDegrees={chart.preferences.showDegreesInChart}
          showRetro={chart.preferences.showRetroInChart}
          selectedHouse={selectedHouse}
          onSelectHouse={(h) => setSelectedHouse(h === selectedHouse ? null : h)}
        />
        <ChartSvg
          title={t(lang, 'navamsha')}
          subtitle={t(lang, 'navamshaSub')}
          style={chart.preferences.chartStyle}
          language={lang}
          lagnaSign={d9.lagnaSign}
          planets={d9Planets}
          showDegrees={false}
          showRetro={chart.preferences.showRetroInChart}
        />
        <ChartSvg
          title={t(lang, 'saptamsha')}
          subtitle={t(lang, 'saptamshaSub')}
          style={chart.preferences.chartStyle}
          language={lang}
          lagnaSign={d7.lagnaSign}
          planets={d7Planets}
          showDegrees={false}
          showRetro={chart.preferences.showRetroInChart}
        />
      </div>

      {/* Selected house quick detail */}
      {selectedHouse && (
        <div className="surface-muted rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <strong>House {selectedHouse}</strong> ({signLabel(lang, (chart.lagnaSign + selectedHouse - 1) % 12)}) ·
            Lord: <strong>{planetLabel(lang, chart.houses[selectedHouse - 1].lord)}</strong> ·
            SAV Bindus: <strong>{chart.ashtakavarga.sav[(chart.lagnaSign + selectedHouse - 1) % 12]}</strong> ·
            Bhava Bala: <strong>{chart.bhavaBala[selectedHouse - 1].totalRupas} Rupas</strong>
          </div>
          <button
            type="button"
            onClick={() => setSelectedHouse(null)}
            className="text-[11px] font-semibold underline cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}

      {/* Planet Details Table */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-theme flex items-center justify-between">
          <h3 className="font-display text-lg font-bold flex items-center gap-2">
            <Compass className="w-4 h-4" style={{ color: 'var(--gold)' }} />
            <span>{t(lang, 'planets')} <span className="text-xs font-sans font-medium text-muted-theme">· Sidereal ({chart.ayanamshaName})</span></span>
          </h3>
          <span className="text-[10px] text-muted-theme">R=Retro · ^=Combust · *=Vargottama · MB=Mrityu Bhaga</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left whitespace-nowrap">
            <thead className="surface-muted text-[11px] text-muted-theme uppercase">
              <tr>
                <th className="py-2 px-3">{t(lang, 'graha')}</th>
                <th className="py-2 px-2">{t(lang, 'sign')}</th>
                <th className="py-2 px-2">{t(lang, 'degree')}</th>
                <th className="py-2 px-2">H</th>
                <th className="py-2 px-2">{t(lang, 'nakshatra')} (P)</th>
                <th className="py-2 px-2">D9</th>
                <th className="py-2 px-2">{t(lang, 'dignity')}</th>
                <th className="py-2 px-2">{t(lang, 'baladi')}</th>
                <th className="py-2 px-3">{t(lang, 'marks')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-main)]">
              <tr className="bg-amber-500/5">
                <td className="py-2 px-3 font-bold" style={{ color: 'var(--saffron)' }}>{t(lang, 'lagna')}</td>
                <td className="py-2 px-2 font-medium">{signLabel(lang, chart.lagnaSign)}</td>
                <td className="py-2 px-2 font-mono">{formatDMS(chart.lagnaDegreeInSign)}</td>
                <td className="py-2 px-2">1</td>
                <td className="py-2 px-2">{nakshatraLabel(lang, chart.lagnaNakshatraIndex)} ({chart.lagnaNakshatraPada})</td>
                <td className="py-2 px-2">{signLabel(lang, d9.lagnaSign)}</td>
                <td className="py-2 px-2 text-muted-theme">Asc</td>
                <td className="py-2 px-2 text-muted-theme">—</td>
                <td className="py-2 px-3 text-muted-theme">Chalit {chart.preferences.houseSystem}</td>
              </tr>
              {chart.planetList.map((p) => (
                <tr key={p.id} className="hover:bg-amber-500/5 transition">
                  <td className="py-2 px-3 font-bold">{planetLabel(lang, p.id)}</td>
                  <td className="py-2 px-2">{signLabel(lang, p.sign)}</td>
                  <td className="py-2 px-2 font-mono">{formatDMS(p.degreeInSign)}</td>
                  <td className="py-2 px-2 font-semibold">{p.house}</td>
                  <td className="py-2 px-2">
                    {nakshatraLabel(lang, p.nakshatraIndex)} ({p.nakshatraPada})
                    <span className="text-[10px] text-muted-theme ml-1">· {planetLabel(lang, p.nakshatraLord, true)}</span>
                  </td>
                  <td className="py-2 px-2">{signLabel(lang, p.navamshaSign)}</td>
                  <td className="py-2 px-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${dignityBadgeClass(p.dignity)}`}>
                      {dignityLabel(lang, p.dignity)}
                    </span>
                  </td>
                  <td className="py-2 px-2 text-muted-theme">{p.baladiAvastha.split(' ')[0]}</td>
                  <td className="py-2 px-3 space-x-1">
                    {p.isRetrograde && p.id !== 'Rahu' && p.id !== 'Ketu' && (
                      <span className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold">R</span>
                    )}
                    {p.isCombust && (
                      <span className="px-1.5 py-0.5 rounded bg-orange-500/15 text-orange-700 dark:text-orange-300 text-[10px] font-bold">^</span>
                    )}
                    {p.isVargottama && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">V</span>
                    )}
                    {p.isPushkaraNavamsha && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-bold">PN</span>
                    )}
                    {p.isMrityuBhaga && (
                      <span className="px-1.5 py-0.5 rounded bg-red-500/15 text-red-700 dark:text-red-300 text-[10px] font-bold">MB</span>
                    )}
                    {p.inPlanetaryWarWith && (
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-700 dark:text-rose-300 text-[10px] font-bold">War</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Panchang + Running Dasha Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        <div className="surface-card rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Sun className="w-4 h-4" style={{ color: 'var(--saffron)' }} />
              <span>{t(lang, 'birthPanchang')}</span>
            </h3>
            <span className="text-[11px] font-semibold text-muted-theme">
              {chart.panchang.samvatsaraName} · {MASA_NAMES[lang][chart.panchang.masaIndex]}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="surface-muted rounded-xl p-2.5">
              <div className="text-[10px] text-muted-theme font-semibold">{t(lang, 'tithi')}</div>
              <div className="font-bold">{TITHI_NAMES[lang][chart.panchang.tithiIndex]}</div>
              <div className="text-[10px] text-muted-theme">{chart.panchang.tithiPercentLeft}% {t(lang, 'remaining')}</div>
            </div>
            <div className="surface-muted rounded-xl p-2.5">
              <div className="text-[10px] text-muted-theme font-semibold">{t(lang, 'vara')}</div>
              <div className="font-bold">{VARA_NAMES[lang][chart.panchang.varaIndex]}</div>
              <div className="text-[10px] text-muted-theme">{t(lang, 'lord')}: {planetLabel(lang, chart.panchang.varaLord)}</div>
            </div>
            <div className="surface-muted rounded-xl p-2.5">
              <div className="text-[10px] text-muted-theme font-semibold">{t(lang, 'nakshatra')}</div>
              <div className="font-bold">{nakshatraLabel(lang, chart.panchang.nakshatraIndex)} (P{chart.panchang.nakshatraPada})</div>
              <div className="text-[10px] text-muted-theme">{chart.panchang.nakshatraPercentLeft}% {t(lang, 'left')}</div>
            </div>
            <div className="surface-muted rounded-xl p-2.5">
              <div className="text-[10px] text-muted-theme font-semibold">{t(lang, 'yogaKarana')}</div>
              <div className="font-bold">{NITYA_YOGA_NAMES[lang][chart.panchang.yogaIndex]}</div>
              <div className="text-[10px] text-muted-theme">{chart.panchang.karanaName}</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1 text-muted-theme">
            <span className="inline-flex items-center gap-1"><Sunrise className="w-3.5 h-3.5 text-amber-600" /> {chart.panchang.sunriseLocal}</span>
            <span className="inline-flex items-center gap-1"><Sunset className="w-3.5 h-3.5 text-orange-600" /> {chart.panchang.sunsetLocal}</span>
            <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {t(lang, 'rahuKaal')}: {chart.panchang.rahuKaal[0]}–{chart.panchang.rahuKaal[1]}</span>
          </div>
        </div>

        <div className="surface-card rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" style={{ color: 'var(--saffron)' }} />
              <span>Vimshottari {t(lang, 'runningDasha')}</span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('dashas')}
              className="text-xs font-semibold hover:underline cursor-pointer"
              style={{ color: 'var(--saffron)' }}
            >
              {t(lang, 'openDashas')}
            </button>
          </div>
          <div className="space-y-1.5">
            {vimshottari.currentChain.map((node, i) => (
              <div key={i} className="surface-muted rounded-xl px-3 py-2 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-muted-theme mr-2">
                    {['MD', 'AD', 'PD', 'SD'][node.level - 1]}
                  </span>
                  <span className="font-bold">{planetLabel(lang, node.lord as any)}</span>
                </div>
                <div className="font-mono text-[11px] text-muted-theme">
                  {formatDateShort(node.startDate)} → {formatDateShort(node.endDate)}
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {['yogas', 'strengths', 'jaimini', 'gochar'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => onNavigate(tab)}
                className="px-2.5 py-1 rounded-lg border border-theme surface-card text-[11px] font-semibold hover:border-amber-600/50 cursor-pointer capitalize"
              >
                {t(lang, tab)} →
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
