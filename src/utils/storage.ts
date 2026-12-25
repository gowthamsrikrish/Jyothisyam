import {
  AppPreferences,
  AyanamshaType,
  BirthData,
  ChartStyle,
  HouseSystem,
  KarakaScheme,
  LanguageCode,
  NodeType,
  SkyMood,
  ThemeMode,
} from '../engine/types';
import { DEFAULT_PREFERENCES, SAMPLE_CHARTS } from '../engine/horoscope';
import type { DepartedProfile } from '../engine/shraddha';

export const SCHEMA_VERSION_KEY = 'jyotishsutra_schema_version_v2';
export const SCHEMA_VERSION_VALUE = '2';

const KEYS = {
  charts: 'jyotishsutra_charts_v1',
  prefs: 'jyotishsutra_prefs_v1',
  activeId: 'jyotishsutra_active_id_v1',
  pitru: 'jyotishsutra_pitru_v1',
};

export interface StorageWriteResult {
  ok: boolean;
  error?: string;
}

export interface StorageLoadResult<T> {
  data: T;
  recoveredFromCorruption?: boolean;
  backupKey?: string;
}

type StorageErrorListener = (msg: string | null) => void;

const VALID_LANGUAGES: readonly LanguageCode[] = ['en', 'hi', 'te'];
const VALID_CHART_STYLES: readonly ChartStyle[] = ['north', 'south'];
const VALID_AYANAMSHAS: readonly AyanamshaType[] = ['lahiri', 'raman', 'kp', 'true_citra'];
const VALID_NODE_TYPES: readonly NodeType[] = ['mean', 'true'];
const VALID_HOUSE_SYSTEMS: readonly HouseSystem[] = ['whole', 'sripati', 'equal'];
const VALID_KARAKA_SCHEMES: readonly KarakaScheme[] = [7, 8];
const VALID_THEMES: readonly ThemeMode[] = ['light', 'dark'];
const VALID_HORA_METHODS = ['parashara', 'kashinath'] as const;
const VALID_DREKKANA_METHODS = ['parashara', 'jagannatha'] as const;
const VALID_MASA_SYSTEMS = ['amanta', 'purnimanta'] as const;
const VALID_APP_MODES = ['simple', 'pandit'] as const;
const VALID_SKY_MOODS: readonly SkyMood[] = ['auto', 'dawn', 'noon', 'dusk', 'night'];

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{1,2}:\d{2}(:\d{2})?$/;

let lastStorageError: string | null = null;
const storageErrorListeners = new Set<StorageErrorListener>();

function formatStorageError(err: unknown): string {
  if (err instanceof Error) {
    if (err.name === 'QuotaExceededError') {
      return 'Browser storage is full (quota exceeded). Delete unused charts or export a backup.';
    }
    return err.message || err.name;
  }
  return String(err);
}

function setStorageError(msg: string | null): void {
  lastStorageError = msg;
  storageErrorListeners.forEach((listener) => {
    try {
      listener(msg);
    } catch {
      // keep notifying remaining listeners
    }
  });
}

export function getLastStorageError(): string | null {
  return lastStorageError;
}

export function onStorageError(listener: StorageErrorListener): () => void {
  storageErrorListeners.add(listener);
  return () => {
    storageErrorListeners.delete(listener);
  };
}

function getStorage(): Storage | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch (err) {
    setStorageError(`Local storage is unavailable: ${formatStorageError(err)}`);
    return null;
  }
}

function ensureSchemaVersion(storage: Storage): boolean {
  try {
    if (storage.getItem(SCHEMA_VERSION_KEY) !== SCHEMA_VERSION_VALUE) {
      storage.setItem(SCHEMA_VERSION_KEY, SCHEMA_VERSION_VALUE);
    }
    return true;
  } catch (err) {
    setStorageError(`Could not update storage schema version: ${formatStorageError(err)}`);
    return false;
  }
}

