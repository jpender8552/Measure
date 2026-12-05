// Auto-detect: Claude looks at an elevation photo and marks walls, gables, openings and roof lines.
// It only finds WHERE things are (pixel positions). Every dimension still comes from the same
// reference-based geometry as hand tracing, so a detected shape is exactly as editable as a traced one.
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';
import { orderQuad, type Pt } from './geometry';
import { uid, type Item } from './types';

const P = z.object({ x: z.number(), y: z.number() });
export const DetectionSchema = z.object({
  reference: z
    .object({ kind: z.enum(['garage_double', 'garage_single', 'entry_door', 'patio_door', 'window']), corners: z.array(P) })
    .nullable(),
  walls: z.array(
    z.object({
      shape: z.enum(['wall', 'gable']),
      cladding: z.enum(['lap', 'panel', 'bnb', 'shake', 'stucco', 'stone', 'none']),
      corners: z.array(P),
    }),
  ),
  openings: z.array(z.object({ kind: z.enum(['window', 'door', 'patio', 'garage']), corners: z.array(P) })),
  lines: z.array(z.object({ kind: z.enum(['eave', 'rake', 'outsideCorner', 'insideCorner', 'band']), a: P, b: P })),
});
export type Detection = z.infer<typeof DetectionSchema>;

const PROMPT = (w: number, h: number) => `This photo (${w} × ${h} pixels) shows one side of a house, taken by an exterior contractor for a siding, trim and gutter takeoff.

Mark what is on the ONE wall plane that faces the camera most directly. Ignore side walls seen at a steep angle, neighbouring buildings, fences, vehicles and landscaping.

Give every position as absolute pixel coordinates in this image, origin at the top left. Place each point on the true corner of the thing itself, as precisely as you can — these points are turned into measurements.

- reference: the one object the crew will use to set the scale. Prefer a garage door, then an entry door or patio door (standard sizes). If the wall has no door, pick the largest ground-floor window a person could reach with a tape measure. Give the 4 corners of the door slab/panel or window frame itself (not the trim). null if nothing suitable is clearly and fully visible.
- walls: each area of wall cladding as a polygon, corners in order around the outline. Follow the wall from foundation/grade line up to the soffit, between the outside corners. Use shape "gable" for the triangular area under a pitched roof (3 corners) and "wall" for everything else. Split areas where the cladding material changes. cladding: lap (horizontal boards), panel (flat vertical sheets), bnb (board and batten), shake (shingles), stucco, stone, or none for brick and anything else that is not being re-sided.
- openings: every window, entry door, patio door and garage door in those walls. Give the 4 corners of the unit itself (frame edge, excluding trim and shutters), even when it is seen at an angle. Include a partly hidden one only if you can place all 4 corners with confidence.
- lines: eave (horizontal roof edge / fascia / gutter line), rake (sloped roof edge on a gable), outsideCorner and insideCorner (vertical wall corners, full height), band (horizontal trim band or frieze board across the wall). Each as its two end points.

Leave out anything you cannot actually see. A missing item is easy for the user to add; a wrong one costs them time.`;

/** The size Claude processes an image at (high-resolution tier: 2576 px edge, 4784 visual tokens). */
export function sendSize(width: number, height: number, maxEdge = 2576, maxTokens = 4784): { w: number; h: number } {
  const c = (n: number) => Math.ceil(n / 28);
  const fits = (w: number, h: number) => c(w) * 28 <= maxEdge && c(h) * 28 <= maxEdge && c(w) * c(h) <= maxTokens;
  // Halves go to the even neighbour, as the API does.
  const round = (n: number) => (Math.abs(n % 1) === 0.5 ? 2 * Math.round(n / 2) : Math.round(n));
  if (fits(width, height)) return { w: width, h: height };
  if (height > width) {
    const r = sendSize(height, width, maxEdge, maxTokens);
    return { w: r.h, h: r.w };
  }
  const aspect = width / height;
  let lo = 1, hi = width;
  while (lo + 1 < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (fits(mid, Math.max(round(mid / aspect), 1))) lo = mid;
    else hi = mid;
  }
  return { w: lo, h: Math.max(round(lo / aspect), 1) };
}

