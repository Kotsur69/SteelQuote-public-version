// Offer line items for the demo data, priced with the app's own engine. Every number on an
// item comes from lib/pricingEngine.ts (computeItemPricing, smallQuantitySurcharge) and the
// option prices from lib/optionSelection.ts, in the same order Calculator.addToZestawienie()
// uses, so a generated item is indistinguishable from one a salesperson added by hand and
// passes lib/offerItemValidation.ts.

import type { Incoterm, ItemInputs, SteelType } from '@/lib/calculatorData';
import type { AppSettings } from '@/lib/currency';
import {
  computeItemPricing,
  getBaseSurchargeRaw,
  getCoatingSurcharge,
  getDimensionSurcharge,
  sheetWeightTons,
  sheetsFromTons,
  smallQuantitySurcharge,
} from '@/lib/pricingEngine';
import { activeGrades, COATING_CLASSES, type BookGrade, type PriceBook } from '@/lib/priceBook';
import { defaultOptionSelection, optionSelectionFields, type OptionSelection } from '@/lib/optionSelection';
import { computeTransport } from '@/lib/transportTariff';
import type { Rng } from './random';

// Densities as in components/Calculator.tsx (sheet weight -> sheet count).
const STEEL_SHEET_DENSITY = 7.85;
const TEARDROP_SHEET_DENSITY = 8.25;
const MIN_TONS = 1;
const MAX_TONS = 60;
const MAX_DIMENSION_TRIES = 25;
// Share of the common grades (first of the book's list) among picked grades.
const COMMON_GRADE_COUNT = 6;
const COMMON_GRADE_SHARE = 0.75;

// Realistic order sizes per steel type: thickness (mm), width (mm), sheet length (mm).
const DIMENSIONS: Record<SteelType, { thickness: number[]; width: number[]; length: number[]; coilShare: number }> = {
  HRS: { thickness: [2, 2.5, 3, 4, 5, 6, 8, 10, 12, 15, 20], width: [1000, 1250, 1500, 2000], length: [2000, 3000, 6000, 12000], coilShare: 0.25 },
  PICKLED: { thickness: [1.5, 2, 2.5, 3, 4, 5, 6], width: [1000, 1250, 1500], length: [2000, 2500, 3000], coilShare: 0.2 },
  TEARDROP: { thickness: [3, 4, 5, 6, 8], width: [1000, 1250, 1500], length: [2000, 3000, 6000], coilShare: 0 },
  CR: { thickness: [0.5, 0.7, 0.8, 1, 1.2, 1.5, 2], width: [1000, 1250, 1500], length: [2000, 2500, 3000], coilShare: 0.3 },
  HDG: { thickness: [0.5, 0.7, 0.8, 1, 1.2, 1.5, 2, 2.5, 3], width: [1000, 1250, 1500], length: [2000, 2500, 3000], coilShare: 0.35 },
  ZM: { thickness: [0.5, 0.75, 1, 1.5, 2, 2.5, 3], width: [1000, 1250, 1500], length: [2000, 2500, 3000], coilShare: 0.3 },
};

const PREFERRED_COATINGS: Partial<Record<SteelType, string[]>> = {
  HDG: ['Z100', 'Z140', 'Z200', 'Z275', 'Z275', 'Z350'],
  ZM: ['ZM90', 'ZM120', 'ZM120', 'ZM175', 'ZM250'],
};

/** Saved line item: the ZestawienieItem shape of components/Calculator.tsx. */
export interface DemoItem {
  id: number;
  type: SteelType;
  grade: string;
  thickness: number;
  width: number;
  length: number;
  sumaHuta: number;
  sumaSSC: number;
  marza: number;
  finalPrice: number;
  tons: number;
  totalValue: number;
  pgl: number;
  isCoil: boolean;
  coating?: string;
  inputs: ItemInputs;
}

