import { describe, expect, test } from 'vitest';
import {
  bbpHistogram,
  bbpSummary,
  bbpValue,
  buildBbpSeries,
  computeBbpStats,
  groupBbp,
  itemBbp,
  type BbpItem,
} from '@/lib/analyticsBbp';
import { normalizeOffer } from '@/lib/analyticsAggregate';
import { buildSeries, groupBy } from '@/lib/analyticsSeries';
import type { AnalyticsFilters } from '@/lib/analytics';
import type { AnalyticsOfferRow } from '@/lib/analyticsQuery';

// One BBP line item; the defaults are a won 10 t HRS line at 700 EUR/t, EUR/PLN 4.3.
function bbpItem(over: Partial<BbpItem> = {}): BbpItem {
  return {
    offerId: 1,
    decision: 'won',
    steelType: 'HRS',
    grade: 'S235JR+N',
    thickness: 4,
    width: 1500,
    length: 3000,
    tons: 10,
    pglEur: 650,
    marginPct: 7.6923,
    bbpEur: 700,
    rate: 4.3,
    userId: 7,
    clientId: 3,
    basisDate: '2026-11-10',
    ...over,
  };
}

describe('itemBbp - definition B: PGL x (1 + margin %)', () => {
  test('worked example: PGL 645 at 8 % margin is 696.60 EUR/t', () => {
    expect(itemBbp(645, 8)).toBeCloseTo(696.6, 10);
  });

  test('zero margin leaves the PGL; a negative margin lowers it', () => {
    expect(itemBbp(650, 0)).toBe(650);
    expect(itemBbp(650, -2)).toBeCloseTo(637, 10);
  });

  test('an item that cannot be priced yields null, never 0', () => {
    expect(itemBbp(undefined, 8)).toBeNull();
    expect(itemBbp(645, undefined)).toBeNull();
    expect(itemBbp(0, 8)).toBeNull();
    expect(itemBbp(Number.NaN, 8)).toBeNull();
    expect(itemBbp('645', 8)).toBeNull();
  });

  test('a margin that would make the price zero, negative or infinite is rejected', () => {
    expect(itemBbp(645, -100)).toBeNull();
    expect(itemBbp(645, -150)).toBeNull();
    expect(itemBbp(645, 1e308)).toBeNull();
  });
});

describe('computeBbpStats', () => {
  test('averages are weighted by tonnage: 100 t @ 700 and 10 t @ 760 give 705.45', () => {
    const stats = computeBbpStats(
      [bbpItem({ tons: 100, bbpEur: 700 }), bbpItem({ offerId: 2, tons: 10, bbpEur: 760 })],
      'EUR'
    );
    expect(stats.avg).toBeCloseTo(77600 / 110, 6);
    expect(stats.tons).toBe(110);
    expect(stats.items).toBe(2);
    expect(stats.offers).toBe(2);
    expect(stats.min).toBe(700);
    expect(stats.max).toBe(760);
  });

  test('the median is the tonnage median, not the median line item', () => {
    // Three lines, but 80 of the 100 t sit at 720 - that is where the tonnage was sold.
    const stats = computeBbpStats(
      [
        bbpItem({ tons: 10, bbpEur: 680 }),
        bbpItem({ tons: 80, bbpEur: 720 }),
        bbpItem({ tons: 10, bbpEur: 900 }),
      ],
      'EUR'
    );
    expect(stats.median).toBe(720);
    expect(stats.p25).toBe(720);
    expect(stats.p75).toBe(720);
  });

  test('quartiles over evenly weighted lines', () => {
    const stats = computeBbpStats(
      [700, 710, 720, 730].map((v) => bbpItem({ tons: 25, bbpEur: v })),
      'EUR'
    );
    expect(stats.p25).toBe(700);
    expect(stats.median).toBe(710);
    expect(stats.p75).toBe(720);
  });

  test('PLN converts each line with its own offer rate before averaging', () => {
    const stats = computeBbpStats(
      [bbpItem({ tons: 10, bbpEur: 700, rate: 4.0 }), bbpItem({ tons: 10, bbpEur: 700, rate: 4.5 })],
      'PLN'
    );
    expect(stats.avg).toBeCloseTo((2800 * 10 + 3150 * 10) / 20, 6);
    expect(stats.avgPgl).toBeCloseTo((650 * 4.0 + 650 * 4.5) / 2, 6);
  });

  test('average PGL and margin are tonnage-weighted too', () => {
    const stats = computeBbpStats(
      [
        bbpItem({ tons: 30, pglEur: 640, marginPct: 6 }),
        bbpItem({ tons: 10, pglEur: 680, marginPct: 10 }),
      ],
      'EUR'
    );
    expect(stats.avgPgl).toBeCloseTo((640 * 30 + 680 * 10) / 40, 6);
    expect(stats.avgMarginPct).toBeCloseTo((6 * 30 + 10 * 10) / 40, 6);
  });

  test('no items -> every figure null, counts 0', () => {
    const stats = computeBbpStats([], 'EUR');
    expect(stats).toMatchObject({ items: 0, offers: 0, tons: 0, avg: null, median: null, min: null });
  });
});

