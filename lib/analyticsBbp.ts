// Backwards base price (BBP): the base price a seller actually sold at, read back out of the
// offers. Pure functions over plain data, browser-safe, so the panel can regroup, re-bucket and
// switch currency in memory without another round trip.
//
// DEFINITION (product owner, 2026-12-02, pending confirmation from the sales lead - see itemBbp):
//   BBP = PGL x (1 + margin % / 100), per line item, EUR/t.
// Every average is weighted by TONNAGE: a 100 t line at 700 and a 10 t line at 760 average to
// 705.45, not 730. Line items saved without a PGL or a margin % are left out (and counted as
// skipped) rather than counted as 0.
//
// PLN is each line's EUR figure times its OWN offer's frozen rate, so a rate change by the admin
// never rewrites history - the same rule as the rest of the panel (lib/analyticsAggregate.ts).

import type { SteelType } from './calculatorData';
import type { Currency } from './currency';
import {
  OTHER_KEY,
  STEEL_TYPE_SERIES_ORDER,
  type ClientDecision,
  type Granularity,
} from './analytics';
import { bucketStart, enumerateBuckets } from './analyticsPeriods';

/** One priced line item, as /api/analytics ships it. */
export interface BbpItem {
  offerId: number;
  decision: ClientDecision;
  steelType: SteelType | null;
  grade: string;
  thickness: number | null;
  width: number | null;
  length: number | null;
  tons: number;
  /** PGL of the line, EUR/t, as saved on the offer. */
  pglEur: number;
  marginPct: number;
  bbpEur: number;
  /** The offer's frozen EUR/PLN rate. */
  rate: number;
  userId: number | null;
  clientId: number | null;
  /** The date the line is bucketed on, per the panel's date basis. */
  basisDate: string | null;
}

/** 'all' plus each client decision: the four views every BBP figure is shown in. */
export type BbpSegment = 'all' | ClientDecision;
export const BBP_SEGMENTS: BbpSegment[] = ['all', 'won', 'lost', 'pending'];

export type BbpDimension = 'steelType' | 'grade' | 'salesperson' | 'client';

export interface BbpStats {
  items: number;
  /** Distinct offers the lines come from. */
  offers: number;
  tons: number;
  /** Tonnage-weighted average BBP in the requested currency per ton. */
  avg: number | null;
  /** Tonnage-weighted quantiles: the price below which that share of the TONNAGE was sold. */
  p25: number | null;
  median: number | null;
  p75: number | null;
  min: number | null;
  max: number | null;
  /** The two inputs of the BBP, weighted the same way, so the figure can be decomposed. */
  avgPgl: number | null;
  avgMarginPct: number | null;
}

export interface BbpBucket {
  bucket: string;
  values: Record<BbpSegment, number | null>;
  tons: Record<BbpSegment, number>;
}

export interface BbpGroup {
  key: string;
  stats: Record<BbpSegment, BbpStats>;
}

export interface BbpBand {
  /** Inclusive lower bound, in the requested currency per ton. */
  from: number;
  /** Exclusive upper bound. */
  to: number;
  tons: Record<ClientDecision, number>;
  items: number;
}

/**
 * The BBP of one line, EUR/t. THE single place the definition lives: if the sales lead confirms the
 * alternative (PGL + stored marza, where marza is taken on PGL + Σ Huta), change only this.
 * null when the line cannot be priced - a missing or non-positive PGL, or no margin %.
 */
export function itemBbp(pgl: unknown, marginPct: unknown): number | null {
  if (typeof pgl !== 'number' || !Number.isFinite(pgl) || pgl <= 0) return null;
  if (typeof marginPct !== 'number' || !Number.isFinite(marginPct)) return null;
  const bbp = pgl * (1 + marginPct / 100);
  // offer_data is stored JSON: a margin of -100 % or less, or one large enough to overflow,
  // is not a price anyone sold at and would poison every average it entered.
  return Number.isFinite(bbp) && bbp > 0 ? bbp : null;
}

/** Tonnage-weighted BBP sums, the additive form every grouping accumulates before dividing. */
export interface BbpWeights {
  /** Σ bbpEur × tons. */
  eur: number;
  /** Σ bbpEur × own rate × tons. */
  pln: number;
  tons: number;
}

export const EMPTY_BBP_WEIGHTS: BbpWeights = { eur: 0, pln: 0, tons: 0 };

