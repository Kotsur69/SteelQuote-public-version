'use client';

// Backwards base price (BBP) section of the analytics page: what base price sellers actually
// sold at. Everything here is computed in memory from payload.bbpItems (lib/analyticsBbp.ts),
// which the server has already narrowed with every filter on the page - period, date basis,
// salesperson, client, steel type, status, decision - so this section answers the same
// question as the rest of the page, just in €/t.

import { useMemo, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { OTHER_KEY, type AnalyticsPayload, type ClientDecision } from '@/lib/analytics';
import {
  BBP_SEGMENTS,
  bbpHistogram,
  bbpSummary,
  buildBbpSeries,
  groupBbp,
  type BbpDimension,
  type BbpSegment,
} from '@/lib/analyticsBbp';
import type { Currency } from '@/lib/currency';
import type { SteelType } from '@/lib/calculatorData';
import { bbpTexts } from '@/lib/i18n/bbp';
import { CURRENCY_UNIT } from '@/lib/analyticsFormat';
import { OTHER_COLOR, STEEL_TYPE_COLOR, categoricalColor } from '@/lib/chartColors';
import ChartFrame from './ChartFrame';
import { Segmented } from './controls';
import BbpSegmentCards from './BbpSegmentCards';
import { BbpDistribution, BbpTimeline, type BbpTimelineKind } from './BbpCharts';
import BbpBreakdownTable from './BbpBreakdownTable';
import { BBP_SEGMENT_COLOR } from './bbpColors';

type DrillDimension = 'steelType' | 'salesperson' | 'client';

type Props = {
  data: AnalyticsPayload;
  currency: Currency;
  onFilterDecision: (decision: ClientDecision) => void;
  onDrill: (dimension: DrillDimension, key: string) => void;
};

export default function BbpPanel({ data, currency, onFilterDecision, onDrill }: Props) {
  const { t, language } = useLanguage();
  const a = t.analytics;
  const texts = bbpTexts(language);
  const unit = `${CURRENCY_UNIT[currency]}/t`;

  const [visible, setVisible] = useState<BbpSegment[]>(BBP_SEGMENTS);
  const [chosenDimension, setDimension] = useState<BbpDimension>('steelType');
  const [timelineKind, setTimelineKind] = useState<BbpTimelineKind>('line');
  const dimensions: BbpDimension[] = data.scope.canFilterSalespeople
    ? ['steelType', 'grade', 'client', 'salesperson']
    : ['steelType', 'grade', 'client'];
  // A choice the scope no longer offers (salesperson after the scope narrowed) falls back
  // instead of leaving the table grouped by a dimension no control shows as selected.
  const dimension = dimensions.includes(chosenDimension) ? chosenDimension : 'steelType';

  const items = data.bbpItems;
  const summary = useMemo(() => bbpSummary(items, currency), [items, currency]);
  const series = useMemo(
    () =>
      buildBbpSeries(items, data.period.from, data.period.to, data.filters.granularity, currency),
    [items, data.period.from, data.period.to, data.filters.granularity, currency]
  );
  const bands = useMemo(() => bbpHistogram(items, currency), [items, currency]);
  const groups = useMemo(() => groupBbp(items, dimension, currency), [items, dimension, currency]);

  const steelTypeCount = new Set(items.map((i) => i.steelType)).size;
  const isEmpty = items.length === 0;

  // At least one series stays on: an all-off chart is an empty frame with nothing to explain it.
  const toggle = (segment: BbpSegment) =>
    setVisible((current) => {
      if (!current.includes(segment)) {
        return BBP_SEGMENTS.filter((s) => s === segment || current.includes(s));
      }
      return current.length > 1 ? current.filter((s) => s !== segment) : current;
    });

  const segmentToggles = (
    <div className="flex flex-wrap gap-1" role="group" aria-label={texts.seriesToggle}>
      {BBP_SEGMENTS.map((segment) => {
        const isOn = visible.includes(segment);
        return (
          <button
            key={segment}
            type="button"
            aria-pressed={isOn}
            onClick={() => toggle(segment)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-mono transition-colors ${
              isOn
                ? 'border-[var(--border-hi)] text-[var(--text-primary)] bg-[var(--bg-input)]'
                : 'border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
            }`}
          >
            <span
              aria-hidden
              className="w-2.5 h-2.5 rounded-sm"
              style={{
                backgroundColor: BBP_SEGMENT_COLOR[segment],
                opacity: isOn ? 1 : 0.3,
              }}
            />
            {texts.segment[segment]}
          </button>
        );
      })}
    </div>
  );

  const userNames = new Map(data.facets.users.map((u) => [String(u.id), u.name]));
  const clientNames = new Map(data.facets.clients.map((c) => [String(c.id), c.name]));
  const labelFor = (key: string): string => {
    if (key === OTHER_KEY) return '—';
    if (dimension === 'salesperson') return userNames.get(key) ?? `#${key}`;
    if (dimension === 'client') return clientNames.get(key) ?? `#${key}`;
    return key;
  };
  const colorFor = (key: string, index: number): string => {
    if (key === OTHER_KEY) return OTHER_COLOR;
    if (dimension === 'steelType') return STEEL_TYPE_COLOR[key as SteelType] ?? OTHER_COLOR;
    return categoricalColor(index);
  };

  const dimensionLabel: Record<BbpDimension, string> = {
    steelType: a.dimSteelType,
    grade: texts.dimGrade,
    client: a.dimClient,
    salesperson: a.dimSalesperson,
  };
  // Grade is not a page filter, so its rows are read-only.
  const handleSelect =
    dimension === 'grade'
      ? undefined
      : (key: string) => {
          if (key !== OTHER_KEY) onDrill(dimension, key);
        };

  const notes = [
    steelTypeCount > 1 ? texts.mixedTypes(steelTypeCount) : null,
    data.bbpSkipped > 0 ? texts.skipped(data.bbpSkipped) : null,
  ].filter((note): note is string => note !== null);

  return (
    <div className="space-y-5">
      <ChartFrame
        title={texts.title}
        accent="var(--accent-hdg)"
        empty={isEmpty}
        emptyLabel={a.noData}
      >
        <p className="mb-3 text-[11px] font-mono text-[var(--text-secondary)]">
          {texts.definition(CURRENCY_UNIT[currency])}
        </p>
        <BbpSegmentCards
          summary={summary}
          previous={data.previousBbp?.[currency] ?? null}
          currency={currency}
          language={language}
          texts={texts}
          vsPreviousLabel={a.vsPrevious}
          onFilterDecision={onFilterDecision}
        />
        {notes.length > 0 && (
          <ul className="mt-3 space-y-0.5 list-none text-[10.5px] font-mono text-[var(--text-muted)]">
            {notes.map((note) => (
              <li key={note}>ⓘ {note}</li>
            ))}
          </ul>
        )}
      </ChartFrame>

      {!isEmpty && (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <ChartFrame
              title={texts.timelineTitle}
              accent="var(--accent-hdg)"
              controls={
                <>
                  <Segmented
                    label={a.chartType}
                    value={timelineKind}
                    onChange={setTimelineKind}
                    options={[
                      { value: 'line' as const, label: a.chartLine },
                      { value: 'area' as const, label: a.chartArea },
                      { value: 'bar' as const, label: a.chartBar },
                    ]}
                  />
                  {segmentToggles}
                </>
              }
            >
              <BbpTimeline
                series={series}
                visible={visible}
                kind={timelineKind}
                granularity={data.filters.granularity}
                unit={unit}
                language={language}
                texts={texts}
              />
            </ChartFrame>
            <ChartFrame title={`${texts.distributionTitle} (${unit})`} accent="var(--accent-hdg)">
              <BbpDistribution
                bands={bands}
                visible={visible}
                unit={unit}
                language={language}
                texts={texts}
              />
            </ChartFrame>
          </div>

          <ChartFrame
            title={`${texts.breakdownTitle} ${dimensionLabel[dimension].toLowerCase()} (${unit})`}
            accent="var(--accent-hdg)"
            controls={
              <Segmented
                label={a.dimension}
                value={dimension}
                onChange={setDimension}
                options={dimensions.map((d) => ({
                  value: d,
                  label: dimensionLabel[d],
                }))}
              />
            }
          >
            <BbpBreakdownTable
              groups={groups}
              labelFor={labelFor}
              colorFor={colorFor}
              language={language}
              texts={texts}
              onSelect={handleSelect}
              dimensionLabel={dimensionLabel[dimension]}
            />
          </ChartFrame>
        </>
      )}
    </div>
  );
}
