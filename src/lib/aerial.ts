// Top-down aerial imagery for a job. Map tiles have a known ground size per pixel, so anything
// traced on the image is to scale with no reference object.
import type { Aerial } from './types';
import { putPhoto } from './store';

/** Imagery: Esri World Imagery (Esri, Maxar, Earthstar Geographics). Swap this for another tile service if needed. */
export const TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
export const IMAGERY_CREDIT = 'Imagery © Esri, Maxar, Earthstar Geographics';
const TILE = 256;
const SIZE = 1280;

/** Ground feet per image pixel for Web-Mercator tiles at this latitude and zoom. */
export const ftPerPixel = (lat: number, zoom: number) => ((156543.03392 * Math.cos((lat * Math.PI) / 180)) / 2 ** zoom) * 3.28084;

/** Fractional tile coordinates of a point. */
export function tileXY(lat: number, lon: number, zoom: number) {
  const n = 2 ** zoom, r = (lat * Math.PI) / 180;
  return { x: ((lon + 180) / 360) * n, y: ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n };
}

export class AerialError extends Error {}

/** Look an address up (OpenStreetMap Nominatim). */
export async function geocode(address: string): Promise<{ lat: number; lon: number; label: string }> {
  let list: { lat: string; lon: string; display_name: string }[];
  try {
    const res = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q=' + encodeURIComponent(address));
    if (!res.ok) throw new Error(String(res.status));
    list = await res.json();
  } catch {
    throw new AerialError('Could not look that address up. Check your signal, or use your location instead.');
  }
  if (!list.length) throw new AerialError('That address was not found. Add the city and state, or use your location while standing at the house.');
  return { lat: +list[0].lat, lon: +list[0].lon, label: list[0].display_name };
}

export function locate(): Promise<{ lat: number; lon: number }> {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new AerialError('This phone will not share its location with the app.'));
    navigator.geolocation.getCurrentPosition(
      (g) => res({ lat: g.coords.latitude, lon: g.coords.longitude }),
      () => rej(new AerialError('Could not get your location. Allow location access, or type the address.')),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  });
}

const tileUrl = (z: number, x: number, y: number) => TILES.replace('{z}', String(z)).replace('{y}', String(y)).replace('{x}', String(x));
async function tile(z: number, x: number, y: number): Promise<Blob | null> {
  try {
    const res = await fetch(tileUrl(z, x, y));
    return res.ok ? await res.blob() : null;
  } catch {
    return null;
  }
}

/** Fetch a square aerial image centred on a point, at the closest zoom that has real imagery there. */
export async function fetchAerial(lat: number, lon: number): Promise<Aerial> {
  let zoom = 20;
  for (; zoom >= 17; zoom--) {
    const c = tileXY(lat, lon, zoom);
    const b = await tile(zoom, Math.floor(c.x), Math.floor(c.y));
    // Where the service has no imagery this close it answers with a tiny "not available" placeholder.
    if (b && b.size > 4000) break;
    if (zoom === 17) throw new AerialError('No aerial imagery is available for this spot.');
  }
  const c = tileXY(lat, lon, zoom);
  const left = c.x * TILE - SIZE / 2, top = c.y * TILE - SIZE / 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const g = canvas.getContext('2d')!;
  const jobs: Promise<void>[] = [];
  for (let tx = Math.floor(left / TILE); tx * TILE < left + SIZE; tx++)
    for (let ty = Math.floor(top / TILE); ty * TILE < top + SIZE; ty++)
      jobs.push(tile(zoom, tx, ty).then(async (b) => {
        if (b) g.drawImage(await createImageBitmap(b), Math.round(tx * TILE - left), Math.round(ty * TILE - top));
      }));
  await Promise.all(jobs);
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', 0.92));
  if (!blob) throw new AerialError('Could not build the aerial image.');
  const ftPerPx = ftPerPixel(lat, zoom);
  return {
    id: 'aerial', name: 'Top-down view', include: true, plan: true, items: [], photoId: await putPhoto(blob), lat, lon, zoom, ftPerPx,
    // A 100-pixel line of known ground length gives the editor its scale.
    calibration: { type: 'line', pts: [{ x: 0, y: 0 }, { x: 100, y: 0 }], lengthIn: 100 * ftPerPx * 12 },
  };
}
