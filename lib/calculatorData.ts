import type { Translations } from './translations';

// Grade Tables
export const GRADE_TABLE_HRS = [
  { name: "16Mo3", value: 110 },
  { name: "1937-03", value: 4 },
  { name: "HSLA 360MC Laser", value: 43 },
  { name: "HSLA 420MC Laser", value: 67 },
  { name: "HSLA Ultra 650MC", value: 123 },
  { name: "HSLA Ultra 700MC_B", value: 124 },
  { name: "HSLA Ultra 700MCT", value: 139 },
  { name: "HSLA Ultra 700MCT_A", value: 139 },
  { name: "HSLA 355MC", value: 37 },
  { name: "HSLA 420MC", value: 61 },
  { name: "HSLA 460MC", value: 66 },
  { name: "HSLA 500MC", value: 75 },
  { name: "HSLA 550MC", value: 84 },
  { name: "DD 11", value: 90 },
  { name: "DD 12", value: 18 },
  { name: "DD 13", value: 119 },
  { name: "DD 14", value: 96 },
  { name: "DD11-CAT_A", value: 31 },
  { name: "DD12-CAT_A", value: 15 },
  { name: "DD13", value: 111 },
  { name: "DD13-CAT_A", value: 111 },
  { name: "Boron 30MnB5", value: 73 },
  { name: "HC", value: 23 },
  { name: "S355J2+N EN10025-2 SPEC", value: 43 },
  { name: "P235S", value: 7 },
  { name: "P245NB+N", value: 5 },
  { name: "P265GH", value: 28 },
  { name: "P265GH-CAT_A", value: 28 },
  { name: "P275SL", value: 14 },
  { name: "P310NB+N", value: 35 },
  { name: "P355GH", value: 51 },
  { name: "P355NB+N", value: 38 },
  { name: "P355NL1", value: 43 },
  { name: "P355NL1_TS50", value: 43 },
  { name: "S235J0+N-CAT_A", value: 4 },
  { name: "S235J2+AR", value: 5 },
  { name: "S235J2+AR-CAT_A", value: 5 },
  { name: "S235J2+N", value: 19 },
  { name: "S235J2+N-CAT_A", value: 19 },
  { name: "S235J2+N-CAT_B", value: 19 },
  { name: "S235JR+AR", value: 4 },
  { name: "S235JR+AR-CAT_A", value: 4 },
  { name: "S235JR+N", value: 13 },
  { name: "S235JR+N-CAT_A", value: 13 },
  { name: "S235JR+N-CAT_B", value: 13 },
  { name: "S235JRC+AR", value: 14 },
  { name: "S235JRC+AR-CAT_A", value: 14 },
  { name: "S235JRC+N", value: 12 },
  { name: "S235JRC+N-CAT_A", value: 12 },
  { name: "S235JRCU+AR", value: 4 },
  { name: "S235JRCU+N", value: 9 },
  { name: "S235JRCU+N-CAT_A", value: 9 },
  { name: "S240 D", value: 7 },
  { name: "S240 Laser", value: 3 },
  { name: "S275J0+AR-CAT_A", value: 13 },
  { name: "S275J2+N", value: 18 },
  { name: "S275J2+N-CAT_A", value: 18 },
  { name: "S275J2C+N", value: 30 },
  { name: "S275JR+AR", value: 11 },
  { name: "S275JR+AR-CAT_A", value: 11 },
  { name: "S275JR+N", value: 25 },
  { name: "S275JR+N-CAT_A", value: 25 },
  { name: "S315MC", value: 40 },
  { name: "S355 Laser", value: 42 },
  { name: "S355J0+AR-CAT_B", value: 42 },
  { name: "S355J0WP+AR", value: 33 },
  { name: "S355J2+AR", value: 34 },
  { name: "S355J2+AR-CAT_A", value: 34 },
  { name: "S355J2+N", value: 53 },
  { name: "S355J2+N_TS190", value: 53 },
  { name: "S355J2+N-CAT_A", value: 53 },
  { name: "S355J2+N-CAT_B", value: 53 },
  { name: "S355J2C+N", value: 35 },
  { name: "S355J2C+N-CAT_A (57)", value: 35 },
  { name: "S355J2C+N-CAT_A (72)", value: 35 },
  { name: "S355J2CU+N (97)", value: 41 },
  { name: "S355J2CU+N (82)", value: 41 },
  { name: "S355J2W+AR", value: 37 },
  { name: "S355J2W+N", value: 38 },
  { name: "S355J2WC+N", value: 36 },
  { name: "S355JR+AR", value: 34 },
  { name: "S355JR+AR-CAT_A", value: 34 },
  { name: "S355JR+AR-CAT_B", value: 34 },
  { name: "S355JR+N", value: 40 },
  { name: "S355JR+N-CAT_A", value: 40 },
  { name: "S355JRCU+AR", value: 38 },
  { name: "S355K2+N", value: 48 },
  { name: "S355MC (68)", value: 46 },
  { name: "S355MC (48)", value: 46 },
  { name: "S355MC_WHEELS", value: 33 },
  { name: "S355MC-CAT_A", value: 46 },
  { name: "S355MC-CAT_B", value: 46 },
  { name: "S420MC", value: 53 },
  { name: "S420MC-CAT_A", value: 53 },
  { name: "S460MC", value: 79 },
  { name: "S460MC-CAT_A", value: 79 },
  { name: "S500MC", value: 76 },
  { name: "S500MC-CAT_A", value: 76 },
  { name: "S550MC", value: 98 },
  { name: "S550MC-CAT_A", value: 98 },
  { name: "S650MC", value: 113 },
  { name: "S700MC", value: 142 },
  { name: "S700MC-CAT_A", value: 142 },
  { name: "SS Grade 36 Type 2", value: 100 },
];

export const GRADE_TABLE_CR = [
  { name: "BH 220", value: 3 },
  { name: "CR210LA-UC", value: 0 },
  { name: "CR270LA", value: 23 },
  { name: "CR340LA", value: 43 },
  { name: "DC01", value: 81 },
  { name: "DC01-CAT_A", value: 81 },
  { name: "DC01EK", value: 74 },
  { name: "DC03", value: 123 },
  { name: "DC03ED", value: 39 },
  { name: "DC04", value: 41 },
  { name: "DC04BS", value: 102 },
  { name: "DC04ED", value: 92 },
  { name: "DC04EK", value: 43 },
  { name: "DC05", value: 5 },
  { name: "DC06", value: 56 },
  { name: "DC06 EK A", value: 31 },
  { name: "DC06EK", value: 49 },
  { name: "Dual Phase 600", value: 108 },
  { name: "GMW2-ST-S CR1", value: 12 },
  { name: "GMW3032M-ST-S CR340LA", value: 36 },
  { name: "HC 240", value: 8 },
  { name: "HC1590X", value: 89 },
  { name: "HC180", value: 0 },
  { name: "HC180CA", value: 0 },
  { name: "HC180-DC01", value: 5 },
  { name: "HC220", value: 2 },
  { name: "HC220CA", value: 2 },
  { name: "HC220P", value: 4 },
  { name: "HC220Y", value: 3 },
  { name: "HC260 LA", value: 21 },
  { name: "HC260CA", value: 8 },
  { name: "HC260LA", value: 13 },
  { name: "HC300 LA", value: 29 },
  { name: "HC300LA", value: 34 },
  { name: "HC340LA", value: 44 },
  { name: "HC340LA-MT15536", value: 36 },
  { name: "HC380LA", value: 46 },
  { name: "HC420LA", value: 55 },
  { name: "HC460LA", value: 75 },
  { name: "HC500LA", value: 81 },
  { name: "HSLA 300", value: 21 },
  { name: "HSLA 340", value: 32 },
  { name: "HSLA 420", value: 58 },
  { name: "S215G", value: 4 },
  { name: "St 37-2 G", value: 48 },
  { name: "XE", value: 92 },
  { name: "XES", value: 58 },
];

export const GRADE_TABLE_HDG = [
  { name: "HX260LAD+Z", value: 20 },
  { name: "S220GD+Z", value: 2 },
  { name: "S250GD+Z", value: 17 },
  { name: "S280GD+Z", value: 31 },
  { name: "S320GD+Z", value: 44 },
  { name: "S350GD+Z", value: 50 },
  { name: "S390GD+Z", value: 45 },
  { name: "S420GD+Z", value: 54 },
  { name: "S450GD+Z", value: 67 },
  { name: "S450GD-HY+Z", value: 65 },
  { name: "S550GD-HY+Z", value: 84 },
  { name: "FE 590 FB +Z", value: 96 },
  { name: "CR210LA-GI", value: 15 },
  { name: "CR270LA-GI", value: 23 },
  { name: "CR300LA-GI", value: 34 },
  { name: "CR300LA-GI-U", value: 39 },
  { name: "CR340LA-GI", value: 39 },
  { name: "CR380LA-GI", value: 47 },
  { name: "CR420LA-GI", value: 65 },
  { name: "FEE 340 F", value: 37 },
  { name: "HC260LAD+Z", value: 28 },
  { name: "HSLA 260+Z", value: 23 },
  { name: "HSLA 340+Z", value: 40 },
  { name: "HX300LAD+Z", value: 31 },
  { name: "HX340LAD+Z", value: 33 },
  { name: "HX380LAD+Z", value: 42 },
  { name: "HX420LAD+Z", value: 59 },
  { name: "HX500LAD+Z", value: 78 },
  { name: "CR210IF-GI-U", value: 1 },
  { name: "HX220YD+Z", value: 12 },
  { name: "3CG", value: 91 },
  { name: "CR3-GI", value: 120 },
  { name: "CR4-GI-U", value: 58 },
  { name: "DX51D+Z", value: 63 },
  { name: "DX51D+Z_YS220", value: 11 },
  { name: "DX52D+Z", value: 92 },
  { name: "DX52D+Z-MA", value: 6 },
  { name: "DX53D+Z", value: 67 },
  { name: "DX54D+Z", value: 29 },
  { name: "DX56D+Z", value: 29 },
  { name: "FEP12+Z", value: 87 },
  { name: "CR290Y490T-DP-GI", value: 20 },
  { name: "CR330Y590T-DP-GI", value: 34 },
  { name: "HCT450X+Z", value: 71 },
  { name: "HCT600X+Z", value: 97 },
  { name: "CR180BH-GI", value: 0 },
  { name: "CR210BH-GI", value: 1 },
  { name: "CR270BH", value: 17 },
  { name: "HX220BD+Z", value: 1 },
  { name: "H220D+Z", value: 2 },
];

