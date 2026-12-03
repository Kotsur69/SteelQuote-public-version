'use client';

import { OFFER_FILTERS, type OfferFilter } from '@/lib/offerFilters';
import { DECISION_COLOR, DECISION_ICON } from '@/lib/chartColors';

type Labels = Record<OfferFilter, string> & { label: string };

type Props = {
  value: OfferFilter;
  counts: Record<OfferFilter, number>;
  labels: Labels;
  onChange: (filter: OfferFilter) => void;
};

// Accent per filter. Won/lost reuse the decision colours so a chip matches the badge on
// the rows it shows; icons travel with the colour (never colour alone).
const ACCENT: Record<OfferFilter, string> = {
  all: 'var(--text-primary)',
  notSent: 'var(--text-secondary)',
  awaiting: 'var(--accent-cr)',
  won: DECISION_COLOR.won,
  lost: DECISION_COLOR.lost,
};

const ICON: Partial<Record<OfferFilter, string>> = {
  awaiting: DECISION_ICON.pending,
  won: DECISION_ICON.won,
  lost: DECISION_ICON.lost,
};

export default function OfferFilterChips({ value, counts, labels, onChange }: Props) {
  return (
    <div
      role="group"
      aria-label={labels.label}
      className="flex flex-wrap items-center gap-1.5 px-4 py-2.5 border-b border-[var(--border)]"
    >
      {OFFER_FILTERS.map((filter) => {
        const isActive = filter === value;
        const accent = ACCENT[filter];
        const icon = ICON[filter];
        return (
          <button
            key={filter}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(filter)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-mono transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cr)] ${
              isActive
                ? 'font-semibold'
                : 'border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-hi)] hover:text-[var(--text-primary)]'
            }`}
            style={
              isActive
                ? {
                    color: accent,
                    borderColor: accent,
                    background: `color-mix(in srgb, ${accent} 12%, transparent)`,
                  }
                : undefined
            }
          >
            {icon && <span aria-hidden="true">{icon}</span>}
            <span>{labels[filter]}</span>
            <span
              className={`rounded-full px-1.5 text-[10px] tabular-nums ${
                isActive ? 'bg-[var(--bg-card)]' : 'bg-[var(--bg-input)]'
              }`}
            >
              {counts[filter]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
