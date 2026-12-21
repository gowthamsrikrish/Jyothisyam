import { BirthData } from './types';

/**
 * Clean-room parser for Jagannatha Hora (.jhd) plain-text chart files.
 * Standard JHD line layout:
 *  Line 1: Month (1..12)
 *  Line 2: Day (1..31)
 *  Line 3: Year (e.g. 1990)
 *  Line 4: Time in H.MMSS (e.g. 14.3000 = 14:30:00)
 *  Line 5: Timezone offset in H.MMSS (JHora convention: WEST is positive, EAST e.g. India is -5.3000!)
 *  Line 6: Longitude in DDD.MMSS (JHora convention: WEST is positive, EAST is negative!)
 *  Line 7: Latitude in DD.MMSS (North is positive, South is negative)
 *  Lines 8+: Altitude, City/State/Country metadata
 */
function jhdCoordToDecimal(val: number): number {
  const sign = val < 0 ? -1 : 1;
  const abs = Math.abs(val);
  const deg = Math.floor(abs);
  const rem = (abs - deg) * 100;
  const min = Math.floor(rem + 1e-6);
  const sec = (rem - min) * 100;
  return sign * (deg + min / 60 + sec / 3600);
}

function jhdTimeToHMS(val: number): string {
  const abs = Math.abs(val);
  const hh = Math.floor(abs);
  const rem = (abs - hh) * 100;
  const mm = Math.floor(rem + 1e-6);
  const ss = Math.round((rem - mm) * 100);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(Math.min(59, ss)).padStart(2, '0')}`;
}

export function parseJhdFile(content: string, fallbackName = 'Imported JHD Chart'): BirthData {
  const lines = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 7) {
    throw new Error('Invalid .jhd file: expected at least 7 lines.');
  }

  const month = parseInt(lines[0], 10);
  const day = parseInt(lines[1], 10);
  const year = parseInt(lines[2], 10);
  const timeVal = parseFloat(lines[3]);
  const tzVal = parseFloat(lines[4]);
  const lonVal = parseFloat(lines[5]);
  const latVal = parseFloat(lines[6]);

  if ([month, day, year, timeVal, tzVal, lonVal, latVal].some((n) => Number.isNaN(n))) {
    throw new Error('Invalid numeric values in .jhd file.');
  }

  // JHora uses WEST-positive for timezone and longitude! Flip sign to standard EAST-positive.
  const tzHoursEast = -jhdCoordToDecimal(tzVal);
  const tzOffsetMinutes = Math.round(tzHoursEast * 60);
  const lonEast = -jhdCoordToDecimal(lonVal);
  const latNorth = jhdCoordToDecimal(latVal);

  const tzSign = tzOffsetMinutes >= 0 ? '+' : '-';
  const absM = Math.abs(tzOffsetMinutes);
  const tzString = `${tzSign}${String(Math.floor(absM / 60)).padStart(2, '0')}:${String(absM % 60).padStart(2, '0')}`;

  const date = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const time = jhdTimeToHMS(timeVal);

  const cityLine = lines.slice(12).find((l) => /[a-zA-Z]/.test(l)) || lines.find((l, i) => i >= 7 && /[a-zA-Z]/.test(l)) || 'Imported Place';
  const now = new Date().toISOString();

  return {
    id: `jhd_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: fallbackName.replace(/\.jhd$/i, ''),
    date,
    time,
    timezone: tzString,
    tzOffsetMinutes,
    placeName: cityLine,
    latitude: Math.round(latNorth * 10000) / 10000,
    longitude: Math.round(lonEast * 10000) / 10000,
    notes: 'Imported from JHora .jhd file',
    events: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function exportChartsToJson(charts: BirthData[]): string {
  return JSON.stringify(
    {
      app: 'JyotishSutra',
      version: 1,
      exportedAt: new Date().toISOString(),
      charts,
    },
    null,
    2,
  );
}

export function parseChartsBackupJson(text: string): BirthData[] {
  const parsed = JSON.parse(text);
  const arr = Array.isArray(parsed) ? parsed : parsed?.charts;
  if (!Array.isArray(arr)) throw new Error('Invalid JSON backup format.');
  return arr.filter((c: any) => c && typeof c.name === 'string' && typeof c.date === 'string' && typeof c.latitude === 'number');
}