// Grade table for PICKLED (HRS Trawiona) - dane przykładowe.
export const GRADE_TABLE_PICKLED = [
  { name: "C15E", value: 15 },
  { name: "S355J2+N-CAT_B", value: 33 },
  { name: "S355J2W+N", value: 51 },
  { name: "S240 CLAS", value: 7 },
  { name: "Boron 22MnB5", value: 98 },
  { name: "C45E", value: 82 },
  { name: "S235J2+AR-CAT_A", value: 12 },
  { name: "S235J2+N-CAT_A", value: 0 },
  { name: "S235J2+N-CAT_B", value: 0 },
  { name: "S235JR+AR", value: 0 },
  { name: "S235JR+AR-CAT_A", value: 0 },
  { name: "S235JR+N", value: 21 },
  { name: "S235JR+N-CAT_A", value: 21 },
  { name: "S235JR+N-CAT_B", value: 21 },
  { name: "S235JRC+AR-CAT_A", value: 11 },
  { name: "S235JRC+N", value: 15 },
  { name: "S235JRC+N-CAT_A", value: 15 },
  { name: "S275J2+N", value: 31 },
  { name: "S275JR+AR", value: 11 },
  { name: "S275JR+AR-CAT_A", value: 11 },
  { name: "S275JR+N", value: 15 },
  { name: "S275JR+N-CAT_A", value: 15 },
  { name: "S355J0+AR", value: 41 },
  { name: "S355J0+AR-CAT_B", value: 41 },
  { name: "S355J2+AR-CAT_A", value: 41 },
  { name: "S355J2+N", value: 33 },
  { name: "S355J2+N-CAT_A", value: 33 },
  { name: "S355J2C+N", value: 35 },
  { name: "S355J2C+N_RAIL", value: 47 },
  { name: "S355J2C+N-CAT_A (57)", value: 35 },
  { name: "S355J2C+N-CAT_A (72)", value: 35 },
  { name: "S355JR+AR", value: 44 },
  { name: "S355JR+AR-CAT_A", value: 44 },
  { name: "S355JR+AR-CAT_B", value: 44 },
  { name: "S355JR+N-CAT_A", value: 52 },
  { name: "SAPH 440", value: 70 },
  { name: "HSLA 240MC", value: 16 },
  { name: "HSLA 315MC", value: 30 },
  { name: "HSLA 355MC", value: 36 },
  { name: "HSLA 420MC", value: 60 },
  { name: "HSLA 460MC", value: 71 },
  { name: "HSLA 550MC", value: 92 },
  { name: "HSLA 420-HR", value: 56 },
  { name: "HE 320 D", value: 24 },
  { name: "HE 360 D", value: 37 },
  { name: "S315MC", value: 31 },
  { name: "S355MC", value: 36 },
  { name: "S355MC-CAT_A", value: 36 },
  { name: "S420MC", value: 54 },
  { name: "S460MC", value: 63 },
  { name: "S460MC-CAT_A", value: 63 },
  { name: "S500MC", value: 91 },
  { name: "S500MC_AUTO", value: 88 },
  { name: "S500MC-CAT_A", value: 91 },
  { name: "S550MC", value: 100 },
  { name: "HSLA Ultra 700MC_A", value: 131 },
  { name: "HSLA Ultra 700MCT", value: 121 },
  { name: "S650MC", value: 119 },
  { name: "S700MC", value: 128 },
  { name: "S700MC-CAT_A", value: 128 },
  { name: "Grade 16", value: 24 },
  { name: "DD 11", value: 5 },
  { name: "DD 12", value: 39 },
  { name: "DD 13", value: 87 },
  { name: "DD 14", value: 44 },
  { name: "DD11-CAT_A", value: 120 },
  { name: "DD11-CL1", value: 108 },
  { name: "DD12", value: 54 },
  { name: "DD14+B SPEC", value: 50 },
  { name: "FE 600 DP", value: 108 },
  { name: "S300EK", value: 35 },
  { name: "P265GH", value: 17 },
  { name: "P275SL", value: 26 },
  { name: "P355NL2", value: 36 },
  { name: "SA516G60-LOWSI", value: 93 },
  { name: "S240 D", value: 19 },
];

// Grade table for ZM (powłoka ZnAlMg wg EN 10346) - dane przykładowe.
export const GRADE_TABLE_ZM = [
  { name: "S220GD+ZM", value: 11 },
  { name: "S250GD+ZM", value: 6 },
  { name: "S280GD+ZM", value: 20 },
  { name: "S320GD+ZM", value: 41 },
  { name: "S350GD+ZM", value: 36 },
  { name: "S550GD-HY+ZM (EN10346)", value: 104 },
  { name: "S550GD-HY+ZM (FCE)", value: 96 },
  { name: "HX340LAD+ZM", value: 47 },
  { name: "HX420LAD+ZM", value: 70 },
  { name: "HX500LAD+ZM", value: 79 },
  { name: "DX51D+ZM", value: 72 },
  { name: "DX52D+ZM-MA", value: 52 },
  { name: "DX54D+ZM", value: 64 },
];

// Grade table for TEARDROP (Łezka) — dopłata gatunkowa [EUR/t]. Dane przykładowe.
// Zastępuje wcześniejszą decyzję z 2026-08-12 (brak selektora).
// S...MC = HSLA wg EN 10149-2; pozostałe = konstrukcyjne wg EN 10025-2:2019.
// Warianty "-CAT_A" mają tę samą stawkę co gatunek bazowy.
export const GRADE_TABLE_TEARDROP: { name: string; value: number }[] = [
  { name: "S235J2+AR", value: 14 },
  { name: "S235J2+AR-CAT_A", value: 14 },
  { name: "S235J2+N", value: 7 },
  { name: "S235J2+N-CAT_A", value: 7 },
  { name: "S235JR+AR", value: 0 },
  { name: "S235JR+AR-CAT_A", value: 0 },
  { name: "S235JR+N", value: 8 },
  { name: "S235JR+N-CAT_A", value: 8 },
  { name: "S275J2+N", value: 22 },
  { name: "S275J2+N-CAT_A", value: 22 },
  { name: "S275JR+AR", value: 19 },
  { name: "S275JR+AR-CAT_A", value: 19 },
  { name: "S275JR+N", value: 25 },
  { name: "S275JR+N-CAT_A", value: 25 },
  { name: "S355J2+AR", value: 44 },
  { name: "S355J2+AR-CAT_A", value: 44 },
  { name: "S355J2+N", value: 45 },
  { name: "S355J2+N-CAT_A", value: 45 },
  { name: "S355JR+AR", value: 34 },
  { name: "S355JR+AR-CAT_A", value: 34 },
  { name: "S355JR+N", value: 50 },
  { name: "S355JR+N-CAT_A", value: 50 },
  { name: "S355MC", value: 41 },
  { name: "S355MC-CAT_A", value: 41 },
  { name: "S500MC", value: 76 },
  { name: "S500MC-CAT_A", value: 76 },
];

export const GRADE_TABLES = {
  HRS: GRADE_TABLE_HRS,
  CR: GRADE_TABLE_CR,
  HDG: GRADE_TABLE_HDG,
  PICKLED: GRADE_TABLE_PICKLED,
  TEARDROP: GRADE_TABLE_TEARDROP,
  ZM: GRADE_TABLE_ZM,
};

// Dimension Surcharge Matrix HRS
export const DIMENSION_MATRIX_HRS = [
  { thicknessMin: 1.50, thicknessMax: 1.59, widthMin: 600, widthMax: 799, value: 82 },
  { thicknessMin: 1.50, thicknessMax: 1.59, widthMin: 800, widthMax: 899, value: 67 },
  { thicknessMin: 1.50, thicknessMax: 1.59, widthMin: 900, widthMax: 1099, value: 50 },
  { thicknessMin: 1.50, thicknessMax: 1.59, widthMin: 1100, widthMax: 1499, value: 46 },
  { thicknessMin: 1.60, thicknessMax: 1.69, widthMin: 600, widthMax: 799, value: 83 },
  { thicknessMin: 1.60, thicknessMax: 1.69, widthMin: 800, widthMax: 899, value: 62 },
  { thicknessMin: 1.60, thicknessMax: 1.69, widthMin: 900, widthMax: 1099, value: 49 },
  { thicknessMin: 1.60, thicknessMax: 1.69, widthMin: 1100, widthMax: 1499, value: 48 },
  { thicknessMin: 1.60, thicknessMax: 1.69, widthMin: 1500, widthMax: 1549, value: 49 },
  { thicknessMin: 1.70, thicknessMax: 1.79, widthMin: 600, widthMax: 799, value: 80 },
  { thicknessMin: 1.70, thicknessMax: 1.79, widthMin: 800, widthMax: 899, value: 59 },
  { thicknessMin: 1.70, thicknessMax: 1.79, widthMin: 900, widthMax: 1099, value: 48 },
  { thicknessMin: 1.70, thicknessMax: 1.79, widthMin: 1100, widthMax: 1499, value: 45 },
  { thicknessMin: 1.70, thicknessMax: 1.79, widthMin: 1500, widthMax: 1549, value: 46 },
  { thicknessMin: 1.80, thicknessMax: 1.99, widthMin: 600, widthMax: 799, value: 75 },
  { thicknessMin: 1.80, thicknessMax: 1.99, widthMin: 800, widthMax: 899, value: 60 },
  { thicknessMin: 1.80, thicknessMax: 1.99, widthMin: 900, widthMax: 1099, value: 42 },
  { thicknessMin: 1.80, thicknessMax: 1.99, widthMin: 1100, widthMax: 1499, value: 45 },
  { thicknessMin: 1.80, thicknessMax: 1.99, widthMin: 1500, widthMax: 1549, value: 41 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 600, widthMax: 799, value: 75 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 800, widthMax: 899, value: 59 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 900, widthMax: 1099, value: 44 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 1100, widthMax: 1499, value: 39 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 1500, widthMax: 1549, value: 44 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 1550, widthMax: 1599, value: 49 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 1600, widthMax: 1849, value: 48 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 1850, widthMax: 2049, value: 54 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 600, widthMax: 799, value: 71 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 800, widthMax: 899, value: 51 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 900, widthMax: 1099, value: 37 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 1100, widthMax: 1499, value: 36 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 1500, widthMax: 1549, value: 35 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 1550, widthMax: 1599, value: 41 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 1600, widthMax: 1849, value: 41 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 1850, widthMax: 2049, value: 49 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 2050, widthMax: 9999, value: 58 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 600, widthMax: 799, value: 68 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 800, widthMax: 899, value: 50 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 900, widthMax: 1099, value: 35 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 1100, widthMax: 1499, value: 34 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 1500, widthMax: 1549, value: 34 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 1550, widthMax: 1599, value: 37 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 1600, widthMax: 1849, value: 41 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 1850, widthMax: 2049, value: 43 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 2050, widthMax: 9999, value: 51 },
  { thicknessMin: 4.00, thicknessMax: 6.99, widthMin: 600, widthMax: 799, value: 64 },
  { thicknessMin: 4.00, thicknessMax: 6.99, widthMin: 800, widthMax: 899, value: 48 },
  { thicknessMin: 4.00, thicknessMax: 6.99, widthMin: 900, widthMax: 1099, value: 32 },
  { thicknessMin: 4.00, thicknessMax: 6.99, widthMin: 1100, widthMax: 1499, value: 27 },
  { thicknessMin: 4.00, thicknessMax: 6.99, widthMin: 1500, widthMax: 1549, value: 31 },
  { thicknessMin: 4.00, thicknessMax: 6.99, widthMin: 1550, widthMax: 1599, value: 33 },
  { thicknessMin: 4.00, thicknessMax: 6.99, widthMin: 1600, widthMax: 1849, value: 36 },
  { thicknessMin: 4.00, thicknessMax: 6.99, widthMin: 1850, widthMax: 2049, value: 41 },
  { thicknessMin: 4.00, thicknessMax: 6.99, widthMin: 2050, widthMax: 9999, value: 50 },
  { thicknessMin: 7.00, thicknessMax: 9.99, widthMin: 600, widthMax: 799, value: 59 },
  { thicknessMin: 7.00, thicknessMax: 9.99, widthMin: 800, widthMax: 899, value: 41 },
  { thicknessMin: 7.00, thicknessMax: 9.99, widthMin: 900, widthMax: 1099, value: 21 },
  { thicknessMin: 7.00, thicknessMax: 9.99, widthMin: 1100, widthMax: 1499, value: 24 },
  { thicknessMin: 7.00, thicknessMax: 9.99, widthMin: 1500, widthMax: 1549, value: 22 },
  { thicknessMin: 7.00, thicknessMax: 9.99, widthMin: 1550, widthMax: 1599, value: 28 },
  { thicknessMin: 7.00, thicknessMax: 9.99, widthMin: 1600, widthMax: 1849, value: 32 },
  { thicknessMin: 7.00, thicknessMax: 9.99, widthMin: 1850, widthMax: 2049, value: 33 },
  { thicknessMin: 7.00, thicknessMax: 9.99, widthMin: 2050, widthMax: 9999, value: 45 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 600, widthMax: 799, value: 53 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 800, widthMax: 899, value: 41 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 900, widthMax: 1099, value: 23 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 1100, widthMax: 1499, value: 22 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 1500, widthMax: 1549, value: 24 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 1550, widthMax: 1599, value: 30 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 1600, widthMax: 1849, value: 29 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 1850, widthMax: 2049, value: 31 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 2050, widthMax: 9999, value: 41 },
  { thicknessMin: 12.00, thicknessMax: 14.99, widthMin: 600, widthMax: 799, value: 57 },
  { thicknessMin: 12.00, thicknessMax: 14.99, widthMin: 800, widthMax: 899, value: 34 },
  { thicknessMin: 12.00, thicknessMax: 14.99, widthMin: 900, widthMax: 1099, value: 20 },
  { thicknessMin: 12.00, thicknessMax: 14.99, widthMin: 1100, widthMax: 1499, value: 21 },
  { thicknessMin: 12.00, thicknessMax: 14.99, widthMin: 1500, widthMax: 1549, value: 22 },
  { thicknessMin: 12.00, thicknessMax: 14.99, widthMin: 1550, widthMax: 1599, value: 24 },
  { thicknessMin: 12.00, thicknessMax: 14.99, widthMin: 1600, widthMax: 1849, value: 25 },
  { thicknessMin: 12.00, thicknessMax: 14.99, widthMin: 1850, widthMax: 2049, value: 31 },
  { thicknessMin: 12.00, thicknessMax: 14.99, widthMin: 2050, widthMax: 9999, value: 37 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 600, widthMax: 799, value: 56 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 800, widthMax: 899, value: 37 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 900, widthMax: 1099, value: 20 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 1100, widthMax: 1499, value: 19 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 1500, widthMax: 1549, value: 18 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 1550, widthMax: 1599, value: 27 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 1600, widthMax: 1849, value: 28 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 1850, widthMax: 2049, value: 32 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 2050, widthMax: 9999, value: 38 },
  { thicknessMin: 20.00, thicknessMax: 99.00, widthMin: 600, widthMax: 799, value: 51 },
  { thicknessMin: 20.00, thicknessMax: 99.00, widthMin: 800, widthMax: 899, value: 31 },
  { thicknessMin: 20.00, thicknessMax: 99.00, widthMin: 900, widthMax: 1099, value: 18 },
  { thicknessMin: 20.00, thicknessMax: 99.00, widthMin: 1100, widthMax: 1499, value: 19 },
  { thicknessMin: 20.00, thicknessMax: 99.00, widthMin: 1500, widthMax: 1549, value: 20 },
  { thicknessMin: 20.00, thicknessMax: 99.00, widthMin: 1550, widthMax: 1599, value: 23 },
  { thicknessMin: 20.00, thicknessMax: 99.00, widthMin: 1600, widthMax: 1849, value: 22 },
  { thicknessMin: 20.00, thicknessMax: 99.00, widthMin: 1850, widthMax: 2049, value: 28 },
  { thicknessMin: 20.00, thicknessMax: 99.00, widthMin: 2050, widthMax: 9999, value: 37 },
];

