// On-device storage: jobs in localStorage, photos in IndexedDB. Nothing leaves the phone.
import { useEffect, useState } from 'react';
import type { Brand, Design, Project, Settings } from './types';
import { uid } from './types';

const KEY = 'gsm.projects.v1';
const PRICES = 'gsm.pricebook.v1';

export const defaultSettings = (): Settings => ({
  lapId: 'hardie-plank-8.25',
  panelId: 'hardie-panel-10',
  shakeId: 'hardie-shingle-straight',
  openingTrimId: 'hardie-trim-54-3.5',
  cornerTrimId: 'hardie-trim-54-3.5',
  fasciaId: 'hardie-trim-44-7.25',
  soffitId: 'hardie-soffit-16-Vented',
  wrapId: 'hardiewrap-9x100',
  waste: { siding: 10, trim: 10, soffit: 10, wrap: 10, roofing: 10, gutter: 5, decking: 10, masonry: 10 },
  deductOpenings: true,
  trimOpenings: true,
  eaveSoffitIn: 16,
  rakeSoffitIn: 12,
  edgeSource: 'elevations',
  gutterSize: '5',
  downspouts: 4,
  downspoutFt: 10,
  gutterMiters: 0,
});

export const defaultDesign = (): Design => ({
  body: { name: 'Body color', hex: '#46534e' },
  accent: { name: 'Accent color', hex: '#9e8965' },
  trim: { name: 'Trim color', hex: '#f5f1e7' },
  notes: '',
});

// From the GS Exterior Experts Brand Guidelines (v1.2, January 2026): black + gold, Nunito Sans.
export const defaultBrand = (): Brand => ({
  company: 'GS Exterior Experts', tagline: 'Siding · Windows · Roofing · Stucco · Stone · Decking', phone: '', email: '', website: '', license: '', preparedBy: '',
  color: '#000000', accent: '#d49e1b', logo: './gs-logo.svg', logoReversed: './gs-logo-reversed.svg',
});
const BRAND = 'gsm.brand.v2';
export function loadBrand(): Brand {
  try {
    return { ...defaultBrand(), ...JSON.parse(localStorage.getItem(BRAND) ?? '{}') };
  } catch {
    return defaultBrand();
  }
}
export function saveBrand(b: Brand) {
  try {
    localStorage.setItem(BRAND, JSON.stringify(b));
  } catch (e) {
    console.error('Could not save branding', e);
  }
}

export function newProject(name: string): Project {
  return {
    id: uid(), name, address: '', customer: '', createdAt: Date.now(),
    elevations: ['Front', 'Right', 'Back', 'Left'].map((n) => ({ id: uid(), name: n, include: true, items: [] })),
    extraPhotos: [], roof: [], decks: [], settings: defaultSettings(), custom: [], prices: {},
    supplier: '', supplierEmail: '', orderNotes: '', design: defaultDesign(),
  };
}

export function loadProjects(): Project[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]') as Project[];
    // Fill in any settings added since the job was saved.
    return list.map((p) => ({ ...p, design: { ...defaultDesign(), ...p.design }, settings: { ...defaultSettings(), ...p.settings, waste: { ...defaultSettings().waste, ...p.settings?.waste } } }));
  } catch {
    return [];
  }
}

let timer: ReturnType<typeof setTimeout> | undefined;
export function saveProjects(ps: Project[]) {
  clearTimeout(timer);
  timer = setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ps));
    } catch (e) {
      console.error('Could not save jobs', e);
    }
  }, 300);
}

/** Company price book: last price typed for an item carries to every job. */
export function loadPriceBook(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(PRICES) ?? '{}');
  } catch {
    return {};
  }
}
export function savePrice(key: string, price: number) {
  const book = loadPriceBook();
  book[key] = price;
  localStorage.setItem(PRICES, JSON.stringify(book));
}

// ── Photos ──────────────────────────────────────────────────────────────
const mem = new Map<string, Blob>();
let dbp: Promise<IDBDatabase | null> | undefined;
function db(): Promise<IDBDatabase | null> {
  dbp ??= new Promise((res) => {
    try {
      const rq = indexedDB.open('gsm-photos', 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore('photos');
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => res(null);
    } catch {
      res(null);
    }
  });
  return dbp;
}

export async function putPhoto(blob: Blob): Promise<string> {
  const id = uid();
  mem.set(id, blob);
  const d = await db();
  if (d) await new Promise<void>((res) => {
    const tx = d.transaction('photos', 'readwrite');
    tx.objectStore('photos').put(blob, id);
    tx.oncomplete = tx.onerror = tx.onabort = () => res();
  });
  return id;
}

export async function getPhoto(id: string): Promise<Blob | undefined> {
  if (mem.has(id)) return mem.get(id);
  const d = await db();
  if (!d) return undefined;
  return new Promise((res) => {
    const rq = d.transaction('photos').objectStore('photos').get(id);
    rq.onsuccess = () => res(rq.result as Blob | undefined);
    rq.onerror = () => res(undefined);
  });
}

export async function delPhoto(id: string) {
  mem.delete(id);
  const d = await db();
  d?.transaction('photos', 'readwrite').objectStore('photos').delete(id);
}

/** Downscale a camera photo so dozens of them fit comfortably on the device. */
export async function prepPhoto(file: Blob, max = 2400): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' } as ImageBitmapOptions);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((res) => c.toBlob((b) => res(b ?? file), 'image/jpeg', 0.85));
  } catch {
    return file;
  }
}

export function usePhotoUrl(id: string | undefined): string | undefined {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    let live = true, made: string | undefined;
    setUrl(undefined);
    if (id) getPhoto(id).then((b) => {
      if (b && live) setUrl((made = URL.createObjectURL(b)));
    });
    return () => {
      live = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [id]);
  return url;
}

/** Object URLs for a set of photos (report pages). */
export function usePhotoUrls(ids: string[]): Record<string, string> {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const key = ids.join(',');
  useEffect(() => {
    let live = true;
    const made: string[] = [];
    Promise.all(ids.map(async (id) => [id, await getPhoto(id)] as const)).then((list) => {
      if (!live) return;
      const out: Record<string, string> = {};
      for (const [id, b] of list) if (b) made.push((out[id] = URL.createObjectURL(b)));
      setUrls(out);
    });
    return () => {
      live = false;
      made.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return urls;
}
