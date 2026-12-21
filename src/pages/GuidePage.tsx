import React, { useMemo, useState } from 'react';
import { LanguageCode } from '../engine/types';
import {
  DEV_GUIDE_SECTIONS,
  GLOSSARY_ITEMS,
  HOUSES_CHEATSHEET,
  PLANETS_CHEATSHEET,
  QUICK_START_STEPS,
  SCREEN_GUIDES,
} from '../i18n/guideData';
import { BookOpen, Code2, Compass, HelpCircle, Search, Sparkles, Star } from 'lucide-react';

interface GuidePageProps {
  language: LanguageCode;
  initialSection?: 'start' | 'screens' | 'basics' | 'glossary' | 'dev';
  onNavigate?: (tab: string) => void;
}

type GuideSection = 'start' | 'screens' | 'basics' | 'glossary' | 'dev';

const TAB_LABELS: Record<GuideSection, Record<LanguageCode, string>> = {
  start:    { en: 'Quick Start', hi: 'त्वरित शुरुआत', te: 'త్వరిత ప్రారంభం' },
  screens:  { en: 'Screens Guide', hi: 'स्क्रीन गाइड', te: 'స్క్రీన్ల గైడ్' },
  basics:   { en: 'Houses & Planets', hi: 'भाव व ग्रह', te: 'భావాలు & గ్రహాలు' },
  glossary: { en: 'Glossary (A–Z)', hi: 'शब्दकोश', te: 'పదకోశం' },
  dev:      { en: 'Build More (Dev)', hi: 'नए फ़ीचर (Dev)', te: 'డెవలపర్ గైడ్' },
};

const CAT_LABELS: Record<string, Record<LanguageCode, string>> = {
  All:      { en: 'All', hi: 'सभी', te: 'అన్నీ' },
  Basics:   { en: 'Basics', hi: 'मूल बातें', te: 'మూల విషయాలు' },
  Charts:   { en: 'Charts', hi: 'चार्ट', te: 'చక్రాలు' },
  Timing:   { en: 'Timing', hi: 'समय/दशा', te: 'సమయం/దశలు' },
  Strength: { en: 'Strength', hi: 'बल', te: 'బలం' },
  Yogas:    { en: 'Yogas', hi: 'योग', te: 'యోగాలు' },
  Transits: { en: 'Transits', hi: 'गोचर', te: 'గోచారం' },
  Jaimini:  { en: 'Jaimini', hi: 'जैमिनी', te: 'జైమిని' },
  Matching: { en: 'Matching', hi: 'मिलान', te: 'పొంతన' },
};

