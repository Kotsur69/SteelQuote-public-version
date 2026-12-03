import { describe, expect, it } from 'vitest';
import { countOfferFilters, matchesOfferFilter, offerBucket } from '@/lib/offerFilters';

describe('offerBucket', () => {
  it('puts every workflow status other than sent into notSent', () => {
    for (const status of ['draft', 'pending_review', 'approved', 'rejected']) {
      expect(offerBucket({ status })).toBe('notSent');
    }
  });

  it('ignores a stale decision on an offer that is not sent', () => {
    expect(offerBucket({ status: 'draft', client_decision: 'won' })).toBe('notSent');
  });

  it('splits sent offers by the client answer', () => {
    expect(offerBucket({ status: 'sent' })).toBe('awaiting');
    expect(offerBucket({ status: 'sent', client_decision: null })).toBe('awaiting');
    expect(offerBucket({ status: 'sent', client_decision: 'pending' })).toBe('awaiting');
    expect(offerBucket({ status: 'sent', client_decision: 'won' })).toBe('won');
    expect(offerBucket({ status: 'sent', client_decision: 'lost' })).toBe('lost');
  });
});

describe('matchesOfferFilter', () => {
  it('lets everything through on all', () => {
    expect(matchesOfferFilter({ status: 'draft' }, 'all')).toBe(true);
    expect(matchesOfferFilter({ status: 'sent', client_decision: 'lost' }, 'all')).toBe(true);
  });

  it('matches only its own bucket', () => {
    const won = { status: 'sent', client_decision: 'won' as const };
    expect(matchesOfferFilter(won, 'won')).toBe(true);
    expect(matchesOfferFilter(won, 'lost')).toBe(false);
    expect(matchesOfferFilter(won, 'awaiting')).toBe(false);
    expect(matchesOfferFilter(won, 'notSent')).toBe(false);
  });
});

describe('countOfferFilters', () => {
  it('counts disjoint buckets that add up to all', () => {
    const counts = countOfferFilters([
      { status: 'draft' },
      { status: 'approved' },
      { status: 'sent' },
      { status: 'sent', client_decision: 'won' },
      { status: 'sent', client_decision: 'won' },
      { status: 'sent', client_decision: 'lost' },
    ]);
    expect(counts).toEqual({ all: 6, notSent: 2, awaiting: 1, won: 2, lost: 1 });
    expect(counts.notSent + counts.awaiting + counts.won + counts.lost).toBe(counts.all);
  });

  it('returns zeros for an empty list', () => {
    expect(countOfferFilters([])).toEqual({ all: 0, notSent: 0, awaiting: 0, won: 0, lost: 0 });
  });
});
