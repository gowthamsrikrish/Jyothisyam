import React, { useEffect, useMemo, useState } from 'react';
import { AppPreferences, BirthData, HoroscopeChart } from '../engine/types';
import { calculateHoroscope } from '../engine/horoscope';
import {
  LagnaWindow,
  MUHURTHAM_EVENTS,
  MuhurthamDateCandidate,
  MuhurthamEventType,
  buildMuhurthamShareText,
  buildPersonFromChart,
  findLagnaWindowsForDate,
  scanMuhurthamDates,
} from '../engine/muhurtham';
import { VratamCategory, scanVratamsForYear } from '../engine/vratams';
import {
  MASA_NAMES,
  NAKSHATRA_NAMES,
  TITHI_NAMES,
  VARA_NAMES,
} from '../i18n/labels';
import {
  BookOpenCheck,
  CalendarHeart,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  HeartPulse,
  Share2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface MuhurthamPanelProps {
  activeChart: HoroscopeChart;
  charts: BirthData[];
  preferences: AppPreferences;
  place: { name: string; lat: number; lon: number; tz: string };
  startDateStr: string;
  initialEvent?: MuhurthamEventType;
  initialPrimaryId?: string;
  initialSecondaryId?: string;
}

const EVENT_ORDER: MuhurthamEventType[] = [
  'wedding',
  'grihaPravesham',
  'land',
  'vehicle',
  'vehiclePooja',
  'borewell',
  'satyanarayana',
  'generalPuja',
  'delivery',
  'namakaranam',
  'annaprashana',
  'business',
];

export const MuhurthamPanel: React.FC<MuhurthamPanelProps> = ({
  activeChart,
  charts,
  preferences,
  place,
  startDateStr,
  initialEvent,
  initialPrimaryId,
  initialSecondaryId,
}) => {
  const lang = preferences.language;
  const [panelView, setPanelView] = useState<'muhurtham' | 'vratams'>('muhurtham');
  const [vratamYear, setVratamYear] = useState<number>(() => new Date().getFullYear());
  const [vratamFilter, setVratamFilter] = useState<'all' | VratamCategory>('all');
  const [eventType, setEventType] = useState<MuhurthamEventType>(initialEvent ?? 'wedding');
  const [primaryId, setPrimaryId] = useState<string>(initialPrimaryId ?? activeChart.birth.id);
  const [secondaryId, setSecondaryId] = useState<string>(
    initialSecondaryId ?? (charts.find((c) => c.id !== activeChart.birth.id)?.id || ''),
  );
  const [rangeDays, setRangeDays] = useState<number>(60);
  const [strictMode, setStrictMode] = useState<boolean>(true);
  const [showChecklist, setShowChecklist] = useState<boolean>(true);
  const [expandedDate, setExpandedDate] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (initialEvent) setEventType(initialEvent);
  }, [initialEvent]);

  useEffect(() => {
    if (initialPrimaryId) setPrimaryId(initialPrimaryId);
  }, [initialPrimaryId]);

  useEffect(() => {
    if (initialSecondaryId) setSecondaryId(initialSecondaryId);
  }, [initialSecondaryId]);

  const meta = MUHURTHAM_EVENTS[eventType];

  const primaryBirth = charts.find((c) => c.id === primaryId) || activeChart.birth;
  const secondaryBirth = meta.needsTwoPeople && secondaryId
    ? charts.find((c) => c.id === secondaryId)
    : undefined;

  const primaryChart = useMemo(
    () => (primaryBirth.id === activeChart.birth.id ? activeChart : calculateHoroscope(primaryBirth, preferences)),
    [primaryBirth, activeChart, preferences],
  );
  const secondaryChart = useMemo(
    () => (secondaryBirth ? calculateHoroscope(secondaryBirth, preferences) : undefined),
    [secondaryBirth, preferences],
  );

  const allCandidates = useMemo(() => {
    return scanMuhurthamDates({
      eventType,
      startDateStr,
      days: rangeDays,
      lat: place.lat,
      lon: place.lon,
      tz: place.tz,
      preferences,
      primary: buildPersonFromChart(primaryChart),
      secondary: secondaryChart ? buildPersonFromChart(secondaryChart) : undefined,
    });
  }, [eventType, startDateStr, rangeDays, place, preferences, primaryChart, secondaryChart]);

  const strictMatches = useMemo(() => allCandidates.filter((c) => c.strictPass), [allCandidates]);
  const visibleCandidates = useMemo(() => {
    const base = strictMode ? strictMatches : allCandidates;
    return [...base].sort((a, b) => b.score - a.score || a.dateStr.localeCompare(b.dateStr)).slice(0, 24);
  }, [strictMode, strictMatches, allCandidates]);

  const expandedCandidate = useMemo(
    () => visibleCandidates.find((c) => c.dateStr === expandedDate) || null,
    [visibleCandidates, expandedDate],
  );

  const lagnaWindows = useMemo<LagnaWindow[]>(() => {
    if (!expandedCandidate) return [];
    return findLagnaWindowsForDate({
      eventType,
      dateStr: expandedCandidate.dateStr,
      lat: place.lat,
      lon: place.lon,
      tzOffsetMinutes: activeChart.tzOffsetMinutes,
      panchang: expandedCandidate.panchang,
      preferences,
    });
  }, [expandedCandidate, eventType, place.lat, place.lon, activeChart.tzOffsetMinutes, preferences]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleCopy = async (candidate: MuhurthamDateCandidate, win?: LagnaWindow, key?: string) => {
    const text = buildMuhurthamShareText({
      eventType,
      candidate,
      window: win,
      placeName: place.name,
      lang,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key ?? candidate.dateStr);
      notify(lang === 'te' ? 'ముహూర్తం కాపీ చేయబడింది.' : lang === 'hi' ? 'मुहूर्त कॉपी किया गया।' : 'Muhurtham copied for WhatsApp/Purohit.');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      notify('Clipboard unavailable.');
    }
  };

  const handleShare = async (candidate: MuhurthamDateCandidate, win?: LagnaWindow) => {
    const text = buildMuhurthamShareText({
      eventType,
      candidate,
      window: win,
      placeName: place.name,
      lang,
    });
    if (navigator.share) {
      try {
        await navigator.share({ title: `${meta.label[lang]} — ${candidate.dateStr}`, text });
        return;
      } catch {
        // Fallback to copy
      }
    }
    handleCopy(candidate, win);
  };

  const primaryRoleLabel =
    eventType === 'wedding'
      ? lang === 'te' ? 'వరుడు (రవి బలం)' : lang === 'hi' ? 'वर (रवि बल)' : 'Groom (Ravi Bala)'
      : eventType === 'grihaPravesham'
        ? lang === 'te' ? 'యజమాని' : lang === 'hi' ? 'गृहस्वामी' : 'Homeowner'
        : eventType === 'delivery'
          ? lang === 'te' ? 'తల్లి / కుటుంబం' : lang === 'hi' ? 'माता / परिवार' : 'Mother / Family'
          : lang === 'te' ? 'ప్రధాన వ్యక్తి' : lang === 'hi' ? 'मुख्य व्यक्ति' : 'Primary Person';

  const vratams = useMemo(() => {
    if (panelView !== 'vratams') return [];
    const list = scanVratamsForYear(vratamYear, place.lat, place.lon, place.tz, preferences);
    return vratamFilter === 'all' ? list : list.filter((v) => v.category === vratamFilter);
  }, [panelView, vratamYear, vratamFilter, place.lat, place.lon, place.tz, preferences.ayanamsha]);

  const secondaryRoleLabel =
    eventType === 'wedding'
      ? lang === 'te' ? 'వధువు (గురు బలం)' : lang === 'hi' ? 'वधू (गुरु बल)' : 'Bride (Guru Bala)'
      : lang === 'te' ? 'జీవిత భాగస్వామి (ఐచ్ఛికం)' : lang === 'hi' ? 'जीवनसाथी (वैकल्पिक)' : 'Spouse (Optional)';

  return (
    <div className="space-y-4">
      {/* Top 2-Pill Toggle: Good Deeds Muhurtham (12) | Vratams Calendar */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setPanelView('muhurtham')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
            panelView === 'muhurtham'
              ? 'bg-maroon text-amber-50 border-maroon'
              : 'surface-card border-theme hover:border-[var(--border-strong)]'
          }`}
        >
          <CalendarHeart className="w-3.5 h-3.5" aria-hidden="true" />
          {lang === 'te' ? 'శుభకార్య ముహూర్తాలు (12)' : lang === 'hi' ? 'शुभकार्य मुहूर्त (12)' : 'Good Deeds & Muhurtham (12)'}
        </button>
        <button
          type="button"
          onClick={() => setPanelView('vratams')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
            panelView === 'vratams'
              ? 'bg-maroon text-amber-50 border-maroon'
              : 'surface-card border-theme hover:border-[var(--border-strong)]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          {lang === 'te' ? 'వ్రతాలు & పండుగ దినాలు' : lang === 'hi' ? 'व्रत व विशेष दिवस' : 'Vratams Calendar'}
        </button>
      </div>

      {/* VRATAMS CALENDAR VIEW */}
      {panelView === 'vratams' && (
        <div className="space-y-3">
          <div className="surface-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <div className="flex items-center gap-2">
              <label className="font-bold text-muted-theme">
                {lang === 'te' ? 'సంవత్సరం:' : lang === 'hi' ? 'वर्ष:' : 'Year:'}
              </label>
              <select
                value={vratamYear}
                onChange={(e) => setVratamYear(Number(e.target.value))}
                className="px-3 py-1.5 rounded-lg border border-theme surface-card font-bold tabular-nums"
              >
                {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 1 + i).map((yr) => (
                  <option key={yr} value={yr}>{yr}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {([
                ['all', lang === 'te' ? 'అన్నీ' : lang === 'hi' ? 'सभी' : 'All'],
                ['annual', lang === 'te' ? 'ప్రధాన వార్షికం' : lang === 'hi' ? 'प्रमुख वार्षिक' : 'Major Annual'],
                ['monthly', lang === 'te' ? 'మాసిక వ్రతాలు' : lang === 'hi' ? 'मासिक व्रत' : 'Monthly'],
              ] as const).map(([f, lbl]) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setVratamFilter(f)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    vratamFilter === f ? 'bg-maroon text-amber-50 border-maroon' : 'surface-muted border-theme'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {vratams.map((v) => (
              <div
                key={v.id}
                className={`surface-card rounded-2xl p-3.5 space-y-1.5 text-xs ${
                  v.category === 'annual' ? 'border-l-4 border-l-amber-600' : 'border-l-4 border-l-teal-600'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-sm" style={{ color: 'var(--text-main)' }}>
                    {v.title[lang]}
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-[10.5px] font-bold tabular-nums shrink-0">
                    {v.dateStr}
                  </span>
                </div>
                <div className="text-[11px] font-semibold" style={{ color: 'var(--kumkum)' }}>
                  {VARA_NAMES[lang][v.varaIndex]} · {MASA_NAMES[lang][v.amantaMasaIndex]} · {TITHI_NAMES[lang][v.tithiIndex]}
                </div>
                <div className="text-[11px] text-muted-theme">
                  {v.deity[lang]} · {NAKSHATRA_NAMES[lang][v.nakshatraIndex]}
                </div>
                <p className="text-[11px] text-muted-theme leading-relaxed">{v.significance[lang]}</p>
                {v.altNote && (
                  <p className="text-[10.5px] italic text-amber-800 dark:text-amber-300 bg-amber-500/10 rounded-lg px-2 py-1">
                    {v.altNote[lang]}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {panelView === 'muhurtham' && (
      <>
      {/* Event Selector Pills */}
      <div className="surface-card rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-bold uppercase flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
            <CalendarHeart className="w-4 h-4" />
            {lang === 'te'
              ? 'తెలుగు (AP/TS) ముహూర్త నిర్ణయం'
              : lang === 'hi'
                ? 'तेलुगु (AP/TS) मुहूर्त खोजक'
                : 'Telugu (Telangana / Andhra) Muhurtham Finder'}
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full surface-muted border border-theme text-muted-theme font-semibold">
            Amanta
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {EVENT_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setEventType(id);
                setExpandedDate(null);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                eventType === id
                  ? 'bg-maroon text-amber-50 border-maroon'
                  : 'surface-muted border-theme hover:border-amber-500/60'
              }`}
            >
              {MUHURTHAM_EVENTS[id].label[lang]}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-muted-theme">{meta.shortDesc[lang]}</p>
      </div>

      {/* Calm Medical-First Banner for Deliveries */}
      {meta.medicalSafetyNote && (
        <div className="rounded-2xl p-3.5 border border-teal-500/40 bg-teal-500/10 flex items-start gap-2.5 text-xs">
          <HeartPulse className="w-5 h-5 text-teal-700 dark:text-teal-300 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="font-bold text-teal-900 dark:text-teal-200">
              {lang === 'te'
                ? 'వైద్య భద్రత ఎప్పుడూ మొదటిది'
                : lang === 'hi'
                  ? 'चिकित्सकीय सुरक्षा सर्वोपरि है'
                  : 'Medical Safety Always Comes First'}
            </div>
            <p className="text-teal-900/80 dark:text-teal-100/80 leading-relaxed">
              {lang === 'te'
                ? 'తల్లి మరియు శిశువు ఆరోగ్యానికి మీ డాక్టర్ సూచించిన సమయమే అత్యంత శుభమైనది. డాక్టర్ సురక్షిత ఎంపిక ఇస్తే మాత్రమే కింది నక్షత్ర & లగ్నాలను సాంస్కృతిక మార్గదర్శకంగా చూడండి.'
                : lang === 'hi'
                  ? 'माँ और शिशु की सुरक्षा हेतु डॉक्टर की सलाह ही सर्वोपरि है। यदि डॉक्टर सुरक्षित दिनों का विकल्प दें, तभी नीचे के नक्षत्र/लग्न सौम्य मार्गदर्शन हेतु देखें।'
                  : 'Always prioritize your OB-GYN’s recommended date and timing. A healthy mother and baby is the highest blessing. Use these Nakshatra/Lagna windows only when your doctor offers a safe range.'}
            </p>
          </div>
        </div>
      )}

      {/* How Telugu Muhurtham Is Fixed — Collapsible Step-by-Step Guide */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowChecklist((v) => !v)}
          className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold cursor-pointer hover:bg-amber-500/5"
        >
          <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
            <BookOpenCheck className="w-4 h-4" />
            {lang === 'te'
              ? `తెలుగు పద్ధతిలో "${meta.label.te}" ఎలా నిర్ణయిస్తారు?`
              : lang === 'hi'
                ? `तेलुगु पद्धति में "${meta.label.hi}" कैसे तय करें?`
                : `How Telugu (AP/TS) "${meta.label.en}" Muhurtham Is Fixed`}
          </span>
          {showChecklist ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {showChecklist && (
          <div className="px-4 pb-3.5 pt-1 border-t border-theme space-y-1.5 text-xs text-muted-theme">
            {meta.checklist[lang].map((line, i) => (
              <div key={i} className="leading-relaxed">{line}</div>
            ))}
          </div>
        )}
      </div>

      {/* People, Scan Range & Strictness Controls */}
      <div className="surface-card rounded-2xl p-3.5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end text-xs">
        <div>
          <label className="block font-semibold text-muted-theme mb-1">{primaryRoleLabel}</label>
          <select
            value={primaryBirth.id}
            onChange={(e) => setPrimaryId(e.target.value)}
            className="w-full px-2.5 py-2 rounded-xl border border-theme surface-card"
          >
            {charts.map((c) => (
              <option key={c.id} value={c.id}>{c.name} ({c.date})</option>
            ))}
          </select>
        </div>

        {meta.needsTwoPeople ? (
          <div>
            <label className="block font-semibold text-muted-theme mb-1">{secondaryRoleLabel}</label>
            <select
              value={secondaryId}
              onChange={(e) => setSecondaryId(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl border border-theme surface-card"
            >
              <option value="">— {lang === 'te' ? 'ఎంచుకోలేదు' : 'None'} —</option>
              {charts.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.date})</option>
              ))}
            </select>
          </div>
        ) : (
          <div className="surface-muted rounded-xl px-3 py-2 text-[11px] text-muted-theme">
            Starting from <strong className="font-mono">{startDateStr}</strong> · {place.name.split(',')[0]}
          </div>
        )}

        <div>
          <label className="block font-semibold text-muted-theme mb-1">
            {lang === 'te' ? 'పరిశీలించే రోజులు' : lang === 'hi' ? 'अवधि (दिन)' : 'Scan Window'}
          </label>
          <div className="grid grid-cols-4 gap-1">
            {[30, 60, 90, 180].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setRangeDays(d)}
                className={`py-2 rounded-lg border font-bold cursor-pointer ${
                  rangeDays === d ? 'bg-maroon text-amber-50 border-maroon' : 'surface-muted border-theme'
                }`}
              >
                {d}d
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => setStrictMode(true)}
            className={`py-2 rounded-lg border font-bold cursor-pointer ${
              strictMode ? 'bg-emerald-700 text-white border-emerald-700' : 'surface-muted border-theme'
            }`}
          >
            {lang === 'te' ? 'కఠిన తెలుగు' : 'Strict AP/TS'}
          </button>
          <button
            type="button"
            onClick={() => setStrictMode(false)}
            className={`py-2 rounded-lg border font-bold cursor-pointer ${
              !strictMode ? 'bg-amber-600 text-white border-amber-600' : 'surface-muted border-theme'
            }`}
          >
            {lang === 'te' ? 'అన్నీ / నకలు' : 'All / Backup'}
          </button>
        </div>
      </div>

      {toast && (
        <div className="surface-muted rounded-xl px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
          {toast}
        </div>
      )}

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-1">
        <div>
          <strong style={{ color: 'var(--saffron)' }}>{strictMatches.length}</strong> strict Telugu date(s) found in next{' '}
          <strong>{rangeDays} days</strong>
          {strictMode && strictMatches.length === 0 && (
            <span className="ml-2 text-amber-700 dark:text-amber-300 font-semibold">
              — try extending to 90/180d or switching to “All / Backup”.
            </span>
          )}
        </div>
        <span className="text-[11px] text-muted-theme">Showing top {visibleCandidates.length} ranked date(s)</span>
      </div>

      {/* Empty State */}
      {visibleCandidates.length === 0 ? (
        <div className="surface-card rounded-2xl p-6 text-center space-y-2.5 text-xs">
          <div className="font-bold text-sm">No strict Telugu (AP/TS) dates in the next {rangeDays} days</div>
          <p className="text-muted-theme max-w-md mx-auto">
            This commonly happens during Shunya Masas (Ashadha / Bhadrapada / Pushya), Adhika Masa, or Guru/Shukra Moudhyami (combustion).
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setRangeDays(180)}
              className="px-3 py-1.5 rounded-xl bg-maroon text-amber-50 font-semibold cursor-pointer"
            >
              Scan 180 Days
            </button>
            <button
              type="button"
              onClick={() => setStrictMode(false)}
              className="px-3 py-1.5 rounded-xl surface-muted border border-theme font-semibold cursor-pointer"
            >
              Show Good / Backup Dates
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleCandidates.map((cand) => {
            const p = cand.panchang;
            const isOpen = expandedDate === cand.dateStr;
            const tierClass =
              cand.tier === 'Excellent'
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : cand.tier === 'Good'
                  ? 'bg-teal-500/15 text-teal-700 dark:text-teal-300'
                  : 'bg-amber-500/15 text-amber-800 dark:text-amber-300';

            return (
              <div key={cand.dateStr} className="surface-card rounded-2xl overflow-hidden border border-theme">
                <div className="p-3.5 sm:p-4 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-black text-sm">{cand.dateStr}</span>
                        <span className="text-xs font-semibold text-muted-theme">{VARA_NAMES[lang][p.varaIndex]}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${tierClass}`}>
                          {cand.tier} · {cand.score}
                        </span>
                        {cand.strictPass && (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                            <ShieldCheck className="w-3 h-3" /> AP/TS ✓
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-theme mt-1">
                        <strong>{MASA_NAMES[lang][p.masaIndex]}</strong> · {p.paksha} {TITHI_NAMES[lang][p.tithiIndex]} ·{' '}
                        <strong>{NAKSHATRA_NAMES[lang][p.nakshatraIndex]}</strong> (P{p.nakshatraPada})
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(cand, undefined, cand.dateStr)}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg surface-muted border border-theme text-[11.5px] font-semibold whitespace-nowrap cursor-pointer"
                        title="Copy summary"
                      >
                        {copiedId === cand.dateStr ? <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                        Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => handleShare(cand)}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg surface-muted border border-theme text-[11.5px] font-semibold whitespace-nowrap cursor-pointer"
                        title="Share via WhatsApp"
                      >
                        <Share2 className="w-3.5 h-3.5" aria-hidden="true" /> Share
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedDate(isOpen ? null : cand.dateStr)}
                        aria-expanded={isOpen}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-maroon text-amber-50 text-[11.5px] font-semibold whitespace-nowrap cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {isOpen ? 'Hide Times' : 'View Lagna Times'}
                      </button>
                    </div>
                  </div>

                  {/* Personal Balas & Naming Syllables */}
                  <div className="flex flex-wrap gap-1.5 text-[10.5px]">
                    <span className={`px-2 py-0.5 rounded-lg font-semibold ${
                      cand.primaryBala.tarabala.favorable
                        ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                        : 'bg-amber-500/15 text-amber-800 dark:text-amber-200'
                    }`}>
                      {cand.primaryBala.name}: {cand.primaryBala.tarabala.name} Tara · H{cand.primaryBala.chandrabala.houseFromMoon}
                      {cand.primaryBala.raviBalaHouse ? ` · Ravi H${cand.primaryBala.raviBalaHouse}` : ''}
                    </span>

                    {cand.secondaryBala && (
                      <span className={`px-2 py-0.5 rounded-lg font-semibold ${
                        cand.secondaryBala.tarabala.favorable && cand.secondaryBala.guruBalaOk !== false
                          ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                          : 'bg-amber-500/15 text-amber-800 dark:text-amber-200'
                      }`}>
                        {cand.secondaryBala.name}: {cand.secondaryBala.tarabala.name} Tara · H{cand.secondaryBala.chandrabala.houseFromMoon}
                        {cand.secondaryBala.guruBalaHouse ? ` · Guru H${cand.secondaryBala.guruBalaHouse}` : ''}
                      </span>
                    )}

                    {cand.namingSyllables && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-bold bg-indigo-500/10 text-indigo-700 dark:text-indigo-200">
                        <Sparkles className="w-3 h-3" /> Aksharas: {cand.namingSyllables.join(', ')}
                      </span>
                    )}

                    {cand.flags.slice(0, 3).map((fl) => (
                      <span key={fl} className="px-2 py-0.5 rounded-lg bg-red-500/10 text-red-700 dark:text-red-300 font-semibold">
                        {fl}
                      </span>
                    ))}
                  </div>

                  {/* Quick Daily Cautionary Windows */}
                  <div className="text-[10.5px] text-muted-theme flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>Sunrise: <strong className="font-mono">{p.sunriseLocal}</strong></span>
                    <span>Rahu: <strong className="font-mono">{p.rahuKaal[0]}–{p.rahuKaal[1]}</strong></span>
                    <span>Varjyam: <strong className="font-mono">{p.varjyam[0]}–{p.varjyam[1]}</strong></span>
                    <span>Amrit: <strong className="font-mono">{p.amritKalam[0]}–{p.amritKalam[1]}</strong></span>
                  </div>
                </div>

                {/* Expanded Su-Muhurtham Lagna Windows */}
                {isOpen && (
                  <div className="border-t border-theme surface-muted p-3.5 sm:p-4 space-y-2.5">
                    <div className="text-xs font-bold uppercase flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
                      <Clock className="w-3.5 h-3.5" />
                      Su-Muhurtham Lagna Windows ({cand.dateStr})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {lagnaWindows.map((win, idx) => {
                        const winKey = `${cand.dateStr}_${idx}`;
                        const borderClass =
                          win.status === 'Best'
                            ? 'border-l-4 border-l-emerald-600'
                            : win.status === 'Good'
                              ? 'border-l-4 border-l-teal-500'
                              : 'border-l-4 border-l-amber-500 opacity-75';
                        return (
                          <div key={winKey} className={`surface-card rounded-xl p-2.5 text-xs space-y-1 ${borderClass}`}>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono font-black">{win.start} – {win.end}</span>
                              <span className="text-[10px] font-bold">{win.status}</span>
                            </div>
                            <div className="font-semibold">
                              {win.lagnaName} Lagna <span className="text-[10px] text-muted-theme">({win.durationMinutes}m)</span>
                            </div>
                            <div className="text-[10px] text-muted-theme leading-tight">{win.notes.join(' · ')}</div>
                            {win.status !== 'Caution' && (
                              <div className="flex gap-1.5 pt-1">
                                <button
                                  type="button"
                                  onClick={() => handleCopy(cand, win, winKey)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded surface-muted border border-theme text-[10px] font-semibold cursor-pointer"
                                >
                                  {copiedId === winKey ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                  Copy
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleShare(cand, win)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded surface-muted border border-theme text-[10px] font-semibold cursor-pointer"
                                >
                                  <Share2 className="w-3 h-3" /> Share
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      </>
      )}
    </div>
  );
};
