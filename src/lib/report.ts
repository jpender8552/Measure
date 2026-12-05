// Shapes the job into the tables and drawings of the measurement report.
import { applyH, calibrationMatrix, type Pt } from './geometry';
import { hostWall, openingArea, roofSection } from './measure';
import type { Cladding, Elevation, LineItem, OpeningItem, Project, RoofSection, WallItem } from './types';

const PREFIX: Record<Cladding, string> = { lap: 'SI', panel: 'PN', bnb: 'BB', shake: 'SH', stucco: 'ST', stone: 'SV', none: 'OT' };
const OPEN_PREFIX = { window: 'W', door: 'D', patio: 'SGD', garage: 'GD' } as const;

export interface FacadeRow { label: string; wall: WallItem; elevation: string; gross: number; net: number; openings: OpeningItem[]; siding: boolean }
export interface OpeningRow { label: string; item: OpeningItem; elevation: string; facade: string; siding: boolean; areaEach: number; unitedIn: number }
export interface Totals { facades: number; openingsArea: number; qty: number; topsFt: number; sillsFt: number; sidesFt: number; starterFt: number }
export interface Lines { qty: number; ft: number }

export interface ReportModel {
  labels: Record<string, string>;
  facades: FacadeRow[];
  openings: OpeningRow[];
  siding: Totals;
  other: Totals;
  lines: Record<LineItem['kind'], Lines>;
  perElevation: { name: string; rows: FacadeRow[]; net: number }[];
  /** Siding area at each waste %, with small openings optionally not deducted. */
  waste: { pcts: number[]; rows: { name: string; base: number }[] };
}

export function buildReport(p: Project): ReportModel {
  const labels: Record<string, string> = {};
  const count: Record<string, number> = {};
  const next = (prefix: string, start = 1) => `${prefix}-${(count[prefix] = (count[prefix] ?? start - 1) + 1)}`;
  const zero = (): Totals => ({ facades: 0, openingsArea: 0, qty: 0, topsFt: 0, sillsFt: 0, sidesFt: 0, starterFt: 0 });
  const m: ReportModel = {
    labels, facades: [], openings: [], siding: zero(), other: zero(), perElevation: [],
    lines: { eave: { qty: 0, ft: 0 }, rake: { qty: 0, ft: 0 }, outsideCorner: { qty: 0, ft: 0 }, insideCorner: { qty: 0, ft: 0 }, band: { qty: 0, ft: 0 }, ridge: { qty: 0, ft: 0 }, hip: { qty: 0, ft: 0 }, valley: { qty: 0, ft: 0 } },
    waste: { pcts: [], rows: [] },
  };
  let under20 = 0, under33 = 0;

  for (const e of p.elevations) {
    if (!e.include) continue;
    const walls = e.items.filter((i): i is WallItem => i.type === 'wall');
    const rows = walls.map((wall): FacadeRow => ({ label: (labels[wall.id] = next(PREFIX[wall.cladding])), wall, elevation: e.name, gross: wall.areaSqFt, net: wall.areaSqFt, openings: [], siding: wall.cladding !== 'none' }));
    for (const i of e.items) {
      if (i.type === 'line') {
        m.lines[i.kind].qty++;
        m.lines[i.kind].ft += i.lengthFt;
      } else if (i.type === 'opening') {
        const host = rows.find((r) => r.wall === hostWall(i, walls));
        const siding = host ? host.siding : true;
        const each = (i.widthIn * i.heightIn) / 144;
        if (host) {
          host.openings.push(i);
          host.net = Math.max(0, host.net - openingArea(i));
        }
        const t = siding ? m.siding : m.other;
        t.qty += i.qty;
        t.openingsArea += openingArea(i);
        t.topsFt += (i.widthIn / 12) * i.qty;
        if (i.kind === 'window') t.sillsFt += (i.widthIn / 12) * i.qty;
        t.sidesFt += ((2 * i.heightIn) / 12) * i.qty;
        if (siding && each < 20) under20 += openingArea(i);
        if (siding && each < 33) under33 += openingArea(i);
        m.openings.push({ label: (labels[i.id] = next(OPEN_PREFIX[i.kind], i.kind === 'window' ? 101 : 1)), item: i, elevation: e.name, facade: host?.label ?? '—', siding, areaEach: each, unitedIn: i.widthIn + i.heightIn });
      }
    }
    for (const r of rows) {
      const t = r.siding ? m.siding : m.other;
      t.facades += r.net;
      if (r.wall.shape === 'wall') t.starterFt += r.wall.widthFt;
    }
    m.facades.push(...rows);
    m.perElevation.push({ name: e.name, rows, net: rows.filter((r) => r.siding).reduce((s, r) => s + r.net, 0) });
  }
  m.waste = {
    pcts: [...new Set([0, 10, p.settings.waste.siding, 18])].sort((a, b) => a - b),
    rows: [
      { name: 'Siding only (all openings deducted)', base: m.siding.facades },
      { name: '+ Openings under 20 sq ft', base: m.siding.facades + under20 },
      { name: '+ Openings under 33 sq ft', base: m.siding.facades + under33 },
    ],
  };
  return m;
}

