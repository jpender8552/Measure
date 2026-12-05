// Product catalog. Sizes are nominal manufacturer dimensions used for quantity math.
// Availability varies by region/finish — verify against the current manufacturer price
// sheet before placing an order. Add or edit rows here to extend the catalog.

export interface LapProduct { id: string; brand: string; name: string; exposureIn: number; lengthFt: number }
export interface PanelProduct { id: string; brand: string; name: string; widthFt: number; heightFt: number }
export interface ShakeProduct { id: string; brand: string; name: string; widthIn: number; exposureIn: number }
export interface TrimProduct { id: string; brand: string; name: string; widthIn: number; lengthFt: number }
export interface SoffitProduct { id: string; brand: string; name: string; widthIn: number; lengthFt: number }
export interface WrapProduct { id: string; brand: string; name: string; sqFt: number }

const HARDIE = 'James Hardie';
const LP = 'LP SmartSide';
const WT = 'Woodtone';

const inch = (n: number) => `${n}"`;

export const LAP: LapProduct[] = [
  // HardiePlank: 12' boards, 1-1/4" lap.
  ...[[5.25, 4], [6.25, 5], [7.25, 6], [8.25, 7], [9.25, 8], [12, 10.75]].map(([w, e]) => ({
    id: `hardie-plank-${w}`, brand: HARDIE, name: `HardiePlank ${inch(w)} × 12' (${inch(e)} exposure)`, exposureIn: e, lengthFt: 12,
  })),
  // LP SmartSide 38 Series lap: 16' boards, 1" minimum lap.
  ...[[6, 4.84], [8, 6.84], [12, 10.84]].map(([w, e]) => ({
    id: `lp-lap-${w}`, brand: LP, name: `LP SmartSide 38 Series Lap ${inch(w)} × 16' (${inch(e)} exposure)`, exposureIn: e, lengthFt: 16,
  })),
  // Woodtone RusticSeries: wood-look prefinish on fiber cement (12') or LP (16') substrate.
  { id: 'wt-rustic-fc-6', brand: WT, name: `Woodtone RusticSeries Lap 6-1/4" × 12' fiber cement (5" exposure)`, exposureIn: 5, lengthFt: 12 },
  { id: 'wt-rustic-fc-8', brand: WT, name: `Woodtone RusticSeries Lap 8-1/4" × 12' fiber cement (7" exposure)`, exposureIn: 7, lengthFt: 12 },
  { id: 'wt-rustic-lp-6', brand: WT, name: `Woodtone RusticSeries Lap 6" × 16' LP substrate (4.84" exposure)`, exposureIn: 4.84, lengthFt: 16 },
  { id: 'wt-rustic-lp-8', brand: WT, name: `Woodtone RusticSeries Lap 8" × 16' LP substrate (6.84" exposure)`, exposureIn: 6.84, lengthFt: 16 },
];

export const PANEL: PanelProduct[] = [
  ...[8, 9, 10].map((h) => ({ id: `hardie-panel-${h}`, brand: HARDIE, name: `HardiePanel 4' × ${h}'`, widthFt: 4, heightFt: h })),
  ...[8, 9, 10].map((h) => ({ id: `lp-panel-${h}`, brand: LP, name: `LP SmartSide 38 Series Panel 4' × ${h}'`, widthFt: 4, heightFt: h })),
  ...[8, 10].map((h) => ({ id: `wt-panel-${h}`, brand: WT, name: `Woodtone RusticSeries Panel 4' × ${h}'`, widthFt: 4, heightFt: h })),
];

export const SHAKE: ShakeProduct[] = [
  { id: 'hardie-shingle-straight', brand: HARDIE, name: `HardieShingle Straight Edge Panel 48" (7" exposure)`, widthIn: 48, exposureIn: 7 },
  { id: 'hardie-shingle-staggered', brand: HARDIE, name: `HardieShingle Staggered Edge Panel 48" (6" exposure)`, widthIn: 48, exposureIn: 6 },
  { id: 'lp-shake', brand: LP, name: `LP SmartSide Cedar Shake 48" (10" exposure)`, widthIn: 48, exposureIn: 10 },
  { id: 'wt-shake', brand: WT, name: `Woodtone RusticSeries Shake Panel 48" (7" exposure)`, widthIn: 48, exposureIn: 7 },
];

