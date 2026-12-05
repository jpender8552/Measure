import { useEffect, useState } from 'react';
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
  const elev = p.elevations.find((e) => e.id === id);
  const url = usePhotoUrl(elev?.photoId);
  if (!elev || !url) return null;
  return <PhotoEditor elev={elev} url={url} onClose={close} onChange={(e: Elevation) => update({ ...p, elevations: p.elevations.map((x) => (x.id === e.id ? e : x)) })} />;
}

export function App() {
  const [projects, setProjects] = useState<Project[]>(loadProjects);
  const [openId, setOpenId] = useState<string>();
  const [tab, setTab] = useState<Tab>('Capture');
  const [editing, setEditing] = useState<string>();
  const [newName, setNewName] = useState('');
  const [brand, setBrand] = useState(loadBrand);
  const theme = { '--g': brand.color, '--g2': brand.color } as React.CSSProperties;
  useEffect(() => saveProjects(projects), [projects]);

  const p = projects.find((x) => x.id === openId);
  const update = (n: Project) => setProjects((ps) => ps.map((x) => (x.id === n.id ? n : x)));

  if (!p) {
    return (
      <div className="app" style={theme}>
        <header><h1>GS Measure</h1><span className="sub-h">{brand.company}</span></header>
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
        <button className="btn ghost light" onClick={() => setOpenId(undefined)}>‹ Jobs</button>
        <input className="title-in light" value={p.name} onChange={(e) => update({ ...p, name: e.target.value })} />
      </header>
      <main>
        {tab === 'Capture' && <Capture p={p} update={update} openEditor={setEditing} />}
        {tab === 'Measure' && <Measure p={p} update={update} openEditor={setEditing} />}
        {tab === 'Takeoff' && <Takeoff p={p} update={update} />}
        {tab === 'Order' && <Order p={p} update={update} />}
        {tab === 'Report' && <Report p={p} update={update} brand={brand} setBrand={setBrand} />}
      </main>
      <nav className="tabs no-print">{TABS.map((t, i) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}><i>{i + 1}</i>{t}</button>)}</nav>
      {editing && <Editor p={p} id={editing} update={update} close={() => setEditing(undefined)} />}
    </div>
  );
}
