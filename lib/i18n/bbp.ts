// UI strings of the backwards base price (BBP) panel on /analytics, kept apart from
// lib/translations.ts (already 4k+ lines), like lib/i18n/access. "Backwards base price" stays in
// English in every language: it is the term the sales team uses.

import type { Language } from '@/lib/translations';
import type { BbpSegment } from '@/lib/analyticsBbp';

export interface BbpTexts {
  title: string;
  /** One-line definition under the title; `unit` is € or zł. */
  definition: (unit: string) => string;
  segment: Record<BbpSegment, string>;
  avg: string;
  median: string;
  middleHalf: string;
  range: string;
  tons: string;
  offers: string;
  lines: string;
  avgPgl: string;
  avgMargin: string;
  timelineTitle: string;
  distributionTitle: string;
  breakdownTitle: string;
  band: string;
  dimGrade: string;
  gapWonLost: string;
  gapHint: string;
  wonRange: string;
  mixedTypes: (count: number) => string;
  skipped: (count: number) => string;
  kpiLabel: string;
  column: string;
  filterHint: string;
  /** Accessible name of the series on/off buttons. */
  seriesToggle: string;
  exportSheet: string;
  exportGrade: string;
  exportThickness: string;
  exportWidth: string;
  exportLength: string;
  exportPgl: string;
  exportMargin: string;
  exportRate: string;
}

const pl: BbpTexts = {
  title: 'Backwards base price',
  definition: (unit) => `PGL × (1 + marża %) · średnia ważona tonażem · ${unit}/t`,
  segment: {
    all: 'Wszystkie oferty',
    won: 'Wygrane',
    lost: 'Przegrane',
    pending: 'Oczekujące',
  },
  avg: 'Średnia',
  median: 'Mediana',
  middleHalf: 'Środkowe 50% tonażu',
  range: 'Min - max',
  tons: 'Tonaż',
  offers: 'Oferty',
  lines: 'Pozycje',
  avgPgl: 'Śr. PGL',
  avgMargin: 'Śr. marża',
  timelineTitle: 'Backwards base price w czasie',
  distributionTitle: 'Przy jakim BBP sprzedano tonaż',
  breakdownTitle: 'Backwards base price wg',
  band: 'Przedział',
  dimGrade: 'Gatunek',
  gapWonLost: 'Wygrane - przegrane',
  gapHint: 'Ujemna różnica: wygrane oferty miały niższy BBP niż przegrane',
  wonRange: 'Wygrane min - max',
  mixedTypes: (n) =>
    `Średnia łączy ${n} typy stali o różnych PGL - porównuj w tabeli wg typu stali.`,
  skipped: (n) => `${n} poz. bez PGL lub marży pominięto.`,
  kpiLabel: 'Śr. backwards base price',
  column: 'BBP',
  filterHint: 'Kliknij, aby zawęzić stronę',
  seriesToggle: 'Widoczne serie',
  exportSheet: 'BBP pozycje',
  exportGrade: 'Gatunek',
  exportThickness: 'Grubość (mm)',
  exportWidth: 'Szerokość (mm)',
  exportLength: 'Długość (mm)',
  exportPgl: 'PGL',
  exportMargin: 'Marża %',
  exportRate: 'Kurs EUR/PLN',
};

const en: BbpTexts = {
  title: 'Backwards base price',
  definition: (unit) => `PGL × (1 + margin %) · tonnage-weighted average · ${unit}/t`,
  segment: { all: 'All offers', won: 'Won', lost: 'Lost', pending: 'Pending' },
  avg: 'Average',
  median: 'Median',
  middleHalf: 'Middle 50% of tonnage',
  range: 'Min - max',
  tons: 'Tonnage',
  offers: 'Offers',
  lines: 'Lines',
  avgPgl: 'Avg PGL',
  avgMargin: 'Avg margin',
  timelineTitle: 'Backwards base price over time',
  distributionTitle: 'At what BBP the tonnage was sold',
  breakdownTitle: 'Backwards base price by',
  band: 'Band',
  dimGrade: 'Grade',
  gapWonLost: 'Won - lost',
  gapHint: 'Negative: won offers had a lower BBP than lost ones',
  wonRange: 'Won min - max',
  mixedTypes: (n) =>
    `The average mixes ${n} steel types with different PGLs - compare in the steel type table.`,
  skipped: (n) => `${n} line(s) without PGL or margin left out.`,
  kpiLabel: 'Avg backwards base price',
  column: 'BBP',
  filterHint: 'Click to narrow the page',
  seriesToggle: 'Visible series',
  exportSheet: 'BBP lines',
  exportGrade: 'Grade',
  exportThickness: 'Thickness (mm)',
  exportWidth: 'Width (mm)',
  exportLength: 'Length (mm)',
  exportPgl: 'PGL',
  exportMargin: 'Margin %',
  exportRate: 'EUR/PLN rate',
};

