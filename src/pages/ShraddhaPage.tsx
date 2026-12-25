import React, { useEffect, useMemo, useState } from 'react';
import { AppPreferences, CityEntry, HoroscopeChart, LanguageCode } from '../engine/types';
import { formatCityDisplay } from '../engine/atlas';
import {
  DepartedProfile,
  ShraddhaRule,
  buildShraddhaShareText,
  computeAnnualSamvatsarikams,
  computeFirstYearSchedule,
  computePassingTithi,
  computePitruPaksha,
  findNextMasaTithiDates,
} from '../engine/shraddha';
import { loadPitruProfiles, savePitruProfiles } from '../utils/storage';
import { DateSelectInput } from '../components/DateSelectInput';
import { TimeSelectInput } from '../components/TimeSelectInput';
import { CitySearchInput } from '../components/CitySearchInput';
import { MASA_NAMES, NAKSHATRA_NAMES, TITHI_NAMES, VARA_NAMES } from '../i18n/labels';
import { AlertTriangle, Calendar, Check, Copy, Flower2, Plus, Trash2 } from 'lucide-react';

interface ShraddhaPageProps {
  activeChart: HoroscopeChart;
  preferences: AppPreferences;
}

type ShraddhaTab = 'firstYear' | 'annual' | 'pitruPaksha' | 'lookup';

