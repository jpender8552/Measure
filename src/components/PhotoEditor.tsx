import { useEffect, useMemo, useRef, useState } from 'react';
import { calibrationMatrix, centroid, orderQuad, type Pt } from '../lib/geometry';
import { openingQuad, remeasure } from '../lib/measure';
import { CLADDINGS, LINES, OPENINGS, uid, type Cladding, type Elevation, type Item, type LineKind, type OpeningKind } from '../lib/types';
import { aiReady, detect, DetectError, loadAi, saveAi, type Detected } from '../lib/detect';
import { getPhoto } from '../lib/store';
import { ftIn } from './ui';

type Tool = 'select' | 'ref4' | 'ref2' | 'wall' | 'gable' | 'opening' | 'line';

const REFS: { label: string; w: number; h: number }[] = [
  { label: 'Entry door 3/0 × 6/8', w: 36, h: 80 },
  { label: 'Garage door 16 × 7', w: 192, h: 84 },
  { label: 'Garage door 16 × 8', w: 192, h: 96 },
  { label: 'Garage door 9 × 7', w: 108, h: 84 },
  { label: 'Garage door 8 × 7', w: 96, h: 84 },
  { label: 'Patio slider 6/0 × 6/8', w: 72, h: 80 },
];

const HINT: Record<Tool, string> = {
  select: 'Tap a shape to select it. Drag its dots to fine-tune. Drag the photo to pan, pinch to zoom.',
  ref4: 'Tap the 4 corners of something you know the size of — garage door, entry door, or a rectangle you taped.',
  ref2: 'Tap both ends of one known length (quick, but does not correct for camera angle).',
  wall: 'Tap each corner of the wall area, then Done.',
  gable: 'Tap the 3 (or more) corners of the gable, then Done.',
  opening: 'Tap two opposite corners of the opening.',
  line: 'Tap both ends of the run.',
};

