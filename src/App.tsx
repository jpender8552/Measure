import { useEffect, useRef, useState } from 'react';
import { Capture } from './components/Capture';
import { Measure } from './components/Measure';
import { PhotoEditor } from './components/PhotoEditor';
import { Report } from './components/Report';
import { Order, Takeoff } from './components/Takeoff';
import { ConfirmBtn, n0 } from './components/ui';
import { summarize } from './lib/measure';
import { delPhoto, loadBrand, loadProjects, newProject, saveProjects, usePhotoUrl } from './lib/store';
import type { Elevation, Project } from './lib/types';

const TABS = ['Capture', 'Measure', 'Takeoff', 'Order', 'Report'] as const;
type Tab = (typeof TABS)[number];

function Editor({ p, id, update, close }: { p: Project; id: string; update: (p: Project) => void; close: () => void }) {
  const elev = id === 'aerial' ? p.aerial : p.elevations.find((e) => e.id === id);
  const url = usePhotoUrl(elev?.photoId);
  if (!elev || !url) return null;
  return <PhotoEditor elev={elev} url={url} onClose={close} onChange={(e: Elevation) => update(id === 'aerial' ? { ...p, aerial: { ...p.aerial!, ...e } } : { ...p, elevations: p.elevations.map((x) => (x.id === e.id ? e : x)) })} />;
}

export function App() {
  const [projects, setProjects] = useState<Project[]>(loadProjects);
  const [openId, setOpenId] = useState<string>();
  const [tab, setTab] = useState<Tab>('Capture');
  const [editing, setEditing] = useState<string>();
  const [newName, setNewName] = useState('');
  const [brand, setBrand] = useState(loadBrand);
  const theme = { '--g': brand.color, '--g2': brand.accent } as React.CSSProperties;
  useEffect(() => saveProjects(projects), [projects]);

  // The phone's Back button (Android) steps out of the photo editor, then out of the job, before leaving the app.
  const pushed = useRef(0);
  const live = useRef({ openId, editing });
  live.current = { openId, editing };
  const depth = (openId ? 1 : 0) + (editing ? 1 : 0);
  useEffect(() => {
    while (pushed.current < depth) {
      try {
        history.pushState({ gsm: pushed.current + 1 }, '');
      } catch {
        break;
      }
      pushed.current++;
    }
  }, [depth]);
  const stepBack = () => (live.current.editing ? setEditing(undefined) : setOpenId(undefined));
  useEffect(() => {
    const onPop = () => {
      pushed.current = Math.max(0, pushed.current - 1);
      stepBack();
    };
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const goBack = () => (pushed.current > 0 ? history.back() : stepBack());

  const p = projects.find((x) => x.id === openId);
  const update = (n: Project) => setProjects((ps) => ps.map((x) => (x.id === n.id ? n : x)));

  // For work that finishes later (auto-measure, imagery): always applied to the job as it is then.
  const mutate = (fn: (p: Project) => Project) => setProjects((ps) => ps.map((x) => (x.id === openId ? fn(x) : x)));

  if (!p) {
    return (
      <div className="app" style={theme}>
        <header><img className="hdr-logo" src={brand.logoReversed} alt={brand.company} /><span className="sub-h">Measure</span></header>
        <main>
          <form className="row" onSubmit={(e) => {
            e.preventDefault();
            if (!newName.trim()) return;
            const n = newProject(newName.trim());
            setProjects([n, ...projects]);
            setNewName('');
            setOpenId(n.id);
            setTab('Capture');
          }}>
            <input placeholder="New job — customer or address" value={newName} onChange={(e) => setNewName(e.target.value)} />
            <button className="btn primary" disabled={!newName.trim()}>+ New job</button>
          </form>
          {!projects.length && <p className="muted center">No jobs yet. Start one, shoot each side of the house, and trace it for a full takeoff.</p>}
          {projects.map((j) => {
            const m = summarize(j);
            return (
              <div key={j.id} className="card job" onClick={() => { setOpenId(j.id); setTab(m.wallGross ? 'Measure' : 'Capture'); }}>
                <div className="grow"><b>{j.name}</b><small className="muted">{new Date(j.createdAt).toLocaleDateString()} · {n0(m.wallNet)} sf siding · {j.elevations.filter((e) => e.photoId).length} photos</small></div>
                <ConfirmBtn className="btn ghost danger" label="Delete" onConfirm={() => {
                  [...j.elevations.map((x) => x.photoId), ...j.extraPhotos.map((x) => x.photoId)].forEach((id) => id && delPhoto(id));
                  setProjects(projects.filter((x) => x.id !== j.id));
                }} />
              </div>
            );
          })}
        </main>
      </div>
    );
  }

  return (
    <div className="app" style={theme}>
      <header className="no-print">
        <button className="btn ghost light" onClick={goBack}>‹ Jobs</button>
        <input className="title-in light" value={p.name} onChange={(e) => update({ ...p, name: e.target.value })} />
      </header>
      <main>
        {tab === 'Capture' && <Capture p={p} update={update} mutate={mutate} openEditor={setEditing} />}
        {tab === 'Measure' && <Measure p={p} update={update} openEditor={setEditing} />}
        {tab === 'Takeoff' && <Takeoff p={p} update={update} />}
        {tab === 'Order' && <Order p={p} update={update} />}
        {tab === 'Report' && <Report p={p} update={update} brand={brand} setBrand={setBrand} />}
      </main>
      <nav className="tabs no-print">{TABS.map((t, i) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}><i>{i + 1}</i>{t}</button>)}</nav>
      {editing && <Editor p={p} id={editing} update={update} close={goBack} />}
    </div>
  );
}