describe('bbpSummary', () => {
  test('splits into all / won / lost / pending', () => {
    const items = [
      bbpItem({ decision: 'won', tons: 10, bbpEur: 700 }),
      bbpItem({ decision: 'lost', tons: 10, bbpEur: 740 }),
      bbpItem({ decision: 'pending', tons: 20, bbpEur: 720 }),
    ];
    const summary = bbpSummary(items, 'EUR');
    expect(summary.won.avg).toBe(700);
    expect(summary.lost.avg).toBe(740);
    expect(summary.pending.avg).toBe(720);
    expect(summary.all.avg).toBeCloseTo((7000 + 7400 + 14400) / 40, 6);
  });
});

describe('bbpValue', () => {
  test('EUR is the stored value, PLN uses the line rate', () => {
    expect(bbpValue(bbpItem({ bbpEur: 700, rate: 4.25 }), 'EUR')).toBe(700);
    expect(bbpValue(bbpItem({ bbpEur: 700, rate: 4.25 }), 'PLN')).toBeCloseTo(2975, 6);
  });
});

describe('buildBbpSeries', () => {
  test('one bucket per period step, null where a segment sold nothing', () => {
    const items = [
      bbpItem({ decision: 'won', basisDate: '2026-10-05', tons: 10, bbpEur: 700 }),
      bbpItem({ decision: 'lost', basisDate: '2026-10-20', tons: 10, bbpEur: 760 }),
      bbpItem({ decision: 'won', basisDate: '2026-12-01', tons: 10, bbpEur: 710 }),
    ];
    const series = buildBbpSeries(items, '2026-10-01', '2026-12-31', 'month', 'EUR');
    expect(series.map((b) => b.bucket)).toEqual(['2026-10-01', '2026-11-01', '2026-12-01']);
    expect(series[0].values.won).toBe(700);
    expect(series[0].values.lost).toBe(760);
    expect(series[0].values.all).toBe(730);
    expect(series[1].values.all).toBeNull();
    expect(series[2].values.lost).toBeNull();
    expect(series[2].tons.won).toBe(10);
  });

  test('without a period the axis spans the data', () => {
    const series = buildBbpSeries(
      [bbpItem({ basisDate: '2026-03-15' }), bbpItem({ basisDate: '2026-05-02' })],
      null,
      null,
      'month',
      'EUR'
    );
    expect(series.map((b) => b.bucket)).toEqual(['2026-03-01', '2026-04-01', '2026-05-01']);
  });
});

