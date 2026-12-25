import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BookOpen,
  CalendarRange,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Flower2,
  Grid3X3,
  HeartHandshake,
  LayoutDashboard,
  LayoutGrid,
  Orbit,
  Radar,
  Search,
  Shield,
  Sparkles,
  Star,
  Sun,
  Timer,
  Wrench,
  X,
} from 'lucide-react';
import { LanguageCode } from '../engine/types';
import { UI_TEXT, t } from '../i18n/labels';

export type PanditTabId =
  | 'workbench'
  | 'vargas'
  | 'insights'
  | 'strengths'
  | 'yogas'
  | 'dashas'
  | 'gochar'
  | 'varshaphal'
  | 'jaimini'
  | 'chakras'
  | 'shraddha'
  | 'dailyPanchang'
  | 'compatibility'
  | 'tools'
  | 'guide';

export type PanditCategoryId = 'charts' | 'analysis' | 'time' | 'tradition' | 'tools';

export interface PanditCategoryDef {
  id: PanditCategoryId;
  labels: Record<LanguageCode, string>;
  items: readonly PanditTabId[];
}

export const PANDIT_CATEGORIES: readonly PanditCategoryDef[] = [
  {
    id: 'charts',
    labels: {
      en: 'Horoscope & Charts',
      hi: 'कुंडली व वर्ग',
      te: 'జాతకం & చక్రాలు',
    },
    items: ['workbench', 'vargas'],
  },
  {
    id: 'analysis',
    labels: {
      en: 'Predictions & Analysis',
      hi: 'फलित व विश्लेषण',
      te: 'ఫలిత విశ్లేషణ',
    },
    items: ['insights', 'strengths', 'yogas'],
  },
  {
    id: 'time',
    labels: {
      en: 'Time & Transits',
      hi: 'दशा व गोचर',
      te: 'దశలు & గోచారం',
    },
    items: ['dashas', 'gochar', 'varshaphal'],
  },
  {
    id: 'tradition',
    labels: {
      en: 'Traditional Systems',
      hi: 'पारंपरिक पद्धतियाँ',
      te: 'సంప్రదాయ పద్ధతులు',
    },
    items: ['jaimini', 'chakras', 'shraddha', 'dailyPanchang'],
  },
  {
    id: 'tools',
    labels: {
      en: 'Tools & Research',
      hi: 'उपकरण व शोध',
      te: 'ఉపకరణాలు & అధ్యయనం',
    },
    items: ['compatibility', 'tools', 'guide'],
  },
];

export const PANDIT_TAB_ICONS: Record<PanditTabId, React.ComponentType<{ className?: string }>> = {
  workbench: LayoutDashboard,
  vargas: Grid3X3,
  insights: Shield,
  strengths: Activity,
  yogas: Sparkles,
  dashas: Timer,
  gochar: Radar,
  varshaphal: CalendarRange,
  jaimini: Compass,
  chakras: Orbit,
  shraddha: Flower2,
  dailyPanchang: Sun,
  compatibility: HeartHandshake,
  tools: Wrench,
  guide: BookOpen,
};

const ALL_PANDIT_TAB_IDS: readonly PanditTabId[] = PANDIT_CATEGORIES.flatMap((c) => [...c.items]);
const PANDIT_TAB_ID_SET = new Set<string>(ALL_PANDIT_TAB_IDS);
const CATEGORY_ID_SET = new Set<string>(PANDIT_CATEGORIES.map((c) => c.id));

