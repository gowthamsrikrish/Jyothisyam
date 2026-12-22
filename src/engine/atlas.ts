import rawCities from '../data/cities.json';
import { EXTRA_INDIAN_TOWNS } from '../data/indianTowns';
import { CityEntry } from './types';

// Fix outdated Telangana city state tags from legacy datasets & merge curated AP/TS/India towns
const TELANGANA_NAMES = new Set([
  'hyderabad', 'secunderabad', 'warangal', 'nizamabad', 'karimnagar',
  'khammam', 'ramagundam', 'mahbubnagar', 'nalgonda', 'suryapet', 'adilabad',
]);

function buildMergedCities(): CityEntry[] {
  const seen = new Set<string>();
  const out: CityEntry[] = [];

  // Curated Telangana / AP / India entries take priority (exact state names & coords)
  for (const c of EXTRA_INDIAN_TOWNS) {
    const key = `${c.n.toLowerCase()}|${c.c.toLowerCase()}`;
    seen.add(key);
    out.push(c);
  }

  for (const raw of rawCities as unknown as CityEntry[]) {
    const key = `${raw.n.toLowerCase()}|${raw.c.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (raw.c === 'India' && TELANGANA_NAMES.has(raw.n.toLowerCase()) && raw.s === 'Andhra Pradesh') {
      out.push({ ...raw, s: 'Telangana' });
    } else {
      out.push(raw);
    }
  }
  return out;
}

export const CITIES: readonly CityEntry[] = buildMergedCities();

// Common spelling variants, historical names & abbreviations -> canonical query
const CITY_ALIASES: Record<string, string> = {
  mahabubnagar: 'mahbubnagar',
  mahboobnagar: 'mahbubnagar',
  mahaboonagar: 'mahbubnagar',
  palamuru: 'mahbubnagar',
  palamoor: 'mahbubnagar',
  mbnr: 'mahbubnagar',
  hyd: 'hyderabad',
  secbad: 'secunderabad',
  vizag: 'visakhapatnam',
  waltair: 'visakhapatnam',
  bza: 'vijayawada',
  bezawada: 'vijayawada',
  tpt: 'tirupati',
  cuddapah: 'kadapa',
  rajamahendravaram: 'rajahmundry',
  yadagirigutta: 'yadadri',
  bhongir: 'yadadri',
  bhadradri: 'bhadrachalam',
  kothagudam: 'kothagudem',
  blr: 'bengaluru',
  bangalore: 'bengaluru',
  bombay: 'mumbai',
  madras: 'chennai',
  calcutta: 'kolkata',
  poona: 'pune',
  kashi: 'varanasi',
  banaras: 'varanasi',
  benaras: 'varanasi',
  allahabad: 'prayagraj',
  trivandrum: 'thiruvananthapuram',
  cochin: 'kochi',
  mysore: 'mysuru',
  mangalore: 'mangaluru',
  baroda: 'vadodara',
  gurgaon: 'gurugram',
  bellary: 'ballari',
  gulbarga: 'kalaburagi',
  ooty: 'udhagamandalam',
  simla: 'shimla',
  pondicherry: 'puducherry',
  nyc: 'new york',
};

function normalizeQuery(raw: string): string {
  const s = raw.trim().toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ');
  return CITY_ALIASES[s] ?? s;
}

/** Lightweight edit distance (capped at maxDist for speed) for typo resilience */
function levenshteinCapped(a: string, b: string, maxDist = 2): number {
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  if (a === b) return 0;
  const dp = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) dp[j] = j;
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    let rowMin = dp[0];
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = tmp;
      if (dp[j] < rowMin) rowMin = dp[j];
    }
    if (rowMin > maxDist) return maxDist + 1;
  }
  return dp[b.length];
}

export function searchCities(query: string, limit = 18): CityEntry[] {
  const raw = query.trim().toLowerCase();
  if (!raw) {
    return CITIES.filter((c) =>
      ['Hyderabad', 'Mahbubnagar', 'Tirupati', 'Vijayawada', 'Visakhapatnam', 'Warangal', 'Varanasi', 'Bengaluru', 'Mumbai', 'Delhi', 'Chennai', 'Kolkata', 'London', 'New York'].includes(c.n),
    ).slice(0, limit);
  }

  const q = normalizeQuery(raw);
  const starts: CityEntry[] = [];
  const contains: CityEntry[] = [];
  const fuzzy: Array<{ c: CityEntry; d: number }> = [];

  for (const c of CITIES) {
    const n = c.n.toLowerCase();
    const s = c.s.toLowerCase();
    const co = c.c.toLowerCase();

    if (n.startsWith(q) || n.startsWith(raw)) {
      starts.push(c);
    } else if (n.includes(q) || s.includes(q) || co.includes(q) || n.includes(raw)) {
      contains.push(c);
    } else if (q.length >= 4 && fuzzy.length < 16) {
      const nPrefix = n.slice(0, Math.max(q.length, n.length));
      const d = levenshteinCapped(q, nPrefix, 2);
      if (d <= 2) fuzzy.push({ c, d });
    }
    if (starts.length >= limit * 2) break;
  }

  fuzzy.sort((a, b) => a.d - b.d);
  return [...starts, ...contains, ...fuzzy.map((x) => x.c)].slice(0, limit);
}

export function formatCityDisplay(c: CityEntry): string {
  return [c.n, c.s, c.c].filter(Boolean).join(', ');
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Finds the nearest known city in our offline atlas to any lat/lon (used for GPS timezone lookup & fallback).
 */
export function findNearestCity(lat: number, lon: number): { city: CityEntry; distanceKm: number } {
  let best = CITIES[0];
  let bestDist = Infinity;
  for (const c of CITIES) {
    const d = haversineKm(lat, lon, c.lat, c.lon);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return { city: best, distanceKm: Math.round(bestDist * 10) / 10 };
}

/**
 * Optional free online lookup via OpenStreetMap Nominatim for tiny villages not in the offline atlas.
 * ONLY called when the user explicitly clicks "Find Online" — never runs automatically or breaks offline!
 */
export async function geocodeCityOnline(query: string): Promise<CityEntry[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&addressdetails=1&q=${encodeURIComponent(q)}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as Array<{
      display_name: string;
      lat: string;
      lon: string;
      address?: {
        city?: string;
        town?: string;
        village?: string;
        suburb?: string;
        state?: string;
        country?: string;
      };
    }>;
    return data.map((item) => {
      const lat = parseFloat(item.lat);
      const lon = parseFloat(item.lon);
      const nearest = findNearestCity(lat, lon);
      const addr = item.address || {};
      const name = addr.city || addr.town || addr.village || addr.suburb || item.display_name.split(',')[0];
      return {
        n: name,
        s: addr.state || nearest.city.s,
        c: addr.country || nearest.city.c,
        lat: Math.round(lat * 10000) / 10000,
        lon: Math.round(lon * 10000) / 10000,
        tz: nearest.city.tz, // Infer exact IANA timezone offline via nearest city!
      };
    });
  } finally {
    clearTimeout(timer);
  }
}
