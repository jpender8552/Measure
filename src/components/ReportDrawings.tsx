// SVG drawings used in the report: scaled elevations, design renderings, roof and deck plans.
import { centroid, dist, type Pt } from '../lib/geometry';
import type { Drawing } from '../lib/report';
import { roofSection } from '../lib/measure';
import { COVER } from '../lib/catalog';
import { LINES, type Cladding, type Deck, type Design, type RoofSection } from '../lib/types';
import { ftIn } from './ui';

const str = (pts: Pt[]) => pts.map((p) => `${p.x},${p.y}`).join(' ');
const INK = '#1f2937';

export interface DesignSpec { design: Design; lapExposureIn: number; shakeExposureIn: number; trimIn: number; cornerIn: number; fasciaIn: number }

/** True-scale elevation. mode "measure" = dimensioned line drawing, "design" = colored rendering. */
export function ElevationSvg({ d, labels, mode, spec, uidKey }: { d: Drawing; labels: Record<string, string>; mode: 'measure' | 'design'; spec: DesignSpec; uidKey: string }) {
  const u = Math.max(d.box.w, d.box.h * 1.6) / 100; // drawing unit: ~1% of the picture
  const pad = (mode === 'measure' ? 8 : 3) * u;
  const vb = `${d.box.x - pad} ${d.box.y - pad} ${d.box.w + 2 * pad} ${d.box.h + 2 * pad}`;
  const fs = 2.5 * u;
  const text = (p: Pt, t: string, o: { size?: number; rot?: number; fill?: string; bold?: boolean; key?: string } = {}) => (
    <text key={o.key} x={p.x} y={p.y} fontSize={o.size ?? fs} fill={o.fill ?? INK} fontWeight={o.bold ? 700 : 400} textAnchor="middle" dominantBaseline="middle"
      stroke="#fff" strokeWidth={(o.size ?? fs) * 0.22} paintOrder="stroke" transform={o.rot ? `rotate(${o.rot} ${p.x} ${p.y})` : undefined}>{t}</text>
  );
  const edgeLabel = (a: Pt, b: Pt, away: Pt, key: string, color = INK) => {
    const len = dist(a, b);
    if (len < 12) return null;
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    let nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
    if ((mid.x - away.x) * nx + (mid.y - away.y) * ny < 0) (nx = -nx), (ny = -ny);
    let rot = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    if (rot > 90) rot -= 180;
    if (rot <= -90) rot += 180;
    return text({ x: mid.x + nx * 1.9 * u, y: mid.y + ny * 2.4 * u }, ftIn(len), { rot, fill: color, key, size: Math.min(fs, Math.max(len / 5, fs * 0.55)) });
  };

  if (mode === 'design') {
    const { design: c } = spec;
    const fill: Record<Cladding, string> = { lap: c.body.hex, stucco: c.body.hex, panel: c.accent.hex, bnb: c.accent.hex, shake: c.accent.hex, stone: '#9a9a94', none: '#d9d6d0' };
    const pid = (k: string) => `${k}-${uidKey}`;
    const sh = 'rgba(0,0,0,.28)';
    const lap = spec.lapExposureIn, shk = spec.shakeExposureIn;
    return (
      <svg viewBox={vb} className="rp-svg">
        <defs>
          <pattern id={pid('lap')} width={lap} height={lap} patternUnits="userSpaceOnUse"><line x1={0} y1={lap - 0.4} x2={lap} y2={lap - 0.4} stroke={sh} strokeWidth={0.8} /></pattern>
          <pattern id={pid('panel')} width={8} height={8} patternUnits="userSpaceOnUse"><line x1={4} y1={0} x2={4} y2={8} stroke={sh} strokeWidth={0.5} /></pattern>
          <pattern id={pid('bnb')} width={16} height={16} patternUnits="userSpaceOnUse"><rect x={6.75} width={2.5} height={16} fill="rgba(255,255,255,.14)" stroke={sh} strokeWidth={0.4} /></pattern>
          <pattern id={pid('shake')} width={12} height={shk * 2} patternUnits="userSpaceOnUse">
            <path d={`M0 ${shk}H12M0 ${shk * 2 - 0.3}H12M3 0V${shk}M8 0V${shk}M6 ${shk}V${shk * 2}M11 ${shk}V${shk * 2}`} stroke={sh} strokeWidth={0.6} fill="none" />
          </pattern>
          <pattern id={pid('stone')} width={24} height={16} patternUnits="userSpaceOnUse"><path d="M0 8H24M0 16H24M9 0V8M20 0V8M4 8V16M15 8V16" stroke="rgba(255,255,255,.55)" strokeWidth={1} fill="none" /></pattern>
          <pattern id={pid('none')} width={8} height={5.34} patternUnits="userSpaceOnUse"><path d="M0 2.67H8M0 5.34H8M4 0V2.67M0 2.67V5.34" stroke="rgba(0,0,0,.14)" strokeWidth={0.35} fill="none" /></pattern>
        </defs>
        <line x1={d.box.x - pad} x2={d.box.x + d.box.w + pad} y1={d.box.y + d.box.h} y2={d.box.y + d.box.h} stroke="#9ca3af" strokeWidth={0.5 * u} />
        {d.walls.map((w) => (
          <g key={w.id}>
            <polygon points={str(w.pts)} fill={fill[w.wall.cladding]} />
            {w.wall.cladding !== 'stucco' && <polygon points={str(w.pts)} fill={`url(#${pid(w.wall.cladding)})`} />}
            <polygon points={str(w.pts)} fill="none" stroke="rgba(0,0,0,.45)" strokeWidth={0.6} />
          </g>
        ))}
        {d.lines.map((l) => {
          const wd = l.item.kind === 'eave' || l.item.kind === 'rake' ? spec.fasciaIn : l.item.kind === 'band' ? spec.trimIn : spec.cornerIn;
          return (
            <g key={l.id}>
              <line x1={l.a.x} y1={l.a.y} x2={l.b.x} y2={l.b.y} stroke="rgba(0,0,0,.5)" strokeWidth={wd + 1} />
              <line x1={l.a.x} y1={l.a.y} x2={l.b.x} y2={l.b.y} stroke={c.trim.hex} strokeWidth={wd} />
            </g>
          );
        })}
        {d.openings.map((o) => {
          const t = spec.trimIn, k = o.item.kind;
          const rows = k === 'garage' ? Math.max(3, Math.round(o.h / 21)) : 0;
          return (
            <g key={o.id}>
              <rect x={o.x - t} y={o.y - t} width={o.w + 2 * t} height={o.h + (k === 'window' ? 2 * t : t)} fill={c.trim.hex} stroke="rgba(0,0,0,.5)" strokeWidth={0.6} />
              <rect x={o.x} y={o.y} width={o.w} height={o.h} fill={k === 'garage' ? c.trim.hex : k === 'door' ? '#2f3437' : '#46586a'} stroke="rgba(0,0,0,.6)" strokeWidth={0.6} />
              {k === 'window' && <path d={`M${o.x} ${o.y + o.h / 2}H${o.x + o.w}`} stroke="rgba(255,255,255,.75)" strokeWidth={1.2} />}
              {k === 'patio' && <path d={`M${o.x + o.w / 2} ${o.y}V${o.y + o.h}`} stroke="rgba(255,255,255,.75)" strokeWidth={1.6} />}
              {Array.from({ length: rows - 1 }, (_, i) => <path key={i} d={`M${o.x} ${o.y + ((i + 1) * o.h) / rows}H${o.x + o.w}`} stroke="rgba(0,0,0,.35)" strokeWidth={0.8} />)}
            </g>
          );
        })}
      </svg>
    );
  }

  return (
    <svg viewBox={vb} className="rp-svg">
      {d.walls.map((w) => {
        const c = centroid(w.pts);
        const other = w.wall.cladding === 'none';
        return (
          <g key={w.id}>
            <polygon points={str(w.pts)} fill={other ? '#f3ece6' : '#eef2f7'} stroke={INK} strokeWidth={0.22 * u} strokeLinejoin="round" />
            {w.pts.map((a, i) => edgeLabel(a, w.pts[(i + 1) % w.pts.length], c, `e${i}`))}
          </g>
        );
      })}
      {d.lines.map((l) => {
        const color = LINES.find((x) => x.id === l.item.kind)!.color;
        const c = d.walls.length ? centroid(d.walls.flatMap((w) => w.pts)) : l.a;
        return (
          <g key={l.id}>
            <line x1={l.a.x} y1={l.a.y} x2={l.b.x} y2={l.b.y} stroke={color} strokeWidth={0.55 * u} strokeLinecap="round" />
            {edgeLabel(l.a, l.b, { x: c.x, y: c.y }, 'l', color)}
          </g>
        );
      })}
      {d.openings.map((o) => {
        const size = Math.min(fs * 0.9, o.w / 4.2, o.h / 2.6);
        const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
        return (
          <g key={o.id}>
            <rect x={o.x} y={o.y} width={o.w} height={o.h} fill="#fff" stroke={INK} strokeWidth={0.3 * u} />
            {text({ x: cx, y: cy - size * 0.6 }, labels[o.item.id] ?? '', { size, bold: true, fill: '#166534' })}
            {text({ x: cx, y: cy + size * 0.6 }, `${o.item.widthIn}" × ${o.item.heightIn}"`, { size: size * 0.85 })}
          </g>
        );
      })}
      {d.walls.map((w) => {
        // Facade tag: sit it in clear wall, above the openings if they crowd the middle.
        const c = centroid(w.pts);
        const hit = d.openings.some((o) => c.x > o.x - 2 * u && c.x < o.x + o.w + 2 * u && c.y > o.y - 2 * u && c.y < o.y + o.h + 2 * u);
        const top = Math.min(...w.pts.map((q) => q.y));
        const p = hit ? { x: c.x, y: Math.max(top + 3 * u, Math.min(...d.openings.map((o) => o.y)) - 2.4 * u) } : c;
        const label = labels[w.id] ?? '';
        const wd = label.length * fs * 0.72 + fs;
        return (
          <g key={'t' + w.id}>
            <rect x={p.x - wd / 2} y={p.y - fs * 0.85} width={wd} height={fs * 1.7} rx={fs * 0.25} fill={w.wall.cladding === 'none' ? '#b45309' : '#1d4ed8'} />
            <text x={p.x} y={p.y} fontSize={fs * 1.05} fill="#fff" fontWeight={700} textAnchor="middle" dominantBaseline="central">{label}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** Plan view of one roof section with eave / rake / ridge / hip lengths. */
export function RoofPlan({ s }: { s: RoofSection }) {
  const oh = s.overhangIn / 12, L = s.lengthFt + 2 * oh, W = s.widthFt + 2 * oh;
  if (!(L > 0 && W > 0)) return null;
  const t = roofSection(s);
  const u = Math.max(L, W * 1.5) / 100, pad = 11 * u, fs = 4.6 * u;
  const lbl = (x: number, y: number, txt: string, rot = 0) => (
    <text x={x} y={y} fontSize={fs} textAnchor="middle" dominantBaseline="middle" fill={INK} stroke="#fff" strokeWidth={fs * 0.25} paintOrder="stroke" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>{txt}</text>
  );
  const f = (ft: number) => ftIn(ft * 12);
  const inner = s.style === 'hip' ? (L >= W ? `M${W / 2} ${W / 2}H${L - W / 2}M0 0L${W / 2} ${W / 2}L0 ${W}M${L} 0L${L - W / 2} ${W / 2}L${L} ${W}` : `M${L / 2} ${L / 2}V${W - L / 2}M0 0L${L / 2} ${L / 2}L${L} 0M0 ${W}L${L / 2} ${W - L / 2}L${L} ${W}`)
    : s.style === 'gable' ? `M0 ${W / 2}H${L}` : '';
  return (
    <svg viewBox={`${-pad} ${-pad} ${L + 2 * pad} ${W + 2 * pad}`} className="rp-svg">
      <rect width={L} height={W} fill="#f3f4f6" stroke={INK} strokeWidth={0.5 * u} />
      <path d={inner} stroke={INK} strokeWidth={0.4 * u} fill="none" />
      {lbl(L / 2, W + 5 * u, `(E) ${f(L)}`)}
      {lbl(-5 * u, W / 2, s.style === 'hip' ? `(E) ${f(W)}` : `(RA) ${f((s.style === 'gable' ? W / 2 : W) * Math.hypot(1, s.pitch / 12))}${s.style === 'gable' ? ' × 2' : ''}`, -90)}
      {t.ridgeFt > 0 && lbl(L / 2, W / 2 - 5 * u, `(RI) ${f(t.ridgeFt)}`)}
      {t.hipFt > 0 && lbl(L / 2, W / 2 + 6 * u, `(H) 4 × ${f(t.hipFt / 4)}`)}
      {lbl(L / 2, -6 * u, `${s.name} — ${s.pitch}/12`)}
    </svg>
  );
}

/** Framing plan of a deck: joists, beams, posts, stairs. */
export function DeckPlan({ d }: { d: Deck }) {
  const W = d.widthFt, D = d.depthFt;
  if (!(W > 0 && D > 0)) return null;
  const u = Math.max(W, D * 1.5) / 100, pad = 10 * u, fs = 3 * u;
  const joists = Math.ceil((W * 12) / d.joistSpacingIn) + 1;
  const beams = [D - Math.min(1.5, D / 6), ...(d.attached ? [] : [Math.min(1.5, D / 6)]), ...(D > 14 ? [D / 2] : [])];
  const posts = Math.ceil(W / COVER.postSpacingFt) + 1;
  const run = (d.stairSteps * 10.5) / 12;
  const sx = (W - d.stairWidthFt) / 2;
  const lbl = (x: number, y: number, txt: string, rot = 0, fill = INK) => (
    <text x={x} y={y} fontSize={fs} textAnchor="middle" dominantBaseline="middle" fill={fill} stroke="#fff" strokeWidth={fs * 0.25} paintOrder="stroke" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>{txt}</text>
  );
  return (
    <svg viewBox={`${-pad} ${-pad} ${W + 2 * pad} ${D + run + 2 * pad}`} className="rp-svg">
      <rect width={W} height={D} fill="#f5efe6" stroke={INK} strokeWidth={0.5 * u} />
      {Array.from({ length: joists }, (_, i) => {
        const x = Math.min(W, (i * d.joistSpacingIn) / 12);
        return <line key={i} x1={x} x2={x} y1={0} y2={D} stroke="#a8a29e" strokeWidth={0.18 * u} />;
      })}
      {beams.map((y, i) => (
        <g key={i}>
          <line x1={0} x2={W} y1={y} y2={y} stroke="#92400e" strokeWidth={0.7 * u} strokeDasharray={`${2 * u} ${1.2 * u}`} />
          {Array.from({ length: posts }, (_, j) => <rect key={j} x={(j * W) / (posts - 1) - 0.9 * u + (j === 0 ? 0.9 * u : j === posts - 1 ? -0.9 * u : 0)} y={y - 0.9 * u} width={1.8 * u} height={1.8 * u} fill="#92400e" />)}
        </g>
      ))}
      {d.attached && <><line x1={-pad * 0.6} x2={W + pad * 0.6} y1={0} y2={0} stroke={INK} strokeWidth={1.4 * u} />{lbl(W / 2, -3.5 * u, 'HOUSE — ledger')}</>}
      {d.stairSteps > 0 && (
        <g>
          <rect x={sx} y={D} width={d.stairWidthFt} height={run} fill="#ede4d6" stroke={INK} strokeWidth={0.35 * u} />
          {Array.from({ length: d.stairSteps - 1 }, (_, i) => <line key={i} x1={sx} x2={sx + d.stairWidthFt} y1={D + ((i + 1) * run) / d.stairSteps} y2={D + ((i + 1) * run) / d.stairSteps} stroke={INK} strokeWidth={0.2 * u} />)}
          {lbl(sx + d.stairWidthFt / 2, D + run + 3 * u, `${d.stairSteps} steps × ${ftIn(d.stairWidthFt * 12)}`)}
        </g>
      )}
      {lbl(W / 2, D / 2, `${Math.round(W * D)} sq ft`, 0, '#92400e')}
      {lbl(W / 2 + (d.stairSteps > 0 ? d.stairWidthFt / 2 + 9 * u : 0), D + 4 * u, ftIn(W * 12))}
      {lbl(W + 4 * u, D / 2, ftIn(D * 12), 90)}
      {lbl(-4 * u, D / 2, `${joists} joists @ ${d.joistSpacingIn}" o.c.`, -90)}
    </svg>
  );
}

// ── Top-down roof diagram: a clean line drawing made from the shapes on the aerial view ──
import type { Aerial } from '../lib/types';
import { ROOF_LINES } from '../lib/types';

function roofBox(a: Aerial) {
  const pts = a.items.flatMap((i) => i.pts ?? []);
  if (!pts.length) return { x: 0, y: 0, w: 1280, h: 1280 };
  const xs = pts.map((q) => q.x), ys = pts.map((q) => q.y);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const pad = Math.max(w, h) * 0.14 + 10;
  return { x: x0 - pad, y: y0 - pad, w: w + 2 * pad, h: h + 2 * pad };
}

export function RoofDiagram({ a, pitch }: { a: Aerial; pitch: number }) {
  const b = roofBox(a);
  const k = Math.max(b.w / 620, b.h / 520); // image pixels per drawn pixel, so strokes and text stay a constant size
  const slope = Math.hypot(1, pitch / 12), diag = Math.hypot(1, pitch / 12 / Math.SQRT2);
  const roofs = a.items.filter((i) => i.type === 'wall' && i.pts);
  const lines = a.items.filter((i): i is Extract<typeof i, { type: 'line' }> => i.type === 'line' && !!i.pts);
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  // A round scale-bar length that fits in about a quarter of the drawing.
  const bar = [5, 10, 20, 25, 50, 100].filter((ft) => ft / a.ftPerPx < b.w * 0.3).pop() ?? 5;
  return (
    <svg className="rp-roofplan" viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`}>
      <defs>
        <pattern id="roof-hatch" width={7 * k} height={7 * k} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2={7 * k} stroke="#d8d3c8" strokeWidth={k} />
        </pattern>
      </defs>
      {roofs.map((r) => <polygon key={r.id} points={r.pts!.map((q) => `${q.x},${q.y}`).join(' ')} fill="url(#roof-hatch)" stroke="#111" strokeWidth={1.2 * k} strokeLinejoin="round" />)}
      {lines.map((l) => {
        const [p0, p1] = l.pts!;
        return <line key={l.id} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={ROOF_LINES.find((x) => x.id === l.kind)?.color ?? '#111'} strokeWidth={3 * k} strokeLinecap="round" />;
      })}
      {lines.map((l) => {
        const [p0, p1] = l.pts!;
        const mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2;
        // Outer edges are labelled outside the roof, inner lines on the line itself.
        const outer = l.kind === 'eave' || l.kind === 'rake';
        const len = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1;
        let nx = -(p1.y - p0.y) / len, ny = (p1.x - p0.x) / len;
        if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
        const off = outer ? 15 * k : 0;
        let ang = (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI;
        if (ang > 90 || ang < -90) ang += 180;
        const ft = l.lengthFt * (l.kind === 'rake' ? slope : l.kind === 'hip' || l.kind === 'valley' ? diag : 1);
        const x = mx + nx * off, y = my + ny * off;
        return <text key={l.id} x={x} y={y} transform={`rotate(${ang} ${x} ${y})`} fontSize={14 * k} strokeWidth={4 * k} textAnchor="middle" dominantBaseline="central" className="rp-roofplan-t">{Math.round(ft)}'</text>;
      })}
      <g transform={`translate(${b.x + b.w - 22 * k} ${b.y + 26 * k}) scale(${k})`}>
        <path d="M0 -16 L6 6 L0 2 L-6 6 Z" fill="#111" />
        <text y="20" fontSize="10" textAnchor="middle" fontWeight="800">N</text>
      </g>
      <g transform={`translate(${b.x + 12 * k} ${b.y + b.h - 14 * k})`}>
        <line x1="0" y1="0" x2={bar / a.ftPerPx} y2="0" stroke="#111" strokeWidth={2 * k} />
        <text x={bar / a.ftPerPx / 2} y={-5 * k} fontSize={9 * k} textAnchor="middle">{bar} ft</text>
      </g>
    </svg>
  );
}

/** Small crop of the aerial photo the diagram was drawn from. */
export function RoofInset({ a, url }: { a: Aerial; url: string }) {
  const b = roofBox(a);
  return (
    <svg className="rp-roofinset" viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`} preserveAspectRatio="xMidYMid slice">
      <image href={url} width={1280} height={1280} />
    </svg>
  );
}
