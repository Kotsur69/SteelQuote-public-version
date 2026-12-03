'use client';

// BBP per steel type / grade / client / salesperson, with every segment side by side. This is
// the honest view of the figure: PGL differs by steel type, so the headline average mixes
// prices that were never comparable, while a row here compares like with like.

import type { BbpGroup } from '@/lib/analyticsBbp';
import type { Language } from '@/lib/translations';
import type { BbpTexts } from '@/lib/i18n/bbp';
import { formatInt, formatPct, formatPrice, formatTons } from '@/lib/analyticsFormat';
import { DECISION_ICON } from '@/lib/chartColors';
import { BBP_SEGMENT_COLOR } from './bbpColors';

type Props = {
  groups: BbpGroup[];
  labelFor: (key: string) => string;
  colorFor: (key: string, index: number) => string;
  language: Language;
  texts: BbpTexts;
  /** Drill the page into a row; absent for dimensions the page cannot filter on (grade). */
  onSelect?: (key: string) => void;
  dimensionLabel: string;
};

export default function BbpBreakdownTable({
  groups,
  labelFor,
  colorFor,
  language,
  texts,
  onSelect,
  dimensionLabel,
}: Props) {
  const price = (value: number | null) => formatPrice(value, language);
  const head = 'py-1.5 px-2 font-medium text-right whitespace-nowrap';
  const cell = 'py-1.5 px-2 text-right tabular-nums whitespace-nowrap';
  const LabelTag = onSelect ? 'button' : 'span';

  return (
    <table className="w-full text-[11px] font-mono border-collapse">
      <thead>
        <tr className="text-[10px] uppercase tracking-widest text-[var(--text-secondary)]">
          <th className="py-1.5 px-2 font-medium text-left">{dimensionLabel}</th>
          <th className={head}>{texts.tons}</th>
          <th className={head} style={{ color: BBP_SEGMENT_COLOR.all }}>
            ⌀ {texts.segment.all}
          </th>
          <th className={head} style={{ color: BBP_SEGMENT_COLOR.won }}>
            {DECISION_ICON.won} ⌀ {texts.segment.won}
          </th>
          <th className={head} style={{ color: BBP_SEGMENT_COLOR.lost }}>
            {DECISION_ICON.lost} ⌀ {texts.segment.lost}
          </th>
          <th className={head}>
            {DECISION_ICON.pending} ⌀ {texts.segment.pending}
          </th>
          <th className={head} title={texts.gapHint}>
            {texts.gapWonLost}
          </th>
          <th className={head}>{texts.wonRange}</th>
          <th className={head}>{texts.avgPgl}</th>
          <th className={head}>{texts.avgMargin}</th>
          <th className={head}>{texts.offers}</th>
        </tr>
      </thead>
      <tbody>
        {groups.map((group, index) => {
          const { all, won, lost, pending } = group.stats;
          const gap = won.avg !== null && lost.avg !== null ? won.avg - lost.avg : null;
          return (
            <tr
              key={group.key}
              onClick={onSelect ? () => onSelect(group.key) : undefined}
              title={onSelect ? texts.filterHint : undefined}
              className={`border-t border-[var(--border)] ${
                onSelect ? 'cursor-pointer hover:bg-[rgba(59,142,245,0.08)]' : ''
              }`}
            >
              <td className="py-1.5 px-2">
                {/* The row click is the mouse shortcut; this button is the keyboard and
                    screen-reader path to the same drill-down. */}
                <LabelTag
                  {...(onSelect
                    ? {
                        type: 'button' as const,
                        onClick: (event: React.MouseEvent) => {
                          event.stopPropagation();
                          onSelect(group.key);
                        },
                        'aria-label': `${labelFor(group.key)} - ${texts.filterHint}`,
                      }
                    : {})}
                  className="flex items-center gap-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent-cr)] rounded-sm"
                >
                  <span
                    aria-hidden
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: colorFor(group.key, index) }}
                  />
                  <span className="text-[var(--text-primary)] truncate max-w-[200px]">
                    {labelFor(group.key)}
                  </span>
                </LabelTag>
              </td>
              <td className={`${cell} text-[var(--text-secondary)]`}>
                {formatTons(all.tons, language)} t
              </td>
              <td className={`${cell} text-[var(--text-primary)] font-semibold`}>
                {price(all.avg)}
              </td>
              <td className={`${cell} text-[var(--text-primary)]`}>{price(won.avg)}</td>
              <td className={`${cell} text-[var(--text-primary)]`}>{price(lost.avg)}</td>
              <td className={`${cell} text-[var(--text-secondary)]`}>{price(pending.avg)}</td>
              <td className={`${cell} text-[var(--text-primary)]`}>
                {gap === null ? '—' : `${gap > 0 ? '+' : ''}${price(gap)}`}
              </td>
              <td className={`${cell} text-[var(--text-secondary)]`}>
                {won.min === null || won.max === null
                  ? '—'
                  : `${price(won.min)} - ${price(won.max)}`}
              </td>
              <td className={`${cell} text-[var(--text-secondary)]`}>{price(all.avgPgl)}</td>
              <td className={`${cell} text-[var(--text-secondary)]`}>
                {formatPct(all.avgMarginPct, language)}
              </td>
              <td className={`${cell} text-[var(--text-secondary)]`}>
                {formatInt(all.offers, language)}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
