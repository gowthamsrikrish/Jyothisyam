import React, { useId, useRef } from 'react';
import { ChartStyle, LanguageCode, PlanetId, SignIndex } from '../engine/types';
import { LAGNA_ABBR, planetLabel, signLabel } from '../i18n/labels';
import { Download } from 'lucide-react';
import { exportSvgElementAsPng } from '../utils/export';

export interface ChartPlanetItem {
  id: PlanetId;
  sign: SignIndex;
  house: number;
  deg?: number;
  isRetrograde?: boolean;
  isCombust?: boolean;
  isVargottama?: boolean;
  isTransit?: boolean;
}

interface ChartSvgProps {
  title: string;
  subtitle?: string;
  style: ChartStyle;
  language: LanguageCode;
  lagnaSign: SignIndex;
  planets: ChartPlanetItem[];
  transitPlanets?: ChartPlanetItem[];
  savBySign?: number[];
  badgesBySign?: Record<number, string[]>;
  showDegrees?: boolean;
  showRetro?: boolean;
  compact?: boolean;
  allowPngExport?: boolean;
  selectedHouse?: number | null;
  onSelectHouse?: (house: number, sign: SignIndex) => void;
}

// Traditional mineral-ink planet palette (high legibility on parchment & obsidian)
const PLANET_COLORS: Record<PlanetId, string> = {
  Sun: '#b9380c',
  Moon: '#264b8a',
  Mars: '#a61c22',
  Mercury: '#1b5e38',
  Jupiter: '#9c6508',
  Venus: '#7c2d6e',
  Saturn: '#3b4a62',
  Rahu: '#115e59',
  Ketu: '#6e523a',
};

// South Indian grid fixed sign positions: [col 0..3, row 0..3]
const SOUTH_SIGN_POS: Record<number, [number, number]> = {
  11: [0, 0], 0: [1, 0], 1: [2, 0], 2: [3, 0],
  10: [0, 1],                       3: [3, 1],
  9:  [0, 2],                       4: [3, 2],
  8:  [0, 3], 7: [1, 3], 6: [2, 3], 5: [3, 3],
};

// North Indian diamond chart house anchor centers (400x400 coordinate space)
const NORTH_HOUSE_CENTER: Record<number, [number, number]> = {
  1:  [200, 102],
  2:  [105, 50],
  3:  [48, 105],
  4:  [105, 200],
  5:  [48, 295],
  6:  [105, 350],
  7:  [200, 298],
  8:  [295, 350],
  9:  [352, 295],
  10: [295, 200],
  11: [352, 105],
  12: [295, 50],
};

const NORTH_SIGN_LABEL_POS: Record<number, [number, number]> = {
  1:  [200, 174],
  2:  [105, 82],
  3:  [74, 105],
  4:  [162, 200],
  5:  [74, 296],
  6:  [105, 322],
  7:  [200, 232],
  8:  [295, 322],
  9:  [326, 296],
  10: [238, 200],
  11: [326, 105],
  12: [295, 82],
};

const NORTH_HOUSE_POLYS: Record<number, string> = {
  1:  '200,12 296,106 200,200 104,106',
  2:  '12,12 200,12 104,106',
  3:  '12,12 104,106 12,200',
  4:  '12,200 104,106 200,200 104,294',
  5:  '12,200 104,294 12,388',
  6:  '12,388 104,294 200,388',
  7:  '104,294 200,200 296,294 200,388',
  8:  '200,388 296,294 388,388',
  9:  '388,388 296,294 388,200',
  10: '200,200 296,106 388,200 296,294',
  11: '388,200 296,106 388,12',
  12: '200,12 388,12 296,106',
};

function formatShortDeg(deg?: number): string {
  if (typeof deg !== 'number') return '';
  return `${Math.floor(deg)}°`;
}

// Corner diamond flourish for heirloom Patrika frame
const CornerFlourish = () => (
  <g fill="var(--gold)" opacity="0.72">
    <polygon points="8,4 11,8 8,12 5,8" />
    <polygon points="392,4 395,8 392,12 389,8" />
    <polygon points="8,388 11,392 8,396 5,392" />
    <polygon points="392,388 395,392 392,396 389,392" />
  </g>
);