// Min thickness for HRS
export const MIN_THICKNESS_HRS = [
  { widthMin: 600, widthMax: 799, minThickness: 1.50 },
  { widthMin: 800, widthMax: 899, minThickness: 1.50 },
  { widthMin: 900, widthMax: 1099, minThickness: 1.50 },
  { widthMin: 1100, widthMax: 1499, minThickness: 1.50 },
  { widthMin: 1500, widthMax: 1549, minThickness: 1.60 },
  { widthMin: 1550, widthMax: 1599, minThickness: 2.00 },
  { widthMin: 1600, widthMax: 1849, minThickness: 2.00 },
  { widthMin: 1850, widthMax: 2049, minThickness: 2.00 },
  { widthMin: 2050, widthMax: 9999, minThickness: 2.50 },
];

// CR Dimension Matrix
export const DIMENSION_MATRIX_CR = [
  { thicknessMin: 0.40, thicknessMax: 0.49, widthMin: 600, widthMax: 699, value: 98 },
  { thicknessMin: 0.40, thicknessMax: 0.49, widthMin: 700, widthMax: 799, value: 81 },
  { thicknessMin: 0.40, thicknessMax: 0.49, widthMin: 800, widthMax: 899, value: 83 },
  { thicknessMin: 0.40, thicknessMax: 0.49, widthMin: 900, widthMax: 1099, value: 70 },
  { thicknessMin: 0.40, thicknessMax: 0.49, widthMin: 1100, widthMax: 1299, value: 64 },
  { thicknessMin: 0.40, thicknessMax: 0.49, widthMin: 1300, widthMax: 1699, value: 66 },
  { thicknessMin: 0.50, thicknessMax: 0.59, widthMin: 600, widthMax: 699, value: 93 },
  { thicknessMin: 0.50, thicknessMax: 0.59, widthMin: 700, widthMax: 799, value: 77 },
  { thicknessMin: 0.50, thicknessMax: 0.59, widthMin: 800, widthMax: 899, value: 78 },
  { thicknessMin: 0.50, thicknessMax: 0.59, widthMin: 900, widthMax: 1099, value: 58 },
  { thicknessMin: 0.50, thicknessMax: 0.59, widthMin: 1100, widthMax: 1299, value: 61 },
  { thicknessMin: 0.50, thicknessMax: 0.59, widthMin: 1300, widthMax: 1699, value: 61 },
  { thicknessMin: 0.50, thicknessMax: 0.59, widthMin: 1700, widthMax: 1849, value: 67 },
  { thicknessMin: 0.50, thicknessMax: 0.59, widthMin: 1850, widthMax: 1925, value: 71 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 600, widthMax: 699, value: 87 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 700, widthMax: 799, value: 73 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 800, widthMax: 899, value: 70 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 900, widthMax: 1099, value: 57 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 1100, widthMax: 1299, value: 51 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 1300, widthMax: 1699, value: 56 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 1700, widthMax: 1849, value: 62 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 1850, widthMax: 1925, value: 68 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 1926, widthMax: 2000, value: 66 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 600, widthMax: 699, value: 82 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 700, widthMax: 799, value: 64 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 800, widthMax: 899, value: 69 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 900, widthMax: 1099, value: 53 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 1100, widthMax: 1299, value: 48 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 1300, widthMax: 1699, value: 53 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 1700, widthMax: 1849, value: 54 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 1850, widthMax: 1925, value: 62 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 1926, widthMax: 2000, value: 65 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 2001, widthMax: 9999, value: 64 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 600, widthMax: 699, value: 83 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 700, widthMax: 799, value: 62 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 800, widthMax: 899, value: 65 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 900, widthMax: 1099, value: 48 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 1100, widthMax: 1299, value: 46 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 1300, widthMax: 1699, value: 47 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 1700, widthMax: 1849, value: 54 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 1850, widthMax: 1925, value: 62 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 1926, widthMax: 2000, value: 61 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 2001, widthMax: 9999, value: 60 },
  { thicknessMin: 0.90, thicknessMax: 1.24, widthMin: 600, widthMax: 699, value: 81 },
  { thicknessMin: 0.90, thicknessMax: 1.24, widthMin: 700, widthMax: 799, value: 62 },
  { thicknessMin: 0.90, thicknessMax: 1.24, widthMin: 800, widthMax: 899, value: 64 },
  { thicknessMin: 0.90, thicknessMax: 1.24, widthMin: 900, widthMax: 1099, value: 45 },
  { thicknessMin: 0.90, thicknessMax: 1.24, widthMin: 1100, widthMax: 1299, value: 43 },
  { thicknessMin: 0.90, thicknessMax: 1.24, widthMin: 1300, widthMax: 1699, value: 44 },
  { thicknessMin: 0.90, thicknessMax: 1.24, widthMin: 1700, widthMax: 1849, value: 53 },
  { thicknessMin: 0.90, thicknessMax: 1.24, widthMin: 1850, widthMax: 1925, value: 55 },
  { thicknessMin: 0.90, thicknessMax: 1.24, widthMin: 1926, widthMax: 2000, value: 58 },
  { thicknessMin: 0.90, thicknessMax: 1.24, widthMin: 2001, widthMax: 9999, value: 56 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 600, widthMax: 699, value: 71 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 700, widthMax: 799, value: 55 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 800, widthMax: 899, value: 54 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 900, widthMax: 1099, value: 42 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 1100, widthMax: 1299, value: 42 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 1300, widthMax: 1699, value: 42 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 1700, widthMax: 1849, value: 44 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 1850, widthMax: 1925, value: 52 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 1926, widthMax: 2000, value: 50 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 2001, widthMax: 9999, value: 53 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 600, widthMax: 699, value: 68 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 700, widthMax: 799, value: 51 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 800, widthMax: 899, value: 53 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 900, widthMax: 1099, value: 39 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 1100, widthMax: 1299, value: 36 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 1300, widthMax: 1699, value: 39 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 1700, widthMax: 1849, value: 40 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 1850, widthMax: 1925, value: 47 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 1926, widthMax: 2000, value: 49 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 2001, widthMax: 9999, value: 49 },
  { thicknessMin: 2.00, thicknessMax: 2.99, widthMin: 600, widthMax: 699, value: 70 },
  { thicknessMin: 2.00, thicknessMax: 2.99, widthMin: 700, widthMax: 799, value: 51 },
  { thicknessMin: 2.00, thicknessMax: 2.99, widthMin: 800, widthMax: 899, value: 51 },
  { thicknessMin: 2.00, thicknessMax: 2.99, widthMin: 900, widthMax: 1099, value: 34 },
  { thicknessMin: 2.00, thicknessMax: 2.99, widthMin: 1100, widthMax: 1299, value: 36 },
  { thicknessMin: 2.00, thicknessMax: 2.99, widthMin: 1300, widthMax: 1699, value: 32 },
  { thicknessMin: 2.00, thicknessMax: 2.99, widthMin: 1700, widthMax: 1849, value: 39 },
  { thicknessMin: 2.00, thicknessMax: 2.99, widthMin: 1850, widthMax: 1925, value: 45 },
  { thicknessMin: 2.00, thicknessMax: 2.99, widthMin: 1926, widthMax: 2000, value: 47 },
  { thicknessMin: 2.00, thicknessMax: 2.99, widthMin: 2001, widthMax: 9999, value: 44 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 600, widthMax: 699, value: 62 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 700, widthMax: 799, value: 46 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 800, widthMax: 899, value: 48 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 900, widthMax: 1099, value: 30 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 1100, widthMax: 1299, value: 32 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 1300, widthMax: 1699, value: 32 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 1700, widthMax: 1849, value: 34 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 1850, widthMax: 1925, value: 41 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 1926, widthMax: 2000, value: 45 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 2001, widthMax: 9999, value: 44 },
];

