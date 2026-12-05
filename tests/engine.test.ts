import { describe, expect, it } from 'vitest';
import { applyH, calibrationMatrix, type Pt } from '../src/lib/geometry';
import { remeasure, roofSection, summarize } from '../src/lib/measure';
import { buildTakeoff } from '../src/lib/takeoff';
import { newProject } from '../src/lib/store';
import type { Elevation, Item } from '../src/lib/types';

// A synthetic camera: project wall-plane inches into "pixels" with real perspective.
const cam = [1.9, 0.22, 410, -0.08, 1.7, 260, 0.00021, 0.00009, 1];
const shoot = (x: number, y: number): Pt => applyH(cam, { x, y });

describe('photo measurement', () => {
  // 36×80 door sits 120" right and 20" below the wall's top-left corner.
  const door = [shoot(120, 20), shoot(156, 20), shoot(156, 100), shoot(120, 100)];
  const cal = { type: 'quad' as const, pts: [door[2], door[0], door[3], door[1]], widthIn: 36, heightIn: 80, label: 'door' };

  it('recovers real dimensions from a perspective photo using a door as reference', () => {
    const H = calibrationMatrix(cal)!;
    const a = applyH(H, shoot(0, 0)), b = applyH(H, shoot(480, 0));
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(480, 4); // 40' wall
  });

  it('measures traced walls, openings and rakes', () => {
    const items: Item[] = [
      { id: 'w', type: 'wall', shape: 'wall', cladding: 'lap', widthFt: 0, heightFt: 0, areaSqFt: 0, pts: [shoot(0, 0), shoot(480, 0), shoot(480, 108), shoot(0, 108)] },
      { id: 'o', type: 'opening', kind: 'window', qty: 1, widthIn: 0, heightIn: 0, pts: [shoot(300, 30), shoot(360, 78)] },
      { id: 'r', type: 'line', kind: 'rake', lengthFt: 0, pts: [shoot(0, 0), shoot(240, -120)] },
    ];
    const e = remeasure({ id: 'e', name: 'Front', include: true, calibration: cal, items } as Elevation);
    expect(e.items[0]).toMatchObject({ widthFt: 40, heightFt: 9, areaSqFt: 360 });
    expect(e.items[1]).toMatchObject({ widthIn: 60, heightIn: 48 });
    expect(e.items[2]).toMatchObject({ pitch: 6 });
    expect((e.items[2] as { lengthFt: number }).lengthFt).toBeCloseTo(22.36, 2);
  });

  it('supports a quick two-point scale', () => {
    const H = calibrationMatrix({ type: 'line', pts: [{ x: 0, y: 0 }, { x: 200, y: 0 }], lengthIn: 100 })!;
    expect(applyH(H, { x: 400, y: 100 })).toEqual({ x: 200, y: 50 });
  });
});

describe('roof geometry', () => {
  it('gable', () => {
    const r = roofSection({ id: 'r', name: '', style: 'gable', lengthFt: 40, widthFt: 24, pitch: 6, overhangIn: 12, valleyFt: 0 });
    expect(r.areaSqFt).toBeCloseTo(42 * 26 * Math.hypot(1, 0.5), 6);
    expect(r.ridgeFt).toBe(42);
    expect(r.eaveFt).toBe(84);
    expect(r.rakeFt).toBeCloseTo(4 * 13 * Math.hypot(1, 0.5), 6);
  });
  it('hip', () => {
    const r = roofSection({ id: 'r', name: '', style: 'hip', lengthFt: 40, widthFt: 24, pitch: 6, overhangIn: 0, valleyFt: 0 });
    expect(r.ridgeFt).toBe(16);
    expect(r.eaveFt).toBe(128);
    expect(r.hipFt).toBeCloseTo(4 * 18, 6); // run 12, plan 16.97, rise 6 → 18'
  });
});

