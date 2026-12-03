import { describe, expect, it } from 'vitest';
import { Rng } from '../scripts/demo-data/random';
import { draftItem, priceItem, transportEurPerTon } from '../scripts/demo-data/items';
import { DEFAULT_PRICE_BOOK } from '@/lib/priceBook';
import { DEFAULT_SETTINGS } from '@/lib/currency';
import { computeItemPricing } from '@/lib/pricingEngine';
import { validateOfferItems } from '@/lib/offerItemValidation';
import type { SteelType } from '@/lib/calculatorData';

const TYPES: SteelType[] = ['HRS', 'CR', 'HDG', 'PICKLED', 'TEARDROP', 'ZM'];

describe('demo data generator', () => {
  it('Rng is deterministic for a seed', () => {
    const a = new Rng(42);
    const b = new Rng(42);
    const seqA = Array.from({ length: 20 }, () => a.int(0, 1000));
    const seqB = Array.from({ length: 20 }, () => b.int(0, 1000));
    expect(seqA).toEqual(seqB);
    expect(new Rng(43).int(0, 1000)).not.toBe(seqA[0]);
  });

  it('generated items pass the API item check and re-price to the stored numbers', () => {
    const rng = new Rng(7);
    for (let round = 0; round < 40; round++) {
      const drafts = TYPES.map((type) =>
        draftItem(rng, DEFAULT_PRICE_BOOK, type, {
          marginPct: rng.pick([3, 7, 9.5, 12]),
          pgl: 600,
          incoterm: rng.chance(0.2) ? 'FCA_KRAKOW' : 'CPT',
          projectFlow: rng.chance(0.5),
        })
      );
      const transport = transportEurPerTon(drafts, rng.pick([80, 300, 640]), DEFAULT_SETTINGS, 4.3);
      const items = drafts.map((d, i) => priceItem(d, i + 1, transport, DEFAULT_SETTINGS, DEFAULT_PRICE_BOOK));

      expect(validateOfferItems({ zestawienie: items })).toBeNull();
      for (const item of items) {
        expect(item.tons).toBeGreaterThanOrEqual(1);
        expect(item.tons).toBeLessThanOrEqual(60);
        const again = computeItemPricing(item, item.pgl, DEFAULT_SETTINGS, DEFAULT_PRICE_BOOK);
        expect(again?.finalPrice).toBe(item.finalPrice);
        expect(again?.totalValue).toBe(item.totalValue);
      }
    }
  });
});