export const MIN_THICKNESS_CR = [
  { widthMin: 600, widthMax: 699, minThickness: 0.40 },
  { widthMin: 700, widthMax: 799, minThickness: 0.40 },
  { widthMin: 800, widthMax: 899, minThickness: 0.40 },
  { widthMin: 900, widthMax: 1099, minThickness: 0.40 },
  { widthMin: 1100, widthMax: 1299, minThickness: 0.40 },
  { widthMin: 1300, widthMax: 1699, minThickness: 0.40 },
  { widthMin: 1700, widthMax: 1849, minThickness: 0.50 },
  { widthMin: 1850, widthMax: 1925, minThickness: 0.50 },
  { widthMin: 1926, widthMax: 2000, minThickness: 0.60 },
  { widthMin: 2001, widthMax: 9999, minThickness: 0.70 },
];

// HDG Dimension Matrix
export const DIMENSION_MATRIX_HDG = [
  { thicknessMin: 0.40, thicknessMax: 0.44, widthMin: 600, widthMax: 699, value: 113 },
  { thicknessMin: 0.40, thicknessMax: 0.44, widthMin: 700, widthMax: 799, value: 93 },
  { thicknessMin: 0.40, thicknessMax: 0.44, widthMin: 800, widthMax: 899, value: 92 },
  { thicknessMin: 0.40, thicknessMax: 0.44, widthMin: 900, widthMax: 1099, value: 80 },
  { thicknessMin: 0.40, thicknessMax: 0.44, widthMin: 1100, widthMax: 1299, value: 80 },
  { thicknessMin: 0.40, thicknessMax: 0.44, widthMin: 1300, widthMax: 1499, value: 79 },
  { thicknessMin: 0.40, thicknessMax: 0.44, widthMin: 1500, widthMax: 1850, value: 79 },
  { thicknessMin: 0.45, thicknessMax: 0.49, widthMin: 600, widthMax: 699, value: 105 },
  { thicknessMin: 0.45, thicknessMax: 0.49, widthMin: 700, widthMax: 799, value: 89 },
  { thicknessMin: 0.45, thicknessMax: 0.49, widthMin: 800, widthMax: 899, value: 92 },
  { thicknessMin: 0.45, thicknessMax: 0.49, widthMin: 900, widthMax: 1099, value: 75 },
  { thicknessMin: 0.45, thicknessMax: 0.49, widthMin: 1100, widthMax: 1299, value: 74 },
  { thicknessMin: 0.45, thicknessMax: 0.49, widthMin: 1300, widthMax: 1499, value: 72 },
  { thicknessMin: 0.45, thicknessMax: 0.49, widthMin: 1500, widthMax: 1850, value: 76 },
  { thicknessMin: 0.50, thicknessMax: 0.54, widthMin: 600, widthMax: 699, value: 102 },
  { thicknessMin: 0.50, thicknessMax: 0.54, widthMin: 700, widthMax: 799, value: 88 },
  { thicknessMin: 0.50, thicknessMax: 0.54, widthMin: 800, widthMax: 899, value: 85 },
  { thicknessMin: 0.50, thicknessMax: 0.54, widthMin: 900, widthMax: 1099, value: 68 },
  { thicknessMin: 0.50, thicknessMax: 0.54, widthMin: 1100, widthMax: 1299, value: 71 },
  { thicknessMin: 0.50, thicknessMax: 0.54, widthMin: 1300, widthMax: 1499, value: 67 },
  { thicknessMin: 0.50, thicknessMax: 0.54, widthMin: 1500, widthMax: 1850, value: 71 },
  { thicknessMin: 0.55, thicknessMax: 0.59, widthMin: 600, widthMax: 699, value: 101 },
  { thicknessMin: 0.55, thicknessMax: 0.59, widthMin: 700, widthMax: 799, value: 79 },
  { thicknessMin: 0.55, thicknessMax: 0.59, widthMin: 800, widthMax: 899, value: 81 },
  { thicknessMin: 0.55, thicknessMax: 0.59, widthMin: 900, widthMax: 1099, value: 64 },
  { thicknessMin: 0.55, thicknessMax: 0.59, widthMin: 1100, widthMax: 1299, value: 66 },
  { thicknessMin: 0.55, thicknessMax: 0.59, widthMin: 1300, widthMax: 1499, value: 67 },
  { thicknessMin: 0.55, thicknessMax: 0.59, widthMin: 1500, widthMax: 1850, value: 67 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 600, widthMax: 699, value: 98 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 700, widthMax: 799, value: 79 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 800, widthMax: 899, value: 82 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 900, widthMax: 1099, value: 64 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 1100, widthMax: 1299, value: 64 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 1300, widthMax: 1499, value: 62 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 1500, widthMax: 1850, value: 64 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 600, widthMax: 699, value: 94 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 700, widthMax: 799, value: 72 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 800, widthMax: 899, value: 73 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 900, widthMax: 1099, value: 60 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 1100, widthMax: 1299, value: 59 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 1300, widthMax: 1499, value: 59 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 1500, widthMax: 1850, value: 62 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 600, widthMax: 699, value: 90 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 700, widthMax: 799, value: 72 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 800, widthMax: 899, value: 70 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 900, widthMax: 1099, value: 54 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 1100, widthMax: 1299, value: 55 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 1300, widthMax: 1499, value: 58 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 1500, widthMax: 1850, value: 58 },
  { thicknessMin: 0.90, thicknessMax: 0.99, widthMin: 600, widthMax: 699, value: 84 },
  { thicknessMin: 0.90, thicknessMax: 0.99, widthMin: 700, widthMax: 799, value: 71 },
  { thicknessMin: 0.90, thicknessMax: 0.99, widthMin: 800, widthMax: 899, value: 70 },
  { thicknessMin: 0.90, thicknessMax: 0.99, widthMin: 900, widthMax: 1099, value: 49 },
  { thicknessMin: 0.90, thicknessMax: 0.99, widthMin: 1100, widthMax: 1299, value: 53 },
  { thicknessMin: 0.90, thicknessMax: 0.99, widthMin: 1300, widthMax: 1499, value: 52 },
  { thicknessMin: 0.90, thicknessMax: 0.99, widthMin: 1500, widthMax: 1850, value: 52 },
  { thicknessMin: 1.00, thicknessMax: 1.24, widthMin: 600, widthMax: 699, value: 84 },
  { thicknessMin: 1.00, thicknessMax: 1.24, widthMin: 700, widthMax: 799, value: 65 },
  { thicknessMin: 1.00, thicknessMax: 1.24, widthMin: 800, widthMax: 899, value: 67 },
  { thicknessMin: 1.00, thicknessMax: 1.24, widthMin: 900, widthMax: 1099, value: 50 },
  { thicknessMin: 1.00, thicknessMax: 1.24, widthMin: 1100, widthMax: 1299, value: 51 },
  { thicknessMin: 1.00, thicknessMax: 1.24, widthMin: 1300, widthMax: 1499, value: 49 },
  { thicknessMin: 1.00, thicknessMax: 1.24, widthMin: 1500, widthMax: 1850, value: 49 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 600, widthMax: 699, value: 81 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 700, widthMax: 799, value: 61 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 800, widthMax: 899, value: 59 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 900, widthMax: 1099, value: 45 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 1100, widthMax: 1299, value: 47 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 1300, widthMax: 1499, value: 47 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 1500, widthMax: 1850, value: 48 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 600, widthMax: 699, value: 74 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 700, widthMax: 799, value: 58 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 800, widthMax: 899, value: 60 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 900, widthMax: 1099, value: 40 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 1100, widthMax: 1299, value: 41 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 1300, widthMax: 1499, value: 42 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 1500, widthMax: 1850, value: 43 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 600, widthMax: 699, value: 73 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 700, widthMax: 799, value: 52 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 800, widthMax: 899, value: 56 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 900, widthMax: 1099, value: 38 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 1100, widthMax: 1299, value: 38 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 1300, widthMax: 1499, value: 41 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 1500, widthMax: 1850, value: 38 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 600, widthMax: 699, value: 70 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 700, widthMax: 799, value: 53 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 800, widthMax: 899, value: 50 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 900, widthMax: 1099, value: 34 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 1100, widthMax: 1299, value: 34 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 1300, widthMax: 1499, value: 36 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 1500, widthMax: 1850, value: 39 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 600, widthMax: 699, value: 70 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 700, widthMax: 799, value: 50 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 800, widthMax: 899, value: 50 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 900, widthMax: 1099, value: 33 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 1100, widthMax: 1299, value: 34 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 1300, widthMax: 1499, value: 35 },
  { thicknessMin: 3.00, thicknessMax: 3.00, widthMin: 1500, widthMax: 1850, value: 35 },
];

export const MIN_THICKNESS_HDG = [
  { widthMin: 600, widthMax: 699, minThickness: 0.40 },
  { widthMin: 700, widthMax: 799, minThickness: 0.40 },
  { widthMin: 800, widthMax: 899, minThickness: 0.40 },
  { widthMin: 900, widthMax: 1099, minThickness: 0.40 },
  { widthMin: 1100, widthMax: 1299, minThickness: 0.40 },
  { widthMin: 1300, widthMax: 1499, minThickness: 0.40 },
  { widthMin: 1500, widthMax: 1850, minThickness: 0.40 },
];

