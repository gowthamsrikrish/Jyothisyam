import { HoroscopeChart } from './types';
import { formatDMS } from './constants';
import { computeVimshottari } from './dashas';
import { computeLifeStatus } from './sadeSati';
import { computeFunctionalRoles } from './analysis';
import { evaluateYogas } from './yogas';
import { NAKSHATRA_NAMES, SIGN_NAMES, planetLabel, signLabel } from '../i18n/labels';

/**
 * Generates a crisp WhatsApp/text-ready horoscope summary in EN / HI / TE.
 */
export function buildShareSummaryText(chart: HoroscopeChart): string {
  const lang = chart.preferences.language;
  const vim = computeVimshottari(chart, new Date(), 3);
  const st = computeLifeStatus(chart, new Date());
  const func = computeFunctionalRoles(chart.lagnaSign);
  const chain = vim.currentChain.map((n) => n.lord).join(' / ');

  return [
    `🕉 JyotishSutra — ${chart.birth.name}`,
    `📅 ${chart.birth.date} · ${chart.birth.time} · ${chart.birth.placeName}`,
    `• ${lang === 'te' ? 'లగ్నం' : lang === 'hi' ? 'लग्न' : 'Lagna'}: ${signLabel(lang, chart.lagnaSign)} (${formatDMS(chart.lagnaDegreeInSign, false)})`,
    `• ${lang === 'te' ? 'చంద్ర రాశి' : lang === 'hi' ? 'चन्द्र राशि' : 'Moon Sign'}: ${signLabel(lang, chart.moonSign)} · ${NAKSHATRA_NAMES[lang][chart.panchang.nakshatraIndex]} (P${chart.panchang.nakshatraPada})`,
    `• Yogakaraka: ${func.yogakarakas.length ? func.yogakarakas.map((p) => planetLabel(lang, p)).join(', ') : '—'}`,
    `• ${lang === 'te' ? 'ప్రస్తుత దశ' : lang === 'hi' ? 'वर्तमान दशा' : 'Running Dasha'}: ${chain}`,
    `• ${st.sadeSati.label[lang]}`,
    `• ${st.guruBala.label[lang]}`,
    `• SAV Total: ${chart.ashtakavarga.sarvaTotal} / 337`,
  ].join('\n');
}

/**
 * Generates a compact, structured AI-ready JSON snapshot + guided prompt
 * for pasting into ChatGPT / Gemini / Claude (100% offline, zero API key needed!).
 */
export function buildAiPromptContext(chart: HoroscopeChart): string {
  const vim = computeVimshottari(chart, new Date(), 3);
  const st = computeLifeStatus(chart, new Date());
  const func = computeFunctionalRoles(chart.lagnaSign);
  const yogas = evaluateYogas(chart).slice(0, 14).map((y) => y.name);

  const snapshot = {
    name: chart.birth.name,
    birth: `${chart.birth.date} ${chart.birth.time} (${chart.birth.timezone}) @ ${chart.birth.placeName}`,
    ayanamsha: chart.ayanamshaName,
    lagna: `${SIGN_NAMES.en[chart.lagnaSign]} ${formatDMS(chart.lagnaDegreeInSign, false)}`,
    moonRashi: `${SIGN_NAMES.en[chart.moonSign]} (${NAKSHATRA_NAMES.en[chart.panchang.nakshatraIndex]} P${chart.panchang.nakshatraPada})`,
    planets: chart.planetList.map((p) => ({
      p: p.id,
      sign: SIGN_NAMES.en[p.sign],
      deg: formatDMS(p.degreeInSign, false),
      house: p.house,
      d9: SIGN_NAMES.en[p.navamshaSign],
      dignity: p.dignity,
      retro: p.isRetrograde,
      vargottama: p.isVargottama,
    })),
    yogakarakas: func.yogakarakas,
    marakas: func.marakas,
    runningVimshottari: vim.currentChain.map((n) => n.lord).join(' / '),
    sadeSati: st.sadeSati.label.en,
    guruBala: st.guruBala.label.en,
    savByHouseFromLagna: Array.from({ length: 12 }, (_, i) => chart.ashtakavarga.sav[(chart.lagnaSign + i) % 12]),
    keyYogas: yogas,
  };

  return `You are a calm, knowledgeable classical Vedic astrologer (Parashari & Jaimini). Using the exact verified chart JSON below, answer my question clearly, practically, and without fear-mongering:\n\n\`\`\`json\n${JSON.stringify(snapshot, null, 2)}\n\`\`\`\n\nMy question: `;
}
