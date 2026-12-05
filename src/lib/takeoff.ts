// Measurements + product selections + waste factors → material order lines.
import { COVER, LAP, PANEL, SHAKE, SOFFIT, TRIM, WRAP, byId } from './catalog';
import { summarize, type Summary } from './measure';
import type { Deck, Project } from './types';

export interface TakeLine {
  key: string;
  group: string;
  name: string;
  qty: number;
  unit: string;
  /** How the quantity was derived, shown to the estimator. */
  basis: string;
}

const up = (n: number) => Math.ceil(n - 1e-9);
const f0 = (n: number) => Math.round(n).toLocaleString();
const f1 = (n: number) => (Math.round(n * 10) / 10).toLocaleString();

export function buildTakeoff(p: Project, m: Summary = summarize(p)): TakeLine[] {
  const s = p.settings;
  const out: TakeLine[] = [];
  const add = (group: string, key: string, name: string, qty: number, unit: string, basis: string) => {
    if (qty > 0 && isFinite(qty)) out.push({ key, group, name, qty, unit, basis });
  };
  const w = (pct: number) => 1 + pct / 100;
  const area = (c: keyof Summary['byCladding']) => (s.deductOpenings ? m.byCladding[c].net : m.byCladding[c].gross);
  const areaNote = s.deductOpenings ? 'net of openings' : 'gross';

  // ── Siding ────────────────────────────────────────────────────────────
  const G = 'Siding';
  const lap = byId(LAP, s.lapId);
  const lapA = area('lap');
  add(G, lap.id, lap.name, up((lapA * w(s.waste.siding)) / ((lap.exposureIn / 12) * lap.lengthFt)), 'pcs',
    `${f0(lapA)} sq ft ${areaNote} + ${s.waste.siding}% waste ÷ ${f1((lap.exposureIn / 12) * lap.lengthFt)} sq ft/board`);

  const panel = byId(PANEL, s.panelId);
  const panelA = area('panel') + area('bnb');
  add(G, panel.id, panel.name, up((panelA * w(s.waste.siding)) / (panel.widthFt * panel.heightFt)), 'sheets',
    `${f0(panelA)} sq ft ${areaNote} + ${s.waste.siding}% waste ÷ ${panel.widthFt * panel.heightFt} sq ft/sheet`);
  const battenFt = area('bnb') / (COVER.battenSpacingIn / 12);
  add(G, 'batten', `Batten strips 2-1/2" × ${COVER.battenLengthFt}' (${panel.brand})`, up((battenFt * w(s.waste.siding)) / COVER.battenLengthFt), 'pcs',
    `${f0(area('bnb'))} sq ft board & batten, battens ${COVER.battenSpacingIn}" o.c. = ${f0(battenFt)} LF + ${s.waste.siding}%`);

  const shake = byId(SHAKE, s.shakeId);
  const shakeA = area('shake');
  const shakeCover = (shake.widthIn / 12) * (shake.exposureIn / 12);
  add(G, shake.id, shake.name, up((shakeA * w(s.waste.siding)) / shakeCover), 'pcs',
    `${f0(shakeA)} sq ft ${areaNote} + ${s.waste.siding}% waste ÷ ${f1(shakeCover)} sq ft/panel`);

  const sidedGross = m.byCladding.lap.gross + m.byCladding.panel.gross + m.byCladding.bnb.gross + m.byCladding.shake.gross;
  const starterFt = m.byCladding.lap.starterFt + m.byCladding.shake.starterFt;
  add(G, 'starter', `Starter strip ${COVER.starterStripFt}'`, up(starterFt / COVER.starterStripFt), 'pcs', `${f0(starterFt)} LF along the base of lap/shake walls`);
  if (lapA > 0) {
    const nails = (lapA / (lap.exposureIn / 12) / (16 / 12)) * 1.1;
    add(G, 'siding-nails', 'Siding nails, coil (box of 3,600)', up(nails / COVER.sidingNailsPerBox), 'box', `${f0(nails)} nails — one per stud (16" o.c.) per course`);
  }

  // ── Trim ──────────────────────────────────────────────────────────────
  const T = 'Trim';
  const oTrim = byId(TRIM, s.openingTrimId);
  const cTrim = byId(TRIM, s.cornerTrimId);
  if (s.trimOpenings)
    add(T, 'trim-open-' + oTrim.id, `${oTrim.name} — window & door trim`, up((m.openingTrimFt * w(s.waste.trim)) / oTrim.lengthFt), 'pcs',
      `${f0(m.openingTrimFt)} LF around ${m.openingCount} openings + ${s.waste.trim}%`);
  add(T, 'trim-band-' + oTrim.id, `${oTrim.name} — band / frieze`, up((m.bandFt * w(s.waste.trim)) / oTrim.lengthFt), 'pcs', `${f0(m.bandFt)} LF + ${s.waste.trim}%`);
  add(T, 'trim-oc-' + cTrim.id, `${cTrim.name} — outside corners`, up((m.outsideCornerFt * 2 * w(s.waste.trim)) / cTrim.lengthFt), 'pcs',
    `${f0(m.outsideCornerFt)} LF of corner × 2 boards + ${s.waste.trim}%`);
  add(T, 'trim-ic-' + cTrim.id, `${cTrim.name} — inside corners`, up((m.insideCornerFt * w(s.waste.trim)) / cTrim.lengthFt), 'pcs', `${f0(m.insideCornerFt)} LF + ${s.waste.trim}%`);
  if (sidedGross > 0) {
    add(T, 'drip-cap', `Head flashing / drip cap ${COVER.dripCapFt}'`, up((m.headFt * 1.1) / COVER.dripCapFt), 'pcs', `${f0(m.headFt)} LF of opening heads + 10%`);
    const jointFt = m.openingTrimFt + (m.outsideCornerFt + m.insideCornerFt) * 2;
    add(T, 'caulk', 'Sealant, color-matched (10 oz tube)', up(jointFt / COVER.caulkFtPerTube), 'tubes', `${f0(jointFt)} LF of trim joints ÷ ${COVER.caulkFtPerTube} LF/tube`);
  }

  // ── Fascia & soffit ───────────────────────────────────────────────────
  const F = 'Fascia & soffit';
  const fascia = byId(TRIM, s.fasciaId);
  const fasciaFt = m.eaveFt + m.rakeFt;
  add(F, 'fascia-' + fascia.id, `${fascia.name} — fascia`, up((fasciaFt * w(s.waste.soffit)) / fascia.lengthFt), 'pcs',
    `${f0(m.eaveFt)} LF eave + ${f0(m.rakeFt)} LF rake + ${s.waste.soffit}%`);
  const soffit = byId(SOFFIT, s.soffitId);
  const soffitPcs = (ft: number, depthIn: number) => {
    if (ft <= 0 || depthIn <= 0) return 0;
    const strips = Math.floor(soffit.widthIn / depthIn + 1e-9);
    // Panel wide enough: rip strips out of each piece. Otherwise cover by area.
    return strips >= 1 ? (ft * w(s.waste.soffit)) / (soffit.lengthFt * strips) : (ft * (depthIn / 12) * w(s.waste.soffit)) / ((soffit.widthIn / 12) * soffit.lengthFt);
  };
  const soffitA = (m.eaveFt * s.eaveSoffitIn + m.rakeFt * s.rakeSoffitIn) / 12;
  add(F, soffit.id, soffit.name, up(soffitPcs(m.eaveFt, s.eaveSoffitIn) + soffitPcs(m.rakeFt, s.rakeSoffitIn)), 'pcs',
    `${f0(soffitA)} sq ft — eaves ${s.eaveSoffitIn}" deep, rakes ${s.rakeSoffitIn}" deep + ${s.waste.soffit}%`);

  // ── Weather barrier ───────────────────────────────────────────────────
  const W = 'Weather barrier';
  const wrap = byId(WRAP, s.wrapId);
  const wrapA = m.wallGross - m.byCladding.none.gross;
  add(W, wrap.id, wrap.name, up((wrapA * w(s.waste.wrap)) / wrap.sqFt), 'rolls', `${f0(wrapA)} sq ft gross wall + ${s.waste.wrap}% laps/waste`);
  if (wrapA > 0) {
    add(W, 'seam-tape', `Seam tape ${COVER.seamTapeRollFt}' roll`, up(wrapA / 9 / COVER.seamTapeRollFt), 'rolls', `≈ ${f0(wrapA / 9)} LF of seams`);
    add(W, 'flash-tape', `Flashing tape 4" × ${COVER.flashingTapeRollFt}'`, up((m.openingPerimFt * 1.1) / COVER.flashingTapeRollFt), 'rolls', `${f0(m.openingPerimFt)} LF opening perimeter + 10%`);
    add(W, 'cap-fasteners', 'Cap fasteners (box of 2,000)', up(wrapA / COVER.capFastenerBoxSqFt), 'box', `1 box per ${f0(COVER.capFastenerBoxSqFt)} sq ft`);
  }

  // ── Stucco & stone ────────────────────────────────────────────────────
  const M = 'Stucco & stone';
  const wm = w(s.waste.masonry);
  const stucco = area('stucco'), stone = area('stone');
  if (stucco > 0) {
    add(M, 'stucco-base', 'Stucco base coat, 80 lb bag (scratch + brown)', up((stucco * wm * 2) / COVER.stuccoBaseBagSqFtPerCoat), 'bags', `${f0(stucco)} sq ft × 2 coats @ 3/8" + ${s.waste.masonry}%`);
    add(M, 'stucco-finish', 'Stucco finish coat, 5 gal pail', up((stucco * wm) / COVER.stuccoFinishPailSqFt), 'pails', `${f0(stucco)} sq ft ÷ ${COVER.stuccoFinishPailSqFt} sq ft/pail + ${s.waste.masonry}%`);
  }
  if (stone > 0) {
    add(M, 'stone-flats', 'Stone veneer — flats', up(stone * wm), 'sq ft', `${f0(stone)} sq ft + ${s.waste.masonry}% (add corner pieces by LF)`);
    add(M, 'stone-mortar', 'Type S mortar, 80 lb bag (scratch + setting bed)', up((stone * wm) / COVER.stoneMortarBagSqFt), 'bags', `1 bag per ${COVER.stoneMortarBagSqFt} sq ft`);
  }
  const masonry = stucco + stone;
  if (masonry > 0) {
    add(M, 'lath', 'Metal lath 2.5 lb, 27" × 96" sheet', up((masonry * wm) / COVER.lathSheetSqFt), 'sheets', `${f0(masonry)} sq ft ÷ ${COVER.lathSheetSqFt} sq ft/sheet + ${s.waste.masonry}%`);
    add(M, 'grade-d', 'Grade D building paper (2 layers)', up((masonry * 2 * wm) / COVER.paperRollSqFt), 'rolls', `${f0(masonry)} sq ft × 2 layers`);
    const screed = m.byCladding.stucco.starterFt + m.byCladding.stone.starterFt;
    add(M, 'weep-screed', `Weep screed ${COVER.weepScreedFt}'`, up(screed / COVER.weepScreedFt), 'pcs', `${f0(screed)} LF along the base of stucco/stone walls`);
  }

  // ── Gutters ───────────────────────────────────────────────────────────
  const GU = 'Gutters';
  if (m.gutterFt > 0) {
    add(GU, 'gutter', `${s.gutterSize}" K-style seamless gutter`, up(m.gutterFt * w(s.waste.gutter)), 'LF', `${f0(m.gutterFt)} LF of guttered eave + ${s.waste.gutter}%`);
    add(GU, 'hangers', 'Hidden hangers w/ screws', up(m.gutterFt / COVER.hangerSpacingFt) + m.gutterRuns, 'ea', `1 per ${COVER.hangerSpacingFt}' + 1 per run`);
    add(GU, 'end-caps', 'End caps', m.gutterRuns * 2, 'ea', `${m.gutterRuns} runs × 2`);
    add(GU, 'miters', 'Miters (inside/outside)', s.gutterMiters, 'ea', 'as entered');
    add(GU, 'outlets', 'Outlets / drops', s.downspouts, 'ea', '1 per downspout');
    add(GU, 'downspout', `Downspout ${COVER.downspoutSectionFt}' section`, up((s.downspouts * s.downspoutFt) / COVER.downspoutSectionFt), 'pcs', `${s.downspouts} downspouts × ${s.downspoutFt}'`);
    add(GU, 'elbows', 'Downspout elbows', s.downspouts * 3, 'ea', '3 per downspout');
    add(GU, 'ds-straps', 'Downspout straps', s.downspouts * 2, 'ea', '2 per downspout');
  }

  // ── Roofing ───────────────────────────────────────────────────────────
  const R = 'Roofing';
  const r = m.roof;
  if (r.areaSqFt > 0) {
    const sq = (r.areaSqFt * w(s.waste.roofing)) / 100;
    add(R, 'shingles', 'Architectural shingles', up(sq * COVER.bundlesPerSquare), 'bundles', `${f0(r.areaSqFt)} sq ft + ${s.waste.roofing}% = ${f1(sq)} squares × ${COVER.bundlesPerSquare}`);
    add(R, 'starter-shingle', `Starter shingles (${COVER.starterBundleFt} LF/bundle)`, up((r.eaveFt + r.rakeFt) / COVER.starterBundleFt), 'bundles', `${f0(r.eaveFt)} LF eave + ${f0(r.rakeFt)} LF rake`);
    add(R, 'ridge-cap', `Hip & ridge cap (${COVER.ridgeCapBundleFt} LF/bundle)`, up((r.ridgeFt + r.hipFt) / COVER.ridgeCapBundleFt), 'bundles', `${f0(r.ridgeFt)} LF ridge + ${f0(r.hipFt)} LF hip`);
    add(R, 'underlayment', `Synthetic underlayment (${COVER.underlaymentRollSq} sq roll)`, up(sq / COVER.underlaymentRollSq), 'rolls', `${f1(sq)} squares`);
    add(R, 'ice-water', `Ice & water shield 3' × ${COVER.iceWaterRollFt}'`, up((r.eaveFt + r.valleyFt) / COVER.iceWaterRollFt), 'rolls', `${f0(r.eaveFt)} LF eave + ${f0(r.valleyFt)} LF valley, one course`);
    add(R, 'drip-edge', `Drip edge ${COVER.dripEdgeFt}'`, up(((r.eaveFt + r.rakeFt) * 1.1) / COVER.dripEdgeFt), 'pcs', `${f0(r.eaveFt + r.rakeFt)} LF perimeter + 10%`);
    add(R, 'ridge-vent', `Ridge vent ${COVER.ridgeVentFt}'`, up(r.ridgeFt / COVER.ridgeVentFt), 'pcs', `${f0(r.ridgeFt)} LF ridge`);
    add(R, 'roof-nails', 'Roofing nails, coil (box of 7,200)', up(sq / COVER.roofNailBoxSq), 'box', `1 box per ${COVER.roofNailBoxSq} squares`);
  }

  // ── Decks ─────────────────────────────────────────────────────────────
  p.decks.forEach((d) => deckLines(d, s.waste.decking).forEach((l) => add(`Deck — ${d.name}`, `${d.id}-${l.key}`, l.name, l.qty, l.unit, l.basis)));

  p.custom.forEach((c) => add('Additional items', c.id, c.name, c.qty, c.unit, 'added by hand'));
  return out;
}

