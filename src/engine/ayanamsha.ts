import { AyanamshaType } from './types';
import { norm360 } from './constants';

export const AYANAMSHA_LABELS: Record<AyanamshaType, string> = {
  lahiri: 'Lahiri (Chitrapaksha)',
  raman: 'B.V. Raman',
  kp: 'KP (Krishnamurti)',
  true_citra: 'True Chitrapaksha',
};

/**
 * Mean obliquity of the ecliptic (degrees) — Meeus Ch. 22 (Laskar polynomial)
 */
export function meanObliquityDeg(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const arcsec =
    23 * 3600 + 26 * 60 + 21.448
    - 46.8150 * T
    - 0.00059 * T * T
    + 0.001813 * T * T * T;
  return arcsec / 3600.0;
}

/**
 * Nutation in longitude (degrees) — IAU 1980 dominant terms (precision < 0.5")
 */
export function nutationInLongitudeDeg(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const D = (297.85036 + 445267.111480 * T) * (Math.PI / 180);
  const M = (357.52772 + 35999.050340 * T) * (Math.PI / 180);
  const Mp = (134.96298 + 477198.867398 * T) * (Math.PI / 180);
  const F = (93.27191 + 483202.017538 * T) * (Math.PI / 180);
  const Om = (125.04452 - 1934.136261 * T) * (Math.PI / 180);

  const dPsiArcsec =
    -17.20 * Math.sin(Om)
    - 1.32 * Math.sin(2 * (F - D + Om))
    - 0.23 * Math.sin(2 * (F + Om))
    + 0.21 * Math.sin(2 * Om)
    + 0.14 * Math.sin(M)
    - 0.13 * Math.sin(2 * (F - D + Om) - M)
    - 0.07 * Math.sin(Mp);

  return dPsiArcsec / 3600.0;
}

/**
 * General precession in longitude relative to J2000.0 (degrees)
 * Uses Lieske (1977) / IAU 1976 polynomial matching Swiss Ephemeris within arcseconds.
 */
function precessionFromJ2000Deg(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  return (5029.0966 * T + 1.11113 * T * T - 0.000006 * T * T * T) / 3600.0;
}

/**
 * Computes sidereal ayanamsha in degrees for a given Julian Day (UT).
 * Calibrated to standard J2000.0 reference epochs:
 * - Lahiri (Indian Astronomical Ephemeris / Chitrapaksha): 23°51'25.53" at J2000.0 (23.857092°)
 * - B.V. Raman: 22°24'30" at J2000.0 (22.408333° — matches 21°00'53" in 1900)
 * - KP (Krishnamurti): 23°45'36" at J2000.0 (23.7600° — ~6' less than Lahiri)
 * - True Chitrapaksha: Spica (Alpha Virginis) strictly at 180°00'00" with nutation
 */
export function getAyanamshaDeg(jd: number, type: AyanamshaType = 'lahiri'): number {
  const p = precessionFromJ2000Deg(jd);
  const dPsi = nutationInLongitudeDeg(jd);

  switch (type) {
    case 'lahiri': {
      // Standard IAE Lahiri mean ayanamsha at J2000.0 = 23°51'25.53" (with nutation)
      return 23.857092 + p + dPsi;
    }
    case 'raman': {
      // B.V. Raman ayanamsha calibrated to J2000.0
      return 22.4114 + p;
    }
    case 'kp': {
      // Krishnamurti Paddhati (Newcomb rate, base 23°45'36" at J2000.0)
      return 23.7601 + p;
    }
    case 'true_citra': {
      // True Chitrapaksha anchors Spica (ecliptic lon 203.8414° at J2000) to exactly 180°
      return (203.8414 - 180.0) + p + dPsi;
    }
    default:
      return 23.857092 + p + dPsi;
  }
}

export function tropicalToSidereal(tropicalLon: number, jd: number, type: AyanamshaType): number {
  return norm360(tropicalLon - getAyanamshaDeg(jd, type));
}
