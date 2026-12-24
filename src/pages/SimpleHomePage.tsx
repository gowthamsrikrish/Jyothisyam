import React, { useMemo, useState } from 'react';
import { HoroscopeChart, LanguageCode, PlanetId } from '../engine/types';
import { computeLifeStatus, computeSadeSatiTimeline } from '../engine/sadeSati';
import { computeDasha } from '../engine/dashas';
import { NAKSHATRA_PROFILES } from '../engine/nakshatraProfile';
import { PLANET_REMEDIES, REMEDY_DISCLAIMER } from '../engine/remedies';
import { formatDateShort } from '../engine/julian';
import {
  PLANET_CHAPTER_THEMES,
  RASHI_PLAIN_TRAITS,
  SIMPLE_UI,
  pickText,
} from '../i18n/simpleLifeCopy';
import { nakshatraLabel, planetLabel, signLabel } from '../i18n/labels';
import { MugguDivider } from '../components/AgraharamMotifs';
import {
  CalendarHeart,
  ChevronDown,
  ChevronUp,
  Compass,
  Flame,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
} from 'lucide-react';

interface SimpleHomePageProps {
  chart: HoroscopeChart;
  onNavigate: (tab: 'dailyPanchang' | 'muhurtham' | 'compatibility' | 'guide') => void;
  onSwitchToPandit: () => void;
}

