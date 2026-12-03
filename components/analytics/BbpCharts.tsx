'use client';

// The two BBP charts: the average over time per segment, and the distribution of tonnage over
// price bands. The price axis never starts at zero - every BBP sits in a narrow band hundreds
// of euros above it, and a zero baseline would flatten every movement worth seeing.

import { useMemo } from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ClientDecision, Granularity } from '@/lib/analytics';
import type { BbpBand, BbpBucket, BbpSegment } from '@/lib/analyticsBbp';
import { bucketLabel, bucketRangeLabel } from '@/lib/analyticsPeriods';
import type { Language } from '@/lib/translations';
import type { BbpTexts } from '@/lib/i18n/bbp';
import {
  AREA_FILL_OPACITY,
  AXIS_COLOR,
  BAR_FILL_OPACITY,
  BAR_RADIUS,
  DOT_RADIUS,
  GRID_COLOR,
  LINE_STROKE_WIDTH,
  SEGMENT_STROKE_WIDTH,
  SURFACE_COLOR,
  TICK_COLOR,
} from '@/lib/chartColors';
import { formatInt, formatPrice, formatTons } from '@/lib/analyticsFormat';
import ChartTooltip from './ChartTooltip';
import { BBP_SEGMENT_COLOR } from './bbpColors';

const CHART_HEIGHT = 300;
const TICK_STYLE = { fill: TICK_COLOR, fontSize: 10, fontFamily: 'monospace' };
const DECISIONS: ClientDecision[] = ['won', 'lost', 'pending'];

// The hovered point is read from the payload, never matched by its axis label: day and week
// labels carry no year, so two points a year apart can share one.
type TooltipArgs<Row> = {
  active?: boolean;
  payload?: { payload?: Row }[];
};

/**
 * How the BBP timeline draws its segments. No stacked variants on purpose: stacking would add
 * the won price on top of the lost price, and a sum of two prices per ton is no price at all.
 */
export type BbpTimelineKind = 'line' | 'area' | 'bar';

type TimelineProps = {
  series: BbpBucket[];
  visible: BbpSegment[];
  kind: BbpTimelineKind;
  granularity: Granularity;
  unit: string;
  language: Language;
  texts: BbpTexts;
};

