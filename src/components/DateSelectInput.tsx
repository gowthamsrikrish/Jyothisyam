import React, { useMemo } from 'react';
import { LanguageCode } from '../engine/types';
import { clampDateToMonth, daysInMonth, splitDateStr } from '../utils/dateTimeHelpers';

interface DateSelectInputProps {
  value: string; // YYYY-MM-DD
  onChange: (nextDate: string) => void;
  language?: LanguageCode;
  minYear?: number;
  maxYear?: number;
  compact?: boolean;
  className?: string;
  ariaLabelPrefix?: string;
}

const MONTHS_LABELS: Record<LanguageCode, readonly string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
  te: ['జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్', 'మే', 'జూన్', 'జూలై', 'ఆగస్టు', 'సెప్టెంబర్', 'అక్టోబర్', 'నవంబర్', 'డిసెంబర్'],
};

/**
 * Mobile/Samsung-One-UI friendly Day / Month / Year dropdown picker.
 * Eliminates the painful native <input type="date"> bug where users must swipe
 * month-by-month across decades to enter a birth year!
 */
export const DateSelectInput: React.FC<DateSelectInputProps> = ({
  value,
  onChange,
  language = 'en',
  minYear = 1900,
  maxYear = 2060,
  compact = false,
  className = '',
  ariaLabelPrefix = 'Date',
}) => {
  const { year, month, day } = splitDateStr(value);
  const maxDays = daysInMonth(year, month);

  const years = useMemo(() => {
    const start = Math.max(maxYear, year);
    const end = Math.min(minYear, year);
    const out: number[] = [];
    for (let y = start; y >= end; y--) out.push(y);
    return out;
  }, [minYear, maxYear, year]);

  const hClass = compact ? 'h-9 px-1.5 text-xs' : 'h-10 px-2 text-sm';
  const selectCls = `${hClass} rounded-lg border border-theme surface-card font-semibold tabular-nums min-w-0 cursor-pointer`;

  const gridCls =
    language === 'te' || language === 'hi'
      ? 'grid grid-cols-[minmax(0,0.72fr)_minmax(0,1.45fr)_minmax(0,0.95fr)] gap-1.5'
      : 'grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.05fr)_minmax(0,1.15fr)] gap-1.5';

  return (
    <div className={`${gridCls} ${className}`}>
      <select
        aria-label={`${ariaLabelPrefix} day`}
        value={Math.min(day, maxDays)}
        onChange={(e) => onChange(clampDateToMonth(year, month, Number(e.target.value)))}
        className={selectCls}
      >
        {Array.from({ length: maxDays }, (_, i) => i + 1).map((d) => (
          <option key={d} value={d}>{String(d).padStart(2, '0')}</option>
        ))}
      </select>

      <select
        aria-label={`${ariaLabelPrefix} month`}
        value={month}
        onChange={(e) => onChange(clampDateToMonth(year, Number(e.target.value), day))}
        className={selectCls}
      >
        {MONTHS_LABELS[language].map((lbl, idx) => (
          <option key={lbl} value={idx + 1}>{lbl}</option>
        ))}
      </select>

      <select
        aria-label={`${ariaLabelPrefix} year`}
        value={year}
        onChange={(e) => onChange(clampDateToMonth(Number(e.target.value), month, day))}
        className={selectCls}
      >
        {years.map((y) => (
          <option key={y} value={y}>{y}</option>
        ))}
      </select>
    </div>
  );
};
