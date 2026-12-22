import { PlanetId, PlanetPosition, SignIndex, VargaChart, VargaCode } from './types';
import { ALL_PLANETS, degInSign, houseFrom, norm360, signOf } from './constants';

export interface VargaMeta {
  code: VargaCode;
  division: number;
  name: string;
  meaning: string;
  isShodasha: boolean;
}

export const VARGA_LIST: readonly VargaMeta[] = [
  { code: 'D1',  division: 1,  name: 'Rashi',        meaning: 'Physical body, general life, self', isShodasha: true },
  { code: 'D2',  division: 2,  name: 'Hora',         meaning: 'Wealth, finances, family resources', isShodasha: true },
  { code: 'D3',  division: 3,  name: 'Drekkana',     meaning: 'Siblings, courage, initiative', isShodasha: true },
  { code: 'D4',  division: 4,  name: 'Chaturthamsha',meaning: 'Fortune, property, fixed assets, home', isShodasha: true },
  { code: 'D5',  division: 5,  name: 'Panchamsha',   meaning: 'Fame, authority, spiritual merit', isShodasha: false },
  { code: 'D6',  division: 6,  name: 'Shashthamsha', meaning: 'Health, ailments, obstacles, service', isShodasha: false },
  { code: 'D7',  division: 7,  name: 'Saptamsha',    meaning: 'Children, progeny, creativity', isShodasha: true },
  { code: 'D8',  division: 8,  name: 'Ashtamsha',    meaning: 'Longevity, sudden transformations', isShodasha: false },
  { code: 'D9',  division: 9,  name: 'Navamsha',     meaning: 'Dharma, spouse, marriage, inner strength', isShodasha: true },
  { code: 'D10', division: 10, name: 'Dashamsha',    meaning: 'Career, profession, status, karma', isShodasha: true },
  { code: 'D11', division: 11, name: 'Rudramsha',    meaning: 'Gains, income, honors, windfalls', isShodasha: false },
  { code: 'D12', division: 12, name: 'Dwadashamsha', meaning: 'Parents, lineage, ancestry', isShodasha: true },
  { code: 'D16', division: 16, name: 'Shodashamsha', meaning: 'Vehicles, comforts, happiness', isShodasha: true },
  { code: 'D20', division: 20, name: 'Vimshamsha',   meaning: 'Spiritual practice, upasana, devotion', isShodasha: true },
  { code: 'D24', division: 24, name: 'Chaturvimshamsha', meaning: 'Education, learning, scholarship', isShodasha: true },
  { code: 'D27', division: 27, name: 'Saptavimshamsha', meaning: 'Strength, vitality, stamina', isShodasha: true },
  { code: 'D30', division: 30, name: 'Trimshamsha',  meaning: 'Evils, misfortunes, character challenges', isShodasha: true },
  { code: 'D40', division: 40, name: 'Khavedamsha',  meaning: 'Auspicious/inauspicious results, maternal lineage', isShodasha: true },
  { code: 'D45', division: 45, name: 'Akshavedamsha',meaning: 'General character, paternal lineage', isShodasha: true },
  { code: 'D60', division: 60, name: 'Shashtiamsha', meaning: 'Past karma, subtle destiny, highest varga', isShodasha: true },
  { code: 'D72', division: 72, name: 'Ashtanavamsha',meaning: 'Fine harmonic timing & subtle traits (9×8)', isShodasha: false },
  { code: 'D81', division: 81, name: 'Navanavamsha', meaning: 'Nadi-level deep destiny & spiritual imprint (9×9)', isShodasha: false },
  { code: 'D108',division: 108,name: 'Ashtottaramsha',meaning: 'Supreme micro-division (12×9) matching 108 padas', isShodasha: false },
];

