import { useRef } from 'react';
import { delPhoto, prepPhoto, putPhoto, usePhotoUrl } from '../lib/store';
import { uid, type Elevation, type Project } from '../lib/types';
import { Card, ConfirmBtn } from './ui';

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

export function Capture({ p, update, openEditor }: { p: Project; update: (p: Project) => void; openEditor: (id: string) => void }) {
  const setElev = (e: Elevation) => update({ ...p, elevations: p.elevations.map((x) => (x.id === e.id ? e : x)) });
  const attach = async (e: Elevation, f: File) => {
    const id = await putPhoto(await prepPhoto(f));
    if (e.photoId) delPhoto(e.photoId);
    // A new photo invalidates anything traced on the old one; typed items stay.
    setElev({ ...e, photoId: id, calibration: undefined, items: e.items.filter((i) => !i.pts) });
  };
  const traced = (e: Elevation) => e.items.filter((i) => i.pts).length;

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

      {p.elevations.map((e) => (
        <Card key={e.id} title={<input className="title-in" value={e.name} onChange={(ev) => setElev({ ...e, name: ev.target.value })} />}
          right={<ConfirmBtn className="btn ghost danger" label="Remove" onConfirm={() => update({ ...p, elevations: p.elevations.filter((x) => x.id !== e.id) })} />}>
          <div className="row">
            <Thumb photoId={e.photoId} onClick={() => e.photoId && openEditor(e.id)} />
            <div className="col grow">
              {e.photoId ? (
                <>
                  <span className={'pill ' + (e.calibration ? 'ok' : 'warn')}>{e.calibration ? `Scaled · ${traced(e)} traced` : 'Needs a reference'}</span>
                  <button className="btn primary" onClick={() => openEditor(e.id)}>Measure on photo</button>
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
    </>
  );
}
