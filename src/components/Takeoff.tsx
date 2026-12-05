import { Fragment, useMemo, useState } from 'react';
import { LAP, PANEL, SHAKE, SOFFIT, TRIM, WRAP } from '../lib/catalog';
import { summarize } from '../lib/measure';
import { loadPriceBook, savePrice } from '../lib/store';
import { buildTakeoff, toCsv, type TakeLine } from '../lib/takeoff';
import { OPENINGS, uid, type Project, type Settings } from '../lib/types';
import { Card, Field, Num, ftIn, money } from './ui';

function Pick<T extends { id: string; brand: string; name: string }>({ label, list, value, onChange }: { label: string; list: T[]; value: string; onChange: (id: string) => void }) {
  const brands = [...new Set(list.map((x) => x.brand))];
  return (
    <Field label={label}>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {brands.map((b) => <optgroup key={b} label={b}>{list.filter((x) => x.brand === b).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>)}
      </select>
    </Field>
  );
}

const WASTE: [keyof Settings['waste'], string][] = [['siding', 'Siding'], ['trim', 'Trim'], ['soffit', 'Fascia & soffit'], ['wrap', 'House wrap'], ['roofing', 'Roofing'], ['gutter', 'Gutter'], ['decking', 'Decking'], ['masonry', 'Stucco & stone']];

export function usePriced(p: Project) {
  const book = useMemo(loadPriceBook, [p.prices]);
  const lines = useMemo(() => buildTakeoff(p), [p]);
  const priced = lines.map((l) => ({ ...l, price: p.prices[l.key] ?? book[l.key] ?? 0 }));
  return { priced, total: priced.reduce((s, l) => s + l.price * l.qty, 0) };
}

export function Takeoff({ p, update }: { p: Project; update: (p: Project) => void }) {
  const s = p.settings;
  const setS = (patch: Partial<Settings>) => update({ ...p, settings: { ...s, ...patch } });
  const { priced, total } = usePriced(p);
  const groups = [...new Set(priced.map((l) => l.group))];
  const [open, setOpen] = useState(true);

  return (
    <>
      <Card title="Materials & waste" right={<button className="btn ghost" onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show'}</button>}>
        {open && (<>
          <div className="form wide">
            <Pick label="Lap siding" list={LAP} value={s.lapId} onChange={(lapId) => setS({ lapId })} />
            <Pick label="Panel / board & batten" list={PANEL} value={s.panelId} onChange={(panelId) => setS({ panelId })} />
            <Pick label="Shake / shingle" list={SHAKE} value={s.shakeId} onChange={(shakeId) => setS({ shakeId })} />
            <Pick label="Window & door trim, bands" list={TRIM} value={s.openingTrimId} onChange={(openingTrimId) => setS({ openingTrimId })} />
            <Pick label="Corner boards" list={TRIM} value={s.cornerTrimId} onChange={(cornerTrimId) => setS({ cornerTrimId })} />
            <Pick label="Fascia" list={TRIM} value={s.fasciaId} onChange={(fasciaId) => setS({ fasciaId })} />
            <Pick label="Soffit" list={SOFFIT} value={s.soffitId} onChange={(soffitId) => setS({ soffitId })} />
            <Pick label="House wrap" list={WRAP} value={s.wrapId} onChange={(wrapId) => setS({ wrapId })} />
          </div>
          <h4>Waste factor %</h4>
          <div className="form">
            {WASTE.map(([k, name]) => <Field key={k} label={name}><Num value={s.waste[k]} onChange={(v) => setS({ waste: { ...s.waste, [k]: v } })} /></Field>)}
          </div>
          <h4>Details</h4>
          <div className="form">
            <Field label="Eave soffit depth (in)"><Num value={s.eaveSoffitIn} onChange={(v) => setS({ eaveSoffitIn: v })} /></Field>
            <Field label="Rake soffit depth (in)"><Num value={s.rakeSoffitIn} onChange={(v) => setS({ rakeSoffitIn: v })} /></Field>
            <Field label="Gutter size"><select value={s.gutterSize} onChange={(e) => setS({ gutterSize: e.target.value as '5' | '6' })}><option value="5">5" K-style</option><option value="6">6" K-style</option></select></Field>
            <Field label="Downspouts"><Num value={s.downspouts} onChange={(v) => setS({ downspouts: Math.round(v) })} /></Field>
            <Field label="Downspout length (ft)"><Num value={s.downspoutFt} onChange={(v) => setS({ downspoutFt: v })} /></Field>
            <Field label="Gutter miters"><Num value={s.gutterMiters} onChange={(v) => setS({ gutterMiters: Math.round(v) })} /></Field>
          </div>
          <label className="chk"><input type="checkbox" checked={s.deductOpenings} onChange={(e) => setS({ deductOpenings: e.target.checked })} />Deduct windows & doors from siding area</label>
          <label className="chk"><input type="checkbox" checked={s.trimOpenings} onChange={(e) => setS({ trimOpenings: e.target.checked })} />Trim around windows & doors</label>
        </>)}
      </Card>

      {!priced.length && <Card><p className="muted">Nothing to take off yet — measure some walls on the Measure tab.</p></Card>}
      {groups.map((g) => (
        <Card key={g} title={g} right={<b>{money(priced.filter((l) => l.group === g).reduce((t, l) => t + l.price * l.qty, 0))}</b>}>
          {priced.filter((l) => l.group === g).map((l) => (
            <div key={l.key} className="line">
              <div className="grow"><div>{l.name}</div><small className="muted">{l.basis}</small></div>
              <div className="qty"><b>{l.qty.toLocaleString()}</b> {l.unit}</div>
              <label className="price">$<Num value={l.price} onChange={(v) => { savePrice(l.key, v); update({ ...p, prices: { ...p.prices, [l.key]: v } }); }} /></label>
            </div>
          ))}
        </Card>
      ))}

      <Card title="Additional items" right={<button className="btn" onClick={() => update({ ...p, custom: [...p.custom, { id: uid(), name: '', qty: 1, unit: 'ea' }] })}>+ Add</button>}>
        <p className="muted">Anything the measurements can't know — stone corners, pipe boots, vents, mounting blocks.</p>
        {p.custom.map((c) => {
          const set = (patch: Partial<typeof c>) => update({ ...p, custom: p.custom.map((x) => (x.id === c.id ? { ...c, ...patch } : x)) });
          return (
            <div key={c.id} className="item">
              <input className="grow" placeholder="Item" value={c.name} onChange={(e) => set({ name: e.target.value })} />
              <Num className="sm" value={c.qty} onChange={(qty) => set({ qty })} />
              <input className="sm" value={c.unit} onChange={(e) => set({ unit: e.target.value })} />
              <button className="x" onClick={() => update({ ...p, custom: p.custom.filter((x) => x.id !== c.id) })}>×</button>
            </div>
          );
        })}
      </Card>
      <div className="total">Material total <b>{money(total)}</b></div>
    </>
  );
}

function orderText(p: Project, lines: (TakeLine & { price: number })[]) {
  const m = summarize(p);
  const out: (string | null)[] = [`MATERIAL ORDER — GS Exterior Experts`, `Job: ${p.name}`, p.customer ? `Customer: ${p.customer}` : null, p.address ? `Deliver to: ${p.address}` : null, p.orderNotes ? `Notes: ${p.orderNotes}` : null];
  let g = '';
  for (const l of lines) {
    if (l.group !== g) out.push('', (g = l.group).toUpperCase());
    out.push(`  ${l.qty} ${l.unit} — ${l.name}`);
  }
  if (m.openings.length) {
    out.push('', 'WINDOW & DOOR SCHEDULE (measured opening sizes — field verify before ordering units)');
    m.openings.forEach((o) => out.push(`  ${o.qty} × ${OPENINGS.find((k) => k.id === o.kind)!.name} ${o.widthIn}" × ${o.heightIn}" — ${o.elevation}`));
  }
  return out.filter((x) => x !== null).join('\n');
}

export function Order({ p, update }: { p: Project; update: (p: Project) => void }) {
  const { priced, total } = usePriced(p);
  const m = summarize(p);
  const text = orderText(p, priced);
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([toCsv(priced)], { type: 'text/csv' }));
    a.download = `${p.name.replace(/[^\w-]+/g, '_') || 'takeoff'}.csv`;
    a.click();
  };
  const subject = `Material order — ${p.name}`;
  const [copied, setCopied] = useState(false);
  return (
    <>
      <Card title="Order details">
        <div className="form wide no-print">
          <Field label="Customer"><input value={p.customer} onChange={(e) => update({ ...p, customer: e.target.value })} /></Field>
          <Field label="Delivery address"><input value={p.address} onChange={(e) => update({ ...p, address: e.target.value })} /></Field>
          <Field label="Supplier"><input value={p.supplier} onChange={(e) => update({ ...p, supplier: e.target.value })} /></Field>
          <Field label="Supplier email"><input type="email" value={p.supplierEmail} onChange={(e) => update({ ...p, supplierEmail: e.target.value })} /></Field>
          <Field label="Notes (color, texture, delivery date)"><textarea rows={2} value={p.orderNotes} onChange={(e) => update({ ...p, orderNotes: e.target.value })} /></Field>
        </div>
        <div className="row wrap no-print">
          <a className="btn primary" href={`mailto:${p.supplierEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`}>Email order</a>
          {'share' in navigator && <button className="btn" onClick={() => navigator.share({ title: subject, text }).catch(() => {})}>Share</button>}
          <button className="btn" onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {})}>{copied ? 'Copied ✓' : 'Copy order'}</button>
          <button className="btn" onClick={download}>Download CSV</button>
          <button className="btn" onClick={() => window.print()}>Print / PDF</button>
        </div>
      </Card>

      <Card title={`Material list — ${p.name}`} right={<b>{money(total)}</b>}>
        <table className="tbl">
          <thead><tr><th>Item</th><th>Qty</th><th>Unit</th><th>Ext.</th></tr></thead>
          <tbody>
            {priced.map((l, i) => (
              <Fragment key={l.key}>
                {(i === 0 || priced[i - 1].group !== l.group) && <tr className="grp"><td colSpan={4}>{l.group}</td></tr>}
                <tr><td>{l.name}</td><td>{l.qty.toLocaleString()}</td><td>{l.unit}</td><td>{l.price ? money(l.price * l.qty) : '—'}</td></tr>
              </Fragment>
            ))}
          </tbody>
        </table>
        {!priced.length && <p className="muted">No materials yet.</p>}
      </Card>

      {m.openings.length > 0 && (
        <Card title="Window & door schedule">
          <table className="tbl">
            <thead><tr><th>Type</th><th>Size (W × H)</th><th>Qty</th><th>Elevation</th></tr></thead>
            <tbody>{m.openings.map((o) => <tr key={o.id}><td>{OPENINGS.find((k) => k.id === o.kind)!.name}</td><td>{ftIn(o.widthIn)} × {ftIn(o.heightIn)} ({o.widthIn}" × {o.heightIn}")</td><td>{o.qty}</td><td>{o.elevation}</td></tr>)}</tbody>
          </table>
          <p className="muted">Sizes are measured openings from photos or field entry. Tape every opening before ordering window or door units.</p>
        </Card>
      )}
    </>
  );
}