describe('groupBbp', () => {
  test('per steel type with won and lost side by side, biggest tonnage first', () => {
    const items = [
      bbpItem({ steelType: 'HRS', decision: 'won', tons: 10, bbpEur: 700 }),
      bbpItem({ steelType: 'HRS', decision: 'lost', tons: 10, bbpEur: 730 }),
      bbpItem({ steelType: 'HDG', decision: 'won', tons: 50, bbpEur: 820 }),
    ];
    const groups = groupBbp(items, 'steelType', 'EUR');
    expect(groups.map((g) => g.key)).toEqual(['HDG', 'HRS']);
    const hrs = groups[1];
    expect(hrs.stats.won.avg).toBe(700);
    expect(hrs.stats.lost.avg).toBe(730);
    expect(hrs.stats.all.tons).toBe(20);
  });

  test('items without a key fall into the shared "other" bucket', () => {
    const groups = groupBbp([bbpItem({ clientId: null })], 'client', 'EUR');
    expect(groups[0].key).toBe('__other__');
  });
});

describe('bbpHistogram', () => {
  test('nice band width, every line in exactly one band, tonnage split by decision', () => {
    const items = [
      bbpItem({ decision: 'won', tons: 10, bbpEur: 701 }),
      bbpItem({ decision: 'won', tons: 5, bbpEur: 709 }),
      bbpItem({ decision: 'lost', tons: 8, bbpEur: 760 }),
      bbpItem({ decision: 'pending', tons: 2, bbpEur: 830 }),
    ];
    const bands = bbpHistogram(items, 'EUR', 14);
    const step = bands[0].to - bands[0].from;
    expect([5, 10, 20, 25, 50]).toContain(step);
    expect(bands[0].from).toBeLessThanOrEqual(701);
    expect(bands[bands.length - 1].to).toBeGreaterThan(830);
    const total = bands.reduce((s, b) => s + b.tons.won + b.tons.lost + b.tons.pending, 0);
    expect(total).toBeCloseTo(25, 6);
    const wonTons = bands.reduce((s, b) => s + b.tons.won, 0);
    expect(wonTons).toBeCloseTo(15, 6);
  });

  test('a price on a band boundary lands in the band it starts, despite float noise', () => {
    // 700 x 1.1 = 770.0000000000001 and 1000 x 0.71 = 709.9999999999999 in floating point.
    const items = [
      bbpItem({ tons: 1, bbpEur: 700 }),
      bbpItem({ tons: 1, bbpEur: 709.9999999999999 }),
      bbpItem({ tons: 1, bbpEur: 800 }),
    ];
    const bands = bbpHistogram(items, 'EUR', 10);
    const band = bands.find((b) => b.from === 710);
    expect(band?.items).toBe(1);
  });

  test('handles a large set without blowing the call stack', () => {
    const items = Array.from({ length: 200_000 }, (_, i) => bbpItem({ tons: 1, bbpEur: 600 + (i % 300) }));
    expect(() => bbpHistogram(items, 'EUR')).not.toThrow();
  });

  test('a single price still gets one band; no items get none', () => {
    expect(bbpHistogram([bbpItem({ bbpEur: 700 })], 'EUR')).toHaveLength(1);
    expect(bbpHistogram([], 'EUR')).toEqual([]);
  });
});