export const TRIM: TrimProduct[] = [
  ...[3.5, 5.5, 7.25, 9.25, 11.25].map((w) => ({ id: `hardie-trim-44-${w}`, brand: HARDIE, name: `HardieTrim 4/4 × ${inch(w)} × 12'`, widthIn: w, lengthFt: 12 })),
  ...[3.5, 4.5, 5.5, 7.25, 9.25, 11.25].map((w) => ({ id: `hardie-trim-54-${w}`, brand: HARDIE, name: `HardieTrim 5/4 × ${inch(w)} × 12'`, widthIn: w, lengthFt: 12 })),
  ...[2.5, 3.5, 5.5, 7.21, 9.21, 11.21].map((w) => ({ id: `lp-trim-440-${w}`, brand: LP, name: `LP SmartSide 440 Series Trim (4/4) × ${inch(w)} × 16'`, widthIn: w, lengthFt: 16 })),
  ...[3.5, 5.5, 7.21, 9.21, 11.21].map((w) => ({ id: `lp-trim-540-${w}`, brand: LP, name: `LP SmartSide 540 Series Trim (5/4) × ${inch(w)} × 16'`, widthIn: w, lengthFt: 16 })),
  ...[3.5, 5.5, 7.25].map((w) => ({ id: `wt-trim-${w}`, brand: WT, name: `Woodtone RealTrim × ${inch(w)} × 16'`, widthIn: w, lengthFt: 16 })),
];

export const SOFFIT: SoffitProduct[] = [
  ...['Vented', 'Non-vented'].flatMap((v) => [
    { id: `hardie-soffit-12-${v}`, brand: HARDIE, name: `HardieSoffit ${v} 12" × 12'`, widthIn: 12, lengthFt: 12 },
    { id: `hardie-soffit-16-${v}`, brand: HARDIE, name: `HardieSoffit ${v} 16" × 12'`, widthIn: 16, lengthFt: 12 },
    { id: `hardie-soffit-24-${v}`, brand: HARDIE, name: `HardieSoffit ${v} 24" × 8'`, widthIn: 24, lengthFt: 8 },
    { id: `lp-soffit-12-${v}`, brand: LP, name: `LP SmartSide 38 Series Soffit ${v} 12" × 16'`, widthIn: 12, lengthFt: 16 },
    { id: `lp-soffit-16-${v}`, brand: LP, name: `LP SmartSide 38 Series Soffit ${v} 16" × 16'`, widthIn: 16, lengthFt: 16 },
    { id: `lp-soffit-24-${v}`, brand: LP, name: `LP SmartSide 38 Series Soffit ${v} 24" × 16'`, widthIn: 24, lengthFt: 16 },
  ]),
  { id: 'wt-realsoffit', brand: WT, name: `Woodtone RealSoffit T&G 6" × 16' (5-1/4" coverage)`, widthIn: 5.25, lengthFt: 16 },
];

export const WRAP: WrapProduct[] = [
  { id: 'hardiewrap-9x100', brand: HARDIE, name: `HardieWrap Weather Barrier 9' × 100'`, sqFt: 900 },
  { id: 'tyvek-9x100', brand: 'DuPont', name: `Tyvek HomeWrap 9' × 100'`, sqFt: 900 },
  { id: 'tyvek-9x150', brand: 'DuPont', name: `Tyvek HomeWrap 9' × 150'`, sqFt: 1350 },
  { id: 'tyvek-10x150', brand: 'DuPont', name: `Tyvek HomeWrap 10' × 150'`, sqFt: 1500 },
  { id: 'typar-9x100', brand: 'Typar', name: `Typar BuildingWrap 9' × 100'`, sqFt: 900 },
];

/** Coverage constants for accessories, roofing, masonry and decks. */
export const COVER = {
  battenSpacingIn: 16,
  battenLengthFt: 12,
  seamTapeRollFt: 165,
  flashingTapeRollFt: 75,
  capFastenerBoxSqFt: 1500,
  sidingNailsPerBox: 3600,
  caulkFtPerTube: 25,
  dripCapFt: 10,
  starterStripFt: 12,
  // Roofing
  bundlesPerSquare: 3,
  starterBundleFt: 120,
  ridgeCapBundleFt: 31,
  underlaymentRollSq: 10,
  iceWaterRollFt: 66,
  dripEdgeFt: 10,
  ridgeVentFt: 4,
  roofNailBoxSq: 15,
  // Gutters
  hangerSpacingFt: 2,
  downspoutSectionFt: 10,
  // Masonry
  lathSheetSqFt: 18,
  stuccoBaseBagSqFtPerCoat: 22,
  stuccoFinishPailSqFt: 120,
  paperRollSqFt: 500,
  weepScreedFt: 10,
  stoneMortarBagSqFt: 12.5,
  // Decking
  deckBoardCoverIn: 5.6875, // 5-1/2" board + 3/16" gap
  postSpacingFt: 8,
  clipBoxCount: 900, // hidden fastener box (≈ 500 sq ft)
};

export const byId = <T extends { id: string }>(list: T[], id: string): T => list.find((x) => x.id === id) ?? list[0];