const MODULE_KEYWORDS: Record<PanditTabId, string> = {
  workbench: 'd1 rashi lagna navamsha d9 d7 janma patrika peetham chart home',
  vargas: 'divisional charts shodashavarga d2 d3 d4 d10 d12 d60 vargottama',
  insights: 'life areas career marriage health wealth predictions summary report',
  strengths: 'shadbala bhava bala ashtakavarga sav bav vimshopaka rupas',
  yogas: 'raja dhana nabhasa parivartana dosha combinations pancha mahapurusha',
  dashas: 'vimshottari yogini ashtottari chara kalachakra mahadasha antardasha',
  gochar: 'transit sade sati shani guru bala vedha current planets',
  varshaphal: 'tajika solar return muntha annual chart mudda dasha',
  jaimini: 'chara karaka atmakaraka arudha pada argala karakamsha al ul',
  chakras: 'sudarshana sarvatobhadra kota kalachakra wheel chakra',
  shraddha: 'tithi pitru death anniversary paksha masikam annual',
  dailyPanchang: 'panchangam tithi vara nakshatra yoga karana muhurtham rahu kaal festival',
  compatibility: 'match milan ponthana ashtakoota dashakoota guna kuja mangal marriage',
  tools: 'pdf export backup json ram shalaka life events longitude converter',
  guide: 'help glossary learn meanings reference documentation',
};

const STORAGE_KEYS = {
  pins: 'jyotishsutra_pandit_pins_v1',
  recent: 'jyotishsutra_pandit_recent_v1',
  collapsed: 'jyotishsutra_pandit_collapsed_v1',
};

const MAX_RECENT = 3;

const NAV_COPY: Record<
  LanguageCode,
  {
    panditIndex: string;
    searchPlaceholder: string;
    clearSearch: string;
    pinned: string;
    recent: string;
    allModules: string;
    closeDrawer: string;
    noMatches: string;
    pinLabel: string;
    unpinLabel: string;
  }
> = {
  en: {
    panditIndex: 'Pandit Index',
    searchPlaceholder: 'Search 15 modules…',
    clearSearch: 'Clear search',
    pinned: 'Pinned',
    recent: 'Recent',
    allModules: 'All Modules',
    closeDrawer: 'Close module menu',
    noMatches: 'No matching modules found.',
    pinLabel: 'Pin to favourites',
    unpinLabel: 'Remove from favourites',
  },
  hi: {
    panditIndex: 'पंडित सूची',
    searchPlaceholder: '15 विभाग खोजें…',
    clearSearch: 'खोज हटाएँ',
    pinned: 'पिन किए गए',
    recent: 'हाल ही में',
    allModules: 'सभी विभाग',
    closeDrawer: 'विभाग सूची बंद करें',
    noMatches: 'कोई मेल खाने वाला विभाग नहीं मिला।',
    pinLabel: 'पसंदीदा में पिन करें',
    unpinLabel: 'पसंदीदा से हटाएँ',
  },
  te: {
    panditIndex: 'జ్యోతిష సూచిక',
    searchPlaceholder: '15 విభాగాలు వెతకండి…',
    clearSearch: 'వెతుకుట తొలగించండి',
    pinned: 'ప్రియాతిప్రియమైనవి',
    recent: 'ఇటీవలివి',
    allModules: 'అన్ని విభాగాలు',
    closeDrawer: 'విభాగాల జాబితా మూసివేయండి',
    noMatches: 'సరిపోయే విభాగాలు లేవు.',
    pinLabel: 'ప్రియాతిప్రియమైన వాటిలో ఉంచండి',
    unpinLabel: 'తొలగించండి',
  },
};

function readStoredTabArray(key: string, maxLen?: number): PanditTabId[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<PanditTabId>();
    const out: PanditTabId[] = [];
    for (const item of parsed) {
      if (typeof item === 'string' && PANDIT_TAB_ID_SET.has(item)) {
        const id = item as PanditTabId;
        if (!seen.has(id)) {
          seen.add(id);
          out.push(id);
          if (maxLen && out.length >= maxLen) break;
        }
      }
    }
    return out;
  } catch {
    return [];
  }
}

function writeStoredValue(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Guarded safely: nav convenience state must never break navigation
  }
}

function readCollapsedGroups(): PanditCategoryId[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.collapsed);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is PanditCategoryId => typeof id === 'string' && CATEGORY_ID_SET.has(id));
  } catch {
    return [];
  }
}

function findCategoryForTab(tabId: string): PanditCategoryDef | undefined {
  return PANDIT_CATEGORIES.find((cat) => (cat.items as readonly string[]).includes(tabId));
}