export const ChartSvg: React.FC<ChartSvgProps> = ({
  title,
  subtitle,
  style,
  language,
  lagnaSign,
  planets,
  transitPlanets,
  savBySign,
  badgesBySign,
  showDegrees = true,
  showRetro = true,
  compact = false,
  allowPngExport = true,
  selectedHouse,
  onSelectHouse,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const gradId = `patrikaGrad_${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const planetsBySign: Record<number, ChartPlanetItem[]> = {};
  for (const p of planets) {
    if (!planetsBySign[p.sign]) planetsBySign[p.sign] = [];
    planetsBySign[p.sign].push(p);
  }
  const transitsBySign: Record<number, ChartPlanetItem[]> = {};
  if (transitPlanets) {
    for (const tp of transitPlanets) {
      if (!transitsBySign[tp.sign]) transitsBySign[tp.sign] = [];
      transitsBySign[tp.sign].push(tp);
    }
  }

  const formatItem = (p: ChartPlanetItem) => {
    const abbr = planetLabel(language, p.id, true);
    const marks = [
      showRetro && p.isRetrograde && p.id !== 'Rahu' && p.id !== 'Ketu' ? '(R)' : '',
      p.isCombust ? '^' : '',
      p.isVargottama ? '*' : '',
    ].join('');
    const degStr = showDegrees && !compact && typeof p.deg === 'number' ? ` ${formatShortDeg(p.deg)}` : '';
    return `${abbr}${marks}${degStr}`;
  };

  const renderSouth = () => {
    const cell = 94;
    const pad = 12;
    const cells: React.ReactNode[] = [];

    for (let s = 0; s < 12; s++) {
      const [col, row] = SOUTH_SIGN_POS[s];
      const x = pad + col * cell;
      const y = pad + row * cell;
      const houseNum = (((s - lagnaSign) % 12) + 12) % 12 + 1;
      const isLagna = s === lagnaSign;
      const isSelected = selectedHouse === houseNum;
      const list = planetsBySign[s] || [];
      const tList = transitsBySign[s] || [];
      const badges = badgesBySign?.[s] || [];
      const sav = savBySign?.[s];

      cells.push(
        <g
          key={s}
          onClick={() => onSelectHouse?.(houseNum, s as SignIndex)}
          className={onSelectHouse ? 'cursor-pointer' : ''}
        >
          <rect
            x={x}
            y={y}
            width={cell}
            height={cell}
            fill={isSelected ? 'var(--chart-highlight)' : isLagna ? 'rgba(169, 121, 26, 0.10)' : 'transparent'}
            stroke="var(--chart-stroke-soft)"
            strokeWidth={isSelected ? 2 : 1.05}
          />
          {isLagna && (
            <>
              <line x1={x} y1={y + 18} x2={x + 18} y2={y} stroke="var(--saffron)" strokeWidth="1.5" />
              <line x1={x} y1={y + 23} x2={x + 23} y2={y} stroke="var(--gold)" strokeWidth="0.9" opacity="0.7" />
              <text x={x + 5} y={y + 12.5} fontSize="8.8" fontWeight="700" fill="var(--saffron)">
                {LAGNA_ABBR[language]}
              </text>
            </>
          )}
          {/* Sign abbrev / SAV badge top right */}
          <text
            x={x + cell - 5}
            y={y + 12}
            fontSize="8.6"
            fontWeight="600"
            textAnchor="end"
            fill="var(--text-muted)"
            opacity="0.82"
          >
            {signLabel(language, s, true)}{typeof sav === 'number' ? ` · ${sav}` : ''}
          </text>

          {/* Arudha / Special badges bottom */}
          {badges.length > 0 && (
            <text
              x={x + 5}
              y={y + cell - 5}
              fontSize="8.2"
              fontWeight="700"
              fill="var(--badge-arudha)"
            >
              {badges.join(' ')}
            </text>
          )}

          {/* Natal planets */}
          {(() => {
            const perRow = list.length > 2 ? 2 : 1;
            const startY = list.length <= 2 ? y + 41 : y + 31;
            const lineH = list.length > 4 ? 13.5 : 15.5;
            return list.map((p, idx) => {
              const rIdx = perRow === 1 ? idx : Math.floor(idx / 2);
              const cIdx = perRow === 1 ? 0 : idx % 2;
              const px = perRow === 1 ? x + cell / 2 : x + (cIdx === 0 ? cell * 0.28 : cell * 0.72);
              const py = startY + rIdx * lineH;
              return (
                <text
                  key={p.id}
                  x={px}
                  y={py}
                  textAnchor="middle"
                  fontSize={compact ? 10.5 : list.length > 4 ? 9.8 : 11.2}
                  fontWeight="700"
                  fill={PLANET_COLORS[p.id]}
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {formatItem(p)}
                </text>
              );
            });
          })()}

          {/* Transit overlay planets */}
          {tList.length > 0 && (
            <text
              x={x + cell / 2}
              y={y + cell - (badges.length > 0 ? 15 : 8)}
              textAnchor="middle"
              fontSize="8.6"
              fontWeight="700"
              fill="var(--badge-transit)"
            >
              T:{tList.map((tp) => planetLabel(language, tp.id, true)).join(' ')}
            </text>
          )}
        </g>,
      );
    }

    // Center manuscript medallion
    return (
      <g>
        <rect
          x={pad}
          y={pad}
          width={cell * 4}
          height={cell * 4}
          fill={`url(#${gradId})`}
          stroke="var(--chart-stroke)"
          strokeWidth="1.8"
        />
        <rect
          x={pad + cell}
          y={pad + cell}
          width={cell * 2}
          height={cell * 2}
          fill="var(--chart-bg)"
          fillOpacity="0.65"
          stroke="var(--chart-stroke)"
          strokeWidth="1.35"
        />
        {/* Delicate ornamental lotus-compass ring in center */}
        <circle cx="200" cy="200" r="80" fill="none" stroke="var(--gold)" strokeWidth="0.65" opacity="0.34" strokeDasharray="3 4" />
        <circle cx="200" cy="200" r="74" fill="none" stroke="var(--chart-stroke-soft)" strokeWidth="0.6" opacity="0.45" />
        {/* Tiny cardinal ticks */}
        <line x1="200" y1="115" x2="200" y2="123" stroke="var(--gold)" strokeWidth="0.9" opacity="0.55" />
        <line x1="200" y1="277" x2="200" y2="285" stroke="var(--gold)" strokeWidth="0.9" opacity="0.55" />
        <line x1="115" y1="200" x2="123" y2="200" stroke="var(--gold)" strokeWidth="0.9" opacity="0.55" />
        <line x1="277" y1="200" x2="285" y2="200" stroke="var(--gold)" strokeWidth="0.9" opacity="0.55" />

        <text
          x="200"
          y={subtitle ? 184 : 196}
          textAnchor="middle"
          fontSize="18"
          fontWeight="700"
          fill="var(--saffron)"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          {title}
        </text>
        {/* Subtle brass rule under title */}
        <line x1="164" y1={subtitle ? 194 : 204} x2="236" y2={subtitle ? 194 : 204} stroke="var(--gold)" strokeWidth="0.8" opacity="0.55" />
        <polygon points="200,191.5 202.5,194 200,196.5 197.5,194" fill="var(--gold)" opacity="0.7" transform={subtitle ? undefined : 'translate(0, 10)'} />

        {subtitle && (
          <text
            x="200"
            y="214"
            textAnchor="middle"
            fontSize={subtitle.length > 26 ? '8.0' : '9.2'}
            fill="var(--text-muted)"
          >
            {subtitle.length > 34 ? `${subtitle.slice(0, 32)}…` : subtitle}
          </text>
        )}
        <text
          x="200"
          y="233"
          textAnchor="middle"
          fontSize="9.6"
          fontWeight="600"
          fill="var(--text-muted)"
          opacity="0.92"
        >
          {signLabel(language, lagnaSign)} {LAGNA_ABBR[language]}
        </text>
        {cells}
      </g>
    );
  };

  const renderNorth = () => {
    const houseNodes: React.ReactNode[] = [];
    for (let h = 1; h <= 12; h++) {
      const sign = ((lagnaSign + h - 1) % 12) as SignIndex;
      const list = planetsBySign[sign] || [];
      const tList = transitsBySign[sign] || [];
      const badges = badgesBySign?.[sign] || [];
      const sav = savBySign?.[sign];
      const [cx, cy] = NORTH_HOUSE_CENTER[h];
      const [sx, sy] = NORTH_SIGN_LABEL_POS[h];
      const isSelected = selectedHouse === h;

      houseNodes.push(
        <g
          key={h}
          onClick={() => onSelectHouse?.(h, sign)}
          className={onSelectHouse ? 'cursor-pointer' : ''}
        >
          <polygon
            points={NORTH_HOUSE_POLYS[h]}
            fill={isSelected ? 'var(--chart-highlight)' : h === 1 ? 'rgba(169, 121, 26, 0.085)' : 'transparent'}
            stroke="transparent"
          />
          <text
            x={sx}
            y={sy}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="9"
            fontWeight="600"
            fill="var(--text-muted)"
          >
            {sign + 1}{typeof sav === 'number' ? `(${sav})` : ''}
          </text>

          {(() => {
            const perRow = list.length >= 4 ? 2 : 1;
            const totalRows = Math.ceil(list.length / perRow);
            const lh = compact ? 13 : 14;
            const startY = cy - ((totalRows - 1) * lh) / 2;
            return list.map((p, idx) => {
              const rIdx = Math.floor(idx / perRow);
              const cIdx = idx % perRow;
              const px = perRow === 1 ? cx : cx + (cIdx === 0 ? -24 : 24);
              const py = startY + rIdx * lh;
              return (
                <text
                  key={p.id}
                  x={px}
                  y={py}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={compact ? 10.2 : list.length >= 4 ? 9.8 : 11.2}
                  fontWeight="700"
                  fill={PLANET_COLORS[p.id]}
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {formatItem(p)}
                </text>
              );
            });
          })()}

          {tList.length > 0 && (
            <text
              x={cx}
              y={cy + 26}
              textAnchor="middle"
              fontSize="8.3"
              fontWeight="700"
              fill="var(--badge-transit)"
            >
              T:{tList.map((tp) => planetLabel(language, tp.id, true)).join(' ')}
            </text>
          )}
          {badges.length > 0 && (
            <text
              x={cx}
              y={cy - 24}
              textAnchor="middle"
              fontSize="8"
              fontWeight="700"
              fill="var(--badge-arudha)"
            >
              {badges.join(' ')}
            </text>
          )}
        </g>,
      );
    }

    return (
      <g>
        <rect x="12" y="12" width="376" height="376" fill={`url(#${gradId})`} stroke="var(--chart-stroke)" strokeWidth="1.8" />
        <line x1="12" y1="12" x2="388" y2="388" stroke="var(--chart-stroke-soft)" strokeWidth="1.15" />
        <line x1="388" y1="12" x2="12" y2="388" stroke="var(--chart-stroke-soft)" strokeWidth="1.15" />
        <polygon points="200,12 388,200 200,388 12,200" fill="none" stroke="var(--chart-stroke)" strokeWidth="1.35" />
        <circle cx="200" cy="200" r="3" fill="var(--gold)" opacity="0.65" />
        {houseNodes}
      </g>
    );
  };

  return (
    <div className="surface-card jari-top rounded-2xl p-3 sm:p-3.5 transition hover:border-[var(--border-strong)]">
      <div className="flex items-start justify-between gap-2 mb-2 px-0.5">
        <div className="min-w-0">
          <div className="font-display text-lg font-bold leading-tight truncate" style={{ color: 'var(--saffron)' }}>
            {title}
          </div>
          {subtitle && (
            <div className="text-[11px] text-muted-theme truncate mt-0.5">{subtitle}</div>
          )}
        </div>
        {allowPngExport && (
          <button
            type="button"
            onClick={() => exportSvgElementAsPng(svgRef.current, `${title.replace(/\s+/g, '_')}_JyotishSutra`)}
            className="no-print shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border border-theme surface-muted hover:border-[var(--border-strong)] transition cursor-pointer"
            title="Export chart as PNG"
          >
            <Download className="w-3 h-3" />
            <span>PNG</span>
          </button>
        )}
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 400 400"
        className={`w-full h-auto block select-none rounded-lg ${language === 'te' ? 'lang-te' : language === 'hi' ? 'lang-hi' : ''}`}
        role="img"
        aria-label={title}
      >
        <defs>
          <radialGradient id={gradId} cx="50%" cy="48%" r="65%">
            <stop offset="0%" stopColor="var(--chart-bg)" />
            <stop offset="100%" stopColor="var(--chart-bg-edge)" />
          </radialGradient>
        </defs>
        {/* Outer double-ruled brass manuscript frame */}
        <rect x="8" y="8" width="384" height="384" fill="none" stroke="var(--gold)" strokeWidth="1.2" opacity="0.6" />
        <CornerFlourish />
        {style === 'south' ? renderSouth() : renderNorth()}
      </svg>
    </div>
  );
};
