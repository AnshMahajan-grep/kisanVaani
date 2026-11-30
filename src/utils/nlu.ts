import dataset from '../data/mandis.json';
import type { CropId, CropMetadata, ExtractedEntities, MandiDataset } from '../types/kisanvaani';

const typedDataset = dataset as MandiDataset;

const INDIC_DIGIT_MAP: Record<string, string> = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
  '૦': '0', '૧': '1', '૨': '2', '૩': '3', '૪': '4',
  '૫': '5', '૬': '6', '૭': '7', '૮': '8', '૯': '9',
};

const WORD_NUMBERS: Array<{ pattern: RegExp; value: number }> = [
  { pattern: /\b(one thousand|ek hajar|ek hazar|एक हजार|એક હજાર)\b/i, value: 1000 },
  { pattern: /\b(five hundred|panch sau|paanch sau|panch so|पांच सौ|પાંચ સો)\b/i, value: 500 },
  { pattern: /\b(four hundred|char sau|chaar sau|चार सौ|ચાર સો)\b/i, value: 400 },
  { pattern: /\b(three hundred|teen sau|tin sau|तीन सौ|ત્રણ સો)\b/i, value: 300 },
  { pattern: /\b(two hundred|do sau|be so|दो सौ|બે સો)\b/i, value: 200 },
  { pattern: /\b(one hundred|ek sau|ek so|एक सौ|એક સો)\b/i, value: 100 },
  { pattern: /\b(fifty|pachas|pachaas|पचास|પચાસ)\b/i, value: 50 },
  { pattern: /\b(ten|das|દસ|दस)\b/i, value: 10 },
  { pattern: /\b(five|panch|paanch|पांच|પાંચ)\b/i, value: 5 },
  { pattern: /\b(two|do|be|दो|બે)\b/i, value: 2 },
  { pattern: /\b(one|ek|एक|એક)\b/i, value: 1 },
];

