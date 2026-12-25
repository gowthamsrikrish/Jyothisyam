import { AppPreferences, BirthData } from '../engine/types';
import { DEFAULT_PREFERENCES, SAMPLE_CHARTS } from '../engine/horoscope';
import type { DepartedProfile } from '../engine/shraddha';

const KEYS = {
  charts: 'jyotishsutra_charts_v1',
  prefs: 'jyotishsutra_prefs_v1',
  activeId: 'jyotishsutra_active_id_v1',
  pitru: 'jyotishsutra_pitru_v1',
};

export function loadCharts(): BirthData[] {
  try {
    const raw = localStorage.getItem(KEYS.charts);
    if (!raw) return SAMPLE_CHARTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return SAMPLE_CHARTS;
  } catch {
    return SAMPLE_CHARTS;
  }
}

export function saveCharts(charts: BirthData[]): void {
  try {
    localStorage.setItem(KEYS.charts, JSON.stringify(charts));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function loadPreferences(): AppPreferences {
  try {
    const raw = localStorage.getItem(KEYS.prefs);
    if (!raw) return DEFAULT_PREFERENCES;
    const merged = { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
    if (merged.appMode !== 'simple' && merged.appMode !== 'pandit') {
      merged.appMode = 'simple';
    }
    if (!['auto', 'dawn', 'noon', 'dusk', 'night'].includes(merged.skyMood as string)) {
      merged.skyMood = 'auto';
    }
    return merged;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: AppPreferences): void {
  try {
    localStorage.setItem(KEYS.prefs, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export function loadActiveChartId(fallbackId: string): string {
  try {
    return localStorage.getItem(KEYS.activeId) || fallbackId;
  } catch {
    return fallbackId;
  }
}

export function saveActiveChartId(id: string): void {
  try {
    localStorage.setItem(KEYS.activeId, id);
  } catch {
    // ignore
  }
}

export function loadPitruProfiles(): DepartedProfile[] {
  try {
    const raw = localStorage.getItem(KEYS.pitru);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePitruProfiles(profiles: DepartedProfile[]): void {
  try {
    localStorage.setItem(KEYS.pitru, JSON.stringify(profiles));
  } catch {
    // ignore storage quota errors gracefully
  }
}