export interface Detected {
  /** Shapes ready for the editor, flagged `auto` until someone reviews them. */
  items: Item[];
  /** Suggested scale reference; the user still confirms its real size. */
  reference?: { kind: NonNullable<Detection['reference']>['kind']; pts: Pt[] };
}

/** Turn a detection (in sent-image pixels) into editor items in photo pixels. */
export function toItems(d: Detection, scale: number, size: { w: number; h: number }): Detected {
  const fix = (p: Pt): Pt => ({ x: Math.min(size.w, Math.max(0, p.x * scale)), y: Math.min(size.h, Math.max(0, p.y * scale)) });
  const items: Item[] = [];
  for (const w of d.walls) {
    if (w.corners.length < 3) continue;
    items.push({ id: uid(), type: 'wall', shape: w.shape, cladding: w.cladding, widthFt: 0, heightFt: 0, areaSqFt: 0, pts: w.corners.map(fix), auto: true });
  }
  for (const o of d.openings) {
    if (o.corners.length !== 4) continue;
    // Two opposite real corners are all the editor needs; it squares the opening to the wall plane.
    const q = orderQuad(o.corners.map(fix));
    items.push({ id: uid(), type: 'opening', kind: o.kind, widthIn: 0, heightIn: 0, qty: 1, pts: [q[0], q[2]], auto: true });
  }
  for (const l of d.lines) items.push({ id: uid(), type: 'line', kind: l.kind, lengthFt: 0, gutter: true, pts: [fix(l.a), fix(l.b)], auto: true });
  const reference = d.reference?.corners.length === 4 ? { kind: d.reference.kind, pts: orderQuad(d.reference.corners.map(fix)) } : undefined;
  return { items, reference };
}

// ── Connection settings (kept on this device only) ─────────────────────────
export interface AiSettings {
  /** Anthropic API key, for calling Claude straight from the phone. */
  apiKey: string;
  /** Optional: your own relay server that holds the key instead, so phones never do. */
  baseUrl: string;
}
const AI = 'gsm.ai.v1';
export function loadAi(): AiSettings {
  try {
    return { apiKey: '', baseUrl: '', ...JSON.parse(localStorage.getItem(AI) ?? '{}') };
  } catch {
    return { apiKey: '', baseUrl: '' };
  }
}
export function saveAi(s: AiSettings) {
  try {
    localStorage.setItem(AI, JSON.stringify(s));
  } catch {
    /* storage unavailable: settings last for this visit only */
  }
}
export const aiReady = (s: AiSettings) => !!(s.apiKey || s.baseUrl);

async function toJpeg(photo: Blob): Promise<{ data: string; sent: { w: number; h: number }; size: { w: number; h: number } }> {
  const bmp = await createImageBitmap(photo);
  const size = { w: bmp.width, h: bmp.height };
  const sent = sendSize(size.w, size.h);
  const c = document.createElement('canvas');
  c.width = sent.w;
  c.height = sent.h;
  c.getContext('2d')!.drawImage(bmp, 0, 0, sent.w, sent.h);
  const url = c.toDataURL('image/jpeg', 0.9);
  return { data: url.slice(url.indexOf(',') + 1), sent, size };
}

/** Friendly failure the editor can show as-is. */
export class DetectError extends Error {}

