const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_GROQ_MODEL = 'llama-3.3-70b-versatile';
const DEFAULT_TIMEOUT_MS = 8000;

const LANGUAGE_NAMES = {
  'en-IN': 'English (simple, clear Indian English)',
  'hi-IN': 'Hindi (simple, natural spoken Hindi in Devanagari script)',
  'gu-IN': 'Gujarati (simple, natural spoken Gujarati in Gujarati script)',
};

export function buildSystemPrompt(language, comparison, extracted) {
  const targetLang = LANGUAGE_NAMES[language] ?? LANGUAGE_NAMES['en-IN'];

  const contextBlock = comparison
    ? JSON.stringify({
        crop: comparison.crop?.names?.[language] ?? comparison.crop?.id,
        perishability: comparison.crop?.perishability,
        shelfLifeDays: comparison.crop?.shelfLifeDays,
        sampleTrend7dPerQuintal: comparison.crop?.sampleTrend7d,
        sellAdviceKey: comparison.crop?.sellAdviceKey,
        quantityKg: comparison.quantityKg,
        location: comparison.location,
        recommendedMandi: {
          name: comparison.recommended?.name,
          distanceKm: comparison.recommended?.distanceKm,
          modalPricePerQuintal: comparison.recommended?.modalPrice,
          grossRevenue: comparison.recommended?.grossRevenue,
          transportCost: comparison.recommended?.transportCost,
          loadingCost: comparison.recommended?.loadingCost,
          marketFees: comparison.recommended?.marketFees,
          otherExpenses: comparison.recommended?.otherExpenses,
          totalExpenses: comparison.recommended?.totalExpenses,
          netEarnings: comparison.recommended?.netEarnings,
        },
        allThreeMandis: (comparison.markets ?? []).map((m) => ({
          name: m.name,
          distanceKm: m.distanceKm,
          modalPricePerQuintal: m.modalPrice,
          grossRevenue: m.grossRevenue,
          totalExpenses: m.totalExpenses,
          netEarnings: m.netEarnings,
          isRecommended: m.isRecommended,
        })),
      })
    : JSON.stringify({ extracted: extracted ?? {} });

  return [
    'You are KisanVaani, a practical, respectful agricultural market assistant for Indian farmers.',
    `Respond ONLY in ${targetLang} unless the farmer explicitly asks you to explain in a specific language (e.g., "in simple Gujarati" or "in Hindi").`,
    'Keep your response concise (2 to 4 short sentences), warm, and easy to understand when read aloud via voice.',
    'STRICT RULES:',
    '1. NEVER invent, estimate, or recalculate mandi prices, transportation costs, market fees, net earnings, or rankings.',
    '2. Use ONLY the exact numbers from the structured SAMPLE DATA context below.',
    '3. If the farmer asks why a mandi is recommended, explain using the modal price vs transportation/expense difference from the context.',
    '4. If the farmer asks about waiting vs selling now, use the crop perishability, shelfLifeDays, and sampleTrend7dPerQuintal from the context.',
    '5. If no comparison context is available yet, politely ask only for the missing detail (crop, quantity, or village/city).',
    '6. Keep numbers clear (use ₹ / rupees) and remember these are demonstration SAMPLE DATA rates.',
    `STRUCTURED_CONTEXT: ${contextBlock}`,
  ].join('\n');
}

export async function generateAIResponse(payload, options = {}) {
  const {
    message,
    language = 'en-IN',
    extracted = {},
    comparison = null,
    history = [],
    fallbackText = '',
  } = payload ?? {};

  const apiKey = (options.apiKey ?? process.env.GROQ_API_KEY ?? '').trim();
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const model = options.model ?? process.env.GROQ_MODEL ?? DEFAULT_GROQ_MODEL;

  if (!apiKey) {
    return {
      reply: fallbackText,
      source: 'fallback',
      reason: 'missing_api_key',
    };
  }

  if (!message || typeof message !== 'string') {
    return {
      reply: fallbackText,
      source: 'fallback',
      reason: 'invalid_message',
    };
  }

  const systemPrompt = buildSystemPrompt(language, comparison, extracted);
  const recentHistory = Array.isArray(history)
    ? history.slice(-6).map((h) => ({
        role: h.role === 'farmer' ? 'user' : 'assistant',
        content: String(h.text ?? ''),
      }))
    : [];

  // Ensure the current message is the final user turn
  const messages = [
    { role: 'system', content: systemPrompt },
    ...recentHistory,
    { role: 'user', content: message },
  ];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.35,
        max_tokens: 260,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        reply: fallbackText,
        source: 'fallback',
        reason: `groq_http_${response.status}`,
      };
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content?.trim();

    if (!content) {
      return {
        reply: fallbackText,
        source: 'fallback',
        reason: 'empty_response',
      };
    }

    return {
      reply: content,
      source: 'groq',
    };
  } catch (err) {
    const isTimeout = err && err.name === 'AbortError';
    return {
      reply: fallbackText,
      source: 'fallback',
      reason: isTimeout ? 'timeout' : 'network_error',
    };
  } finally {
    clearTimeout(timer);
  }
}
