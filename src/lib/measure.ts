// Turns traced/typed items into real dimensions, and rolls a project up into totals.
import { applyH, bbox, calibrationMatrix, centroid, dist, invert3, pointInPoly, polyArea, type Mat3, type Pt } from './geometry';
import type { Cladding, Deck, Elevation, Item, OpeningItem, Project, RoofSection, WallItem } from './types';

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Re-derive an item's numbers from its photo points. Hand-typed items are left alone. */
export function measureItem(item: Item, H: Mat3 | null): Item {
  if (!H || !item.pts || item.manual) return item;
  const p = item.pts.map((q) => applyH(H, q));
  if (item.type === 'wall') {
    const b = bbox(p);
    return { ...item, widthFt: r2(b.w / 12), heightFt: r2(b.h / 12), areaSqFt: r2(polyArea(p) / 144) };
  }
  if (item.type === 'opening') {
    return { ...item, widthIn: Math.round(Math.abs(p[1].x - p[0].x)), heightIn: Math.round(Math.abs(p[1].y - p[0].y)) };
  }
  const run = Math.abs(p[1].x - p[0].x);
  const rise = Math.abs(p[1].y - p[0].y);
  return {
    ...item,
    lengthFt: r2(dist(p[0], p[1]) / 12),
    pitch: item.kind === 'rake' && run > 1 ? Math.round((rise / run) * 12 * 2) / 2 : undefined,
  };
}

export function remeasure(e: Elevation): Elevation {
  const H = calibrationMatrix(e.calibration);
  return { ...e, items: e.items.map((i) => measureItem(i, H)) };
}

/** Image-space outline of an opening (2 diagonal taps → rectangle squared to the wall plane). */
export function openingQuad(pts: Pt[], H: Mat3 | null): Pt[] {
  const [a, b] = pts;
  const inv = H && invert3(H);
  if (!H || !inv) return [a, { x: b.x, y: a.y }, b, { x: a.x, y: b.y }];
  const pa = applyH(H, a), pb = applyH(H, b);
  return [pa, { x: pb.x, y: pa.y }, pb, { x: pa.x, y: pb.y }].map((q) => applyH(inv, q));
}

export function wallArea(w: Pick<WallItem, 'shape' | 'widthFt' | 'heightFt'>) {
  return r2(w.shape === 'gable' ? (w.widthFt * w.heightFt) / 2 : w.widthFt * w.heightFt);
}

export const openingArea = (o: OpeningItem) => (o.widthIn * o.heightIn * o.qty) / 144;

/** Which wall an opening is cut into: the traced wall containing it, else the largest wall. */
export function hostWall(o: OpeningItem, walls: WallItem[]): WallItem | undefined {
  if (o.pts) {
    const c = centroid(o.pts);
    const hit = walls.find((w) => w.pts && pointInPoly(c, w.pts));
    if (hit) return hit;
  }
  return [...walls].sort((a, b) => b.areaSqFt - a.areaSqFt)[0];
}

export interface RoofTotals { areaSqFt: number; eaveFt: number; rakeFt: number; ridgeFt: number; hipFt: number; valleyFt: number }

export function roofSection(s: RoofSection): RoofTotals {
  const oh = s.overhangIn / 12;
  const L = s.lengthFt + 2 * oh;
  const W = s.widthFt + 2 * oh;
  const sf = Math.hypot(1, s.pitch / 12);
  const base = { areaSqFt: L * W * sf, valleyFt: s.valleyFt, hipFt: 0 };
  if (s.style === 'gable') return { ...base, eaveFt: 2 * L, rakeFt: 2 * W * sf, ridgeFt: L };
  if (s.style === 'shed') return { ...base, eaveFt: L, rakeFt: 2 * W * sf, ridgeFt: 0 };
  // Hip: equal pitch all four sides. Hip rafter runs at 45° in plan from each corner.
  const long = Math.max(L, W), short = Math.min(L, W);
  const hip = Math.hypot((short / 2) * Math.SQRT2, ((short / 2) * s.pitch) / 12);
  return { ...base, eaveFt: 2 * (L + W), rakeFt: 0, ridgeFt: long - short, hipFt: 4 * hip };
}

/** Roof pitch for the job: set on the aerial view, else the typical rake measured on the photos, else 6/12. */
export function jobPitch(p: Project): number {
  if (p.aerial?.pitch) return p.aerial.pitch;
  const seen = p.elevations.flatMap((e) => e.items).flatMap((i) => (i.type === 'line' && i.kind === 'rake' && i.pitch ? [i.pitch] : [])).sort((a, b) => a - b);
  return seen.length ? seen[Math.floor(seen.length / 2)] : 6;
}

/** Roof totals from the top-down view: flat (plan) sizes raised to the roof slope. */
export function aerialRoof(p: Project): RoofTotals & { planSqFt: number; perimeterFt: number; pitch: number; eaveRuns: number } {
  const pitch = jobPitch(p);
  const slope = Math.hypot(1, pitch / 12);
  // Hips and valleys run at 45° in plan between equal-pitch planes.
  const diag = Math.hypot(1, pitch / 12 / Math.SQRT2);
  const t = { areaSqFt: 0, eaveFt: 0, rakeFt: 0, ridgeFt: 0, hipFt: 0, valleyFt: 0, planSqFt: 0, perimeterFt: 0, pitch, eaveRuns: 0 };
  for (const i of p.aerial?.items ?? []) {
    if (i.type === 'wall') {
      t.planSqFt += i.areaSqFt;
      t.areaSqFt += i.areaSqFt * slope;
      const q = i.pts && p.aerial!.ftPerPx ? i.pts : undefined;
      if (q) t.perimeterFt += q.reduce((sum, a, k) => sum + dist(a, q[(k + 1) % q.length]) * p.aerial!.ftPerPx, 0);
    } else if (i.type === 'line') {
      if (i.kind === 'eave') { t.eaveFt += i.lengthFt; t.eaveRuns++; }
      else if (i.kind === 'ridge') t.ridgeFt += i.lengthFt;
      else if (i.kind === 'rake') t.rakeFt += i.lengthFt * slope;
      else if (i.kind === 'hip') t.hipFt += i.lengthFt * diag;
      else if (i.kind === 'valley') t.valleyFt += i.lengthFt * diag;
    }
  }
  return t;
}

