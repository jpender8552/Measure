/* ---------- helpers, materials, textures, instanced part system ---------- */
const IN = 1 / 12, PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const rand = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const GOLD = 0xd49e1b;

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j);
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
};
const fbm = (x, y, o = 4) => { let a = 0, m = .5; for (let k = 0; k < o; k++) { a += m * vnoise(x, y); x = x * 2.03 + 9; y = y * 2.03 + 4; m *= .5; } return a; };

function canvasTex(w, h, draw, rx = 1, ry = 1, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const grey = (v) => `rgb(${v | 0},${v | 0},${v | 0})`;

const TX = {
  grass: canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#575c3c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) { const x = rand() * w, y = rand() * h, l = 3 + rand() * 7, k = rand();
      g.strokeStyle = `rgba(${70 + k * 72},${78 + k * 58},${44 + k * 36},.5)`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rand() - .5) * 4, y - l); g.stroke(); }
  }, 60, 60),
  gravel: canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#57534d'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6500; i++) { const v = 70 + rand() * 110, r = 2 + rand() * 5; g.fillStyle = `rgb(${v},${v * .97},${v * .91})`;
      g.beginPath(); g.ellipse(rand() * w, rand() * h, r, r * (.6 + rand() * .4), rand() * 3, 0, 7); g.fill(); }
  }, 1, 1),
  stone: canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#2b2926'; g.fillRect(0, 0, w, h);
    let y = 0; while (y < h) { const rh = Math.min(h - y, 26 + rand() * 40); let x = -rand() * 60;
      while (x < w) { const rw = 50 + rand() * 130, v = 88 + rand() * 75, t = rand() * 16;
        g.fillStyle = `rgb(${v + t},${v + t * .5},${v - t * .3})`; g.beginPath(); g.roundRect(x + 2, y + 2, rw - 4, rh - 4, 5); g.fill();
        for (let k = 0; k < 24; k++) { g.fillStyle = `rgba(${rand() > .5 ? 255 : 0},${rand() > .5 ? 240 : 0},220,.05)`; g.fillRect(x + 3 + rand() * (rw - 12), y + 3 + rand() * (rh - 8), rand() * 34, 2 + rand() * 4); }
        x += rw; } y += rh; }
  }, 1, 1),
  cedar: canvasTex(512, 512, (g, w, h) => {
    for (let i = 0; i < 8; i++) { const v = .82 + rand() * .3; g.fillStyle = `rgb(${158 * v},${98 * v},${56 * v})`; g.fillRect(0, i * 64, w, 64);
      for (let k = 0; k < 70; k++) { g.strokeStyle = `rgba(${rand() > .5 ? '60,28,10' : '230,170,110'},.14)`; const y = i * 64 + rand() * 64; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + rand() * 8 - 4, 340, y + rand() * 8 - 4, w, y); g.stroke(); }
      g.fillStyle = 'rgba(20,8,2,.75)'; g.fillRect(0, i * 64, w, 3); }
  }, 1, 1),
  spangle: canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const x = rand() * w, y = rand() * h, r = 5 + rand() * 13; g.fillStyle = `rgba(${rand() > .5 ? 235 : 40},0,0,.17)`; g.fillStyle = grey(70 + rand() * 120); g.globalAlpha = .35;
      g.beginPath(); for (let a = 0; a < 6; a++) g.lineTo(x + Math.cos(a + rand()) * r, y + Math.sin(a + rand()) * r); g.fill(); }
  }, 2, 2, false),
  fir: canvasTex(128, 512, (g, w, h) => {
    g.fillStyle = '#b88a58'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) { g.strokeStyle = `rgba(${rand() > .5 ? '90,50,20' : '235,195,140'},.2)`; const x = rand() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6, 170, x - 6, 340, x, h); g.stroke(); }
  }),
  glulam: canvasTex(1024, 256, (g, w, h) => {
    for (let i = 0; i < 12; i++) { const v = .92 + rand() * .14; g.fillStyle = `rgb(${226 * v},${190 * v},${126 * v})`; g.fillRect(0, i * h / 12, w, h / 12 + 1);
      for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(${rand() > .5 ? '140,96,40' : '255,232,180'},.2)`; const y = (i + rand()) * h / 12; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(300, y + rand() * 4 - 2, 700, y + rand() * 4 - 2, w, y); g.stroke(); } g.fillStyle = 'rgba(90,58,20,.55)'; g.fillRect(0, i * h / 12, w, 1.5); }
  }, 2, 1),
  glow: canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }),
};

const std = (o) => new THREE.MeshStandardMaterial(o);
const M = {
  galv: std({ side: THREE.DoubleSide, color: 0xcfd0ce, metalness: .78, roughness: .75, roughnessMap: TX.spangle }),
  galvD: std({ color: 0x8f979d, metalness: .85, roughness: .5 }),
  black: std({ color: 0x15161a, metalness: .55, roughness: .42 }),
  blackM: std({ color: 0x101114, metalness: .2, roughness: .6 }),
  conc: std({ color: 0xa8a49b, roughness: .92 }),
  fir: std({ map: TX.fir, roughness: .8 }),
  pt: std({ color: 0x9c8a57, roughness: .85 }),
  gold: std({ color: GOLD, metalness: .9, roughness: .28 }),
  white: std({ color: 0xe9ebee, metalness: .15, roughness: .3 }),
  joint: std({ color: 0x24262b, metalness: .7, roughness: .4 }),
  flash: std({ color: 0xd9dde0, metalness: .9, roughness: .3 }),
  membrane: std({ color: 0x1a1b1f, roughness: .7 }),
  vycor: std({ color: 0x23262d, roughness: .7 }),
  tape: std({ color: 0x0e0f11, roughness: .5 }),
  alum: std({ color: 0x1d1f24, metalness: .6, roughness: .45 }),
  ayc: std({ map: TX.glulam, roughness: .62 }), firP: std({ map: TX.fir, color: 0xd6d2cc, roughness: .66 }),
  bottle: std({ color: 0x3b2410, roughness: .1, metalness: .2 }), tv2: new THREE.MeshBasicMaterial({ color: 0x5f4a2c }), spaWarm: new THREE.MeshBasicMaterial({ color: 0x8a4a1c }),
  steel: std({ color: 0xc9ced4, metalness: .92, roughness: .27 }),
  hologram: new THREE.MeshBasicMaterial({ color: 0xffbe3a, transparent: true, opacity: .05, blending: THREE.AdditiveBlending, depthWrite: false }),
};

/* per-instance board UVs: xy scale, zw offset into a 4-board atlas */
function boardMaterial(extra = {}) {
  const m = std({ roughness: .66, metalness: 0, ...extra });
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute vec4 iuv; attribute vec2 isk;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n float kk=(position.x>0.?isk.x:isk.y)*position.z;\n#ifdef USE_MAP\n vMapUv = uv*iuv.xy+iuv.zw; vMapUv.x+=kk*iuv.x;\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x+=kk;');  // isk skews each end for 45-degree cuts
  };
  return m;
}
M.field = boardMaterial(); M.border = boardMaterial();

/* GSX marks: drawn once at load, redrawn when the font and logo are in */
const REDRAW = [], brandTex = (w, h, draw) => { const t = canvasTex(w, h, () => { }); const go = (im) => { const g = t.image.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, w, h, im); t.needsUpdate = true; }; REDRAW.push(go); return t; };
const gsxText = (g, w, h, fill) => { g.fillStyle = fill; g.font = `900 ${h * 1.12}px "Nunito Sans",Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GSX', w / 2, h * .555, w * .96); };
const LOGOBOX = [28, 8, 176, 257], shieldTo = (g, im, x, y, h) => im && g.drawImage(im, LOGOBOX[0] * 2, LOGOBOX[1] * 2, LOGOBOX[2] * 2, LOGOBOX[3] * 2, x, y, h * LOGOBOX[2] / LOGOBOX[3], h);
M.inlay = std({ roughness: .66, alphaTest: .5, alphaMap: brandTex(1024, 384, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); gsxText(g, w, h, '#fff'); }) });
{ const t = brandTex(512, 192, (g, w, h) => gsxText(g, w, h, '#e2ac2c')); M.brand = std({ map: t, transparent: true, roughness: .4, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0 }); M.mat = std({ map: t, transparent: true, roughness: .95 }); }
M.shield = new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, map: brandTex(512, 570, (g, w, h, im) => shieldTo(g, im, (w - h * .96 * LOGOBOX[2] / LOGOBOX[3]) / 2, h * .02, h * .96)) });
M.tv = new THREE.MeshBasicMaterial({ map: brandTex(1024, 576, (g, w, h, im) => { const r = g.createLinearGradient(0, 0, w, h); r.addColorStop(0, '#0c1c3a'); r.addColorStop(.55, '#3a2a10'); r.addColorStop(1, '#120d06'); g.fillStyle = r; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(212,158,27,.28)'; g.beginPath(); g.moveTo(0, h); g.lineTo(w * .3, h * .52); g.lineTo(w * .46, h * .74); g.lineTo(w * .68, h * .36); g.lineTo(w, h); g.fill(); if (im) g.drawImage(im, 212, 130, 600, 600 * 272.69 / 725); }) });
M.gobo = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: M.shield.map });
{ const weave = (g, w, h) => { g.fillStyle = 'rgba(16,17,20,.82)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(70,72,78,.16)'; for (let i = 0; i < w; i += 4) g.fillRect(i, 0, 1, h); for (let i = 0; i < h; i += 4) g.fillRect(0, i, w, 1); };
  const mk = (t) => Object.assign(std({ map: t, transparent: true, side: THREE.DoubleSide, roughness: .85, depthWrite: false }), { rx: 1, ry: 1 }); M.screen = mk(brandTex(512, 512, weave)); M.screenL = mk(brandTex(1024, 850, (g, w, h, im) => { weave(g, w, h); if (im) { const k = 560; g.globalAlpha = .6; g.drawImage(im, (w - k) / 2, 270, k, k * 272.69 / 725); g.globalAlpha = 1; } })); }

/* unit geometries */
function boardGeo(w = 5.5 * IN, t = 1 * IN) {
  const g = new THREE.BoxGeometry(1, t, w), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + .5, Math.abs(n.getY(i)) > .5 ? p.getZ(i) / w + .5 : clamp(p.getY(i) / t + .5) * .16 + .08);
  return g;
}
function mitreGeo(pts, t = IN, alongZ = false, w = 5.5 * IN) { /* pts: plan polygon [x,z]; long axis grain */
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); g.rotateX(-PI / 2); g.translate(0, -t / 2, 0);
  const xs = pts.map(q => q[0]), zs = pts.map(q => q[1]), x0 = Math.min(...xs), z0 = Math.min(...zs);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) alongZ ? uv.setXY(i, (p.getZ(i) - z0) / 20, clamp((p.getX(i) - x0) / w)) : uv.setXY(i, (p.getX(i) - x0) / 20, clamp((p.getZ(i) - z0) / w));
  return g;
}
/* C-section: web on x=0, length along +z (unit), centred on y */
function cGeo(web = 6 * IN, fl = 1.625 * IN, lip = .5 * IN, t = .11 * IN) {
  const h = web / 2, s = new THREE.Shape();
  [[0, -h], [fl, -h], [fl, -h + lip], [fl - t, -h + lip], [fl - t, -h + t], [t, -h + t], [t, h - t], [fl - t, h - t], [fl - t, h - lip], [fl, h - lip], [fl, h], [0, h]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
  return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
}
const uGeo = cGeo(6.12 * IN, 1.5 * IN, .12 * IN, .1 * IN);
const boxG = new THREE.BoxGeometry(1, 1, 1), cylG = new THREE.CylinderGeometry(.5, .5, 1, 10);

/* ---------- Batch: one InstancedMesh, each instance has a landing time ---------- */
const BATCH = [], EVENTS = [], DRONES = [];           // EVENTS[step] = [{t,p}]  DRONES[step][d] = jobs
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q0 = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const STAGE = [66, 3, 32];

class Batch {
  /* items: {p,r,s,uv, t0,t1, from:[dx,dy,dz], mode:'fly'|'slide'|'grow'} */
  constructor({ geo, mat, step, items, layer = 0, ghost = true, shadow = true, parent, name = '', tint = 0, spark = true }) {
    Object.assign(this, { step, items, layer, name, state: '' });
    const g = items[0].uv ? geo.clone() : geo;
    if (items[0].uv) g.setAttribute('iuv', new THREE.InstancedBufferAttribute(new Float32Array(items.flatMap(i => i.uv)), 4));
    if (items.some(i => i.sk)) g.setAttribute('isk', new THREE.InstancedBufferAttribute(new Float32Array(items.flatMap(i => i.sk || [0, 0])), 2));
    this.mesh = new THREE.InstancedMesh(g, mat, items.length); this.mesh.castShadow = shadow; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    if (tint) { const c = new THREE.Color(); items.forEach((_, i) => { const v = 1 - rand() * tint; this.mesh.setColorAt(i, c.setRGB(v, v, v)); }); }
    parent.add(this.mesh);
    if (ghost) { this.ghost = new THREE.InstancedMesh(geo, M.hologram, items.length); this.ghost.frustumCulled = false; parent.add(this.ghost); }
    for (const it of items) {
      it.q = new THREE.Quaternion().setFromEuler(_e.set(...(it.r || [0, 0, 0]))); it.s = it.s || [1, 1, 1];
      it.m = new THREE.Matrix4().compose(_p.set(...it.p), it.q, _s.set(...it.s));
      if (spark) (EVENTS[step] ||= []).push({ t: it.t1, p: it.at || it.p });
    }
    BATCH.push(this);
  }
  pose(it, lt) {
    const e = clamp((lt - it.t0) / (it.t1 - it.t0)); if (e <= 0) return ZERO; if (e >= 1) return it.m;
    const mode = it.mode || 'fly', [x, y, z] = it.p; let k = 1; _q0.copy(it.q);
    if (mode === 'grow') { return _m.compose(_p.set(x, y, z), it.q, _s.set(it.s[0] * sm(e), it.s[1] * sm(e), it.s[2] * sm(e))); }
    if (mode === 'slide') { const u = 1 - sm(e), f = it.from; _p.set(x + f[0] * u, y + f[1] * u, z + f[2] * u); k = Math.min(1, e * 6); }
    else { const f = it.abs || STAGE, h = sm(e / .72), top = Math.max(y, f[1]) + 5;
      _p.set(lerp(f[0], x, h), e < .4 ? lerp(f[1], top, sm(e / .4)) : lerp(top, y, sm((e - .5) / .5)), lerp(f[2], z, h)); k = Math.min(1, e * 7);
      _q.setFromEuler(_e.set(0, (1 - sm(e / .8)) * .9, 0)); _q0.premultiply(_q); }
    return _m.compose(_p, _q0, _s.set(it.s[0] * k, it.s[1] * k, it.s[2] * k));
  }
  update(step, lt, explode) {
    const y = this.layer * explode; this.mesh.position.y = y; if (this.ghost) this.ghost.position.y = y;
    const st = step < this.step ? 'pre' : step > this.step ? 'post' : 'live';
    if (st !== 'live' && st === this.state) return;
    this.state = st; this.mesh.visible = st !== 'pre'; if (this.ghost) this.ghost.visible = st === 'live';
    if (st === 'pre') return;
    const n = this.items.length, reveal = clamp(lt / 1.6);
    for (let i = 0; i < n; i++) { const it = this.items[i]; this.mesh.setMatrixAt(i, st === 'post' ? it.m : this.pose(it, lt));
      if (st === 'live' && this.ghost) this.ghost.setMatrixAt(i, lt >= it.t1 || i / n > reveal ? ZERO : it.m); }
    this.mesh.instanceMatrix.needsUpdate = true; if (st === 'live' && this.ghost) this.ghost.instanceMatrix.needsUpdate = true;
  }
}
/* fly items in with 4 lift drones; items the drones can't cover fly alone */
function fleet(step, items, a, b, dur = 1.7) {
  const n = items.length, jobs = (DRONES[step] ||= [[], [], [], []]), free = [a, a + .25, a + .5, a + .75];
  items.forEach((it, i) => { it.t0 = lerp(a, b - dur, n < 2 ? 0 : i / (n - 1)); it.t1 = it.t0 + dur;
    const d = free.findIndex(f => f <= it.t0 + .01); if (d >= 0) { jobs[d].push(it); free[d] = it.t1 + .7; } });
  return items;
}
function stagger(items, a, b, dur = .7) { const n = items.length; items.forEach((it, i) => { it.t0 = lerp(a, b - dur, n < 2 ? 0 : i / (n - 1)); it.t1 = it.t0 + dur; }); return items; }