describe('normalizeOffer carries BBP line items', () => {
  const filters: AnalyticsFilters = {
    dateFrom: '',
    dateTo: '',
    basis: 'created',
    granularity: 'month',
    userIds: [],
    steelTypes: [],
    statuses: [],
    decisions: [],
    clientIds: [],
  };

  function row(zestawienie: unknown[], over: Partial<AnalyticsOfferRow> = {}): AnalyticsOfferRow {
    return {
      id: 30,
      root_offer_id: null,
      version_number: 1,
      display_name: 'offer_30',
      status: 'sent',
      client_decision: 'won',
      client_decision_reason: null,
      user_id: 7,
      owner_name: 'Seller',
      owner_email: null,
      client_id: 3,
      client_company: 'Client',
      created_date: '2026-11-10',
      sent_date: null,
      decided_date: null,
      offer_data: { zestawienie, eurPlnRate: 4.25 },
      ...over,
    };
  }

  const hrs = { type: 'HRS', grade: 'S235JR+N', thickness: 4, width: 1500, length: 3000, tons: 100, totalValue: 80000, pgl: 645, inputs: { marginPct: 8 } };
  const hdg = { type: 'HDG', grade: 'DX51D', thickness: 1, width: 1250, length: 2500, tons: 10, totalValue: 9000, pgl: 700, inputs: { marginPct: 10 } };
  const legacy = { type: 'HRS', tons: 5, totalValue: 4000, pgl: 645 };

  test('one BBP item per priceable line, offer-level BBP tonnage-weighted', () => {
    const offer = normalizeOffer(row([hrs, hdg, legacy]), filters)!;
    expect(offer.bbpItems).toHaveLength(2);
    expect(offer.bbpSkipped).toBe(1);
    expect(offer.bbpItems[0]).toMatchObject({ steelType: 'HRS', tons: 100, pglEur: 645, marginPct: 8, rate: 4.25, decision: 'won', basisDate: '2026-11-10' });
    expect(offer.bbpItems[0].bbpEur).toBeCloseTo(696.6, 10);
    // (696.6 x 100 + 770 x 10) / 110
    expect(offer.bbpEur).toBeCloseTo((69660 + 7700) / 110, 2);
    expect(offer.bbpPln).toBeCloseTo(((69660 + 7700) / 110) * 4.25, 1);
  });

  test('the steel-type filter narrows BBP items like it narrows tonnage', () => {
    const offer = normalizeOffer(row([hrs, hdg]), { ...filters, steelTypes: ['HDG'] })!;
    expect(offer.bbpItems.map((i) => i.steelType)).toEqual(['HDG']);
    expect(offer.bbpEur).toBeCloseTo(770, 6);
  });

  test('an offer with no priceable line has no BBP', () => {
    const offer = normalizeOffer(row([legacy]), filters)!;
    expect(offer.bbpItems).toEqual([]);
    expect(offer.bbpEur).toBeNull();
    expect(offer.bbpPln).toBeNull();
  });

  // BBP as a measure of the main panel: every breakdown and every time bucket carries it.
  test('groupBy carries a tonnage-weighted BBP per group, per steel type from its own lines', () => {
    const offer = normalizeOffer(row([hrs, hdg]), filters)!;
    const byType = groupBy([offer], 'steelType');
    expect(byType.find((g) => g.key === 'HRS')?.avgBbpEur).toBeCloseTo(696.6, 2);
    expect(byType.find((g) => g.key === 'HDG')?.avgBbpEur).toBeCloseTo(770, 2);
    expect(byType.find((g) => g.key === 'HDG')?.avgBbpPln).toBeCloseTo(770 * 4.25, 2);
  });

  test('groupBy by decision separates won and lost BBP', () => {
    const won = normalizeOffer(row([hrs]), filters)!;
    const lost = normalizeOffer(row([hdg], { id: 31, client_decision: 'lost' }), filters)!;
    const byDecision = groupBy([won, lost], 'decision');
    expect(byDecision.find((g) => g.key === 'won')?.avgBbpEur).toBeCloseTo(696.6, 2);
    expect(byDecision.find((g) => g.key === 'lost')?.avgBbpEur).toBeCloseTo(770, 2);
  });

  test('a group without priced lines has no BBP, not 0', () => {
    const offer = normalizeOffer(row([legacy]), filters)!;
    expect(groupBy([offer], 'steelType')[0].avgBbpEur).toBeNull();
  });

  test('buildSeries carries the BBP of each bucket and null for empty buckets', () => {
    const oct = normalizeOffer(row([hrs], { created_date: '2026-10-10' }), filters)!;
    const dec = normalizeOffer(row([hdg], { id: 31, created_date: '2026-12-01' }), filters)!;
    const series = buildSeries([oct, dec], '2026-10-01', '2026-12-31', 'month');
    expect(series.map((b) => b.avgBbpEur)).toEqual([
      expect.closeTo(696.6, 2),
      null,
      expect.closeTo(770, 2),
    ]);
    expect(series[2].avgBbpPln).toBeCloseTo(770 * 4.25, 2);
  });
});
