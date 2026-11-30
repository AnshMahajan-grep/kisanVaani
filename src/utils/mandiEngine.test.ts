import { describe, expect, it } from 'vitest';
import { compareMandis } from './mandiEngine';
import { extractCrop, extractEntities, extractLocation, extractQuantityKg } from './nlu';

describe('Multilingual NLU Extraction', () => {
  it('extracts crop, quantity, and location from English query', () => {
    const res = extractEntities('I have 500 kg of tomatoes in Bangalore');
    expect(res.crop).toBe('tomato');
    expect(res.quantityKg).toBe(500);
    expect(res.location).toBe('Bangalore');
  });

  it('extracts entities from Hinglish mixed-language query', () => {
    const res = extractEntities(
      'Mere paas 500 kilo tomatoes hain, Bangalore mein best rate kya hai?'
    );
    expect(res.crop).toBe('tomato');
    expect(res.quantityKg).toBe(500);
    expect(res.location).toBe('Bangalore');
  });

  it('handles quintals, tonnes, and regional units (man/maund)', () => {
    expect(extractQuantityKg('10 quintal onions')).toBe(1000);
    expect(extractQuantityKg('2 ton wheat')).toBe(2000);
    expect(extractQuantityKg('10 મણ મગફળી')).toBe(200);
    expect(extractQuantityKg('५०० किलो टमाटर')).toBe(500);
  });

  it('handles Gujarati and Hindi crop aliases', () => {
    expect(extractCrop('મારી પાસે 500 કિલો ટમેટા છે')).toBe('tomato');
    expect(extractCrop('800 kg magfali Rajkot ma vechvu che')).toBe('groundnut');
    expect(extractCrop('मेरे पास प्याज है')).toBe('onion');
    expect(extractCrop('અમદાવાદમાં કપાસનો ભાવ')).toBe('cotton');
  });

  it('handles bare follow-up answers when expectedMissing is set', () => {
    expect(extractEntities('Bangalore', 'location').location).toBe('Bangalore');
    expect(extractEntities('750', 'quantity').quantityKg).toBe(750);
    expect(extractLocation('Devgad')).toBeUndefined();
    expect(extractLocation('Devgad', true)).toBe('Devgad');
  });
});

describe('Mandi Comparison Engine', () => {
  it('calculates exact gross revenue and net earnings for 500 kg tomatoes in Bangalore', () => {
    const result = compareMandis('tomato', 500, 'Bangalore');
    expect(result.markets).toHaveLength(3);

    for (const m of result.markets) {
      expect(m.grossRevenue).toBe(Math.round((500 / 100) * m.modalPrice));
      expect(m.totalExpenses).toBe(
        m.transportCost + m.loadingCost + m.marketFees + m.otherExpenses
      );
      expect(m.netEarnings).toBe(m.grossRevenue - m.totalExpenses);
    }

    // KR Market should win over Kolar even though Kolar has a higher modal price (2350 vs 2200)
    expect(result.recommended.id).toBe('blr-kr');
    expect(result.runnerUpByPrice?.id).toBe('blr-kolar');
    expect(result.recommended.netEarnings).toBeGreaterThan(
      result.runnerUpByPrice!.netEarnings
    );
  });

  it('matches Gujarat hubs for Anand and Rajkot', () => {
    const anand = compareMandis('cotton', 1000, 'Anand');
    expect(anand.hubRegion).toBe('Central Gujarat');
    expect(anand.markets).toHaveLength(3);

    const rajkot = compareMandis('groundnut', 800, 'Rajkot');
    expect(rajkot.hubRegion).toBe('Saurashtra Region');
    expect(rajkot.markets).toHaveLength(3);
  });
});
