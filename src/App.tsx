import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  AlertTriangle,
  BookOpen,
  CalendarHeart,
  Download,
  Flame,
  HeartHandshake,
  LayoutDashboard,
  Moon,
  Plus,
  Settings,
  Shield,
  Smartphone,
  Sun,
  Timer,
  Trash2,
  Clock,
  Pencil,
  X,
} from 'lucide-react';
import {
  AppMode,
  AppPreferences,
  AyanamshaType,
  BirthData,
  HoroscopeChart,
  HouseSystem,
  LanguageCode,
  LifeEvent,
  NodeType,
  SkyMood,
  YogaMatch,
} from './engine/types';
import { DEFAULT_PREFERENCES, calculateHoroscope, createNowBirthData } from './engine/horoscope';
import { shiftBirthDateTime } from './engine/julian';
import { loadActiveChartId, loadCharts, loadPreferences, saveActiveChartId, saveCharts, savePreferences } from './utils/storage';
import { t } from './i18n/labels';
import { SIMPLE_UI, SKY_MOOD_LABELS, pickText } from './i18n/simpleLifeCopy';
import { ChartModal } from './components/ChartModal';
import { RectifyBar } from './components/RectifyBar';
import { ToranamStrip } from './components/AgraharamMotifs';
import { AgraharamSkyBanner, SkySolarStatus } from './components/AgraharamSkyBanner';
import { PanditMobileLauncher, PanditSidebarNav, PanditTabId, usePanditNavState } from './components/PanditNav';
import { WorkbenchPage } from './pages/WorkbenchPage';
import { SimpleHomePage } from './pages/SimpleHomePage';

const VargasPage = lazy(() => import('./pages/VargasPage').then((m) => ({ default: m.VargasPage })));
const DashasPage = lazy(() => import('./pages/DashasPage').then((m) => ({ default: m.DashasPage })));
const StrengthsPage = lazy(() => import('./pages/StrengthsPage').then((m) => ({ default: m.StrengthsPage })));
const YogasPage = lazy(() => import('./pages/YogasPage').then((m) => ({ default: m.YogasPage })));
const JaiminiPage = lazy(() => import('./pages/JaiminiPage').then((m) => ({ default: m.JaiminiPage })));
const GocharPage = lazy(() => import('./pages/GocharPage').then((m) => ({ default: m.GocharPage })));
const CompatibilityPage = lazy(() => import('./pages/CompatibilityPage').then((m) => ({ default: m.CompatibilityPage })));
const ToolsPage = lazy(() => import('./pages/ToolsPage').then((m) => ({ default: m.ToolsPage })));
const GuidePage = lazy(() => import('./pages/GuidePage').then((m) => ({ default: m.GuidePage })));
const InsightsPage = lazy(() => import('./pages/InsightsPage').then((m) => ({ default: m.InsightsPage })));
const PanchangPage = lazy(() => import('./pages/PanchangPage').then((m) => ({ default: m.PanchangPage })));
const ChakrasPage = lazy(() => import('./pages/ChakrasPage').then((m) => ({ default: m.ChakrasPage })));
const VarshaphalPage = lazy(() => import('./pages/VarshaphalPage').then((m) => ({ default: m.VarshaphalPage })));
const ShraddhaPage = lazy(() => import('./pages/ShraddhaPage').then((m) => ({ default: m.ShraddhaPage })));

type TabId =
  | 'myLife'
  | 'muhurtham'
  | 'workbench'
  | 'insights'
  | 'vargas'
  | 'dashas'
  | 'strengths'
  | 'yogas'
  | 'jaimini'
  | 'gochar'
  | 'dailyPanchang'
  | 'chakras'
  | 'varshaphal'
  | 'shraddha'
  | 'compatibility'
  | 'tools'
  | 'guide';

const SIMPLE_NAV_ITEMS: Array<{ id: TabId; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'myLife', icon: Flame },
  { id: 'dailyPanchang', icon: Sun },
  { id: 'muhurtham', icon: CalendarHeart },
  { id: 'compatibility', icon: HeartHandshake },
  { id: 'guide', icon: BookOpen },
];

const PANDIT_DOCK_ITEMS: Array<{ id: PanditTabId; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'workbench', icon: LayoutDashboard },
  { id: 'insights', icon: Shield },
  { id: 'dashas', icon: Timer },
  { id: 'dailyPanchang', icon: Sun },
  { id: 'guide', icon: BookOpen },
];

const SIMPLE_TAB_SET = new Set<TabId>(SIMPLE_NAV_ITEMS.map((n) => n.id));
const PANDIT_TAB_SET = new Set<TabId>([
  'workbench',
  'insights',
  'vargas',
  'dashas',
  'strengths',
  'yogas',
  'jaimini',
  'gochar',
  'dailyPanchang',
  'chakras',
  'varshaphal',
  'shraddha',
  'compatibility',
  'tools',
  'guide',
]);

