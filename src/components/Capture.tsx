import { useRef, useState } from 'react';
import { AerialError, fetchAerial, geocode, locate } from '../lib/aerial';
import { aiReady, detect, detectAerial, DetectError, loadAi, type AiSettings } from '../lib/detect';
import { aerialRoof, remeasure } from '../lib/measure';
import { delPhoto, getPhoto, prepPhoto, putPhoto, usePhotoUrl } from '../lib/store';
import { uid, type Elevation, type Project } from '../lib/types';
import { AiSetup } from './AiSetup';
import { ConfirmScale } from './ConfirmScale';
import { Card, ConfirmBtn, n0 } from './ui';

const EXTRA = ['Front-left corner', 'Front-right corner', 'Back-left corner', 'Back-right corner', 'Eave / soffit close-up', 'Roof', 'Deck', 'Existing siding close-up', 'Damage / detail'];

function Shot({ label, onFile, small, gallery }: { label: string; onFile: (f: File) => void; small?: boolean; gallery?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <button className={'btn ' + (small ? '' : 'primary')} onClick={() => ref.current?.click()}>{label}</button>
      <input ref={ref} type="file" accept="image/*" capture={gallery ? undefined : 'environment'} hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = '';
        }} />
    </>
  );
}

function Thumb({ photoId, onClick }: { photoId?: string; onClick?: () => void }) {
  const url = usePhotoUrl(photoId);
  return <div className="thumb" onClick={onClick} style={url ? { backgroundImage: `url(${url})` } : undefined}>{!photoId && <span>No photo</span>}</div>;
}

function Confirm({ e, left, onSet, onManual, onClose }: { e: Elevation; left: number; onSet: (c: NonNullable<Elevation['calibration']>) => void; onManual: () => void; onClose: () => void }) {
  const url = usePhotoUrl(e.photoId);
  return url ? <ConfirmScale elev={e} url={url} left={left} onSet={onSet} onManual={onManual} onClose={onClose} /> : null;
}

