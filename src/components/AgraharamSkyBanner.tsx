import React, { useMemo, useState } from 'react';
import { HoroscopeChart, LanguageCode, SkyMood } from '../engine/types';
import {
  SKY_PALETTES,
  computeMoonPhaseFromTithi,
  getNakshatraConstellation,
  resolveSkyMood,
} from '../utils/skyHelpers';
import { SKY_MOOD_LABELS, SIMPLE_UI, pickText } from '../i18n/simpleLifeCopy';
import { TITHI_NAMES, nakshatraLabel, signLabel } from '../i18n/labels';
import { CalendarHeart, Flame, HeartHandshake, Moon, Sparkles, Sun, Sunrise, Sunset } from 'lucide-react';

export type SkySolarStatus = 'calculated' | 'polar_day' | 'polar_night' | 'unavailable';

interface AgraharamSkyBannerProps {
  chart: HoroscopeChart;
  todayPanchang?: {
    tithiIndex: number;
    nakshatraIndex: number;
    sunriseUTC: Date | null;
    sunsetUTC: Date | null;
    solarStatus?: SkySolarStatus;
    lastUpdated?: string;
  };
  lastUpdated?: string;
  skyMood: SkyMood;
  onChangeSkyMood: (mood: SkyMood) => void;
  onNavigate: (tab: 'myLife' | 'dailyPanchang' | 'muhurtham' | 'compatibility') => void;
  compact?: boolean;
}

const MOOD_ORDER: SkyMood[] = ['auto', 'dawn', 'noon', 'dusk', 'night'];

const MOOD_ICONS: Record<SkyMood, React.ReactNode> = {
  auto: <Sparkles className="w-3 h-3" aria-hidden="true" />,
  dawn: <Sunrise className="w-3 h-3" aria-hidden="true" />,
  noon: <Sun className="w-3 h-3" aria-hidden="true" />,
  dusk: <Sunset className="w-3 h-3" aria-hidden="true" />,
  night: <Moon className="w-3 h-3" aria-hidden="true" />,
};

const BG_STARS = [
  { x: 64, y: 26, r: 1.2, d: '0s' },
  { x: 118, y: 52, r: 0.9, d: '0.8s' },
  { x: 196, y: 22, r: 1.3, d: '1.4s' },
  { x: 256, y: 68, r: 0.9, d: '0.4s' },
  { x: 318, y: 34, r: 1.1, d: '1.9s' },
  { x: 422, y: 24, r: 1.0, d: '0.6s' },
  { x: 512, y: 42, r: 1.2, d: '1.2s' },
  { x: 582, y: 18, r: 0.9, d: '2.1s' },
  { x: 642, y: 62, r: 1.1, d: '0.3s' },
  { x: 834, y: 26, r: 1.2, d: '1.6s' },
  { x: 896, y: 56, r: 1.0, d: '0.9s' },
  { x: 928, y: 30, r: 0.8, d: '2.3s' },
];