const S_UI: Record<LanguageCode, Record<string, string>> = {
  en: {
    title: 'Shraddha, Taddinam & Tithi Calculator',
    subtitle: 'Private offline Dharma Sindhu calculator for Masikams, Samvatsarikams, Pitru Paksha & reverse Tithi dates.',
    addProfile: 'Add Departed Member',
    saveProfile: 'Save Profile',
    cancel: 'Cancel',
    nameLabel: 'Full Name',
    relationLabel: 'Relation (e.g. Father, Mother)',
    deathDateLabel: 'Date of Passing',
    deathTimeLabel: 'Time of Passing',
    placeLabel: 'Place of Passing',
    noProfiles: 'No profiles saved yet. Add a departed family member above to compute Masikams & annual Samvatsarikams.',
    passingTithi: 'Detected Passing Tithi',
    ruleLabel: 'Tithi Rule (Dharma Sindhu)',
    aparahna: 'Aparahna (Default)',
    madhyahna: 'Madhyahna',
    udaya: 'Udaya (Sunrise)',
    ruleHint: 'Aparahna (~3/5 to 4/5 of daytime) is standard for Shraddha/Abdika. Toggle Madhyahna or Udaya to cross-check.',
    tabFirstYear: '1st Year & Masikams',
    tabAnnual: 'Annual (10 Years)',
    tabPitruPaksha: 'Pitru Paksha',
    tabLookup: 'Tithi Lookup',
    copyBtn: 'Copy Share Text',
    copied: 'Copied!',
    confirmNote: 'Always confirm final sankalpa timing with your family Purohit, especially for Adhika, Vriddhi, or Kshaya Tithis.',
    masa: 'Lunar Month (Amanta)',
    paksha: 'Paksha',
    tithi: 'Tithi',
    findDates: 'Next 5 Occurrences',
    year: 'Year',
    shukla: 'Shukla Paksha',
    krishna: 'Krishna Paksha',
  },
  hi: {
    title: 'श्राद्ध, मासिक व वार्षिक तिथि गणक',
    subtitle: 'धर्मसिंधु अनुसार मासिक श्राद्ध, वार्षिक अब्दिकम, पितृ पक्ष व तिथि खोज — पूर्णतः ऑफ़लाइन।',
    addProfile: 'सदस्य जोड़ें',
    saveProfile: 'सहेजें',
    cancel: 'रद्द करें',
    nameLabel: 'नाम',
    relationLabel: 'संबंध (जैसे पिता, माता)',
    deathDateLabel: 'निधन तिथि',
    deathTimeLabel: 'निधन समय',
    placeLabel: 'निधन स्थान',
    noProfiles: 'अभी कोई विवरण सहेजा नहीं गया है। मासिक व वार्षिक श्राद्ध जानने के लिए ऊपर जोड़ें।',
    passingTithi: 'निधन तिथि (पंचांग)',
    ruleLabel: 'तिथि नियम (धर्मसिंधु)',
    aparahna: 'अपराह्न (मानक)',
    madhyahna: 'मध्याह्न',
    udaya: 'उदया (सूर्योदय)',
    ruleHint: 'श्राद्ध/अब्दिकम हेतु अपराह्न (दिन का 3/5 से 4/5 भाग) मानक है। मिलान हेतु मध्याह्न/उदया चुनें।',
    tabFirstYear: 'प्रथम वर्ष व मासिक',
    tabAnnual: 'वार्षिक (10 वर्ष)',
    tabPitruPaksha: 'पितृ पक्ष',
    tabLookup: 'तिथि खोज',
    copyBtn: 'संदेश कॉपी करें',
    copied: 'कॉपी हुआ!',
    confirmNote: 'अधिक मास, वृद्धि या क्षय तिथि होने पर अंतिम संकल्प समय अपने पुरोहित जी से अवश्य पुष्टि करें।',
    masa: 'मास (अमांत)',
    paksha: 'पक्ष',
    tithi: 'तिथि',
    findDates: 'अगली 5 तिथियाँ',
    year: 'वर्ष',
    shukla: 'शुक्ल पक्ष',
    krishna: 'कृष्ण पक्ष',
  },
  te: {
    title: 'శ్రాద్ధ, మాసికం & తిథుల గణన',
    subtitle: 'ధర్మసింధు ప్రకారం మాసికాలు, వార్షిక తద్దినాలు, పితృపక్షం & తిథి అన్వేషణ — పూర్తిగా మీ ఫోన్‌లోనే.',
    addProfile: 'వివరాలు జోడించండి',
    saveProfile: 'భద్రపరచండి',
    cancel: 'రద్దు',
    nameLabel: 'పేరు',
    relationLabel: 'బంధుత్వం (ఉదా: తండ్రి, తల్లి)',
    deathDateLabel: 'నిర్యాణ తేదీ',
    deathTimeLabel: 'సమయం',
    placeLabel: 'స్థలం',
    noProfiles: 'ఇంకా ఏ వివరాలూ భద్రపరచలేదు. మాసికాలు & తద్దినాలు తెలుసుకోవడానికి పై బటన్‌తో జోడించండి.',
    passingTithi: 'నిర్యాణ తిథి (పంచాంగం)',
    ruleLabel: 'తిథి నియమం (ధర్మసింధు)',
    aparahna: 'అపరాహ్ణం (ప్రామాణికం)',
    madhyahna: 'మధ్యాహ్నం',
    udaya: 'ఉదయ (సూర్యోదయం)',
    ruleHint: 'శ్రాద్ధం/అబ్దికానికి అపరాహ్ణ వ్యాపిని (~పగటిలో 3/5 నుండి 4/5 వంతు) ప్రామాణికం. పోలిక కోసం మధ్యాహ్నం/ఉదయం చూడండి.',
    tabFirstYear: 'ప్రథమ సంవత్సర & మాసికాలు',
    tabAnnual: 'వార్షిక తద్దినాలు (10 ఏళ్లు)',
    tabPitruPaksha: 'పితృపక్షం / మహాలయ',
    tabLookup: 'తిథి అన్వేషణ',
    copyBtn: 'సందేశం కాపీ చేయండి',
    copied: 'కాపీ అయింది!',
    confirmNote: 'అధిక మాసం, వృద్ధి లేదా క్షయ తిథులలో తుది సంకల్ప సమయాన్ని మీ కుటుంబ పురోహితునితో నిర్ధారించుకోండి.',
    masa: 'మాసం (అమాంతం)',
    paksha: 'పక్షం',
    tithi: 'తిథి',
    findDates: 'తదుపరి 5 తేదీలు',
    year: 'సంవత్సరం',
    shukla: 'శుక్ల పక్షం',
    krishna: 'బహుళ పక్షం',
  },
};