/** Everything about an item except its price - what the salesperson picks in the form. */
export interface ItemDraft {
  type: SteelType;
  grade: BookGrade;
  thickness: number;
  width: number;
  /** 0 for coils, as the calculator stores it. */
  length: number;
  isCoil: boolean;
  /** HDG/ZM coating class; the calculator keeps a class in state for every type. */
  selectedCoating: string;
  selection: OptionSelection;
  tons: number;
  incoterm: Incoterm;
  marginPct: number;
  pgl: number;
}

function pickGrade(rng: Rng, book: PriceBook, type: SteelType): BookGrade {
  const grades = activeGrades(book, type);
  if (grades.length === 0) throw new Error(`Price book has no active grade for ${type}`);
  const common = grades.slice(0, COMMON_GRADE_COUNT);
  return rng.chance(COMMON_GRADE_SHARE) ? rng.pick(common) : rng.pick(grades);
}

/** Tons skewed towards small orders (log-uniform), rounded to half a ton. */
function pickTons(rng: Rng, isCoil: boolean, projectFlow: boolean): number {
  const low = Math.log(isCoil ? 8 : MIN_TONS);
  const high = Math.log(projectFlow ? MAX_TONS : 40);
  const tons = Math.round(Math.exp(rng.range(low, high)) * 2) / 2;
  return Math.min(MAX_TONS, Math.max(MIN_TONS, tons));
}

/** Option choices: the type's defaults with the variations salespeople actually make. */
function pickSelection(rng: Rng, type: SteelType): OptionSelection {
  const base = defaultOptionSelection(type);
  return {
    ...base,
    cert: rng.chance(0.08) ? 2 : rng.chance(0.2) ? (base.cert === 0 ? 1 : 0) : base.cert,
    sscPacking: rng.chance(0.25) ? rng.int(1, 5) : base.sscPacking,
    sscMaxWeight: rng.chance(0.3) ? rng.int(2, 5) : base.sscMaxWeight,
    sscFlatness: rng.chance(0.1) ? rng.int(1, 2) : base.sscFlatness,
  };
}

function pickCoating(rng: Rng, book: PriceBook, type: SteelType, thickness: number): string | null {
  const classes = PREFERRED_COATINGS[type];
  if (!classes) return type === 'ZM' ? 'ZM120' : 'Z275';
  for (const coating of rng.sample(classes, classes.length)) {
    if (getCoatingSurcharge(book, type, thickness, coating) !== null) return coating;
  }
  return (COATING_CLASSES[type] ?? []).find((c) => getCoatingSurcharge(book, type, thickness, c) !== null) ?? null;
}

/**
 * A priceable item configuration: dimensions inside the book's dimension matrix (and its base
 * surcharge table for sheets) and a coating that exists for the thickness.
 */
export function draftItem(
  rng: Rng,
  book: PriceBook,
  type: SteelType,
  opts: { marginPct: number; pgl: number; incoterm: Incoterm; projectFlow: boolean }
): ItemDraft {
  const dims = DIMENSIONS[type];
  for (let attempt = 0; attempt < MAX_DIMENSION_TRIES; attempt++) {
    const thickness = rng.pick(dims.thickness);
    const width = rng.pick(dims.width);
    const isCoil = rng.chance(dims.coilShare);
    const length = isCoil ? 0 : rng.pick(dims.length);
    if (getDimensionSurcharge(book, type, thickness, width) === null) continue;
    if (!isCoil && getBaseSurchargeRaw(book, type, thickness, width, length) === null) continue;
    const coating = pickCoating(rng, book, type, thickness);
    if (coating === null) continue;
    return {
      type,
      grade: pickGrade(rng, book, type),
      thickness,
      width,
      length,
      isCoil,
      selectedCoating: coating,
      selection: pickSelection(rng, type),
      tons: pickTons(rng, isCoil, opts.projectFlow),
      incoterm: opts.incoterm,
      marginPct: opts.marginPct,
      pgl: opts.pgl,
    };
  }
  throw new Error(`Could not find a priceable ${type} dimension in ${MAX_DIMENSION_TRIES} tries`);
}

