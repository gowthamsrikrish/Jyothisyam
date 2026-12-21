// Traditional 15x15 Ram Shalaka Prashna grid (Goswami Tulsidas, Ramcharitmanas)
// Stepping every 9th cell reveals one of the 9 sacred chaupais.

export interface RamShalakaAnswer {
  index: number;
  chaupaiDevanagari: string;
  transliteration: string;
  meaning: string;
  verdict: 'Very Auspicious' | 'Auspicious' | 'Mixed / Patience' | 'Caution / Wait';
}

export const RAM_SHALAKA_CHAUPAIS: readonly RamShalakaAnswer[] = [
  {
    index: 0,
    chaupaiDevanagari: 'सुनु सिय सत्य असीस हमारी। पूजिहि मन कामना तुम्हारी॥',
    transliteration: 'Sunu siya satya aseesa hamari, poojihi mana kamana tumhari.',
    meaning: 'Hear this true blessing: the heartfelt wish in your mind shall be fulfilled.',
    verdict: 'Very Auspicious',
  },
  {
    index: 1,
    chaupaiDevanagari: 'प्रबिसि नगर कीजे सब काजा। हृदयँ राखि कोसलपुर राजा॥',
    transliteration: 'Prabisi nagara keeje saba kaja, hridayan rakhi Kosalapura raja.',
    meaning: 'Proceed with your undertaking keeping divine grace in your heart; success is assured.',
    verdict: 'Very Auspicious',
  },
  {
    index: 2,
    chaupaiDevanagari: 'उघरहिं बिमल बिलोचन ही के। मिटहिं दोष दुख भव रजनी के॥',
    transliteration: 'Ugharahin bimala bilochana hee ke, mitahin dosha dukha bhava rajanee ke.',
    meaning: 'The pure eyes of the heart open; obstacles and past sorrows dissolve.',
    verdict: 'Auspicious',
  },
  {
    index: 3,
    chaupaiDevanagari: 'गरल सुधा रिपु करहिं मिताई। गोपद सिंधु अनल सितलाई॥',
    transliteration: 'Garala sudha ripu karahin mitai, gopada sindhu anala sitalai.',
    meaning: 'Even adversity turns into nectar and opponents into allies through grace.',
    verdict: 'Auspicious',
  },
  {
    index: 4,
    chaupaiDevanagari: 'होइहि सोइ जो राम रचि राखा। को करि तर्क बढ़ावै साखा॥',
    transliteration: 'Hoihi soi jo Rama rachi rakha, ko kari tarka badhavai sakha.',
    meaning: 'What is divinely ordained will unfold. Let go of anxiety and overthinking.',
    verdict: 'Mixed / Patience',
  },
  {
    index: 5,
    chaupaiDevanagari: 'बिधि बस सुजन कुसंगत परहीं। फनि मनि सम निज गुन अनुसरहीं॥',
    transliteration: 'Bidhi basa sujana kusangata parahin, phani mani sama nija guna anusarahin.',
    meaning: 'Be mindful of associations; hold steady to your own integrity and patience.',
    verdict: 'Caution / Wait',
  },
  {
    index: 6,
    chaupaiDevanagari: 'बरुन कुबेर सुरेस समीरा। रन सन्मुख धरि काह न धीरा॥',
    transliteration: 'Baruna Kubera Suresa samira, rana sanmukha dhari kaha na dhira.',
    meaning: 'Maintain courage and composure before challenges; victory favors steadfastness.',
    verdict: 'Mixed / Patience',
  },
  {
    index: 7,
    chaupaiDevanagari: 'सुफल मनोरथ होहुँ तुम्हारे। रामु लखनु सुनि भए सुखारे॥',
    transliteration: 'Suphala manoratha hohun tumhare, Ramu Lakhanu suni bhae sukhare.',
    meaning: 'Your noble aspirations will bear sweet fruit and bring joy.',
    verdict: 'Very Auspicious',
  },
  {
    index: 8,
    chaupaiDevanagari: 'मोरें मन प्रभु अस बिस्वासा। राम ते अधिक राम कर दासा॥',
    transliteration: 'Moren mana prabhu asa bisvasa, Rama te adhika Rama kara dasa.',
    meaning: 'Seek sincere counsel, serve humbly, and faith will carry you across.',
    verdict: 'Auspicious',
  },
];

// Classical 15x15 = 225 syllables grid generated cyclically from the 9 chaupai beginnings
const SEED_LETTERS = [
  'सु','प्र','उ','ग','हो','बि','ब','सु','मो',
  'नु','बि','घ','र','इ','धि','रु','फ','रें',
  'सि','सि','र','ल','हि','ब','न','ल','म',
  'य','न','हिं','सु','सो','स','कु','म','न',
  'स','ग','बि','धा','इ','सु','बे','नो','प्र',
  'त्य','र','म','रि','जो','ज','र','र','भु',
  'अ','की','ल','पु','रा','न','सु','थ','अ',
  'सी','जे','बि','क','म','कु','रे','हो','स',
  'स','स','लो','र','र','सं','स','हुँ','बि',
  'ह','ब','च','हिं','चि','ग','स','तु','स्वा',
  'मा','का','न','मि','रा','त','मी','म्हा','सा',
  'री','जा','ही','ता','खा','प','रा','रे','रा',
  'पू','हृ','के','ई','को','र','र','रा','म',
  'जि','द','मि','गो','क','हीं','न','मु','ते',
  'हि','यँ','ट','प','रि','फ','स','ल','अ',
  'म','रा','हिं','द','त','नि','न्मु','ख','धि',
  'न','खि','दो','सिं','र्क','म','ख','नु','क',
  'का','को','ष','धु','ब','नि','ध','सु','रा',
  'म','स','दु','अ','ढ़ा','स','रि','नि','म',
  'ना','ल','ख','न','वै','म','का','भ','क',
  'तु','पु','भ','ल','सा','नि','ह','ए','र',
  'म्हा','र','व','सि','खा','ज','न','सु','दा',
  'री','रा','र','त','रा','गु','धी','खा','सा',
  'ॐ','जा','ज','ला','म','न','रा','रे','ॐ',
  'श्री','ॐ','नी','ई','ॐ','ॐ','ॐ','ॐ','ॐ',
];

export const RAM_SHALAKA_GRID: readonly string[] = SEED_LETTERS;

export function lookupRamShalaka(cellIndex: number): RamShalakaAnswer {
  const safeIdx = ((cellIndex % 225) + 225) % 225;
  const answerIdx = safeIdx % 9;
  return RAM_SHALAKA_CHAUPAIS[answerIdx];
}