describe('takeoff', () => {
  const p = newProject('Test');
  p.elevations[0].items = [
    { id: 'w', type: 'wall', shape: 'wall', cladding: 'lap', widthFt: 40, heightFt: 9, areaSqFt: 360 },
    { id: 'g', type: 'wall', shape: 'gable', cladding: 'shake', widthFt: 24, heightFt: 6, areaSqFt: 72 },
    { id: 'o', type: 'opening', kind: 'window', qty: 2, widthIn: 36, heightIn: 60 },
    { id: 'd', type: 'opening', kind: 'door', qty: 1, widthIn: 36, heightIn: 80 },
    { id: 'c', type: 'line', kind: 'outsideCorner', lengthFt: 18 },
    { id: 'e', type: 'line', kind: 'eave', lengthFt: 42 },
    { id: 'k', type: 'line', kind: 'rake', lengthFt: 30 },
  ];
  const m = summarize(p);
  const qty = (key: string) => buildTakeoff(p).find((l) => l.key === key)?.qty;

  it('rolls up areas and lineal footage', () => {
    expect(m.wallGross).toBe(432);
    expect(m.openingsArea).toBe(50); // 2×15 + 20
    expect(m.byCladding.lap.net).toBe(310);
    expect(m.byCladding.shake.net).toBe(72);
    expect(m.openingTrimFt).toBeCloseTo(2 * 16 + 3 + 2 * 80 / 12, 6);
    expect(m.eaveFt + m.rakeFt).toBe(72);
    expect(m.gutterFt).toBe(42);
  });

  it('converts to order quantities with waste', () => {
    // 310 sf × 1.10 ÷ (7"/12 × 12') = 48.7 → 49 boards of 8-1/4" HardiePlank
    expect(qty('hardie-plank-8.25')).toBe(49);
    // 72 sf × 1.10 ÷ (4' × 7/12') = 33.9 → 34 shingle panels
    expect(qty('hardie-shingle-straight')).toBe(34);
    // 18 LF corner × 2 boards × 1.10 ÷ 12' = 3.3 → 4
    expect(qty('trim-oc-hardie-trim-54-3.5')).toBe(4);
    // 72 LF fascia × 1.10 ÷ 12' = 6.6 → 7
    expect(qty('fascia-hardie-trim-44-7.25')).toBe(7);
    // 16" soffit panel, 16" eave (1 strip) + 12" rake (1 strip): 72 × 1.1 ÷ 12 = 6.6 → 7
    expect(qty('hardie-soffit-16-Vented')).toBe(7);
    expect(qty('hardiewrap-9x100')).toBe(1);
    expect(qty('gutter')).toBe(45);
  });

  it('responds to waste factor and exclusion of an elevation', () => {
    p.settings.waste.siding = 20;
    expect(qty('hardie-plank-8.25')).toBe(54);
    p.elevations[0].include = false;
    expect(buildTakeoff(p)).toHaveLength(0);
  });
});

import { buildReport, elevationDrawing, roofFacets } from '../src/lib/report';

describe('report model', () => {
  const p = newProject('Report');
  p.elevations[0].items = [
    { id: 'w', type: 'wall', shape: 'wall', cladding: 'lap', widthFt: 40, heightFt: 9, areaSqFt: 360 },
    { id: 'b', type: 'wall', shape: 'wall', cladding: 'none', widthFt: 10, heightFt: 9, areaSqFt: 90 },
    { id: 'o', type: 'opening', kind: 'window', qty: 2, widthIn: 36, heightIn: 60 },
    { id: 'g', type: 'opening', kind: 'garage', qty: 1, widthIn: 192, heightIn: 84 },
    { id: 'c', type: 'line', kind: 'outsideCorner', lengthFt: 9 },
  ];
  const r = buildReport(p);
  it('labels facades and openings and splits siding from other', () => {
    expect(r.labels).toMatchObject({ w: 'SI-1', b: 'OT-1', o: 'W-101', g: 'GD-1' });
    expect(r.siding.facades).toBe(360 - 30 - 112);
    expect(r.other.facades).toBe(90);
    expect(r.siding).toMatchObject({ qty: 3, topsFt: 22, sillsFt: 6, sidesFt: 34 });
    expect(r.lines.outsideCorner).toEqual({ qty: 1, ft: 9 });
    expect(r.openings[0].unitedIn).toBe(96);
  });
  it('adds small openings back for the waste tables', () => {
    expect(r.waste.rows.map((x) => x.base)).toEqual([218, 248, 248]); // 15 sf windows count, 112 sf garage never does
  });
  it('splits roofs into facets and flattens traced photos to scale', () => {
    const f = roofFacets([{ id: 'r', name: 'Main', style: 'hip', lengthFt: 40, widthFt: 24, pitch: 6, overhangIn: 0, valleyFt: 0 }]);
    expect(f.map((x) => Math.round(x.areaSqFt))).toEqual([376, 376, 161, 161]);
    const d = elevationDrawing({ id: 'e', name: 'F', include: true, calibration: { type: 'line', pts: [{ x: 0, y: 0 }, { x: 100, y: 0 }], lengthIn: 120 },
      items: [{ id: 'w', type: 'wall', shape: 'wall', cladding: 'lap', widthFt: 0, heightFt: 0, areaSqFt: 0, pts: [{ x: 0, y: 0 }, { x: 400, y: 0 }, { x: 400, y: 90 }, { x: 0, y: 90 }] }] })!;
    expect(d.box).toEqual({ x: 0, y: 0, w: 480, h: 108 });
  });
});

import { sendSize, toItems } from '../src/lib/detect';
import { remeasure as rm } from '../src/lib/measure';

