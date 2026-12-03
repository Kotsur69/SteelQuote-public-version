'use client';

// The four BBP readings side by side - all offers, won, lost, pending - each with its spread,
// its inputs (PGL, margin) and its change against the comparison period. The won card answers
// "at what base price do we actually sell"; the others are there to compare it against.

import type { ClientDecision } from '@/lib/analytics';
import { BBP_SEGMENTS, type BbpSegment, type BbpStats } from '@/lib/analyticsBbp';
import type { Currency } from '@/lib/currency';
import type { Language } from '@/lib/translations';
import type { BbpTexts } from '@/lib/i18n/bbp';
import {
  CURRENCY_UNIT,
  computeDelta,
  formatDelta,
  formatInt,
  formatPct,
  formatPrice,
  formatTons,
} from '@/lib/analyticsFormat';
import { DECISION_ICON } from '@/lib/chartColors';
import { BBP_SEGMENT_COLOR } from './bbpColors';

type Props = {
  summary: Record<BbpSegment, BbpStats>;
  previous: Record<BbpSegment, number | null> | null;
  currency: Currency;
  language: Language;
  texts: BbpTexts;
  vsPreviousLabel: string;
  onFilterDecision?: (decision: ClientDecision) => void;
};

export default function BbpSegmentCards({
  summary,
  previous,
  currency,
  language,
  texts,
  vsPreviousLabel,
  onFilterDecision,
}: Props) {
  const unit = `${CURRENCY_UNIT[currency]}/t`;
  const won = summary.won.avg;
  const lost = summary.lost.avg;
  const gap = won !== null && lost !== null ? won - lost : null;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {BBP_SEGMENTS.map((segment) => (
          <SegmentCard
            key={segment}
            segment={segment}
            stats={summary[segment]}
            previous={previous?.[segment] ?? null}
            unit={unit}
            language={language}
            texts={texts}
            vsPreviousLabel={vsPreviousLabel}
            onFilterDecision={segment === 'all' ? undefined : onFilterDecision}
          />
        ))}
      </div>
      {gap !== null && (
        <p className="text-[11px] font-mono text-[var(--text-secondary)]">
          {texts.gapWonLost}:{' '}
          <span className="text-[var(--text-primary)] font-semibold tabular-nums">
            {gap > 0 ? '+' : ''}
            {formatPrice(gap, language)} {unit}
          </span>
          <span className="text-[var(--text-muted)]"> · {texts.gapHint}</span>
        </p>
      )}
    </div>
  );
}

type CardProps = {
  segment: BbpSegment;
  stats: BbpStats;
  previous: number | null;
  unit: string;
  language: Language;
  texts: BbpTexts;
  vsPreviousLabel: string;
  onFilterDecision?: (decision: ClientDecision) => void;
};

function SegmentCard({
  segment,
  stats,
  previous,
  unit,
  language,
  texts,
  vsPreviousLabel,
  onFilterDecision,
}: CardProps) {
  const color = BBP_SEGMENT_COLOR[segment];
  const delta = stats.avg !== null && previous !== null ? computeDelta(stats.avg, previous) : null;
  const deltaText = delta ? formatDelta(delta, language) : '';
  const arrow = delta?.direction === 'up' ? '▲' : delta?.direction === 'down' ? '▼' : '·';
  const range = (from: number | null, to: number | null) =>
    from === null || to === null
      ? '—'
      : `${formatPrice(from, language)} - ${formatPrice(to, language)}`;

  const rows: [string, string][] = [
    [texts.median, formatPrice(stats.median, language)],
    [texts.middleHalf, range(stats.p25, stats.p75)],
    [texts.range, range(stats.min, stats.max)],
    [texts.avgPgl, formatPrice(stats.avgPgl, language)],
    [texts.avgMargin, formatPct(stats.avgMarginPct, language)],
    [
      texts.tons,
      `${formatTons(stats.tons, language)} t · ${formatInt(stats.offers, language)} ${texts.offers.toLowerCase()}`,
    ],
  ];

  const isClickable = segment !== 'all' && Boolean(onFilterDecision);
  const body = (
    <>
      <div className="flex items-center gap-1.5">
        <span
          aria-hidden
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ backgroundColor: color }}
        />
        <p className="text-[10px] uppercase tracking-widest text-[var(--text-secondary)] font-mono truncate">
          {segment !== 'all' && <span style={{ color }}>{DECISION_ICON[segment]} </span>}
          {texts.segment[segment]}
        </p>
      </div>
      <p className="mt-2 flex items-baseline gap-1">
        <span className="text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)]">
          {formatPrice(stats.avg, language)}
        </span>
        <span className="text-[11px] font-mono text-[var(--text-secondary)]">{unit}</span>
      </p>
      <p className="mt-1 text-[10px] font-mono text-[var(--text-muted)]">
        {texts.avg}
        {deltaText && (
          <>
            {' · '}
            <span className="text-[var(--text-secondary)]">
              {arrow} {deltaText}
            </span>{' '}
            {vsPreviousLabel}
          </>
        )}
      </p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[10.5px] font-mono">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-[var(--text-muted)]">{label}</dt>
            <dd className="text-right text-[var(--text-primary)] tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );

  const className =
    'text-left w-full bg-[var(--bg-card)] border border-[var(--border)] rounded-md p-4 transition-colors';
  if (!isClickable) {
    return <div className={className}>{body}</div>;
  }
  return (
    <button
      type="button"
      onClick={() => onFilterDecision!(segment as ClientDecision)}
      title={texts.filterHint}
      className={`${className} hover:border-[var(--border-hi)] cursor-pointer`}
    >
      {body}
    </button>
  );
}
