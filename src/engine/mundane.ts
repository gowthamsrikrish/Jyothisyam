import * as Astronomy from 'astronomy-engine';
import { AyanamshaType, SignIndex } from './types';
import { norm180, norm360 } from './constants';
import { dateToJulianDay } from './julian';
import { getAyanamshaDeg } from './ayanamsha';
import { SIGN_SANSKRIT } from '../i18n/labels';

export interface EclipseEvent {
  type: 'Solar' | 'Lunar';
  kind: string;
  peakUTC: Date;
  note: string;
}

export interface SolarIngressEvent {
  sign: SignIndex;
  name: string;
  utcDate: Date;
}

function sunSidAt(d: Date, ayan: AyanamshaType): number {
  const jd = dateToJulianDay(d);
  const trop = Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Sun, d, true)).elon;
  return norm360(trop - getAyanamshaDeg(jd, ayan));
}

/**
 * Finds all real Solar & Lunar eclipses across a given calendar year via astronomy-engine!
 */
export function findEclipsesInYear(year: number): EclipseEvent[] {
  const out: EclipseEvent[] = [];
  const start = new Date(Date.UTC(year, 0, 1));
  const endMs = Date.UTC(year, 11, 31, 23, 59, 59);

  // Solar eclipses
  let cur = start;
  for (let i = 0; i < 6; i++) {
    try {
      const se = Astronomy.SearchGlobalSolarEclipse(cur);
      if (!se || se.peak.date.getTime() > endMs) break;
      out.push({
        type: 'Solar',
        kind: String(se.kind).toUpperCase(),
        peakUTC: se.peak.date,
        note: `Global Solar Eclipse (${se.kind})`,
      });
      cur = new Date(se.peak.date.getTime() + 15 * 86400000);
    } catch {
      break;
    }
  }

  // Lunar eclipses
  cur = start;
  for (let i = 0; i < 6; i++) {
    try {
      const le = Astronomy.SearchLunarEclipse(cur);
      if (!le || le.peak.date.getTime() > endMs) break;
      out.push({
        type: 'Lunar',
        kind: String(le.kind).toUpperCase(),
        peakUTC: le.peak.date,
        note: `Lunar Eclipse (${le.kind})`,
      });
      cur = new Date(le.peak.date.getTime() + 15 * 86400000);
    } catch {
      break;
    }
  }

  return out.sort((a, b) => a.peakUTC.getTime() - b.peakUTC.getTime());
}

/**
 * Finds exact UTC timestamps for all 12 Sidereal Solar Ingresses (Sankrantis) in a calendar year.
 */
export function findSolarIngressesInYear(year: number, ayan: AyanamshaType = 'lahiri'): SolarIngressEvent[] {
  const out: SolarIngressEvent[] = [];
  // Approximate month for each sidereal ingress: Makara(9)=Jan, ..., Dhanu(8)=Dec
  const approx: Array<[SignIndex, number, number]> = [
    [9, 1, 14], [10, 2, 13], [11, 3, 14], [0, 4, 14],
    [1, 5, 14], [2, 6, 15], [3, 7, 16], [4, 8, 17],
    [5, 9, 17], [6, 10, 17], [7, 11, 16], [8, 12, 16],
  ];
  for (const [sign, m, d] of approx) {
    const targetLon = sign * 30;
    let t = Date.UTC(year, m - 1, d, 12, 0, 0);
    for (let i = 0; i < 6; i++) {
      const cur = sunSidAt(new Date(t), ayan);
      const diff = norm180(targetLon - cur);
      t += (diff / 0.985647) * 86400000;
    }
    out.push({
      sign,
      name: `${SIGN_SANSKRIT[sign]} Sankranti`,
      utcDate: new Date(Math.round(t)),
    });
  }
  return out;
}

/**
 * Finds exact Ardra Pravesha (Sun entering 66°40′ sidereal Gemini / Ardra Nakshatra) for mundane rainfall forecast.
 */
export function findArdraPraveshaUTC(year: number, ayan: AyanamshaType = 'lahiri'): Date {
  const target = 60 + 6 + 40 / 60; // Gemini 6°40'
  let t = Date.UTC(year, 5, 21, 12, 0, 0);
  for (let i = 0; i < 6; i++) {
    const diff = norm180(target - sunSidAt(new Date(t), ayan));
    t += (diff / 0.985647) * 86400000;
  }
  return new Date(Math.round(t));
}