export const SimpleHomePage: React.FC<SimpleHomePageProps> = ({
  chart,
  onNavigate,
  onSwitchToPandit,
}) => {
  const lang: LanguageCode = chart.preferences.language;
  const ui = SIMPLE_UI[lang];

  const [showTimeline, setShowTimeline] = useState(false);
  const [showRemedies, setShowRemedies] = useState(false);

  const lifeStatus = useMemo(() => computeLifeStatus(chart, new Date()), [chart]);
  const vimshottari = useMemo(() => computeDasha(chart, 'vimshottari', new Date(), 2), [chart]);
  const timeline = useMemo(
    () => (showTimeline ? computeSadeSatiTimeline(chart, 90, new Date()) : null),
    [showTimeline, chart],
  );

  const moonNakIdx = chart.planets.Moon.nakshatraIndex;
  const moonPada = chart.planets.Moon.nakshatraPada;
  const nakProfile = NAKSHATRA_PROFILES[moonNakIdx];
  const rashiTrait = RASHI_PLAIN_TRAITS[chart.moonSign];
  const lagnaTrait = RASHI_PLAIN_TRAITS[chart.lagnaSign];

  const currentMD = vimshottari.currentChain[0];
  const currentAD = vimshottari.currentChain[1];
  const mdPlanet = (currentMD?.lord as PlanetId) || 'Moon';
  const adPlanet = (currentAD?.lord as PlanetId) || mdPlanet;
  const mdTheme = PLANET_CHAPTER_THEMES[mdPlanet];
  const adTheme = PLANET_CHAPTER_THEMES[adPlanet];

  const focusRemedyPlanets = useMemo<PlanetId[]>(() => {
    const out: PlanetId[] = [];
    if (lifeStatus.sadeSati.active) out.push('Saturn');
    if ([1, 2, 4, 7, 8, 12].includes(chart.planets.Mars.house)) out.push('Mars');
    if (!out.includes(mdPlanet)) out.push(mdPlanet);
    if (!out.includes(adPlanet)) out.push(adPlanet);
    if (!out.includes('Jupiter')) out.push('Jupiter');
    return out.slice(0, 4);
  }, [lifeStatus.sadeSati.active, chart.planets.Mars.house, mdPlanet, adPlanet]);

  const shaniToneClasses =
    lifeStatus.sadeSati.tone === 'intense'
      ? 'border-l-4 border-l-rose-600 bg-rose-500/8'
      : lifeStatus.sadeSati.tone === 'caution'
        ? 'border-l-4 border-l-amber-600 bg-amber-500/8'
        : 'border-l-4 border-l-emerald-600 bg-emerald-500/8';

  const shaniBadgeClasses =
    lifeStatus.sadeSati.tone === 'intense'
      ? 'bg-rose-600/15 text-rose-800 dark:text-rose-200'
      : lifeStatus.sadeSati.tone === 'caution'
        ? 'bg-amber-600/15 text-amber-800 dark:text-amber-200'
        : 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-200';

  return (
    <div className="space-y-5">
      {/* 1. YOUR BIRTH SKY (Plain-language identity cards — zero jargon) */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2 px-0.5">
          <Star className="w-4 h-4 shrink-0" style={{ color: 'var(--gold)' }} aria-hidden="true" />
          <h2 className="font-display text-xl font-bold leading-tight" style={{ color: 'var(--text-main)' }}>
            {ui.yourBirthSky}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Moon Rashi */}
          <div className="surface-card jari-top rounded-2xl p-4 space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted-theme">
              {ui.moonRashiLabel}
            </div>
            <div className="font-display text-2xl font-bold" style={{ color: 'var(--kumkum)' }}>
              {signLabel(lang, chart.moonSign)}
            </div>
            <p className="text-xs text-muted-theme leading-relaxed">
              {pickText(lang, rashiTrait)}
            </p>
          </div>

          {/* Birth Star / Nakshatra + Aksharas */}
          <div className="surface-card jari-top rounded-2xl p-4 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted-theme">
              {ui.birthStarLabel}
            </div>
            <div className="font-display text-2xl font-bold leading-tight" style={{ color: 'var(--peacock)' }}>
              {nakshatraLabel(lang, moonNakIdx)}{' '}
              <span className="text-sm font-sans font-semibold text-muted-theme">
                ({lang === 'te' ? `పాదం ${moonPada}` : lang === 'hi' ? `पद ${moonPada}` : `Pada ${moonPada}`})
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-muted-theme font-medium">{ui.nameLetters}:</span>
              {nakProfile.syllables.map((syl, i) => (
                <span
                  key={i}
                  className={`px-2 py-0.5 rounded-full font-bold border ${
                    i + 1 === moonPada
                      ? 'bg-amber-700 text-amber-50 border-amber-700 dark:bg-amber-400 dark:text-stone-950 dark:border-amber-300'
                      : 'surface-muted border-theme text-muted-theme'
                  }`}
                >
                  {syl}
                </span>
              ))}
            </div>
            <div className="text-[11px] text-muted-theme">
              {ui.starDeity}: <strong className="text-[var(--text-main)]">{nakProfile.deity}</strong>
            </div>
          </div>

          {/* Rising Sign / Outer Nature */}
          <div className="surface-card jari-top rounded-2xl p-4 space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted-theme">
              {ui.risingNote}
            </div>
            <div className="font-display text-2xl font-bold" style={{ color: 'var(--saffron)' }}>
              {signLabel(lang, chart.lagnaSign)}
            </div>
            <p className="text-xs text-muted-theme leading-relaxed">
              {pickText(lang, lagnaTrait)}
            </p>
          </div>
        </div>
      </section>

      <MugguDivider label={lang === 'te' ? 'ప్రస్తుత స్థితి' : lang === 'hi' ? 'वर्तमान स्थिति' : 'Today'} />

      {/* 2. WHAT'S GOING ON RIGHT NOW (Sade Sati, Guru Bala, Rahu-Ketu) */}
      <section className="space-y-2.5">
        <div className="px-0.5">
          <h2 className="font-display text-xl font-bold leading-tight" style={{ color: 'var(--text-main)' }}>
            {ui.lifeWeather}
          </h2>
          <p className="text-xs text-muted-theme mt-0.5">{ui.lifeWeatherSub}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {/* Sade Sati / Shani */}
          <div className={`surface-card rounded-2xl p-4 space-y-2 ${shaniToneClasses}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wide text-muted-theme">
                {ui.sadeSatiTitle}
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold shrink-0 ${shaniBadgeClasses}`}>
                {lifeStatus.sadeSati.active
                  ? lang === 'te' ? 'నడుస్తోంది' : lang === 'hi' ? 'चालू' : 'Active'
                  : lang === 'te' ? 'లేదు' : lang === 'hi' ? 'नहीं है' : 'Clear'}
              </span>
            </div>
            <div className="font-bold text-sm" style={{ color: 'var(--text-main)' }}>
              {pickText(lang, lifeStatus.sadeSati.label)}
            </div>
            <p className="text-xs text-muted-theme leading-relaxed">
              {pickText(lang, lifeStatus.sadeSati.note)}
            </p>
            <button
              type="button"
              onClick={() => setShowTimeline((v) => !v)}
              className="inline-flex items-center gap-1 text-[11.5px] font-bold cursor-pointer hover:underline pt-1"
              style={{ color: 'var(--kumkum)' }}
            >
              {showTimeline ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              {showTimeline ? ui.hideShaniTimeline : ui.seeShaniTimeline}
            </button>
          </div>

          {/* Guru Bala */}
          <div className="surface-card rounded-2xl p-4 space-y-2 border-l-4 border-l-amber-500 bg-amber-500/5">
            <div className="flex items-start justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wide text-muted-theme">
                {ui.guruTitle}
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold shrink-0 ${
                  lifeStatus.guruBala.favorable
                    ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-200'
                    : 'bg-amber-600/15 text-amber-800 dark:text-amber-200'
                }`}
              >
                {lifeStatus.guruBala.favorable
                  ? lang === 'te' ? 'బలం ఉంది' : lang === 'hi' ? 'शुभ' : 'Supportive'
                  : lang === 'te' ? 'సాధారణం' : lang === 'hi' ? 'सामान्य' : 'Steady'}
              </span>
            </div>
            <div className="font-bold text-sm" style={{ color: 'var(--text-main)' }}>
              {pickText(lang, lifeStatus.guruBala.label)}
            </div>
            <p className="text-xs text-muted-theme leading-relaxed">
              {pickText(lang, lifeStatus.guruBala.note).replace(/\s*\(BAV\s+\d+\/\d+\)/gi, '')}
            </p>
          </div>

          {/* Rahu–Ketu Focus */}
          <div className="surface-card rounded-2xl p-4 space-y-2 border-l-4 border-l-teal-600 bg-teal-500/5">
            <div className="flex items-start justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wide text-muted-theme">
                {ui.rahuKetuTitle}
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold shrink-0 ${
                  lifeStatus.rahuKetu.rahuSupportive
                    ? 'bg-teal-600/15 text-teal-800 dark:text-teal-200'
                    : 'surface-muted text-muted-theme border border-theme'
                }`}
              >
                {lifeStatus.rahuKetu.rahuSupportive
                  ? lang === 'te' ? 'సహాయకరం' : lang === 'hi' ? 'सहायक' : 'Helpful'
                  : lang === 'te' ? 'సమతుల్యం' : lang === 'hi' ? 'संतुलित' : 'Mindful'}
              </span>
            </div>
            <div className="font-bold text-sm" style={{ color: 'var(--text-main)' }}>
              {pickText(lang, lifeStatus.rahuKetu.label)}
            </div>
            <p className="text-xs text-muted-theme leading-relaxed">
              {pickText(lang, lifeStatus.rahuKetu.note)}
            </p>
          </div>
        </div>

        {/* Expandable Sade Sati 90-Year Timeline */}
        {showTimeline && timeline && (
          <div className="surface-card rounded-2xl p-4 space-y-3">
            <div className="font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--saffron)' }}>
              {lang === 'te' ? 'మీ జీవితంలో ఏలినాటి శని కాలాలు' : lang === 'hi' ? 'जीवन में साढ़े साती के चक्र' : 'Your Sade Sati Life Cycles'}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {timeline.sadeSatiCycles.map((cyc) => (
                <div
                  key={cyc.cycleNumber}
                  className={`rounded-xl p-3 border text-xs space-y-1 ${
                    cyc.status === 'active'
                      ? 'border-amber-600 bg-amber-500/12'
                      : 'surface-muted border-theme'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">
                      {lang === 'te' ? `చక్రం ${cyc.cycleNumber}` : lang === 'hi' ? `चक्र ${cyc.cycleNumber}` : `Cycle ${cyc.cycleNumber}`}
                    </span>
                    <span className="text-[10px] font-bold uppercase text-muted-theme">
                      {cyc.status}
                    </span>
                  </div>
                  <div className="font-semibold tabular-nums">
                    {formatDateShort(cyc.startDate)} – {formatDateShort(cyc.endDate)}
                  </div>
                  <div className="text-[11px] text-muted-theme space-y-0.5 pt-0.5">
                    {cyc.segments.map((seg) => (
                      <div key={seg.phase + seg.startDate.getTime()}>
                        {seg.phase}: {formatDateShort(seg.startDate)} – {formatDateShort(seg.endDate)}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3. CURRENT LIFE CHAPTER (Plain-language Dasha) */}
      {currentMD && (
        <section className="surface-patrika rounded-2xl p-5 space-y-3">
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold leading-tight" style={{ color: 'var(--text-main)' }}>
                {ui.currentChapterTitle}
              </h2>
              <p className="text-xs text-muted-theme">{ui.currentChapterSub}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-600/35 text-xs font-bold" style={{ color: 'var(--kumkum)' }}>
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {planetLabel(lang, mdPlanet)} – {planetLabel(lang, adPlanet)}
            </span>
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="surface-card rounded-xl p-3.5 space-y-1">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-bold uppercase text-muted-theme">{ui.mainTheme}</span>
                <span className="font-semibold tabular-nums text-muted-theme">
                  {ui.until} {formatDateShort(currentMD.endDate)}
                </span>
              </div>
              <div className="font-bold text-sm" style={{ color: 'var(--saffron)' }}>
                {planetLabel(lang, mdPlanet)} · {pickText(lang, mdTheme.title)}
              </div>
              <p className="text-xs text-muted-theme leading-relaxed">{pickText(lang, mdTheme.summary)}</p>
            </div>

            {currentAD && (
              <div className="surface-card rounded-xl p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-bold uppercase text-muted-theme">{ui.subTheme}</span>
                  <span className="font-semibold tabular-nums text-muted-theme">
                    {ui.until} {formatDateShort(currentAD.endDate)}
                  </span>
                </div>
                <div className="font-bold text-sm" style={{ color: 'var(--peacock)' }}>
                  {planetLabel(lang, adPlanet)} · {pickText(lang, adTheme.title)}
                </div>
                <p className="text-xs text-muted-theme leading-relaxed">{pickText(lang, adTheme.summary)}</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. EVERYDAY ESSENTIALS (4 big friendly tiles) */}
      <section className="space-y-2.5">
        <h2 className="font-display text-xl font-bold px-0.5" style={{ color: 'var(--text-main)' }}>
          {ui.quickActions}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('dailyPanchang')}
            className="surface-card rounded-2xl p-4 text-left hover:border-[var(--border-strong)] transition cursor-pointer space-y-2"
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-amber-500/15" style={{ color: 'var(--saffron)' }}>
              <Sun className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="font-bold text-sm">{ui.actionPanchangTitle}</div>
            <p className="text-xs text-muted-theme leading-snug">{ui.actionPanchangDesc}</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('muhurtham')}
            className="surface-card rounded-2xl p-4 text-left hover:border-[var(--border-strong)] transition cursor-pointer space-y-2"
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-rose-500/15" style={{ color: 'var(--kumkum)' }}>
              <CalendarHeart className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="font-bold text-sm">{ui.actionMuhurthamTitle}</div>
            <p className="text-xs text-muted-theme leading-snug">{ui.actionMuhurthamDesc}</p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('compatibility')}
            className="surface-card rounded-2xl p-4 text-left hover:border-[var(--border-strong)] transition cursor-pointer space-y-2"
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-teal-500/15" style={{ color: 'var(--peacock)' }}>
              <HeartHandshake className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="font-bold text-sm">{ui.actionMatchTitle}</div>
            <p className="text-xs text-muted-theme leading-snug">{ui.actionMatchDesc}</p>
          </button>

          <button
            type="button"
            onClick={() => setShowRemedies((v) => !v)}
            className="surface-card rounded-2xl p-4 text-left hover:border-[var(--border-strong)] transition cursor-pointer space-y-2"
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-emerald-500/15" style={{ color: 'var(--toranam)' }}>
              <Flame className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="font-bold text-sm flex items-center justify-between gap-2">
              <span>{ui.actionRemediesTitle}</span>
              {showRemedies ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
            </div>
            <p className="text-xs text-muted-theme leading-snug">{ui.actionRemediesDesc}</p>
          </button>
        </div>
      </section>

      {/* Expandable Gentle Remedies Section */}
      {showRemedies && (
        <section className="surface-card rounded-2xl p-4 space-y-3">
          <div>
            <h3 className="font-display text-lg font-bold" style={{ color: 'var(--kumkum)' }}>
              {ui.gentleRemediesHeading}
            </h3>
            <p className="text-xs text-muted-theme">{ui.gentleRemediesSub}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {focusRemedyPlanets.map((pid) => {
              const rem = PLANET_REMEDIES[pid];
              return (
                <div key={pid} className="surface-muted rounded-xl p-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm">{pickText(lang, rem.title)}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 font-semibold text-[10.5px]">
                      {pickText(lang, rem.day)}
                    </span>
                  </div>
                  <div className="text-muted-theme">
                    <strong className="text-[var(--text-main)]">Habit:</strong> {pickText(lang, rem.habit)}
                  </div>
                  <div className="text-muted-theme">
                    <strong className="text-[var(--text-main)]">Charity:</strong> {pickText(lang, rem.dana)}
                  </div>
                  <div className="text-[11px] font-mono text-muted-theme pt-0.5">
                    {rem.mantra}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-start gap-2 text-[11px] text-muted-theme pt-1 border-t border-theme">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>{REMEDY_DISCLAIMER[lang]}</span>
          </div>
        </section>
      )}

      {/* 5. Calm Pandit Mode Invitation */}
      <div className="surface-muted rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <Compass className="w-4 h-4 shrink-0" style={{ color: 'var(--saffron)' }} aria-hidden="true" />
          <span className="text-muted-theme leading-snug">{ui.panditTeaser}</span>
        </div>
        <button
          type="button"
          onClick={onSwitchToPandit}
          className="px-3.5 py-2 rounded-xl bg-maroon text-amber-50 text-xs font-bold whitespace-nowrap cursor-pointer"
        >
          {ui.panditCta}
        </button>
      </div>
    </div>
  );
};