export function normalizeDigits(input: string): string {
  return input.replace(/[०-९૦-૯]/g, (ch) => INDIC_DIGIT_MAP[ch] ?? ch);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isAsciiWord(str: string): boolean {
  return /^[a-zA-Z0-9\s]+$/.test(str);
}

export function extractCrop(text: string): CropId | undefined {
  const normalized = text.toLowerCase();
  const candidates: Array<{ id: CropId; alias: string }> = [];

  for (const crop of typedDataset.crops as CropMetadata[]) {
    for (const alias of crop.aliases) {
      candidates.push({ id: crop.id, alias: alias.toLowerCase() });
    }
  }

  // Prefer longer aliases first (e.g. "hari mirch" before "mirch")
  candidates.sort((a, b) => b.alias.length - a.alias.length);

  for (const { id, alias } of candidates) {
    if (isAsciiWord(alias)) {
      const regex = new RegExp(`\\b${escapeRegex(alias)}\\b`, 'i');
      if (regex.test(normalized)) {
        return id;
      }
    } else if (normalized.includes(alias)) {
      return id;
    }
  }

  return undefined;
}

function unitMultiplier(unitRaw: string | undefined): number {
  if (!unitRaw) return 1;
  const u = unitRaw.toLowerCase();
  if (/(quintal|kwintal|qtl|क्विंटल|ક્વિન્ટલ)/.test(u)) return 100;
  if (/(ton|tonne|टन|ટન)/.test(u)) return 1000;
  if (/(maund|man|मन|મણ)/.test(u)) return 20;
  return 1;
}

export function extractQuantityKg(text: string, allowBareNumber = false): number | undefined {
  const normalized = normalizeDigits(text).toLowerCase();

  // Pattern 1: number + explicit weight unit
  const unitRegex =
    /(\d+(?:\.\d+)?)\s*(kg|kilo|kilos|kilogram|kilograms|किलो|किग्रा|કિલો|કિગ્રા|quintal|quintals|kwintal|qtl|क्विंटल|ક્વિન્ટલ|ton|tons|tonne|tonnes|टन|ટન|maund|man|मन|મણ)\b/i;
  const unitMatch = normalized.match(unitRegex);
  if (unitMatch) {
    const num = parseFloat(unitMatch[1]);
    if (!Number.isNaN(num) && num > 0) {
      return Math.round(num * unitMultiplier(unitMatch[2]));
    }
  }

  // Pattern 2: Indic script unit immediately after number (word boundary \b doesn't always work on Devanagari/Gujarati)
  const indicUnitRegex =
    /(\d+(?:\.\d+)?)\s*(किलो|किग्रा|કિલો|કિગ્રા|क्विंटल|ક્વિન્ટલ|टन|ટન|मन|મણ)/;
  const indicMatch = normalized.match(indicUnitRegex);
  if (indicMatch) {
    const num = parseFloat(indicMatch[1]);
    if (!Number.isNaN(num) && num > 0) {
      return Math.round(num * unitMultiplier(indicMatch[2]));
    }
  }

  // Pattern 3: Spoken number words + optional unit
  for (const wn of WORD_NUMBERS) {
    if (wn.pattern.test(normalized)) {
      const afterWordUnit = normalized.match(
        /(quintal|quintals|kwintal|क्विंटल|ક્વિન્ટલ|ton|tonne|टन|ટન|maund|man|मन|મણ)/i
      );
      return Math.round(wn.value * unitMultiplier(afterWordUnit?.[1]));
    }
  }

  // Pattern 4: Bare number when answering a quantity follow-up (or lone number in query)
  if (allowBareNumber) {
    const bareMatch = normalized.match(/\b(\d+(?:\.\d+)?)\b/);
    if (bareMatch) {
      const num = parseFloat(bareMatch[1]);
      if (!Number.isNaN(num) && num > 0 && num <= 100000) {
        return Math.round(num);
      }
    }
  }

  return undefined;
}

function titleCaseCity(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');
}

export function extractLocation(text: string, allowBareLocation = false): string | undefined {
  const lower = text.toLowerCase().trim();

  // 1. Check all known hub keywords first
  for (const hub of typedDataset.hubs) {
    for (const kw of hub.keywords) {
      if (isAsciiWord(kw)) {
        const regex = new RegExp(`\\b${escapeRegex(kw)}\\b`, 'i');
        if (regex.test(lower)) {
          return titleCaseCity(kw);
        }
      } else if (lower.includes(kw)) {
        return kw;
      }
    }
  }

  // 2. Check common prepositions in English / Hinglish / Gujlish / Hindi / Gujarati
  const prepPatterns: RegExp[] = [
    /\b(?:from|in|near|at|village|city|town)\s+([a-zA-Z]{3,}(?:\s+[a-zA-Z]{3,})?)/i,
    /\b([a-zA-Z]{3,})\s+(?:mein|me|ma|se|thi|pas|paas|nearby)\b/i,
    /([\u0900-\u097F]{2,})\s*(?:में|से|के पास|नजदीक)/,
    /([\u0A80-\u0AFF]{2,})\s*(?:માં|થી|પાસે|નજીક)/,
  ];

  const stopWords = new Set([
    'mandi', 'market', 'rate', 'price', 'best', 'sell', 'selling', 'today',
    'have', 'tomato', 'tomatoes', 'onion', 'onions', 'potato', 'potatoes',
    'wheat', 'cotton', 'groundnut', 'rice', 'soybean', 'maize', 'mustard',
    'chilli', 'mango', 'kilo', 'quintal', 'mere', 'paas', 'maru', 'where',
  ]);

  for (const pattern of prepPatterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      const candidate = match[1].trim();
      if (!stopWords.has(candidate.toLowerCase())) {
        return titleCaseCity(candidate);
      }
    }
  }

  // 3. Bare location when responding to "Which village or city are you selling from?"
  if (allowBareLocation) {
    const cleaned = text
      .replace(/^(i am from|from|near|in|my village is|city is|village|હું|मैं)\s+/i, '')
      .replace(/[.,!?।]+$/g, '')
      .trim();
    if (cleaned.length >= 2 && cleaned.length <= 40 && !/^\d+$/.test(cleaned)) {
      return isAsciiWord(cleaned) ? titleCaseCity(cleaned) : cleaned;
    }
  }

  return undefined;
}

export function extractEntities(
  text: string,
  expectedMissing?: 'crop' | 'quantity' | 'location'
): ExtractedEntities {
  const crop = extractCrop(text);
  const quantityKg = extractQuantityKg(text, expectedMissing === 'quantity');
  const location = extractLocation(text, expectedMissing === 'location');

  return {
    crop,
    quantityKg,
    location,
  };
}
