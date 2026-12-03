import type { ClientDecision } from '@/lib/analytics';

/**
 * Quick filters on the "My offers" list. The buckets are disjoint, so their counts add up
 * to "all": an offer is either not sent yet, or sent and waiting for the client, or won,
 * or lost.
 */
export const OFFER_FILTERS = ['all', 'notSent', 'awaiting', 'won', 'lost'] as const;
export type OfferFilter = (typeof OFFER_FILTERS)[number];

export interface FilterableOffer {
  status: string;
  client_decision?: ClientDecision | null;
}

/** Which bucket one offer falls into (never 'all'). */
export function offerBucket(offer: FilterableOffer): Exclude<OfferFilter, 'all'> {
  if (offer.status !== 'sent') return 'notSent';
  if (offer.client_decision === 'won') return 'won';
  if (offer.client_decision === 'lost') return 'lost';
  return 'awaiting';
}

export function matchesOfferFilter(offer: FilterableOffer, filter: OfferFilter): boolean {
  return filter === 'all' || offerBucket(offer) === filter;
}

/** How many offers each filter would show. */
export function countOfferFilters(offers: readonly FilterableOffer[]): Record<OfferFilter, number> {
  const counts: Record<OfferFilter, number> = { all: 0, notSent: 0, awaiting: 0, won: 0, lost: 0 };
  for (const o of offers) {
    counts.all += 1;
    counts[offerBucket(o)] += 1;
  }
  return counts;
}
