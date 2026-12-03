// Excel export of what the analytics panel is currently showing.
//
// Two sheets, because the two are read differently: "Summary" is the headline figures plus
// every breakdown, for pasting into a report; "Offers" is the row-level data behind them, for
// anyone who wants to check a number or pivot it themselves.
//
// A third sheet lists every line item behind the backwards base price (lib/analyticsBbp.ts),
// one row per line with its PGL, margin and BBP, so finance can check every figure.
//
// The export follows the FILTERS, not the database: what you see is what you get, including
// the period, the steel-type narrowing and the currency currently on screen.

import * as XLSX from 'xlsx';
import { autoFitColumns } from './excelExport';
import type { AnalyticsGroup, AnalyticsPayload } from './analytics';
import type { Currency } from './currency';
import { BBP_SEGMENTS, bbpSummary, bbpValue } from './analyticsBbp';
import type { BbpTexts } from './i18n/bbp';

interface ExportLabels {
  summary: string;
  offers: string;
  period: string;
  measureTons: string;
  measureValue: string;
  offersCount: string;
  clients: string;
  won: string;
  lost: string;
  pending: string;
  winRate: string;
  margin: string;
  steelType: string;
  status: string;
  decision: string;
  salesperson: string;
  client: string;
  offerName: string;
  createdAt: string;
  sentAt: string;
  decidedAt: string;
  total: string;
  bbp: BbpTexts;
}

type Cell = string | number | null;

/** 2-decimal rounding for per-ton prices, so the sheet shows 696.6, not 696.6000000001. */
const price = (value: number | null): number | null =>
  value === null ? null : Math.round(value * 100) / 100;

/** The BBP block of the summary sheet: every segment's statistics in one table. */
function bbpRows(payload: AnalyticsPayload, currency: Currency, labels: ExportLabels): Cell[][] {
  const t = labels.bbp;
  const summary = bbpSummary(payload.bbpItems, currency);
  return [
    [`${t.title} (${currency}/t)`, t.definition(currency)],
    ['', t.avg, t.median, 'P25', 'P75', 'Min', 'Max', t.avgPgl, t.avgMargin, labels.measureTons, t.offers, t.lines],
    ...BBP_SEGMENTS.map((segment) => {
      const s = summary[segment];
      return [
        t.segment[segment],
        price(s.avg),
        price(s.median),
        price(s.p25),
        price(s.p75),
        price(s.min),
        price(s.max),
        price(s.avgPgl),
        price(s.avgMarginPct),
        Math.round(s.tons * 1000) / 1000,
        s.offers,
        s.items,
      ];
    }),
    ...(payload.bbpSkipped > 0 ? [[t.skipped(payload.bbpSkipped)]] : []),
    [],
  ];
}

/** One row per priced line item, with the offer it belongs to. */
function bbpItemRows(payload: AnalyticsPayload, currency: Currency, labels: ExportLabels): Cell[][] {
  const t = labels.bbp;
  const offers = new Map(payload.rows.map((row) => [row.id, row]));
  return [
    [
      'ID',
      labels.offerName,
      labels.salesperson,
      labels.client,
      labels.decision,
      labels.steelType,
      t.exportGrade,
      t.exportThickness,
      t.exportWidth,
      t.exportLength,
      labels.measureTons,
      `${t.exportPgl} (EUR/t)`,
      t.exportMargin,
      `${t.column} (EUR/t)`,
      t.exportRate,
      `${t.column} (${currency}/t)`,
      labels.period,
    ],
    ...payload.bbpItems.map((item) => {
      const offer = offers.get(item.offerId);
      return [
        item.offerId,
        offer?.label ?? '',
        offer?.ownerName ?? '',
        offer?.clientCompany ?? '',
        item.decision,
        item.steelType ?? '',
        item.grade,
        item.thickness,
        item.width,
        item.length,
        item.tons,
        item.pglEur,
        item.marginPct,
        price(item.bbpEur),
        item.rate,
        price(bbpValue(item, currency)),
        item.basisDate ?? '',
      ];
    }),
  ];
}