export const ShraddhaPage: React.FC<ShraddhaPageProps> = ({ activeChart, preferences }) => {
  const lang = preferences.language;
  const ui = S_UI[lang];

  const [profiles, setProfiles] = useState<DepartedProfile[]>(() => loadPitruProfiles());
  const [selectedId, setSelectedId] = useState<string>(() => loadPitruProfiles()[0]?.id ?? '');
  const [showForm, setShowForm] = useState(() => loadPitruProfiles().length === 0);
  const [rule, setRule] = useState<ShraddhaRule>('aparahna');
  const [subTab, setSubTab] = useState<ShraddhaTab>('annual');
  const [copied, setCopied] = useState(false);

  // Add form state
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [deathDate, setDeathDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear() - 1}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [deathTime, setDeathTime] = useState('10:30:00');
  const [placeQuery, setPlaceQuery] = useState('');
  const [place, setPlace] = useState({
    name: activeChart.birth.placeName,
    lat: activeChart.birth.latitude,
    lon: activeChart.birth.longitude,
    tz: activeChart.birth.timezone,
  });

  // Pitru Paksha & Reverse Lookup states
  const [pitruYear, setPitruYear] = useState(() => new Date().getFullYear());
  const [lookupMasa, setLookupMasa] = useState(5); // Bhadrapada
  const [lookupPaksha, setLookupPaksha] = useState<'Shukla' | 'Krishna'>('Krishna');
  const [lookupTithiNum, setLookupTithiNum] = useState(1); // 1..15

  useEffect(() => {
    savePitruProfiles(profiles);
  }, [profiles]);

  const activeProfile = profiles.find((p) => p.id === selectedId) ?? profiles[0] ?? null;

  const passingPreview = useMemo(() => {
    if (!activeProfile) return null;
    return computePassingTithi(activeProfile, preferences);
  }, [activeProfile, preferences.ayanamsha]);

  const firstYear = useMemo(() => {
    if (!activeProfile || subTab !== 'firstYear') return null;
    return computeFirstYearSchedule(activeProfile, rule, preferences);
  }, [activeProfile, rule, subTab, preferences.ayanamsha]);

  const annual = useMemo(() => {
    if (!activeProfile || subTab !== 'annual') return null;
    return computeAnnualSamvatsarikams(activeProfile, 10, rule, preferences);
  }, [activeProfile, rule, subTab, preferences.ayanamsha]);

  const pitruDays = useMemo(() => {
    if (subTab !== 'pitruPaksha') return [];
    const loc = activeProfile ?? {
      latitude: activeChart.birth.latitude,
      longitude: activeChart.birth.longitude,
      timezone: activeChart.birth.timezone,
    };
    return computePitruPaksha(pitruYear, loc.latitude, loc.longitude, loc.timezone, rule, preferences);
  }, [subTab, pitruYear, activeProfile, activeChart.birth, rule, preferences.ayanamsha]);

  const lookupResults = useMemo(() => {
    if (subTab !== 'lookup') return [];
    const loc = activeProfile ?? {
      latitude: activeChart.birth.latitude,
      longitude: activeChart.birth.longitude,
      timezone: activeChart.birth.timezone,
    };
    const tithiIdx = lookupPaksha === 'Shukla' ? lookupTithiNum - 1 : 15 + lookupTithiNum - 1;
    return findNextMasaTithiDates(lookupMasa, tithiIdx, 5, loc.latitude, loc.longitude, loc.timezone, rule, preferences);
  }, [subTab, lookupMasa, lookupPaksha, lookupTithiNum, activeProfile, activeChart.birth, rule, preferences.ayanamsha]);

  const handleSaveProfile = () => {
    if (!name.trim()) return;
    const item: DepartedProfile = {
      id: `pitru_${Date.now()}`,
      name: name.trim(),
      relation: relation.trim() || (lang === 'te' ? 'కుటుంబ సభ్యులు' : lang === 'hi' ? 'परिजन' : 'Family'),
      deathDate,
      deathTime,
      timezone: place.tz,
      placeName: place.name,
      latitude: place.lat,
      longitude: place.lon,
    };
    setProfiles((prev) => [item, ...prev]);
    setSelectedId(item.id);
    setName('');
    setRelation('');
    setShowForm(false);
  };

  const handleDeleteProfile = (id: string) => {
    const next = profiles.filter((p) => p.id !== id);
    setProfiles(next);
    if (selectedId === id) setSelectedId(next[0]?.id ?? '');
  };

  const handlePickCity = (c: CityEntry) => {
    setPlace({ name: formatCityDisplay(c), lat: c.lat, lon: c.lon, tz: c.tz });
    setPlaceQuery('');
  };

  const handleCopyAnnual = async () => {
    if (!activeProfile || !annual) return;
    const txt = buildShraddhaShareText(activeProfile, annual.passing, annual.dates, lang);
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="surface-card jari-top rounded-2xl p-4 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Flower2 className="w-5 h-5 shrink-0" style={{ color: 'var(--kumkum)' }} aria-hidden="true" />
            <h1 className="font-display text-xl sm:text-2xl font-bold leading-tight" style={{ color: 'var(--kumkum)' }}>
              {ui.title}
            </h1>
          </div>
          <p className="text-xs text-muted-theme">{ui.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl bg-maroon text-amber-50 text-xs font-bold cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          {ui.addProfile}
        </button>
      </div>

      {/* Add Departed Member Form */}
      {showForm && (
        <div className="surface-card rounded-2xl p-4 space-y-3 text-xs border border-amber-600/40">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-muted-theme mb-1">{ui.nameLabel}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === 'te' ? 'ఉదా: శ్రీ రామారావు' : 'e.g. Sri Rama Rao'}
                className="w-full h-10 px-3 rounded-lg border border-theme surface-card text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-muted-theme mb-1">{ui.relationLabel}</label>
              <input
                type="text"
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                placeholder={lang === 'te' ? 'ఉదా: తండ్రి / తాతగారు' : 'e.g. Father / Grandfather'}
                className="w-full h-10 px-3 rounded-lg border border-theme surface-card text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-muted-theme mb-1">{ui.deathDateLabel}</label>
              <DateSelectInput value={deathDate} onChange={setDeathDate} language={lang} ariaLabelPrefix="Passing date" />
            </div>
            <div>
              <label className="block font-semibold text-muted-theme mb-1">{ui.deathTimeLabel}</label>
              <TimeSelectInput value={deathTime} onChange={setDeathTime} showSeconds ariaLabelPrefix="Passing time" />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-muted-theme mb-1">
              {ui.placeLabel} ({place.name.split(',')[0]})
            </label>
            <CitySearchInput
              value={placeQuery}
              onChangeValue={setPlaceQuery}
              onSelectCity={handlePickCity}
              language={lang}
              placeholder={lang === 'te' ? 'నగరం వెతకండి...' : 'Search city...'}
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3.5 py-2 rounded-xl border border-theme surface-muted font-semibold cursor-pointer"
            >
              {ui.cancel}
            </button>
            <button
              type="button"
              onClick={handleSaveProfile}
              disabled={!name.trim()}
              className="px-4 py-2 rounded-xl bg-maroon text-amber-50 font-bold cursor-pointer disabled:opacity-50"
            >
              {ui.saveProfile}
            </button>
          </div>
        </div>
      )}

      {/* Saved Profiles Strip */}
      {profiles.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {profiles.map((prof) => {
            const active = activeProfile?.id === prof.id;
            return (
              <div
                key={prof.id}
                className={`inline-flex items-center gap-1.5 rounded-full pl-3 pr-1.5 py-1 border text-xs ${
                  active ? 'bg-maroon text-amber-50 border-maroon' : 'surface-card border-theme'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(prof.id)}
                  className="font-bold cursor-pointer"
                >
                  {prof.name} <span className="opacity-80 font-normal">({prof.relation})</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteProfile(prof.id)}
                  className="p-1 rounded-full hover:bg-black/20 cursor-pointer"
                  aria-label={`Delete ${prof.name}`}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Detected Passing Tithi Summary + Dharma Sindhu Rule Switcher */}
      <div className="surface-muted rounded-2xl p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
        <div className="space-y-0.5">
          {activeProfile && passingPreview ? (
            <>
              <div className="text-[10.5px] uppercase font-bold tracking-wider text-muted-theme">
                {ui.passingTithi} · {activeProfile.deathDate} · {activeProfile.placeName.split(',')[0]}
              </div>
              <div className="font-bold text-sm" style={{ color: 'var(--kumkum)' }}>
                {passingPreview.isAdhikaMasa ? 'Adhika ' : ''}
                {MASA_NAMES[lang][passingPreview.amantaMasaIndex]} · {TITHI_NAMES[lang][passingPreview.tithiIndex]}
                {' '}({passingPreview.samvatsaraName})
              </div>
              <div className="text-[11px] text-muted-theme">
                {VARA_NAMES[lang][passingPreview.varaIndex]} · {NAKSHATRA_NAMES[lang][passingPreview.nakshatraIndex]}
                {passingPreview.isBeforeSunrise ? ' · Pre-sunrise Vedic day' : ''}
              </div>
            </>
          ) : (
            <div className="text-muted-theme">{ui.noProfiles}</div>
          )}
        </div>

        <div className="space-y-1 shrink-0">
          <div className="text-[10.5px] font-bold uppercase text-muted-theme">{ui.ruleLabel}</div>
          <div className="inline-flex flex-wrap gap-1 rounded-xl p-0.5 border border-theme surface-card">
            {([
              ['aparahna', ui.aparahna],
              ['madhyahna', ui.madhyahna],
              ['udaya', ui.udaya],
            ] as const).map(([r, lbl]) => (
              <button
                key={r}
                type="button"
                onClick={() => setRule(r)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                  rule === r ? 'bg-maroon text-amber-50' : 'text-muted-theme hover:text-[var(--text-main)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <div className="text-[10.5px] text-muted-theme max-w-[340px]">{ui.ruleHint}</div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {([
          ['annual', ui.tabAnnual],
          ['firstYear', ui.tabFirstYear],
          ['pitruPaksha', ui.tabPitruPaksha],
          ['lookup', ui.tabLookup],
        ] as Array<[ShraddhaTab, string]>).map(([id, lbl]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              subTab === id ? 'bg-maroon text-amber-50 border-maroon' : 'surface-card border-theme hover:border-[var(--border-strong)]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      {/* 1. ANNUAL SAMVATSARIKAMS (10 YEARS) */}
      {subTab === 'annual' && (
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-theme flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--saffron)' }}>
              {ui.tabAnnual}
            </span>
            {annual && annual.dates.length > 0 && (
              <button
                type="button"
                onClick={handleCopyAnnual}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-theme surface-muted text-[11px] font-bold cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? ui.copied : ui.copyBtn}
              </button>
            )}
          </div>
          {!annual ? (
            <div className="p-6 text-center text-xs text-muted-theme">{ui.noProfiles}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="surface-muted text-[10.5px] uppercase text-muted-theme">
                  <tr>
                    <th className="py-2 px-3">Date</th>
                    <th className="py-2 px-3">Weekday</th>
                    <th className="py-2 px-3">Samvatsara · Masa</th>
                    <th className="py-2 px-3">Nakshatra</th>
                    <th className="py-2 px-3">Window ({rule})</th>
                    <th className="py-2 px-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-main)]">
                  {annual.dates.map((d) => (
                    <tr key={d.dateStr} className="hover:bg-amber-500/5">
                      <td className="py-2.5 px-3 font-bold tabular-nums">{d.dateStr}</td>
                      <td className="py-2.5 px-3">{VARA_NAMES[lang][d.varaIndex]}</td>
                      <td className="py-2.5 px-3">
                        {d.samvatsaraName} · {MASA_NAMES[lang][d.amantaMasaIndex]}
                      </td>
                      <td className="py-2.5 px-3">{NAKSHATRA_NAMES[lang][d.nakshatraIndex]}</td>
                      <td className="py-2.5 px-3 tabular-nums">{d.windowStart}–{d.windowEnd}</td>
                      <td className="py-2.5 px-3 text-[11px]">
                        {d.isVriddhi && <span className="px-1.5 py-0.5 rounded bg-amber-500/20 font-bold mr-1">Vriddhi</span>}
                        {d.isKshaya && <span className="px-1.5 py-0.5 rounded bg-rose-500/20 font-bold mr-1">Kshaya</span>}
                        {d.isAdhikaMasa && <span className="px-1.5 py-0.5 rounded bg-teal-500/20 font-bold mr-1">Adhika</span>}
                        {d.note ? <span className="text-muted-theme">{d.note}</span> : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 2. FIRST-YEAR SCHEDULE (10/11/12/13d + 12 MASIKAMS + 1ST ABDIKAM) */}
      {subTab === 'firstYear' && (
        <div className="surface-card rounded-2xl overflow-hidden">
          {!firstYear ? (
            <div className="p-6 text-center text-xs text-muted-theme">{ui.noProfiles}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="surface-muted text-[10.5px] uppercase text-muted-theme">
                  <tr>
                    <th className="py-2 px-3">#</th>
                    <th className="py-2 px-3">Ceremony / Masikam</th>
                    <th className="py-2 px-3">Date</th>
                    <th className="py-2 px-3">Masa · Tithi</th>
                    <th className="py-2 px-3">Window</th>
                    <th className="py-2 px-3">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-main)]">
                  {firstYear.milestones.map((m) => (
                    <tr
                      key={m.key}
                      className={m.kind === 'abdikam' ? 'bg-amber-500/10 font-semibold' : 'hover:bg-amber-500/5'}
                    >
                      <td className="py-2 px-3 tabular-nums text-muted-theme font-bold">{m.dayCountLabel}</td>
                      <td className="py-2 px-3 font-bold">{m.label[lang]}</td>
                      <td className="py-2 px-3 tabular-nums">
                        {m.dateStr} <span className="text-muted-theme">({VARA_NAMES[lang][m.varaIndex]})</span>
                      </td>
                      <td className="py-2 px-3">
                        {m.isAdhikaMasa ? 'Adhika ' : ''}{MASA_NAMES[lang][m.amantaMasaIndex]} · {TITHI_NAMES[lang][m.tithiIndex]}
                      </td>
                      <td className="py-2 px-3 tabular-nums">{m.windowStart}–{m.windowEnd}</td>
                      <td className="py-2 px-3 text-[11px] text-muted-theme">
                        {m.isVriddhi && <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-[var(--text-main)] font-bold mr-1">Vriddhi</span>}
                        {m.isKshaya && <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-[var(--text-main)] font-bold mr-1">Kshaya</span>}
                        {m.note ? m.note[lang] : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 3. PITRU PAKSHA / MAHALAYA CALENDAR */}
      {subTab === 'pitruPaksha' && (
        <div className="space-y-3">
          <div className="surface-card rounded-2xl p-3 flex items-center gap-3 text-xs">
            <Calendar className="w-4 h-4 shrink-0" style={{ color: 'var(--kumkum)' }} />
            <label className="font-bold">{ui.year}:</label>
            <select
              value={pitruYear}
              onChange={(e) => setPitruYear(Number(e.target.value))}
              className="px-3 py-1.5 rounded-lg border border-theme surface-card font-bold tabular-nums"
            >
              {Array.from({ length: 12 }, (_, i) => new Date().getFullYear() - 1 + i).map((yr) => (
                <option key={yr} value={yr}>{yr}</option>
              ))}
            </select>
          </div>

          <div className="surface-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="surface-muted text-[10.5px] uppercase text-muted-theme">
                  <tr>
                    <th className="py-2 px-3">Day</th>
                    <th className="py-2 px-3">Date</th>
                    <th className="py-2 px-3">Shraddha Tithi</th>
                    <th className="py-2 px-3">Nakshatra</th>
                    <th className="py-2 px-3">Window</th>
                    <th className="py-2 px-3">Special</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-main)]">
                  {pitruDays.map((d) => (
                    <tr
                      key={d.dateStr}
                      className={d.tithiIndex === 29 ? 'bg-amber-500/12 font-semibold' : 'hover:bg-amber-500/5'}
                    >
                      <td className="py-2 px-3 tabular-nums text-muted-theme font-bold">{d.dayNumber}</td>
                      <td className="py-2 px-3 tabular-nums font-bold">
                        {d.dateStr} <span className="font-normal text-muted-theme">({VARA_NAMES[lang][d.varaIndex]})</span>
                      </td>
                      <td className="py-2 px-3">{TITHI_NAMES[lang][d.tithiIndex]}</td>
                      <td className="py-2 px-3">{NAKSHATRA_NAMES[lang][d.nakshatraIndex]}</td>
                      <td className="py-2 px-3 tabular-nums">{d.windowStart}–{d.windowEnd}</td>
                      <td className="py-2 px-3" style={{ color: d.specialLabel ? 'var(--kumkum)' : undefined }}>
                        {d.specialLabel ? <strong>{d.specialLabel[lang]}</strong> : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. REVERSE TITHI LOOKUP */}
      {subTab === 'lookup' && (
        <div className="space-y-3">
          <div className="surface-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-muted-theme mb-1">{ui.masa}</label>
              <select
                value={lookupMasa}
                onChange={(e) => setLookupMasa(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-theme surface-card font-semibold"
              >
                {MASA_NAMES[lang].map((m, i) => (
                  <option key={m} value={i}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-muted-theme mb-1">{ui.paksha}</label>
              <select
                value={lookupPaksha}
                onChange={(e) => setLookupPaksha(e.target.value as 'Shukla' | 'Krishna')}
                className="w-full h-10 px-3 rounded-lg border border-theme surface-card font-semibold"
              >
                <option value="Shukla">{ui.shukla}</option>
                <option value="Krishna">{ui.krishna}</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-muted-theme mb-1">{ui.tithi}</label>
              <select
                value={lookupTithiNum}
                onChange={(e) => setLookupTithiNum(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-theme surface-card font-semibold"
              >
                {Array.from({ length: 15 }, (_, i) => i + 1).map((n) => {
                  const ti = lookupPaksha === 'Shukla' ? n - 1 : 15 + n - 1;
                  return (
                    <option key={n} value={n}>{n} · {TITHI_NAMES[lang][ti]}</option>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="surface-card rounded-2xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-theme text-xs font-bold uppercase" style={{ color: 'var(--saffron)' }}>
              {ui.findDates}
            </div>
            <div className="divide-y divide-[var(--border-main)] text-xs">
              {lookupResults.map((r) => (
                <div key={r.dateStr} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold tabular-nums">{r.dateStr}</span>
                    <span className="text-muted-theme"> · {VARA_NAMES[lang][r.varaIndex]} · {r.samvatsaraName}</span>
                  </div>
                  <div className="tabular-nums text-muted-theme">
                    {NAKSHATRA_NAMES[lang][r.nakshatraIndex]} · {r.windowStart}–{r.windowEnd}
                    {r.isVriddhi && <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-500/20 text-[var(--text-main)] font-bold">Vriddhi</span>}
                    {r.isAdhikaMasa && <span className="ml-2 px-1.5 py-0.5 rounded bg-teal-500/20 text-[var(--text-main)] font-bold">Adhika</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Calm Purohit Disclaimer */}
      <div className="surface-muted rounded-xl px-3.5 py-2.5 flex items-start gap-2 text-[11px] text-muted-theme">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
        <span>{ui.confirmNote}</span>
      </div>
    </div>
  );
};