async function ask<T extends z.ZodType>(photo: Blob, prompt: (w: number, h: number) => string, schema: T, ai: AiSettings) {
  const { data, sent, size } = await toJpeg(photo);
  // With a relay server the key lives there; the phone sends a placeholder.
  const client = new Anthropic({ apiKey: ai.apiKey || 'relay', baseURL: ai.baseUrl || undefined, dangerouslyAllowBrowser: true });
  try {
    const res = await client.beta.messages.parse({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'high', format: zodOutputFormat(schema) },
      messages: [
        {
          role: 'user',
          content: [
            // Sent at exactly the size Claude works at, so returned pixels need no guesswork; a silent resize would be an error.
            { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data }, transformations: { oversized_image: 'error' } },
            { type: 'text', text: prompt(sent.w, sent.h) },
          ],
        },
      ],
    });
    if (res.stop_reason === 'refusal') throw new DetectError('Claude declined to analyse this photo. Trace it by hand instead.');
    if (res.stop_reason === 'max_tokens' || !res.parsed_output) throw new DetectError('The answer came back incomplete. Try again, or trace this one by hand.');
    return { out: res.parsed_output as z.infer<T>, scale: size.w / sent.w, size };
  } catch (e) {
    if (e instanceof DetectError) throw e;
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) throw new DetectError('The API key was not accepted. Check it in auto-measure setup.');
    if (e instanceof Anthropic.RateLimitError) throw new DetectError('Too many requests right now. Wait a minute and try again.');
    if (e instanceof Anthropic.APIConnectionError) throw new DetectError('Could not reach the detection service. Check your signal and try again.');
    if (e instanceof Anthropic.APIError) throw new DetectError(`Detection failed (${e.status ?? 'error'}). Trace by hand, or try again.`);
    throw e;
  }
}

export async function detect(photo: Blob, ai: AiSettings): Promise<Detected> {
  const { out, scale, size } = await ask(photo, PROMPT, DetectionSchema, ai);
  return toItems(out, scale, size);
}

// ── Top-down (aerial) view ────────────────────────────────────────────────
export const RoofSchema = z.object({
  roofs: z.array(z.object({ corners: z.array(P) })),
  lines: z.array(z.object({ kind: z.enum(['eave', 'rake', 'ridge', 'hip', 'valley']), a: P, b: P })),
});
export type RoofDetection = z.infer<typeof RoofSchema>;

const ROOF_PROMPT = (w: number, h: number) => `This is a straight-down aerial image (${w} × ${h} pixels, north up) of a residential property. The house being measured is the building nearest the centre of the image. A roofing and gutter contractor will measure from the points you give.

Give every position as absolute pixel coordinates in this image, origin at the top left, placed as precisely as you can on the true roof edges.

- roofs: the outline of that house's whole roof at the drip edge, as a polygon with corners in order. Include attached garages and porches under the same roof system. Give a detached garage or shed its own polygon only if it is clearly part of the same property and close to the house. Do not include neighbouring houses.
- lines: every straight roof line of that roof, each as its two end points:
  eave = a level outer roof edge where water runs off (gutter line);
  rake = a sloped outer edge at a gable end;
  ridge = a level peak where two planes meet;
  hip = a sloping external line running from a ridge end down to an outside corner;
  valley = a sloping internal line where two planes meet in a trough.
  Every stretch of the outline should be covered by an eave or a rake line.

Tree cover and shadows hide roof lines; leave out anything you cannot actually see. A missing line is easy for the user to add; a wrong one costs them time.`;

export function toRoofItems(d: RoofDetection, scale: number, size: { w: number; h: number }): Item[] {
  const fix = (p: Pt): Pt => ({ x: Math.min(size.w, Math.max(0, p.x * scale)), y: Math.min(size.h, Math.max(0, p.y * scale)) });
  const items: Item[] = [];
  for (const r of d.roofs) if (r.corners.length >= 3) items.push({ id: uid(), type: 'wall', shape: 'roof', cladding: 'none', widthFt: 0, heightFt: 0, areaSqFt: 0, pts: r.corners.map(fix), auto: true });
  for (const l of d.lines) items.push({ id: uid(), type: 'line', kind: l.kind, lengthFt: 0, gutter: true, pts: [fix(l.a), fix(l.b)], auto: true });
  return items;
}

export async function detectAerial(photo: Blob, ai: AiSettings): Promise<Item[]> {
  const { out, scale, size } = await ask(photo, ROOF_PROMPT, RoofSchema, ai);
  return toRoofItems(out, scale, size);
}
