import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { LAP, SHAKE, SOFFIT, TRIM, WRAP, byId, PANEL } from '../lib/catalog';
import { summarize } from '../lib/measure';
import { buildReport, elevationDrawing, roofFacets } from '../lib/report';
import { saveBrand, usePhotoUrls } from '../lib/store';
import { IMAGERY_CREDIT } from '../lib/aerial';
import { aerialRoof } from '../lib/measure';
import { deckLines } from '../lib/takeoff';
import { CLADDINGS, lineInfo, OPENINGS, ROOF_LINES, type Brand, type Project, type Swatch } from '../lib/types';
import { DeckPlan, ElevationSvg, RoofPlan, type DesignSpec } from './ReportDrawings';
import { usePriced } from './Takeoff';
import { Card, Field, ftIn, money, n0, n1 } from './ui';

const f = (ft: number) => (ft > 0 ? ftIn(ft * 12) : '—');
const sf = (a: number) => (a > 0 ? `${n0(a)} ft²` : '—');
const chunk = <T,>(a: T[], n: number): T[][] => (a.length ? Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n)) : []);

function T({ head, rows, foot, title }: { head: ReactNode[]; rows: ReactNode[][]; foot?: ReactNode[]; title?: string }) {
  return (
    <div className="rp-t">
      {title && <h5>{title}</h5>}
      <table>
        <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}
          {foot && <tr className="foot">{foot.map((c, j) => <td key={j}>{c}</td>)}</tr>}
        </tbody>
      </table>
    </div>
  );
}

function ColorPick({ label, v, set }: { label: string; v: Swatch; set: (s: Swatch) => void }) {
  return (
    <Field label={label}>
      <div className="row">
        <input type="color" className="swatch" value={v.hex} onChange={(e) => set({ ...v, hex: e.target.value })} />
        <input value={v.name} placeholder="Color name" onChange={(e) => set({ ...v, name: e.target.value })} />
      </div>
    </Field>
  );
}

function BrandForm({ brand, setBrand }: { brand: Brand; setBrand: (b: Brand) => void }) {
  const set = (patch: Partial<Brand>) => {
    const n = { ...brand, ...patch };
    saveBrand(n);
    setBrand(n);
  };
  const file = useRef<HTMLInputElement>(null);
  const loadLogo = async (fl: File) => {
    const bmp = await createImageBitmap(fl);
    const k = Math.min(1, 640 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    const logo = c.toDataURL('image/png');
    set({ logo, logoReversed: logo });
  };
  const txt = (k: keyof Brand, label: string) => <Field label={label}><input value={brand[k]} onChange={(e) => set({ [k]: e.target.value })} /></Field>;
  return (
    <>
      <div className="row">
        <img className="logo-prev" src={brand.logo} alt="Logo" />
        <button className="btn" onClick={() => file.current?.click()}>Change logo</button>
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && loadLogo(e.target.files[0])} />
        <Field label="Primary"><input type="color" className="swatch" value={brand.color} onChange={(e) => set({ color: e.target.value })} /></Field>
        <Field label="Accent"><input type="color" className="swatch" value={brand.accent} onChange={(e) => set({ accent: e.target.value })} /></Field>
      </div>
      <div className="form wide">
        {txt('company', 'Company name')}{txt('tagline', 'Tagline')}{txt('phone', 'Phone')}{txt('email', 'Email')}{txt('website', 'Website')}{txt('license', 'License #')}{txt('preparedBy', 'Prepared by')}
      </div>
    </>
  );
}

