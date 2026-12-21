import React, { useMemo, useState } from 'react';
import { AppPreferences, BirthData } from '../engine/types';
import { calculateHoroscope } from '../engine/horoscope';
import { computeCompatibility } from '../engine/compatibility';
import { ChartSvg } from '../components/ChartSvg';
import { t } from '../i18n/labels';
import { HelpTipBanner } from '../components/HelpTipBanner';
import { HeartHandshake } from 'lucide-react';

interface CompatibilityPageProps {
  charts: BirthData[];
  preferences: AppPreferences;
  activeId: string;
  onOpenGuide?: () => void;
}

export const CompatibilityPage: React.FC<CompatibilityPageProps> = ({
  charts,
  preferences,
  activeId,
  onOpenGuide,
}) => {
  const lang = preferences.language;
  const [groomId, setGroomId] = useState(activeId);
  const [brideId, setBrideId] = useState(() => charts.find((c) => c.id !== activeId)?.id || activeId);

  const groomBirth = charts.find((c) => c.id === groomId) || charts[0];
  const brideBirth = charts.find((c) => c.id === brideId) || charts[charts.length - 1] || charts[0];

  const result = useMemo(() => {
    const g = calculateHoroscope(groomBirth, preferences);
    const b = calculateHoroscope(brideBirth, preferences);
    return computeCompatibility(g, b);
  }, [groomBirth, brideBirth, preferences]);

  const pct = Math.round((result.totalPoints / result.maxPoints) * 100);

  return (
    <div className="space-y-4">
      {onOpenGuide && (
        <HelpTipBanner lang={lang} text={t(lang, 'learnTermHelp')} onOpenGuide={onOpenGuide} />
      )}
      {/* Selector Bar */}
      <div className="surface-card rounded-2xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
        <div>
          <label className="block text-[11px] font-semibold text-muted-theme mb-1">{t(lang, 'partnerA')}</label>
          <select
            value={groomBirth.id}
            onChange={(e) => setGroomId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-theme surface-card text-sm"
          >
            {charts.map((c) => (
              <option key={c.id} value={c.id}>{c.name} ({c.date})</option>
            ))}
          </select>
        </div>

        <div className="text-center py-1">
          <div className="inline-flex items-center gap-1.5 text-2xl font-black" style={{ color: 'var(--saffron)' }}>
            <HeartHandshake className="w-6 h-6" />
            <span>{result.totalPoints} / 36</span>
          </div>
          <div className="text-xs font-bold">
            {result.verdict} Match ({pct}%)
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-muted-theme mb-1">{t(lang, 'partnerB')}</label>
          <select
            value={brideBirth.id}
            onChange={(e) => setBrideId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-theme surface-card text-sm"
          >
            {charts.map((c) => (
              <option key={c.id} value={c.id}>{c.name} ({c.date})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Mangal Dosha Summary */}
      <div className="surface-muted rounded-xl p-3 text-xs flex flex-wrap items-center justify-between gap-2">
        <div>
          <strong style={{ color: 'var(--saffron)' }}>{t(lang, 'mangalDoshaAnalysis')}:</strong> {result.mangalDosha.summary}
        </div>
        <div className="flex gap-2">
          <span className={`px-2 py-0.5 rounded-full font-bold ${result.mangalDosha.groomActive ? 'bg-red-500/15 text-red-700 dark:text-red-300' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'}`}>
            A: {result.mangalDosha.groomActive ? 'Manglik' : 'Non-Manglik'}
          </span>
          <span className={`px-2 py-0.5 rounded-full font-bold ${result.mangalDosha.brideActive ? 'bg-red-500/15 text-red-700 dark:text-red-300' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'}`}>
            B: {result.mangalDosha.brideActive ? 'Manglik' : 'Non-Manglik'}
          </span>
        </div>
      </div>

      {/* Ashtakoota Table */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="px-4 py-2.5 border-b border-theme font-bold text-xs uppercase" style={{ color: 'var(--saffron)' }}>
          {t(lang, 'ashtakootaTitle')}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="surface-muted text-[11px] uppercase text-muted-theme">
              <tr>
                <th className="py-2 px-3">{t(lang, 'koota')}</th>
                <th className="py-2 px-2">A</th>
                <th className="py-2 px-2">B</th>
                <th className="py-2 px-2 text-center">{t(lang, 'score')}</th>
                <th className="py-2 px-3">{t(lang, 'notes')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-main)]">
              {result.ashtakoota.map((row) => (
                <tr key={row.name}>
                  <td className="py-2 px-3 font-bold">{row.name}</td>
                  <td className="py-2 px-2">{row.groomValue}</td>
                  <td className="py-2 px-2">{row.brideValue}</td>
                  <td className="py-2 px-2 text-center font-mono font-bold">
                    <span className={row.points === 0 ? 'text-red-600' : row.points >= row.maxPoints * 0.75 ? 'text-emerald-700 dark:text-emerald-400' : ''}>
                      {row.points}
                    </span>/{row.maxPoints}
                  </td>
                  <td className="py-2 px-3 text-muted-theme">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dashakoota */}
      <div className="surface-card rounded-2xl p-4 space-y-2.5">
        <div className="font-bold text-xs uppercase" style={{ color: 'var(--saffron)' }}>
          {t(lang, 'dashakootaTitle')}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {result.dashakoota.map((d) => (
            <div key={d.name} className="surface-muted rounded-xl p-2.5 text-xs">
              <div className="font-bold">{d.name}</div>
              <div className={`text-[11px] font-bold mt-0.5 ${
                d.status === 'Match' ? 'text-emerald-700 dark:text-emerald-400' : d.status === 'Mismatch' ? 'text-red-600 dark:text-red-400' : 'text-amber-700 dark:text-amber-400'
              }`}>
                {d.status}
              </div>
              <div className="text-[10px] text-muted-theme mt-0.5">{d.note}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Side-by-side Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartSvg
          title={`${groomBirth.name} (D1)`}
          subtitle={`${groomBirth.date} · ${groomBirth.time}`}
          style={preferences.chartStyle}
          language={preferences.language}
          lagnaSign={result.groom.lagnaSign}
          planets={result.groom.planetList.map((p) => ({ id: p.id, sign: p.sign, house: p.house, isRetrograde: p.isRetrograde }))}
          showDegrees={false}
        />
        <ChartSvg
          title={`${brideBirth.name} (D1)`}
          subtitle={`${brideBirth.date} · ${brideBirth.time}`}
          style={preferences.chartStyle}
          language={preferences.language}
          lagnaSign={result.bride.lagnaSign}
          planets={result.bride.planetList.map((p) => ({ id: p.id, sign: p.sign, house: p.house, isRetrograde: p.isRetrograde }))}
          showDegrees={false}
        />
      </div>
    </div>
  );
};