/** Rows of a breakdown, prefixed by a section title, ready to stack onto the summary sheet. */
function groupRows(
  title: string,
  groups: AnalyticsGroup[],
  currency: Currency,
  labels: ExportLabels
): (string | number | null)[][] {
  return [
    [title],
    [
      '',
      labels.measureTons,
      `${labels.measureValue} (${currency})`,
      labels.offersCount,
      labels.clients,
      labels.won,
      labels.lost,
      labels.winRate,
      labels.margin,
      `${labels.bbp.column} (${currency}/t)`,
    ],
    ...groups.map((g) => [
      g.label,
      g.tonsOffered,
      currency === 'PLN' ? g.valueOfferedPln : g.valueOfferedEur,
      g.offers,
      g.clients,
      g.tonsWon,
      g.tonsLost,
      g.winRateTons,
      g.avgMarginPct,
      currency === 'PLN' ? g.avgBbpPln : g.avgBbpEur,
    ]),
    [],
  ];
}

export function exportAnalyticsToExcel(
  payload: AnalyticsPayload,
  currency: Currency,
  labels: ExportLabels,
  fileName = 'analiza'
): void {
  const money = (eur: number, pln: number) => (currency === 'PLN' ? pln : eur);
  const { kpi } = payload;

  const summary: (string | number | null)[][] = [
    [
      labels.period,
      `${payload.period.from ?? '—'} … ${payload.period.to ?? '—'}`,
      payload.filters.basis,
      payload.filters.granularity,
    ],
    [],
    [labels.summary],
    [labels.measureTons, kpi.tonsOffered],
    [`${labels.measureValue} (${currency})`, money(kpi.valueOfferedEur, kpi.valueOfferedPln)],
    [labels.offersCount, kpi.offers],
    [labels.clients, kpi.clients],
    [labels.won, kpi.tonsWon, kpi.offersWon],
    [labels.lost, kpi.tonsLost, kpi.offersLost],
    [labels.pending, kpi.tonsPending, kpi.offersPending],
    [labels.winRate, kpi.winRateTons],
    [labels.margin, kpi.avgMarginPct],
    [],
    ...bbpRows(payload, currency, labels),
    ...groupRows(labels.steelType, payload.bySteelType, currency, labels),
    ...groupRows(labels.status, payload.byStatus, currency, labels),
    ...groupRows(labels.decision, payload.byDecision, currency, labels),
    ...(payload.scope.canFilterSalespeople
      ? groupRows(labels.salesperson, payload.bySalesperson, currency, labels)
      : []),
    ...groupRows(labels.client, payload.byClient, currency, labels),
  ];

  const offerRows = [
    [
      'ID',
      labels.offerName,
      labels.salesperson,
      labels.client,
      labels.steelType,
      labels.measureTons,
      `${labels.measureValue} (${currency})`,
      labels.margin,
      `${labels.bbp.column} (${currency}/t)`,
      labels.status,
      labels.decision,
      labels.createdAt,
      labels.sentAt,
      labels.decidedAt,
    ],
    ...payload.rows.map((row) => [
      row.id,
      row.label,
      row.ownerName ?? '',
      row.clientCompany ?? '',
      row.steelTypes.join(', '),
      row.tons,
      money(row.valueEur, row.valuePln),
      row.marginPct,
      currency === 'PLN' ? row.bbpPln : row.bbpEur,
      row.status,
      row.decision,
      row.createdAt,
      row.sentAt ?? '',
      row.decidedAt ?? '',
    ]),
  ];

  const summarySheet = XLSX.utils.aoa_to_sheet(summary);
  summarySheet['!cols'] = autoFitColumns(summary);
  const offersSheet = XLSX.utils.aoa_to_sheet(offerRows);
  offersSheet['!cols'] = autoFitColumns(offerRows);

  const itemRows = bbpItemRows(payload, currency, labels);
  const itemsSheet = XLSX.utils.aoa_to_sheet(itemRows);
  itemsSheet['!cols'] = autoFitColumns(itemRows);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, summarySheet, labels.summary.slice(0, 31));
  XLSX.utils.book_append_sheet(workbook, offersSheet, labels.offers.slice(0, 31));
  XLSX.utils.book_append_sheet(workbook, itemsSheet, labels.bbp.exportSheet.slice(0, 31));

  const stamp = payload.period.to ?? new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `${fileName}_${stamp}.xlsx`);
}
