import React, { useMemo, useRef, useState } from 'react';
import {
  BirthData,
  HoroscopeChart,
  LifeEvent,
  LifeEventCategory,
  PlanetId,
  YogaMatch,
} from '../engine/types';
import { getDashaAtDate } from '../engine/dashas';
import { RAM_SHALAKA_GRID, RamShalakaAnswer, lookupRamShalaka } from '../engine/ramShalaka';
import { exportChartsToJson, parseChartsBackupJson } from '../engine/jhdParser';
import { computeLifeTimeline } from '../engine/lifeTimeline';
import { computeNameNumerology } from '../engine/numerology';
import { buildAiPromptContext, buildShareSummaryText } from '../engine/shareContext';
import { runPlanetInHouseResearch, runYogaResearch } from '../engine/research';
import { ALL_PLANETS, formatDMS } from '../engine/constants';
import { downloadTextFile, generateHoroscopePdf } from '../utils/export';
import { planetLabel, signLabel, t } from '../i18n/labels';
import { HelpTipBanner } from '../components/HelpTipBanner';
import { DateSelectInput } from '../components/DateSelectInput';
import { evaluateYogas } from '../engine/yogas';
import {
  CalendarPlus,
  Check,
  Copy,
  Download,
  FileText,
  FlaskConical,
  Hash,
  Share2,
  Sparkles,
  Trash2,
  TrendingUp,
  Upload,
} from 'lucide-react';

interface ToolsPageProps {
  chart: HoroscopeChart;
  charts: BirthData[];
  yogas: YogaMatch[];
  onUpdateEvents: (events: LifeEvent[]) => void;
  onImportCharts: (imported: BirthData[]) => void;
  onOpenGuide?: () => void;
}

type ToolTab =
  | 'events'
  | 'timeline'
  | 'share'
  | 'numerology'
  | 'research'
  | 'ramshalaka'
  | 'reports'
  | 'longitude';

const CATEGORIES: LifeEventCategory[] = [
  'Marriage', 'Career', 'Education', 'Child', 'Health', 'Travel', 'Property', 'Spiritual', 'Other',
];

const TOOL_LABELS: Record<'en' | 'hi' | 'te', Partial<Record<ToolTab, string>>> = {
  en: {
    timeline: 'Life Timeline',
    share: 'Share & AI JSON',
    numerology: 'Numerology',
    research: 'Research Mode',
  },
  hi: {
    timeline: 'जीवन समयरेखा',
    share: 'शेयर व AI JSON',
    numerology: 'अंक ज्योतिष',
    research: 'शोध मोड',
  },
  te: {
    timeline: 'జీవిత గ్రాఫ్',
    share: 'షేర్ & AI JSON',
    numerology: 'సంఖ్యాశాస్త్రం',
    research: 'రీసెర్చ్ మోడ్',
  },
};