// Dimension Surcharge Matrix PICKLED (HRS Trawiona) - dane przykładowe.
// Dostępne cieńsze przedziały niż HRS w kilku szerokościach (patrz MIN_THICKNESS_PICKLED).
export const DIMENSION_MATRIX_PICKLED = [
  { thicknessMin: 1.00, thicknessMax: 1.09, widthMin: 800, widthMax: 899, value: 86 },
  { thicknessMin: 1.00, thicknessMax: 1.09, widthMin: 900, widthMax: 1099, value: 68 },
  { thicknessMin: 1.00, thicknessMax: 1.09, widthMin: 1100, widthMax: 1499, value: 68 },
  { thicknessMin: 1.10, thicknessMax: 1.19, widthMin: 800, widthMax: 899, value: 83 },
  { thicknessMin: 1.10, thicknessMax: 1.19, widthMin: 900, widthMax: 1099, value: 62 },
  { thicknessMin: 1.10, thicknessMax: 1.19, widthMin: 1100, widthMax: 1499, value: 65 },
  { thicknessMin: 1.20, thicknessMax: 1.29, widthMin: 800, widthMax: 899, value: 79 },
  { thicknessMin: 1.20, thicknessMax: 1.29, widthMin: 900, widthMax: 1099, value: 62 },
  { thicknessMin: 1.20, thicknessMax: 1.29, widthMin: 1100, widthMax: 1499, value: 64 },
  { thicknessMin: 1.30, thicknessMax: 1.34, widthMin: 800, widthMax: 899, value: 74 },
  { thicknessMin: 1.30, thicknessMax: 1.34, widthMin: 900, widthMax: 1099, value: 58 },
  { thicknessMin: 1.30, thicknessMax: 1.34, widthMin: 1100, widthMax: 1499, value: 58 },
  { thicknessMin: 1.30, thicknessMax: 1.34, widthMin: 1500, widthMax: 1549, value: 59 },
  { thicknessMin: 1.35, thicknessMax: 1.39, widthMin: 800, widthMax: 899, value: 75 },
  { thicknessMin: 1.35, thicknessMax: 1.39, widthMin: 900, widthMax: 1099, value: 55 },
  { thicknessMin: 1.35, thicknessMax: 1.39, widthMin: 1100, widthMax: 1499, value: 61 },
  { thicknessMin: 1.35, thicknessMax: 1.39, widthMin: 1500, widthMax: 1549, value: 58 },
  { thicknessMin: 1.40, thicknessMax: 1.49, widthMin: 800, widthMax: 899, value: 72 },
  { thicknessMin: 1.40, thicknessMax: 1.49, widthMin: 900, widthMax: 1099, value: 55 },
  { thicknessMin: 1.40, thicknessMax: 1.49, widthMin: 1100, widthMax: 1499, value: 57 },
  { thicknessMin: 1.40, thicknessMax: 1.49, widthMin: 1500, widthMax: 1549, value: 54 },
  { thicknessMin: 1.50, thicknessMax: 1.59, widthMin: 600, widthMax: 799, value: 87 },
  { thicknessMin: 1.50, thicknessMax: 1.59, widthMin: 800, widthMax: 899, value: 68 },
  { thicknessMin: 1.50, thicknessMax: 1.59, widthMin: 900, widthMax: 1099, value: 57 },
  { thicknessMin: 1.50, thicknessMax: 1.59, widthMin: 1100, widthMax: 1499, value: 53 },
  { thicknessMin: 1.50, thicknessMax: 1.59, widthMin: 1500, widthMax: 1549, value: 53 },
  { thicknessMin: 1.50, thicknessMax: 1.59, widthMin: 1550, widthMax: 1599, value: 60 },
  { thicknessMin: 1.50, thicknessMax: 1.59, widthMin: 1600, widthMax: 1849, value: 62 },
  { thicknessMin: 1.60, thicknessMax: 1.69, widthMin: 600, widthMax: 799, value: 90 },
  { thicknessMin: 1.60, thicknessMax: 1.69, widthMin: 800, widthMax: 899, value: 71 },
  { thicknessMin: 1.60, thicknessMax: 1.69, widthMin: 900, widthMax: 1099, value: 51 },
  { thicknessMin: 1.60, thicknessMax: 1.69, widthMin: 1100, widthMax: 1499, value: 56 },
  { thicknessMin: 1.60, thicknessMax: 1.69, widthMin: 1500, widthMax: 1549, value: 52 },
  { thicknessMin: 1.60, thicknessMax: 1.69, widthMin: 1600, widthMax: 1849, value: 58 },
  { thicknessMin: 1.70, thicknessMax: 1.79, widthMin: 600, widthMax: 799, value: 85 },
  { thicknessMin: 1.70, thicknessMax: 1.79, widthMin: 800, widthMax: 899, value: 70 },
  { thicknessMin: 1.70, thicknessMax: 1.79, widthMin: 900, widthMax: 1099, value: 52 },
  { thicknessMin: 1.70, thicknessMax: 1.79, widthMin: 1100, widthMax: 1499, value: 49 },
  { thicknessMin: 1.70, thicknessMax: 1.79, widthMin: 1500, widthMax: 1549, value: 53 },
  { thicknessMin: 1.70, thicknessMax: 1.79, widthMin: 1600, widthMax: 1849, value: 57 },
  { thicknessMin: 1.80, thicknessMax: 1.99, widthMin: 600, widthMax: 799, value: 82 },
  { thicknessMin: 1.80, thicknessMax: 1.99, widthMin: 800, widthMax: 899, value: 65 },
  { thicknessMin: 1.80, thicknessMax: 1.99, widthMin: 900, widthMax: 1099, value: 51 },
  { thicknessMin: 1.80, thicknessMax: 1.99, widthMin: 1100, widthMax: 1499, value: 50 },
  { thicknessMin: 1.80, thicknessMax: 1.99, widthMin: 1500, widthMax: 1549, value: 52 },
  { thicknessMin: 1.80, thicknessMax: 1.99, widthMin: 1600, widthMax: 1849, value: 53 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 600, widthMax: 799, value: 80 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 800, widthMax: 899, value: 64 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 900, widthMax: 1099, value: 50 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 1100, widthMax: 1499, value: 47 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 1500, widthMax: 1549, value: 49 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 1550, widthMax: 1599, value: 56 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 1600, widthMax: 1849, value: 54 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 1850, widthMax: 2049, value: 62 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 600, widthMax: 799, value: 76 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 800, widthMax: 899, value: 60 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 900, widthMax: 1099, value: 40 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 1100, widthMax: 1499, value: 40 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 1500, widthMax: 1549, value: 44 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 1550, widthMax: 1599, value: 48 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 1600, widthMax: 1849, value: 46 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 1850, widthMax: 2049, value: 53 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 2050, widthMax: 9999, value: 63 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 600, widthMax: 799, value: 74 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 800, widthMax: 899, value: 57 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 900, widthMax: 1099, value: 39 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 1100, widthMax: 1499, value: 40 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 1500, widthMax: 1549, value: 37 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 1550, widthMax: 1599, value: 46 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 1600, widthMax: 1849, value: 47 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 1850, widthMax: 2049, value: 51 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 2050, widthMax: 9999, value: 60 },
  { thicknessMin: 4.00, thicknessMax: 6.00, widthMin: 600, widthMax: 799, value: 69 },
  { thicknessMin: 4.00, thicknessMax: 6.00, widthMin: 800, widthMax: 899, value: 53 },
  { thicknessMin: 4.00, thicknessMax: 6.00, widthMin: 900, widthMax: 1099, value: 32 },
  { thicknessMin: 4.00, thicknessMax: 6.00, widthMin: 1100, widthMax: 1499, value: 31 },
  { thicknessMin: 4.00, thicknessMax: 6.00, widthMin: 1500, widthMax: 1549, value: 35 },
  { thicknessMin: 4.00, thicknessMax: 6.00, widthMin: 1550, widthMax: 1599, value: 41 },
  { thicknessMin: 4.00, thicknessMax: 6.00, widthMin: 1600, widthMax: 1849, value: 42 },
  { thicknessMin: 4.00, thicknessMax: 6.00, widthMin: 1850, widthMax: 2049, value: 47 },
  { thicknessMin: 4.00, thicknessMax: 6.00, widthMin: 2050, widthMax: 9999, value: 54 },
  { thicknessMin: 6.01, thicknessMax: 7.99, widthMin: 600, widthMax: 799, value: 64 },
  { thicknessMin: 6.01, thicknessMax: 7.99, widthMin: 800, widthMax: 899, value: 43 },
  { thicknessMin: 6.01, thicknessMax: 7.99, widthMin: 900, widthMax: 1099, value: 29 },
  { thicknessMin: 6.01, thicknessMax: 7.99, widthMin: 1100, widthMax: 1499, value: 29 },
  { thicknessMin: 6.01, thicknessMax: 7.99, widthMin: 1500, widthMax: 1549, value: 27 },
  { thicknessMin: 6.01, thicknessMax: 7.99, widthMin: 1550, widthMax: 1599, value: 38 },
  { thicknessMin: 6.01, thicknessMax: 7.99, widthMin: 1600, widthMax: 1849, value: 36 },
  { thicknessMin: 6.01, thicknessMax: 7.99, widthMin: 1850, widthMax: 2049, value: 44 },
  { thicknessMin: 6.01, thicknessMax: 7.99, widthMin: 2050, widthMax: 9999, value: 48 },
  { thicknessMin: 8.00, thicknessMax: 9.99, widthMin: 600, widthMax: 799, value: 58 },
  { thicknessMin: 8.00, thicknessMax: 9.99, widthMin: 800, widthMax: 899, value: 41 },
  { thicknessMin: 8.00, thicknessMax: 9.99, widthMin: 900, widthMax: 1099, value: 24 },
  { thicknessMin: 8.00, thicknessMax: 9.99, widthMin: 1100, widthMax: 1499, value: 25 },
  { thicknessMin: 8.00, thicknessMax: 9.99, widthMin: 1500, widthMax: 1549, value: 28 },
  { thicknessMin: 8.00, thicknessMax: 9.99, widthMin: 1550, widthMax: 1599, value: 34 },
  { thicknessMin: 8.00, thicknessMax: 9.99, widthMin: 1600, widthMax: 1849, value: 30 },
  { thicknessMin: 8.00, thicknessMax: 9.99, widthMin: 1850, widthMax: 2049, value: 39 },
  { thicknessMin: 8.00, thicknessMax: 9.99, widthMin: 2050, widthMax: 9999, value: 45 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 600, widthMax: 799, value: 60 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 800, widthMax: 899, value: 42 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 900, widthMax: 1099, value: 25 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 1100, widthMax: 1499, value: 24 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 1500, widthMax: 1549, value: 24 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 1550, widthMax: 1599, value: 34 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 1600, widthMax: 1849, value: 33 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 1850, widthMax: 2049, value: 37 },
  { thicknessMin: 10.00, thicknessMax: 11.99, widthMin: 2050, widthMax: 9999, value: 43 },
  { thicknessMin: 12.00, thicknessMax: 12.99, widthMin: 600, widthMax: 799, value: 55 },
  { thicknessMin: 12.00, thicknessMax: 12.99, widthMin: 800, widthMax: 899, value: 38 },
  { thicknessMin: 12.00, thicknessMax: 12.99, widthMin: 900, widthMax: 1099, value: 26 },
  { thicknessMin: 12.00, thicknessMax: 12.99, widthMin: 1100, widthMax: 1499, value: 24 },
  { thicknessMin: 12.00, thicknessMax: 12.99, widthMin: 1500, widthMax: 1549, value: 25 },
  { thicknessMin: 12.00, thicknessMax: 12.99, widthMin: 1550, widthMax: 1599, value: 31 },
  { thicknessMin: 12.00, thicknessMax: 12.99, widthMin: 1600, widthMax: 1849, value: 28 },
  { thicknessMin: 12.00, thicknessMax: 12.99, widthMin: 1850, widthMax: 2049, value: 39 },
  { thicknessMin: 12.00, thicknessMax: 12.99, widthMin: 2050, widthMax: 9999, value: 44 },
  { thicknessMin: 13.00, thicknessMax: 14.99, widthMin: 600, widthMax: 799, value: 58 },
  { thicknessMin: 13.00, thicknessMax: 14.99, widthMin: 800, widthMax: 899, value: 40 },
  { thicknessMin: 13.00, thicknessMax: 14.99, widthMin: 900, widthMax: 1099, value: 25 },
  { thicknessMin: 13.00, thicknessMax: 14.99, widthMin: 1100, widthMax: 1499, value: 26 },
  { thicknessMin: 13.00, thicknessMax: 14.99, widthMin: 1500, widthMax: 1549, value: 22 },
  { thicknessMin: 13.00, thicknessMax: 14.99, widthMin: 1550, widthMax: 1599, value: 33 },
  { thicknessMin: 13.00, thicknessMax: 14.99, widthMin: 1600, widthMax: 1849, value: 31 },
  { thicknessMin: 13.00, thicknessMax: 14.99, widthMin: 1850, widthMax: 2049, value: 36 },
  { thicknessMin: 13.00, thicknessMax: 14.99, widthMin: 2050, widthMax: 9999, value: 45 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 600, widthMax: 799, value: 55 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 800, widthMax: 899, value: 42 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 900, widthMax: 1099, value: 23 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 1100, widthMax: 1499, value: 20 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 1500, widthMax: 1549, value: 21 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 1550, widthMax: 1599, value: 30 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 1600, widthMax: 1849, value: 31 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 1850, widthMax: 2049, value: 33 },
  { thicknessMin: 15.00, thicknessMax: 19.99, widthMin: 2050, widthMax: 9999, value: 42 },
  { thicknessMin: 20.00, thicknessMax: 25.00, widthMin: 600, widthMax: 799, value: 59 },
  { thicknessMin: 20.00, thicknessMax: 25.00, widthMin: 800, widthMax: 899, value: 40 },
  { thicknessMin: 20.00, thicknessMax: 25.00, widthMin: 900, widthMax: 1099, value: 25 },
  { thicknessMin: 20.00, thicknessMax: 25.00, widthMin: 1100, widthMax: 1499, value: 22 },
  { thicknessMin: 20.00, thicknessMax: 25.00, widthMin: 1500, widthMax: 1549, value: 19 },
  { thicknessMin: 20.00, thicknessMax: 25.00, widthMin: 1550, widthMax: 1599, value: 26 },
  { thicknessMin: 20.00, thicknessMax: 25.00, widthMin: 1600, widthMax: 1849, value: 25 },
  { thicknessMin: 20.00, thicknessMax: 25.00, widthMin: 1850, widthMax: 2049, value: 33 },
  { thicknessMin: 20.00, thicknessMax: 25.00, widthMin: 2050, widthMax: 9999, value: 38 },
];

