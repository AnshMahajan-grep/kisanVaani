import type { AddressInfo } from 'node:net';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from './app.mjs';
import { buildSystemPrompt, generateAIResponse } from './groqService.mjs';
import { compareMandis } from '../src/utils/mandiEngine';
import { buildFollowUpFallback, detectRequestedLanguage } from '../src/utils/aiClient';

describe('Groq Backend Service & Fallback', () => {
  const sampleComparison = compareMandis('tomato', 500, 'Bangalore');

  it('falls back immediately when GROQ_API_KEY is missing', async () => {
    const mockFetch = vi.fn();
    const res = await generateAIResponse(
      {
        message: 'Where should I sell 500 kg tomatoes in Bangalore?',
        language: 'en-IN',
        comparison: sampleComparison,
        fallbackText: sampleComparison.spokenSummary['en-IN'],
      },
      { apiKey: '', fetchImpl: mockFetch }
    );

    expect(mockFetch).not.toHaveBeenCalled();
    expect(res.source).toBe('fallback');
    expect(res.reason).toBe('missing_api_key');
    expect(res.reply).toBe(sampleComparison.spokenSummary['en-IN']);
  });

  it('falls back gracefully on Groq HTTP 429 rate limit or 500 error', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({ error: 'rate_limit' }),
    });

    const res = await generateAIResponse(
      {
        message: 'Why should I sell in this mandi?',
        language: 'en-IN',
        comparison: sampleComparison,
        fallbackText: 'Fallback explanation',
      },
      { apiKey: 'test-key', fetchImpl: mockFetch }
    );

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(res.source).toBe('fallback');
    expect(res.reason).toBe('groq_http_429');
    expect(res.reply).toBe('Fallback explanation');
  });

  it('falls back gracefully on network failure or timeout', async () => {
    const abortErr = new Error('The operation was aborted');
    abortErr.name = 'AbortError';
    const mockFetch = vi.fn().mockRejectedValue(abortErr);

    const res = await generateAIResponse(
      {
        message: 'How much profit will I make?',
        language: 'hi-IN',
        comparison: sampleComparison,
        fallbackText: 'Fallback Hindi response',
      },
      { apiKey: 'test-key', fetchImpl: mockFetch }
    );

    expect(res.source).toBe('fallback');
    expect(res.reason).toBe('timeout');
    expect(res.reply).toBe('Fallback Hindi response');
  });

  it('returns Groq AI response and passes deterministic mandiEngine context', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [
          {
            message: {
              content:
                'KR Market (Kalasipalya) is best for your 500 kg tomatoes with ₹10,135 net earnings because transport is only ₹420.',
            },
          },
        ],
      }),
    });

    const res = await generateAIResponse(
      {
        message: 'Why should I sell in this mandi?',
        language: 'en-IN',
        comparison: sampleComparison,
        history: [{ role: 'farmer', text: '500 kg tomatoes in Bangalore' }],
        fallbackText: 'Fallback explanation',
      },
      { apiKey: 'test-key', fetchImpl: mockFetch }
    );

    expect(res.source).toBe('groq');
    expect(res.reply).toContain('KR Market');

    const prompt = buildSystemPrompt('gu-IN', sampleComparison, {});
    expect(prompt).toContain('KR Market (Kalasipalya)');
    expect(prompt).toContain('NEVER invent');
    expect(prompt).toContain('Gujarati');
  });

  it('serves /api/health and /api/chat Express endpoints properly', async () => {
    const app = createApp({ apiKey: '' });
    const server = app.listen(0);
    const { port } = server.address() as AddressInfo;

    try {
      const healthRes = await fetch(`http://127.0.0.1:${port}/api/health`);
      expect(healthRes.status).toBe(200);
      expect(await healthRes.json()).toEqual({ ok: true, groqConfigured: false });

      const badRes = await fetch(`http://127.0.0.1:${port}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      expect(badRes.status).toBe(400);

      const chatRes = await fetch(`http://127.0.0.1:${port}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: 'Which mandi is closest?',
          language: 'en-IN',
          fallbackText: 'KR Market is closest at 12 km.',
        }),
      });
      expect(chatRes.status).toBe(200);
      const body = await chatRes.json();
      expect(body).toEqual({
        reply: 'KR Market is closest at 12 km.',
        source: 'fallback',
        reason: 'missing_api_key',
      });
    } finally {
      server.close();
    }
  });

  it('handles contextual follow-up fallbacks and language detection', () => {
    expect(detectRequestedLanguage('Explain this in simple Gujarati', 'en-IN')).toBe('gu-IN');
    expect(buildFollowUpFallback('Which mandi is closest?', sampleComparison, 'en-IN')).toContain(
      '12 km'
    );
    expect(
      buildFollowUpFallback('What if I wait two more days?', sampleComparison, 'en-IN')
    ).toContain('high perishability');
    expect(buildFollowUpFallback('How much profit will I make?', sampleComparison, 'en-IN')).toContain(
      'net earnings'
    );
  });
});