export const ToolsPage: React.FC<ToolsPageProps> = ({
  chart,
  charts,
  yogas,
  onUpdateEvents,
  onImportCharts,
  onOpenGuide,
}) => {
  const lang = chart.preferences.language;
  const [tab, setTab] = useState<ToolTab>('events');
  const [evTitle, setEvTitle] = useState('');
  const [evDate, setEvDate] = useState('2024-01-15');
  const [evCat, setEvCat] = useState<LifeEventCategory>('Career');
  const [ramAnswer, setRamAnswer] = useState<RamShalakaAnswer | null>(null);
  const [ramIdx, setRamIdx] = useState<number | null>(null);
  const [lonInput, setLonInput] = useState('125.5');
  const [pdfSections, setPdfSections] = useState({
    summary: true,
    planets: true,
    shadbala: true,
    ashtakavarga: true,
    dashas: true,
    yogas: true,
  });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  // Timeline state
  const [selectedAge, setSelectedAge] = useState<number>(() => {
    const birthYear = Number(chart.birth.date.slice(0, 4));
    return Math.max(0, Math.min(80, new Date().getFullYear() - birthYear));
  });

  // Share state
  const [copiedKey, setCopiedKey] = useState<'summary' | 'ai' | null>(null);

  // Numerology state
  const [numName, setNumName] = useState(chart.birth.name);

  // Research state
  const [researchMode, setResearchMode] = useState<'yoga' | 'planet'>('yoga');
  const [yogaKeyword, setYogaKeyword] = useState('Raja');
  const [resPlanet, setResPlanet] = useState<PlanetId>('Jupiter');
  const [resHouse, setResHouse] = useState<number>(1);

  const events = chart.birth.events || [];

  const timeline = useMemo(() => {
    if (tab !== 'timeline') return [];
    return computeLifeTimeline(chart, 80);
  }, [tab, chart]);

  const timelineStats = useMemo(() => {
    if (timeline.length === 0) return null;
    const peak = timeline.reduce((best, cur) => (cur.score > best.score ? cur : best), timeline[0]);
    const avg = Math.round(timeline.reduce((s, y) => s + y.score, 0) / timeline.length);
    const sadeYears = timeline.filter((y) => y.sadeSati).length;
    const selected = timeline.find((y) => y.age === selectedAge) || timeline[0];
    return { peak, avg, sadeYears, selected };
  }, [timeline, selectedAge]);

  const shareSummary = useMemo(
    () => (tab === 'share' ? buildShareSummaryText(chart) : ''),
    [tab, chart],
  );
  const aiContext = useMemo(
    () => (tab === 'share' ? buildAiPromptContext(chart) : ''),
    [tab, chart],
  );

  const numerology = useMemo(() => computeNameNumerology(numName), [numName]);

  const researchResult = useMemo(() => {
    if (tab !== 'research') return null;
    if (researchMode === 'yoga') {
      return runYogaResearch(charts, chart.preferences, yogaKeyword);
    }
    return runPlanetInHouseResearch(charts, chart.preferences, resPlanet, resHouse);
  }, [tab, researchMode, charts, chart.preferences, yogaKeyword, resPlanet, resHouse]);

  const lonInfo = useMemo(() => {
    const val = parseFloat(lonInput);
    if (Number.isNaN(val)) return null;
    const norm = ((val % 360) + 360) % 360;
    const sign = Math.floor(norm / 30);
    const deg = norm % 30;
    const nak = Math.floor(norm / (360 / 27)) % 27;
    const pada = Math.floor((norm % (360 / 27)) / (360 / 108)) + 1;
    const navSign = Math.floor(norm / (30 / 9)) % 12;
    return { norm, sign, deg, nak, pada, navSign };
  }, [lonInput]);

  const notify = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleCopy = async (text: string, key: 'summary' | 'ai') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      notify(key === 'summary' ? 'Summary copied to clipboard.' : 'AI-ready JSON prompt copied.');
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      notify('Clipboard copy unavailable — select text and copy manually.');
    }
  };

  const handleNativeShare = async (text: string) => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `JyotishSutra — ${chart.birth.name}`, text });
        return;
      } catch {
        // User cancelled or unavailable
      }
    }
    handleCopy(text, 'summary');
  };

  const handleExportResearchCsv = () => {
    if (!researchResult) return;
    const rows = [
      ['Name', 'Date', 'Time', 'Place', 'Detail'],
      ...researchResult.matches.map((m) => [
        `"${m.birth.name.replace(/"/g, '""')}"`,
        m.birth.date,
        m.birth.time,
        `"${m.birth.placeName.replace(/"/g, '""')}"`,
        `"${m.detail.replace(/"/g, '""')}"`,
      ]),
    ];
    downloadTextFile(
      `JyotishSutra_Research_${new Date().toISOString().slice(0, 10)}.csv`,
      rows.map((r) => r.join(',')).join('\n'),
    );
    notify(`Exported ${researchResult.matches.length} research match(es) to CSV.`);
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    const next: LifeEvent[] = [
      ...events,
      { id: `ev_${Date.now()}`, title: evTitle.trim(), category: evCat, date: evDate },
    ].sort((a, b) => a.date.localeCompare(b.date));
    onUpdateEvents(next);
    setEvTitle('');
  };

  const handleGeneratePdf = () => {
    const activeYogas = yogas.length > 0 ? yogas : evaluateYogas(chart);
    generateHoroscopePdf(chart, activeYogas, pdfSections);
    notify('PDF report generated and downloaded.');
  };

  const handleExportBackup = () => {
    downloadTextFile(`JyotishSutra_Backup_${new Date().toISOString().slice(0, 10)}.json`, exportChartsToJson(charts));
    notify(`Exported ${charts.length} charts to JSON backup.`);
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseChartsBackupJson(text);
      onImportCharts(imported);
      notify(`Imported ${imported.length} chart(s) from backup.`);
    } catch (err: any) {
      notify(err?.message || 'Backup import failed.');
    } finally {
      e.target.value = '';
    }
  };

  const tabs: Array<[ToolTab, string]> = [
    ['events', t(lang, 'lifeEvents')],
    ['timeline', TOOL_LABELS[lang].timeline!],
    ['share', TOOL_LABELS[lang].share!],
    ['numerology', TOOL_LABELS[lang].numerology!],
    ['research', TOOL_LABELS[lang].research!],
    ['ramshalaka', t(lang, 'ramShalaka')],
    ['reports', t(lang, 'pdfBackup')],
    ['longitude', t(lang, 'longitudeCalc')],
  ];

  return (
    <div className="space-y-4">
      {onOpenGuide && (
        <HelpTipBanner lang={lang} text={t(lang, 'learnTermHelp')} onOpenGuide={onOpenGuide} />
      )}
      <div className="flex flex-wrap gap-1.5">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
              tab === id ? 'bg-maroon text-amber-50 border-maroon' : 'surface-card border-theme hover:border-amber-500/60'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {statusMsg && (
        <div className="surface-muted rounded-xl px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
          {statusMsg}
        </div>
      )}

      {/* LIFE EVENTS */}
      {tab === 'events' && (
        <div className="space-y-4">
          <form onSubmit={handleAddEvent} className="surface-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-muted-theme mb-1">{t(lang, 'eventDescription')}</label>
              <input
                type="text"
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                placeholder="e.g., Promotion, House Purchase, Marriage..."
                className="w-full px-3 py-2 rounded-xl border border-theme bg-transparent text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted-theme mb-1">{t(lang, 'category')}</label>
              <select
                value={evCat}
                onChange={(e) => setEvCat(e.target.value as LifeEventCategory)}
                className="w-full px-2.5 py-2 rounded-xl border border-theme surface-card text-xs"
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-1">
              <DateSelectInput
                value={evDate}
                onChange={setEvDate}
                language={lang}
                compact
                ariaLabelPrefix="Life event date"
                className="flex-1 min-w-0"
              />
              <button type="submit" className="h-9 px-3 rounded-lg bg-maroon text-amber-50 text-xs font-semibold cursor-pointer shrink-0" aria-label="Add life event">
                <CalendarPlus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </form>

          <div className="surface-card rounded-2xl overflow-hidden divide-y divide-[var(--border-main)]">
            {events.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted-theme">{t(lang, 'noEventsYet')} {chart.birth.name}.</div>
            ) : (
              events.map((ev) => (
                <div key={ev.id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold">
                      {ev.title}{' '}
                      <span className="ml-1.5 px-2 py-0.5 rounded-full surface-muted border border-theme text-[10px]">
                        {ev.category}
                      </span>
                    </div>
                    <div className="text-[11px] text-muted-theme mt-0.5">
                      Date: <strong>{ev.date}</strong> · Running Vimshottari:{' '}
                      <span className="font-semibold" style={{ color: 'var(--saffron)' }}>
                        {getDashaAtDate(chart, new Date(`${ev.date}T12:00:00Z`))}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateEvents(events.filter((x) => x.id !== ev.id))}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-500/10 cursor-pointer"
                    title="Delete event"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* LIFE TIMELINE (AGES 0..80) */}
      {tab === 'timeline' && timelineStats && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="surface-card rounded-2xl p-3.5">
              <div className="text-[10px] uppercase font-bold text-muted-theme">Peak Year</div>
              <div className="text-lg font-black text-emerald-700 dark:text-emerald-400">
                {timelineStats.peak.year} (Age {timelineStats.peak.age})
              </div>
              <div className="text-[11px] text-muted-theme">
                Score {timelineStats.peak.score} · {timelineStats.peak.md}/{timelineStats.peak.ad}
              </div>
            </div>
            <div className="surface-card rounded-2xl p-3.5">
              <div className="text-[10px] uppercase font-bold text-muted-theme">80-Year Average</div>
              <div className="text-lg font-black" style={{ color: 'var(--saffron)' }}>
                {timelineStats.avg} / 100
              </div>
              <div className="text-[11px] text-muted-theme">
                MD/AD Shadbala + Role + Dignity + Gochar
              </div>
            </div>
            <div className="surface-card rounded-2xl p-3.5">
              <div className="text-[10px] uppercase font-bold text-muted-theme">Sade Sati Years</div>
              <div className="text-lg font-black">{timelineStats.sadeYears} yrs</div>
              <div className="text-[11px] text-muted-theme">Growth & discipline windows across 0–80</div>
            </div>
          </div>

          <div className="surface-card rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
                <TrendingUp className="w-4 h-4" /> Life Timeline Graph (Ages 0–80)
              </h3>
              <div className="flex items-center gap-2 text-[10px] font-bold">
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-600 inline-block" /> Thriving (≥66)</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" /> Balanced (46–65)</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" /> Growth/Effort</span>
              </div>
            </div>

            <div className="overflow-x-auto pb-1">
              <svg viewBox="0 0 820 220" className="w-full min-w-[600px] h-52 select-none" role="img" aria-label="Life timeline composite score chart">
                {/* Horizontal guide lines */}
                {[20, 46, 66, 90].map((val) => {
                  const y = 190 - (val / 100) * 165;
                  return (
                    <g key={val}>
                      <line x1="28" x2="812" y1={y} y2={y} stroke="currentColor" strokeOpacity="0.12" strokeDasharray={val === 46 || val === 66 ? '4 4' : undefined} />
                      <text x="2" y={y + 3} fontSize="9" fill="currentColor" opacity="0.55">{val}</text>
                    </g>
                  );
                })}

                {/* Bars for each age 0..80 */}
                {timeline.map((item, idx) => {
                  const x = 30 + idx * 9.6;
                  const h = (item.score / 100) * 165;
                  const y = 190 - h;
                  const fill =
                    item.band === 'Thriving' ? '#059669' : item.band === 'Balanced' ? '#d97706' : '#e11d48';
                  const isSel = item.age === selectedAge;
                  return (
                    <g
                      key={item.age}
                      className="cursor-pointer"
                      onClick={() => setSelectedAge(item.age)}
                      onMouseEnter={() => setSelectedAge(item.age)}
                    >
                      <rect
                        x={x}
                        y={y}
                        width={isSel ? 8.5 : 6.8}
                        height={h}
                        rx="2"
                        fill={fill}
                        opacity={isSel ? 1 : 0.78}
                        stroke={isSel ? '#111827' : 'none'}
                        strokeWidth={isSel ? 1 : 0}
                      />
                      {item.sadeSati && (
                        <circle cx={x + 3.4} cy={196} r="1.8" fill="#6366f1" />
                      )}
                      {item.age % 10 === 0 && (
                        <text x={x + 3} y={212} textAnchor="middle" fontSize="9" fill="currentColor" opacity="0.65">
                          {item.age}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Selected Year Detail Card */}
            <div className="surface-muted rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <div className="font-black text-sm">
                  Year {timelineStats.selected.year} · Age {timelineStats.selected.age}
                </div>
                <div className="text-muted-theme mt-0.5">
                  Vimshottari: <strong>{timelineStats.selected.md} / {timelineStats.selected.ad}</strong>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full font-bold ${
                  timelineStats.selected.band === 'Thriving'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : timelineStats.selected.band === 'Balanced'
                      ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                      : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                }`}>
                  {timelineStats.selected.score} · {timelineStats.selected.band}
                </span>
                {timelineStats.selected.sadeSati && (
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-bold text-[10px]">
                    Sade Sati
                  </span>
                )}
                {timelineStats.selected.guruBala && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                    Guru Bala
                  </span>
                )}
              </div>
            </div>
            <div className="text-[11px] text-muted-theme">
              Tap or hover any bar to inspect that year. Purple dots mark Sade Sati years. For reflective planning only — not fatalistic prediction.
            </div>
          </div>
        </div>
      )}

      {/* SHARE & AI JSON CONTEXT */}
      {tab === 'share' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="surface-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
                <Share2 className="w-4 h-4" /> WhatsApp / Text Summary
              </h3>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => handleCopy(shareSummary, 'summary')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg surface-muted border border-theme text-[11px] font-semibold cursor-pointer"
                >
                  {copiedKey === 'summary' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => handleNativeShare(shareSummary)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-maroon text-amber-50 text-[11px] font-semibold cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" /> Share
                </button>
              </div>
            </div>
            <textarea
              readOnly
              value={shareSummary}
              rows={10}
              className="w-full p-3 rounded-xl border border-theme surface-muted text-xs font-mono leading-relaxed"
            />
          </div>

          <div className="surface-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
                <Sparkles className="w-4 h-4" /> AI-Ready JSON Context
              </h3>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => handleCopy(aiContext, 'ai')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-maroon text-amber-50 text-[11px] font-semibold cursor-pointer"
                >
                  {copiedKey === 'ai' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  Copy Prompt
                </button>
                <button
                  type="button"
                  onClick={() => downloadTextFile(`${chart.birth.name.replace(/\s+/g, '_')}_AI_Context.txt`, aiContext)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg surface-muted border border-theme text-[11px] font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> .txt
                </button>
              </div>
            </div>
            <p className="text-[11px] text-muted-theme">
              100% offline snapshot — paste into Gemini, ChatGPT, or Claude with your question for accurate, hallucination-free Jyotish Q&A.
            </p>
            <textarea
              readOnly
              value={aiContext}
              rows={12}
              className="w-full p-3 rounded-xl border border-theme surface-muted text-[11px] font-mono leading-relaxed"
            />
          </div>
        </div>
      )}

      {/* NAME NUMEROLOGY */}
      {tab === 'numerology' && (
        <div className="surface-card rounded-2xl p-5 max-w-xl space-y-4">
          <div>
            <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
              <Hash className="w-4 h-4" /> Chaldean Name Numerology
            </h3>
            <p className="text-xs text-muted-theme mt-0.5">
              Computes the classical Chaldean compound vibration and ruling planet (1–9) for any name or brand.
            </p>
          </div>
          <input
            type="text"
            value={numName}
            onChange={(e) => setNumName(e.target.value)}
            placeholder="Enter name..."
            className="w-full px-3 py-2.5 rounded-xl border border-theme surface-card text-sm font-semibold"
          />
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="surface-muted rounded-xl p-3">
              <div className="text-[10px] uppercase font-bold text-muted-theme">Compound</div>
              <div className="text-2xl font-black mt-0.5">{numerology.compound}</div>
            </div>
            <div className="surface-muted rounded-xl p-3 border border-amber-500/50">
              <div className="text-[10px] uppercase font-bold text-muted-theme">Root</div>
              <div className="text-2xl font-black mt-0.5" style={{ color: 'var(--saffron)' }}>
                {numerology.root}
              </div>
            </div>
            <div className="surface-muted rounded-xl p-3">
              <div className="text-[10px] uppercase font-bold text-muted-theme">Ruler</div>
              <div className="text-xs font-black mt-2">{numerology.planet}</div>
            </div>
          </div>
          <div className="surface-muted rounded-xl p-3.5 text-xs space-y-1.5">
            <div><strong>Meaning:</strong> {numerology.meaning}</div>
            <div><strong>Key Strengths:</strong> {numerology.strengths}</div>
            <div className="text-[10px] text-muted-theme pt-1">Letters analyzed: {numerology.cleaned || '—'}</div>
          </div>
        </div>
      )}

      {/* RESEARCH MODE */}
      {tab === 'research' && researchResult && (
        <div className="space-y-4">
          <div className="surface-card rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
                <FlaskConical className="w-4 h-4" /> Chart Library Research Mode
              </h3>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setResearchMode('yoga')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                    researchMode === 'yoga' ? 'bg-maroon text-amber-50 border-maroon' : 'surface-muted border-theme'
                  }`}
                >
                  Yoga Search
                </button>
                <button
                  type="button"
                  onClick={() => setResearchMode('planet')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                    researchMode === 'planet' ? 'bg-maroon text-amber-50 border-maroon' : 'surface-muted border-theme'
                  }`}
                >
                  Planet in House
                </button>
              </div>
            </div>

            {researchMode === 'yoga' ? (
              <div className="flex flex-wrap gap-2 items-center">
                <input
                  type="text"
                  value={yogaKeyword}
                  onChange={(e) => setYogaKeyword(e.target.value)}
                  placeholder="Keyword (e.g. Gajakesari, Raja, Dhana, Vipareeta)..."
                  className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-theme surface-card text-xs"
                />
                {['Raja', 'Dhana', 'Gajakesari', 'Budhaditya', 'Mahapurusha'].map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => setYogaKeyword(kw)}
                    className="px-2.5 py-1.5 rounded-lg surface-muted border border-theme text-[11px] font-semibold cursor-pointer hover:border-amber-500/60"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <select
                  value={resPlanet}
                  onChange={(e) => setResPlanet(e.target.value as PlanetId)}
                  className="px-3 py-2 rounded-xl border border-theme surface-card"
                >
                  {ALL_PLANETS.map((pl) => (
                    <option key={pl} value={pl}>{planetLabel(lang, pl)}</option>
                  ))}
                </select>
                <select
                  value={resHouse}
                  onChange={(e) => setResHouse(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-theme surface-card"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                    <option key={h} value={h}>House {h}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-theme text-xs">
              <div>
                <strong>{researchResult.matches.length}</strong> / {researchResult.totalCharts} chart(s) matched (
                <strong style={{ color: 'var(--saffron)' }}>{researchResult.hitRatePercent}%</strong> hit rate)
              </div>
              <button
                type="button"
                onClick={handleExportResearchCsv}
                disabled={researchResult.matches.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg surface-muted border border-theme font-semibold cursor-pointer disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
          </div>

          <div className="surface-card rounded-2xl overflow-hidden divide-y divide-[var(--border-main)]">
            {researchResult.matches.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted-theme">No saved charts match "{researchResult.queryLabel}".</div>
            ) : (
              researchResult.matches.map((m) => (
                <div key={m.birth.id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold">{m.birth.name}</div>
                    <div className="text-[11px] text-muted-theme">{m.birth.date} · {m.birth.placeName}</div>
                  </div>
                  <div className="text-[11px] font-semibold" style={{ color: 'var(--saffron)' }}>{m.detail}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* RAM SHALAKA */}
      {tab === 'ramshalaka' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <div className="surface-card rounded-2xl p-4 space-y-2.5">
            <div className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
              <Sparkles className="w-4 h-4" /> Ram Shalaka Prashna (15×15)
            </div>
            <p className="text-xs text-muted-theme">
              Hold a sincere question in mind, pause calmly, and tap any syllable in the sacred grid below.
            </p>
            <div className="grid grid-cols-15 gap-0.5 select-none">
              {RAM_SHALAKA_GRID.map((ch, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setRamIdx(idx);
                    setRamAnswer(lookupRamShalaka(idx));
                  }}
                  className={`aspect-square flex items-center justify-center rounded text-[11px] sm:text-xs font-semibold border transition cursor-pointer lang-hi ${
                    ramIdx === idx
                      ? 'bg-maroon text-amber-50 border-maroon scale-110 z-10'
                      : 'surface-muted border-theme hover:border-amber-600/70'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>

          <div className="surface-card rounded-2xl p-5 space-y-3">
            {ramAnswer ? (
              <>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                  ramAnswer.verdict.includes('Very') || ramAnswer.verdict === 'Auspicious'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : ramAnswer.verdict.includes('Caution')
                      ? 'bg-red-500/15 text-red-700 dark:text-red-300'
                      : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                }`}>
                  {ramAnswer.verdict}
                </span>
                <div className="text-lg font-bold leading-relaxed lang-hi" style={{ color: 'var(--saffron)' }}>
                  {ramAnswer.chaupaiDevanagari}
                </div>
                <div className="text-xs italic text-muted-theme">{ramAnswer.transliteration}</div>
                <p className="text-sm leading-relaxed border-t border-theme pt-3">{ramAnswer.meaning}</p>
              </>
            ) : (
              <div className="text-center py-8 text-xs text-muted-theme">
                Select any character from the 15×15 grid to receive a classical Ramcharitmanas chaupai guidance.
              </div>
            )}
          </div>
        </div>
      )}

      {/* PDF & BACKUP */}
      {tab === 'reports' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="surface-card rounded-2xl p-4 space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
              <FileText className="w-4 h-4" /> {t(lang, 'pdfTitle')}
            </h3>
            <p className="text-xs text-muted-theme">Choose sections to include in the generated A4 PDF report for <strong>{chart.birth.name}</strong>:</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {(Object.keys(pdfSections) as Array<keyof typeof pdfSections>).map((key) => (
                <label key={key} className="flex items-center gap-2 surface-muted rounded-lg px-3 py-2 cursor-pointer capitalize">
                  <input
                    type="checkbox"
                    checked={pdfSections[key]}
                    onChange={(e) => setPdfSections((s) => ({ ...s, [key]: e.target.checked }))}
                    className="accent-amber-700"
                  />
                  {key}
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={handleGeneratePdf}
              className="w-full py-2.5 rounded-xl bg-maroon text-amber-50 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer hover:opacity-90"
            >
              <Download className="w-4 h-4" /> {t(lang, 'generatePdf')}
            </button>
          </div>

          <div className="surface-card rounded-2xl p-4 space-y-3">
            <h3 className="text-sm font-bold" style={{ color: 'var(--saffron)' }}>{t(lang, 'backupTitle')}</h3>
            <p className="text-xs text-muted-theme">
              All {charts.length} saved chart(s) remain 100% offline on this device. Export a JSON backup anytime or import charts from another device.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="flex-1 py-2.5 rounded-xl border border-theme surface-muted text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:border-amber-500"
              >
                <Download className="w-4 h-4" /> {t(lang, 'exportJson')}
              </button>
              <button
                type="button"
                onClick={() => jsonInputRef.current?.click()}
                className="flex-1 py-2.5 rounded-xl border border-theme surface-muted text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:border-amber-500"
              >
                <Upload className="w-4 h-4" /> {t(lang, 'importJson')}
              </button>
              <input ref={jsonInputRef} type="file" accept=".json" className="hidden" onChange={handleImportBackup} />
            </div>
          </div>
        </div>
      )}

      {/* LONGITUDE CONVERTER */}
      {tab === 'longitude' && (
        <div className="surface-card rounded-2xl p-4 max-w-md space-y-3">
          <h3 className="text-sm font-bold" style={{ color: 'var(--saffron)' }}>{t(lang, 'longitudeTitle')}</h3>
          <input
            type="number"
            step="0.01"
            value={lonInput}
            onChange={(e) => setLonInput(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-theme bg-transparent text-sm font-mono"
            placeholder="0 to 360"
          />
          {lonInfo && (
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="surface-muted rounded-xl p-2.5"><div className="text-[10px] text-muted-theme">Rashi</div><strong>{signLabel(chart.preferences.language, lonInfo.sign)}</strong></div>
              <div className="surface-muted rounded-xl p-2.5"><div className="text-[10px] text-muted-theme">Degree</div><strong className="font-mono">{formatDMS(lonInfo.deg)}</strong></div>
              <div className="surface-muted rounded-xl p-2.5"><div className="text-[10px] text-muted-theme">Navamsha</div><strong>{signLabel(chart.preferences.language, lonInfo.navSign)}</strong></div>
              <div className="surface-muted rounded-xl p-2.5"><div className="text-[10px] text-muted-theme">Nak. Index / Pada</div><strong>#{lonInfo.nak + 1} · P{lonInfo.pada}</strong></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
