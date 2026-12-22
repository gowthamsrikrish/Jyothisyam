import React from 'react';

/**
 * Subtle traditional Telugu mango-leaf toranam (మామిడి తోరణం) hairline accent
 * rendered along the top header threshold — crisp, calm, and 100% offline vector.
 */
export const ToranamStrip: React.FC = () => (
  <div
    className="no-print w-full h-[9px] overflow-hidden opacity-75 pointer-events-none select-none"
    aria-hidden="true"
  >
    <svg viewBox="0 0 1200 12" preserveAspectRatio="xMidYMin slice" className="w-full h-full">
      <line x1="0" y1="1.2" x2="1200" y2="1.2" stroke="var(--gold)" strokeWidth="1" opacity="0.7" />
      {Array.from({ length: 40 }, (_, i) => {
        const x = i * 30;
        const isMarigold = i % 3 === 1;
        return (
          <g key={i} transform={`translate(${x}, 1.2)`}>
            {/* Scalloped mango-leaf pair */}
            <path
              d="M4,0 Q10,9 15,9 Q20,9 26,0"
              fill={isMarigold ? 'var(--pasupu)' : 'var(--toranam)'}
              fillOpacity={isMarigold ? '0.68' : '0.45'}
              stroke="var(--gold)"
              strokeWidth="0.6"
              strokeOpacity="0.45"
            />
            {/* Tiny marigold/kumkum bindi drop */}
            <circle
              cx="15"
              cy="4.2"
              r={isMarigold ? '1.6' : '1.0'}
              fill={isMarigold ? 'var(--kumkum)' : 'var(--gold)'}
              opacity="0.75"
            />
          </g>
        );
      })}
    </svg>
  </div>
);

/**
 * Delicate traditional rice-flour Muggu (ముగ్గు / Kolam) corner flourish
 * for the Agraharam Patrika masthead card.
 */
export const MugguCorner: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 48 48"
    className={`w-10 h-10 pointer-events-none select-none opacity-45 ${className}`}
    aria-hidden="true"
    fill="none"
  >
    {/* Interlaced auspicious Muggu knot lines */}
    <path
      d="M4,4 Q24,4 24,24 Q4,24 4,4 Z"
      stroke="var(--gold)"
      strokeWidth="1.2"
    />
    <path
      d="M4,14 C14,14 14,4 24,4"
      stroke="var(--kumkum)"
      strokeWidth="0.9"
      opacity="0.75"
    />
    <path
      d="M14,4 C14,22 22,14 36,14"
      stroke="var(--gold)"
      strokeWidth="0.9"
      opacity="0.65"
    />
    {/* 3x3 Muggu dots (చుక్కలు) */}
    <circle cx="9" cy="9" r="1.4" fill="var(--kumkum)" />
    <circle cx="19" cy="9" r="1.1" fill="var(--gold)" />
    <circle cx="9" cy="19" r="1.1" fill="var(--gold)" />
    <circle cx="19" cy="19" r="1.4" fill="var(--toranam)" opacity="0.8" />
    <circle cx="30" cy="9" r="0.9" fill="var(--gold)" opacity="0.7" />
    <circle cx="9" cy="30" r="0.9" fill="var(--gold)" opacity="0.7" />
  </svg>
);

/**
 * Horizontal Agraharam Muggu & Kanchi-jari border divider.
 */
export const MugguDivider: React.FC<{ label?: string }> = ({ label }) => (
  <div className="flex items-center gap-3 select-none" aria-hidden="true">
    <div className="flex-1 h-[1px]" style={{ background: 'linear-gradient(to right, transparent, var(--border-strong), var(--gold))' }} />
    <div className="flex items-center gap-1.5" style={{ color: 'var(--kumkum)' }}>
      <span className="inline-block w-1.5 h-1.5 rotate-45" style={{ backgroundColor: 'var(--pasupu)' }} />
      {label ? (
        <span className="text-[11px] font-semibold tracking-wide px-1 lang-te" style={{ color: 'var(--kumkum)' }}>
          {label}
        </span>
      ) : (
        <svg viewBox="0 0 28 14" className="w-7 h-3.5" fill="none">
          <path d="M2,7 L8,2 L14,7 L8,12 Z M14,7 L20,2 L26,7 L20,12 Z" stroke="var(--gold)" strokeWidth="1" />
          <circle cx="8" cy="7" r="1.3" fill="var(--kumkum)" />
          <circle cx="20" cy="7" r="1.3" fill="var(--kumkum)" />
          <circle cx="14" cy="7" r="1.6" fill="var(--toranam)" />
        </svg>
      )}
      <span className="inline-block w-1.5 h-1.5 rotate-45" style={{ backgroundColor: 'var(--pasupu)' }} />
    </div>
    <div className="flex-1 h-[1px]" style={{ background: 'linear-gradient(to left, transparent, var(--border-strong), var(--gold))' }} />
  </div>
);
