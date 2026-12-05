import type { Calibration, Pt } from './geometry';

export type Cladding = 'lap' | 'panel' | 'bnb' | 'shake' | 'stucco' | 'stone' | 'none';
export const CLADDINGS: { id: Cladding; name: string; color: string }[] = [
  { id: 'lap', name: 'Lap siding', color: '#2563eb' },
  { id: 'panel', name: 'Panel (vertical)', color: '#7c3aed' },
  { id: 'bnb', name: 'Board & batten', color: '#9333ea' },
  { id: 'shake', name: 'Shake / shingle', color: '#d97706' },
  { id: 'stucco', name: 'Stucco', color: '#0d9488' },
  { id: 'stone', name: 'Stone veneer', color: '#64748b' },
  { id: 'none', name: 'Other / existing (brick etc.)', color: '#9ca3af' },
];

export type OpeningKind = 'window' | 'door' | 'patio' | 'garage';
export const OPENINGS: { id: OpeningKind; name: string }[] = [
  { id: 'window', name: 'Window' },
  { id: 'door', name: 'Entry door' },
  { id: 'patio', name: 'Patio door' },
  { id: 'garage', name: 'Garage door' },
];

export type LineKind = 'eave' | 'rake' | 'outsideCorner' | 'insideCorner' | 'band' | 'ridge' | 'hip' | 'valley';
export const LINES: { id: LineKind; name: string; color: string }[] = [
  { id: 'eave', name: 'Eave', color: '#dc2626' },
  { id: 'rake', name: 'Rake', color: '#ea580c' },
  { id: 'outsideCorner', name: 'Outside corner', color: '#16a34a' },
  { id: 'insideCorner', name: 'Inside corner', color: '#0891b2' },
  { id: 'band', name: 'Band / frieze trim', color: '#db2777' },
];

/** Line kinds used on the top-down (aerial) view. */
export const ROOF_LINES: { id: LineKind; name: string; color: string }[] = [
  { id: 'eave', name: 'Eave', color: '#dc2626' },
  { id: 'rake', name: 'Rake', color: '#ea580c' },
  { id: 'ridge', name: 'Ridge', color: '#facc15' },
  { id: 'hip', name: 'Hip', color: '#22c55e' },
  { id: 'valley', name: 'Valley', color: '#38bdf8' },
];
export const lineInfo = (k: LineKind) => LINES.find((x) => x.id === k) ?? ROOF_LINES.find((x) => x.id === k)!;

interface BaseItem {
  id: string;
  label?: string;
  /** Image-pixel points when traced on a photo. */
  pts?: Pt[];
  /** True once someone typed numbers by hand; photo re-measurement then leaves it alone. */
  manual?: boolean;
  /** Placed by auto-detect and not yet checked by a person. */
  auto?: boolean;
}
export interface WallItem extends BaseItem {
  type: 'wall';
  /** 'roof' is a roof outline traced on the top-down view. */
  shape: 'wall' | 'gable' | 'roof';
  widthFt: number;
  heightFt: number;
  areaSqFt: number;
  cladding: Cladding;
}
export interface OpeningItem extends BaseItem {
  type: 'opening';
  kind: OpeningKind;
  widthIn: number;
  heightIn: number;
  qty: number;
}
export interface LineItem extends BaseItem {
  type: 'line';
  kind: LineKind;
  lengthFt: number;
  /** Eaves only: does this run get gutter? */
  gutter?: boolean;
  /** Rise per 12 measured off the photo (rakes). */
  pitch?: number;
}
export type Item = WallItem | OpeningItem | LineItem;

export interface Elevation {
  id: string;
  name: string;
  include: boolean;
  photoId?: string;
  calibration?: Calibration;
  items: Item[];
  /** Scale reference proposed by auto-detect, waiting for someone to confirm its real size. */
  refGuess?: { kind: string; pts: Pt[] };
  /** True for the top-down (aerial) view, whose scale comes from the map. */
  plan?: boolean;
}

/** Top-down aerial image of the property. Traced like an elevation, but already to scale. */
export interface Aerial extends Elevation {
  lat: number;
  lon: number;
  zoom: number;
  ftPerPx: number;
  /** Roof pitch (rise per 12) used to turn flat areas into roof areas. Unset = taken from the rakes measured on the photos. */
  pitch?: number;
}

export interface RoofSection {
  id: string;
  name: string;
  style: 'gable' | 'hip' | 'shed';
  /** Wall-to-wall length along the eave/ridge. */
  lengthFt: number;
  /** Wall-to-wall span the rafters cross. */
  widthFt: number;
  /** Rise per 12. */
  pitch: number;
  overhangIn: number;
  valleyFt: number;
}

export interface Deck {
  id: string;
  name: string;
  /** Along the house. */
  widthFt: number;
  /** Out from the house. */
  depthFt: number;
  heightFt: number;
  attached: boolean;
  joistSpacingIn: number;
  boardLengthFt: number;
  railingFt: number;
  stairSteps: number;
  stairWidthFt: number;
}

export interface ExtraPhoto {
  id: string;
  label: string;
  photoId: string;
}

export interface CustomLine {
  id: string;
  name: string;
  qty: number;
  unit: string;
}

export interface Settings {
  lapId: string;
  panelId: string;
  shakeId: string;
  openingTrimId: string;
  cornerTrimId: string;
  fasciaId: string;
  soffitId: string;
  wrapId: string;
  waste: { siding: number; trim: number; soffit: number; wrap: number; roofing: number; gutter: number; decking: number; masonry: number };
  deductOpenings: boolean;
  trimOpenings: boolean;
  eaveSoffitIn: number;
  rakeSoffitIn: number;
  /** Where fascia / soffit / gutter lengths come from. */
  edgeSource: 'elevations' | 'roof';
  gutterSize: '5' | '6';
  downspouts: number;
  downspoutFt: number;
  gutterMiters: number;
}

export interface Project {
  id: string;
  name: string;
  address: string;
  customer: string;
  createdAt: number;
  elevations: Elevation[];
  extraPhotos: ExtraPhoto[];
  roof: RoofSection[];
  aerial?: Aerial;
  decks: Deck[];
  settings: Settings;
  custom: CustomLine[];
  /** Per-job unit price overrides keyed by takeoff line key. */
  prices: Record<string, number>;
  supplier: string;
  design: Design;
  supplierEmail: string;
  orderNotes: string;
}

export interface Swatch { name: string; hex: string }
/** Colors for the design rendering pages of the report. */
export interface Design { body: Swatch; accent: Swatch; trim: Swatch; notes: string }

/** Company branding, shared by every job on this device. */
export interface Brand {
  company: string;
  tagline: string;
  phone: string;
  email: string;
  website: string;
  license: string;
  preparedBy: string;
  /** Primary (dark) brand color and the accent used on it. */
  color: string;
  accent: string;
  /** Logo for light backgrounds and for dark ones: a data: URL or a bundled image path. */
  logo: string;
  logoReversed: string;
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
