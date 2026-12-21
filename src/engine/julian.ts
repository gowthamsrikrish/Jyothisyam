// Timezone-aware local/historical date <-> UTC & Julian Day utilities

export function parseOffsetMinutes(offsetStr: string): number | null {
  const m = /^([+-])(\d{1,2}):?(\d{2})$/.exec(offsetStr.trim());
  if (!m) return null;
  const sign = m[1] === '-' ? -1 : 1;
  const hh = parseInt(m[2], 10);
  const mm = parseInt(m[3], 10);
  return sign * (hh * 60 + mm);
}

export function formatOffsetMinutes(mins: number): string {
  const sign = mins >= 0 ? '+' : '-';
  const abs = Math.abs(Math.round(mins));
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `${sign}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Computes timezone offset in minutes (UTC+X => positive, e.g. Asia/Kolkata => +330)
 * at a given UTC Date using Intl.DateTimeFormat (supports historical DST & zone changes).
 */
export function getTzOffsetMinutesAt(utcDate: Date, timezone: string): number {
  const fixed = parseOffsetMinutes(timezone);
  if (fixed !== null) return fixed;
  try {
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const parts = dtf.formatToParts(utcDate);
    const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
    const yr = get('year');
    const mo = get('month');
    const dy = get('day');
    let hr = get('hour');
    if (hr === 24) hr = 0;
    const mi = get('minute');
    const se = get('second');
    const asUtc = Date.UTC(yr, mo - 1, dy, hr, mi, se);
    return Math.round((asUtc - utcDate.getTime()) / 60000);
  } catch {
    return 0;
  }
}

/**
 * Converts a local wall-clock date/time string + IANA timezone (or explicit offset)
 * into an exact UTC Date (two-pass refinement handles DST transitions accurately).
 */
export function localToUtcDate(
  dateStr: string,
  timeStr: string,
  timezone: string,
  explicitOffsetMinutes?: number,
): { utcDate: Date; tzOffsetMinutes: number } {
  const [y, m, d] = dateStr.split('-').map((n) => parseInt(n, 10));
  const tParts = timeStr.split(':').map((n) => parseInt(n, 10));
  const hh = tParts[0] || 0;
  const mm = tParts[1] || 0;
  const ss = tParts[2] || 0;
  const wallUtcMs = Date.UTC(y, m - 1, d, hh, mm, ss);

  if (typeof explicitOffsetMinutes === 'number' && !Number.isNaN(explicitOffsetMinutes)) {
    return {
      utcDate: new Date(wallUtcMs - explicitOffsetMinutes * 60000),
      tzOffsetMinutes: explicitOffsetMinutes,
    };
  }

  const fixed = parseOffsetMinutes(timezone);
  if (fixed !== null) {
    return {
      utcDate: new Date(wallUtcMs - fixed * 60000),
      tzOffsetMinutes: fixed,
    };
  }

  // Two-pass resolution for historical IANA timezones
  const roughOffset = getTzOffsetMinutesAt(new Date(wallUtcMs), timezone);
  const firstPass = new Date(wallUtcMs - roughOffset * 60000);
  const refinedOffset = getTzOffsetMinutesAt(firstPass, timezone);
  return {
    utcDate: new Date(wallUtcMs - refinedOffset * 60000),
    tzOffsetMinutes: refinedOffset,
  };
}

export function dateToJulianDay(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

export function julianDayToDate(jd: number): Date {
  return new Date((jd - 2440587.5) * 86400000);
}

/**
 * Greenwich Mean Sidereal Time in degrees (0..360) for a given Julian Day (UT).
 * Meeus, Astronomical Algorithms, Eq. 12.4
 */
export function gmstDegrees(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  let theta =
    280.46061837 +
    360.98564736629 * (jd - 2451545.0) +
    0.000387933 * T * T -
    (T * T * T) / 38710000.0;
  theta = theta % 360;
  if (theta < 0) theta += 360;
  return theta;
}

/**
 * Local Sidereal Time in degrees (0..360)
 */
export function lstDegrees(jd: number, lonDegEast: number): number {
  let lst = gmstDegrees(jd) + lonDegEast;
  lst = lst % 360;
  if (lst < 0) lst += 360;
  return lst;
}

/**
 * Local Mean Time (HH:MM:SS) from UTC Date and geographic longitude (East positive)
 */
export function formatLocalMeanTime(utcDate: Date, lonDegEast: number): string {
  const lmtMs = utcDate.getTime() + lonDegEast * 4 * 60 * 1000;
  const d = new Date(lmtMs);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}:${String(d.getUTCSeconds()).padStart(2, '0')}`;
}

export function formatUtcInOffset(utcDate: Date, offsetMinutes: number, withSeconds = false): string {
  const d = new Date(utcDate.getTime() + offsetMinutes * 60000);
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mi = String(d.getUTCMinutes()).padStart(2, '0');
  if (!withSeconds) return `${hh}:${mi}`;
  return `${hh}:${mi}:${String(d.getUTCSeconds()).padStart(2, '0')}`;
}

export function formatDateShort(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${d} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][parseInt(m, 10) - 1]} ${y}`;
}

export function shiftBirthDateTime(
  dateStr: string,
  timeStr: string,
  deltaSeconds: number,
): { date: string; time: string } {
  const [y, m, d] = dateStr.split('-').map((n) => parseInt(n, 10));
  const tp = timeStr.split(':').map((n) => parseInt(n, 10));
  const ms = Date.UTC(y, m - 1, d, tp[0] || 0, tp[1] || 0, tp[2] || 0) + deltaSeconds * 1000;
  const nd = new Date(ms);
  const date = `${nd.getUTCFullYear()}-${String(nd.getUTCMonth() + 1).padStart(2, '0')}-${String(nd.getUTCDate()).padStart(2, '0')}`;
  const time = `${String(nd.getUTCHours()).padStart(2, '0')}:${String(nd.getUTCMinutes()).padStart(2, '0')}:${String(nd.getUTCSeconds()).padStart(2, '0')}`;
  return { date, time };
}

export function getLocalDateTimeParts(date: Date, timezone?: string): { date: string; time: string; tzOffsetMinutes: number } {
  const tz = timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const offset = getTzOffsetMinutesAt(date, tz);
  const local = new Date(date.getTime() + offset * 60000);
  const dateStr = `${local.getUTCFullYear()}-${String(local.getUTCMonth() + 1).padStart(2, '0')}-${String(local.getUTCDate()).padStart(2, '0')}`;
  const timeStr = `${String(local.getUTCHours()).padStart(2, '0')}:${String(local.getUTCMinutes()).padStart(2, '0')}:${String(local.getUTCSeconds()).padStart(2, '0')}`;
  return { date: dateStr, time: timeStr, tzOffsetMinutes: offset };
}