/** Weights of the given lines, optionally only those of one steel type. */
export function bbpWeights(items: readonly BbpItem[], steelType?: string): BbpWeights {
  let eur = 0;
  let pln = 0;
  let tons = 0;
  for (const item of items) {
    if (steelType !== undefined && item.steelType !== steelType) continue;
    if (!(item.tons > 0)) continue;
    eur += item.bbpEur * item.tons;
    pln += item.bbpEur * item.rate * item.tons;
    tons += item.tons;
  }
  return { eur, pln, tons };
}

/** Average BBP per ton from weights, rounded to the cent; null when nothing was priced. */
export function bbpAverage(weights: BbpWeights): { eur: number | null; pln: number | null } {
  if (!(weights.tons > 0)) return { eur: null, pln: null };
  return {
    eur: Math.round((weights.eur / weights.tons) * 100) / 100,
    pln: Math.round((weights.pln / weights.tons) * 100) / 100,
  };
}

/** A line's BBP in the display currency. */
export function bbpValue(item: BbpItem, currency: Currency): number {
  return currency === 'PLN' ? item.bbpEur * item.rate : item.bbpEur;
}

function pglValue(item: BbpItem, currency: Currency): number {
  return currency === 'PLN' ? item.pglEur * item.rate : item.pglEur;
}

export function segmentItems(items: readonly BbpItem[], segment: BbpSegment): BbpItem[] {
  return segment === 'all' ? [...items] : items.filter((i) => i.decision === segment);
}

/**
 * Weighted lower quantile: the smallest value at which the cumulative tonnage reaches
 * `q` of the total. `sorted` must be ascending by value.
 */
function weightedQuantile(
  sorted: { value: number; tons: number }[],
  total: number,
  q: number
): number {
  const target = q * total;
  let cumulative = 0;
  for (const entry of sorted) {
    cumulative += entry.tons;
    // The epsilon absorbs float drift in the running sum (0.1 + 0.2 style).
    if (cumulative >= target - 1e-9) return entry.value;
  }
  return sorted[sorted.length - 1].value;
}

const EMPTY_STATS: BbpStats = {
  items: 0,
  offers: 0,
  tons: 0,
  avg: null,
  p25: null,
  median: null,
  p75: null,
  min: null,
  max: null,
  avgPgl: null,
  avgMarginPct: null,
};

export function computeBbpStats(items: readonly BbpItem[], currency: Currency): BbpStats {
  const weighted = items.filter((i) => i.tons > 0);
  if (weighted.length === 0) return { ...EMPTY_STATS };

  let tons = 0;
  let bbpSum = 0;
  let pglSum = 0;
  let marginSum = 0;
  const offers = new Set<number>();
  const values = weighted.map((item) => {
    const value = bbpValue(item, currency);
    tons += item.tons;
    bbpSum += value * item.tons;
    pglSum += pglValue(item, currency) * item.tons;
    marginSum += item.marginPct * item.tons;
    offers.add(item.offerId);
    return { value, tons: item.tons };
  });
  values.sort((a, b) => a.value - b.value);

  return {
    items: weighted.length,
    offers: offers.size,
    tons,
    avg: bbpSum / tons,
    p25: weightedQuantile(values, tons, 0.25),
    median: weightedQuantile(values, tons, 0.5),
    p75: weightedQuantile(values, tons, 0.75),
    min: values[0].value,
    max: values[values.length - 1].value,
    avgPgl: pglSum / tons,
    avgMarginPct: marginSum / tons,
  };
}

/** The same statistics for all lines and for each decision. */
export function bbpSummary(
  items: readonly BbpItem[],
  currency: Currency
): Record<BbpSegment, BbpStats> {
  return {
    all: computeBbpStats(items, currency),
    won: computeBbpStats(segmentItems(items, 'won'), currency),
    lost: computeBbpStats(segmentItems(items, 'lost'), currency),
    pending: computeBbpStats(segmentItems(items, 'pending'), currency),
  };
}

/** Just the averages, for the KPI comparison against the previous period. */
export function bbpAverages(
  items: readonly BbpItem[],
  currency: Currency
): Record<BbpSegment, number | null> {
  const summary = bbpSummary(items, currency);
  return {
    all: summary.all.avg,
    won: summary.won.avg,
    lost: summary.lost.avg,
    pending: summary.pending.avg,
  };
}

/**
 * Average BBP per time bucket, per segment. A bucket where a segment sold nothing is null, not
 * 0 - a price of zero is a claim, an empty bucket is a gap, and the chart must show a gap.
 */
