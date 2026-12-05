import { useEffect, useState } from 'react';
import { bbox, type Calibration } from '../lib/geometry';
import type { Elevation } from '../lib/types';

const SIZES: Record<string, { name: string; ask: string; sizes: [number, number][] }> = {
  garage_double: { name: 'garage door', ask: 'How big is this garage door?', sizes: [[192, 84], [192, 96], [216, 84], [216, 96]] },
  garage_single: { name: 'garage door', ask: 'How big is this garage door?', sizes: [[108, 84], [96, 84], [108, 96], [120, 84]] },
  entry_door: { name: 'door', ask: 'How big is this door?', sizes: [[36, 80], [32, 80], [36, 96], [30, 80]] },
  patio_door: { name: 'patio door', ask: 'How big is this patio door?', sizes: [[72, 80], [60, 80], [96, 80], [72, 96]] },
  window: { name: 'window', ask: 'Measure this window and enter its size', sizes: [] },
};
const ft = (inches: number) => (inches % 12 ? `${Math.floor(inches / 12)}'${inches % 12}"` : `${inches / 12}'`);

/** The one question auto-measure asks per side: the real size of the door or window it will scale from. */
export function ConfirmScale({ elev, url, left, onSet, onManual, onClose }: {
  elev: Elevation; url: string; left: number; onSet: (c: Calibration) => void; onManual: () => void; onClose: () => void;
}) {
  const g = elev.refGuess!;
  const kind = SIZES[g.kind] ?? SIZES.window;
  const [img, setImg] = useState<{ w: number; h: number }>();
  const [w, setW] = useState('');
  const [h, setH] = useState('');
  useEffect(() => {
    const im = new Image();
    im.onload = () => setImg({ w: im.naturalWidth, h: im.naturalHeight });
    im.src = url;
    setW('');
    setH('');
  }, [url]);
  const b = bbox(g.pts);
  const pad = Math.max(b.w, b.h) * 0.6;
  const set = (wi: number, hi: number) => wi > 0 && hi > 0 && onSet({ type: 'quad', pts: g.pts, widthIn: wi, heightIn: hi, label: kind.name });
  const k = (b.w + 2 * pad) / 320;
  return (
    <div className="modal" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet">
        <h3>{elev.name}: {kind.ask}</h3>
        {img && (
          <svg className="confirm-img" viewBox={`${b.minX - pad} ${b.minY - pad} ${b.w + 2 * pad} ${b.h + 2 * pad}`}>
            <image href={url} width={img.w} height={img.h} />
            <polygon points={g.pts.map((q) => `${q.x},${q.y}`).join(' ')} fill="#facc15" fillOpacity={0.18} stroke="#facc15" strokeWidth={3 * k} />
          </svg>
        )}
        <p className="muted">Everything on this side is scaled from the yellow box, so the size has to be right. Width × height of the {kind.name} itself, not the trim.</p>
        {kind.sizes.length > 0 && <div className="list">{kind.sizes.map(([a, c]) => <button key={a + 'x' + c} className="btn block" onClick={() => set(a, c)}>{ft(a)} × {ft(c)}</button>)}</div>}
        <div className="row">
          <label className="fld">Width (in)<input inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} /></label>
          <label className="fld">Height (in)<input inputMode="decimal" value={h} onChange={(e) => setH(e.target.value)} /></label>
          <button className="btn primary" disabled={!(parseFloat(w) > 0 && parseFloat(h) > 0)} onClick={() => set(parseFloat(w), parseFloat(h))}>Set</button>
        </div>
        <div className="row between">
          <button className="btn ghost" onClick={onManual}>Box is wrong — mark my own</button>
          {left > 1 && <small className="muted">{left - 1} more side{left > 2 ? 's' : ''} after this</small>}
        </div>
      </div>
    </div>
  );
}