export const MIN_THICKNESS_PICKLED = [
  { widthMin: 600, widthMax: 799, minThickness: 1.50 },
  { widthMin: 800, widthMax: 899, minThickness: 1.00 },
  { widthMin: 900, widthMax: 1099, minThickness: 1.00 },
  { widthMin: 1100, widthMax: 1499, minThickness: 1.00 },
  { widthMin: 1500, widthMax: 1549, minThickness: 1.30 },
  { widthMin: 1550, widthMax: 1599, minThickness: 2.00 },
  { widthMin: 1600, widthMax: 1849, minThickness: 1.50 },
  { widthMin: 1850, widthMax: 2049, minThickness: 2.00 },
  { widthMin: 2050, widthMax: 9999, minThickness: 2.50 },
];

// TEARDROP (Łezka) — matryca dopłat wymiarowych klienta jest liczbowo identyczna z HRS,
// więc aliasujemy zamiast duplikować ~90 wierszy (zero ryzyka błędu przepisania).
export const DIMENSION_MATRIX_TEARDROP = DIMENSION_MATRIX_HRS;
export const MIN_THICKNESS_TEARDROP = MIN_THICKNESS_HRS;

// Dimension Surcharge Matrix ZM (ZnAlMg) - dane przykładowe.
// Szerokości 600-699 i 700-799 nigdy nie mają wartości - ZnAlMg
// praktycznie niedostępny poniżej 800mm (potwierdzone z userem, nie luka w danych).
export const DIMENSION_MATRIX_ZM = [
  { thicknessMin: 0.50, thicknessMax: 0.54, widthMin: 800, widthMax: 899, value: 90 },
  { thicknessMin: 0.50, thicknessMax: 0.54, widthMin: 900, widthMax: 1099, value: 75 },
  { thicknessMin: 0.50, thicknessMax: 0.54, widthMin: 1100, widthMax: 1299, value: 72 },
  { thicknessMin: 0.50, thicknessMax: 0.54, widthMin: 1300, widthMax: 1499, value: 74 },
  { thicknessMin: 0.50, thicknessMax: 0.54, widthMin: 1500, widthMax: 1850, value: 77 },
  { thicknessMin: 0.55, thicknessMax: 0.59, widthMin: 800, widthMax: 899, value: 88 },
  { thicknessMin: 0.55, thicknessMax: 0.59, widthMin: 900, widthMax: 1099, value: 72 },
  { thicknessMin: 0.55, thicknessMax: 0.59, widthMin: 1100, widthMax: 1299, value: 71 },
  { thicknessMin: 0.55, thicknessMax: 0.59, widthMin: 1300, widthMax: 1499, value: 71 },
  { thicknessMin: 0.55, thicknessMax: 0.59, widthMin: 1500, widthMax: 1850, value: 73 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 800, widthMax: 899, value: 85 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 900, widthMax: 1099, value: 64 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 1100, widthMax: 1299, value: 66 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 1300, widthMax: 1499, value: 66 },
  { thicknessMin: 0.60, thicknessMax: 0.69, widthMin: 1500, widthMax: 1850, value: 67 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 800, widthMax: 899, value: 78 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 900, widthMax: 1099, value: 61 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 1100, widthMax: 1299, value: 64 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 1300, widthMax: 1499, value: 60 },
  { thicknessMin: 0.70, thicknessMax: 0.79, widthMin: 1500, widthMax: 1850, value: 63 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 800, widthMax: 899, value: 76 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 900, widthMax: 1099, value: 60 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 1100, widthMax: 1299, value: 59 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 1300, widthMax: 1499, value: 59 },
  { thicknessMin: 0.80, thicknessMax: 0.89, widthMin: 1500, widthMax: 1850, value: 57 },
  { thicknessMin: 0.90, thicknessMax: 0.99, widthMin: 800, widthMax: 899, value: 68 },
  { thicknessMin: 0.90, thicknessMax: 0.99, widthMin: 900, widthMax: 1099, value: 53 },
  { thicknessMin: 0.90, thicknessMax: 0.99, widthMin: 1100, widthMax: 1299, value: 57 },
  { thicknessMin: 0.90, thicknessMax: 0.99, widthMin: 1300, widthMax: 1499, value: 57 },
  { thicknessMin: 0.90, thicknessMax: 0.99, widthMin: 1500, widthMax: 1850, value: 57 },
  { thicknessMin: 1.00, thicknessMax: 1.24, widthMin: 800, widthMax: 899, value: 65 },
  { thicknessMin: 1.00, thicknessMax: 1.24, widthMin: 900, widthMax: 1099, value: 52 },
  { thicknessMin: 1.00, thicknessMax: 1.24, widthMin: 1100, widthMax: 1299, value: 52 },
  { thicknessMin: 1.00, thicknessMax: 1.24, widthMin: 1300, widthMax: 1499, value: 52 },
  { thicknessMin: 1.00, thicknessMax: 1.24, widthMin: 1500, widthMax: 1850, value: 51 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 800, widthMax: 899, value: 61 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 900, widthMax: 1099, value: 47 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 1100, widthMax: 1299, value: 50 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 1300, widthMax: 1499, value: 47 },
  { thicknessMin: 1.25, thicknessMax: 1.49, widthMin: 1500, widthMax: 1850, value: 49 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 800, widthMax: 899, value: 61 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 900, widthMax: 1099, value: 43 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 1100, widthMax: 1299, value: 45 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 1300, widthMax: 1499, value: 44 },
  { thicknessMin: 1.50, thicknessMax: 1.99, widthMin: 1500, widthMax: 1850, value: 42 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 800, widthMax: 899, value: 58 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 900, widthMax: 1099, value: 41 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 1100, widthMax: 1299, value: 42 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 1300, widthMax: 1499, value: 36 },
  { thicknessMin: 2.00, thicknessMax: 2.49, widthMin: 1500, widthMax: 1850, value: 38 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 800, widthMax: 899, value: 50 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 900, widthMax: 1099, value: 35 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 1100, widthMax: 1299, value: 36 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 1300, widthMax: 1499, value: 34 },
  { thicknessMin: 2.50, thicknessMax: 2.99, widthMin: 1500, widthMax: 1850, value: 35 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 800, widthMax: 899, value: 49 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 900, widthMax: 1099, value: 32 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 1100, widthMax: 1299, value: 33 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 1300, widthMax: 1499, value: 35 },
  { thicknessMin: 3.00, thicknessMax: 3.99, widthMin: 1500, widthMax: 1850, value: 32 },
  { thicknessMin: 5.00, thicknessMax: 99.00, widthMin: 800, widthMax: 899, value: 46 },
  { thicknessMin: 5.00, thicknessMax: 99.00, widthMin: 900, widthMax: 1099, value: 28 },
  { thicknessMin: 5.00, thicknessMax: 99.00, widthMin: 1100, widthMax: 1299, value: 31 },
  { thicknessMin: 5.00, thicknessMax: 99.00, widthMin: 1300, widthMax: 1499, value: 28 },
  { thicknessMin: 5.00, thicknessMax: 99.00, widthMin: 1500, widthMax: 1850, value: 31 },
];

export const MIN_THICKNESS_ZM = [
  { widthMin: 800, widthMax: 899, minThickness: 0.50 },
  { widthMin: 900, widthMax: 1099, minThickness: 0.50 },
  { widthMin: 1100, widthMax: 1299, minThickness: 0.50 },
  { widthMin: 1300, widthMax: 1499, minThickness: 0.50 },
  { widthMin: 1500, widthMax: 1850, minThickness: 0.50 },
];

// Coating Matrix for HDG
interface CoatingRow {
  th: { min: number; max: number };
  Z100: number | null;
  Z140: number | null;
  Z200: number | null;
  Z225: number | null;
  Z275: number | null;
  Z350: number | null;
  Z450: number | null;
  Z600: number | null;
  Z725: number | null;
  Z800: number | null;
  [key: string]: { min: number; max: number } | number | null;
}

export const COATING_MATRIX_HDG: CoatingRow[] = [
  { th: { min: 0.19, max: 0.20 }, Z100: 79, Z140: 112, Z200: 158, Z225: 177, Z275: null, Z350: null, Z450: null, Z600: null, Z725: null, Z800: null },
  { th: { min: 0.21, max: 0.22 }, Z100: 72, Z140: 100, Z200: 145, Z225: 163, Z275: null, Z350: null, Z450: null, Z600: null, Z725: null, Z800: null },
  { th: { min: 0.23, max: 0.24 }, Z100: 68, Z140: 96, Z200: 134, Z225: 151, Z275: 184, Z350: null, Z450: null, Z600: null, Z725: null, Z800: null },
  { th: { min: 0.25, max: 0.29 }, Z100: 63, Z140: 87, Z200: 124, Z225: 141, Z275: 172, Z350: null, Z450: null, Z600: null, Z725: null, Z800: null },
  { th: { min: 0.30, max: 0.34 }, Z100: 55, Z140: 76, Z200: 108, Z225: 121, Z275: 147, Z350: 187, Z450: null, Z600: null, Z725: null, Z800: null },
  { th: { min: 0.35, max: 0.39 }, Z100: 48, Z140: 67, Z200: 95, Z225: 105, Z275: 129, Z350: 165, Z450: null, Z600: null, Z725: null, Z800: null },
  { th: { min: 0.40, max: 0.44 }, Z100: 42, Z140: 59, Z200: 85, Z225: 95, Z275: 115, Z350: 147, Z450: null, Z600: null, Z725: null, Z800: null },
  { th: { min: 0.45, max: 0.49 }, Z100: 39, Z140: 54, Z200: 77, Z225: 85, Z275: 105, Z350: 133, Z450: null, Z600: null, Z725: null, Z800: null },
  { th: { min: 0.50, max: 0.54 }, Z100: 36, Z140: 50, Z200: 70, Z225: 77, Z275: 96, Z350: 120, Z450: null, Z600: null, Z725: null, Z800: null },
  { th: { min: 0.55, max: 0.59 }, Z100: 32, Z140: 44, Z200: 64, Z225: 73, Z275: 90, Z350: 112, Z450: null, Z600: null, Z725: null, Z800: null },
  { th: { min: 0.60, max: 0.69 }, Z100: 30, Z140: 43, Z200: 62, Z225: 66, Z275: 83, Z350: 103, Z450: 134, Z600: null, Z725: null, Z800: null },
  { th: { min: 0.70, max: 0.79 }, Z100: 26, Z140: 38, Z200: 54, Z225: 60, Z275: 73, Z350: 92, Z450: 117, Z600: 156, Z725: null, Z800: null },
  { th: { min: 0.80, max: 0.89 }, Z100: 25, Z140: 34, Z200: 47, Z225: 52, Z275: 66, Z350: 82, Z450: 106, Z600: 139, Z725: null, Z800: null },
  { th: { min: 0.90, max: 0.99 }, Z100: 21, Z140: 32, Z200: 44, Z225: 48, Z275: 58, Z350: 76, Z450: 95, Z600: 125, Z725: null, Z800: null },
  { th: { min: 1.00, max: 1.24 }, Z100: 20, Z140: 29, Z200: 41, Z225: 45, Z275: 53, Z350: 68, Z450: 86, Z600: 117, Z725: null, Z800: null },
  { th: { min: 1.25, max: 1.49 }, Z100: 17, Z140: 25, Z200: 33, Z225: 37, Z275: 45, Z350: 56, Z450: 71, Z600: 97, Z725: null, Z800: null },
  { th: { min: 1.50, max: 1.99 }, Z100: 15, Z140: 19, Z200: 29, Z225: 31, Z275: 38, Z350: 47, Z450: 62, Z600: 81, Z725: 99, Z800: 110 },
  { th: { min: 2.00, max: 2.49 }, Z100: 13, Z140: 15, Z200: 21, Z225: 24, Z275: 32, Z350: 39, Z450: 50, Z600: 64, Z725: 79, Z800: 86 },
  { th: { min: 2.50, max: 2.99 }, Z100: 10, Z140: 13, Z200: 19, Z225: 20, Z275: 25, Z350: 31, Z450: 40, Z600: 53, Z725: 66, Z800: 72 },
  { th: { min: 3.00, max: 3.99 }, Z100: 9, Z140: 12, Z200: 16, Z225: 17, Z275: 22, Z350: 26, Z450: 34, Z600: 47, Z725: 57, Z800: 60 },
  { th: { min: 4.00, max: 4.99 }, Z100: 6, Z140: 9, Z200: 13, Z225: 13, Z275: 18, Z350: 21, Z450: 26, Z600: 38, Z725: 42, Z800: 48 },
  { th: { min: 5.00, max: 99.0 }, Z100: 6, Z140: 8, Z200: 11, Z225: 12, Z275: 16, Z350: 20, Z450: 24, Z600: 30, Z725: 37, Z800: 40 },
];