function backupCorruptRaw(storage: Storage, key: string, raw: string): string | undefined {
  const backupKey = `${key}_corrupt_backup_${Date.now()}`;
  try {
    storage.setItem(backupKey, raw);
    return backupKey;
  } catch (err) {
    setStorageError(`Corrupt data detected in "${key}", and backup failed: ${formatStorageError(err)}`);
    return undefined;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function isValidBirthData(value: unknown): value is BirthData {
  if (!isPlainObject(value)) return false;
  if (typeof value.id !== 'string' || value.id.trim().length === 0) return false;
  if (typeof value.name !== 'string' || value.name.trim().length === 0) return false;
  if (typeof value.date !== 'string' || !DATE_RE.test(value.date.trim())) return false;
  if (typeof value.time !== 'string' || !TIME_RE.test(value.time.trim())) return false;
  if (typeof value.timezone !== 'string' || value.timezone.trim().length === 0) return false;
  if (typeof value.placeName !== 'string') return false;
  if (!isFiniteInRange(value.latitude, -90, 90)) return false;
  if (!isFiniteInRange(value.longitude, -180, 180)) return false;
  if (value.tzOffsetMinutes !== undefined && !isFiniteInRange(value.tzOffsetMinutes, -1080, 1080)) {
    return false;
  }
  return true;
}

function isValidDepartedProfile(value: unknown): value is DepartedProfile {
  if (!isPlainObject(value)) return false;
  if (typeof value.id !== 'string' || value.id.trim().length === 0) return false;
  if (typeof value.name !== 'string' || value.name.trim().length === 0) return false;
  if (typeof value.relation !== 'string') return false;
  if (typeof value.deathDate !== 'string' || !DATE_RE.test(value.deathDate.trim())) return false;
  if (typeof value.deathTime !== 'string' || !TIME_RE.test(value.deathTime.trim())) return false;
  if (typeof value.timezone !== 'string' || value.timezone.trim().length === 0) return false;
  if (typeof value.placeName !== 'string') return false;
  if (!isFiniteInRange(value.latitude, -90, 90)) return false;
  if (!isFiniteInRange(value.longitude, -180, 180)) return false;
  return true;
}

function pickEnum<T extends string | number>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function sanitizePreferences(raw: unknown): AppPreferences | null {
  if (!isPlainObject(raw)) return null;
  const d = DEFAULT_PREFERENCES;
  return {
    language: pickEnum(raw.language, VALID_LANGUAGES, d.language),
    chartStyle: pickEnum(raw.chartStyle, VALID_CHART_STYLES, d.chartStyle),
    ayanamsha: pickEnum(raw.ayanamsha, VALID_AYANAMSHAS, d.ayanamsha),
    nodeType: pickEnum(raw.nodeType, VALID_NODE_TYPES, d.nodeType),
    houseSystem: pickEnum(raw.houseSystem, VALID_HOUSE_SYSTEMS, d.houseSystem),
    karakaScheme: pickEnum(raw.karakaScheme, VALID_KARAKA_SCHEMES, d.karakaScheme),
    theme: pickEnum(raw.theme, VALID_THEMES, d.theme),
    horaMethod: pickEnum(raw.horaMethod, VALID_HORA_METHODS, d.horaMethod),
    drekkanaMethod: pickEnum(raw.drekkanaMethod, VALID_DREKKANA_METHODS, d.drekkanaMethod),
    showDegreesInChart:
      typeof raw.showDegreesInChart === 'boolean' ? raw.showDegreesInChart : d.showDegreesInChart,
    showRetroInChart:
      typeof raw.showRetroInChart === 'boolean' ? raw.showRetroInChart : d.showRetroInChart,
    showTransitsInWorkbench:
      typeof raw.showTransitsInWorkbench === 'boolean'
        ? raw.showTransitsInWorkbench
        : d.showTransitsInWorkbench,
    masaSystem: pickEnum(raw.masaSystem, VALID_MASA_SYSTEMS, d.masaSystem),
    appMode: pickEnum(raw.appMode, VALID_APP_MODES, d.appMode ?? 'simple'),
    skyMood: pickEnum(raw.skyMood, VALID_SKY_MOODS, d.skyMood ?? 'auto'),
  };
}

function writeStorageItem(key: string, value: string): StorageWriteResult {
  const storage = getStorage();
  if (!storage) {
    const error = lastStorageError ?? 'Local storage is unavailable.';
    return { ok: false, error };
  }
  try {
    storage.setItem(key, value);
    if (ensureSchemaVersion(storage)) {
      setStorageError(null);
    }
    return { ok: true };
  } catch (err) {
    const error = `Failed to save "${key}": ${formatStorageError(err)}`;
    setStorageError(error);
    return { ok: false, error };
  }
}

export function loadChartsWithStatus(): StorageLoadResult<BirthData[]> {
  const storage = getStorage();
  if (!storage) return { data: SAMPLE_CHARTS };
  ensureSchemaVersion(storage);
  let raw: string | null = null;
  try {
    raw = storage.getItem(KEYS.charts);
    if (!raw) return { data: SAMPLE_CHARTS };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const backupKey = backupCorruptRaw(storage, KEYS.charts, raw);
      setStorageError(
        backupKey
          ? `Saved charts data was malformed and reset to defaults (backup: ${backupKey}).`
          : 'Saved charts data was malformed and reset to defaults.',
      );
      return { data: SAMPLE_CHARTS, recoveredFromCorruption: true, backupKey };
    }
    const validCharts = parsed.filter(isValidBirthData);
    if (validCharts.length === 0) {
      const backupKey = backupCorruptRaw(storage, KEYS.charts, raw);
      setStorageError(
        backupKey
          ? `No valid chart records were found; restored defaults (backup: ${backupKey}).`
          : 'No valid chart records were found; restored defaults.',
      );
      return { data: SAMPLE_CHARTS, recoveredFromCorruption: true, backupKey };
    }
    if (validCharts.length < parsed.length) {
      const backupKey = backupCorruptRaw(storage, KEYS.charts, raw);
      setStorageError(
        backupKey
          ? `Skipped ${parsed.length - validCharts.length} malformed chart record(s) (backup: ${backupKey}).`
          : `Skipped ${parsed.length - validCharts.length} malformed chart record(s).`,
      );
      return { data: validCharts, recoveredFromCorruption: true, backupKey };
    }
    return { data: validCharts };
  } catch (err) {
    const backupKey = raw !== null ? backupCorruptRaw(storage, KEYS.charts, raw) : undefined;
    setStorageError(
      backupKey
        ? `Could not read saved charts (${formatStorageError(err)}); backup saved as ${backupKey}.`
        : `Could not read saved charts: ${formatStorageError(err)}`,
    );
    return { data: SAMPLE_CHARTS, recoveredFromCorruption: true, backupKey };
  }
}

export function loadCharts(): BirthData[] {
  return loadChartsWithStatus().data;
}

export function saveCharts(charts: BirthData[]): StorageWriteResult {
  try {
    return writeStorageItem(KEYS.charts, JSON.stringify(charts));
  } catch (err) {
    const error = `Failed to serialize charts: ${formatStorageError(err)}`;
    setStorageError(error);
    return { ok: false, error };
  }
}

export function loadPreferencesWithStatus(): StorageLoadResult<AppPreferences> {
  const storage = getStorage();
  if (!storage) return { data: DEFAULT_PREFERENCES };
  ensureSchemaVersion(storage);
  let raw: string | null = null;
  try {
    raw = storage.getItem(KEYS.prefs);
    if (!raw) return { data: DEFAULT_PREFERENCES };
    const parsed: unknown = JSON.parse(raw);
    const sanitized = sanitizePreferences(parsed);
    if (!sanitized) {
      const backupKey = backupCorruptRaw(storage, KEYS.prefs, raw);
      setStorageError(
        backupKey
          ? `Saved preferences were malformed and reset to defaults (backup: ${backupKey}).`
          : 'Saved preferences were malformed and reset to defaults.',
      );
      return { data: DEFAULT_PREFERENCES, recoveredFromCorruption: true, backupKey };
    }
    return { data: sanitized };
  } catch (err) {
    const backupKey = raw !== null ? backupCorruptRaw(storage, KEYS.prefs, raw) : undefined;
    setStorageError(
      backupKey
        ? `Could not read preferences (${formatStorageError(err)}); backup saved as ${backupKey}.`
        : `Could not read preferences: ${formatStorageError(err)}`,
    );
    return { data: DEFAULT_PREFERENCES, recoveredFromCorruption: true, backupKey };
  }
}

export function loadPreferences(): AppPreferences {
  return loadPreferencesWithStatus().data;
}

export function savePreferences(prefs: AppPreferences): StorageWriteResult {
  try {
    return writeStorageItem(KEYS.prefs, JSON.stringify(prefs));
  } catch (err) {
    const error = `Failed to serialize preferences: ${formatStorageError(err)}`;
    setStorageError(error);
    return { ok: false, error };
  }
}

export function loadActiveChartId(fallbackId: string): string {
  const storage = getStorage();
  if (!storage) return fallbackId;
  try {
    return storage.getItem(KEYS.activeId) || fallbackId;
  } catch (err) {
    setStorageError(`Could not read active chart id: ${formatStorageError(err)}`);
    return fallbackId;
  }
}

export function saveActiveChartId(id: string): StorageWriteResult {
  return writeStorageItem(KEYS.activeId, id);
}

export function loadPitruProfilesWithStatus(): StorageLoadResult<DepartedProfile[]> {
  const storage = getStorage();
  if (!storage) return { data: [] };
  ensureSchemaVersion(storage);
  let raw: string | null = null;
  try {
    raw = storage.getItem(KEYS.pitru);
    if (!raw) return { data: [] };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const backupKey = backupCorruptRaw(storage, KEYS.pitru, raw);
      setStorageError(
        backupKey
          ? `Saved Pitru profiles were malformed and reset (backup: ${backupKey}).`
          : 'Saved Pitru profiles were malformed and reset.',
      );
      return { data: [], recoveredFromCorruption: true, backupKey };
    }
    const validProfiles = parsed.filter(isValidDepartedProfile);
    if (validProfiles.length < parsed.length) {
      const backupKey = backupCorruptRaw(storage, KEYS.pitru, raw);
      setStorageError(
        backupKey
          ? `Skipped ${parsed.length - validProfiles.length} malformed Pitru profile(s) (backup: ${backupKey}).`
          : `Skipped ${parsed.length - validProfiles.length} malformed Pitru profile(s).`,
      );
      return { data: validProfiles, recoveredFromCorruption: true, backupKey };
    }
    return { data: validProfiles };
  } catch (err) {
    const backupKey = raw !== null ? backupCorruptRaw(storage, KEYS.pitru, raw) : undefined;
    setStorageError(
      backupKey
        ? `Could not read Pitru profiles (${formatStorageError(err)}); backup saved as ${backupKey}.`
        : `Could not read Pitru profiles: ${formatStorageError(err)}`,
    );
    return { data: [], recoveredFromCorruption: true, backupKey };
  }
}

export function loadPitruProfiles(): DepartedProfile[] {
  return loadPitruProfilesWithStatus().data;
}

export function savePitruProfiles(profiles: DepartedProfile[]): StorageWriteResult {
  try {
    return writeStorageItem(KEYS.pitru, JSON.stringify(profiles));
  } catch (err) {
    const error = `Failed to serialize Pitru profiles: ${formatStorageError(err)}`;
    setStorageError(error);
    return { ok: false, error };
  }
}
