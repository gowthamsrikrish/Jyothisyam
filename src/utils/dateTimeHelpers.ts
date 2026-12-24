export function daysInMonth(year: number, month1to12: number): number {
  if (!Number.isFinite(year) || !Number.isFinite(month1to12)) return 31;
  return new Date(Date.UTC(year, month1to12, 0)).getUTCDate();
}

export function splitDateStr(value: string): { year: number; month: number; day: number } {
  const m = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) {
    return {
      year: Number(m[1]),
      month: Math.min(12, Math.max(1, Number(m[2]))),
      day: Math.min(31, Math.max(1, Number(m[3]))),
    };
  }
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
}

export function formatDateParts(year: number, month: number, day: number): string {
  const safeDay = Math.min(day, daysInMonth(year, month));
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

export function clampDateToMonth(year: number, month: number, day: number): string {
  return formatDateParts(year, month, day);
}

export function splitTimeTo12h(value: string): {
  hour12: number;
  minute: number;
  second: number;
  period: 'AM' | 'PM';
} {
  const parts = value.split(':').map((n) => parseInt(n, 10));
  const h24 = Number.isFinite(parts[0]) ? ((parts[0] % 24) + 24) % 24 : 9;
  const minute = Number.isFinite(parts[1]) ? Math.min(59, Math.max(0, parts[1])) : 0;
  const second = Number.isFinite(parts[2]) ? Math.min(59, Math.max(0, parts[2])) : 0;
  const period: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { hour12, minute, second, period };
}

export function combine12hTo24h(
  hour12: number,
  minute: number,
  second: number,
  period: 'AM' | 'PM',
): string {
  let h24 = hour12 % 12;
  if (period === 'PM') h24 += 12;
  const mm = Math.min(59, Math.max(0, minute));
  const ss = Math.min(59, Math.max(0, second));
  return `${String(h24).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}