// ── Scaled elevation drawing ────────────────────────────────────────────
export interface DrawnWall { id: string; pts: Pt[]; wall: WallItem }
export interface DrawnOpening { id: string; x: number; y: number; w: number; h: number; item: OpeningItem }
export interface DrawnLine { id: string; a: Pt; b: Pt; item: LineItem }
export interface Drawing { walls: DrawnWall[]; openings: DrawnOpening[]; lines: DrawnLine[]; box: { x: number; y: number; w: number; h: number }; schematic?: boolean }

/** Flatten everything traced on a photo into true-scale wall-plane inches (x right, y down). */
export function elevationDrawing(e: Elevation): Drawing | null {
  const H = calibrationMatrix(e.calibration);
  if (!H || !e.items.some((i) => i.type === 'wall' && i.pts)) return schematicDrawing(e);
  const d: Drawing = { walls: [], openings: [], lines: [], box: { x: 0, y: 0, w: 0, h: 0 } };
  const all: Pt[] = [];
  for (const i of e.items) {
    if (!i.pts) continue;
    const pts = i.pts.map((q) => applyH(H, q));
    all.push(...pts);
    if (i.type === 'wall') d.walls.push({ id: i.id, pts, wall: i });
    else if (i.type === 'opening') d.openings.push({ id: i.id, x: Math.min(pts[0].x, pts[1].x), y: Math.min(pts[0].y, pts[1].y), w: Math.abs(pts[1].x - pts[0].x), h: Math.abs(pts[1].y - pts[0].y), item: i });
    else d.lines.push({ id: i.id, a: pts[0], b: pts[1], item: i });
  }
  if (!d.walls.length) return null;
  const xs = all.map((q) => q.x), ys = all.map((q) => q.y);
  d.box = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  return d;
}

/**
 * Hand-entered elevations have sizes but no positions: lay the walls out side by side
 * (gables sit on the wall before them) and space each wall's openings evenly.
 */
function schematicDrawing(e: Elevation): Drawing | null {
  const walls = e.items.filter((i): i is WallItem => i.type === 'wall' && i.widthFt > 0 && i.heightFt > 0);
  if (!walls.length) return null;
  const d: Drawing = { walls: [], openings: [], lines: [], box: { x: 0, y: 0, w: 0, h: 0 }, schematic: true };
  const place = new Map<string, { x: number; w: number; h: number }>();
  let x = 0, top = 0;
  let prev: { x: number; w: number; h: number } | undefined;
  for (const wall of walls) {
    const w = wall.widthFt * 12, h = wall.heightFt * 12;
    if (wall.shape === 'gable') {
      const base = prev && w <= prev.w + 1 ? { x: prev.x + (prev.w - w) / 2, y: -prev.h } : { x, y: 0 };
      d.walls.push({ id: wall.id, wall, pts: [{ x: base.x, y: base.y }, { x: base.x + w / 2, y: base.y - h }, { x: base.x + w, y: base.y }] });
      top = Math.min(top, base.y - h);
      if (base.y === 0) x += w;
    } else {
      d.walls.push({ id: wall.id, wall, pts: [{ x, y: -h }, { x: x + w, y: -h }, { x: x + w, y: 0 }, { x, y: 0 }] });
      place.set(wall.id, (prev = { x, w, h }));
      top = Math.min(top, -h);
      x += w;
    }
  }
  const byWall = new Map<string, OpeningItem[]>();
  for (const i of e.items) {
    if (i.type !== 'opening') continue;
    const host = hostWall(i, walls.filter((w) => place.has(w.id)));
    if (host) byWall.set(host.id, [...(byWall.get(host.id) ?? []), ...Array.from({ length: i.qty }, () => i)]);
  }
  for (const [id, list] of byWall) {
    const s = place.get(id)!;
    const slot = s.w / list.length;
    list.forEach((item, n) => {
      const head = Math.min(82, s.h - 8);
      const y = item.kind === 'window' ? -head : -Math.min(item.heightIn, s.h);
      d.openings.push({ id: `${item.id}-${n}`, item, x: s.x + slot * (n + 0.5) - item.widthIn / 2, y, w: item.widthIn, h: Math.min(item.heightIn, -y) });
    });
  }
  d.box = { x: 0, y: top, w: x, h: -top };
  return d;
}

// ── Roof facets ─────────────────────────────────────────────────────────
export interface Facet { label: string; section: string; areaSqFt: number; pitch: number }

export function roofFacets(roof: RoofSection[]): Facet[] {
  const out: Facet[] = [];
  for (const s of roof) {
    const t = roofSection(s);
    let areas: number[];
    if (s.style === 'shed') areas = [t.areaSqFt];
    else if (s.style === 'gable') areas = [t.areaSqFt / 2, t.areaSqFt / 2];
    else {
      const oh = s.overhangIn / 12, L = s.lengthFt + 2 * oh, W = s.widthFt + 2 * oh;
      const short = Math.min(L, W), sf = Math.hypot(1, s.pitch / 12);
      const end = ((short * short) / 4) * sf; // triangular hip end
      areas = [(t.areaSqFt - 2 * end) / 2, (t.areaSqFt - 2 * end) / 2, end, end];
    }
    areas.forEach((a) => a > 0.5 && out.push({ label: `RF-${out.length + 1}`, section: s.name, areaSqFt: a, pitch: s.pitch }));
  }
  return out;
}