export function Capture({ p, update, mutate, openEditor }: { p: Project; update: (p: Project) => void; mutate: (fn: (p: Project) => Project) => void; openEditor: (id: string) => void }) {
  const setElev = (e: Elevation) => update({ ...p, elevations: p.elevations.map((x) => (x.id === e.id ? e : x)) });
  const [ai, setAi] = useState<AiSettings>(loadAi);
  const [setup, setSetup] = useState(false);
  // Per elevation (or 'aerial'): 'run' while auto-measure is working, otherwise a message to show.
  const [state, setState] = useState<Record<string, string | undefined>>({});
  const mark = (id: string, v?: string) => setState((s) => ({ ...s, [id]: v }));
  const [confirming, setConfirming] = useState<string>();

  /** Find everything on one photo. Runs by itself after each shot; results land on the job whenever they arrive. */
  const auto = async (elevId: string, photoId: string, settings = ai) => {
    if (!aiReady(settings)) return;
    mark(elevId, 'run');
    try {
      const blob = await getPhoto(photoId);
      if (!blob) throw new DetectError('The photo is no longer on this device.');
      const found = await detect(blob, settings);
      mutate((j) => ({
        ...j,
        elevations: j.elevations.map((e) => (e.id === elevId && e.photoId === photoId
          ? remeasure({ ...e, items: [...e.items.filter((i) => !i.auto), ...found.items], refGuess: e.calibration ? undefined : found.reference })
          : e)),
      }));
      mark(elevId, found.items.length ? undefined : 'Nothing found on this photo. Measure it by hand.');
    } catch (err) {
      if (!(err instanceof DetectError)) console.error(err);
      mark(elevId, err instanceof DetectError ? err.message : 'Auto-measure failed. Try again, or measure by hand.');
    }
  };
  const attach = async (e: Elevation, f: File) => {
    const id = await putPhoto(await prepPhoto(f));
    if (e.photoId) delPhoto(e.photoId);
    // A new photo invalidates anything traced on the old one; typed items stay.
    mutate((j) => ({ ...j, elevations: j.elevations.map((x) => (x.id === e.id ? { ...x, photoId: id, calibration: undefined, refGuess: undefined, items: x.items.filter((i) => !i.pts) } : x)) }));
    auto(e.id, id);
  };
  const traced = (e: Elevation) => e.items.filter((i) => i.pts).length;
  const waiting = p.elevations.filter((e) => e.refGuess && !e.calibration);
  const untouched = p.elevations.filter((e) => e.photoId && !traced(e) && state[e.id] !== 'run');
  const runAll = (settings = ai) => p.elevations.forEach((e) => e.photoId && !traced(e) && auto(e.id, e.photoId, settings));
  const asking = p.elevations.find((e) => e.id === confirming && e.refGuess && !e.calibration);

  // ── Top-down view ──
  const autoAerial = async (photoId: string, settings = ai) => {
    if (!aiReady(settings)) return;
    mark('aerial', 'run');
    try {
      const blob = await getPhoto(photoId);
      if (!blob) throw new DetectError('The image is no longer on this device.');
      const items = await detectAerial(blob, settings);
      mutate((j) => (j.aerial?.photoId === photoId ? { ...j, aerial: { ...j.aerial, ...remeasure({ ...j.aerial, items: [...j.aerial.items.filter((i) => !i.auto), ...items] }) } } : j));
      mark('aerial', items.length ? undefined : 'Could not make out the roof. Trace it on the top-down view.');
    } catch (err) {
      if (!(err instanceof DetectError)) console.error(err);
      mark('aerial', err instanceof DetectError ? err.message : 'Auto-measure failed. Trace the roof on the top-down view.');
    }
  };
  const getAerial = async (here: boolean) => {
    mark('aerial', 'load');
    try {
      const at = here ? await locate() : await geocode(p.address);
      const a = await fetchAerial(at.lat, at.lon);
      if (p.aerial?.photoId) delPhoto(p.aerial.photoId);
      mutate((j) => ({ ...j, aerial: a, settings: { ...j.settings, edgeSource: 'roof' } }));
      mark('aerial', undefined);
      autoAerial(a.photoId!);
    } catch (err) {
      if (!(err instanceof AerialError)) console.error(err);
      mark('aerial', err instanceof AerialError ? err.message : 'Could not load the aerial image. Try again.');
    }
  };
  const air = p.aerial && aerialRoof(p);
  const airBusy = state.aerial === 'run' || state.aerial === 'load';

  return (
    <>
      <Card title="How to shoot">
        <ol className="steps">
          <li><b>One photo per side, square-on.</b> Stand back far enough to get the whole wall from the ground to the ridge, phone level, centered on the wall.</li>
          <li><b>Get a known-size object in the shot</b> — a garage door or entry door on that wall. No door on that side? Tape one wall width or a window and jot it down; you'll enter it as the reference.</li>
          <li><b>Walls that step in or out need their own photo</b> (bump-outs, garage returns). Add an elevation for each.</li>
          <li><b>Then grab the detail shots:</b> each corner at 45°, an eave close-up for soffit depth, the roof, and any deck.</li>
        </ol>
      </Card>

      <Card title="Auto-measure">
        {aiReady(ai) ? (
          <div className="col">
            <span className="muted">On. Each photo is measured as soon as you take it — you only confirm one door or window size per side.</span>
            <div className="row wrap">
              {waiting.length > 0 && <button className="btn primary" onClick={() => setConfirming(waiting[0].id)}>Confirm {waiting.length} door size{waiting.length > 1 ? 's' : ''}</button>}
              {untouched.length > 0 && <button className="btn" onClick={() => runAll()}>Measure {untouched.length} photo{untouched.length > 1 ? 's' : ''} now</button>}
              <button className="btn ghost" onClick={() => setSetup(true)}>Setup</button>
            </div>
          </div>
        ) : (
          <div className="col">
            <span className="muted">Let the app find the walls, windows, doors and roof lines for you. You only confirm one door or window size per side.</span>
            <button className="btn primary" onClick={() => setSetup(true)}>Turn on auto-measure</button>
          </div>
        )}
      </Card>

      <Card title="Top-down view (roof and footprint)">
        <div className="row">
          <AirThumb photoId={p.aerial?.photoId} onClick={() => p.aerial && openEditor('aerial')} />
          <div className="col grow">
            <input placeholder="Street address, city, state" value={p.address} onChange={(e) => update({ ...p, address: e.target.value })} />
            <div className="row wrap">
              <button className="btn primary" disabled={airBusy || !p.address.trim()} onClick={() => getAerial(false)}>{p.aerial ? 'Reload from address' : 'Get aerial view'}</button>
              <button className="btn" disabled={airBusy} onClick={() => getAerial(true)}>Use my location</button>
            </div>
            {state.aerial === 'load' && <span className="pill warn">Loading aerial image…</span>}
            {state.aerial === 'run' && <span className="pill warn">Finding the roof…</span>}
            {state.aerial && !airBusy && <span className="muted">{state.aerial}</span>}
            {p.aerial && air && !airBusy && (<>
              <span className={'pill ' + (air.planSqFt ? 'ok' : 'warn')}>{air.planSqFt ? `${n0(air.areaSqFt)} sf roof · ${n0(air.planSqFt)} sf footprint` : 'Roof not traced yet'}</span>
              <button className="btn primary" onClick={() => openEditor('aerial')}>{air.planSqFt ? 'Check top-down view' : 'Trace roof on top-down view'}</button>
            </>)}
          </div>
        </div>
        <small className="muted">Already to scale — no reference needed. The address is looked up with OpenStreetMap; imagery is from Esri.</small>
      </Card>

      {p.elevations.map((e) => (
        <Card key={e.id} title={<input className="title-in" value={e.name} onChange={(ev) => setElev({ ...e, name: ev.target.value })} />}
          right={<ConfirmBtn className="btn ghost danger" label="Remove" onConfirm={() => update({ ...p, elevations: p.elevations.filter((x) => x.id !== e.id) })} />}>
          <div className="row">
            <Thumb photoId={e.photoId} onClick={() => e.photoId && openEditor(e.id)} />
            <div className="col grow">
              {e.photoId ? (
                <>
                  {state[e.id] === 'run' ? <span className="pill warn">Finding walls and openings…</span>
                    : <span className={'pill ' + (e.calibration ? 'ok' : 'warn')}>{e.calibration ? `Scaled · ${traced(e)} measured` : e.refGuess ? `Found ${traced(e)} items · needs door size` : 'Needs a reference'}</span>}
                  {state[e.id] && state[e.id] !== 'run' && <span className="muted">{state[e.id]}</span>}
                  {e.refGuess && !e.calibration
                    ? <button className="btn primary" onClick={() => setConfirming(e.id)}>Confirm door size</button>
                    : <button className="btn primary" onClick={() => openEditor(e.id)}>{traced(e) ? 'Check on photo' : 'Measure on photo'}</button>}
                  <Shot small label={traced(e) ? 'Retake (clears tracing)' : 'Retake'} onFile={(f) => attach(e, f)} />
                </>
              ) : (
                <>
                  <Shot label="Take photo" onFile={(f) => attach(e, f)} />
                  <Shot small gallery label="Choose from gallery" onFile={(f) => attach(e, f)} />
                </>
              )}
            </div>
          </div>
        </Card>
      ))}
      <button className="btn block" onClick={() => update({ ...p, elevations: [...p.elevations, { id: uid(), name: `Elevation ${p.elevations.length + 1}`, include: true, items: [] }] })}>+ Add elevation / wall section</button>

      <Card title="Detail photos">
        <div className="grid3">
          {p.extraPhotos.map((x) => (
            <div key={x.id} className="col">
              <Thumb photoId={x.photoId} />
              <small>{x.label}</small>
              <button className="btn ghost danger" onClick={() => { delPhoto(x.photoId); update({ ...p, extraPhotos: p.extraPhotos.filter((y) => y.id !== x.id) }); }}>Delete</button>
            </div>
          ))}
        </div>
        <div className="chips wrap">
          {EXTRA.map((label) => (
            <Shot key={label} small label={'+ ' + label} onFile={async (f) => {
              const photoId = await putPhoto(await prepPhoto(f));
              update({ ...p, extraPhotos: [...p.extraPhotos, { id: uid(), label, photoId }] });
            }} />
          ))}
        </div>
      </Card>
      {asking && (
        <Confirm e={asking} left={waiting.length} onClose={() => setConfirming(undefined)}
          onManual={() => { setConfirming(undefined); openEditor(asking.id); }}
          onSet={(calibration) => {
            setElev(remeasure({ ...asking, calibration, refGuess: undefined }));
            // Straight on to the next side that is waiting.
            setConfirming(waiting.find((x) => x.id !== asking.id)?.id);
          }} />
      )}
      {setup && <AiSetup onClose={() => setSetup(false)} onSaved={(s) => { setAi(s); setSetup(false); runAll(s); if (p.aerial?.photoId && !p.aerial.items.length) autoAerial(p.aerial.photoId, s); }} />}
    </>
  );
}

function AirThumb({ photoId, onClick }: { photoId?: string; onClick?: () => void }) {
  const url = usePhotoUrl(photoId);
  return <div className="thumb" onClick={onClick} style={url ? { backgroundImage: `url(${url})` } : undefined}>{!photoId && <span>No image</span>}</div>;
}