// Coating Matrix for ZM (ZnAlMg) - klasy powłoki ZM70..ZM430, dane przykładowe.
interface CoatingRowZM {
  th: { min: number; max: number };
  ZM70: number | null;
  ZM90: number | null;
  ZM120: number | null;
  ZM175: number | null;
  ZM195: number | null;
  ZM200: number | null;
  ZM250: number | null;
  ZM310: number | null;
  ZM430: number | null;
  [key: string]: { min: number; max: number } | number | null;
}

export const COATING_MATRIX_ZM: CoatingRowZM[] = [
  { th: { min: 0.50, max: 0.54 }, ZM70: 43, ZM90: 55, ZM120: 72, ZM175: 104, ZM195: 118, ZM200: 121, ZM250: 149, ZM310: null, ZM430: null },
  { th: { min: 0.55, max: 0.59 }, ZM70: 41, ZM90: 50, ZM120: 67, ZM175: 97, ZM195: 109, ZM200: 110, ZM250: 137, ZM310: null, ZM430: null },
  { th: { min: 0.60, max: 0.69 }, ZM70: 38, ZM90: 48, ZM120: 64, ZM175: 89, ZM195: 102, ZM200: 103, ZM250: 130, ZM310: 161, ZM430: 220 },
  { th: { min: 0.70, max: 0.79 }, ZM70: 31, ZM90: 41, ZM120: 56, ZM175: 81, ZM195: 90, ZM200: 92, ZM250: 112, ZM310: 140, ZM430: 194 },
  { th: { min: 0.80, max: 0.89 }, ZM70: 31, ZM90: 36, ZM120: 51, ZM175: 70, ZM195: 79, ZM200: 80, ZM250: 101, ZM310: 124, ZM430: 174 },
  { th: { min: 0.90, max: 0.99 }, ZM70: 25, ZM90: 34, ZM120: 46, ZM175: 66, ZM195: 71, ZM200: 74, ZM250: 93, ZM310: 114, ZM430: 157 },
  { th: { min: 1.00, max: 1.24 }, ZM70: 24, ZM90: 30, ZM120: 41, ZM175: 58, ZM195: 66, ZM200: 67, ZM250: 83, ZM310: 105, ZM430: 145 },
  { th: { min: 1.25, max: 1.49 }, ZM70: 21, ZM90: 26, ZM120: 35, ZM175: 50, ZM195: 53, ZM200: 58, ZM250: 70, ZM310: 88, ZM430: 120 },
  { th: { min: 1.50, max: 1.99 }, ZM70: 19, ZM90: 21, ZM120: 30, ZM175: 42, ZM195: 47, ZM200: 49, ZM250: 60, ZM310: 75, ZM430: 102 },
  { th: { min: 2.00, max: 2.49 }, ZM70: 15, ZM90: 18, ZM120: 22, ZM175: 35, ZM195: 38, ZM200: 38, ZM250: 48, ZM310: 58, ZM430: 82 },
  { th: { min: 2.50, max: 2.99 }, ZM70: 11, ZM90: 16, ZM120: 20, ZM175: 28, ZM195: 31, ZM200: 33, ZM250: 38, ZM310: 47, ZM430: 66 },
  { th: { min: 3.00, max: 3.99 }, ZM70: 12, ZM90: 13, ZM120: 17, ZM175: 24, ZM195: 25, ZM200: 28, ZM250: 35, ZM310: 43, ZM430: 58 },
  { th: { min: 5.00, max: 99.0 }, ZM70: 6, ZM90: 9, ZM120: 12, ZM175: 17, ZM195: 17, ZM200: 19, ZM250: 23, ZM310: 29, ZM430: 39 },
];

// Length surcharge matrix for HRS
export const LENGTH_SURCHARGE_HRS = [
  { thMin: 1.50, thMax: 1.99, l1: 63, l2: 50, l3: 27, l4: 36, l5: 42 },
  { thMin: 2.00, thMax: 2.99, l1: 60, l2: 43, l3: 29, l4: 35, l5: 42 },
  { thMin: 3.00, thMax: 9.99, l1: 65, l2: 42, l3: 25, l4: 32, l5: 36 },
  { thMin: 10.00, thMax: 11.99, l1: 60, l2: 39, l3: 28, l4: 31, l5: 41 },
  { thMin: 12.00, thMax: 16.00, l1: 65, l2: 42, l3: 29, l4: 31, l5: 40 },
  { thMin: 16.01, thMax: 20.00, l1: 60, l2: 41, l3: 27, l4: 32, l5: 41 },
];

// Base surcharge for CR/HDG
export const BASE_SURCHARGE_CR_HDG = [
  { thMin: 0.50, thMax: 0.59, w1: 99, w2: 92, w3: 87, w4: 72, w5: 82 },
  { thMin: 0.60, thMax: 0.99, w1: 93, w2: 87, w3: 82, w4: 68, w5: 75 },
  { thMin: 1.00, thMax: 1.49, w1: 85, w2: 80, w3: 70, w4: 59, w5: 68 },
  { thMin: 1.50, thMax: 2.50, w1: 77, w2: 74, w3: 66, w4: 54, w5: 63 },
  { thMin: 2.51, thMax: 3.00, w1: 77, w2: 68, w3: 64, w4: 50, w5: 60 },
];

// Dopłata za trawienie (pickling), unikalna dla PICKLED — zależy WYŁĄCZNIE od grubości,
// nie od szerokości. Dane przykładowe.
export const PICKLING_SURCHARGE = [
  { thicknessMin: 1.20, thicknessMax: 1.24, value: 55 },
  { thicknessMin: 1.25, thicknessMax: 1.49, value: 46 },
  { thicknessMin: 1.50, thicknessMax: 1.99, value: 38 },
  { thicknessMin: 2.00, thicknessMax: 6.34, value: 27 },
  { thicknessMin: 6.35, thicknessMax: 7.99, value: 36 },
  { thicknessMin: 8.00, thicknessMax: 13.00, value: 62 },
];

// Dopłata Łezka (TEARDROP) — zawsze doliczana dla tego typu, zależna od szerokości
// taśmy (nie od grubości). Dane przykładowe:
//   do szer. 1,5 m  (<= 1500 mm)        -> 26
//   od 1,51 do 2,05 m (1501..2050 mm)   -> 39
export const TEARDROP_SURCHARGE_BY_WIDTH = [
  { widthMin: 0, widthMax: 1500, value: 26 },
  { widthMin: 1501, widthMax: 2050, value: 39 },
];

// Widths above the last band are not in the base table; they take this rate (editable
// per type in the price book, see the 'scalar' table in lib/priceBook.ts).
export const TEARDROP_OVER_MAX_WIDTH_SURCHARGE = 39;

// SSC base surcharge used when the dimensions fall outside the base length/width table
// (editable per type in the price book).
export const BASE_SURCHARGE_FALLBACK = 33;

// Yield-strength surcharge for grades flagged with it (editable per type in the price book).
export const YIELD_SURCHARGE_AMOUNT = 9;

// Tolerance options
export const TOL_THICK_OPTIONS = {
  HRS: [
    { label: '3/4 EN', value: 0 },
    { label: '1/2', value: 6 },
    { label: '1/3', value: 13 },
    { label: '1/4', value: 22 },
  ],
  CR: [
    { label: 'Normalna', value: 0 },
    { label: 'Specjalna', value: 4 },
    { label: '1/2 EN', value: 9 },
    { label: '1/3 EN', value: 17 },
  ],
  HDG: [
    { label: 'Normalna', value: 0 },
    { label: 'Specjalna', value: 2 },
    { label: '1/2 EN', value: 9 },
    { label: '1/3 EN', value: 17 },
    { label: '1/4 EN', value: 24 },
  ],
  // PICKLED i TEARDROP: wartości identyczne z HRS — aliasujemy.
  PICKLED: [
    { label: '3/4 EN', value: 0 },
    { label: '1/2', value: 6 },
    { label: '1/3', value: 13 },
    { label: '1/4', value: 22 },
  ],
  TEARDROP: [
    { label: '3/4 EN', value: 0 },
    { label: '1/2', value: 6 },
    { label: '1/3', value: 13 },
    { label: '1/4', value: 22 },
  ],
  // ZM: świadomie tylko 3 poziomy (potwierdzone z userem — nie brakujący fragment zrzutu).
  ZM: [
    { label: 'Normalna', value: 0 },
    { label: 'Specjalna', value: 4 },
    { label: '1/2 EN', value: 9 },
  ],
};

// Yield strength grades that require surcharge
export const YIELD_GRADES = [
  'S550MC', 'S550MC-CAT_A', 'S650MC', 'S700MC', 'S700MC-CAT_A',
  'HSLA Ultra 650MC', 'HSLA Ultra 700MC_B',
  'HSLA Ultra 700MCT', 'HSLA Ultra 700MCT_A', 'HSLA 550MC'
];

export type SteelType = 'HRS' | 'CR' | 'HDG' | 'PICKLED' | 'TEARDROP' | 'ZM';

