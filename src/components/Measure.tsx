import { aerialRoof, jobPitch, roofSection, summarize, wallArea } from '../lib/measure';
import { CLADDINGS, LINES, OPENINGS, uid, type Cladding, type Deck, type Elevation, type Item, type LineKind, type OpeningKind, type Project, type RoofSection } from '../lib/types';
import { Card, Field, Num, n0, n1 } from './ui';

function ItemRow({ it, set, del }: { it: Item; set: (i: Item) => void; del: () => void }) {
  const src = it.pts ? (it.manual ? 'edited' : 'photo') : 'typed';
  return (
    <div className="item">
      {it.type === 'wall' && (<>
        <span className="tag">{it.shape === 'gable' ? 'Gable' : 'Wall'}</span>
        <Num className="sm" value={it.widthFt} onChange={(v) => set({ ...it, manual: true, widthFt: v, areaSqFt: wallArea({ ...it, widthFt: v }) })} /><i>ft W ×</i>
        <Num className="sm" value={it.heightFt} onChange={(v) => set({ ...it, manual: true, heightFt: v, areaSqFt: wallArea({ ...it, heightFt: v }) })} /><i>ft H</i>
        <b>{n0(it.areaSqFt)} sf</b>
        <select value={it.cladding} onChange={(e) => set({ ...it, cladding: e.target.value as Cladding })}>{CLADDINGS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      </>)}
      {it.type === 'opening' && (<>
        <select value={it.kind} onChange={(e) => set({ ...it, kind: e.target.value as OpeningKind })}>{OPENINGS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <Num className="sm" value={it.widthIn} onChange={(v) => set({ ...it, manual: true, widthIn: v })} /><i>in W ×</i>
        <Num className="sm" value={it.heightIn} onChange={(v) => set({ ...it, manual: true, heightIn: v })} /><i>in H · qty</i>
        <Num className="xs" value={it.qty} onChange={(v) => set({ ...it, qty: Math.max(1, Math.round(v)) })} />
      </>)}
      {it.type === 'line' && (<>
        <select value={it.kind} onChange={(e) => set({ ...it, kind: e.target.value as LineKind })}>{LINES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <Num className="sm" value={it.lengthFt} onChange={(v) => set({ ...it, manual: true, lengthFt: v })} /><i>ft</i>
        {it.pitch ? <span className="tag">{it.pitch}/12</span> : null}
        {it.kind === 'eave' && <label className="chk"><input type="checkbox" checked={it.gutter !== false} onChange={(e) => set({ ...it, gutter: e.target.checked })} />gutter</label>}
      </>)}
      <span className={'src ' + src}>{src}</span>
      <button className="x" onClick={del} aria-label="Delete">×</button>
    </div>
  );
}

export function Measure({ p, update, openEditor }: { p: Project; update: (p: Project) => void; openEditor: (id: string) => void }) {
  const m = summarize(p);
  const setElev = (e: Elevation) => update({ ...p, elevations: p.elevations.map((x) => (x.id === e.id ? e : x)) });
  const addTo = (e: Elevation, it: Item) => setElev({ ...e, items: [...e.items, it] });
  const setRoof = (r: RoofSection) => update({ ...p, roof: p.roof.map((x) => (x.id === r.id ? r : x)) });
  const setDeck = (d: Deck) => update({ ...p, decks: p.decks.map((x) => (x.id === d.id ? d : x)) });
  const setS = (patch: Partial<Project['settings']>) => update({ ...p, settings: { ...p.settings, ...patch } });

  return (
    <>
      <Card title="Whole-house totals">
        <div className="stats">
          <div><b>{n0(m.wallNet)}</b><span>sq ft siding (net)</span></div>
          <div><b>{n0(m.wallGross)}</b><span>sq ft walls (gross)</span></div>
          <div><b>{m.openingCount}</b><span>openings · {n0(m.openingsArea)} sf</span></div>
          <div><b>{n0(m.openingTrimFt)}</b><span>LF opening trim</span></div>
          <div><b>{n0(m.outsideCornerFt)}</b><span>LF outside corner</span></div>
          <div><b>{n0(m.insideCornerFt)}</b><span>LF inside corner</span></div>
          <div><b>{n0(m.eaveFt)}</b><span>LF eave</span></div>
          <div><b>{n0(m.rakeFt)}</b><span>LF rake</span></div>
          <div><b>{n0(m.eaveFt + m.rakeFt)}</b><span>LF fascia</span></div>
          <div><b>{n0((m.eaveFt * p.settings.eaveSoffitIn + m.rakeFt * p.settings.rakeSoffitIn) / 12)}</b><span>sq ft soffit</span></div>
          <div><b>{n0(m.gutterFt)}</b><span>LF gutter</span></div>
          <div><b>{n1(m.roof.areaSqFt / 100)}</b><span>roof squares</span></div>
          <div><b>{n0(m.deckArea)}</b><span>sq ft deck</span></div>
        </div>
        <div className="by">
          {CLADDINGS.filter((c) => m.byCladding[c.id].gross > 0).map((c) => (
            <span key={c.id}><i style={{ background: c.color }} />{c.name}: <b>{n0(m.byCladding[c.id].net)} sf</b></span>
          ))}
        </div>
      </Card>

      {p.elevations.map((e) => {
        const t = m.perElevation.find((x) => x.id === e.id);
        return (
          <Card key={e.id} title={e.name}
            right={<label className="chk"><input type="checkbox" checked={e.include} onChange={(ev) => setElev({ ...e, include: ev.target.checked })} />in takeoff</label>}>
            <div className="row between">
              <small className="muted">{t ? `${n0(t.gross)} sf gross · ${n0(t.net)} sf net · ${t.openings} openings` : 'Not included in totals'}</small>
              {e.photoId && <button className="btn" onClick={() => openEditor(e.id)}>{e.calibration ? 'Open photo' : 'Set scale on photo'}</button>}
            </div>
            {e.items.map((it) => (
              <ItemRow key={it.id} it={it} set={(n) => setElev({ ...e, items: e.items.map((x) => (x.id === it.id ? n : x)) })} del={() => setElev({ ...e, items: e.items.filter((x) => x.id !== it.id) })} />
            ))}
            {!e.items.length && <p className="muted">Nothing measured yet. Trace it on the photo, or type sizes in below.</p>}
            <div className="chips wrap">
              <button className="chip" onClick={() => addTo(e, { id: uid(), type: 'wall', shape: 'wall', cladding: 'lap', widthFt: 0, heightFt: 0, areaSqFt: 0 })}>+ Wall</button>
              <button className="chip" onClick={() => addTo(e, { id: uid(), type: 'wall', shape: 'gable', cladding: 'lap', widthFt: 0, heightFt: 0, areaSqFt: 0 })}>+ Gable</button>
              <button className="chip" onClick={() => addTo(e, { id: uid(), type: 'opening', kind: 'window', widthIn: 36, heightIn: 60, qty: 1 })}>+ Window</button>
              <button className="chip" onClick={() => addTo(e, { id: uid(), type: 'opening', kind: 'door', widthIn: 36, heightIn: 80, qty: 1 })}>+ Door</button>
              <button className="chip" onClick={() => addTo(e, { id: uid(), type: 'opening', kind: 'garage', widthIn: 192, heightIn: 84, qty: 1 })}>+ Garage door</button>
              {LINES.map((l) => <button key={l.id} className="chip" onClick={() => addTo(e, { id: uid(), type: 'line', kind: l.id, lengthFt: 0, gutter: true })}>+ {l.name}</button>)}
            </div>
          </Card>
        );
      })}

      <Card title="Roof" right={<button className="btn" onClick={() => update({ ...p, roof: [...p.roof, { id: uid(), name: `Section ${p.roof.length + 1}`, style: 'gable', lengthFt: 0, widthFt: 0, pitch: 6, overhangIn: 12, valleyFt: 0 }] })}>+ Section</button>}>
        {p.aerial ? (() => {
          const a = aerialRoof(p);
          return (
            <div className="sub">
              <div className="row between"><b>From the top-down view</b><button className="btn" onClick={() => openEditor('aerial')}>Open</button></div>
              <div className="form">
                <Field label="Roof pitch (/12)"><Num value={jobPitch(p)} onChange={(v) => update({ ...p, aerial: { ...p.aerial!, pitch: v || undefined } })} /></Field>
              </div>
              <small className="muted">{n0(a.areaSqFt)} sf · {n1(a.areaSqFt / 100)} sq · footprint {n0(a.planSqFt)} sf, {n0(a.perimeterFt)}' around · eave {n0(a.eaveFt)}' · rake {n0(a.rakeFt)}' · ridge {n0(a.ridgeFt)}' · hip {n0(a.hipFt)}' · valley {n0(a.valleyFt)}'</small>
              <small className="muted">{p.aerial.pitch ? 'Pitch entered by hand.' : 'Pitch taken from the rakes measured on the photos (6/12 if none yet). Change it if you know better.'}</small>
            </div>
          );
        })() : <p className="muted">Get the top-down view on the Capture tab to measure the roof from above, or enter sections by hand below.</p>}
        <p className="muted">Hand-entered sections add to the top-down roof — use them only for parts the aerial view does not cover.</p>
        {p.roof.map((r) => {
          const t = roofSection(r);
          return (
            <div key={r.id} className="sub">
              <div className="row between">
                <input className="title-in" value={r.name} onChange={(e) => setRoof({ ...r, name: e.target.value })} />
                <button className="x" onClick={() => update({ ...p, roof: p.roof.filter((x) => x.id !== r.id) })}>×</button>
              </div>
              <div className="form">
                <Field label="Style"><select value={r.style} onChange={(e) => setRoof({ ...r, style: e.target.value as RoofSection['style'] })}><option value="gable">Gable</option><option value="hip">Hip</option><option value="shed">Shed</option></select></Field>
                <Field label="Length along eave (ft)"><Num value={r.lengthFt} onChange={(v) => setRoof({ ...r, lengthFt: v })} /></Field>
                <Field label="Span (ft)"><Num value={r.widthFt} onChange={(v) => setRoof({ ...r, widthFt: v })} /></Field>
                <Field label="Pitch (/12)"><Num value={r.pitch} onChange={(v) => setRoof({ ...r, pitch: v })} /></Field>
                <Field label="Overhang (in)"><Num value={r.overhangIn} onChange={(v) => setRoof({ ...r, overhangIn: v })} /></Field>
                <Field label="Valleys (LF)"><Num value={r.valleyFt} onChange={(v) => setRoof({ ...r, valleyFt: v })} /></Field>
              </div>
              <small className="muted">{n0(t.areaSqFt)} sf · {n1(t.areaSqFt / 100)} sq · eave {n0(t.eaveFt)}' · rake {n0(t.rakeFt)}' · ridge {n0(t.ridgeFt)}' · hip {n0(t.hipFt)}'</small>
            </div>
          );
        })}
        <Field label="Fascia, soffit & gutter lengths come from">
          <select value={p.settings.edgeSource} onChange={(e) => setS({ edgeSource: e.target.value as 'elevations' | 'roof' })}>
            <option value="elevations">Eave / rake lines measured on the elevations</option>
            <option value="roof">The roof (top-down view and sections above)</option>
          </select>
        </Field>
      </Card>

      <Card title="Decks" right={<button className="btn" onClick={() => update({ ...p, decks: [...p.decks, { id: uid(), name: `Deck ${p.decks.length + 1}`, widthFt: 0, depthFt: 0, heightFt: 3, attached: true, joistSpacingIn: 16, boardLengthFt: 16, railingFt: 0, stairSteps: 0, stairWidthFt: 4 }] })}>+ Deck</button>}>
        {!p.decks.length && <p className="muted">No decks on this job.</p>}
        {p.decks.map((d) => (
          <div key={d.id} className="sub">
            <div className="row between">
              <input className="title-in" value={d.name} onChange={(e) => setDeck({ ...d, name: e.target.value })} />
              <button className="x" onClick={() => update({ ...p, decks: p.decks.filter((x) => x.id !== d.id) })}>×</button>
            </div>
            <div className="form">
              <Field label="Width along house (ft)"><Num value={d.widthFt} onChange={(v) => setDeck({ ...d, widthFt: v })} /></Field>
              <Field label="Depth out (ft)"><Num value={d.depthFt} onChange={(v) => setDeck({ ...d, depthFt: v })} /></Field>
              <Field label="Height off grade (ft)"><Num value={d.heightFt} onChange={(v) => setDeck({ ...d, heightFt: v })} /></Field>
              <Field label="Joist spacing"><select value={d.joistSpacingIn} onChange={(e) => setDeck({ ...d, joistSpacingIn: +e.target.value })}><option value={12}>12" o.c.</option><option value={16}>16" o.c.</option></select></Field>
              <Field label="Deck board length"><select value={d.boardLengthFt} onChange={(e) => setDeck({ ...d, boardLengthFt: +e.target.value })}><option value={12}>12'</option><option value={16}>16'</option><option value={20}>20'</option></select></Field>
              <Field label="Railing (LF)"><Num value={d.railingFt} onChange={(v) => setDeck({ ...d, railingFt: v })} /></Field>
              <Field label="Stair steps"><Num value={d.stairSteps} onChange={(v) => setDeck({ ...d, stairSteps: Math.round(v) })} /></Field>
              <Field label="Stair width (ft)"><Num value={d.stairWidthFt} onChange={(v) => setDeck({ ...d, stairWidthFt: v })} /></Field>
            </div>
            <label className="chk"><input type="checkbox" checked={d.attached} onChange={(e) => setDeck({ ...d, attached: e.target.checked })} />Attached to house (ledger)</label>
          </div>
        ))}
      </Card>
    </>
  );
}