export function Report({ p, update, brand, setBrand }: { p: Project; update: (p: Project) => void; brand: Brand; setBrand: (b: Brand) => void }) {
  const m = useMemo(() => summarize(p), [p]);
  const r = useMemo(() => buildReport(p), [p]);
  const { priced, total } = usePriced(p);
  const [showBrand, setShowBrand] = useState(false);
  const [prices, setPrices] = useState(false);
  const elevs = p.elevations.filter((e) => e.include);
  const photoIds = [...elevs.map((e) => e.photoId), ...p.extraPhotos.map((x) => x.photoId), p.aerial?.photoId].filter((x): x is string => !!x);
  const urls = usePhotoUrls(photoIds);
  const s = p.settings;
  const spec: DesignSpec = { design: p.design, lapExposureIn: byId(LAP, s.lapId).exposureIn, shakeExposureIn: byId(SHAKE, s.shakeId).exposureIn, trimIn: byId(TRIM, s.openingTrimId).widthIn, cornerIn: byId(TRIM, s.cornerTrimId).widthIn, fasciaIn: byId(TRIM, s.fasciaId).widthIn };
  const drawings = useMemo(() => elevs.map((e) => ({ e, d: elevationDrawing(e) })), [p.elevations]); // eslint-disable-line react-hooks/exhaustive-deps
  const setDesign = (patch: Partial<Project['design']>) => update({ ...p, design: { ...p.design, ...patch } });

  // Scale the fixed-size pages to the screen.
  const wrap = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0.34);
  useEffect(() => {
    const el = wrap.current!;
    const ro = new ResizeObserver(() => setZoom(el.clientWidth / 1056));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const date = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  const pages: { section: string; body: ReactNode }[] = [];
  const cover = elevs.find((e) => e.photoId && urls[e.photoId]);

  // ── Summary ──
  const both = (label: string, a: ReactNode, b: ReactNode) => [label, a, b];
  const soffitE = (m.eaveFt * s.eaveSoffitIn) / 12, soffitR = (m.rakeFt * s.rakeSoffitIn) / 12;
  pages.push({
    section: 'Summary',
    body: (
      <div className="rp-cols">
        <div>
          <T head={['Areas', 'Siding', 'Other']} rows={[both('Facades (net of openings)', sf(r.siding.facades), sf(r.other.facades)), both('Openings', sf(r.siding.openingsArea), sf(r.other.openingsArea))]}
            foot={both('Total', sf(r.siding.facades + r.siding.openingsArea), sf(r.other.facades + r.other.openingsArea))} />
          <T head={['Openings', 'Siding', 'Other']} rows={[both('Quantity', r.siding.qty || '—', r.other.qty || '—'), both('Tops length', f(r.siding.topsFt), f(r.other.topsFt)), both('Sills length', f(r.siding.sillsFt), f(r.other.sillsFt)), both('Sides length', f(r.siding.sidesFt), f(r.other.sidesFt))]}
            foot={both('Total perimeter', f(r.siding.topsFt + r.siding.sillsFt + r.siding.sidesFt), f(r.other.topsFt + r.other.sillsFt + r.other.sidesFt))} />
          <T head={['Corners', 'Qty', 'Length']} rows={[['Inside', r.lines.insideCorner.qty || '—', f(r.lines.insideCorner.ft)], ['Outside', r.lines.outsideCorner.qty || '—', f(r.lines.outsideCorner.ft)]]} />
          <T head={['Trim', 'Siding', 'Other']} rows={[both('Level starter', f(r.siding.starterFt), f(r.other.starterFt)), both('Band / frieze', f(r.lines.band.ft), '—')]} />
        </div>
        <div>
          <T head={['Roofline', 'Length', 'Soffit depth', 'Soffit area']} rows={[['Eaves fascia', f(m.eaveFt), `${s.eaveSoffitIn}"`, sf(soffitE)], ['Rakes fascia', f(m.rakeFt), `${s.rakeSoffitIn}"`, sf(soffitR)], ['Gutters', f(m.gutterFt), '—', '—']]}
            foot={['Total', f(m.eaveFt + m.rakeFt), '', sf(soffitE + soffitR)]} />
          <T title="Siding waste totals" head={['', ...r.waste.pcts.map((x) => (x ? `+${x}%` : 'Zero waste'))]}
            rows={r.waste.rows.map((w) => [w.name, ...r.waste.pcts.map((x) => { const a = w.base * (1 + x / 100); return a > 0 ? `${n0(a)} ft² · ${n1(a / 100)} sq` : '—'; })])} />
          <T head={['By material', 'Net area', 'Facades']} rows={CLADDINGS.filter((c) => m.byCladding[c.id].gross > 0).map((c) => [c.name, sf(m.byCladding[c.id].net), r.facades.filter((x) => x.wall.cladding === c.id).length])} />
          {(m.roof.areaSqFt > 0 || m.deckArea > 0) && <T head={['Also in this report', '']} rows={[...(m.roof.areaSqFt > 0 ? [['Roof', `${n0(m.roof.areaSqFt)} ft² · ${n1(m.roof.areaSqFt / 100)} squares`]] : []), ...(m.deckArea > 0 ? [['Decks', `${p.decks.length} · ${n0(m.deckArea)} ft²`]] : [])]} />}
        </div>
      </div>
    ),
  });

  // ── Roof ──
  if (m.roof.areaSqFt > 0) {
    const air = aerialRoof(p);
    const facets = [...roofFacets(p.roof), ...(air.areaSqFt > 0 ? [{ label: 'Top-down', section: 'Aerial view', areaSqFt: air.areaSqFt, pitch: air.pitch }] : [])];
    const pitches = [...new Set(facets.map((x) => x.pitch))].sort((a, b) => a - b);
    pages.push({
      section: 'Roof',
      body: (
        <div className="rp-cols">
          <div>
            <T head={['Roof', 'Total']} rows={[['Roof area', `${n0(m.roof.areaSqFt)} ft²`], ['Facets', facets.length], ['Ridges', f(m.roof.ridgeFt)], ['Hips', f(m.roof.hipFt)], ['Valleys', f(m.roof.valleyFt)], ['Rakes', f(m.roof.rakeFt)], ['Eaves', f(m.roof.eaveFt)], ['Drip edge / perimeter', f(m.roof.eaveFt + m.roof.rakeFt)]]} />
            <T head={['Roof pitch', 'Area', 'Percentage']} rows={pitches.map((pt) => { const a = facets.filter((x) => x.pitch === pt).reduce((t, x) => t + x.areaSqFt, 0); return [`${pt} / 12`, sf(a), `${n1((a / m.roof.areaSqFt) * 100)}%`]; })} />
            <T title="Waste factor" head={['', 'Zero', '+5%', '+10%', '+15%', '+20%']} rows={[['Area', ...[0, 5, 10, 15, 20].map((x) => `${n0(m.roof.areaSqFt * (1 + x / 100))} ft²`)], ['Squares', ...[0, 5, 10, 15, 20].map((x) => n1((m.roof.areaSqFt * (1 + x / 100)) / 100))]]} />
          </div>
          <div>
            <div className="rp-plans">{p.roof.map((sec) => <RoofPlan key={sec.id} s={sec} />)}</div>
            <T head={['Facet', 'Section', 'Area', 'Pitch']} rows={facets.slice(0, 12).map((x) => [x.label, x.section, sf(x.areaSqFt), `${x.pitch}/12`])} />
          </div>
        </div>
      ),
    });
  }

  // ── Top-down view ──
  if (p.aerial?.photoId && urls[p.aerial.photoId]) {
    const a = p.aerial, air = aerialRoof(p), k = 1280 / 620;
    pages.push({
      section: 'Top-down view',
      body: (
        <div className="rp-cols">
          <div>
            <svg className="rp-aerial" viewBox="0 0 1280 1280">
              <image href={urls[a.photoId!]} width={1280} height={1280} />
              {a.items.map((it) => {
                if (!it.pts) return null;
                if (it.type === 'wall') return <polygon key={it.id} points={it.pts.map((q) => `${q.x},${q.y}`).join(' ')} fill="#facc15" fillOpacity={0.12} stroke="#facc15" strokeWidth={2 * k} />;
                if (it.type !== 'line') return null;
                const [q0, q1] = it.pts;
                return (
                  <g key={it.id}>
                    <line x1={q0.x} y1={q0.y} x2={q1.x} y2={q1.y} stroke={lineInfo(it.kind).color} strokeWidth={3 * k} strokeLinecap="round" />
                    <text x={(q0.x + q1.x) / 2} y={(q0.y + q1.y) / 2} fontSize={11 * k} textAnchor="middle" className="rp-aerial-t" strokeWidth={3 * k}>{Math.round(it.lengthFt)}'</text>
                  </g>
                );
              })}
            </svg>
            <small className="rp-note">{IMAGERY_CREDIT}. North is up. Lengths on the image are flat (plan) distances.</small>
          </div>
          <div>
            <T head={['From above', 'Total']} rows={[['Roof footprint (flat)', sf(air.planSqFt)], ['Footprint perimeter', f(air.perimeterFt)], ['Pitch used', `${air.pitch} / 12`], ['Roof area on the slope', sf(air.areaSqFt)], ['Squares', n1(air.areaSqFt / 100)]]} />
            <T head={['Roof lines (on the slope)', 'Qty', 'Length']} rows={ROOF_LINES.map((l) => { const list = a.items.filter((i) => i.type === 'line' && i.kind === l.id); const key = (l.id + 'Ft') as 'eaveFt' | 'rakeFt' | 'ridgeFt' | 'hipFt' | 'valleyFt'; return [l.name, list.length || '—', list.length ? f(air[key]) : '—']; })} />
            <div className="rp-legend">{ROOF_LINES.map((l) => <span key={l.id}><i style={{ background: l.color }} />{l.name}</span>)}</div>
          </div>
        </div>
      ),
    });
  }

  // ── Elevations ──
  for (const { e, d } of drawings) {
    const rows = r.perElevation.find((x) => x.name === e.name)?.rows.filter((x) => e.items.includes(x.wall)) ?? [];
    if (!d && !rows.length) continue;
    pages.push({
      section: e.name,
      body: (
        <div className="rp-elev">
          <div className="rp-draw">{d ? <ElevationSvg d={d} labels={r.labels} mode="measure" spec={spec} uidKey={e.id} /> : <p className="rp-note">Nothing drawn for this elevation yet.</p>}</div>
          <div className="rp-side">
            {e.photoId && urls[e.photoId] && <img src={urls[e.photoId]} alt="" />}
            <T head={['Facade', 'Material', 'Net area', 'Openings']} rows={rows.slice(0, 9).map((x) => [x.label, CLADDINGS.find((c) => c.id === x.wall.cladding)!.name.split(' (')[0], sf(x.net), x.openings.reduce((t, o) => t + o.qty, 0) || '—'])}
              foot={['Total', '', sf(rows.reduce((t, x) => t + x.net, 0)), rows.reduce((t, x) => t + x.openings.reduce((q, o) => q + o.qty, 0), 0) || '—']} />
            {d?.schematic && <p className="rp-note">Schematic: sizes are as entered in the field; positions are illustrative.</p>}
            <p className="rp-key"><i style={{ background: '#dc2626' }} />Eave <i style={{ background: '#ea580c' }} />Rake <i style={{ background: '#16a34a' }} />Outside corner <i style={{ background: '#0891b2' }} />Inside corner <i style={{ background: '#db2777' }} />Band</p>
          </div>
        </div>
      ),
    });
  }

  // ── Facades ──
  chunk(r.facades, 32).forEach((part, i) =>
    pages.push({
      section: 'Facades' + (i ? ' (cont.)' : ''),
      body: (
        <div className="rp-cols">
          {chunk(part, 16).map((half, j) => (
            <T key={j} head={['Facade', 'Elevation', 'Net area', 'Openings', ...r.waste.pcts.filter((x) => x).map((x) => `+${x}%`)]}
              rows={half.map((x) => [x.label, x.elevation, sf(x.net), x.openings.reduce((t, o) => t + o.qty, 0) || '—', ...r.waste.pcts.filter((w) => w).map((w) => sf(x.net * (1 + w / 100)))])} />
          ))}
        </div>
      ),
    })
  );

  // ── Openings ──
  chunk(r.openings, 30).forEach((part, i) =>
    pages.push({
      section: 'Openings' + (i ? ' (cont.)' : ''),
      body: (
        <>
          <div className="rp-cols">
            {chunk(part, 15).map((half, j) => (
              <T key={j} head={['Opening', 'Type', 'Width × Height', 'United in.', 'Qty', 'Area', 'Facade']}
                rows={half.map((o) => [o.label, OPENINGS.find((k) => k.id === o.item.kind)!.name, `${o.item.widthIn}" × ${o.item.heightIn}"`, `${o.unitedIn}"`, o.item.qty, sf(o.areaEach * o.item.qty), o.facade])} />
            ))}
          </div>
          <p className="rp-note">Sizes are measured openings. Field-verify every opening before ordering window or door units.</p>
        </>
      ),
    })
  );

  // ── Design ──
  const drawn = drawings.filter((x) => x.d);
  if (drawn.length) {
    chunk(drawn, 4).forEach((part, i) =>
      pages.push({
        section: 'Design' + (i ? ' (cont.)' : ''),
        body: (
          <div className="rp-design">
            <div className={'rp-renders n' + part.length}>{part.map(({ e, d }) => <figure key={e.id}><ElevationSvg d={d!} labels={r.labels} mode="design" spec={spec} uidKey={'d' + e.id} /><figcaption>{e.name}</figcaption></figure>)}</div>
            {i === 0 && (
              <div className="rp-sel">
                {([['Body', p.design.body], ['Accent', p.design.accent], ['Trim', p.design.trim]] as [string, Swatch][]).map(([k, c]) => <div key={k} className="rp-chip"><i style={{ background: c.hex }} /><div><b>{k}</b><span>{c.name}</span></div></div>)}
                <div className="rp-prod">
                  {m.byCladding.lap.gross > 0 && <span><b>Lap:</b> {byId(LAP, s.lapId).name}</span>}
                  {m.byCladding.panel.gross + m.byCladding.bnb.gross > 0 && <span><b>Panel:</b> {byId(PANEL, s.panelId).name}</span>}
                  {m.byCladding.shake.gross > 0 && <span><b>Shake:</b> {byId(SHAKE, s.shakeId).name}</span>}
                  <span><b>Trim:</b> {byId(TRIM, s.openingTrimId).name}</span>
                  <span><b>Fascia:</b> {byId(TRIM, s.fasciaId).name}</span>
                  <span><b>Soffit:</b> {byId(SOFFIT, s.soffitId).name}</span>
                  <span><b>Weather barrier:</b> {byId(WRAP, s.wrapId).name}</span>
                  {p.design.notes && <span><b>Notes:</b> {p.design.notes}</span>}
                </div>
              </div>
            )}
            <p className="rp-note">Renderings are drawn to scale from the measured elevations to show layout, profile and color placement. Colors on screen and in print are approximate — confirm with manufacturer samples.</p>
          </div>
        ),
      })
    );
  }

  // ── Decks ──
  for (const d of p.decks) {
    if (!(d.widthFt > 0 && d.depthFt > 0)) continue;
    const lines = deckLines(d, s.waste.decking);
    pages.push({
      section: d.name,
      body: (
        <div className="rp-elev">
          <div className="rp-draw"><DeckPlan d={d} /></div>
          <div className="rp-side wide">
            <T head={['Deck', '']} rows={[['Size', `${ftIn(d.widthFt * 12)} × ${ftIn(d.depthFt * 12)}`], ['Area', sf(d.widthFt * d.depthFt)], ['Height off grade', ftIn(d.heightFt * 12)], ['Open perimeter', f(d.widthFt + 2 * d.depthFt + (d.attached ? 0 : d.widthFt))], ['Railing', f(d.railingFt)], ['Stairs', d.stairSteps ? `${d.stairSteps} steps × ${ftIn(d.stairWidthFt * 12)}` : '—'], ['Framing', `${d.attached ? 'Attached (ledger)' : 'Freestanding'}, joists ${d.joistSpacingIn}" o.c.`]]} />
            <T title={`Materials (+${s.waste.decking}% waste on decking)`} head={['Item', 'Qty']} rows={lines.slice(0, 16).map((l) => [l.name, `${l.qty} ${l.unit}`])} />
            <p className="rp-note">Preliminary framing layout. Confirm spans, footings and guard requirements against local code.</p>
          </div>
        </div>
      ),
    });
  }

  // ── Materials ──
  chunk(priced, 44).forEach((part, i) =>
    pages.push({
      section: 'Material takeoff' + (i ? ' (cont.)' : ''),
      body: (
        <>
          <div className="rp-cols">
            {chunk(part, 22).map((half, j) => (
              <T key={j} head={['Item', 'Qty', 'Unit', ...(prices ? ['Ext.'] : [])]}
                rows={half.map((l) => [<><small>{l.group}</small>{l.name}</>, l.qty.toLocaleString(), l.unit, ...(prices ? [l.price ? money(l.price * l.qty) : '—'] : [])])} />
            ))}
          </div>
          {prices && i === 0 && <p className="rp-note"><b>Material total: {money(total)}</b></p>}
        </>
      ),
    })
  );

  // ── Photos ──
  const shots = [...elevs.filter((e) => e.photoId).map((e) => ({ id: e.photoId!, label: e.name })), ...p.extraPhotos.map((x) => ({ id: x.photoId, label: x.label }))].filter((x) => urls[x.id]);
  chunk(shots, 6).forEach((part, i) =>
    pages.push({ section: 'Photos' + (i ? ' (cont.)' : ''), body: <div className="rp-photos">{part.map((x) => <figure key={x.id}><img src={urls[x.id]} alt="" /><figcaption>{x.label}</figcaption></figure>)}</div> })
  );

  const contact = [brand.phone, brand.email, brand.website, brand.license && `Lic. ${brand.license}`].filter(Boolean).join('  ·  ');
  const style = { '--z': zoom, '--brand': brand.color, '--accent': brand.accent } as React.CSSProperties;

  return (
    <>
      <div className="no-print"><Card title="Report">
        <div className="col" style={{ alignItems: 'stretch' }}>
          <div className="form wide">
            <Field label="Property address"><input value={p.address} onChange={(e) => update({ ...p, address: e.target.value })} /></Field>
            <Field label="Customer"><input value={p.customer} onChange={(e) => update({ ...p, customer: e.target.value })} /></Field>
            <ColorPick label="Body color" v={p.design.body} set={(body) => setDesign({ body })} />
            <ColorPick label="Accent color (shake, panel, board & batten)" v={p.design.accent} set={(accent) => setDesign({ accent })} />
            <ColorPick label="Trim color" v={p.design.trim} set={(trim) => setDesign({ trim })} />
            <Field label="Design notes"><input value={p.design.notes} onChange={(e) => setDesign({ notes: e.target.value })} /></Field>
          </div>
          <div className="row wrap">
            <button className="btn primary" onClick={() => window.print()}>Print / Save PDF</button>
            <label className="chk"><input type="checkbox" checked={prices} onChange={(e) => setPrices(e.target.checked)} />Show prices</label>
            <button className="btn" onClick={() => setShowBrand(!showBrand)}>{showBrand ? 'Hide branding' : 'Company branding'}</button>
          </div>
          {showBrand && <BrandForm brand={brand} setBrand={setBrand} />}
          <small className="muted">{pages.length + 1} pages · choose Landscape when printing.</small>
        </div>
      </Card></div>

      <div ref={wrap} className="rp" style={style}>
        <div className="rp-page rp-cover">
          <div className="rp-cover-l">
            <img className="rp-logo" src={brand.logo} alt={brand.company} />
            <h1>Exterior Measurement Report</h1>
            <h2>{p.address || p.name}</h2>
            {p.customer && <p>Prepared for {p.customer}</p>}
            <p>{date}{brand.preparedBy && ` · Prepared by ${brand.preparedBy}`}</p>
            <div className="rp-cover-stats">
              <div><b>{n0(r.siding.facades)}</b><span>ft² siding</span></div>
              <div><b>{r.siding.qty + r.other.qty}</b><span>openings</span></div>
              {m.roof.areaSqFt > 0 && <div><b>{n1(m.roof.areaSqFt / 100)}</b><span>roof squares</span></div>}
              {m.deckArea > 0 && <div><b>{n0(m.deckArea)}</b><span>ft² deck</span></div>}
            </div>
            <footer><b>{brand.company}</b>{brand.tagline && <span>{brand.tagline}</span>}<span>{contact}</span></footer>
          </div>
          <div className="rp-cover-r" style={cover ? { backgroundImage: `url(${urls[cover.photoId!]})` } : undefined} />
        </div>
        {pages.map((pg, i) => (
          <div key={i} className="rp-page">
            <header><img src={brand.logo} alt="" /><b>Exterior Measurement Report</b><div><strong>{p.address || p.name}</strong><span>{pg.section.toUpperCase()}</span></div></header>
            <div className="rp-body">{pg.body}</div>
            <footer><span><b>{brand.company}</b>{contact && `  ·  ${contact}`}</span><span>Measurements are derived from photos and field entry and should be verified before ordering.</span><span>{date} · Page {i + 2}</span></footer>
          </div>
        ))}
      </div>
    </>
  );
}
