import React from 'react';
import { combine12hTo24h, splitTimeTo12h } from '../utils/dateTimeHelpers';

interface TimeSelectInputProps {
  value: string; // HH:MM:SS (24h)
  onChange: (nextTime24: string) => void;
  showSeconds?: boolean;
  compact?: boolean;
  className?: string;
  ariaLabelPrefix?: string;
}

/**
 * Mobile/Samsung-One-UI friendly Hour / Minute / Second / AM-PM dropdown picker.
 * Emits standard 24-hour HH:MM:SS strings seamlessly for the Jyotish engine.
 */
export const TimeSelectInput: React.FC<TimeSelectInputProps> = ({
  value,
  onChange,
  showSeconds = true,
  compact = false,
  className = '',
  ariaLabelPrefix = 'Time',
}) => {
  const { hour12, minute, second, period } = splitTimeTo12h(value);
  const hClass = compact ? 'h-9 px-1 text-xs' : 'h-10 px-1.5 text-sm';
  const selectCls = `${hClass} rounded-lg border border-theme surface-card font-semibold tabular-nums min-w-0 cursor-pointer`;

  return (
    <div
      className={`grid gap-1 ${
        showSeconds
          ? 'grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.05fr)]'
          : 'grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.05fr)]'
      } ${className}`}
    >
      <select
        aria-label={`${ariaLabelPrefix} hour`}
        value={hour12}
        onChange={(e) => onChange(combine12hTo24h(Number(e.target.value), minute, second, period))}
        className={selectCls}
      >
        {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
          <option key={h} value={h}>{String(h).padStart(2, '0')}</option>
        ))}
      </select>

      <select
        aria-label={`${ariaLabelPrefix} minute`}
        value={minute}
        onChange={(e) => onChange(combine12hTo24h(hour12, Number(e.target.value), second, period))}
        className={selectCls}
      >
        {Array.from({ length: 60 }, (_, i) => i).map((m) => (
          <option key={m} value={m}>{String(m).padStart(2, '0')}</option>
        ))}
      </select>

      {showSeconds && (
        <select
          aria-label={`${ariaLabelPrefix} second`}
          value={second}
          onChange={(e) => onChange(combine12hTo24h(hour12, minute, Number(e.target.value), period))}
          className={selectCls}
        >
          {Array.from({ length: 60 }, (_, i) => i).map((s) => (
            <option key={s} value={s}>{String(s).padStart(2, '0')}</option>
          ))}
        </select>
      )}

      <select
        aria-label={`${ariaLabelPrefix} AM or PM`}
        value={period}
        onChange={(e) => onChange(combine12hTo24h(hour12, minute, second, e.target.value as 'AM' | 'PM'))}
        className={selectCls}
      >
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  );
};