/** Transport EUR/t for the delivered tons of an offer, as the calculator's route panel computes it. */
export function transportEurPerTon(
  drafts: readonly ItemDraft[],
  distanceKm: number,
  settings: AppSettings,
  eurPlnRate: number
): number {
  const deliveredTons = drafts.filter((d) => d.incoterm === 'CPT').reduce((sum, d) => sum + d.tons, 0);
  if (deliveredTons <= 0) return 0;
  const breakdown = computeTransport({
    distanceKm,
    totalTons: deliveredTons,
    truckCapacityT: settings.transportTruckCapacityT,
    bands: settings.tariffBands,
    hasLongElements: false,
    oversizeLongPln: settings.transportOversizeLongPln,
    eurPlnRate,
  });
  if (!breakdown) throw new Error(`No transport tariff for ${distanceKm} km`);
  return breakdown.eurPerTon;
}

function sheetCountFor(draft: ItemDraft): number {
  if (draft.isCoil) return 0;
  const density = draft.type === 'TEARDROP' ? TEARDROP_SHEET_DENSITY : STEEL_SHEET_DENSITY;
  return sheetsFromTons(draft.tons, sheetWeightTons(draft.thickness, draft.width, draft.length, density));
}

/** The frozen ItemInputs snapshot Calculator.addToZestawienie() stores on an item. */
export function itemInputs(draft: ItemDraft, book: PriceBook, transport: number): ItemInputs {
  const options = optionSelectionFields(book, draft.type, draft.selection) as unknown as Partial<ItemInputs>;
  const inputs = {
    ...options,
    selectedGrade: { name: draft.grade.name, value: draft.grade.surcharge },
    selectedCoating: draft.selectedCoating,
    marginPct: draft.marginPct,
    extra: 0,
    extraComment: '',
    extraCommentInPdf: false,
    transport: draft.incoterm === 'CPT' ? transport : 0,
    smallQtySurcharge: smallQuantitySurcharge(book, draft.type, draft.tons),
    incoterm: draft.incoterm,
    ...(draft.isCoil ? {} : { quantitySource: 'tons' as const, sheetCount: sheetCountFor(draft) }),
  };
  return inputs as ItemInputs;
}

/** Prices a draft with lib/pricingEngine.computeItemPricing and returns the saved item. */
export function priceItem(
  draft: ItemDraft,
  id: number,
  transport: number,
  settings: AppSettings,
  book: PriceBook
): DemoItem {
  const inputs = itemInputs(draft, book, transport);
  const base = {
    id,
    type: draft.type,
    grade: draft.grade.name,
    thickness: draft.thickness,
    width: draft.width,
    length: draft.length,
    tons: draft.tons,
    isCoil: draft.isCoil,
    inputs,
  };
  const priced = computeItemPricing(base, draft.pgl, settings, book);
  if (!priced) throw new Error('computeItemPricing returned null for an item with inputs');
  return {
    ...base,
    pgl: priced.pgl,
    sumaHuta: priced.sumaHuta,
    sumaSSC: priced.sumaSSC,
    marza: priced.marza,
    finalPrice: priced.finalPrice,
    totalValue: priced.totalValue,
    ...(draft.type === 'HDG' || draft.type === 'ZM' ? { coating: draft.selectedCoating } : {}),
  };
}

/**
 * Calculator form state saved next to the items (collectOfferData): the last item's
 * configuration, as if the salesperson had just added it.
 */
export function formState(last: ItemDraft, lastItem: DemoItem, book: PriceBook): Record<string, unknown> {
  return {
    currentType: last.type,
    thickness: last.thickness,
    width: last.width,
    length: last.isCoil ? 3000 : last.length,
    isCoilMode: last.isCoil,
    gradeInput: last.grade.name,
    selectedGrade: { name: last.grade.name, value: last.grade.surcharge },
    ...optionSelectionFields(book, last.type, last.selection),
    selectedCoating: last.selectedCoating,
    pglBase: last.pgl,
    marginPct: last.marginPct,
    extra: 0,
    extraComment: '',
    extraCommentInPdf: false,
    transport: lastItem.inputs.transport,
    tons: last.tons,
    incoterm: last.incoterm,
    quantitySource: 'tons',
    sheetCount: lastItem.inputs.sheetCount ?? 0,
  };
}
