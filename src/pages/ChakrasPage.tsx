import React, { useMemo, useState } from 'react';
import { HoroscopeChart } from '../engine/types';
import {
  buildSbcGrid,
  computeKotaChakra,
  computeKurmaChakra,
  computeSanghattaChakra,
  getNak28Index,
  getSbcVedhaTargets,
} from '../engine/chakras';
import { computeQuickSiderealLongitudes } from '../engine/ephemeris';
import { ALL_PLANETS } from '../engine/constants';
import { planetLabel, signLabel, t } from '../i18n/labels';
import { HelpTipBanner } from '../components/HelpTipBanner';
import { DateSelectInput } from '../components/DateSelectInput';
import { Compass, Shield, Sparkles } from 'lucide-react';

interface ChakrasPageProps {
  chart: HoroscopeChart;
  onOpenGuide?: () => void;
}

type ChakraTab = 'sbc' | 'kota' | 'sanghatta' | 'kurma';

export const ChakrasPage: React.FC<ChakrasPageProps> = ({ chart, onOpenGuide }) => {
  const lang = chart.preferences.language;
  const [sub, setSub] = useState<ChakraTab>('sbc');
  const [dateStr, setDateStr] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedNak28, setSelectedNak28] = useState<number>(() => getNak28Index(chart.planets.Moon.siderealLon));

  const transitDate = useMemo(() => new Date(`${dateStr}T12:00:00Z`), [dateStr]);
  const sbcCells = useMemo(() => buildSbcGrid(), []);
  const transitQuick = useMemo(
    () => computeQuickSiderealLongitudes(transitDate, chart.preferences.ayanamsha, chart.preferences.nodeType),
    [transitDate, chart.preferences.ayanamsha, chart.preferences.nodeType],
  );
  const transitByNak28 = useMemo(() => {
    const map: Record<number, string[]> = {};
    for (const p of ALL_PLANETS) {
      const idx = getNak28Index(transitQuick[p].lon);
      if (!map[idx]) map[idx] = [];
      map[idx].push(planetLabel(lang, p, true));
    }
    return map;
  }, [transitQuick, lang]);

  const vedha = useMemo(() => getSbcVedhaTargets(selectedNak28), [selectedNak28]);
  const kota = useMemo(() => computeKotaChakra(chart, transitDate), [chart, transitDate]);
  const sanghatta = useMemo(() => computeSanghattaChakra(chart, transitDate), [chart, transitDate]);
  const kurma = useMemo(() => computeKurmaChakra(chart, transitDate), [chart, transitDate]);

  return (
    <div className="space-y-4">
      {onOpenGuide && (
        <HelpTipBanner lang={lang} text={t(lang, 'learnTermHelp')} onOpenGuide={onOpenGuide} />
      )}

      <div className="surface-card rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {([
            ['sbc', 'Sarvato Bhadra (SBC)'],
            ['kota', 'Kota Chakra'],
            ['sanghatta', 'Sanghatta'],
            ['kurma', 'Kurma (Directions)'],
          ] as Array<[ChakraTab, string]>).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSub(id)}
              className={`px-3 py-1.5 rounded-xl font-semibold border cursor-pointer ${
                sub === id ? 'bg-maroon text-amber-50 border-maroon' : 'surface-muted border-theme'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <DateSelectInput
          value={dateStr}
          onChange={setDateStr}
          language={lang}
          compact
          ariaLabelPrefix="Chakra transit date"
          className="w-full sm:w-auto sm:min-w-[210px]"
        />
      </div>

      {/* 1. SARVATO BHADRA CHAKRA (9x9) */}
      {sub === 'sbc' && (
        <div className="surface-card rounded-2xl p-3 sm:p-4 space-y-2.5">
          <div className="text-xs text-muted-theme">
            Tap any outer Nakshatra cell to illuminate its classical <strong>Vedha</strong> (Front = blue, Diagonal = amber). Live transit planets appear inside cells.
          </div>
          <div className="overflow-x-auto">
            <div className="grid grid-cols-9 gap-0.5 min-w-[540px] max-w-[680px] mx-auto">
              {Array.from({ length: 81 }, (_, i) => {
                const r = Math.floor(i / 9);
                const c = i % 9;
                const cell = sbcCells.find((x) => x.row === r && x.col === c)!;
                const isSelected = cell.nakIdx28 !== undefined && cell.nakIdx28 === selectedNak28;
                const isFront = cell.nakIdx28 !== undefined && vedha.front.includes(cell.nakIdx28);
                const isDiag = cell.nakIdx28 !== undefined && (vedha.left.includes(cell.nakIdx28) || vedha.right.includes(cell.nakIdx28));
                const tPlanets = cell.nakIdx28 !== undefined ? transitByNak28[cell.nakIdx28] || [] : [];

                return (
                  <button
                    key={i}
                    type="button"
                    disabled={cell.nakIdx28 === undefined}
                    onClick={() => cell.nakIdx28 !== undefined && setSelectedNak28(cell.nakIdx28)}
                    className={`aspect-square rounded-md border p-0.5 flex flex-col items-center justify-center text-center leading-tight transition ${
                      isSelected
                        ? 'bg-maroon text-amber-50 border-maroon font-bold cursor-pointer'
                        : isFront
                          ? 'bg-sky-500/20 border-sky-500/50 cursor-pointer'
                          : isDiag
                            ? 'bg-amber-500/20 border-amber-500/50 cursor-pointer'
                            : cell.kind === 'rashi'
                              ? 'surface-muted border-theme font-bold text-[10px]'
                              : cell.kind === 'nakshatra'
                                ? 'surface-card border-theme hover:border-amber-500 cursor-pointer'
                                : 'surface-muted/60 border-theme text-muted-theme'
                    }`}
                  >
                    <span className="text-[8.5px] sm:text-[9px] truncate w-full">{cell.label}</span>
                    {tPlanets.length > 0 && (
                      <span className="text-[8px] font-black text-emerald-700 dark:text-emerald-300 mt-0.5">
                        {tPlanets.join(' ')}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 2. KOTA CHAKRA */}
      {sub === 'kota' && (
        <div className="space-y-3">
          <div className="surface-muted rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" style={{ color: 'var(--saffron)' }} />
              <span>Kota Swami: <strong>{kota.swami}</strong> · Kota Pala: <strong>{kota.pala}</strong></span>
            </div>
            <span className={`px-3 py-1 rounded-full font-bold ${
              kota.verdict === 'Protected'
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : kota.verdict === 'Vulnerable'
                  ? 'bg-red-500/15 text-red-700 dark:text-red-300'
                  : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
            }`}>
              Fort Status: {kota.verdict}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(['Stambha', 'Madhya', 'Prakara', 'Bahya'] as const).map((zone) => {
              const desc = {
                Stambha: 'Innermost Pillar (highest sensitivity)',
                Madhya: 'Middle Courtyard (core strength)',
                Prakara: 'Fortress Wall (boundary protection)',
                Bahya: 'Outer Field (external activity)',
              }[zone];
              return (
                <div key={zone} className="surface-card rounded-2xl p-4 space-y-2">
                  <div className="flex justify-between text-xs">
                    <strong style={{ color: 'var(--saffron)' }}>{zone}</strong>
                    <span className="text-[11px] text-muted-theme">{desc}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    {kota.zones[zone].map((item) => (
                      <div key={item.nakIdx} className="surface-muted rounded-lg px-2 py-1.5 flex items-center justify-between gap-1">
                        <span className="truncate">{item.name}</span>
                        {item.planets.length > 0 && (
                          <span className="font-bold text-amber-700 dark:text-amber-300 shrink-0">
                            {item.planets.map((p) => planetLabel(lang, p, true)).join(' ')}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. SANGHATTA CHAKRA */}
      {sub === 'sanghatta' && (
        <div className="surface-card rounded-2xl overflow-hidden">
          <div className="px-4 py-2.5 border-b border-theme text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
            <Sparkles className="w-4 h-4" />
            Sanghatta Rashi Piercing Aspects onto Natal Moon ({signLabel(lang, chart.moonSign)}) & Lagna ({signLabel(lang, chart.lagnaSign)})
          </div>
          {sanghatta.length === 0 ? (
            <div className="p-6 text-center text-xs text-muted-theme">No direct piercing aspects on this date.</div>
          ) : (
            <div className="divide-y divide-[var(--border-main)] text-xs">
              {sanghatta.map((h, i) => (
                <div key={i} className="px-4 py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <strong>{planetLabel(lang, h.planet)}</strong> ({signLabel(lang, h.rashi)})
                    <span className="mx-1.5 text-muted-theme">→</span>
                    <strong>{h.target}</strong>
                  </div>
                  <span className="px-2 py-0.5 rounded-full surface-muted border border-theme text-[10px] font-bold">
                    {h.kind}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. KURMA CHAKRA */}
      {sub === 'kurma' && (
        <div className="space-y-3">
          <div className="surface-muted rounded-xl p-3 text-xs flex items-center gap-2">
            <Compass className="w-4 h-4" style={{ color: 'var(--saffron)' }} />
            <span>9 classical directions of the Tortoise (Kurma) from Ujjain with live planetary transits on {dateStr}.</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {kurma.map((k) => (
              <div key={k.dir} className="surface-card rounded-2xl p-3.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <strong className="text-sm" style={{ color: 'var(--saffron)' }}>{k.dir}</strong>
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    {k.planets.length ? k.planets.map((p) => planetLabel(lang, p, true)).join(', ') : 'Clear'}
                  </span>
                </div>
                <div className="text-[11px] text-muted-theme">{k.nakshatras.join(' · ')}</div>
                <div className="text-[11px]"><strong>India:</strong> {k.regionIndia}</div>
                <div className="text-[11px] text-muted-theme"><strong>World:</strong> {k.regionWorld}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