export interface CladdingTotals { gross: number; net: number; starterFt: number }
export interface Summary {
  wallGross: number;
  wallNet: number;
  openingsArea: number;
  byCladding: Record<Cladding, CladdingTotals>;
  openings: (OpeningItem & { elevation: string })[];
  openingCount: number;
  /** Trim around openings: windows 4 sides, doors 3 sides. */
  openingTrimFt: number;
  /** Full perimeter of every opening (flashing tape). */
  openingPerimFt: number;
  headFt: number;
  outsideCornerFt: number;
  insideCornerFt: number;
  bandFt: number;
  eaveFt: number;
  rakeFt: number;
  gutterFt: number;
  gutterRuns: number;
  roof: RoofTotals;
  hasHip: boolean;
  deckArea: number;
  perElevation: { id: string; name: string; gross: number; net: number; openings: number }[];
}

export function summarize(p: Project): Summary {
  const byCladding = {} as Record<Cladding, CladdingTotals>;
  (['lap', 'panel', 'bnb', 'shake', 'stucco', 'stone', 'none'] as Cladding[]).forEach((c) => (byCladding[c] = { gross: 0, net: 0, starterFt: 0 }));
  const s: Summary = {
    wallGross: 0, wallNet: 0, openingsArea: 0, byCladding, openings: [], openingCount: 0, openingTrimFt: 0, openingPerimFt: 0,
    headFt: 0, outsideCornerFt: 0, insideCornerFt: 0, bandFt: 0, eaveFt: 0, rakeFt: 0, gutterFt: 0, gutterRuns: 0,
    roof: { areaSqFt: 0, eaveFt: 0, rakeFt: 0, ridgeFt: 0, hipFt: 0, valleyFt: 0 }, hasHip: false, deckArea: 0, perElevation: [],
  };

  for (const e of p.elevations) {
    if (!e.include) continue;
    const walls = e.items.filter((i): i is WallItem => i.type === 'wall');
    const deduct = new Map<string, number>();
    let gross = 0, openA = 0;
    for (const w of walls) {
      gross += w.areaSqFt;
      byCladding[w.cladding].gross += w.areaSqFt;
      if (w.shape === 'wall') byCladding[w.cladding].starterFt += w.widthFt;
    }
    for (const i of e.items) {
      if (i.type === 'opening') {
        const a = openingArea(i);
        openA += a;
        const host = hostWall(i, walls);
        if (host) deduct.set(host.id, (deduct.get(host.id) ?? 0) + a);
        const w = i.widthIn / 12, h = i.heightIn / 12;
        s.openings.push({ ...i, elevation: e.name });
        s.openingCount += i.qty;
        s.openingTrimFt += (i.kind === 'window' ? 2 * w + 2 * h : w + 2 * h) * i.qty;
        s.openingPerimFt += (2 * w + 2 * h) * i.qty;
        s.headFt += w * i.qty;
      } else if (i.type === 'line') {
        if (i.kind === 'outsideCorner') s.outsideCornerFt += i.lengthFt;
        else if (i.kind === 'insideCorner') s.insideCornerFt += i.lengthFt;
        else if (i.kind === 'band') s.bandFt += i.lengthFt;
        else if (p.settings.edgeSource === 'elevations') {
          if (i.kind === 'rake') s.rakeFt += i.lengthFt;
          else {
            s.eaveFt += i.lengthFt;
            if (i.gutter !== false) {
              s.gutterFt += i.lengthFt;
              s.gutterRuns++;
            }
          }
        }
      }
    }
    let net = 0;
    for (const w of walls) {
      const n = Math.max(0, w.areaSqFt - (deduct.get(w.id) ?? 0));
      byCladding[w.cladding].net += n;
      net += n;
    }
    s.wallGross += gross;
    s.wallNet += net;
    s.openingsArea += openA;
    s.perElevation.push({ id: e.id, name: e.name, gross, net, openings: e.items.filter((i) => i.type === 'opening').reduce((n, i) => n + (i as OpeningItem).qty, 0) });
  }

  for (const sec of p.roof) {
    const t = roofSection(sec);
    (Object.keys(t) as (keyof RoofTotals)[]).forEach((k) => (s.roof[k] += t[k]));
    if (sec.style === 'hip') s.hasHip = true;
  }
  const air = aerialRoof(p);
  (Object.keys(s.roof) as (keyof RoofTotals)[]).forEach((k) => (s.roof[k] += air[k]));
  if (air.hipFt > 0) s.hasHip = true;
  if (p.settings.edgeSource === 'roof') {
    s.eaveFt = s.roof.eaveFt;
    s.rakeFt = s.roof.rakeFt;
    s.gutterFt = s.roof.eaveFt;
    s.gutterRuns = air.eaveRuns + p.roof.reduce((n, r) => n + (r.style === 'shed' ? 1 : r.style === 'gable' ? 2 : 4), 0);
  }
  s.deckArea = p.decks.reduce((a: number, d: Deck) => a + d.widthFt * d.depthFt, 0);
  return s;
}
