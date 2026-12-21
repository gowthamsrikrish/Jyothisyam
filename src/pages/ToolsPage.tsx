import React, { useMemo, useRef, useState } from 'react';
import { BirthData, HoroscopeChart, LifeEvent, LifeEventCategory, YogaMatch } from '../engine/types';
import { getDashaAtDate } from '../engine/dashas';
import { RAM_SHALAKA_GRID, RamShalakaAnswer, lookupRamShalaka } from '../engine/ramShalaka';
import { exportChartsToJson, parseChartsBackupJson } from '../engine/jhdParser';
import { downloadTextFile, generateHoroscopePdf } from '../utils/export';
import { formatDMS } from '../engine/constants';
import { signLabel, t } from '../i18n/labels';
import { HelpTipBanner } from '../components/HelpTipBanner';
import { evaluateYogas } from '../engine/yogas';
import {
  CalendarPlus,
  Download,
  FileText,
  Layers,
  Sparkles,
  Trash2,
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

type ToolTab = 'events' | 'ramshalaka' | 'reports' | 'longitude' | 'roadmap';

const CATEGORIES: LifeEventCategory[] = [
  'Marriage', 'Career', 'Education', 'Child', 'Health', 'Travel', 'Property', 'Spiritual', 'Other',
];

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

  const events = chart.birth.events || [];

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
    setStatusMsg('PDF report generated and downloaded.');
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleExportBackup = () => {
    downloadTextFile(`JyotishSutra_Backup_${new Date().toISOString().slice(0, 10)}.json`, exportChartsToJson(charts));
    setStatusMsg(`Exported ${charts.length} charts to JSON backup.`);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseChartsBackupJson(text);
      onImportCharts(imported);
      setStatusMsg(`Imported ${imported.length} chart(s) from backup.`);
    } catch (err: any) {
      setStatusMsg(err?.message || 'Backup import failed.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      {onOpenGuide && (
        <HelpTipBanner lang={lang} text={t(lang, 'learnTermHelp')} onOpenGuide={onOpenGuide} />
      )}
      <div className="flex flex-wrap gap-1.5">
        {([
          ['events', t(lang, 'lifeEvents')],
          ['ramshalaka', t(lang, 'ramShalaka')],
          ['reports', t(lang, 'pdfBackup')],
          ['longitude', t(lang, 'longitudeCalc')],
          ['roadmap', t(lang, 'roadmap')],
        ] as Array<[ToolTab, string]>).map(([id, label]) => (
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
        <div className="surface-muted rounded-xl px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 border-emerald-500/30">
          {statusMsg}
        </div>
      )}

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
            <div className="flex gap-2">
              <input
                type="date"
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
                className="flex-1 px-2 py-2 rounded-xl border border-theme bg-transparent text-xs min-w-0"
              />
              <button type="submit" className="px-3 py-2 rounded-xl bg-maroon text-amber-50 text-xs font-semibold cursor-pointer shrink-0">
                <CalendarPlus className="w-4 h-4" />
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

      {tab === 'roadmap' && (
        <div className="surface-card rounded-2xl p-4 space-y-3">
          <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
            <Layers className="w-4 h-4" /> Phase 2 Modular Expansion Roadmap
          </h3>
          <p className="text-xs text-muted-theme">
            The JyotishSutra engine is architected cleanly so these upcoming modules slot right in without rewrites:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {[
              ['Extended Vargas up to D108', 'Ashtottaramsha, D72, D81, D108 with variant methods and deities.'],
              ['Remaining 10 Dasha Systems', 'Narayana, Sthira, Chakra, Shasti Hayani, Dwadashottari, Shodashottari, Chaturashiti Sama, Dwisaptati Sama, Nirayana Shoola, Mandook.'],
              ['Four Classical Chakras', 'Sarvato Bhadra (with pada Vedha), Kota Chakra, Sanghatta Chakra, Kurma Chakra (India & World map views).'],
              ['Tajaka Annual Charts', 'Varshaphal D1/D9, Muntha, Varsheshwara, Sahams, Panchadhikari & Patyayini Dasha.'],
              ['Mundane Astrology Mode', 'Solar ingresses, Ardra Pravesha, lunar new years, solar & lunar eclipses.'],
              ['Research Mode', 'Test any classical Yoga rule across your entire saved chart library with hit-rate statistics.'],
            ].map(([t, d]) => (
              <div key={t} className="surface-muted rounded-xl p-3">
                <div className="font-bold">{t}</div>
                <div className="text-[11px] text-muted-theme mt-0.5">{d}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
