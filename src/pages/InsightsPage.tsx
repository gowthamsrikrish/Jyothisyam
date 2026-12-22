import React, { useMemo, useState } from 'react';
import { HoroscopeChart, PlanetId } from '../engine/types';
import { computeFunctionalRoles, computeHouseAspects } from '../engine/analysis';
import { NAKSHATRA_PROFILES } from '../engine/nakshatraProfile';
import { PLANET_REMEDIES, REMEDY_DISCLAIMER } from '../engine/remedies';
import { computeLifeStatus } from '../engine/sadeSati';
import { nakshatraLabel, planetLabel, signLabel, t } from '../i18n/labels';
import { HelpTipBanner } from '../components/HelpTipBanner';
import { Eye, Heart, Shield, Sparkles, Star } from 'lucide-react';

interface InsightsPageProps {
  chart: HoroscopeChart;
  onOpenGuide?: () => void;
}

type InsightsTab = 'roles' | 'aspects' | 'nakshatra' | 'remedies';

export const InsightsPage: React.FC<InsightsPageProps> = ({ chart, onOpenGuide }) => {
  const lang = chart.preferences.language;
  const [sub, setSub] = useState<InsightsTab>('roles');

  const func = useMemo(() => computeFunctionalRoles(chart.lagnaSign), [chart.lagnaSign]);
  const aspects = useMemo(() => computeHouseAspects(chart), [chart]);
  const moonNakIdx = chart.planets.Moon.nakshatraIndex;
  const moonPada = chart.planets.Moon.nakshatraPada;
  const nakProfile = NAKSHATRA_PROFILES[moonNakIdx];
  const lifeStatus = useMemo(() => computeLifeStatus(chart, new Date()), [chart]);

  // Prioritize remedies for weak Shadbala planets + active Sade Sati / Mangal
  const focusPlanets = useMemo<PlanetId[]>(() => {
    const list: PlanetId[] = [];
    if (lifeStatus.sadeSati.active) list.push('Saturn');
    if ([1, 2, 4, 7, 8, 12].includes(chart.planets.Mars.house)) list.push('Mars');
    chart.shadbala.filter((r) => !r.isStrong).forEach((r) => {
      if (!list.includes(r.planet)) list.push(r.planet);
    });
    (['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'] as PlanetId[]).forEach((p) => {
      if (!list.includes(p)) list.push(p);
    });
    return list;
  }, [chart, lifeStatus.sadeSati.active]);

  const roleBadge = (role: string) => {
    if (role === 'Yogakaraka') return 'bg-emerald-600 text-white';
    if (role === 'Benefic') return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30';
    if (role === 'Malefic') return 'bg-orange-500/15 text-orange-800 dark:text-orange-300 border border-orange-500/30';
    return 'surface-muted text-muted-theme border border-theme';
  };

  return (
    <div className="space-y-4">
      {onOpenGuide && (
        <HelpTipBanner lang={lang} text={t(lang, 'learnTermHelp')} onOpenGuide={onOpenGuide} />
      )}

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-1.5">
        {([
          ['roles', lang === 'hi' ? 'योगकारक व भूमिका' : lang === 'te' ? 'యోగకారకులు & పాత్రలు' : 'Functional Roles'],
          ['aspects', lang === 'hi' ? 'ग्रह दृष्टि (Drishti)' : lang === 'te' ? 'గ్రహ దృష్టులు (Drishti)' : 'Parashari Drishti'],
          ['nakshatra', lang === 'hi' ? 'जन्म नक्षत्र व अक्षर' : lang === 'te' ? 'జన్మ నక్షత్రం & నామాక్షరాలు' : 'Nakshatra & Syllables'],
          ['remedies', lang === 'hi' ? 'सौम्य उपाय व मार्गदर्शन' : lang === 'te' ? 'సాంప్రదాయ సూచనలు' : 'Guidance & Remedies'],
        ] as Array<[InsightsTab, string]>).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSub(id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
              sub === id ? 'bg-maroon text-amber-50 border-maroon' : 'surface-card border-theme hover:border-amber-500/60'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 1. FUNCTIONAL ROLES (YOGAKARAKA / MARAKA / BADHAKA) */}
      {sub === 'roles' && (
        <div className="space-y-3">
          <div className="surface-muted rounded-xl p-3 flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1 font-bold" style={{ color: 'var(--saffron)' }}>
              <Shield className="w-4 h-4" />
              {signLabel(lang, func.lagnaSign)} {t(lang, 'lagna')}
            </span>
            <span>
              Yogakaraka:{' '}
              <strong>{func.yogakarakas.length ? func.yogakarakas.map((p) => planetLabel(lang, p)).join(', ') : '—'}</strong>
            </span>
            <span>
              Maraka:{' '}
              <strong>{func.marakas.map((p) => planetLabel(lang, p)).join(', ')}</strong>
            </span>
            <span>
              Badhaka:{' '}
              <strong>H{func.badhakaHouse} ({planetLabel(lang, func.badhakaLord)})</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {func.roles.map((r) => (
              <div key={r.planet} className="surface-card rounded-2xl p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-sm">
                    {planetLabel(lang, r.planet)}{' '}
                    <span className="text-[11px] font-normal text-muted-theme">
                      (H{r.housesRuled.join(', H')})
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${roleBadge(r.role)}`}>
                      {r.role}
                    </span>
                    {r.isMaraka && (
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[10px] font-bold">
                        Maraka
                      </span>
                    )}
                    {r.isBadhaka && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-bold">
                        Badhaka
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-xs text-muted-theme leading-relaxed">{r.reason[lang]}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. PARASHARI DRISHTI (FULL ASPECTS) MATRIX */}
      {sub === 'aspects' && (
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-theme text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
            <Eye className="w-4 h-4" />
            {lang === 'hi'
              ? 'सभी 12 भावों पर पूर्ण पाराशरी दृष्टि (मंगल 4/8, गुरु 5/9, शनि 3/10, सभी 7)'
              : lang === 'te'
                ? '12 భావాలపై సంపూర్ణ పరాశరి దృష్టులు (కుజుడు 4/8, గురువు 5/9, శని 3/10, అన్నీ 7)'
                : 'Parashari Full Aspects on All 12 Houses (Mars 4/8, Jupiter 5/9, Saturn 3/10, All 7)'}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="surface-muted text-[11px] uppercase text-muted-theme">
                <tr>
                  <th className="py-2 px-3">{t(lang, 'house')}</th>
                  <th className="py-2 px-2">{t(lang, 'sign')}</th>
                  <th className="py-2 px-2">{t(lang, 'lord')}</th>
                  <th className="py-2 px-2">{lang === 'hi' ? 'स्थित ग्रह' : lang === 'te' ? 'ఉన్న గ్రహాలు' : 'Occupants'}</th>
                  <th className="py-2 px-3">{lang === 'hi' ? 'पूर्ण दृष्टि डालने वाले ग्रह' : lang === 'te' ? 'దృష్టి వేసే గ్రహాలు' : 'Aspected By'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-main)]">
                {aspects.map((row) => (
                  <tr key={row.house} className={[1, 7, 10].includes(row.house) ? 'bg-amber-500/5' : ''}>
                    <td className="py-2 px-3 font-bold">H{row.house}</td>
                    <td className="py-2 px-2">{signLabel(lang, row.sign)}</td>
                    <td className="py-2 px-2 font-semibold">{planetLabel(lang, row.lord)}</td>
                    <td className="py-2 px-2">
                      {row.occupants.length ? row.occupants.map((p) => planetLabel(lang, p, true)).join(', ') : '—'}
                    </td>
                    <td className="py-2 px-3 font-semibold" style={row.aspectedBy.length ? { color: 'var(--saffron)' } : undefined}>
                      {row.aspectedBy.length ? row.aspectedBy.map((p) => planetLabel(lang, p)).join(', ') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. JANMA NAKSHATRA PROFILE & BABY NAMING SYLLABLES */}
      {sub === 'nakshatra' && (
        <div className="space-y-4">
          <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-3 border-l-4" style={{ borderLeftColor: 'var(--saffron)' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold flex items-center gap-2" style={{ color: 'var(--saffron)' }}>
                <Star className="w-5 h-5" />
                {nakshatraLabel(lang, moonNakIdx)} — {t(lang, 'pada')} {moonPada}
              </h3>
              <span className="px-2.5 py-1 rounded-full surface-muted border border-theme text-xs font-bold">
                {t(lang, 'lord')}: {planetLabel(lang, nakProfile.ruler)}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-xs">
              <div className="surface-muted rounded-xl p-2.5"><div className="text-[10px] text-muted-theme">Deity</div><strong>{nakProfile.deity}</strong></div>
              <div className="surface-muted rounded-xl p-2.5"><div className="text-[10px] text-muted-theme">Symbol</div><strong>{nakProfile.symbol}</strong></div>
              <div className="surface-muted rounded-xl p-2.5"><div className="text-[10px] text-muted-theme">Gana</div><strong>{nakProfile.gana}</strong></div>
              <div className="surface-muted rounded-xl p-2.5"><div className="text-[10px] text-muted-theme">Nadi</div><strong>{nakProfile.nadi}</strong></div>
              <div className="surface-muted rounded-xl p-2.5"><div className="text-[10px] text-muted-theme">Yoni</div><strong>{nakProfile.yoni}</strong></div>
              <div className="surface-muted rounded-xl p-2.5"><div className="text-[10px] text-muted-theme">Element</div><strong>{nakProfile.element}</strong></div>
            </div>

            <div className="pt-1 space-y-1.5">
              <div className="text-xs font-bold">
                {lang === 'hi'
                  ? 'नामाक्षर (नामकरण हेतु पारंपरिक अक्षर)'
                  : lang === 'te'
                    ? 'నామాక్షరాలు (నామకరణం కోసం సాంప్రదాయ అక్షరాలు)'
                    : 'Traditional Baby-Naming Syllables (Aksharas by Pada)'}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {nakProfile.syllables.map((syl, i) => (
                  <div
                    key={i}
                    className={`rounded-xl p-3 text-center border ${
                      i + 1 === moonPada
                        ? 'bg-maroon text-amber-50 border-maroon shadow-xs'
                        : 'surface-muted border-theme'
                    }`}
                  >
                    <div className="text-[10px] opacity-80">{t(lang, 'pada')} {i + 1}</div>
                    <div className="text-lg font-black mt-0.5">{syl}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. CALM, OPTIONAL TRADITIONAL GUIDANCE & REMEDIES */}
      {sub === 'remedies' && (
        <div className="space-y-3">
          <div className="surface-muted rounded-xl p-3 text-xs flex items-start gap-2">
            <Heart className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--saffron)' }} />
            <span className="text-muted-theme">{REMEDY_DISCLAIMER[lang]}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {focusPlanets.map((pid, idx) => {
              const rem = PLANET_REMEDIES[pid];
              const isHighlighted = idx < 3;
              return (
                <div
                  key={pid}
                  className={`surface-card rounded-2xl p-4 space-y-2 ${
                    isHighlighted ? 'border-l-4 border-l-amber-600' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-sm flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" style={{ color: 'var(--saffron)' }} />
                      <span>{rem.title[lang]}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full surface-muted border border-theme text-[10px] font-semibold">
                      {rem.day[lang]}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] px-2.5 py-1.5 rounded-lg surface-muted border border-theme">
                    {rem.mantra}
                  </div>
                  <div className="text-xs text-muted-theme">
                    <strong>{lang === 'hi' ? 'दान / सेवा: ' : lang === 'te' ? 'దానం / సేవ: ' : 'Charity / Dana: '}</strong>
                    {rem.dana[lang]}
                  </div>
                  <div className="text-xs text-muted-theme">
                    <strong>{lang === 'hi' ? 'व्यावहारिक अभ्यास: ' : lang === 'te' ? 'మంచి అలవాటు: ' : 'Daily Habit: '}</strong>
                    {rem.habit[lang]}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