const SHASHTIAMSHA_DEITIES: readonly string[] = [
  'Ghora', 'Rakshasa', 'Deva', 'Kubera', 'Yaksha', 'Kinnara', 'Bhrashta', 'Kulaghna', 'Garala', 'Vahni',
  'Maya', 'Purishaka', 'Apampati', 'Marut', 'Kala', 'Sarpa', 'Amrita', 'Indu', 'Mridu', 'Komala',
  'Heramba', 'Brahma', 'Vishnu', 'Maheshwara', 'Deva', 'Ardra', 'Kalinasha', 'Kshiteesha', 'Kamalakara', 'Gulika',
  'Mrityu', 'Kala', 'Davagni', 'Ghora', 'Yama', 'Kantaka', 'Sudha', 'Amrita', 'Purnachandra', 'Vishadagdha',
  'Kulanasha', 'Vamshakshaya', 'Utpata', 'Kala', 'Saumya', 'Komala', 'Shitala', 'Karaladamshtra', 'Chandramukhi', 'Pravina',
  'Kalapavaka', 'Dandayudha', 'Nirmala', 'Shubha', 'Ashubha', 'Atishitala', 'Sudha', 'Payodhi', 'Bhramana', 'Chandrarekha',
];

const DREKKANA_DEITIES = ['Narada', 'Agastya', 'Durvasa'];
const CHATURTHAMSHA_DEITIES = ['Sanaka', 'Sanandana', 'Sanatana', 'Sanatkumara'];

export interface VargaOptions {
  horaMethod?: 'parashara' | 'kashinath';
  drekkanaMethod?: 'parashara' | 'jagannatha';
}

/**
 * Computes the divisional sign index (0..11) and scaled degree (0..30)
 * for any sidereal longitude (0..360) and classical Varga division.
 */