export const GuidePage: React.FC<GuidePageProps> = ({
  language,
  initialSection = 'start',
  onNavigate,
}) => {
  const [section, setSection] = useState<GuideSection>(initialSection);
  const [search, setSearch] = useState('');
  const [glossaryCat, setGlossaryCat] = useState<string>('All');

  const glossaryCategories = useMemo(() => {
    const s = new Set(GLOSSARY_ITEMS.map((g) => g.category));
    return ['All', ...Array.from(s)];
  }, []);

  const filteredGlossary = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GLOSSARY_ITEMS.filter((item) => {
      if (glossaryCat !== 'All' && item.category !== glossaryCat) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.short[language].toLowerCase().includes(q) ||
        item.short.en.toLowerCase().includes(q) ||
        item.example[language].toLowerCase().includes(q)
      );
    });
  }, [search, glossaryCat, language]);

  const headerTitle =
    language === 'hi'
      ? 'सरल ज्योतिष मार्गदर्शिका (शुरुआती लोगों के लिए)'
      : language === 'te'
        ? 'సులభ జ్యోతిష మార్గదర్శి (కొత్తగా నేర్చుకునేవారికి)'
        : 'Plain-Language Jyotish Guide (Zero Prior Knowledge Needed)';

  const headerSub =
    language === 'hi'
      ? 'मान लीजिए आपको किसी भी ज्योतिष शब्द का अर्थ नहीं पता — यहाँ से हर स्क्रीन, ग्रह, भाव और तकनीक को आसान भाषा में समझें।'
      : language === 'te'
        ? 'మీకు జ్యోతిష పదాలు ఏవీ తెలియకపోయినా పర్వాలేదు — ప్రతి స్క్రీన్, గ్రహం, భావం మరియు పదాన్ని సులభంగా అర్థం చేసుకోండి.'
        : 'Pretend you know zero Vedic astrology terminology — learn every screen, planet, house, score, and how to extend this app step by step.';

  return (
    <div className="space-y-4">
      {/* Hero Banner */}
      <div className="surface-card rounded-2xl p-4 sm:p-5 border-l-4" style={{ borderLeftColor: 'var(--saffron)' }}>
        <div className="flex items-start gap-3">
          <BookOpen className="w-6 h-6 shrink-0 mt-0.5" style={{ color: 'var(--saffron)' }} />
          <div>
            <h2 className="text-base sm:text-lg font-bold" style={{ color: 'var(--saffron)' }}>
              {headerTitle}
            </h2>
            <p className="text-xs sm:text-sm text-muted-theme mt-1 leading-relaxed">{headerSub}</p>
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(['start', 'screens', 'basics', 'glossary', 'dev'] as GuideSection[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
              section === id
                ? 'bg-maroon text-amber-50 border-maroon'
                : 'surface-card border-theme hover:border-amber-500/60'
            }`}
          >
            {TAB_LABELS[id][language]}
          </button>
        ))}
      </div>

      {/* 1. QUICK START */}
      {section === 'start' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {QUICK_START_STEPS.map((st) => (
              <div key={st.step} className="surface-card rounded-2xl p-4 flex gap-3">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center font-black text-sm text-amber-50 shrink-0"
                  style={{ backgroundColor: 'var(--bg-accent)' }}
                >
                  {st.step}
                </div>
                <div className="space-y-1">
                  <div className="font-bold text-sm">{st.title[language]}</div>
                  <p className="text-xs text-muted-theme leading-relaxed">{st.desc[language]}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="surface-muted rounded-2xl p-4 space-y-2 text-xs">
            <div className="font-bold flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
              <Sparkles className="w-4 h-4" />
              {language === 'hi'
                ? '3-लाइन में पूरा ज्योतिष सूत्र'
                : language === 'te'
                  ? '3 వాక్యాలలో మొత్తం జ్యోతిష్యం'
                  : 'Vedic Astrology in 3 Simple Sentences'}
            </div>
            <p className="leading-relaxed">
              {language === 'hi'
                ? '1) जन्म कुंडली एक तस्वीर है: भाव = जीवन के कमरे (करियर, घर, विवाह), राशि = कमरे का माहौल, और ग्रह = उस कमरे में काम करने वाले अभिनेता। 2) दशा बताती है कि अभी किस अभिनेता का सीन चल रहा है। 3) गोचर आज का मौसम है — और कोई भी एक चिह्न पूरा फैसला नहीं करता, हमेशा पूरी तस्वीर देखें!'
                : language === 'te'
                  ? '1) జన్మ జాతకం ఒక ఫోటో: భావాలు = జీవితంలోని గదులు (ఉద్యోగం, ఇల్లు, వివాహం), రాశులు = వాతావరణం, గ్రహాలు = నటులు. 2) దశలు ప్రస్తుతం ఏ నటుడి సన్నివేశం నడుస్తుందో చెబుతాయి. 3) గోచారం నేటి వాతావరణం — ఒక్క గుర్తుతో ఎప్పుడూ తీర్మానించకండి, మొత్తం చిత్రాన్ని చూడండి!'
                  : '1) A birth chart is a snapshot: Houses = the 12 rooms of life (career, home, marriage), Signs = the mood/style, and Planets = the actors working in those rooms. 2) Dashas tell you which actor currently has the microphone. 3) Transits (Gochar) are today’s weather — never judge your life from a single badge; always read the whole balance!'}
            </p>
          </div>
        </div>
      )}

      {/* 2. SCREENS GUIDE */}
      {section === 'screens' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SCREEN_GUIDES.map((sg) => (
            <div key={sg.id} className="surface-card rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-sm flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
                  <Compass className="w-4 h-4" />
                  {sg.title[language]}
                </h3>
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate(sg.id)}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-lg surface-muted border border-theme hover:border-amber-500 cursor-pointer"
                  >
                    Open →
                  </button>
                )}
              </div>
              <p className="text-xs leading-relaxed">
                <strong>{language === 'hi' ? 'क्या दिखाता है: ' : language === 'te' ? 'ఏం చూపుతుంది: ' : 'What it shows: '}</strong>
                <span className="text-muted-theme">{sg.what[language]}</span>
              </p>
              <p className="text-xs leading-relaxed">
                <strong>{language === 'hi' ? 'कैसे इस्तेमाल करें: ' : language === 'te' ? 'ఎలా వాడాలి: ' : 'How to use: '}</strong>
                <span className="text-muted-theme">{sg.howToUse[language]}</span>
              </p>
              <div className="surface-muted rounded-xl px-3 py-2 text-[11px]">
                💡 <strong>{language === 'hi' ? 'टिप: ' : language === 'te' ? 'చిట్కా: ' : 'Tip: '}</strong>
                {sg.tip[language]}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. 12 HOUSES & 9 PLANETS */}
      {section === 'basics' && (
        <div className="space-y-4">
          <div className="surface-card rounded-2xl p-4 space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
              <Star className="w-4 h-4" />
              {language === 'hi' ? '12 भाव (जीवन के 12 क्षेत्र)' : language === 'te' ? '12 భావాలు (జీవితంలోని 12 విభాగాలు)' : 'The 12 Houses (Bhavas) Cheat Sheet'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {HOUSES_CHEATSHEET.map((h) => (
                <div key={h.house} className="surface-muted rounded-xl p-3 text-xs space-y-0.5">
                  <div className="font-bold">
                    <span className="px-1.5 py-0.5 rounded bg-maroon text-amber-50 text-[10px] mr-1.5">H{h.house}</span>
                    {h.title[language]}
                  </div>
                  <div className="text-[11px] text-muted-theme leading-snug">{h.topics[language]}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-card rounded-2xl p-4 space-y-3">
            <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
              <Sparkles className="w-4 h-4" />
              {language === 'hi' ? '9 ग्रह (नवग्रह)' : language === 'te' ? '9 గ్రహాలు (నవగ్రహాలు)' : 'The 9 Planets (Navagrahas) Cheat Sheet'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {PLANETS_CHEATSHEET.map((p) => (
                <div key={p.key} className="surface-muted rounded-xl p-3 text-xs space-y-0.5">
                  <div className="font-bold">
                    <span className="mr-1.5 text-base" style={{ color: 'var(--saffron)' }}>{p.symbol}</span>
                    {p.title[language]}
                  </div>
                  <div className="text-[11px] text-muted-theme leading-snug">{p.vibe[language]}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. SEARCHABLE GLOSSARY */}
      {section === 'glossary' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-muted-theme" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  language === 'hi'
                    ? 'कोई भी शब्द खोजें (जैसे Lagna, Dasha, SAV)...'
                    : language === 'te'
                      ? 'ఏదైనా పదం వెతకండి (ఉదా: Lagna, Dasha, SAV)...'
                      : 'Search any term (e.g., Lagna, Dasha, SAV, Vedha)...'
                }
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-theme surface-card text-xs"
              />
            </div>
            <div className="flex flex-wrap gap-1">
              {glossaryCategories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setGlossaryCat(c)}
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                    glossaryCat === c ? 'bg-maroon text-amber-50 border-maroon' : 'surface-card border-theme'
                  }`}
                >
                  {CAT_LABELS[c]?.[language] ?? c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredGlossary.map((item) => (
              <div key={item.term} className="surface-card rounded-2xl p-4 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-sm flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--saffron)' }} />
                    <span>{item.term}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold surface-muted border border-theme shrink-0">
                    {CAT_LABELS[item.category]?.[language] ?? item.category}
                  </span>
                </div>
                <p className="text-xs leading-relaxed">{item.short[language]}</p>
                <div className="text-[11px] text-muted-theme pt-0.5 border-t border-theme">
                  {item.example[language]}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. DEVELOPER & EXTENSION GUIDE */}
      {section === 'dev' && (
        <div className="space-y-3">
          <div className="surface-card rounded-2xl p-4 space-y-2">
            <h3 className="text-sm font-bold flex items-center gap-1.5" style={{ color: 'var(--saffron)' }}>
              <Code2 className="w-4 h-4" />
              {DEV_GUIDE_SECTIONS.title[language]}
            </h3>
            <p className="text-xs text-muted-theme">{DEV_GUIDE_SECTIONS.subtitle[language]}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
              <div className="surface-muted rounded-xl p-3 space-y-1">
                <div className="font-bold font-mono text-[11px]" style={{ color: 'var(--saffron)' }}>src/engine/</div>
                <p className="text-muted-theme">Pure TypeScript math (zero UI). Contains <code>ephemeris.ts</code>, <code>vargas.ts</code>, <code>dashas.ts</code>, <code>strengths.ts</code>, <code>yogas.ts</code>, <code>jaimini.ts</code>, <code>gochar.ts</code>, <code>compatibility.ts</code>. Tested with <code>npm test</code>.</p>
              </div>
              <div className="surface-muted rounded-xl p-3 space-y-1">
                <div className="font-bold font-mono text-[11px]" style={{ color: 'var(--saffron)' }}>src/i18n/</div>
                <p className="text-muted-theme">All English, Hindi & Telugu strings live in <code>labels.ts</code> and <code>guideData.ts</code>. Add another language (e.g., Tamil/Kannada) by adding one key to <code>LanguageCode</code> and filling those maps.</p>
              </div>
              <div className="surface-muted rounded-xl p-3 space-y-1">
                <div className="font-bold font-mono text-[11px]" style={{ color: 'var(--saffron)' }}>src/pages/ &amp; src/components/</div>
                <p className="text-muted-theme">Each screen is an isolated React component. <code>ChartSvg.tsx</code> draws both North &amp; South Indian charts and handles PNG export.</p>
              </div>
              <div className="surface-muted rounded-xl p-3 space-y-1">
                <div className="font-bold font-mono text-[11px]" style={{ color: 'var(--saffron)' }}>scripts/build_apk_wsl.sh</div>
                <p className="text-muted-theme">Run <code>npm run build:apk</code> on Windows to rebuild the web bundle, sync Capacitor, compile in Oracle Linux WSL, and output the APK to <code>releases/</code>.</p>
              </div>
            </div>
          </div>

          <div className="surface-card rounded-2xl p-4 space-y-2 text-xs">
            <div className="font-bold" style={{ color: 'var(--saffron)' }}>How to Add New Features Cleanly</div>
            <ul className="list-disc pl-5 space-y-1.5 text-muted-theme leading-relaxed">
              <li><strong>Add a new Classical Yoga:</strong> Open <code>src/engine/yogas.ts</code>, add a rule calling <code>push(&#123; id, name, category, strength, nature, source, placements, result &#125;)</code>, and add a unit test in <code>src/engine/__tests__/jyotish.test.ts</code>.</li>
              <li><strong>Add a new Varga (e.g. D81 / D108):</strong> Add its metadata to <code>VARGA_LIST</code> and calculation formula inside <code>getVargaSignAndDeg()</code> in <code>src/engine/vargas.ts</code>.</li>
              <li><strong>Add a new Dasha System:</strong> Implement a pure function returning <code>DashaResult</code> in <code>src/engine/dashas.ts</code>, add its ID to <code>DashaSystemId</code>, and register it in <code>SYSTEMS</code> inside <code>DashasPage.tsx</code>.</li>
              <li><strong>Verify &amp; Ship:</strong> Run <code>npm run typecheck &amp;&amp; npm test &amp;&amp; npm run build:apk</code>, then upload the new APK from <code>releases/</code> to GitHub Releases.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