const stock = (ft: number) => Math.min(20, Math.max(8, Math.ceil(ft / 2) * 2));

/** Preliminary deck takeoff. Framing sizes must be confirmed against span tables and local code. */
export function deckLines(d: Deck, wastePct: number): Omit<TakeLine, 'group'>[] {
  const L: Omit<TakeLine, 'group'>[] = [];
  if (d.widthFt <= 0 || d.depthFt <= 0) return L;
  const add = (key: string, name: string, qty: number, unit: string, basis: string) => qty > 0 && L.push({ key, name, qty, unit, basis });
  const wf = 1 + wastePct / 100;
  const rows = up((d.depthFt * 12) / COVER.deckBoardCoverIn);
  const boardFt = rows * d.widthFt;
  add('decking', `Decking 5-1/2" × ${d.boardLengthFt}'`, up((boardFt * wf) / d.boardLengthFt), 'pcs', `${rows} rows × ${d.widthFt}' = ${f0(boardFt)} LF + ${wastePct}% (${f0(d.widthFt * d.depthFt)} sq ft)`);
  const joists = up((d.widthFt * 12) / d.joistSpacingIn) + 1;
  add('joists', `Joists 2×10 × ${stock(d.depthFt)}' treated`, joists, 'pcs', `${d.widthFt}' ÷ ${d.joistSpacingIn}" o.c. + 1`);
  const beams = (d.attached ? 1 : 2) + (d.depthFt > 14 ? 1 : 0);
  add('beam', `Beam 2×10 × ${stock(Math.min(d.widthFt, 20))}' treated (doubled)`, up((beams * 2 * d.widthFt) / stock(Math.min(d.widthFt, 20))), 'pcs', `${beams} beam line(s) × 2 plies × ${d.widthFt}'`);
  const rimFt = 2 * d.widthFt + 2 * d.depthFt;
  add('rim', `Rim${d.attached ? ' & ledger' : ''} 2×10 × 16' treated`, up(rimFt / 16), 'pcs', `${f0(rimFt)} LF`);
  const posts = beams * (up(d.widthFt / COVER.postSpacingFt) + 1);
  add('posts', `Posts 6×6 × ${stock(d.heightFt + 1)}' treated`, posts, 'pcs', `${beams} beam line(s), max ${COVER.postSpacingFt}' spacing`);
  add('footings', 'Footings (form tube + concrete)', posts, 'ea', '1 per post');
  add('post-bases', 'Post bases / caps', posts, 'sets', '1 per post');
  add('hangers', 'Joist hangers 2×10', joists * (d.attached ? 1 : 0), 'ea', '1 per joist at ledger');
  if (d.attached) add('ledger-flash', "Ledger flashing 10'", up(d.widthFt / 10), 'pcs', `${d.widthFt}' ledger`);
  add('joist-tape', "Joist tape 75' roll", up((joists * d.depthFt + rimFt) / 75), 'rolls', 'tops of joists, rim and beams');
  add('clips', `Hidden fasteners (box of ${COVER.clipBoxCount})`, up((rows * joists) / COVER.clipBoxCount), 'box', `${rows} rows × ${joists} joists`);
  add('fascia', "Deck fascia 12' board", up(((d.widthFt + 2 * d.depthFt) * wf) / 12), 'pcs', `${f0(d.widthFt + 2 * d.depthFt)} LF open sides + ${wastePct}%`);
  add('railing', "Railing 6' section w/ post", up(d.railingFt / 6), 'sections', `${d.railingFt} LF`);
  if (d.stairSteps > 0 && d.stairWidthFt > 0) {
    add('stringers', "Stair stringers 2×12 × " + stock(d.stairSteps * 1.2 + 1) + "'", up(d.stairWidthFt) + 1, 'pcs', '12" o.c. for composite treads');
    add('treads', `Stair treads ${stock(d.stairWidthFt)}' board`, d.stairSteps * 2, 'pcs', `${d.stairSteps} steps × 2 boards`);
  }
  return L;
}

export function toCsv(lines: (TakeLine & { price: number })[]): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = [['Group', 'Item', 'Qty', 'Unit', 'Unit price', 'Extended', 'Basis'].map(esc).join(',')];
  for (const l of lines) rows.push([l.group, l.name, l.qty, l.unit, l.price || '', l.price ? (l.price * l.qty).toFixed(2) : '', l.basis].map(esc).join(','));
  return rows.join('\n');
}
