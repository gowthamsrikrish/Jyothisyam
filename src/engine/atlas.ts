import rawCities from '../data/cities.json';
import { CityEntry } from './types';

export const CITIES: readonly CityEntry[] = rawCities as unknown as CityEntry[];

export function searchCities(query: string, limit = 18): CityEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return CITIES.filter((c) =>
      ['Hyderabad', 'Varanasi', 'Bengaluru', 'Mumbai', 'Delhi', 'Chennai', 'Kolkata', 'Tirupati', 'Vijayawada', 'London', 'New York', 'San Francisco'].includes(c.n),
    ).slice(0, limit);
  }

  const starts: CityEntry[] = [];
  const contains: CityEntry[] = [];

  for (const c of CITIES) {
    const n = c.n.toLowerCase();
    const s = c.s.toLowerCase();
    const co = c.c.toLowerCase();
    if (n.startsWith(q)) {
      starts.push(c);
    } else if (n.includes(q) || s.includes(q) || co.includes(q)) {
      contains.push(c);
    }
    if (starts.length >= limit * 2) break;
  }

  return [...starts, ...contains].slice(0, limit);
}

export function formatCityDisplay(c: CityEntry): string {
  return [c.n, c.s, c.c].filter(Boolean).join(', ');
}