function formatHHMM(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

const APK_DOWNLOAD_URL =
  'https://github.com/gowthamsrikrish/Jyothisyam/raw/main/releases/JyotishSutra-v4.2-debug.apk';

const isNativeApp = Capacitor.isNativePlatform();

export default function App() {
  const [charts, setCharts] = useState<BirthData[]>(() => loadCharts());
  const [prefs, setPrefs] = useState<AppPreferences>(() => loadPreferences());
  const [activeId, setActiveId] = useState<string>(() => {
    const list = loadCharts();
    return loadActiveChartId(list[0]?.id ?? '');
  });
  const appMode: AppMode = prefs.appMode === 'pandit' ? 'pandit' : 'simple';
  const skyMood: SkyMood = prefs.skyMood ?? 'auto';
  const [activeTab, setActiveTab] = useState<TabId>(() =>
    prefs.appMode === 'pandit' ? 'workbench' : 'myLife',
  );
  const [muhurthamJump, setMuhurthamJump] = useState<{
    subTab: 'muhurtham';
    event: 'wedding';
    groomId: string;
    brideId: string;
  } | null>(null);
  const [rectifyDraft, setRectifyDraft] = useState<{ date: string; time: string } | null>(null);
  const [showRectify, setShowRectify] = useState(false);
  const [modalMode, setModalMode] = useState<{ open: boolean; editing: BirthData | null }>({ open: false, editing: null });
  const [showSettings, setShowSettings] = useState(false);
  const [showChartList, setShowChartList] = useState(false);
  const [yogaState, setYogaState] = useState<{ key: string | null; matches: YogaMatch[] }>({ key: null, matches: [] });
  // JS-10 merge hookup:
  //   import { onStorageError } from './utils/storage';
  //   useEffect(() => onStorageError(setStorageError), []);
  const [storageError, setStorageError] = useState<string | null>(null);
  // JS-06: Controlled 60-second refresh tick for live sky banner (never recomputes natal chart)
  const [skyTick, setSkyTick] = useState(0);

  const panditNav = usePanditNavState(activeTab, appMode === 'pandit');

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setSkyTick((n) => n + 1);
    }, 60_000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        setSkyTick((n) => n + 1);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const switchAppMode = (nextMode: AppMode) => {
    setPrefs((p) => ({ ...p, appMode: nextMode }));
    if (nextMode === 'simple' && !SIMPLE_TAB_SET.has(activeTab)) {
      setActiveTab('myLife');
    } else if (nextMode === 'pandit' && !PANDIT_TAB_SET.has(activeTab)) {
      setActiveTab(activeTab === 'muhurtham' ? 'dailyPanchang' : 'workbench');
    }
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', prefs.theme === 'dark');
    savePreferences(prefs);
  }, [prefs]);

  useEffect(() => {
    saveCharts(charts);
  }, [charts]);

  useEffect(() => {
    saveActiveChartId(activeId);
  }, [activeId]);

  const savedActiveBirth = useMemo(
    () => charts.find((c) => c.id === activeId) || charts[0],
    [charts, activeId],
  );

  const effectiveBirth = useMemo<BirthData>(() => {
    if (!rectifyDraft) return savedActiveBirth;
    return { ...savedActiveBirth, date: rectifyDraft.date, time: rectifyDraft.time };
  }, [savedActiveBirth, rectifyDraft]);

  // JS-05: Narrow calculation dependencies to the 7 mathematical preference fields only.
  // Toggling display prefs (theme, appMode, skyMood, chartStyle, showDegreesInChart,
  // showRetroInChart, showTransitsInWorkbench, language) never triggers calculateHoroscope.
  const calcPrefsKey = `${prefs.ayanamsha}|${prefs.nodeType}|${prefs.houseSystem}|${prefs.karakaScheme}|${prefs.horaMethod}|${prefs.drekkanaMethod}|${prefs.masaSystem}`;
  const calcPrefs = useMemo<AppPreferences>(
    () => ({
      ...DEFAULT_PREFERENCES,
      ayanamsha: prefs.ayanamsha,
      nodeType: prefs.nodeType,
      houseSystem: prefs.houseSystem,
      karakaScheme: prefs.karakaScheme,
      horaMethod: prefs.horaMethod,
      drekkanaMethod: prefs.drekkanaMethod,
      masaSystem: prefs.masaSystem,
    }),
    [calcPrefsKey],
  );

  const rawChart = useMemo(
    () => calculateHoroscope(effectiveBirth, calcPrefs),
    [effectiveBirth, calcPrefs],
  );

  const chart = useMemo<HoroscopeChart>(
    () => ({ ...rawChart, preferences: prefs }),
    [rawChart, prefs],
  );

  // Live TODAY Panchang for the interactive AgraharamSkyBanner Moon phase, Nakshatra & Auto Sky Mood.
  // Refreshes every 60s and when tab becomes visible without recomputing the natal birth chart.
  const todaySkyPanchang = useMemo(() => {
    const refreshedAt = new Date();
    const nowBirth = createNowBirthData(
      savedActiveBirth.latitude,
      savedActiveBirth.longitude,
      'Today Sky',
      savedActiveBirth.timezone,
    );
    const todayChart = calculateHoroscope(nowBirth, calcPrefs);
    return {
      tithiIndex: todayChart.panchang.tithiIndex,
      nakshatraIndex: todayChart.panchang.nakshatraIndex,
      sunriseUTC: todayChart.panchang.sunriseUTC,
      sunsetUTC: todayChart.panchang.sunsetUTC,
      solarStatus: (todayChart.panchang as { solarStatus?: SkySolarStatus }).solarStatus,
      lastUpdated: formatHHMM(refreshedAt),
    };
  }, [savedActiveBirth.latitude, savedActiveBirth.longitude, savedActiveBirth.timezone, prefs.ayanamsha, prefs.masaSystem, calcPrefs, skyTick]);

  const updatePref = (patch: Partial<AppPreferences>) => setPrefs((p) => ({ ...p, ...patch }));

  const handleSaveChart = (data: BirthData) => {
    setCharts((prev) => {
      const exists = prev.some((c) => c.id === data.id);
      return exists ? prev.map((c) => (c.id === data.id ? data : c)) : [data, ...prev];
    });
    setActiveId(data.id);
    setRectifyDraft(null);
    setModalMode({ open: false, editing: null });
  };

  const handleDeleteChart = (id: string) => {
    if (charts.length <= 1) return;
    const next = charts.filter((c) => c.id !== id);
    setCharts(next);
    if (activeId === id) {
      setActiveId(next[0].id);
      setRectifyDraft(null);
    }
  };

  const handleNowPrashna = () => {
    const nowChart = createNowBirthData(
      savedActiveBirth.latitude,
      savedActiveBirth.longitude,
      `Prashna · ${savedActiveBirth.placeName.split(',')[0]}`,
      savedActiveBirth.timezone,
    );
    setCharts((prev) => [nowChart, ...prev.filter((c) => !c.id.startsWith('now_')).slice(0, 29)]);
    setActiveId(nowChart.id);
    setRectifyDraft(null);
    setActiveTab(appMode === 'pandit' ? 'workbench' : 'myLife');
  };

  const handleRectifyStep = (deltaSeconds: number) => {
    const baseDate = rectifyDraft?.date ?? savedActiveBirth.date;
    const baseTime = rectifyDraft?.time ?? savedActiveBirth.time;
    setRectifyDraft(shiftBirthDateTime(baseDate, baseTime, deltaSeconds));
  };

  const handleRectifySave = () => {
    if (!rectifyDraft) return;
    const updated: BirthData = {
      ...savedActiveBirth,
      date: rectifyDraft.date,
      time: rectifyDraft.time,
      updatedAt: new Date().toISOString(),
    };
    setCharts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setRectifyDraft(null);
  };

  const handleUpdateEvents = (events: LifeEvent[]) => {
    setCharts((prev) => prev.map((c) => (c.id === savedActiveBirth.id ? { ...c, events, updatedAt: new Date().toISOString() } : c)));
  };

  const handleImportCharts = (imported: BirthData[]) => {
    setCharts((prev) => {
      const existingIds = new Set(prev.map((c) => c.id));
      const fresh = imported.map((c) => (existingIds.has(c.id) ? { ...c, id: `${c.id}_imp_${Date.now()}` } : c));
      return [...fresh, ...prev];
    });
  };

  const lang = prefs.language;
  const simpleUi = SIMPLE_UI[lang];

  return (
    <div className={`min-h-screen flex flex-col ${lang === 'te' ? 'lang-te' : lang === 'hi' ? 'lang-hi' : ''}`}>
      {/* Top App Bar */}
      <header className="no-print sticky top-0 z-30 header-bar pt-safe">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
          {/* Brand + Active Chart Switcher */}
          {/* Brand + Active Chart Switcher — flex-1 min-w-0 overflow-hidden prevents overlap on 360px phones */}
          <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
            <img src="./icon.svg" alt="JyotishSutra" className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl shrink-0 ring-1 ring-amber-700/25 shadow-xs" />
            <div className="min-w-0 flex-1 overflow-hidden">
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="font-display font-bold text-lg sm:text-xl leading-none tracking-tight truncate" style={{ color: 'var(--saffron)' }}>
                  {t(lang, 'appName')}
                </span>
                <span className="hidden sm:inline shrink-0 text-[9px] uppercase tracking-[0.16em] text-muted-theme font-semibold">
                  {t(lang, 'offline')} · {lang === 'te' ? 'అగ్రహార పత్రిక' : lang === 'hi' ? 'तेलुगु पत्रिका' : 'Telugu Patrika'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowChartList(true)}
                className="flex items-center gap-1 text-[11px] sm:text-[11.5px] font-medium max-w-full sm:max-w-[280px] text-left text-muted-theme hover:text-[var(--text-main)] transition cursor-pointer mt-0.5"
                title="Switch saved chart"
              >
                <span className="truncate">{savedActiveBirth.name}</span>
                <span className="opacity-70 shrink-0" aria-hidden="true">▾</span>
              </button>
            </div>
          </div>

          {/* Right Action Controls (compact on 360px phones, spacious on sm+/desktop) */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Simple ↔ Pandit Mode Toggle Pill (Desktop/Tablet header) */}
            <div
              className="hidden sm:inline-flex items-center rounded-full p-0.5 border border-theme surface-muted"
              role="group"
              aria-label="Application mode"
            >
              <button
                type="button"
                onClick={() => switchAppMode('simple')}
                aria-pressed={appMode === 'simple'}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                  appMode === 'simple' ? 'bg-maroon text-amber-50 shadow-xs' : 'text-muted-theme hover:text-[var(--text-main)]'
                }`}
              >
                {t(lang, 'simpleMode')}
              </button>
              <button
                type="button"
                onClick={() => switchAppMode('pandit')}
                aria-pressed={appMode === 'pandit'}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                  appMode === 'pandit' ? 'bg-maroon text-amber-50 shadow-xs' : 'text-muted-theme hover:text-[var(--text-main)]'
                }`}
              >
                {t(lang, 'panditMode')}
              </button>
            </div>

            {appMode === 'pandit' && (
              <button
                type="button"
                onClick={handleNowPrashna}
                className="hidden md:inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-theme surface-muted text-xs font-semibold whitespace-nowrap hover:border-[var(--border-strong)] cursor-pointer"
                title="Cast Now / Prashna chart"
                aria-label="Cast Now / Prashna chart"
              >
                <Clock className="w-3.5 h-3.5" aria-hidden="true" /> {t(lang, 'nowPrashna')}
              </button>
            )}

            <button
              type="button"
              onClick={() => setModalMode({ open: true, editing: null })}
              className="inline-flex items-center justify-center gap-1.5 h-9 w-9 sm:w-auto sm:min-h-[38px] px-0 sm:px-3.5 py-1.5 rounded-lg bg-maroon text-amber-50 text-xs font-semibold whitespace-nowrap cursor-pointer"
              aria-label={t(lang, 'newChart')}
            >
              <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t(lang, 'newChart')}</span>
            </button>

            {appMode === 'pandit' && (
              <button
                type="button"
                onClick={() => setShowRectify((v) => !v)}
                className={`hidden md:inline-flex items-center justify-center min-h-[38px] min-w-[38px] px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                  showRectify || rectifyDraft ? 'bg-amber-700 text-white border-amber-700' : 'surface-muted border-theme hover:border-[var(--border-strong)]'
                }`}
                title="Toggle Birth-Time Rectification bar"
                aria-label="Toggle Birth-Time Rectification bar"
                aria-pressed={showRectify || Boolean(rectifyDraft)}
              >
                ±t
              </button>
            )}

            {/* Quick Chart Style Toggle (Pandit mode only) */}
            {appMode === 'pandit' && (
              <button
                type="button"
                onClick={() => updatePref({ chartStyle: prefs.chartStyle === 'south' ? 'north' : 'south' })}
                className="hidden xl:inline-flex items-center justify-center min-h-[38px] px-2.5 py-1.5 rounded-lg border border-theme surface-muted text-xs font-semibold whitespace-nowrap hover:border-[var(--border-strong)] cursor-pointer"
                title="Toggle North / South Indian Chart"
                aria-label={`Switch chart style from ${prefs.chartStyle}`}
              >
                {prefs.chartStyle === 'south' ? t(lang, 'southIndian') : t(lang, 'northIndian')}
              </button>
            )}

            {/* Language cycle button */}
            <button
              type="button"
              onClick={() => {
                const order: LanguageCode[] = ['en', 'hi', 'te'];
                updatePref({ language: order[(order.indexOf(lang) + 1) % order.length] });
              }}
              className="inline-flex items-center justify-center h-9 min-w-[36px] sm:min-h-[38px] sm:min-w-[38px] px-2 sm:px-2.5 py-1.5 rounded-lg border border-theme surface-muted text-xs font-bold hover:border-[var(--border-strong)] cursor-pointer"
              title="Switch label script (English / हिन्दी / తెలుగు)"
              aria-label={`Switch language (current: ${lang.toUpperCase()})`}
            >
              {lang === 'en' ? 'EN' : lang === 'hi' ? 'हिं' : 'తె'}
            </button>

            <button
              type="button"
              onClick={() => updatePref({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
              className="inline-flex items-center justify-center h-9 w-9 sm:min-h-[38px] sm:min-w-[38px] p-1.5 rounded-lg border border-theme surface-muted hover:border-[var(--border-strong)] cursor-pointer"
              title="Toggle light / dark theme"
              aria-label={prefs.theme === 'dark' ? 'Switch to light Agraharam theme' : 'Switch to dark Sandhya Deepam theme'}
            >
              {prefs.theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="inline-flex items-center justify-center h-9 w-9 sm:min-h-[38px] sm:min-w-[38px] p-1.5 rounded-lg border border-theme surface-muted hover:border-[var(--border-strong)] cursor-pointer"
              title="Preferences & Settings"
              aria-label="Open Preferences and Settings"
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
        <ToranamStrip />
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        {/* Desktop / Tablet Sidebar */}
        <aside className="no-print hidden lg:flex flex-col w-60 shrink-0 px-3 py-4 gap-1 border-r border-theme/80" aria-label="Primary sections">
          {appMode === 'simple' ? (
            <>
              <div className="px-3 pb-2 text-[10px] uppercase tracking-[0.16em] font-bold flex items-center gap-1.5" style={{ color: 'var(--kumkum)' }}>
                <span className="inline-block w-1.5 h-1.5 rotate-45" style={{ backgroundColor: 'var(--pasupu)' }} aria-hidden="true" />
                {lang === 'te' ? 'గృహస్థ సేవలు' : lang === 'hi' ? 'सरल सेवाएँ' : 'Simple Menu'}
              </div>
              {SIMPLE_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center gap-2.5 min-h-[40px] px-3 py-2 rounded-r-lg text-[13px] transition cursor-pointer ${
                      active
                        ? 'nav-item-active font-bold'
                        : 'hover:bg-amber-700/6 text-muted-theme hover:text-[var(--text-main)] font-medium'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t(lang, item.id)}</span>
                  </button>
                );
              })}
            </>
          ) : (
            <PanditSidebarNav
              lang={lang}
              activeTab={activeTab}
              onSelect={(id) => setActiveTab(id)}
              pinned={panditNav.pinned}
              recent={panditNav.recent}
              collapsed={panditNav.collapsed}
              onTogglePin={panditNav.togglePin}
              onToggleGroup={panditNav.toggleGroup}
            />
          )}

          <div className="mt-auto pt-5 px-3 border-t border-theme/70 space-y-2">
            {!isNativeApp && (
              <a
                href={APK_DOWNLOAD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-theme surface-muted text-[11.5px] font-semibold hover:border-[var(--border-strong)] transition whitespace-nowrap"
                aria-label="Download Android APK version 4.2"
              >
                <Smartphone className="w-3.5 h-3.5" style={{ color: 'var(--kumkum)' }} aria-hidden="true" />
                Android APK (v4.2)
              </a>
            )}
            <div className="space-y-0.5">
              <div className="font-display font-bold text-sm" style={{ color: 'var(--saffron)' }}>
                JyotishSutra <span className="text-[11px] font-sans font-semibold text-muted-theme">v4.2</span>
              </div>
              <div className="text-[10.5px] text-muted-theme">VSOP87 / ELP Sidereal</div>
              <div className="text-[10.5px] text-muted-theme">100% Offline · Clean-Room</div>
            </div>
          </div>
        </aside>

        {/* Scrollable Content */}
        <main className="flex-1 min-w-0 px-3 pt-3 sm:px-4 sm:pt-4 pb-28 lg:pb-6 space-y-3">
          {/* Mobile Simple ↔ Pandit Mode Segmented Pill (zero header overlap at 360px) */}
          <div className="no-print sm:hidden flex items-center justify-center">
            <div
              className="inline-flex w-full max-w-[320px] items-center rounded-full p-1 border border-theme surface-card shadow-xs"
              role="group"
              aria-label="Switch between Simple and Pandit mode"
            >
              <button
                type="button"
                onClick={() => switchAppMode('simple')}
                aria-pressed={appMode === 'simple'}
                className={`flex-1 min-h-[34px] rounded-full text-xs font-bold transition cursor-pointer ${
                  appMode === 'simple' ? 'bg-maroon text-amber-50' : 'text-muted-theme'
                }`}
              >
                {t(lang, 'simpleMode')}
              </button>
              <button
                type="button"
                onClick={() => switchAppMode('pandit')}
                aria-pressed={appMode === 'pandit'}
                className={`flex-1 min-h-[34px] rounded-full text-xs font-bold transition cursor-pointer ${
                  appMode === 'pandit' ? 'bg-maroon text-amber-50' : 'text-muted-theme'
                }`}
              >
                {t(lang, 'panditMode')}
              </button>
            </div>
          </div>

          {/* Dismissible Storage Error Alert (ready for JS-10 onStorageError hookup) */}
          {storageError && (
            <div
              role="alert"
              className="no-print rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 flex items-start justify-between gap-2 text-xs text-red-900 dark:text-red-200"
            >
              <div className="flex items-start gap-2 min-w-0">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" aria-hidden="true" />
                <span className="break-words">{storageError}</span>
              </div>
              <button
                type="button"
                onClick={() => setStorageError(null)}
                aria-label="Dismiss storage warning"
                className="p-0.5 rounded-md hover:bg-red-500/15 shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Compact Category Launcher Drawer on Tablet/Mobile for all 15 Pandit modules */}
          {appMode === 'pandit' && (
            <PanditMobileLauncher
              lang={lang}
              activeTab={activeTab}
              onSelect={(id) => setActiveTab(id)}
              pinned={panditNav.pinned}
              recent={panditNav.recent}
              onTogglePin={panditNav.togglePin}
            />
          )}

          {/* Birth-Time Rectification Bar */}
          {appMode === 'pandit' && (showRectify || rectifyDraft) && (
            <RectifyBar
              currentDate={effectiveBirth.date}
              currentTime={effectiveBirth.time}
              isDirty={Boolean(rectifyDraft)}
              onStep={handleRectifyStep}
              onReset={() => setRectifyDraft(null)}
              onSave={handleRectifySave}
            />
          )}

          {/* Interactive Telugu Agraharam + Live Astronomical Sky Banner */}
          {activeTab === 'myLife' && (
            <AgraharamSkyBanner
              chart={chart}
              todayPanchang={todaySkyPanchang}
              lastUpdated={todaySkyPanchang.lastUpdated}
              skyMood={skyMood}
              onChangeSkyMood={(m) => updatePref({ skyMood: m })}
              onNavigate={(target) => setActiveTab(target)}
            />
          )}
          {activeTab === 'workbench' && (
            <AgraharamSkyBanner
              chart={chart}
              todayPanchang={todaySkyPanchang}
              lastUpdated={todaySkyPanchang.lastUpdated}
              skyMood={skyMood}
              onChangeSkyMood={(m) => updatePref({ skyMood: m })}
              onNavigate={(target) => {
                if (target === 'myLife') switchAppMode('simple');
                else if (target === 'muhurtham') {
                  setMuhurthamJump({ subTab: 'muhurtham', event: 'wedding', groomId: savedActiveBirth.id, brideId: charts.find((c) => c.id !== savedActiveBirth.id)?.id || savedActiveBirth.id });
                  setActiveTab('dailyPanchang');
                } else setActiveTab(target);
              }}
              compact
            />
          )}

          {/* Active Page View with gentle motion settle */}
          <div key={activeTab} className="patrika-enter">
            <Suspense
              fallback={
                <div className="surface-card rounded-2xl p-8 text-center text-xs text-muted-theme">
                  Loading module…
                </div>
              }
            >
            {activeTab === 'myLife' && (
              <SimpleHomePage
                chart={chart}
                onNavigate={(tb) => setActiveTab(tb)}
                onSwitchToPandit={() => switchAppMode('pandit')}
              />
            )}
            {activeTab === 'muhurtham' && (
              <div className="space-y-3">
                <div className="surface-card jari-top rounded-2xl px-4 py-3">
                  <h1 className="font-display text-xl font-bold" style={{ color: 'var(--kumkum)' }}>
                    {simpleUi.muhurthamHeader}
                  </h1>
                  <p className="text-xs text-muted-theme">{simpleUi.muhurthamSub}</p>
                </div>
                <PanchangPage
                  activeChart={chart}
                  charts={charts}
                  preferences={prefs}
                  onUpdatePref={updatePref}
                  onOpenGuide={() => setActiveTab('guide')}
                  simpleMode
                  forcedSubTab="muhurtham"
                  initialMuhurthamEvent={muhurthamJump?.event}
                  initialPrimaryId={muhurthamJump?.groomId}
                  initialSecondaryId={muhurthamJump?.brideId}
                />
              </div>
            )}
            {activeTab === 'workbench' && (
              <WorkbenchPage
                chart={chart}
                onNavigate={(tb) => setActiveTab(tb as TabId)}
                onToggleTransit={() => updatePref({ showTransitsInWorkbench: !prefs.showTransitsInWorkbench })}
              />
            )}
            {activeTab === 'insights' && <InsightsPage chart={chart} onOpenGuide={() => setActiveTab('guide')} />}
            {activeTab === 'dailyPanchang' && (
              <PanchangPage
                activeChart={chart}
                charts={charts}
                preferences={prefs}
                onUpdatePref={updatePref}
                onOpenGuide={() => setActiveTab('guide')}
                simpleMode={appMode === 'simple'}
                initialSubTab={appMode === 'simple' ? 'daily' : muhurthamJump?.subTab}
                initialMuhurthamEvent={muhurthamJump?.event}
                initialPrimaryId={muhurthamJump?.groomId}
                initialSecondaryId={muhurthamJump?.brideId}
              />
            )}
            {activeTab === 'chakras' && <ChakrasPage chart={chart} onOpenGuide={() => setActiveTab('guide')} />}
            {activeTab === 'varshaphal' && <VarshaphalPage chart={chart} onOpenGuide={() => setActiveTab('guide')} />}
            {activeTab === 'shraddha' && <ShraddhaPage activeChart={chart} preferences={prefs} />}
            {activeTab === 'vargas' && <VargasPage chart={chart} onUpdatePref={updatePref} onOpenGuide={() => setActiveTab('guide')} />}
            {activeTab === 'dashas' && <DashasPage chart={chart} onOpenGuide={() => setActiveTab('guide')} />}
            {activeTab === 'strengths' && <StrengthsPage chart={chart} onOpenGuide={() => setActiveTab('guide')} />}
            {activeTab === 'yogas' && (
              <YogasPage
                chart={chart}
                calculatedForId={yogaState.key}
                yogas={yogaState.matches}
                onCalculate={(matches) =>
                  setYogaState({
                    key: `${chart.birth.id}_${chart.birth.date}_${chart.birth.time}_${chart.preferences.ayanamsha}`,
                    matches,
                  })
                }
                onOpenGuide={() => setActiveTab('guide')}
              />
            )}
            {activeTab === 'jaimini' && <JaiminiPage chart={chart} onUpdatePref={updatePref} onOpenGuide={() => setActiveTab('guide')} />}
            {activeTab === 'gochar' && <GocharPage chart={chart} onOpenGuide={() => setActiveTab('guide')} />}
            {activeTab === 'compatibility' && (
              <CompatibilityPage
                charts={charts}
                preferences={prefs}
                activeId={savedActiveBirth.id}
                onOpenGuide={() => setActiveTab('guide')}
                simpleMode={appMode === 'simple'}
                onFixWeddingMuhurtham={(groomId, brideId) => {
                  setMuhurthamJump({ subTab: 'muhurtham', event: 'wedding', groomId, brideId });
                  setActiveTab(appMode === 'simple' ? 'muhurtham' : 'dailyPanchang');
                }}
              />
            )}
            {activeTab === 'tools' && (
              <ToolsPage
                chart={chart}
                charts={charts}
                yogas={yogaState.matches}
                onUpdateEvents={handleUpdateEvents}
                onImportCharts={handleImportCharts}
                onOpenGuide={() => setActiveTab('guide')}
              />
            )}
            {activeTab === 'guide' && (
              <GuidePage language={lang} onNavigate={(tb) => setActiveTab(tb as TabId)} />
            )}
            </Suspense>
          </div>
        </main>
      </div>

      {/* Floating Glassmorphic Mobile Bottom Dock (MayaBazaar-inspired) */}
      <nav
        className="no-print lg:hidden fixed bottom-2.5 left-2.5 right-2.5 z-30 glass-dock rounded-2xl px-1 pb-safe"
        aria-label="Quick navigation"
      >
        <div className="grid grid-cols-5">
          {(appMode === 'simple' ? SIMPLE_NAV_ITEMS : PANDIT_DOCK_ITEMS).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative min-h-[52px] py-1.5 flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer transition ${
                  active ? '' : 'text-muted-theme'
                }`}
                style={active ? { color: 'var(--kumkum)' } : undefined}
              >
                {active && (
                  <span
                    className="absolute top-1 left-1/2 -translate-x-1/2 w-7 h-[2.5px] rounded-full"
                    style={{ backgroundColor: 'var(--gold)' }}
                    aria-hidden="true"
                  />
                )}
                <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                <span className="truncate max-w-[64px]">{t(lang, item.id)}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Saved Charts Drawer Modal */}
      {showChartList && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="surface-card w-full max-w-md rounded-2xl shadow-2xl max-h-[85vh] flex flex-col">
            <div className="px-4 py-3 border-b border-theme flex items-center justify-between">
              <h2 className="font-bold text-sm" style={{ color: 'var(--saffron)' }}>{t(lang, 'charts')} ({charts.length})</h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowChartList(false);
                    handleNowPrashna();
                  }}
                  className="px-2 py-1 rounded-lg border border-theme surface-muted text-[11px] font-semibold cursor-pointer"
                >
                  Now
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowChartList(false);
                    setModalMode({ open: true, editing: null });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-maroon text-amber-50 text-[11px] font-semibold cursor-pointer"
                >
                  + New
                </button>
                <button type="button" onClick={() => setShowChartList(false)} className="p-1 cursor-pointer"><X className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="overflow-y-auto divide-y divide-[var(--border-main)] flex-1">
              {charts.map((c) => (
                <div
                  key={c.id}
                  className={`px-4 py-3 flex items-center justify-between gap-2 ${
                    c.id === savedActiveBirth.id ? 'bg-amber-500/12' : 'hover:bg-amber-500/5'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(c.id);
                      setRectifyDraft(null);
                      setShowChartList(false);
                    }}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <div className="font-bold text-sm truncate">{c.name}</div>
                    <div className="text-[11px] text-muted-theme truncate">
                      {c.date} · {c.time} · {c.placeName}
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setShowChartList(false);
                        setModalMode({ open: true, editing: c });
                      }}
                      className="p-1.5 rounded-lg hover:bg-amber-500/15 cursor-pointer"
                      title="Edit chart"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    {charts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteChart(c.id)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-500/15 cursor-pointer"
                        title="Delete chart"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Preferences Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="surface-card w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-theme flex items-center justify-between">
              <h2 className="font-bold text-sm" style={{ color: 'var(--saffron)' }}>{t(lang, 'settings')}</h2>
              <button type="button" onClick={() => setShowSettings(false)} className="p-1 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-muted-theme mb-1">
                  {lang === 'te' ? 'విభాగం (గృహస్థ / జ్యోతిష)' : lang === 'hi' ? 'ऐप मोड (सरल / पंडित)' : 'App Experience Mode'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ['simple', t(lang, 'simpleMode')],
                    ['pandit', t(lang, 'panditMode')],
                  ] as const).map(([m, lbl]) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => switchAppMode(m)}
                      className={`py-2 rounded-xl border font-bold cursor-pointer ${
                        appMode === m ? 'bg-maroon text-amber-50 border-maroon' : 'surface-muted border-theme'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-muted-theme mb-1">
                  {lang === 'te' ? 'ఆకాశ దృశ్యం (Sky Mood)' : lang === 'hi' ? 'आकाश मूड (Sky Mood)' : 'Sky Scene Mood'}
                </label>
                <div className="grid grid-cols-5 gap-1">
                  {(['auto', 'dawn', 'noon', 'dusk', 'night'] as SkyMood[]).map((sm) => (
                    <button
                      key={sm}
                      type="button"
                      onClick={() => updatePref({ skyMood: sm })}
                      className={`py-1.5 px-1 rounded-lg border text-[10.5px] font-bold cursor-pointer truncate ${
                        skyMood === sm ? 'bg-maroon text-amber-50 border-maroon' : 'surface-muted border-theme'
                      }`}
                    >
                      {pickText(lang, SKY_MOOD_LABELS[sm])}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-muted-theme mb-1">{t(lang, 'labelLanguage')}</label>
                <div className="grid grid-cols-3 gap-2">
                  {([['en', 'English'], ['hi', 'हिन्दी / संस्कृत'], ['te', 'తెలుగు']] as const).map(([code, lbl]) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => updatePref({ language: code })}
                      className={`py-2 rounded-xl border font-bold cursor-pointer ${
                        prefs.language === code ? 'bg-maroon text-amber-50 border-maroon' : 'surface-muted border-theme'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-muted-theme mb-1">{t(lang, 'chartStyle')}</label>
                  <select
                    value={prefs.chartStyle}
                    onChange={(e) => updatePref({ chartStyle: e.target.value as any })}
                    className="w-full px-2.5 py-2 rounded-xl border border-theme surface-card"
                  >
                    <option value="south">{t(lang, 'southIndian')}</option>
                    <option value="north">{t(lang, 'northIndian')}</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-muted-theme mb-1">{t(lang, 'ayanamsha')}</label>
                  <select
                    value={prefs.ayanamsha}
                    onChange={(e) => updatePref({ ayanamsha: e.target.value as AyanamshaType })}
                    className="w-full px-2.5 py-2 rounded-xl border border-theme surface-card"
                  >
                    <option value="lahiri">Lahiri (Chitrapaksha)</option>
                    <option value="raman">B.V. Raman</option>
                    <option value="kp">KP (Krishnamurti)</option>
                    <option value="true_citra">True Chitrapaksha</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-muted-theme mb-1">{t(lang, 'lunarNodes')}</label>
                  <select
                    value={prefs.nodeType}
                    onChange={(e) => updatePref({ nodeType: e.target.value as NodeType })}
                    className="w-full px-2.5 py-2 rounded-xl border border-theme surface-card"
                  >
                    <option value="mean">Mean Node</option>
                    <option value="true">True Node</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-muted-theme mb-1">{t(lang, 'houseSystem')}</label>
                  <select
                    value={prefs.houseSystem}
                    onChange={(e) => updatePref({ houseSystem: e.target.value as HouseSystem })}
                    className="w-full px-2.5 py-2 rounded-xl border border-theme surface-card"
                  >
                    <option value="whole">Whole Sign</option>
                    <option value="sripati">Sripati (Bhava Chalit)</option>
                    <option value="equal">Equal House</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-muted-theme mb-1">{t(lang, 'masaSystemLabel')}</label>
                <div className="grid grid-cols-2 gap-2">
                  {([['amanta', 'Amanta (Telugu / South)'], ['purnimanta', 'Purnimanta (North)']] as const).map(([ms, lbl]) => (
                    <button
                      key={ms}
                      type="button"
                      onClick={() => updatePref({ masaSystem: ms })}
                      className={`py-2 rounded-xl border font-bold cursor-pointer ${
                        prefs.masaSystem === ms ? 'bg-maroon text-amber-50 border-maroon' : 'surface-muted border-theme'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prefs.showDegreesInChart}
                    onChange={(e) => updatePref({ showDegreesInChart: e.target.checked })}
                    className="accent-amber-700"
                  />
                  {t(lang, 'showDegrees')}
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prefs.showRetroInChart}
                    onChange={(e) => updatePref({ showRetroInChart: e.target.checked })}
                    className="accent-amber-700"
                  />
                  {t(lang, 'showRetro')}
                </label>
              </div>

              {!isNativeApp && (
                <div className="pt-3 border-t border-theme">
                  <a
                    href={APK_DOWNLOAD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[40px] px-3 py-2 rounded-xl bg-maroon text-amber-50 text-xs font-semibold"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    {lang === 'te' ? 'Android APK డౌన్‌లోడ్ (v4.2)' : lang === 'hi' ? 'Android APK डाउनलोड (v4.2)' : 'Download Android APK (v4.2)'}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* New / Edit Chart Modal */}
      {modalMode.open && (
        <ChartModal
          initial={modalMode.editing}
          language={lang}
          onSave={handleSaveChart}
          onClose={() => setModalMode({ open: false, editing: null })}
        />
      )}
    </div>
  );
}