export function BbpTimeline({
  series,
  visible,
  kind,
  granularity,
  unit,
  language,
  texts,
}: TimelineProps) {
  const data = useMemo(
    () =>
      series.map((b) => ({
        bucket: b.bucket,
        label: bucketLabel(b.bucket, granularity),
        ...b.values,
      })),
    [series, granularity]
  );

  const renderTooltip = ({ active, payload }: TooltipArgs<(typeof data)[number]>) => {
    const bucket = payload?.[0]?.payload?.bucket;
    const point = active && bucket ? series.find((b) => b.bucket === bucket) : undefined;
    if (!point) return null;
    return (
      <ChartTooltip
        title={bucketRangeLabel(point.bucket, granularity)}
        subtitle={`${texts.avg} · ${unit}`}
        entries={visible.map((segment) => ({
          key: segment,
          label: `${texts.segment[segment]} (${formatTons(point.tons[segment], language)} t)`,
          color: BBP_SEGMENT_COLOR[segment],
          value: formatPrice(point.values[segment], language),
        }))}
      />
    );
  };

  // A lone point between two empty buckets is invisible as a line, so points are always drawn.
  return (
    <div
      role="img"
      aria-label={`${texts.timelineTitle} (${unit})`}
      style={{ minWidth: Math.max(320, data.length * 24) }}
    >
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={GRID_COLOR} strokeDasharray="2 4" vertical={false} />
          <XAxis
            dataKey="label"
            stroke={AXIS_COLOR}
            tick={TICK_STYLE}
            tickLine={false}
            axisLine={{ stroke: GRID_COLOR }}
            interval="preserveStartEnd"
            minTickGap={16}
          />
          <YAxis
            stroke={AXIS_COLOR}
            tick={TICK_STYLE}
            tickLine={false}
            axisLine={false}
            width={56}
            // A bar's length is its value, so bars start at zero; lines and areas zoom in.
            domain={kind === 'bar' ? [0, 'auto'] : ['auto', 'auto']}
            tickFormatter={(value: number) => formatInt(value, language)}
          />
          <Tooltip content={renderTooltip} cursor={{ stroke: GRID_COLOR, strokeWidth: 1 }} />
          {visible.map((segment) => {
            const color = BBP_SEGMENT_COLOR[segment];
            if (kind === 'bar') {
              // Side by side, never stacked: each bar is a price, not a share of a total.
              return (
                <Bar
                  key={segment}
                  dataKey={segment}
                  fill={color}
                  fillOpacity={BAR_FILL_OPACITY}
                  radius={BAR_RADIUS}
                  maxBarSize={18}
                  isAnimationActive={false}
                />
              );
            }
            const lineProps = {
              type: 'monotone' as const,
              dataKey: segment,
              stroke: color,
              strokeWidth: LINE_STROKE_WIDTH,
              strokeDasharray: segment === 'all' ? '5 4' : undefined,
              dot: { r: DOT_RADIUS - 1, strokeWidth: 0, fill: color },
              activeDot: { r: DOT_RADIUS + 1, stroke: SURFACE_COLOR, strokeWidth: 2 },
              connectNulls: true,
              isAnimationActive: false,
            };
            return kind === 'area' ? (
              <Area key={segment} {...lineProps} fill={color} fillOpacity={AREA_FILL_OPACITY} />
            ) : (
              <Line key={segment} {...lineProps} />
            );
          })}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

type DistributionProps = {
  bands: BbpBand[];
  visible: BbpSegment[];
  unit: string;
  language: Language;
  texts: BbpTexts;
};

export function BbpDistribution({ bands, visible, unit, language, texts }: DistributionProps) {
  // "All offers" is the stack itself, so only the decisions are drawn as segments.
  const decisions = DECISIONS.filter((d) => visible.includes(d));
  const data = useMemo(
    () =>
      bands.map((band) => ({
        label: formatInt(band.from, language),
        band,
        won: band.tons.won,
        lost: band.tons.lost,
        pending: band.tons.pending,
      })),
    [bands, language]
  );

  const renderTooltip = ({ active, payload }: TooltipArgs<(typeof data)[number]>) => {
    const row = active ? payload?.[0]?.payload : undefined;
    if (!row) return null;
    const total = row.won + row.lost + row.pending;
    return (
      <ChartTooltip
        title={`${formatPrice(row.band.from, language)} - ${formatPrice(row.band.to, language)} ${unit}`}
        subtitle={texts.band}
        entries={decisions.map((decision) => ({
          key: decision,
          label: texts.segment[decision],
          color: BBP_SEGMENT_COLOR[decision],
          value: `${formatTons(row[decision], language)} t`,
        }))}
        footer={`${texts.segment.all}: ${formatTons(total, language)} t · ${row.band.items} ${texts.lines.toLowerCase()}`}
      />
    );
  };

  return (
    <div
      role="img"
      aria-label={`${texts.distributionTitle} (${unit})`}
      style={{ minWidth: Math.max(320, data.length * 30) }}
    >
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={GRID_COLOR} strokeDasharray="2 4" vertical={false} />
          <XAxis
            dataKey="label"
            stroke={AXIS_COLOR}
            tick={TICK_STYLE}
            tickLine={false}
            axisLine={{ stroke: GRID_COLOR }}
            interval="preserveStartEnd"
            minTickGap={8}
          />
          <YAxis
            stroke={AXIS_COLOR}
            tick={TICK_STYLE}
            tickLine={false}
            axisLine={false}
            width={52}
            tickFormatter={(value: number) => `${formatInt(value, language)} t`}
          />
          <Tooltip content={renderTooltip} cursor={{ fill: GRID_COLOR, fillOpacity: 0.3 }} />
          {decisions.map((decision) => (
            <Bar
              key={decision}
              dataKey={decision}
              stackId="tons"
              fill={BBP_SEGMENT_COLOR[decision]}
              fillOpacity={BAR_FILL_OPACITY}
              stroke={SURFACE_COLOR}
              strokeWidth={SEGMENT_STROKE_WIDTH}
              maxBarSize={42}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
