import React, { useRef } from 'react';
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

const PLANET_COLORS: Record<PlanetId, string> = {
  Sun: '#c2410c',
  Moon: '#2563eb',
  Mars: '#dc2626',
  Mercury: '#15803d',
  Jupiter: '#b45309',
  Venus: '#9333ea',
  Saturn: '#475569',
  Rahu: '#0f766e',
  Ketu: '#6b7280',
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

// Sign number placement in each North Indian house (centered safely away from diagonal edges)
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

// North Indian clickable polygons for each house (400x400)
const NORTH_HOUSE_POLYS: Record<number, string> = {
  1:  '200,8 300,104 200,200 100,104',
  2:  '8,8 200,8 100,104',
  3:  '8,8 100,104 8,200',
  4:  '8,200 100,104 200,200 100,296',
  5:  '8,200 100,296 8,392',
  6:  '8,392 100,296 200,392',
  7:  '100,296 200,200 300,296 200,392',
  8:  '200,392 300,296 392,392',
  9:  '392,392 300,296 392,200',
  10: '200,200 300,104 392,200 300,296',
  11: '392,200 300,104 392,8',
  12: '200,8 392,8 300,104',
};

function formatShortDeg(deg?: number): string {
  if (typeof deg !== 'number') return '';
  return `${Math.floor(deg)}°`;
}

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
    const cell = 96;
    const pad = 8;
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
            fill={isSelected ? 'var(--chart-highlight)' : isLagna ? 'rgba(217, 119, 6, 0.10)' : 'var(--chart-bg)'}
            stroke="var(--chart-stroke)"
            strokeWidth={isSelected ? 2.4 : 1.3}
          />
          {isLagna && (
            <>
              <line x1={x} y1={y + 18} x2={x + 18} y2={y} stroke="var(--saffron)" strokeWidth="1.6" />
              <line x1={x} y1={y + 24} x2={x + 24} y2={y} stroke="var(--saffron)" strokeWidth="1" opacity="0.7" />
              <text x={x + 5} y={y + 13} fontSize="9.5" fontWeight="700" fill="var(--saffron)">
                {LAGNA_ABBR[language]}
              </text>
            </>
          )}
          {/* Sign abbrev / SAV badge top right */}
          <text
            x={x + cell - 5}
            y={y + 12}
            fontSize="9"
            textAnchor="end"
            fill="var(--text-muted)"
            opacity="0.85"
          >
            {signLabel(language, s, true)}{typeof sav === 'number' ? ` · ${sav}` : ''}
          </text>

          {/* Arudha / Special badges bottom */}
          {badges.length > 0 && (
            <text
              x={x + 5}
              y={y + cell - 5}
              fontSize="8.5"
              fontWeight="600"
              fill="#0f766e"
            >
              {badges.join(' ')}
            </text>
          )}

          {/* Natal planets */}
          {(() => {
            const perRow = list.length > 4 ? 2 : list.length > 2 ? 2 : 1;
            const startY = list.length <= 2 ? y + 42 : y + 31;
            const lineH = list.length > 4 ? 14 : 16;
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
                  fontSize={compact ? 11 : list.length > 4 ? 10 : 11.5}
                  fontWeight="700"
                  fill={PLANET_COLORS[p.id]}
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
              fontSize="9"
              fontWeight="700"
              fill="#0369a1"
            >
              T:{tList.map((tp) => planetLabel(language, tp.id, true)).join(' ')}
            </text>
          )}
        </g>,
      );
    }

    // Center box
    return (
      <g>
        <rect
          x={pad + cell}
          y={pad + cell}
          width={cell * 2}
          height={cell * 2}
          fill="var(--chart-bg)"
          stroke="var(--chart-stroke)"
          strokeWidth="1.5"
        />
        <text
          x="200"
          y={subtitle ? 190 : 196}
          textAnchor="middle"
          fontSize="16"
          fontWeight="700"
          fill="var(--saffron)"
        >
          {title}
        </text>
        {subtitle && (
          <text
            x="200"
            y="212"
            textAnchor="middle"
            fontSize="11.5"
            fill="var(--text-muted)"
          >
            {subtitle}
          </text>
        )}
        <text
          x="200"
          y="232"
          textAnchor="middle"
          fontSize="10.5"
          fill="var(--text-muted)"
          opacity="0.85"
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
            fill={isSelected ? 'var(--chart-highlight)' : h === 1 ? 'rgba(217, 119, 6, 0.08)' : 'transparent'}
            stroke="transparent"
          />
          {/* Sign number (1..12) */}
          <text
            x={sx}
            y={sy}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="9.2"
            fontWeight="600"
            fill="var(--text-muted)"
          >
            {sign + 1}{typeof sav === 'number' ? `(${sav})` : ''}
          </text>

          {/* Planets inside house */}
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
                  fontSize={compact ? 10.5 : list.length >= 4 ? 10 : 11.5}
                  fontWeight="700"
                  fill={PLANET_COLORS[p.id]}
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
              fontSize="8.5"
              fontWeight="700"
              fill="#0369a1"
            >
              T:{tList.map((tp) => planetLabel(language, tp.id, true)).join(' ')}
            </text>
          )}
          {badges.length > 0 && (
            <text
              x={cx}
              y={cy - 24}
              textAnchor="middle"
              fontSize="8.2"
              fontWeight="700"
              fill="#0f766e"
            >
              {badges.join(' ')}
            </text>
          )}
        </g>,
      );
    }

    return (
      <g>
        <rect x="8" y="8" width="384" height="384" fill="var(--chart-bg)" stroke="var(--chart-stroke)" strokeWidth="2" />
        <line x1="8" y1="8" x2="392" y2="392" stroke="var(--chart-stroke)" strokeWidth="1.25" />
        <line x1="392" y1="8" x2="8" y2="392" stroke="var(--chart-stroke)" strokeWidth="1.25" />
        <polygon points="200,8 392,200 200,392 8,200" fill="none" stroke="var(--chart-stroke)" strokeWidth="1.4" />
        {houseNodes}
      </g>
    );
  };

  return (
    <div className="surface-card rounded-2xl p-2.5 sm:p-3 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-1.5 px-1">
        <div className="min-w-0">
          <div className="text-sm font-bold truncate" style={{ color: 'var(--saffron)' }}>
            {title}
          </div>
          {subtitle && (
            <div className="text-[11px] text-muted-theme truncate">{subtitle}</div>
          )}
        </div>
        {allowPngExport && (
          <button
            type="button"
            onClick={() => exportSvgElementAsPng(svgRef.current, `${title.replace(/\s+/g, '_')}_JyotishSutra`)}
            className="no-print shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border border-theme hover:opacity-80 transition cursor-pointer"
            title="Export chart as PNG"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PNG</span>
          </button>
        )}
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 400 400"
        className={`w-full h-auto block select-none ${language === 'te' ? 'lang-te' : language === 'hi' ? 'lang-hi' : ''}`}
        role="img"
        aria-label={title}
      >
        {style === 'south' ? renderSouth() : renderNorth()}
      </svg>
    </div>
  );
};