const cs: BbpTexts = {
  title: 'Backwards base price',
  definition: (unit) => `PGL × (1 + marže %) · průměr vážený tonáží · ${unit}/t`,
  segment: {
    all: 'Všechny nabídky',
    won: 'Vyhrané',
    lost: 'Prohrané',
    pending: 'Čekající',
  },
  avg: 'Průměr',
  median: 'Medián',
  middleHalf: 'Prostředních 50 % tonáže',
  range: 'Min - max',
  tons: 'Tonáž',
  offers: 'Nabídky',
  lines: 'Položky',
  avgPgl: 'Prům. PGL',
  avgMargin: 'Prům. marže',
  timelineTitle: 'Backwards base price v čase',
  distributionTitle: 'Za jakou BBP se tonáž prodala',
  breakdownTitle: 'Backwards base price podle',
  band: 'Pásmo',
  dimGrade: 'Jakost',
  gapWonLost: 'Vyhrané - prohrané',
  gapHint: 'Záporný rozdíl: vyhrané nabídky měly nižší BBP než prohrané',
  wonRange: 'Vyhrané min - max',
  mixedTypes: (n) =>
    `Průměr spojuje ${n} typy oceli s různým PGL - porovnávejte v tabulce podle typu oceli.`,
  skipped: (n) => `${n} položek bez PGL nebo marže vynecháno.`,
  kpiLabel: 'Prům. backwards base price',
  column: 'BBP',
  filterHint: 'Kliknutím zúžíte stránku',
  seriesToggle: 'Zobrazené řady',
  exportSheet: 'BBP položky',
  exportGrade: 'Jakost',
  exportThickness: 'Tloušťka (mm)',
  exportWidth: 'Šířka (mm)',
  exportLength: 'Délka (mm)',
  exportPgl: 'PGL',
  exportMargin: 'Marže %',
  exportRate: 'Kurz EUR/PLN',
};

const de: BbpTexts = {
  title: 'Backwards base price',
  definition: (unit) => `PGL × (1 + Marge %) · tonnagegewichteter Durchschnitt · ${unit}/t`,
  segment: {
    all: 'Alle Angebote',
    won: 'Gewonnen',
    lost: 'Verloren',
    pending: 'Offen',
  },
  avg: 'Durchschnitt',
  median: 'Median',
  middleHalf: 'Mittlere 50 % der Tonnage',
  range: 'Min - max',
  tons: 'Tonnage',
  offers: 'Angebote',
  lines: 'Positionen',
  avgPgl: 'Ø PGL',
  avgMargin: 'Ø Marge',
  timelineTitle: 'Backwards base price im Zeitverlauf',
  distributionTitle: 'Zu welchem BBP die Tonnage verkauft wurde',
  breakdownTitle: 'Backwards base price nach',
  band: 'Band',
  dimGrade: 'Güte',
  gapWonLost: 'Gewonnen - verloren',
  gapHint: 'Negativ: gewonnene Angebote hatten einen niedrigeren BBP als verlorene',
  wonRange: 'Gewonnen min - max',
  mixedTypes: (n) =>
    `Der Durchschnitt mischt ${n} Stahlsorten mit verschiedenem PGL - vergleichen Sie in der Tabelle nach Stahlsorte.`,
  skipped: (n) => `${n} Position(en) ohne PGL oder Marge ausgelassen.`,
  kpiLabel: 'Ø Backwards base price',
  column: 'BBP',
  filterHint: 'Klicken, um die Seite einzugrenzen',
  seriesToggle: 'Sichtbare Reihen',
  exportSheet: 'BBP Positionen',
  exportGrade: 'Güte',
  exportThickness: 'Dicke (mm)',
  exportWidth: 'Breite (mm)',
  exportLength: 'Länge (mm)',
  exportPgl: 'PGL',
  exportMargin: 'Marge %',
  exportRate: 'Kurs EUR/PLN',
};

const BBP_TEXTS: Record<Language, BbpTexts> = { pl, en, cs, de };

export function bbpTexts(language: Language): BbpTexts {
  return BBP_TEXTS[language] ?? pl;
}