export function getVargaSignAndDeg(
  siderealLon: number,
  code: VargaCode,
  options: VargaOptions = {},
): { sign: SignIndex; deg: number; deity?: string } {
  const lon = norm360(siderealLon);
  const s = signOf(lon);
  const d = degInSign(lon);
  const isOdd = s % 2 === 0; // Aries(0)=odd

  switch (code) {
    case 'D1':
      return { sign: s, deg: d };

    case 'D2': {
      const part = Math.floor(d / 15); // 0 or 1
      const scaled = (d % 15) * 2;
      if (options.horaMethod === 'kashinath') {
        const sign = (isOdd ? (part === 0 ? s : (s + 10) % 12) : (part === 0 ? (s + 1) % 12 : (s + 11) % 12)) as SignIndex;
        return { sign, deg: scaled, deity: part === 0 ? 'Deva/Surya' : 'Pitri/Chandra' };
      }
      // Parashara: Odd -> Leo(4), Cancer(3); Even -> Cancer(3), Leo(4)
      const sign = (isOdd ? (part === 0 ? 4 : 3) : (part === 0 ? 3 : 4)) as SignIndex;
      return { sign, deg: scaled, deity: sign === 4 ? 'Surya (Sun)' : 'Chandra (Moon)' };
    }

    case 'D3': {
      const part = Math.min(2, Math.floor(d / 10));
      const scaled = (d % 10) * 3;
      if (options.drekkanaMethod === 'jagannatha') {
        const mod = s % 3; // 0 movable, 1 fixed, 2 dual
        const start = mod === 0 ? s : mod === 1 ? (s + 8) % 12 : (s + 4) % 12;
        return { sign: ((start + part * 4) % 12) as SignIndex, deg: scaled, deity: DREKKANA_DEITIES[part] };
      }
      return { sign: ((s + part * 4) % 12) as SignIndex, deg: scaled, deity: DREKKANA_DEITIES[part] };
    }

    case 'D4': {
      const part = Math.min(3, Math.floor(d / 7.5));
      const scaled = (d % 7.5) * 4;
      return { sign: ((s + part * 3) % 12) as SignIndex, deg: scaled, deity: CHATURTHAMSHA_DEITIES[part] };
    }

    case 'D5': {
      const part = Math.min(4, Math.floor(d / 6));
      const oddSeq = [0, 10, 8, 2, 6]; // Ar, Aq, Sg, Ge, Li
      const evenSeq = [1, 5, 11, 9, 7]; // Ta, Vi, Pi, Cp, Sc
      return { sign: (isOdd ? oddSeq[part] : evenSeq[part]) as SignIndex, deg: (d % 6) * 5 };
    }

    case 'D6': {
      const part = Math.min(5, Math.floor(d / 5));
      const start = isOdd ? 0 : 6;
      return { sign: ((start + part) % 12) as SignIndex, deg: (d % 5) * 6 };
    }

    case 'D7': {
      const span = 30 / 7;
      const part = Math.min(6, Math.floor(d / span));
      const start = isOdd ? s : (s + 6) % 12;
      return { sign: ((start + part) % 12) as SignIndex, deg: (d % span) * 7 };
    }

    case 'D8': {
      const span = 30 / 8;
      const part = Math.min(7, Math.floor(d / span));
      const mod = s % 3;
      const start = mod === 0 ? 0 : mod === 1 ? 8 : 4;
      return { sign: ((start + part) % 12) as SignIndex, deg: (d % span) * 8 };
    }

    case 'D9': {
      const total = Math.floor(lon / (30 / 9));
      const sign = (total % 12) as SignIndex;
      const deg = (lon % (30 / 9)) * 9;
      const navDeities = ['Deva', 'Manushya', 'Rakshasa'];
      return { sign, deg, deity: navDeities[Math.floor((d / (30 / 9))) % 3] };
    }

    case 'D10': {
      const part = Math.min(9, Math.floor(d / 3));
      const start = isOdd ? s : (s + 8) % 12;
      return { sign: ((start + part) % 12) as SignIndex, deg: (d % 3) * 10 };
    }

    case 'D11': {
      const span = 30 / 11;
      const part = Math.min(10, Math.floor(d / span));
      const start = (12 - s) % 12;
      return { sign: ((start + part) % 12) as SignIndex, deg: (d % span) * 11 };
    }

    case 'D12': {
      const part = Math.min(11, Math.floor(d / 2.5));
      return { sign: ((s + part) % 12) as SignIndex, deg: (d % 2.5) * 12 };
    }

    case 'D16': {
      const span = 30 / 16;
      const part = Math.min(15, Math.floor(d / span));
      const mod = s % 3;
      const start = mod === 0 ? 0 : mod === 1 ? 4 : 8;
      return { sign: ((start + part) % 12) as SignIndex, deg: (d % span) * 16 };
    }

    case 'D20': {
      const span = 30 / 20;
      const part = Math.min(19, Math.floor(d / span));
      const mod = s % 3;
      const start = mod === 0 ? 0 : mod === 1 ? 8 : 4;
      return { sign: ((start + part) % 12) as SignIndex, deg: (d % span) * 20 };
    }

    case 'D24': {
      const span = 30 / 24;
      const part = Math.min(23, Math.floor(d / span));
      const start = isOdd ? 4 : 3; // Leo for odd, Cancer for even
      return { sign: ((start + part) % 12) as SignIndex, deg: (d % span) * 24 };
    }

    case 'D27': {
      const span = 30 / 27;
      const part = Math.min(26, Math.floor(d / span));
      const elem = s % 4; // 0 Fire, 1 Earth, 2 Air, 3 Water
      const start = elem === 0 ? 0 : elem === 1 ? 3 : elem === 2 ? 6 : 9;
      return { sign: ((start + part) % 12) as SignIndex, deg: (d % span) * 27 };
    }

    case 'D30': {
      // Parashara Trimshamsha unequal segments
      if (isOdd) {
        if (d < 5) return { sign: 0, deg: (d / 5) * 30, deity: 'Agni (Mars)' };
        if (d < 10) return { sign: 10, deg: ((d - 5) / 5) * 30, deity: 'Vayu (Saturn)' };
        if (d < 18) return { sign: 8, deg: ((d - 10) / 8) * 30, deity: 'Indra (Jupiter)' };
        if (d < 25) return { sign: 2, deg: ((d - 18) / 7) * 30, deity: 'Kubera (Mercury)' };
        return { sign: 6, deg: ((d - 25) / 5) * 30, deity: 'Varuna (Venus)' };
      } else {
        if (d < 5) return { sign: 1, deg: (d / 5) * 30, deity: 'Varuna (Venus)' };
        if (d < 12) return { sign: 5, deg: ((d - 5) / 7) * 30, deity: 'Kubera (Mercury)' };
        if (d < 20) return { sign: 11, deg: ((d - 12) / 8) * 30, deity: 'Indra (Jupiter)' };
        if (d < 25) return { sign: 9, deg: ((d - 20) / 5) * 30, deity: 'Vayu (Saturn)' };
        return { sign: 7, deg: ((d - 25) / 5) * 30, deity: 'Agni (Mars)' };
      }
    }

    case 'D40': {
      const span = 30 / 40;
      const part = Math.min(39, Math.floor(d / span));
      const start = isOdd ? 0 : 6;
      return { sign: ((start + part) % 12) as SignIndex, deg: (d % span) * 40 };
    }

    case 'D45': {
      const span = 30 / 45;
      const part = Math.min(44, Math.floor(d / span));
      const mod = s % 3;
      const start = mod === 0 ? 0 : mod === 1 ? 4 : 8;
      return { sign: ((start + part) % 12) as SignIndex, deg: (d % span) * 45 };
    }

    case 'D60': {
      const part = Math.min(59, Math.floor(d / 0.5));
      const sign = ((s + part) % 12) as SignIndex;
      const deityIdx = isOdd ? part : 59 - part;
      return { sign, deg: (d % 0.5) * 60, deity: SHASHTIAMSHA_DEITIES[deityIdx] };
    }

    case 'D72': {
      const span = 30 / 72;
      const part = Math.min(71, Math.floor(d / span));
      const start = (s * 9) % 12;
      return { sign: ((start + part) % 12) as SignIndex, deg: (d % span) * 72, deity: `Pada ${(part % 9) + 1}` };
    }

    case 'D81': {
      // Navanavamsha: D9 of D9
      const d9Total = Math.floor(lon / (30 / 9));
      const d9Sign = d9Total % 12;
      const d9Deg = (lon % (30 / 9)) * 9;
      const subSpan = 30 / 9;
      const subPart = Math.min(8, Math.floor(d9Deg / subSpan));
      const start = (d9Sign * 9) % 12;
      return { sign: ((start + subPart) % 12) as SignIndex, deg: (d9Deg % subSpan) * 9, deity: `Nava ${subPart + 1}/9` };
    }

    case 'D108': {
      // Ashtottaramsha: D12 of D9 (or 108 equal parts per 30° sign)
      const span = 30 / 108;
      const part = Math.min(107, Math.floor(d / span));
      const navSign = Math.floor(lon / (30 / 9)) % 12;
      const subInNav = part % 12;
      return { sign: ((navSign + subInNav) % 12) as SignIndex, deg: (d % span) * 108, deity: `Amsha ${part + 1}/108` };
    }
  }
}

export function computeAllVargas(
  lagnaLon: number,
  planets: Record<PlanetId, PlanetPosition>,
  options: VargaOptions = {},
): Record<VargaCode, VargaChart> {
  const result = {} as Record<VargaCode, VargaChart>;
  for (const meta of VARGA_LIST) {
    const l = getVargaSignAndDeg(lagnaLon, meta.code, options);
    const pMap = {} as Record<PlanetId, { sign: SignIndex; deg: number; house: number; deity?: string }>;
    let vargottamaCount = 0;
    for (const pid of ALL_PLANETS) {
      const v = getVargaSignAndDeg(planets[pid].siderealLon, meta.code, options);
      pMap[pid] = {
        sign: v.sign,
        deg: v.deg,
        house: houseFrom(v.sign, l.sign),
        deity: v.deity,
      };
      if (v.sign === planets[pid].sign) vargottamaCount++;
    }
    result[meta.code] = {
      code: meta.code,
      division: meta.division,
      name: meta.name,
      meaning: meta.meaning,
      lagnaSign: l.sign,
      lagnaDeg: l.deg,
      planets: pMap,
      vargottamaCount,
    };
  }
  return result;
}
