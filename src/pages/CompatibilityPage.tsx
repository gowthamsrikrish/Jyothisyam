import React, { useMemo, useState } from 'react';
import { AppPreferences, BirthData } from '../engine/types';
import { calculateHoroscope } from '../engine/horoscope';
import { computeCompatibility } from '../engine/compatibility';
import { ChartSvg } from '../components/ChartSvg';
import { t } from '../i18n/labels';
import { HelpTipBanner } from '../components/HelpTipBanner';
import { CalendarHeart, HeartHandshake, Search, Users } from 'lucide-react';

interface CompatibilityPageProps {
  charts: BirthData[];
  preferences: AppPreferences;
  activeId: string;
  onOpenGuide?: () => void;
  onFixWeddingMuhurtham?: (groomId: string, brideId: string) => void;
  simpleMode?: boolean;
}

type MatchTab = 'pair' | 'finder';

export const CompatibilityPage: React.FC<CompatibilityPageProps> = ({
  charts,
  preferences,
  activeId,
  onOpenGuide,
  onFixWeddingMuhurtham,
  simpleMode = false,
}) => {
  const lang = preferences.language;
  const [subTab, setSubTab] = useState<MatchTab>('pair');
  const [showCharts, setShowCharts] = useState(!simpleMode);
  const [groomId, setGroomId] = useState(activeId);
  const [brideId, setBrideId] = useState(() => charts.find((c) => c.id !== activeId)?.id || activeId);
  const [finderRefId, setFinderRefId] = useState(activeId);

  const groomBirth = charts.find((c) => c.id === groomId) || charts[0];
  const brideBirth = charts.find((c) => c.id === brideId) || charts[charts.length - 1] || charts[0];

  const result = useMemo(() => {
    const g = calculateHoroscope(groomBirth, preferences);
    const b = calculateHoroscope(brideBirth, preferences);
    return computeCompatibility(g, b);
  }, [groomBirth, brideBirth, preferences]);

  const finderRefBirth = charts.find((c) => c.id === finderRefId) || charts[0];
  const rankedMatches = useMemo(() => {
    if (subTab !== 'finder') return [];
    const refChart = calculateHoroscope(finderRefBirth, preferences);
    return charts
      .filter((c) => c.id !== finderRefBirth.id)
      .map((candidate) => {
        const candChart = calculateHoroscope(candidate, preferences);
        const match = computeCompatibility(refChart, candChart);
        const rajju = match.dashakoota.find((d) => d.name.toLowerCase().includes('rajju'));
        const vedha = match.dashakoota.find((d) => d.name.toLowerCase().includes('vedha'));
        return {
          candidate,
          match,
          rajjuStatus: rajju?.status ?? 'Neutral',
          vedhaStatus: vedha?.status ?? 'Neutral',
        };
      })
      .sort((a, b) => b.match.totalPoints - a.match.totalPoints);
  }, [subTab, finderRefBirth, charts, preferences]);

  const pct = Math.round((result.totalPoints / result.maxPoints) * 100);

  return (
    <div className="space-y-4">
      {onOpenGuide && (
        <HelpTipBanner lang={lang} text={t(lang, 'learnTermHelp')} onOpenGuide={onOpenGuide} />
      )}

      {/* Sub-tab toggle */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setSubTab('pair')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
            subTab === 'pair' ? 'bg-maroon text-amber-50 border-maroon' : 'surface-card border-theme hover:border-amber-500/60'
          }`}
        >
          <HeartHandshake className="w-3.5 h-3.5" />
          {lang === 'hi' ? '1-बनाम-1 मिलान' : lang === 'te' ? '1-ఆన్-1 పొంతన' : '1-on-1 Match'}
        </button>
        <button
          type="button"
          onClick={() => setSubTab('finder')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
            subTab === 'finder' ? 'bg-maroon text-amber-50 border-maroon' : 'surface-card border-theme hover:border-amber-500/60'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          {lang === 'hi' ? 'मैच फ़ाइंडर' : lang === 'te' ? 'మ్యాచ్ ఫైండర్' : 'Match Finder'}
        </button>
      </div>

      {/* 1-ON-1 MATCH VIEW */}
      {subTab === 'pair' && (
        <>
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
              {onFixWeddingMuhurtham && (
                <button
                  type="button"
                  onClick={() => onFixWeddingMuhurtham(groomBirth.id, brideBirth.id)}
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-maroon text-amber-50 text-[11px] font-semibold cursor-pointer hover:opacity-90"
                >
                  <CalendarHeart className="w-3.5 h-3.5" />
                  {lang === 'te' ? 'వివాహ ముహూర్తం →' : lang === 'hi' ? 'विवाह मुहूर्त तय करें →' : 'Fix Wedding Muhurtham →'}
                </button>
              )}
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

          {simpleMode && (
            <button
              type="button"
              onClick={() => setShowCharts((v) => !v)}
              className="text-xs font-bold hover:underline cursor-pointer"
              style={{ color: 'var(--kumkum)' }}
            >
              {showCharts
                ? lang === 'te' ? 'జాతక చక్రాలు దాచండి' : lang === 'hi' ? 'कुंडली चित्र छिपाएँ' : 'Hide birth chart diagrams'
                : lang === 'te' ? 'జాతక చక్రాలు చూడండి (ఐచ్ఛికం)' : lang === 'hi' ? 'कुंडली चित्र देखें (वैकल्पिक)' : 'Show birth chart diagrams (optional)'}
            </button>
          )}

          {showCharts && (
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
          )}
        </>
      )}

      {/* MATCH FINDER LEADERBOARD */}
      {subTab === 'finder' && (
        <div className="space-y-4">
          <div className="surface-card rounded-2xl p-4 flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[220px]">
              <label className="block text-[11px] font-semibold text-muted-theme mb-1 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" /> Reference Chart
              </label>
              <select
                value={finderRefBirth.id}
                onChange={(e) => setFinderRefId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-theme surface-card text-sm"
              >
                {charts.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.date})</option>
                ))}
              </select>
            </div>
            <div className="text-xs text-muted-theme">
              Comparing against <strong>{rankedMatches.length}</strong> saved chart(s), ranked by Ashtakoota score.
            </div>
          </div>

          <div className="surface-card rounded-2xl overflow-hidden">
            <div className="px-4 py-2.5 border-b border-theme font-bold text-xs uppercase" style={{ color: 'var(--saffron)' }}>
              Ranked Compatibility Leaderboard
            </div>
            {rankedMatches.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted-theme">
                Save at least 2 charts in your library to rank compatibility matches automatically.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="surface-muted text-[11px] uppercase text-muted-theme">
                    <tr>
                      <th className="py-2 px-3">#</th>
                      <th className="py-2 px-3">Candidate</th>
                      <th className="py-2 px-2 text-center">Score</th>
                      <th className="py-2 px-2">Verdict</th>
                      <th className="py-2 px-2 text-center">Rajju</th>
                      <th className="py-2 px-2 text-center">Vedha</th>
                      <th className="py-2 px-2 text-center">Mangal</th>
                      <th className="py-2 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-main)]">
                    {rankedMatches.map((row, idx) => {
                      const candPct = Math.round((row.match.totalPoints / row.match.maxPoints) * 100);
                      const mangalOk = !row.match.mangalDosha.brideActive || row.match.mangalDosha.groomActive;
                      return (
                        <tr key={row.candidate.id} className="hover:bg-amber-500/5">
                          <td className="py-2.5 px-3 font-mono font-bold text-muted-theme">{idx + 1}</td>
                          <td className="py-2.5 px-3">
                            <div className="font-bold">{row.candidate.name}</div>
                            <div className="text-[10px] text-muted-theme">{row.candidate.date} · {row.candidate.placeName.split(',')[0]}</div>
                          </td>
                          <td className="py-2.5 px-2 text-center font-mono font-black">
                            <span style={{ color: row.match.totalPoints >= 24 ? '#059669' : row.match.totalPoints >= 18 ? 'var(--saffron)' : '#dc2626' }}>
                              {row.match.totalPoints}
                            </span>/36 ({candPct}%)
                          </td>
                          <td className="py-2.5 px-2 font-semibold">{row.match.verdict}</td>
                          <td className="py-2.5 px-2 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              row.rajjuStatus === 'Mismatch' ? 'bg-red-500/15 text-red-700 dark:text-red-300' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            }`}>
                              {row.rajjuStatus}
                            </span>
                          </td>
                          <td className="py-2.5 px-2 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              row.vedhaStatus === 'Mismatch' ? 'bg-red-500/15 text-red-700 dark:text-red-300' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            }`}>
                              {row.vedhaStatus}
                            </span>
                          </td>
                          <td className="py-2.5 px-2 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              row.match.mangalDosha.brideActive
                                ? mangalOk
                                  ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                                  : 'bg-red-500/15 text-red-700 dark:text-red-300'
                                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            }`}>
                              {row.match.mangalDosha.brideActive ? 'Active' : 'Clear'}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setGroomId(finderRefBirth.id);
                                setBrideId(row.candidate.id);
                                setSubTab('pair');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-maroon text-amber-50 text-[11px] font-semibold cursor-pointer hover:opacity-90"
                            >
                              Inspect →
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