export function PhotoEditor({ elev, url, onChange, onClose }: { elev: Elevation; url: string; onChange: (e: Elevation) => void; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [img, setImg] = useState<{ w: number; h: number }>();
  const [view, setView] = useState({ s: 1, x: 0, y: 0 });
  const viewRef = useRef(view);
  viewRef.current = view;
  const elevRef = useRef(elev);
  elevRef.current = elev;
  const [tool, setTool] = useState<Tool>(elev.calibration ? 'select' : 'ref4');
  // Points placed so far. Mirrored in a ref so taps landing faster than a re-render are never dropped.
  const [draft, setDraftState] = useState<Pt[]>([]);
  const draftRef = useRef<Pt[]>([]);
  const setDraft = (pts: Pt[]) => {
    draftRef.current = pts;
    setDraftState(pts);
  };
  const [sel, setSel] = useState<string>();
  const [openKind, setOpenKind] = useState<OpeningKind>('window');
  const [lineKind, setLineKind] = useState<LineKind>('eave');
  const [cladding, setCladding] = useState<Cladding>('lap');
  const [refDlg, setRefDlg] = useState<{ type: 'quad' | 'line'; pts: Pt[]; found?: boolean }>();
  const [refW, setRefW] = useState('');
  const [refH, setRefH] = useState('');
  const [ai, setAi] = useState(loadAi);
  const [aiDlg, setAiDlg] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string>();

  const H = useMemo(() => calibrationMatrix(elev.calibration), [elev.calibration]);

  useEffect(() => {
    const im = new Image();
    im.onload = () => {
      setImg({ w: im.naturalWidth, h: im.naturalHeight });
      const r = box.current!.getBoundingClientRect();
      const s = Math.min(r.width / im.naturalWidth, r.height / im.naturalHeight);
      setView({ s, x: (r.width - im.naturalWidth * s) / 2, y: (r.height - im.naturalHeight * s) / 2 });
    };
    im.src = url;
  }, [url]);

  const toImg = (cx: number, cy: number): Pt => {
    const r = box.current!.getBoundingClientRect();
    const v = viewRef.current;
    return { x: (cx - r.left - v.x) / v.s, y: (cy - r.top - v.y) / v.s };
  };
  const zoomAt = (cx: number, cy: number, k: number, dx = 0, dy = 0) => {
    const r = box.current!.getBoundingClientRect();
    const px = cx - r.left, py = cy - r.top;
    setView((v) => {
      const s = Math.min(40, Math.max(0.02, v.s * k));
      const f = s / v.s;
      return { s, x: px - (px - v.x) * f + dx, y: py - (py - v.y) * f + dy };
    });
  };

  const commit = (e: Elevation) => onChange(remeasure(e));
  const addItem = (item: Item) => {
    commit({ ...elevRef.current, items: [...elevRef.current.items, item] });
    setSel(item.id);
  };

  const tap = (p: Pt, cx: number, cy: number) => {
    if (tool === 'select') {
      const el = document.elementFromPoint(cx, cy)?.closest('[data-item]');
      setSel(el?.getAttribute('data-item') ?? undefined);
      return;
    }
    const pts = [...draftRef.current, p];
    if (tool === 'wall' || tool === 'gable') return setDraft(pts);
    const need = tool === 'ref4' ? 4 : 2;
    if (pts.length < need) return setDraft(pts);
    setDraft([]);
    if (tool === 'ref4' || tool === 'ref2') {
      setRefW('');
      setRefH('');
      setRefDlg({ type: tool === 'ref4' ? 'quad' : 'line', pts });
    } else if (tool === 'opening') addItem({ id: uid(), type: 'opening', kind: openKind, widthIn: 0, heightIn: 0, qty: 1, pts });
    else addItem({ id: uid(), type: 'line', kind: lineKind, lengthFt: 0, gutter: true, pts });
  };

  const finishPoly = () => {
    if (draft.length < 3) return;
    addItem({ id: uid(), type: 'wall', shape: tool === 'gable' ? 'gable' : 'wall', cladding, widthFt: 0, heightFt: 0, areaSqFt: 0, pts: draft });
    setDraft([]);
  };

  // ── Gestures: tap places a point, drag pans, pinch zooms, drag a dot to adjust. ──
  const ptrs = useRef(new Map<number, Pt>());
  const g = useRef<{ moved: boolean; handle?: string; pinch?: { d: number; mx: number; my: number } }>({ moved: false });
  const moveHandle = (handle: string, p: Pt) => {
    const [id, idx] = handle.split(':');
    const e = elevRef.current;
    const put = (pts: Pt[]) => pts.map((q, i) => (i === +idx ? p : q));
    if (id === 'cal' && e.calibration) commit({ ...e, calibration: { ...e.calibration, pts: put(e.calibration.pts) } });
    else commit({ ...e, items: e.items.map((it) => (it.id === id && it.pts ? { ...it, manual: false, auto: undefined, pts: put(it.pts) } : it)) });
  };
  const onDown = (ev: React.PointerEvent) => {
    box.current!.setPointerCapture(ev.pointerId);
    ptrs.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (ptrs.current.size === 1) g.current = { moved: false, handle: (ev.target as Element).getAttribute?.('data-handle') ?? undefined };
    else if (ptrs.current.size === 2) {
      const [a, b] = [...ptrs.current.values()];
      g.current = { moved: true, pinch: { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 } };
    }
  };
  const onMove = (ev: React.PointerEvent) => {
    const prev = ptrs.current.get(ev.pointerId);
    if (!prev) return;
    ptrs.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    const st = g.current;
    if (st.pinch && ptrs.current.size >= 2) {
      const [a, b] = [...ptrs.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      zoomAt(mx, my, d / (st.pinch.d || d), mx - st.pinch.mx, my - st.pinch.my);
      st.pinch = { d, mx, my };
      return;
    }
    if (ptrs.current.size !== 1) return;
    const dx = ev.clientX - prev.x, dy = ev.clientY - prev.y;
    if (st.handle) {
      st.moved = true;
      moveHandle(st.handle, toImg(ev.clientX, ev.clientY));
    } else if (st.moved) setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
    else if (Math.hypot(dx, dy) > 3) st.moved = true;
  };
  const onUp = (ev: React.PointerEvent) => {
    if (!ptrs.current.delete(ev.pointerId)) return;
    const st = g.current;
    if (ptrs.current.size === 0 && !st.moved && !st.handle && ev.type === 'pointerup') tap(toImg(ev.clientX, ev.clientY), ev.clientX, ev.clientY);
    if (ptrs.current.size < 2) st.pinch = undefined;
  };

  const applyRef = (w: number, h: number, label: string) => {
    if (!refDlg || !(w > 0) || (refDlg.type === 'quad' && !(h > 0))) return;
    const calibration = refDlg.type === 'quad' ? { type: 'quad' as const, pts: orderQuad(refDlg.pts), widthIn: w, heightIn: h, label } : { type: 'line' as const, pts: refDlg.pts, lengthIn: w };
    commit({ ...elev, calibration });
    setRefDlg(undefined);
    setTool(refDlg.found ? 'select' : 'wall');
  };

  // ── Auto-detect ──
  const pending = elev.items.filter((i) => i.auto);
  const runDetect = async (settings = ai) => {
    if (!aiReady(settings)) return setAiDlg(true);
    if (!elev.photoId || busy) return;
    setBusy(true);
    setNote(undefined);
    try {
      const blob = await getPhoto(elev.photoId);
      if (!blob) throw new DetectError('The photo is no longer on this device.');
      const found: Detected = await detect(blob, settings);
      const e = elevRef.current;
      // A re-run replaces earlier unreviewed detections; anything traced or already checked stays.
      commit({ ...e, items: [...e.items.filter((i) => !i.auto), ...found.items] });
      setSel(undefined);
      setDraft([]);
      setTool('select');
      if (!found.items.length) setNote('Nothing found on this photo. Trace it by hand.');
      if (!e.calibration && found.reference) {
        setRefW('');
        setRefH('');
        setRefDlg({ type: 'quad', pts: found.reference.pts, found: true });
      }
    } catch (err) {
      if (!(err instanceof DetectError)) console.error(err);
      setNote(err instanceof DetectError ? err.message : 'Detection failed. Trace by hand, or try again.');
    } finally {
      setBusy(false);
    }
  };
  const review = (keep: boolean) => {
    const e = elevRef.current;
    commit({ ...e, items: keep ? e.items.map((i) => (i.auto ? { ...i, auto: undefined } : i)) : e.items.filter((i) => !i.auto) });
    setSel(undefined);
  };

  const k = 1 / view.s; // keeps dots, strokes and labels a constant size on screen
  const selected = elev.items.find((i) => i.id === sel);
  const update = (patch: Partial<Item>) => commit({ ...elev, items: elev.items.map((i) => (i.id === sel ? ({ ...i, ...patch, auto: undefined } as Item) : i)) });
  const str = (pts: Pt[]) => pts.map((p) => `${p.x},${p.y}`).join(' ');
  const label = (p: Pt, text: string, key: string) => (
    <text key={key} x={p.x} y={p.y} fontSize={13 * k} strokeWidth={3.5 * k} className="ph-label" textAnchor="middle">{text}</text>
  );
  const dots = (id: string, pts: Pt[], color: string) =>
    tool === 'select' &&
    pts.map((p, i) => <circle key={id + i} data-handle={`${id}:${i}`} cx={p.x} cy={p.y} r={11 * k} fill={color} fillOpacity={0.35} stroke="#fff" strokeWidth={2 * k} />);
  const dash = (it: Item) => (it.auto ? `${7 * k} ${5 * k}` : undefined);
  const needsCal = !H && tool !== 'ref4' && tool !== 'ref2' && tool !== 'select';

  return (
    <div className="editor">
      <div className="editor-top">
        <button className="btn ghost" onClick={onClose}>‹ Done</button>
        <b>{elev.name}</b>
        <button className="btn auto" disabled={busy} onClick={() => runDetect()}>{busy ? 'Looking…' : '✦ Auto-detect'}</button>
        <span className={'pill ' + (H ? 'ok' : 'warn')}>{H ? (elev.calibration!.type === 'quad' ? 'Scaled ✓' : 'Scaled (2-pt)') : 'No scale yet'}</span>
      </div>

      <div ref={box} className="stage" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        onWheel={(e) => zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.15 : 1 / 1.15)}>
        {img && (
          <div style={{ transform: `translate(${view.x}px,${view.y}px) scale(${view.s})`, transformOrigin: '0 0', width: img.w, height: img.h, position: 'absolute' }}>
            <img src={url} width={img.w} height={img.h} draggable={false} alt="" />
            <svg width={img.w} height={img.h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
              {elev.calibration && (
                <g>
                  <polygon points={str(elev.calibration.pts)} fill="none" stroke="#facc15" strokeWidth={2.5 * k} strokeDasharray={`${6 * k} ${4 * k}`} />
                  {label({ x: centroid(elev.calibration.pts).x, y: Math.min(...elev.calibration.pts.map((q) => q.y)) - 12 * k }, elev.calibration.type === 'quad' ? `REF ${ftIn(elev.calibration.widthIn)} × ${ftIn(elev.calibration.heightIn)}` : `REF ${ftIn(elev.calibration.lengthIn)}`, 'cal')}
                  {dots('cal', elev.calibration.pts, '#facc15')}
                </g>
              )}
              {elev.items.map((it) => {
                if (!it.pts) return null;
                const on = it.id === sel;
                if (it.type === 'wall') {
                  const c = CLADDINGS.find((x) => x.id === it.cladding)!.color;
                  return (
                    <g key={it.id}>
                      <polygon data-item={it.id} points={str(it.pts)} fill={c} fillOpacity={on ? 0.4 : 0.22} stroke={c} strokeWidth={(on ? 3.5 : 2) * k} strokeDasharray={dash(it)} />
                      {label(centroid(it.pts), `${Math.round(it.areaSqFt)} sf`, 'l')}
                      {on && dots(it.id, it.pts, c)}
                    </g>
                  );
                }
                if (it.type === 'opening') {
                  const q = openingQuad(it.pts, H);
                  return (
                    <g key={it.id}>
                      <polygon data-item={it.id} points={str(q)} fill="#fff" fillOpacity={on ? 0.5 : 0.3} stroke="#111827" strokeWidth={(on ? 3.5 : 2) * k} strokeDasharray={dash(it)} />
                      {label(centroid(q), `${it.widthIn}×${it.heightIn}`, 'l')}
                      {on && dots(it.id, it.pts, '#111827')}
                    </g>
                  );
                }
                const c = LINES.find((x) => x.id === it.kind)!.color;
                return (
                  <g key={it.id}>
                    <line x1={it.pts[0].x} y1={it.pts[0].y} x2={it.pts[1].x} y2={it.pts[1].y} stroke="transparent" strokeWidth={24 * k} data-item={it.id} />
                    <line x1={it.pts[0].x} y1={it.pts[0].y} x2={it.pts[1].x} y2={it.pts[1].y} stroke={c} strokeWidth={(on ? 5 : 3.5) * k} strokeLinecap="round" pointerEvents="none" strokeDasharray={dash(it)} />
                    {label(centroid(it.pts), `${it.lengthFt.toFixed(1)}'`, 'l')}
                    {on && dots(it.id, it.pts, c)}
                  </g>
                );
              })}
              {refDlg?.found && <polygon points={str(refDlg.pts)} fill="#facc15" fillOpacity={0.25} stroke="#facc15" strokeWidth={3 * k} strokeDasharray={`${6 * k} ${4 * k}`} />}
              {draft.length > 0 && <polyline points={str(draft)} fill="none" stroke="#facc15" strokeWidth={2.5 * k} />}
              {draft.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={5 * k} fill="#facc15" stroke="#111" strokeWidth={k} />)}
            </svg>
          </div>
        )}
      </div>

      <div className="editor-bottom">
        {(note || pending.length > 0) && (
          <div className="review">
            <span>{note ?? `Auto-detect found ${pending.length} item${pending.length === 1 ? '' : 's'} (dashed). Check each one — tap it and drag its dots, or delete it.`}</span>
            {note ? <button className="btn" onClick={() => setNote(undefined)}>OK</button> : (<>
              <button className="btn primary" onClick={() => review(true)}>Keep all</button>
              <button className="btn" onClick={() => review(false)}>Discard</button>
            </>)}
          </div>
        )}
        <div className="hint">{needsCal ? 'Set the scale first: pick “Reference” and mark something of known size.' : HINT[tool]}</div>

        {tool === 'select' && selected && (
          <div className="row wrap">
            {selected.type === 'wall' && (<>
              <b>{selected.shape === 'gable' ? 'Gable' : 'Wall'} · {selected.widthFt.toFixed(1)}' × {selected.heightFt.toFixed(1)}' · {Math.round(selected.areaSqFt)} sf</b>
              <select value={selected.cladding} onChange={(e) => update({ cladding: e.target.value as Cladding })}>{CLADDINGS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            </>)}
            {selected.type === 'opening' && (<>
              <b>{ftIn(selected.widthIn)} × {ftIn(selected.heightIn)}</b>
              <select value={selected.kind} onChange={(e) => update({ kind: e.target.value as OpeningKind })}>{OPENINGS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            </>)}
            {selected.type === 'line' && (<>
              <b>{selected.lengthFt.toFixed(1)}'{selected.pitch ? ` · ${selected.pitch}/12 pitch` : ''}</b>
              <select value={selected.kind} onChange={(e) => update({ kind: e.target.value as LineKind })}>{LINES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            </>)}
            <button className="btn danger" onClick={() => { commit({ ...elev, items: elev.items.filter((i) => i.id !== sel) }); setSel(undefined); }}>Delete</button>
          </div>
        )}
        {(tool === 'wall' || tool === 'gable') && (
          <div className="row wrap">
            <select value={cladding} onChange={(e) => setCladding(e.target.value as Cladding)}>{CLADDINGS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            <button className="btn" disabled={!draft.length} onClick={() => setDraft(draft.slice(0, -1))}>Undo</button>
            <button className="btn primary" disabled={draft.length < 3} onClick={finishPoly}>Done ({draft.length})</button>
          </div>
        )}
        {tool === 'opening' && (
          <div className="chips">{OPENINGS.map((o) => <button key={o.id} className={'chip' + (openKind === o.id ? ' on' : '')} onClick={() => setOpenKind(o.id)}>{o.name}</button>)}</div>
        )}
        {tool === 'line' && (
          <div className="chips">{LINES.map((o) => <button key={o.id} className={'chip' + (lineKind === o.id ? ' on' : '')} style={lineKind === o.id ? { background: o.color, borderColor: o.color } : undefined} onClick={() => setLineKind(o.id)}>{o.name}</button>)}</div>
        )}

        <div className="tools">
          {([['select', 'Select'], ['ref4', 'Reference'], ['ref2', '2-pt scale'], ['wall', 'Wall'], ['gable', 'Gable'], ['opening', 'Opening'], ['line', 'Line']] as [Tool, string][]).map(([t, n]) => (
            <button key={t} className={'tool' + (tool === t ? ' on' : '')} onClick={() => { setTool(t); setDraft([]); }}>{n}</button>
          ))}
        </div>
      </div>

      {refDlg && (
        // Dismiss on a fresh press of the backdrop only: the click that trails the tap which opened this must not close it.
        <div className="modal" onPointerDown={(e) => e.target === e.currentTarget && setRefDlg(undefined)}>
          <div className="sheet">
            <h3>{refDlg.found ? 'Is the dashed yellow box a door? Pick its real size' : refDlg.type === 'quad' ? 'What did you mark?' : 'How long is that line?'}</h3>
            {refDlg.found && <p className="muted">Auto-detect picked this as the scale reference. Every measurement depends on it, so measure it if you are not sure — or close this and mark your own with Reference.</p>}
            {refDlg.type === 'quad' && (<>
              <div className="list">{REFS.map((r) => <button key={r.label} className="btn block" onClick={() => applyRef(r.w, r.h, r.label)}>{r.label}</button>)}</div>
              <p className="muted">Or enter a size you taped (bigger references are more accurate):</p>
            </>)}
            <div className="row">
              <label className="fld">{refDlg.type === 'quad' ? 'Width (in)' : 'Length (in)'}<input inputMode="decimal" value={refW} onChange={(e) => setRefW(e.target.value)} /></label>
              {refDlg.type === 'quad' && <label className="fld">Height (in)<input inputMode="decimal" value={refH} onChange={(e) => setRefH(e.target.value)} /></label>}
              <button className="btn primary" onClick={() => applyRef(parseFloat(refW), parseFloat(refH), 'Measured')}>Set</button>
            </div>
          </div>
        </div>
      )}
      {aiDlg && (
        <div className="modal" onPointerDown={(e) => e.target === e.currentTarget && setAiDlg(false)}>
          <div className="sheet">
            <h3>Auto-detect setup</h3>
            <p className="muted">Auto-detect sends this photo to Claude (Anthropic) to find the walls, openings and roof lines. It needs an Anthropic API key, saved on this device only. Each photo costs a few cents.</p>
            <label className="fld">Anthropic API key<input type="password" autoComplete="off" placeholder="sk-ant-…" value={ai.apiKey} onChange={(e) => setAi({ ...ai, apiKey: e.target.value.trim() })} /></label>
            <label className="fld">Or your relay server address (optional)<input inputMode="url" autoComplete="off" placeholder="https://…" value={ai.baseUrl} onChange={(e) => setAi({ ...ai, baseUrl: e.target.value.trim() })} /></label>
            <div className="row">
              <button className="btn" onClick={() => setAiDlg(false)}>Cancel</button>
              <button className="btn primary" disabled={!aiReady(ai)} onClick={() => { saveAi(ai); setAiDlg(false); runDetect(ai); }}>Save and detect</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
