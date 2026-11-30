import type {
  ComparisonResult,
  ConversationMessage,
  ExtractedEntities,
  LanguageCode,
} from '../types/kisanvaani';
import { formatINR } from './mandiEngine';

export interface AIChatRequest {
  message: string;
  language: LanguageCode;
  extracted: ExtractedEntities;
  comparison: ComparisonResult | null;
  history: Array<{ role: 'farmer' | 'assistant'; text: string }>;
  fallbackText: string;
}

export interface AIChatResponse {
  reply: string;
  source: 'groq' | 'fallback';
  reason?: string;
}

export async function requestAIChatResponse(
  payload: AIChatRequest,
  timeoutMs = 10000
): Promise<AIChatResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!res.ok) {
      return { reply: payload.fallbackText, source: 'fallback', reason: `http_${res.status}` };
    }

    const data = (await res.json()) as Partial<AIChatResponse>;
    if (!data.reply || typeof data.reply !== 'string') {
      return { reply: payload.fallbackText, source: 'fallback', reason: 'empty_reply' };
    }

    return {
      reply: data.reply,
      source: data.source === 'groq' ? 'groq' : 'fallback',
      reason: data.reason,
    };
  } catch {
    return { reply: payload.fallbackText, source: 'fallback', reason: 'network_error' };
  } finally {
    clearTimeout(timer);
  }
}

export function detectRequestedLanguage(
  text: string,
  currentLang: LanguageCode
): LanguageCode {
  const lower = text.toLowerCase();
  if (/\b(gujarati|gujrati)\b|ગુજરાતી|गुजराती/.test(lower)) return 'gu-IN';
  if (/\b(hindi)\b|हिंदी|हिन्दी|હિન્દી/.test(lower)) return 'hi-IN';
  if (/\b(english)\b|अंग्रेजी|અંગ્રેજી/.test(lower)) return 'en-IN';
  return currentLang;
}

export function buildFollowUpFallback(
  question: string,
  comparison: ComparisonResult,
  lang: LanguageCode
): string {
  const lower = question.toLowerCase();
  const best = comparison.recommended;
  const closest = [...comparison.markets].sort((a, b) => a.distanceKm - b.distanceKm)[0];

  // Closest mandi
  if (/(closest|nearest|near|distance|नजदीक|पास|दूरी|નજીક|અંતર)/.test(lower)) {
    if (lang === 'hi-IN') {
      return `${closest.name} सबसे नजदीक (${closest.distanceKm} किमी) है, जहाँ अनुमानित शुद्ध कमाई ${formatINR(closest.netEarnings)} है।`;
    }
    if (lang === 'gu-IN') {
      return `${closest.name} સૌથી નજીક (${closest.distanceKm} કિમી) છે, જ્યાં અંદાજિત ચોખ્ખી કમાણી ${formatINR(closest.netEarnings)} છે.`;
    }
    return `${closest.name} is the closest mandi at ${closest.distanceKm} km away, with estimated net earnings of ${formatINR(closest.netEarnings)}.`;
  }

  // Wait vs sell now
  if (/(wait|store|hold|days|रुक|रोक|ठहर|રાહ|સંગ્રહ|દિવસ)/.test(lower)) {
    const { perishability, shelfLifeDays } = comparison.crop;
    if (lang === 'hi-IN') {
      return perishability === 'high'
        ? `${comparison.crop.names['hi-IN']} जल्दी खराब होने वाली फसल है (लगभग ${shelfLifeDays} दिन)। 2 दिन रुकने से वजन और गुणवत्ता घट सकती है, इसलिए आज ${best.name} में बेचना बेहतर रहेगा।`
        : `${comparison.crop.names['hi-IN']} लगभग ${shelfLifeDays} दिन तक सुरक्षित रह सकती है। यदि आपके पास सूखा भंडारण है तो आप 2 दिन भाव देख सकते हैं, वरना आज ${best.name} में ${formatINR(best.netEarnings)} की शुद्ध कमाई मिल रही है।`;
    }
    if (lang === 'gu-IN') {
      return perishability === 'high'
        ? `${comparison.crop.names['gu-IN']} જલ્દી બગડી જાય તેવો પાક છે (અંદાજે ${shelfLifeDays} દિવસ). 2 દિવસ રાહ જોવાથી વજન અને ગુણવત્તા ઘટી શકે છે, તેથી આજે ${best.name} માં વેચવું વધુ સારું છે.`
        : `${comparison.crop.names['gu-IN']} અંદાજે ${shelfLifeDays} દિવસ ટકી શકે છે. જો સૂકો સંગ્રહ હોય તો 2 દિવસ રાહ જોઈ શકાય, નહીંતર આજે ${best.name} માં ${formatINR(best.netEarnings)} ચોખ્ખી કમાણી મળે છે.`;
    }
    return perishability === 'high'
      ? `${comparison.crop.names['en-IN']} has high perishability (~${shelfLifeDays} days shelf life). Waiting two more days risks spoilage and lower prices, so selling today at ${best.name} is safer.`
      : `${comparison.crop.names['en-IN']} has a shelf life of around ${shelfLifeDays} days. If you have safe dry storage you may wait briefly, otherwise ${best.name} offers ${formatINR(best.netEarnings)} net earnings today.`;
  }

  // Profit / expenses breakdown
  if (/(profit|earn|net|expense|cost|transport|fee|कमाई|मुनाफा|खर्च|ભાડું|ખર્ચ|કમાણી|નફો)/.test(lower)) {
    if (lang === 'hi-IN') {
      return `${best.name} में कुल बिक्री ${formatINR(best.grossRevenue)} होगी। परिवहन (${formatINR(best.transportCost)}), लदाई (${formatINR(best.loadingCost)}), मंडी शुल्क (${formatINR(best.marketFees)}) और अन्य खर्च (${formatINR(best.otherExpenses)}) घटाकर आपकी अनुमानित शुद्ध कमाई ${formatINR(best.netEarnings)} होगी।`;
    }
    if (lang === 'gu-IN') {
      return `${best.name} માં કુલ આવક ${formatINR(best.grossRevenue)} થશે. પરિવહન (${formatINR(best.transportCost)}), ભરાઈ-ઉતરાઈ (${formatINR(best.loadingCost)}), મંડી ફી (${formatINR(best.marketFees)}) અને અન્ય ખર્ચ (${formatINR(best.otherExpenses)}) બાદ કરતાં અંદાજિત ચોખ્ખી કમાણી ${formatINR(best.netEarnings)} થશે.`;
    }
    return `At ${best.name}, your gross revenue is ${formatINR(best.grossRevenue)}. After ${formatINR(best.transportCost)} transport, ${formatINR(best.loadingCost)} loading, ${formatINR(best.marketFees)} market fees, and ${formatINR(best.otherExpenses)} other expenses, your estimated net earnings are ${formatINR(best.netEarnings)}.`;
  }

  return comparison.spokenSummary[lang];
}

export function mapHistoryForBackend(
  messages: ConversationMessage[]
): Array<{ role: 'farmer' | 'assistant'; text: string }> {
  return messages.slice(-6).map((m) => ({ role: m.role, text: m.text }));
}
