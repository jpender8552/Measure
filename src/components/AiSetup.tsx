import { useState } from 'react';
import { aiReady, loadAi, saveAi, type AiSettings } from '../lib/detect';

/** One-time setup for auto-measure: the key (or relay address) is kept on this device only. */
export function AiSetup({ onClose, onSaved }: { onClose: () => void; onSaved: (ai: AiSettings) => void }) {
  const [ai, setAi] = useState(loadAi);
  return (
    <div className="modal" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet">
        <h3>Auto-measure setup</h3>
        <p className="muted">Auto-measure sends each photo to Claude (Anthropic) to find the walls, openings and roof lines. It needs an Anthropic API key, saved on this device only. Each photo costs a few cents.</p>
        <label className="fld">Anthropic API key<input type="password" autoComplete="off" placeholder="sk-ant-…" value={ai.apiKey} onChange={(e) => setAi({ ...ai, apiKey: e.target.value.trim() })} /></label>
        <label className="fld">Or your relay server address (optional)<input inputMode="url" autoComplete="off" placeholder="https://…" value={ai.baseUrl} onChange={(e) => setAi({ ...ai, baseUrl: e.target.value.trim() })} /></label>
        <div className="row">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={!aiReady(ai)} onClick={() => { saveAi(ai); onSaved(ai); }}>Save and turn on</button>
        </div>
      </div>
    </div>
  );
}