export function buildBbpSeries(
  items: readonly BbpItem[],
  from: string | null,
  to: string | null,
  granularity: Granularity,
  currency: Currency
): BbpBucket[] {
  const dated = items.filter((i) => i.basisDate !== null && i.tons > 0);
  const dates = dated.map((i) => i.basisDate!).sort();
  const first = from ?? dates[0] ?? null;
  const last = to ?? dates[dates.length - 1] ?? null;
  if (!first || !last) return [];

  const buckets = new Map<string, BbpItem[]>();
  for (const key of enumerateBuckets(first, last, granularity)) buckets.set(key, []);
  for (const item of dated) {
    // Outside the enumerated window (or past the bucket cap): not this chart's business.
    buckets.get(bucketStart(item.basisDate!, granularity))?.push(item);
  }

  return Array.from(buckets.entries()).map(([bucket, contents]) => {
    const values = {} as Record<BbpSegment, number | null>;
    const tons = {} as Record<BbpSegment, number>;
    for (const segment of BBP_SEGMENTS) {
      const stats = computeBbpStats(segmentItems(contents, segment), currency);
      values[segment] = stats.avg;
      tons[segment] = stats.tons;
    }
    return { bucket, values, tons };
  });
}

function keyFor(item: BbpItem, dimension: BbpDimension): string {
  switch (dimension) {
    case 'steelType':
      return item.steelType ?? OTHER_KEY;
    case 'grade':
      return item.grade.trim() || OTHER_KEY;
    case 'salesperson':
      return item.userId === null ? OTHER_KEY : String(item.userId);
    case 'client':
      return item.clientId === null ? OTHER_KEY : String(item.clientId);
  }
}

/**
 * BBP statistics per key of a dimension, each with all / won / lost / pending side by side.
 * Ordered by total tonnage, biggest first; ties keep the steel types' fixed order.
 */
export function groupBbp(
  items: readonly BbpItem[],
  dimension: BbpDimension,
  currency: Currency
): BbpGroup[] {
  const byKey = new Map<string, BbpItem[]>();
  for (const item of items) {
    const key = keyFor(item, dimension);
    const list = byKey.get(key);
    if (list) list.push(item);
    else byKey.set(key, [item]);
  }

  const typeRank = (key: string) => {
    const index = (STEEL_TYPE_SERIES_ORDER as readonly string[]).indexOf(key);
    return index === -1 ? Number.MAX_SAFE_INTEGER : index;
  };

  return Array.from(byKey.entries())
    .map(([key, list]) => ({ key, stats: bbpSummary(list, currency) }))
    .sort((a, b) => b.stats.all.tons - a.stats.all.tons || typeRank(a.key) - typeRank(b.key));
}

const NICE_STEPS = [1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000];
const MAX_BANDS = 60;
const DEFAULT_TARGET_BANDS = 14;

/** Smallest "round" band width that splits `range` into at most about `target` bands. */
function niceStep(range: number, target: number): number {
  const raw = range / Math.max(target, 1);
  return NICE_STEPS.find((step) => step >= raw) ?? NICE_STEPS[NICE_STEPS.length - 1];
}

/**
 * Tonnage per BBP price band, split by decision: where the tonnage was actually won, and where
 * it was lost. Band width is a round number picked from the spread of prices.
 */
export function bbpHistogram(
  items: readonly BbpItem[],
  currency: Currency,
  targetBands = DEFAULT_TARGET_BANDS
): BbpBand[] {
  const priced = items
    .filter((i) => i.tons > 0)
    .map((item) => ({ item, value: bbpValue(item, currency) }));
  if (priced.length === 0) return [];

  // A loop, not Math.min(...spread): spreading 100k+ arguments overflows the call stack.
  let min = Infinity;
  let max = -Infinity;
  for (const { value } of priced) {
    if (value < min) min = value;
    if (value > max) max = value;
  }
  let step = niceStep(max - min, targetBands);
  const startFor = (s: number) => Math.floor(min / s) * s;
  const countFor = (s: number) => Math.floor((max - startFor(s)) / s) + 1;
  // Defensive: a huge spread with a tiny target could ask for hundreds of bars.
  while (countFor(step) > MAX_BANDS) step *= 2;

  const from = startFor(step);
  const bands: BbpBand[] = Array.from({ length: countFor(step) }, (_, index) => ({
    from: from + index * step,
    to: from + (index + 1) * step,
    tons: { won: 0, lost: 0, pending: 0 },
    items: 0,
  }));

  for (const { item, value } of priced) {
    // Rounding to the cent first keeps 709.9999999999999 (float noise for 710) out of the
    // band below, so a price on a boundary always lands in the band it opens.
    const cents = Math.round(value * 100) / 100;
    const index = Math.max(0, Math.min(Math.floor((cents - from) / step), bands.length - 1));
    bands[index].tons[item.decision] += item.tons;
    bands[index].items += 1;
  }
  return bands;
}