export const AgraharamSkyBanner: React.FC<AgraharamSkyBannerProps> = ({
  chart,
  todayPanchang,
  lastUpdated,
  skyMood,
  onChangeSkyMood,
  onNavigate,
  compact = false,
}) => {
  const lang: LanguageCode = chart.preferences.language;
  const ui = SIMPLE_UI[lang];
  const [moodMenuOpen, setMoodMenuOpen] = useState(false);

  const livePanchang = todayPanchang ?? chart.panchang;
  const liveLastUpdated = lastUpdated ?? todayPanchang?.lastUpdated;
  const liveSolarStatus: SkySolarStatus =
    todayPanchang?.solarStatus ??
    (chart.panchang as { solarStatus?: SkySolarStatus }).solarStatus ??
    'calculated';

  const resolvedMood = useMemo(() => {
    if (skyMood !== 'auto') return skyMood;
    if (liveSolarStatus === 'polar_day') return 'noon';
    if (liveSolarStatus === 'polar_night') return 'night';
    if (livePanchang.sunriseUTC && livePanchang.sunsetUTC) {
      return resolveSkyMood(skyMood, new Date(), livePanchang.sunriseUTC, livePanchang.sunsetUTC);
    }
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 8) return 'dawn';
    if (hour >= 8 && hour < 17) return 'noon';
    if (hour >= 17 && hour < 20) return 'dusk';
    return 'night';
  }, [skyMood, liveSolarStatus, livePanchang.sunriseUTC, livePanchang.sunsetUTC, liveLastUpdated]);
  const pal = SKY_PALETTES[resolvedMood];

  const moonPhase = useMemo(
    () => computeMoonPhaseFromTithi(livePanchang.tithiIndex),
    [livePanchang.tithiIndex],
  );
  const constellation = useMemo(
    () => getNakshatraConstellation(livePanchang.nakshatraIndex),
    [livePanchang.nakshatraIndex],
  );

  // Position Sun & Moon with generous clearance from top edge, floating pills & mobile frame
  const sunPos =
    resolvedMood === 'dawn'
      ? { cx: 176, cy: 126 }
      : resolvedMood === 'noon'
        ? { cx: 486, cy: 76 }
        : resolvedMood === 'dusk'
          ? { cx: 744, cy: 126 }
          : { cx: 880, cy: 185 };

  const moonPos =
    resolvedMood === 'night'
      ? { cx: 650, cy: 78 }
      : resolvedMood === 'dusk'
        ? { cx: 188, cy: 78 }
        : resolvedMood === 'dawn'
          ? { cx: 668, cy: 78 }
          : { cx: 678, cy: 82 };

  // Crescent/gibbous shadow offset inside moon disc (r=18)
  const r = 18;
  const shadowOffset = moonPhase.isWaxing
    ? -(moonPhase.illumination * r * 1.95)
    : moonPhase.illumination * r * 1.95;

  const firstName = chart.birth.name.split(' ')[0] || chart.birth.name;
  const rashiTxt = signLabel(lang, chart.moonSign);
  const nakTxt = nakshatraLabel(lang, chart.planets.Moon.nakshatraIndex);
  const todayTithiTxt = TITHI_NAMES[lang][livePanchang.tithiIndex];
  const todayNakTxt = nakshatraLabel(lang, livePanchang.nakshatraIndex);

  return (
    <section
      className={`relative rounded-2xl overflow-hidden border shadow-md select-none ${
        compact ? 'min-h-[118px]' : ''
      }`}
      style={{ borderColor: 'var(--border-strong)' }}
      aria-label="Interactive Telugu Agraharam and live astronomical sky"
    >
      {/* Floating top-left greeting badge */}
      <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5">
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-bold backdrop-blur-md shadow-xs"
          style={{
            backgroundColor: 'rgba(20, 14, 18, 0.52)',
            color: '#fff4dc',
            border: '1px solid rgba(230, 184, 76, 0.45)',
          }}
        >
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-300" aria-hidden="true" />
          <span className="lang-te">{ui.heroGreeting}</span>
        </span>
      </div>

      {/* Floating top-right Sky Mood Switcher (echoing MayaBazaar "Change mood" pill) */}
      <div className="absolute top-2.5 right-2.5 z-20 flex flex-col items-end">
        <button
          type="button"
          onClick={() => setMoodMenuOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 min-h-[30px] px-2.5 py-1 rounded-full text-[10.5px] font-bold backdrop-blur-md shadow-sm cursor-pointer transition hover:brightness-110"
          style={{
            backgroundColor: 'rgba(20, 14, 18, 0.62)',
            color: '#fff4dc',
            border: '1px solid rgba(230, 184, 76, 0.55)',
          }}
          aria-expanded={moodMenuOpen}
          aria-label="Change sky time of day mood"
          title={liveLastUpdated ? `Sky refreshed at ${liveLastUpdated}` : 'Change sky time of day mood'}
        >
          {MOOD_ICONS[skyMood]}
          <span>{pickText(lang, SKY_MOOD_LABELS[skyMood])}</span>
          {liveLastUpdated && (
            <span className="hidden sm:inline opacity-65 text-[9.5px] font-mono tabular-nums">
              {liveLastUpdated}
            </span>
          )}
          <span className="opacity-70 text-[9px]">▾</span>
        </button>

        {moodMenuOpen && (
          <div
            className="mt-1.5 rounded-xl p-1 flex flex-wrap justify-end gap-1 backdrop-blur-md shadow-lg max-w-[260px]"
            style={{
              backgroundColor: 'rgba(20, 14, 18, 0.88)',
              border: '1px solid rgba(230, 184, 76, 0.45)',
            }}
            role="menu"
          >
            {MOOD_ORDER.map((m) => (
              <button
                key={m}
                type="button"
                role="menuitem"
                onClick={() => {
                  onChangeSkyMood(m);
                  setMoodMenuOpen(false);
                }}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-semibold cursor-pointer transition ${
                  skyMood === m
                    ? 'bg-amber-400 text-stone-950'
                    : 'text-amber-50 hover:bg-white/15'
                }`}
              >
                {MOOD_ICONS[m]}
                <span>{pickText(lang, SKY_MOOD_LABELS[m])}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main 100% Offline Animated Telugu Agraharam + Live Astronomical Sky SVG
          Outer gradient div guarantees seamless full-bleed sky while preserveAspectRatio="xMidYMax meet"
          keeps gopuram, signboard, deepam, lotus pond, Moon & constellation 100% uncropped on every screen */}
      <div
        className="w-full relative"
        style={{
          background: `linear-gradient(180deg, ${pal.top} 0%, ${pal.mid} 56%, ${pal.horizon} 100%)`,
        }}
      >
      <svg
        viewBox="0 0 960 258"
        preserveAspectRatio="xMidYMax meet"
        className={`w-full block ${compact ? 'h-[126px] sm:h-[154px]' : 'h-[168px] sm:h-[228px] lg:h-[258px]'}`}
      >
        <defs>
          <linearGradient id="agSkyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.top} />
            <stop offset="56%" stopColor={pal.mid} />
            <stop offset="100%" stopColor={pal.horizon} />
          </linearGradient>
          <radialGradient id="agSunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff4b8" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#f5a638" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#f5a638" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="agDeepamGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffdb6e" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#e8832a" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#e8832a" stopOpacity="0" />
          </radialGradient>
          <mask id="agMoonPhaseMask">
            <rect x={moonPos.cx - r - 4} y={moonPos.cy - r - 4} width={r * 2 + 8} height={r * 2 + 8} fill="#000" />
            <circle cx={moonPos.cx} cy={moonPos.cy} r={r} fill="#fff" />
            {moonPhase.illumination < 0.96 && (
              <circle cx={moonPos.cx + shadowOffset} cy={moonPos.cy} r={r * 1.02} fill="#000" />
            )}
          </mask>
        </defs>

        {/* 1. Sky backdrop */}
        <rect x="0" y="0" width="960" height="258" fill="url(#agSkyGrad)" />

        {/* 2. Twinkling background stars (visible Dawn/Dusk/Night) */}
        {pal.starOpacity > 0 && (
          <g opacity={pal.starOpacity}>
            {BG_STARS.map((s, idx) => (
              <circle
                key={idx}
                cx={s.x}
                cy={s.y}
                r={s.r}
                fill="#fff6d6"
                className="ag-twinkle"
                style={{ animationDelay: s.d }}
              />
            ))}
          </g>
        )}

        {/* 3. Live Nakshatra Constellation in upper-middle sky (clears top edge & floating pills) */}
        <g opacity={Math.max(0.42, pal.starOpacity)} transform="translate(300, 42)">
          {constellation.edges.map(([a, b], i) => {
            const sa = constellation.stars[a];
            const sb = constellation.stars[b];
            return (
              <line
                key={i}
                x1={sa.x * 165}
                y1={sa.y * 44}
                x2={sb.x * 165}
                y2={sb.y * 44}
                stroke={resolvedMood === 'noon' ? pal.textColor : '#ffe399'}
                strokeWidth="0.95"
                strokeDasharray="2 2.5"
                opacity={resolvedMood === 'noon' ? '0.45' : '0.78'}
              />
            );
          })}
          {constellation.stars.map((s, i) => (
            <circle
              key={i}
              cx={s.x * 165}
              cy={s.y * 44}
              r={s.r}
              fill={resolvedMood === 'noon' ? '#ffffff' : '#fff7db'}
              stroke={resolvedMood === 'noon' ? pal.textColor : 'none'}
              strokeWidth={resolvedMood === 'noon' ? '0.4' : '0'}
              className="ag-twinkle"
              style={{ animationDelay: `${i * 0.45}s` }}
            />
          ))}
          <text
            x="82"
            y="58"
            textAnchor="middle"
            fill={resolvedMood === 'noon' ? '#132436' : pal.subTextColor}
            fontSize="10.5"
            fontWeight="700"
            opacity="0.95"
          >
            ★ {todayNakTxt}
          </text>
        </g>

        {/* 4. Sun with warm corona */}
        {pal.sunOpacity > 0 && (
          <g opacity={pal.sunOpacity}>
            <circle cx={sunPos.cx} cy={sunPos.cy} r="58" fill="url(#agSunGlow)" />
            <circle cx={sunPos.cx} cy={sunPos.cy} r="20" fill="#fff0a6" />
          </g>
        )}

        {/* 5. Accurate Live Moon Phase */}
        {pal.moonOpacity > 0 && (
          <g opacity={pal.moonOpacity}>
            <circle cx={moonPos.cx} cy={moonPos.cy} r={r} fill="rgba(255,244,214,0.16)" />
            <circle
              cx={moonPos.cx}
              cy={moonPos.cy}
              r={r}
              fill="#fff4d1"
              mask="url(#agMoonPhaseMask)"
            />
          </g>
        )}

        {/* 6. Soft drifting painted clouds */}
        <g fill={pal.cloudFill} opacity={pal.cloudOpacity} className="ag-float">
          <path d="M90,74 C90,62 106,58 118,62 C124,52 142,52 150,62 C164,60 176,68 176,78 L86,78 Z" />
          <path d="M560,62 C560,52 574,48 584,52 C590,42 608,42 616,52 C628,50 638,57 638,66 L556,66 Z" />
        </g>

        {/* 7. Playful swaying Telugu Kite (గాలిపటం) in daytime */}
        {pal.showKite && !compact && (
          <g transform="translate(690, 46)" className="ag-float-slow">
            <path d="M12,0 L24,14 L12,30 L0,14 Z" fill="#d94e67" stroke="#f7d372" strokeWidth="1" />
            <path d="M12,0 L12,30 M0,14 L24,14" stroke="#fff3d1" strokeWidth="0.8" opacity="0.85" />
            <path d="M12,30 L8,38 L16,38 Z" fill="#f7b731" />
            <path d="M12,38 Q22,52 14,68" fill="none" stroke="#fff5dc" strokeWidth="0.7" opacity="0.7" />
          </g>
        )}

        {/* 8. Soft distant Deccan / temple hills */}
        <path
          d="M0,185 Q110,130 220,168 Q340,122 480,164 Q640,126 780,162 Q880,132 960,164 L960,258 L0,258 Z"
          fill={pal.hillFar}
          opacity="0.78"
        />
        <path
          d="M0,200 Q160,152 320,186 Q500,158 680,190 Q820,164 960,192 L960,258 L0,258 Z"
          fill={pal.hillNear}
          opacity="0.88"
        />

        {/* ===== Midground Telugu Agraharam Village (always uncropped in full & compact modes) ===== */}
        <g>
          {/* Swaying coconut palm left */}
          <g transform="translate(268, 128)" className="ag-sway">
            <path d="M0,84 Q-8,42 2,0" stroke="#4a3321" strokeWidth="5.5" fill="none" />
            <path d="M2,2 Q-22,-10 -34,6" stroke="#1f5e39" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M2,2 Q-16,-18 -24,-12" stroke="#2d7a4a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M2,2 Q24,-12 36,4" stroke="#1f5e39" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M2,2 Q16,-20 28,-8" stroke="#2d7a4a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </g>

          {/* Swaying coconut palm right */}
          <g transform="translate(888, 134)" className="ag-sway" style={{ animationDelay: '1.2s' }}>
            <path d="M0,78 Q10,40 -2,0" stroke="#4a3321" strokeWidth="5" fill="none" />
            <path d="M-2,2 Q-24,-10 -34,8" stroke="#1f5e39" strokeWidth="3.8" fill="none" strokeLinecap="round" />
            <path d="M-2,2 Q20,-14 34,2" stroke="#2d7a4a" strokeWidth="3.8" fill="none" strokeLinecap="round" />
            <path d="M-2,2 Q10,-20 22,-12" stroke="#1f5e39" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </g>

          {/* HOTSPOT 1: Dravidian Temple Gopuram (Left) -> Panchang */}
          <g
            className="cursor-pointer group"
            onClick={() => onNavigate('dailyPanchang')}
            role="button"
            tabIndex={0}
            aria-label={`Open ${ui.hotspotPanchang}`}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onNavigate('dailyPanchang')}
          >
            {/* Base sanctum */}
            <rect x="86" y="172" width="112" height="58" fill="#d9c19c" stroke="#7d4f2a" strokeWidth="1.2" />
            {/* Painted temple red/white stripes */}
            {[96, 114, 132, 150, 168, 186].map((x) => (
              <rect key={x} x={x} y="174" width="6" height="54" fill="#9c2d23" opacity="0.72" />
            ))}
            {/* Entrance arch */}
            <path d="M126,230 L126,196 Q142,184 158,196 L158,230 Z" fill="#3b2016" />
            {/* Tiered Gopuram */}
            <rect x="96" y="152" width="92" height="20" rx="2" fill="#e6cfad" stroke="#8a5a30" strokeWidth="1.1" />
            <rect x="104" y="135" width="76" height="17" rx="2" fill="#d9b98c" stroke="#8a5a30" strokeWidth="1.1" />
            <rect x="114" y="119" width="56" height="16" rx="2" fill="#e8cfa8" stroke="#8a5a30" strokeWidth="1.1" />
            <path d="M120,119 L126,104 L158,104 L164,119 Z" fill="#d4a038" stroke="#7a4f1f" strokeWidth="1.1" />
            {/* Brass Kalashams */}
            {[131, 142, 153].map((x) => (
              <g key={x}>
                <circle cx={x} cy="100" r="2.8" fill="#f5c956" />
                <path d={`M${x},94 L${x - 1.5},98 L${x + 1.5},98 Z`} fill="#ffe28c" />
              </g>
            ))}
            <rect x="122" y="156" width="8" height="12" rx="1" fill={pal.windowGlow} opacity="0.8" />
            <rect x="154" y="156" width="8" height="12" rx="1" fill={pal.windowGlow} opacity="0.8" />
          </g>

          {/* Left Tiled Agraharam House (Terracotta Mangalore tiles + ochre walls) */}
          <g>
            <rect x="282" y="168" width="138" height="62" fill="#e7be6a" stroke="#7d4f2a" strokeWidth="1.1" />
            {/* Sloped terracotta roof */}
            <polygon points="274,168 351,134 428,168" fill="#a8442a" stroke="#6b2919" strokeWidth="1.2" />
            {/* Tile ridges */}
            {[298, 316, 334, 351, 368, 386, 404].map((x) => (
              <line key={x} x1={x} y1="168" x2={(x + 351) / 2} y2="151" stroke="#7d2f1c" strokeWidth="0.9" opacity="0.65" />
            ))}
            {/* Windows with wooden shutters */}
            <rect x="298" y="182" width="22" height="22" rx="2" fill={pal.windowGlow} stroke="#195934" strokeWidth="2.5" />
            <rect x="382" y="182" width="22" height="22" rx="2" fill={pal.windowGlow} stroke="#195934" strokeWidth="2.5" />
            {/* Wooden doorway & veranda */}
            <rect x="336" y="186" width="30" height="44" rx="2" fill="#6d231d" stroke="#f0c869" strokeWidth="1" />
            <line x1="278" y1="210" x2="424" y2="210" stroke="#7d4f2a" strokeWidth="1.5" />
          </g>

          {/* HOTSPOT 2: Center Kalyana Mandapam (Peacock Teal + Toranam) -> Muhurtham */}
          <g
            className="cursor-pointer"
            onClick={() => onNavigate('muhurtham')}
            role="button"
            tabIndex={0}
            aria-label={`Open ${ui.hotspotMuhurtham}`}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onNavigate('muhurtham')}
          >
            <rect x="420" y="156" width="186" height="74" fill="#155e63" stroke="#0d3e42" strokeWidth="1.2" />
            {/* Cream scalloped roof edge */}
            <polygon points="412,156 513,124 614,156" fill="#82171e" stroke="#e6b84c" strokeWidth="1.2" />
            {/* Painted arch windows */}
            {[442, 548].map((x) => (
              <path
                key={x}
                d={`M${x},208 L${x},182 Q${x + 17},168 ${x + 34},182 L${x + 34},208 Z`}
                fill={pal.windowGlow}
                stroke="#f2c96b"
                strokeWidth="2"
              />
            ))}
            {/* Folk Signboard echoing MayaBazaar painted header */}
            <rect x="444" y="138" width="138" height="24" rx="4" fill="#82171e" stroke="#f2c96b" strokeWidth="1.5" />
            <text
              x="513"
              y="153.5"
              textAnchor="middle"
              fill="#fff5dc"
              fontSize="11.5"
              fontWeight="700"
              className="lang-te"
            >
              {firstName.slice(0, 14)} · {rashiTxt}
            </text>
            {/* Festive marigold toranam bunting along eaves */}
            <g className="ag-sway">
              {Array.from({ length: 11 }, (_, i) => {
                const bx = 428 + i * 16;
                return (
                  <path
                    key={i}
                    d={`M${bx},162 Q${bx + 8},172 ${bx + 16},162`}
                    fill={i % 2 === 0 ? '#f4b938' : '#1f7a44'}
                    opacity="0.9"
                  />
                );
              })}
            </g>
            {/* Grand arch doorway */}
            <path d="M490,230 L490,192 Q513,174 536,192 L536,230 Z" fill="#4f181a" stroke="#f2c96b" strokeWidth="1.5" />
          </g>

          {/* Right Agraharam House (Terracotta / Deep Kumkuma wall) */}
          <g>
            <rect x="606" y="170" width="128" height="60" fill="#8f292e" stroke="#5c171a" strokeWidth="1.1" />
            <polygon points="598,170 670,140 742,170" fill="#b34d2e" stroke="#6b2919" strokeWidth="1.2" />
            <rect x="626" y="184" width="20" height="20" rx="2" fill={pal.windowGlow} stroke="#f0c869" strokeWidth="2" />
            <rect x="694" y="184" width="20" height="20" rx="2" fill={pal.windowGlow} stroke="#f0c869" strokeWidth="2" />
            <rect x="656" y="190" width="28" height="40" rx="2" fill="#3e1b18" stroke="#f0c869" strokeWidth="1" />
            {/* Tiny rooftop bunting */}
            {Array.from({ length: 7 }, (_, i) => (
              <polygon
                key={i}
                points={`${614 + i * 16},170 ${622 + i * 16},180 ${630 + i * 16},170`}
                fill={i % 2 === 0 ? '#e6b84c' : '#2a8f57'}
              />
            ))}
          </g>

          {/* HOTSPOT 3: Brass Deepam & Tulasi Kota (Right Courtyard) -> My Life */}
          <g
            className="cursor-pointer"
            onClick={() => onNavigate('myLife')}
            role="button"
            tabIndex={0}
            aria-label={`Open ${ui.hotspotLife}`}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onNavigate('myLife')}
          >
            {/* Warm oil lamp glow */}
            <circle cx="786" cy="186" r="34" fill="url(#agDeepamGlow)" opacity={pal.deepamGlow} />
            {/* Tulasi Kota base */}
            <rect x="768" y="206" width="36" height="24" rx="2" fill="#d9c6aa" stroke="#7d4f2a" strokeWidth="1" />
            <rect x="774" y="199" width="24" height="7" rx="1" fill="#82171e" />
            {/* Tall Brass Deepam */}
            <line x1="786" y1="199" x2="786" y2="188" stroke="#d9a132" strokeWidth="2.8" />
            <ellipse cx="786" cy="188" rx="7" ry="3" fill="#eab84b" />
            {/* Animated flickering flame */}
            <path
              d="M786,174 Q791,182 786,188 Q781,182 786,174 Z"
              fill="#ffd95e"
              className="ag-flicker"
            />
            <path
              d="M786,179 Q788.5,183 786,186 Q783.5,183 786,179 Z"
              fill="#fff7db"
              className="ag-flicker"
            />
          </g>

          {/* Courtyard street / ground */}
          <rect x="0" y="226" width="960" height="32" fill="#6b4430" />
          <rect x="0" y="226" width="960" height="4" fill="#c98f14" opacity="0.45" />

          {/* Subtle evening/night wash over village walls (keeps glow warm) */}
          {pal.villageDim > 0 && (
            <rect x="0" y="100" width="960" height="158" fill="#0d1226" opacity={pal.villageDim} pointerEvents="none" />
          )}

          {/* White rice-flour Muggu / Kolam medallion in foreground courtyard */}
          <g transform="translate(513, 242)" opacity="0.82" pointerEvents="none">
            <ellipse cx="0" cy="0" rx="58" ry="10" fill="none" stroke="#fff4df" strokeWidth="1.2" strokeDasharray="3 3" />
            <ellipse cx="0" cy="0" rx="34" ry="6" fill="none" stroke="#f5c956" strokeWidth="1" />
            <circle cx="0" cy="0" r="2.2" fill="#fff4df" />
            <circle cx="-18" cy="0" r="1.4" fill="#fff4df" />
            <circle cx="18" cy="0" r="1.4" fill="#fff4df" />
          </g>

          {/* HOTSPOT 4: Lotus Pond (Foreground Left) -> Match / Ponthana */}
          <g
            className="cursor-pointer"
            onClick={() => onNavigate('compatibility')}
            role="button"
            tabIndex={0}
            aria-label={`Open ${ui.hotspotMatch}`}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onNavigate('compatibility')}
          >
            <ellipse cx="144" cy="242" rx="92" ry="12" fill="#236478" stroke="#85bfd1" strokeWidth="0.9" />
            <ellipse cx="144" cy="242" rx="64" ry="6" fill="none" stroke="#bce8f5" strokeWidth="0.8" className="ag-ripple" />
            {/* Lily pads */}
            <ellipse cx="102" cy="241" rx="12" ry="4" fill="#2b7a4b" />
            <ellipse cx="182" cy="243" rx="13" ry="4" fill="#256b42" />
            {/* Pink lotuses */}
            {[102, 182].map((lx) => (
              <g key={lx} transform={`translate(${lx}, 235)`}>
                <path d="M0,4 C-6,0 -7,-6 -2,-7 C-1,-2 0,-9 0,-9 C0,-9 1,-2 2,-7 C7,-6 6,0 0,4 Z" fill="#f0829e" />
                <circle cx="0" cy="0" r="1.6" fill="#ffd966" />
              </g>
            ))}
          </g>
        </g>

        {/* Subtle bottom gradient for crisp text contrast */}
        <rect x="0" y="212" width="960" height="46" fill="url(#agSkyGrad)" opacity="0" />
      </svg>
      </div>

      {/* Bottom Interactive Dock Strip inside Banner (Mobile-friendly, zero horizontal clipping at 360px) */}
      <div
        className="px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-card) 92%, var(--bg-muted))',
          borderColor: 'var(--border-main)',
        }}
      >
        {/* Active person + live Tithi summary */}
        <div className="min-w-0 flex-1">
          <div className="font-display font-bold text-sm sm:text-base leading-tight truncate" style={{ color: 'var(--text-main)' }}>
            {chart.birth.name}
          </div>
          <div className="text-[11px] text-muted-theme truncate">
            {rashiTxt} · {nakTxt} · <span className="font-semibold" style={{ color: 'var(--kumkum)' }}>{todayTithiTxt}</span>
            {liveLastUpdated && (
              <span className="ml-1.5 text-[10px] opacity-70 tabular-nums" title={`Live sky refreshed at ${liveLastUpdated}`}>
                · {liveLastUpdated}
              </span>
            )}
          </div>
        </div>

        {/* Clickable Cultural Hotspot Shortcuts (2x2 clean grid on 360px phones, single row on sm+) */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 shrink-0">
          {([
            ['dailyPanchang', ui.hotspotPanchang, Sun],
            ['muhurtham', ui.hotspotMuhurtham, CalendarHeart],
            ['myLife', ui.hotspotLife, Flame],
            ['compatibility', ui.hotspotMatch, HeartHandshake],
          ] as const).map(([target, label, Icon]) => (
            <button
              key={target}
              type="button"
              onClick={() => onNavigate(target)}
              className="inline-flex items-center justify-center sm:justify-start gap-1 min-h-[34px] px-2.5 py-1 rounded-full border border-theme surface-muted text-[11px] font-semibold hover:border-[var(--border-strong)] hover:text-[var(--kumkum)] cursor-pointer transition whitespace-nowrap"
            >
              <Icon className="w-3 h-3 shrink-0" style={{ color: 'var(--kumkum)' }} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