describe('auto-detect', () => {
  it('sizes photos the way the model sees them', () => {
    expect(sendSize(1000, 800)).toEqual({ w: 1000, h: 800 });
    expect(sendSize(1920, 1080, 1568, 1568)).toEqual({ w: 1456, h: 819 });
    expect(sendSize(1075, 1520, 1568, 1568)).toEqual({ w: 924, h: 1307 });
    const s = sendSize(2400, 1800);
    expect(Math.ceil(s.w / 28) * Math.ceil(s.h / 28)).toBeLessThanOrEqual(4784);
  });

  it('turns a detection into measured, reviewable shapes', () => {
    // Sent image is half the photo's size; the wall is drawn 10 px per foot in photo pixels.
    const found = toItems({
      reference: { kind: 'garage_double', corners: [{ x: 130, y: 100 }, { x: 50, y: 100 }, { x: 50, y: 65 }, { x: 130, y: 65 }] },
      walls: [{ shape: 'wall', cladding: 'lap', corners: [{ x: 0, y: 55 }, { x: 200, y: 55 }, { x: 200, y: 100 }, { x: 0, y: 100 }] }],
      openings: [{ kind: 'window', corners: [{ x: 160, y: 85 }, { x: 160, y: 65 }, { x: 185, y: 65 }, { x: 185, y: 85 }] }],
      lines: [{ kind: 'eave', a: { x: 0, y: 55 }, b: { x: 200, y: 55 } }],
    }, 2, { w: 400, h: 200 });
    expect(found.items.every((i) => i.auto)).toBe(true);
    expect(found.reference!.pts[0]).toEqual({ x: 100, y: 130 }); // ordered TL first, scaled to photo pixels
    const e = rm({ id: 'e', name: 'Front', include: true, items: found.items, calibration: { type: 'quad', pts: found.reference!.pts, widthIn: 192, heightIn: 84, label: '' } });
    const [wall, win, eave] = e.items as any[];
    expect(wall.areaSqFt).toBeCloseTo(40 * 9, 0);
    expect([win.widthIn, win.heightIn]).toEqual([60, 48]);
    expect(eave.lengthFt).toBeCloseTo(40, 1);
  });
});

import { ftPerPixel, tileXY } from '../src/lib/aerial';
import { toRoofItems } from '../src/lib/detect';
import { aerialRoof, summarize as sum2 } from '../src/lib/measure';
import { newProject as np } from '../src/lib/store';

describe('top-down view', () => {
  it('knows the ground size of a map pixel', () => {
    expect(ftPerPixel(0, 20)).toBeCloseTo(0.4898, 3);
    expect(ftPerPixel(60, 20)).toBeCloseTo(0.2449, 3);
    const t = tileXY(38.8977, -77.0365, 19);
    expect([Math.floor(t.x), Math.floor(t.y)]).toEqual([149951, 200563]);
  });

  it('turns a traced gable roof into roof quantities', () => {
    // 40' x 30' gable roof at 0.25 ft per pixel, ridge along the 40' length, 6/12 pitch.
    const items = toRoofItems({
      roofs: [{ corners: [{ x: 100, y: 100 }, { x: 260, y: 100 }, { x: 260, y: 220 }, { x: 100, y: 220 }] }],
      lines: [
        { kind: 'eave', a: { x: 100, y: 100 }, b: { x: 260, y: 100 } }, { kind: 'eave', a: { x: 100, y: 220 }, b: { x: 260, y: 220 } },
        { kind: 'rake', a: { x: 100, y: 100 }, b: { x: 100, y: 220 } }, { kind: 'rake', a: { x: 260, y: 100 }, b: { x: 260, y: 220 } },
        { kind: 'ridge', a: { x: 100, y: 160 }, b: { x: 260, y: 160 } },
      ],
    }, 1, { w: 1280, h: 1280 });
    const p = np('t');
    p.aerial = { ...rm({ id: 'aerial', name: 'Top', include: true, plan: true, items, calibration: { type: 'line', pts: [{ x: 0, y: 0 }, { x: 100, y: 0 }], lengthIn: 100 * 0.25 * 12 } }), lat: 0, lon: 0, zoom: 20, ftPerPx: 0.25, pitch: 6 };
    const a = aerialRoof(p);
    const slope = Math.hypot(1, 0.5);
    expect(a.planSqFt).toBeCloseTo(1200, 0);
    expect(a.perimeterFt).toBeCloseTo(140, 1);
    expect(a.areaSqFt).toBeCloseTo(1200 * slope, 0);
    expect(a.eaveFt).toBeCloseTo(80, 1);
    expect(a.ridgeFt).toBeCloseTo(40, 1);
    expect(a.rakeFt).toBeCloseTo(60 * slope, 1);
    p.settings.edgeSource = 'roof';
    const m = sum2(p);
    expect(m.roof.areaSqFt).toBeCloseTo(1200 * slope, 0);
    expect(m.gutterFt).toBeCloseTo(80, 1);
    expect(m.gutterRuns).toBe(2);
  });
});