function matchesQuery(id: PanditTabId, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const hay = [
    id,
    UI_TEXT.en[id] ?? '',
    UI_TEXT.hi[id] ?? '',
    UI_TEXT.te[id] ?? '',
    MODULE_KEYWORDS[id] ?? '',
  ]
    .join(' ')
    .toLowerCase();
  return hay.includes(q);
}

export function usePanditNavState(activeTab: string, isPanditMode: boolean) {
  const [pinned, setPinned] = useState<PanditTabId[]>(() => readStoredTabArray(STORAGE_KEYS.pins));
  const [recent, setRecent] = useState<PanditTabId[]>(() => readStoredTabArray(STORAGE_KEYS.recent, MAX_RECENT));
  const [collapsed, setCollapsed] = useState<PanditCategoryId[]>(() => readCollapsedGroups());

  // Automatically record visited Pandit modules (last 3, deduplicated, most recent first)
  useEffect(() => {
    if (!isPanditMode || !PANDIT_TAB_ID_SET.has(activeTab)) return;
    const id = activeTab as PanditTabId;
    setRecent((prev) => {
      if (prev[0] === id) return prev;
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, MAX_RECENT);
      writeStoredValue(STORAGE_KEYS.recent, next);
      return next;
    });
  }, [activeTab, isPanditMode]);

  // Keep the active module's category expanded when navigated to directly
  useEffect(() => {
    if (!isPanditMode) return;
    const cat = findCategoryForTab(activeTab);
    if (!cat) return;
    setCollapsed((prev) => {
      if (!prev.includes(cat.id)) return prev;
      const next = prev.filter((id) => id !== cat.id);
      writeStoredValue(STORAGE_KEYS.collapsed, next);
      return next;
    });
  }, [activeTab, isPanditMode]);

  const togglePin = useCallback((id: PanditTabId) => {
    setPinned((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      writeStoredValue(STORAGE_KEYS.pins, next);
      return next;
    });
  }, []);

  const toggleGroup = useCallback((catId: PanditCategoryId) => {
    setCollapsed((prev) => {
      const next = prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId];
      writeStoredValue(STORAGE_KEYS.collapsed, next);
      return next;
    });
  }, []);

  return { pinned, recent, collapsed, togglePin, toggleGroup };
}

interface PanditNavSharedProps {
  lang: LanguageCode;
  activeTab: string;
  onSelect: (tab: PanditTabId) => void;
  pinned: PanditTabId[];
  recent: PanditTabId[];
  collapsed: PanditCategoryId[];
  onTogglePin: (tab: PanditTabId) => void;
  onToggleGroup: (catId: PanditCategoryId) => void;
}

interface NavRowProps {
  id: PanditTabId;
  lang: LanguageCode;
  active: boolean;
  isPinned: boolean;
  onSelect: (id: PanditTabId) => void;
  onTogglePin: (id: PanditTabId) => void;
  compact?: boolean;
}

const NavModuleRow: React.FC<NavRowProps> = ({
  id,
  lang,
  active,
  isPinned,
  onSelect,
  onTogglePin,
  compact = false,
}) => {
  const Icon = PANDIT_TAB_ICONS[id];
  const copy = NAV_COPY[lang];
  return (
    <div
      className={`group flex items-center gap-1 rounded-r-lg transition ${
        active ? 'nav-item-active' : 'hover:bg-amber-700/6'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(id)}
        aria-current={active ? 'page' : undefined}
        className={`flex-1 min-w-0 flex items-center gap-2 ${
          compact ? 'min-h-[34px] px-2.5 py-1.5 text-[12.5px]' : 'min-h-[36px] px-2.5 py-1.5 text-[12.5px]'
        } text-left transition cursor-pointer ${
          active ? 'font-bold' : 'text-muted-theme hover:text-[var(--text-main)] font-medium'
        }`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">{t(lang, id)}</span>
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onTogglePin(id);
        }}
        aria-pressed={isPinned}
        aria-label={`${isPinned ? copy.unpinLabel : copy.pinLabel}: ${t(lang, id)}`}
        title={isPinned ? copy.unpinLabel : copy.pinLabel}
        className={`shrink-0 p-1.5 mr-0.5 rounded-md transition cursor-pointer focus-visible:opacity-100 ${
          isPinned
            ? 'text-amber-600 dark:text-amber-400 opacity-100'
            : 'text-muted-theme opacity-0 group-hover:opacity-80 hover:!opacity-100 focus:opacity-100'
        }`}
      >
        <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-current' : ''}`} aria-hidden="true" />
      </button>
    </div>
  );
};