// Delivery terms of one item (Incoterms). CPT = we deliver, transport is priced in. FCA and
// FCA Kraków = the client collects it, so no transport (0 €/t, and their tons stay off the trucks
// the tariff is split over); they differ only in the printed place. Per item, because one offer
// can mix them. DAP is no longer offered: it stays valid only so items saved with it still load,
// and it behaves like CPT.
export const INCOTERMS = ['FCA', 'FCA_KRAKOW', 'CPT', 'DAP'] as const;
export type Incoterm = (typeof INCOTERMS)[number];
// Plain FCA is no longer offered for new items, FCA Kraków is. Saved FCA items still load and
// keep their tick box until the salesperson swaps the term (deliveryTermChoices).
export const SELECTABLE_INCOTERMS = ['CPT', 'FCA_KRAKOW'] as const satisfies readonly Incoterm[];
/** Tick boxes for the delivery row: the selectable terms, plus FCA while the item still has it. */
export const deliveryTermChoices = (current: Incoterm | null): readonly Incoterm[] =>
  current === 'FCA' ? ['CPT', 'FCA', 'FCA_KRAKOW'] : SELECTABLE_INCOTERMS;
export const DEFAULT_DELIVERY_INCOTERM: Incoterm = 'CPT';
export const INCOTERM_LABELS: Readonly<Record<Incoterm, string>> = {
  FCA: 'FCA',
  FCA_KRAKOW: 'FCA Kraków',
  CPT: 'CPT',
  DAP: 'DAP',
};
export const isIncoterm = (value: unknown): value is Incoterm =>
  typeof value === 'string' && (INCOTERMS as readonly string[]).includes(value);
/** True for terms whose price carries no transport (FCA, FCA Kraków). */
export const isTransportFreeIncoterm = (term: Incoterm | null | undefined): boolean =>
  term === 'FCA' || term === 'FCA_KRAKOW';
/** True for terms where we deliver: transport is priced in and the delivery address is named. */
export const isDeliveredIncoterm = (term: Incoterm | null | undefined): boolean =>
  term === 'CPT' || term === 'DAP';
/** The term that applies to an item: self pickup on a saved offer means FCA, keeping a named FCA place. */
export const effectiveIncoterm = (term: Incoterm | null | undefined, isSelfPickup: boolean): Incoterm | null | undefined =>
  isSelfPickup && term !== 'FCA_KRAKOW' ? 'FCA' : term;
/** The term to tick when a saved item opens in the form: retired DAP becomes CPT, unknown = none. */
export const editableIncoterm = (value: unknown): Incoterm | null => {
  if (value === 'DAP') return 'CPT';
  return isIncoterm(value) ? value : null;
};
export type Grade = { name: string; value: number };

// Pełny zestaw wejść (przełączników dopłat) dla pojedynczej pozycji zestawienia.
// Bez tego edycja pozycji nie potrafi odtworzyć jej ceny — patrz Calculator.editItem().
// Wspólny z lib/itemNotes.ts, które z tych samych danych odtwarza opis pozycji do PDF.
export interface ItemInputs {
  selectedGrade: Grade | null;
  tolThick: number;
  tolThickIdx: number;
  cert: number;
  selectedCoating: string;
  crZabezp: number;
  crOpak: number;
  crOpakIdx: number;
  crPowierz: number;
  crWykon: number;
  crWykonIdx: number;
  crZgrzew: number;
  hdgZabezp: number;
  hdgZabezpIdx: number;
  hdgOpak: number;
  hdgOpakIdx: number;
  hdgPowierz: number;
  hdgWykon: number;
  hdgZgrzew: number;
  zmZabezp: number;
  zmZabezpIdx: number;
  zmOpak: number;
  zmOpakIdx: number;
  zmPowierz: number;
  zmZgrzew: number;
  sscLenTol: number;
  sscFlatness: number;
  sscSurface: number;
  sscMaxWeight: number;
  sscMarking: number;
  sscEdging: number;
  sscPacking: number;
  sscPackingIdx: number;
  sscLabels: number;
  marginPct: number;
  extra: number;
  // Komentarz do dopłaty dodatkowej (opcjonalny) i to, czy ma trafić do PDF — oba
  // pola opcjonalne, żeby stare zapisane oferty (sprzed tej funkcji) zostały bez zmian.
  extraComment?: string;
  extraCommentInPdf?: boolean;
  transport: number;
  // Small quantity surcharge in EUR/t, frozen when the item is added. Optional: items saved
  // before it lack the field and were priced without one.
  smallQtySurcharge?: number;
  // Delivery terms; optional so items saved before it stay unchanged (no line in the PDF).
  incoterm?: Incoterm;
  // Sheet items only, and never printed on the PDF: which quantity field was typed last and the
  // sheet count, so a reopened item keeps recalculating from the same field. Optional: older
  // items and coils lack them and stay tons-driven.
  quantitySource?: 'tons' | 'sheets';
  sheetCount?: number;
  // Selected option index per surcharge group. Option prices live in the editable price book
  // (lib/priceBook.ts), so matching a stored value back to its option breaks once a price
  // changes; the index does not. Optional: items saved before the price book lack them and
  // are resolved by value against the code defaults (see resolveOptionIdx).
  certIdx?: number;
  crZabezpIdx?: number;
  crPowierzIdx?: number;
  crZgrzewIdx?: number;
  hdgPowierzIdx?: number;
  hdgWykonIdx?: number;
  hdgZgrzewIdx?: number;
  zmPowierzIdx?: number;
  zmZgrzewIdx?: number;
  sscLenTolIdx?: number;
  sscFlatnessIdx?: number;
  sscSurfaceIdx?: number;
  sscMaxWeightIdx?: number;
  sscMarkingIdx?: number;
  sscEdgingIdx?: number;
  sscLabelsIdx?: number;
}

// Opcje dopłat, których etykiety NIE zależą od języka UI (kody/skróty branżowe).
export const CERT_OPTIONS = [
  { label: '2.2', value: 0 },
  { label: '3.1', value: 4 },
  { label: '3.2', value: 12 },
];

export const CR_PROTECTION_OPTIONS = [
  { label: 'O', value: 0 },
  { label: 'U', value: 4 },
  { label: 'A', value: 7 },
];

// Zawiera zduplikowane value (O=2, EO=2) — dopasowanie po indeksie (hdgZabezpIdx), nie po value.
export const HDG_PROTECTION_OPTIONS = [
  { label: 'O', value: 3 },
  { label: 'EO', value: 3 },
  { label: 'S', value: 16 },
  { label: 'CE', value: 0 },
];

// ZM: zduplikowane value (O=2, EO=2) jak w HDG, ale bez poziomu "S" — dopasowanie po
// indeksie (zmZabezpIdx). Kody bez opisu, tak samo jak CR/HDG — decyzja usera 2026-08-12.
export const ZM_PROTECTION_OPTIONS = [
  { label: 'O', value: 3 },
  { label: 'EO', value: 3 },
  { label: 'CE', value: 0 },
];

export const SSC_MAX_WEIGHT_OPTIONS = [
  { label: '<1T', value: 17 },
  { label: '1–1,5T', value: 9 },
  { label: '1,5–2,25T', value: 6 },
  { label: '2,2–2,5T', value: 4 },
  { label: '2,5–3,5T', value: 0 },
  { label: '>3,5T', value: -2 },
];

// Etykiety opakowania SSC (kody S01..SB3) — bez opisu (title), który jest tylko podpowiedzią w UI.
export const SSC_PACKING_OPTIONS = [
  { label: 'S01', value: 0 },
  { label: 'S03', value: 8 },
  { label: 'S12', value: 6 },
  { label: 'S13', value: 12 },
  { label: 'SB2', value: 19 },
  { label: 'SB3', value: 26 },
];

// Default prices of the localized option groups below, by option index. Labels depend on the
// UI language, prices do not - and prices are overridable per steel type in the price book
// (lib/priceBook.ts), which is seeded from these values.
export const HUTA_SSC_DEFAULT_VALUES = {
  lengthTolerance: [0, 7],
  flatness: [0, 11, 9],
  surface: [0, 8],
  marking: [0, 4, 2],
  edging: [0, 15],
  labels: [0, 0.8],
  crPackaging: [0, 6, 4],
  crSurface: [0, 34],
  crFinish: [0, 8, 21, 12],
  crWeld: [-2, 6, 0],
  hdgPackaging: [0, 6, 4, 0],
  hdgSurface: [0, 29, 17],
  hdgFinish: [0, 12],
  hdgWeld: [-2, 6, 0],
  zmPackaging: [0, 6, 4, 0],
  zmSurface: [0, 16],
  zmWeld: [-2, 6, 0],
} as const;

export type HutaSscOptionKey = keyof typeof HUTA_SSC_DEFAULT_VALUES;

function withDefaultValues(key: HutaSscOptionKey, labels: string[]): { label: string; value: number }[] {
  const values = HUTA_SSC_DEFAULT_VALUES[key];
  return labels.map((label, idx) => ({ label, value: values[idx] }));
}

// Opcje dopłat lokalizowane wg języka UI — współdzielone przez Calculator.tsx (renderowanie
// przełączników) i lib/itemNotes.ts (odtworzenie wybranych opcji do PDF), żeby etykiety
// nigdy nie rozjechały się między widokiem a eksportem. Values are the code defaults; the
// calculator swaps them for the live price book by index.
export function getHutaSscToggleOptions(t: Translations, language: string) {
  return {
    lengthTolerance: withDefaultValues('lengthTolerance', [t.toggles.normal, t.toggles.lessThan5mm]),
    flatness: withDefaultValues('flatness', [t.toggles.enStandard, t.toggles.laser13, t.toggles.customerSpec]),
    surface: withDefaultValues('surface', [t.toggles.normal, t.toggles.improved]),
    marking: withDefaultValues('marking', [t.toggles.none, t.toggles.engraved, t.toggles.marker]),
    edging: withDefaultValues('edging', [t.common.no, t.common.yes]),
    labels: withDefaultValues('labels', [t.toggles.none, language === 'pl' ? 'Koperta plast.' : 'Plastic env.']),
    crPackaging: withDefaultValues('crPackaging', [t.toggles.noPaper, t.toggles.paperPlastic, t.toggles.seaTransport]),
    crSurface: withDefaultValues('crSurface', [t.toggles.surfaceA, t.toggles.surfaceB]),
    crFinish: withDefaultValues('crFinish', [t.toggles.normalFinish, t.toggles.rough, t.toggles.glossy, t.toggles.semiGlossy]),
    crWeld: withDefaultValues('crWeld', [t.toggles.allowed, t.toggles.notAllowed, t.toggles.other]),
    hdgPackaging: withDefaultValues('hdgPackaging', [t.toggles.noPaper, t.toggles.paperPlastic, t.toggles.seaTransport, t.toggles.paperPlasticCE]),
    hdgSurface: withDefaultValues('hdgSurface', [t.toggles.surfaceMA, t.toggles.surfaceMB, t.toggles.surfaceMC]),
    hdgFinish: withDefaultValues('hdgFinish', [t.toggles.standard, t.toggles.bright]),
    hdgWeld: withDefaultValues('hdgWeld', [t.toggles.allowed, t.toggles.notAllowed, t.toggles.other]),
    // ZM: te same opcje/etykiety co hdgPackaging i crWeld/hdgWeld — bez nowych kluczy
    // tłumaczeń. Brak osobnego "wykonania/finish" dla ZM (tabela dopłat ma 4 grupy,
    // nie 5) — decyzja usera 2026-08-12.
    zmPackaging: withDefaultValues('zmPackaging', [t.toggles.noPaper, t.toggles.paperPlastic, t.toggles.seaTransport, t.toggles.paperPlasticCE]),
    zmSurface: withDefaultValues('zmSurface', [t.toggles.surfaceA, t.toggles.surfaceB]),
    zmWeld: withDefaultValues('zmWeld', [t.toggles.allowed, t.toggles.notAllowed, t.toggles.other]),
  };
}
