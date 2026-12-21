import React from 'react';
import { RotateCcw, Save, Clock } from 'lucide-react';

interface RectifyBarProps {
  currentDate: string;
  currentTime: string;
  isDirty: boolean;
  onStep: (deltaSeconds: number) => void;
  onReset: () => void;
  onSave: () => void;
}

const STEPS: Array<{ label: string; sec: number }> = [
  { label: '−1h', sec: -3600 },
  { label: '−10m', sec: -600 },
  { label: '−1m', sec: -60 },
  { label: '−10s', sec: -10 },
  { label: '+10s', sec: 10 },
  { label: '+1m', sec: 60 },
  { label: '+10m', sec: 600 },
  { label: '+1h', sec: 3600 },
];

export const RectifyBar: React.FC<RectifyBarProps> = ({
  currentDate,
  currentTime,
  isDirty,
  onStep,
  onReset,
  onSave,
}) => {
  return (
    <div className="no-print surface-muted rounded-xl px-2.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
      <div className="flex items-center gap-1.5 font-semibold">
        <Clock className="w-3.5 h-3.5" style={{ color: 'var(--saffron)' }} />
        <span>{currentDate}</span>
        <span className="font-mono px-1.5 py-0.5 rounded-md surface-card border border-theme">
          {currentTime}
        </span>
        {isDirty && (
          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-800 dark:text-amber-300">
            Rectifying
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1">
        {STEPS.map((st) => (
          <button
            key={st.label}
            type="button"
            onClick={() => onStep(st.sec)}
            className="px-2 py-1 rounded-lg surface-card border border-theme hover:border-amber-600/60 font-mono text-[11px] font-semibold transition cursor-pointer"
          >
            {st.label}
          </button>
        ))}

        {isDirty && (
          <>
            <button
              type="button"
              onClick={onReset}
              className="ml-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-theme surface-card text-[11px] font-semibold hover:opacity-80 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
            <button
              type="button"
              onClick={onSave}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-maroon text-amber-50 text-[11px] font-semibold hover:opacity-90 cursor-pointer"
            >
              <Save className="w-3 h-3" /> Save
            </button>
          </>
        )}
      </div>
    </div>
  );
};