export const PanditSidebarNav: React.FC<PanditNavSharedProps> = ({
  lang,
  activeTab,
  onSelect,
  pinned,
  recent,
  collapsed,
  onTogglePin,
  onToggleGroup,
}) => {
  const [query, setQuery] = useState('');
  const copy = NAV_COPY[lang];
  const isSearching = query.trim().length > 0;

  const filteredCategories = useMemo(() => {
    if (!isSearching) return PANDIT_CATEGORIES;
    return PANDIT_CATEGORIES.map((cat) => ({
      ...cat,
      items: cat.items.filter((id) => matchesQuery(id, query)),
    })).filter((cat) => cat.items.length > 0);
  }, [isSearching, query]);

  const pinSet = useMemo(() => new Set<PanditTabId>(pinned), [pinned]);

  return (
    <div className="flex flex-col gap-2">
      {/* Section Header */}
      <div
        className="px-2 pb-0.5 text-[10px] uppercase tracking-[0.16em] font-bold flex items-center gap-1.5"
        style={{ color: 'var(--kumkum)' }}
      >
        <span className="inline-block w-1.5 h-1.5 rotate-45" style={{ backgroundColor: 'var(--pasupu)' }} aria-hidden="true" />
        {copy.panditIndex}
      </div>

      {/* Search Filter Input */}
      <div className="relative px-1">
        <Search
          className="w-3.5 h-3.5 text-muted-theme absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && query) {
              e.stopPropagation();
              setQuery('');
            }
          }}
          placeholder={copy.searchPlaceholder}
          aria-label={copy.searchPlaceholder}
          className="w-full h-8 pl-7 pr-7 rounded-lg border border-theme surface-card text-[11.5px] placeholder:text-muted-theme focus:outline-none focus:border-[var(--gold)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={copy.clearSearch}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-muted-theme hover:text-[var(--text-main)] cursor-pointer"
          >
            <X className="w-3 h-3" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Pinned Favourites (hidden while searching) */}
      {!isSearching && pinned.length > 0 && (
        <div className="pt-0.5 pb-1 border-b border-theme/60">
          <div className="px-2 pb-1 text-[9.5px] uppercase tracking-[0.14em] font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
            <Star className="w-3 h-3 fill-current" aria-hidden="true" />
            <span>{copy.pinned}</span>
          </div>
          <div className="space-y-0.5">
            {pinned.map((id) => (
              <NavModuleRow
                key={`pin-${id}`}
                id={id}
                lang={lang}
                active={activeTab === id}
                isPinned
                onSelect={onSelect}
                onTogglePin={onTogglePin}
                compact
              />
            ))}
          </div>
        </div>
      )}

      {/* Recent Modules (last 3 visited, hidden while searching) */}
      {!isSearching && recent.length > 0 && (
        <div className="pb-1 border-b border-theme/60">
          <div className="px-2 pb-1 text-[9.5px] uppercase tracking-[0.14em] font-bold text-muted-theme flex items-center gap-1">
            <Clock className="w-3 h-3" aria-hidden="true" />
            <span>{copy.recent}</span>
          </div>
          <div className="space-y-0.5">
            {recent.map((id) => (
              <NavModuleRow
                key={`rec-${id}`}
                id={id}
                lang={lang}
                active={activeTab === id}
                isPinned={pinSet.has(id)}
                onSelect={onSelect}
                onTogglePin={onTogglePin}
                compact
              />
            ))}
          </div>
        </div>
      )}

      {/* 5 Grouped Collapsible Categories */}
      <div className="space-y-1.5">
        {filteredCategories.length === 0 ? (
          <div className="px-3 py-4 text-center text-[11.5px] text-muted-theme">{copy.noMatches}</div>
        ) : (
          filteredCategories.map((cat) => {
            const isExpanded = isSearching || !collapsed.includes(cat.id);
            const hasActiveChild = (cat.items as readonly string[]).includes(activeTab);
            const panelId = `pandit-nav-group-${cat.id}`;
            return (
              <div key={cat.id}>
                <button
                  type="button"
                  onClick={() => onToggleGroup(cat.id)}
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  className="w-full flex items-center justify-between gap-1.5 px-2 py-1 rounded-lg text-[10.5px] font-bold uppercase tracking-[0.08em] text-muted-theme hover:text-[var(--text-main)] hover:bg-amber-700/5 transition cursor-pointer"
                >
                  <span className="flex items-center gap-1 min-w-0">
                    {isExpanded ? (
                      <ChevronDown className="w-3 h-3 shrink-0 opacity-75" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="w-3 h-3 shrink-0 opacity-75" aria-hidden="true" />
                    )}
                    <span className="truncate text-left">{cat.labels[lang]}</span>
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    {!isExpanded && hasActiveChild && (
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: 'var(--kumkum)' }}
                        aria-hidden="true"
                      />
                    )}
                    <span className="text-[9.5px] opacity-65 tabular-nums">{cat.items.length}</span>
                  </span>
                </button>
                {isExpanded && (
                  <div id={panelId} className="mt-0.5 space-y-0.5 pl-1">
                    {cat.items.map((id) => (
                      <NavModuleRow
                        key={id}
                        id={id}
                        lang={lang}
                        active={activeTab === id}
                        isPinned={pinSet.has(id)}
                        onSelect={onSelect}
                        onTogglePin={onTogglePin}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export const PanditMobileLauncher: React.FC<Omit<PanditNavSharedProps, 'collapsed' | 'onToggleGroup'>> = ({
  lang,
  activeTab,
  onSelect,
  pinned,
  recent,
  onTogglePin,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const copy = NAV_COPY[lang];

  const activeCategory = useMemo(() => findCategoryForTab(activeTab), [activeTab]);
  const ActiveIcon = PANDIT_TAB_ID_SET.has(activeTab)
    ? PANDIT_TAB_ICONS[activeTab as PanditTabId]
    : LayoutGrid;

  const pinSet = useMemo(() => new Set<PanditTabId>(pinned), [pinned]);
  const isSearching = query.trim().length > 0;

  const filteredCategories = useMemo(() => {
    if (!isSearching) return PANDIT_CATEGORIES;
    return PANDIT_CATEGORIES.map((cat) => ({
      ...cat,
      items: cat.items.filter((id) => matchesQuery(id, query)),
    })).filter((cat) => cat.items.length > 0);
  }, [isSearching, query]);

  const closeDrawer = useCallback((restoreFocus = true) => {
    setOpen(false);
    setQuery('');
    if (restoreFocus) {
      requestAnimationFrame(() => launcherRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = requestAnimationFrame(() => searchRef.current?.focus());
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, closeDrawer]);

  const handlePick = (id: PanditTabId) => {
    onSelect(id);
    closeDrawer(false);
  };

  return (
    <div className="no-print lg:hidden">
      {/* Compact single-row launcher replacing the crowded 15-tab horizontal scroll row */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border border-theme surface-card shadow-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 surface-muted border border-theme"
            style={{ color: 'var(--kumkum)' }}
          >
            <ActiveIcon className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="text-[9.5px] uppercase tracking-[0.12em] font-bold text-muted-theme truncate">
              {activeCategory ? activeCategory.labels[lang] : copy.panditIndex}
            </div>
            <div className="text-xs font-bold truncate" style={{ color: 'var(--text-main)' }}>
              {t(lang, activeTab)}
            </div>
          </div>
        </div>

        <button
          ref={launcherRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-haspopup="dialog"
          className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-lg bg-maroon text-amber-50 text-xs font-semibold shrink-0 cursor-pointer transition hover:brightness-110"
        >
          <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{copy.allModules}</span>
          <span className="text-[10px] opacity-80 tabular-nums">15</span>
        </button>
      </div>

      {/* Accessible Category Drawer Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDrawer(true);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${copy.allModules} — ${copy.panditIndex}`}
            className="surface-card w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl shadow-2xl border border-theme max-h-[86vh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-theme flex items-center justify-between gap-2 shrink-0">
              <div>
                <h2 className="font-bold text-sm" style={{ color: 'var(--saffron)' }}>
                  {copy.allModules}
                </h2>
                <p className="text-[10.5px] text-muted-theme">{copy.panditIndex} · 15</p>
              </div>
              <button
                type="button"
                onClick={() => closeDrawer(true)}
                aria-label={copy.closeDrawer}
                className="p-1.5 rounded-lg surface-muted border border-theme cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Search Input */}
            <div className="px-4 pt-3 pb-2 shrink-0">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-muted-theme absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  aria-label={copy.searchPlaceholder}
                  className="w-full h-10 pl-9 pr-9 rounded-xl border border-theme surface-muted text-sm placeholder:text-muted-theme focus:outline-none focus:border-[var(--gold)]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={copy.clearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-theme cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-4">
              {!isSearching && (pinned.length > 0 || recent.length > 0) && (
                <div className="space-y-3">
                  {pinned.length > 0 && (
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.14em] font-bold text-amber-700 dark:text-amber-400 mb-1.5 flex items-center gap-1">
                        <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                        <span>{copy.pinned}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {pinned.map((id) => {
                          const Icon = PANDIT_TAB_ICONS[id];
                          const active = activeTab === id;
                          return (
                            <button
                              key={`mpin-${id}`}
                              type="button"
                              onClick={() => handlePick(id)}
                              className={`inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                                active
                                  ? 'bg-maroon text-amber-50 border-maroon'
                                  : 'surface-muted border-theme'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{t(lang, id)}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {recent.length > 0 && (
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.14em] font-bold text-muted-theme mb-1.5 flex items-center gap-1">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        <span>{copy.recent}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {recent.map((id) => {
                          const Icon = PANDIT_TAB_ICONS[id];
                          const active = activeTab === id;
                          return (
                            <button
                              key={`mrec-${id}`}
                              type="button"
                              onClick={() => handlePick(id)}
                              className={`inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                                active
                                  ? 'bg-maroon text-amber-50 border-maroon'
                                  : 'surface-card border-theme'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{t(lang, id)}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {filteredCategories.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-theme">{copy.noMatches}</div>
              ) : (
                filteredCategories.map((cat) => (
                  <section key={cat.id} aria-label={cat.labels[lang]}>
                    <h3
                      className="text-[10.5px] uppercase tracking-[0.12em] font-bold mb-2 flex items-center justify-between"
                      style={{ color: 'var(--kumkum)' }}
                    >
                      <span>{cat.labels[lang]}</span>
                      <span className="text-[10px] text-muted-theme tabular-nums">{cat.items.length}</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {cat.items.map((id) => {
                        const Icon = PANDIT_TAB_ICONS[id];
                        const active = activeTab === id;
                        const isPinned = pinSet.has(id);
                        return (
                          <div
                            key={id}
                            className={`flex items-center rounded-xl border transition ${
                              active
                                ? 'bg-maroon text-amber-50 border-maroon'
                                : 'surface-muted border-theme'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handlePick(id)}
                              aria-current={active ? 'page' : undefined}
                              className="flex-1 min-w-0 flex items-center gap-2.5 min-h-[42px] px-3 py-2 text-left text-xs font-semibold cursor-pointer"
                            >
                              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span className="truncate">{t(lang, id)}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onTogglePin(id)}
                              aria-pressed={isPinned}
                              aria-label={`${isPinned ? copy.unpinLabel : copy.pinLabel}: ${t(lang, id)}`}
                              className={`shrink-0 p-2.5 cursor-pointer transition ${
                                isPinned
                                  ? active
                                    ? 'text-amber-300'
                                    : 'text-amber-600 dark:text-amber-400'
                                  : active
                                    ? 'text-amber-100/70 hover:text-amber-50'
                                    : 'text-muted-theme hover:text-[var(--text-main)]'
                              }`}
                            >
                              <Star className={`w-4 h-4 ${isPinned ? 'fill-current' : ''}`} aria-hidden="true" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
