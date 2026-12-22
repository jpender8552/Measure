/* ---------- the deck: one parametric model, feet. x = right (from the yard), y = up, z = out from the house ---------- */
const deck = new THREE.Group(); scene.add(deck);
const DUR = [16, 17, 15, 18, 22, 17, 16, 30, 16, 20, 18, 21, 18, 26], LIT = 12, FIN = 13;
const D = { HW: 30, H: 6, BW: 5.5 * IN, G: 3 / 16 * IN, OV: 1.08 * IN, rows: 46, DIV: [-10, 10] };
D.z0 = .036; D.ZE = D.z0 + (D.rows + 1) * (D.BW + D.G) - D.G; D.FD = D.ZE - D.OV; D.XE = D.HW + D.OV;
const TOJ = D.H - IN, JY = TOJ - 3 * IN, BOJ = TOJ - 6 * IN, BY = BOJ - 3 * IN, BOB = BOJ - 6 * IN;
const PX = [-29, -22.67, -16.33, -10, -3.33, 3.33, 10, 16.33, 22.67, 29], BZ = [7, 13.5, 20], piers = BZ.flatMap(z => PX.map(x => [x, z])), BAYS = [-30, -10, 10];
const heavy = (x, z) => (x <= -10 && (x === -29 || x === -10) && z === 20) || ((x === 10 || x === 29) && z !== 13.5);   // posts that also carry the pergola or roof
const ST = { w: 11.9, hw: 5.95, rise: .6, run: 10.125 * IN, n: 10, z: D.FD };
const Q = {};                                                                  // live quantities, read off the model
const add = (o) => new Batch({ parent: deck, ...o });

/* 1 foundation: Diamond Pier, larger heads where a roof post lands above */
{ const s = 1, head = new THREE.CylinderGeometry(.32, .5, .62, 4).toNonIndexed(); head.computeVertexNormals();
  add({ geo: head, mat: M.conc, step: s, items: fleet(s, piers.map(([x, z]) => { const k = heavy(x, z) ? 1.35 : 1; return { p: [x, .12, z], r: [0, PI / 4, 0], s: [k, 1, k] }; }), .8, 9.5) });
  const a = .72, pins = piers.flatMap(([x, z], i) => [0, 1, 2, 3].map(k => { const L = (heavy(x, z) ? 63 : 50) * IN, w = k * PI / 2, dx = Math.cos(w), dz = Math.sin(w), c = L / 2 - .55, q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-dx * Math.sin(a), Math.cos(a), -dz * Math.sin(a))), e = new THREE.Euler().setFromQuaternion(q);
    const t = 3 + i * .3 + k * .5; return { p: [x + dx * Math.sin(a) * c, .16 - Math.cos(a) * c, z + dz * Math.sin(a) * c], r: [e.x, e.y, e.z], s: [.1, L, .1], t0: t, t1: t + .5, mode: 'slide', from: [-dx * Math.sin(a) * 4, Math.cos(a) * 4, -dz * Math.sin(a) * 4], at: [x, .4, z] }; }));
  add({ geo: cylG, mat: M.galvD, step: s, items: pins, shadow: false }); Q.piers = piers.length; Q.pins = pins.length; Q.heavy = piers.filter(p => heavy(...p)).length;
  add({ geo: boxG, mat: M.galvD, step: s, items: stagger(piers.map(([x, z]) => ({ p: [x, .5, z], s: [.5, .14, .5], mode: 'slide', from: [0, 3, 0] })), 12.6, 16.2, .5) }); }

/* 2 ledger + flashing */
{ const s = 2, mid = BAYS.map(x => x + 10);
  add({ geo: boxG, mat: M.membrane, step: s, items: stagger(mid.map(x => ({ p: [x, 5.62, .09], s: [20, 1.05, .02], mode: 'slide', from: [0, 0, 4] })), .6, 3, 1.2) });
  add({ geo: uGeo, mat: M.galv, step: s, items: fleet(s, BAYS.map(x => ({ p: [x, JY, .11], r: [0, PI / 2, 0], s: [-1, 1, 20], at: [x + 10, JY, .2] })), 2.6, 7, 2.4) });
  const b = []; for (let i = 0; i < 60; i++) for (const r of [0, 1]) b.push({ p: [-29.5 + i + (r ? .25 : -.25), JY + (r ? .13 : -.13), .15], r: [PI / 2, 0, 0], s: [.055, .06, .055], mode: 'slide', from: [0, 0, 2.5] });
  add({ geo: cylG, mat: M.gold, step: s, ghost: false, shadow: false, items: stagger(b, 6.6, 11.4, .35) }); Q.ledgerScrews = b.length;
  add({ geo: boxG, mat: M.flash, step: s, items: stagger(mid.flatMap(x => [{ p: [x, 5.97, .1], s: [20, .5, .02], mode: 'slide', from: [0, 1.5, 2.5] }, { p: [x, 5.925, .2], s: [20, .02, .2], mode: 'slide', from: [0, 1.5, 2.5] }]), 11, 14.2, 1.2) }); }

/* 3 posts + boxed beams */
{ const s = 3, y0 = .57, h = BOB - y0;
  add({ geo: boxG, mat: M.fir, step: s, items: fleet(s, piers.map(([x, z]) => ({ p: [x, y0 + h / 2, z], s: [.458, h, .458] })), .6, 9) });
  add({ geo: boxG, mat: M.black, step: s, items: stagger(piers.map(([x, z]) => ({ p: [x, BOB - .1, z], s: [.52, .3, .52], mode: 'slide', from: [0, 1.6, 0] })), 7, 10.6, .5) });
  const it = []; for (const z of BZ) for (const x of BAYS) { it.push({ p: [x, BY, z + .068], r: [0, PI / 2, 0], s: [1, 1, 20], at: [x + 10, BY, z] }); it.push({ p: [x, BY, z - .068], r: [0, PI / 2, 0], s: [-1, 1, 20], at: [x + 10, BY, z] }); }
  add({ geo: uGeo, mat: M.galv, step: s, layer: 1.1, items: fleet(s, it, 9.6, 17.4, 2) }); Q.posts = piers.length; }

/* 4 joists + rims */
const JX = []; for (let x = -30; x <= 30; x++) if (Math.abs(x) !== 10) JX.push(x);
for (const d of D.DIV) JX.push(d - .25, d - .42, d + .25, d + .42); JX.push(-30 + 5.25 * IN, 30 - 5.25 * IN); JX.sort((a, b) => a - b);
const jl = D.FD - .2;
{ const s = 4, js = JX.map(x => ({ p: [x, JY, .13], s: [x > 0 ? -1 : 1, 1, jl], at: [x, JY + .3, 11] })); Q.joists = js.length;
  add({ geo: cGeo(), mat: M.galv, step: s, layer: 2.6, items: fleet(s, js, .6, 15.5, 1.6) });
  add({ geo: uGeo, mat: M.galv, step: s, layer: 2.6, items: fleet(s, BAYS.map(x => ({ p: [x, JY, D.FD], r: [0, PI / 2, 0], s: [1, 1, 20], at: [x + 10, JY, D.FD] })), 15, 18.8, 2) });
  add({ geo: uGeo, mat: M.galv, step: s, layer: 2.6, items: stagger([-1, 1].map(q => ({ p: [q * 30.02, JY, .13], s: [-q, 1, D.FD - .13], mode: 'slide', from: [q * 5, 0, 0], at: [q * 30, JY, 11] })), 17, 19.4, 1.4) });
  const c = JX.flatMap(x => [{ p: [x + (x > 0 ? .07 : -.07), JY, .19], s: [.02, .36, .16], mode: 'slide', from: [0, 2, 0] }, ...BZ.map(z => ({ p: [x + (x > 0 ? .06 : -.06), BOJ + .06, z], s: [.1, .16, .26], mode: 'slide', from: [0, 2, 0] }))]); Q.clips = c.length;
  add({ geo: boxG, mat: M.gold, step: s, layer: 2.6, ghost: false, shadow: false, items: stagger(c, 10, 21, .35) }); }

/* 5 blocking + lateral ties + wire rough-in */
const railPosts = [];
{ const s = 5, it = [], g = cGeo(); for (const z of [3.5, 7, 10.25, 13.5, 16.75, 20, D.FD - 5.25 * IN]) for (let i = 0; i < JX.length - 1; i++) { const a = JX[i], b = JX[i + 1], w = b - a - .02; if (w < .3) continue; it.push({ p: [a + .01, JY, z], r: [0, PI / 2, 0], s: [1, 1, w], at: [a + .5, JY + .3, z], mode: 'slide', from: [0, 3.2, 0] }); } Q.blocks = it.length;
  add({ geo: g, mat: M.galv, step: s, layer: 2.6, items: stagger(it, .6, 9.6, .7) });
  add({ geo: boxG, mat: M.black, step: s, layer: 2.6, ghost: false, items: stagger([-28.9, -17.1, -7.1, 7.1, 17.1, 28.9].map(x => ({ p: [x, JY, .6], s: [.1, .22, .9], mode: 'slide', from: [0, 2, 0] })), 9, 10.6, .5) });
  const wire = new THREE.MeshBasicMaterial({ color: 0xffb52e }), w = []; for (const z of [D.FD - .62]) for (let k = 0; k < 60; k++) w.push({ p: [-29.5 + k, JY - .1, z], s: [1.02, .035, .035] }); for (const x of [-29.45, 29.45]) for (let k = 0; k < 21; k++) w.push({ p: [x, JY - .1, .9 + k], s: [.035, .035, 1.02] });
  w.forEach(i => { i.mode = 'grow'; }); w.sort((a, b) => a.p[0] + a.p[2] * .2 - b.p[0] - b.p[2] * .2); add({ geo: boxG, mat: wire, step: s, layer: 2.6, ghost: false, shadow: false, items: stagger(w, 10.4, 15, .3) }); }

/* 6 stair: pad, stringers */
{ const s = 6, z = ST.z;
  add({ geo: boxG, mat: M.conc, step: s, items: fleet(s, [{ p: [0, -.13, z + ST.run * 9 + 1.35], s: [13.4, .32, 4.4] }], .5, 3.4, 2.6) });
  const pts = [[0, 5.317]], r = ST.rise, u = ST.run, c = 5.917; for (let k = 1; k <= 9; k++) { pts.push([u * k, c - r * k]); pts.push([u * k, Math.max(.03, c - r * (k + 1))]); } pts.push([6.7, .03], [0, 4.75]);
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(a => new THREE.Vector2(...a))), { depth: 1.5 * IN, bevelEnabled: false }); g.rotateY(-PI / 2);
  const it = []; for (let i = 0; i < 16; i++) it.push({ p: [-5.85 + i * .78 + .06, 0, z], at: [-5.85 + i * .78, 3, z + 4] }); Q.stringers = 16;
  add({ geo: g, mat: M.pt, step: s, items: fleet(s, it, 3, 12, 1.8) });
  add({ geo: boxG, mat: M.galvD, step: s, ghost: false, items: stagger(it.map(i => ({ p: [i.p[0] - .06, 5.05, z + .05], s: [.17, .5, .1], mode: 'slide', from: [0, 0, 2] })), 11, 14, .4) });
  add({ geo: boxG, mat: M.pt, step: s, items: stagger([{ p: [0, .09, z + u * 9 - .34], s: [11.6, .12, .45], mode: 'slide', from: [0, 0, 5] }], 12.6, 14.2, 1) }); }

/* 7 decking: field in three 20-foot bays, two dividers, mitered picture frame */
const SCREW = [];
{ const s = 7, it = [], P = D.BW + D.G, y = D.H - IN / 2, B = D.BW, X = D.XE, Z = D.ZE, h = B / 2 + D.G, bays = [[-X + B + D.G, -10 - h], [-10 + h, 10 - h], [10 + h, X - B - D.G]];
  for (let i = 0; i < D.rows; i++) for (const k of [1, 0, 2]) { const [a, b] = bays[k], fl = b - a, cx = (a + b) / 2, o = rand() * (1 - fl / 20), v = Math.floor(rand() * 4); it.push({ p: [cx, y, D.z0 + B / 2 + i * P], s: [fl, 1, 1], uv: [fl / 20, .25, o, v * .25], at: [cx + (rand() - .5) * 14, y, D.z0 + i * P] }); }
  Q.field = it.length; add({ geo: boardGeo(), mat: M.field, step: s, layer: 5.2, tint: .13, items: fleet(s, it, .5, 21.5, 1.5) });
  it.forEach(b => { for (const j of JX) if (Math.abs(j - b.p[0]) < b.s[0] / 2) for (const e of [-.14, .14]) SCREW.push({ t: b.t1 + .25, p: [j, D.H + .003, b.p[2] + e] }); });
  const one = (g, f, t, at, i) => add({ geo: g, mat: M.border, step: s, layer: 5.2, items: [{ p: [0, y, 0], uv: [1, .25, .05, (i % 4) * .25], mode: 'slide', from: f, t0: t, t1: t + 1.6, at }] });
  one(mitreGeo([[-X, D.z0], [-X + B, D.z0], [-X + B, Z - B], [-X, Z]], IN, true), [-5, 1, 0], 21.6, [-X, y, 11], 0); one(mitreGeo([[X - B, D.z0], [X, D.z0], [X, Z], [X - B, Z - B]], IN, true), [5, 1, 0], 22, [X, y, 11], 1);
  D.DIV.forEach((c, i) => one(mitreGeo([[c - B / 2, D.z0], [c + B / 2, D.z0], [c + B / 2, Z], [c - B / 2, Z]], IN, true), [0, 6, 0], 22.8 + i * .5, [c, y, 11], 2 + i));
  one(mitreGeo([[-X, Z], [-X + B, Z - B], [-10 - h, Z - B], [-10 - h, Z]]), [0, 1, 5], 24.2, [-20, y, Z], 0); one(mitreGeo([[-10 + h, Z], [-10 + h, Z - B], [10 - h, Z - B], [10 - h, Z]]), [0, 1, 5], 24.7, [0, y, Z], 1); one(mitreGeo([[10 + h, Z], [10 + h, Z - B], [X - B, Z - B], [X, Z]]), [0, 1, 5], 25.2, [20, y, Z], 2);
  for (const [x, t] of [[-X + B / 2, 23.4], [X - B / 2, 23.8], [-10, 24.6], [10, 25]]) for (let z = .5; z < Z - .5; z += 1) for (const e of [-.14, .14]) SCREW.push({ t: t + z * .05, p: [x + e, D.H + .003, z] });
  for (const j of JX) for (const e of [-.14, .14]) if (Math.abs(Math.abs(j) - 10) > .23) SCREW.push({ t: 26.4 + Math.abs(j) * .05, p: [j, D.H + .003, Z - B / 2 + e] });
  SCREW.sort((a, b) => a.t - b.t); Q.screws = SCREW.length; }
const screwMat = new THREE.MeshBasicMaterial({ color: 0xffc23c, transparent: true });
const screwMesh = new THREE.InstancedMesh(new THREE.CircleGeometry(.034, 8).rotateX(-PI / 2), screwMat, 900); screwMesh.frustumCulled = false; deck.add(screwMesh);
function updateScrews(step, lt, ex) { screwMesh.visible = step === 7; if (step !== 7) return; let a = 0, b = SCREW.length; while (a < b) { const c = (a + b) >> 1; SCREW[c].t <= lt ? a = c + 1 : b = c; } const e = a; while (a > 0 && e - a < 900 && SCREW[a - 1].t > lt - 1.5) a--; for (let i = a; i < e; i++) screwMesh.setMatrixAt(i - a, _m.makeTranslation(...SCREW[i].p)); screwMesh.count = e - a; screwMesh.instanceMatrix.needsUpdate = true; screwMesh.position.y = 5.2 * ex; screwMat.opacity = 1 - sm((lt - 27.8) / 1.6); }

/* 8 fascia, risers, treads */
{ const s = 8, h = 9.2 * IN, y = TOJ - h / 2, fg = boardGeo(h, .58 * IN), it = [], uv = (l) => [l / 20, .25, rand() * .2, Math.floor(rand() * 4) * .25];
  for (const [x, l] of [[-24, 12.03], [24, 12.03], [-11.99, 11.98], [11.99, 11.98]]) it.push({ p: [x, y, D.FD + .026], r: [PI / 2, 0, 0], s: [l, 1, 1], uv: uv(l), mode: 'slide', from: [0, 0, 6] });
  for (const sd of [-1, 1]) for (const [z, l] of [[5.6, 11.08], [16.7, 11.1]]) it.push({ p: [sd * 30.048, y, z], r: [PI / 2, 0, PI / 2 * -sd].slice(0, 3), q: 1, s: [l, 1, 1], uv: uv(l), mode: 'slide', from: [sd * 6, 0, 0] });
  /* side fascia orientation: grain along z, face to the side */
  it.slice(4).forEach(i => { const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(Math.sign(i.p[0]), 0, 0), new THREE.Vector3(0, Math.sign(i.p[0]), 0)))); i.r = [e.x, e.y, e.z]; });
  add({ geo: fg, mat: M.border, step: s, layer: 3.4, items: stagger(it, .5, 6, 1.4) });
  const ri = [], tr = [], u = ST.run; for (let k = 0; k < 10; k++) ri.push({ p: [0, D.H - .6 * k - .083 - .2585, ST.z + u * k + .03], r: [PI / 2, 0, 0], s: [ST.w, 1, 1], uv: uv(12), mode: 'slide', from: [0, 0, 5] });
  for (let k = 1; k < 10; k++) for (const b of [0, 1]) tr.push({ p: [0, D.H - .6 * k - IN / 2, ST.z + u * (k - 1) + .055 + D.BW / 2 + b * (D.BW + D.G) + (b ? 0 : 0)], s: [ST.w + .06, 1, 1], uv: uv(12), tr: b });
  add({ geo: boardGeo(6.2 * IN, .75 * IN), mat: M.border, step: s, items: stagger(ri.reverse(), 5.2, 9.4, 1) }); add({ geo: boardGeo(), mat: M.field, step: s, tint: .1, items: fleet(s, tr.reverse(), 8, 14.4, 1.3) }); Q.treads = 9; Q.risers = 10; }

/* 9 Fulton rail: black steel, 36 in panels, 2 in posts */
{ const s = 9, e = .27, X = 30 - e + .02, Zr = D.FD - e, y0 = D.H, h = 3.08; const deckPosts = [[-X, .22], [-X, 7.45], [-X, 14.7], [-X, Zr], [-21.9, Zr], [-14, Zr], [-6.1, Zr], [6.1, Zr], [14, Zr], [21.9, Zr], [X, Zr], [X, 14.7], [X, 7.45], [X, .22]]; railPosts.push(...deckPosts);
  const posts = deckPosts.map(([x, z]) => ({ p: [x, y0 + h / 2, z], s: [.167, h, .167] })), caps = [], bal = [], rails = [], u = ST.run, sx = 6.1 - .24, sl = Math.atan2(ST.rise, u), nose = (z) => D.H - (z - ST.z) * ST.rise / u;
  const mids = [[ST.z + u * 4.5, D.H - .6 * 5], [ST.z + u * 9 + .3, .03]];
  for (const sd of [-1, 1]) for (const [z, yb] of mids) { const top = nose(z) + 3.35; posts.push({ p: [sd * sx, (yb + top) / 2, z], s: [.167, top - yb, .167] }); }
  posts.forEach(p => { const t = p.p[1] + p.s[1] / 2, b = p.p[1] - p.s[1] / 2; caps.push({ p: [p.p[0], t + .02, p.p[2]], s: [.21, .05, .21], mode: 'slide', from: [0, 2, 0] }, { p: [p.p[0], b + .03, p.p[2]], s: [.3, .07, .3], mode: 'slide', from: [0, 2, 0] }); });
  const run = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) - .17, ry = Math.atan2(-dz, dx), n = Math.floor(L / (4.4 * IN)); const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, id = rails.length;
    rails.push({ p: [mx, y0 + 2.93, mz], r: [0, ry, 0], s: [L, .12, .13], g: id }, { p: [mx, y0 + .28, mz], r: [0, ry, 0], s: [L, .1, .1], g: id });
    for (let i = 1; i < n; i++) { const t = (i / n - .5) * L; bal.push({ p: [mx + Math.cos(ry) * t, y0 + 1.6, mz - Math.sin(ry) * t], s: [.052, 2.6, .052], g: id, r: [0, ry, 0] }); } };
  [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12].map(i => [i, i + 1]).forEach(([a, b]) => run(deckPosts[a], deckPosts[b]));
  const flights = [[Zr + .1, mids[0][0]], [mids[0][0], mids[1][0]]]; for (const sd of [-1, 1]) for (const [za, zb] of flights) { const id = rails.length, x = sd * sx, zm = (za + zb) / 2, dl = (zb - za) / Math.cos(sl) - .14; for (const [o, w] of [[3.2, .12], [.42, .1]]) rails.push({ p: [x, nose(zm) + o, zm], r: [sl, 0, 0], s: [w, w, dl], g: id }); const n = Math.floor((zb - za) / (4.4 * IN)); for (let i = 1; i < n; i++) { const z = lerp(za, zb, i / n); bal.push({ p: [x, nose(z) + 1.81, z], s: [.052, 2.72, .052], g: id }); } }
  const T = (g) => 5.4 + g / 32 * 10; for (const L of [rails, bal]) L.forEach(i => { i.t0 = T(i.g); i.t1 = i.t0 + 1.6; i.mode = 'slide'; i.from = [Math.sign(i.p[0]) * 1.5, 5, 3]; });
  add({ geo: boxG, mat: M.black, step: s, layer: 7.2, items: fleet(s, posts, 0.5, 6.6, 1.4) }); add({ geo: boxG, mat: M.black, step: s, layer: 7.2, items: rails }); add({ geo: boxG, mat: M.black, step: s, layer: 7.2, items: bal, spark: false, ghost: false }); add({ geo: boxG, mat: M.black, step: s, layer: 7.2, ghost: false, items: stagger(caps, 14.6, 17, .5) });
  const hr = []; for (const sd of [-1, 1]) { const za = ST.z + .25, zb = mids[1][0], zm = (za + zb) / 2; hr.push({ p: [sd * (sx - .25), nose(zm) + 2.95, zm], r: [sl + PI / 2, 0, 0], s: [.13, (zb - za) / Math.cos(sl), .13], mode: 'slide', from: [-sd * 3, 2, 0] }); }
  add({ geo: cylG, mat: M.black, step: s, layer: 7.2, items: stagger(hr, 16.6, 19, 1.2) }); Q.panels = 16; Q.rposts = posts.length; D.nose = nose; D.sx = sx; D.railRuns = rails; D.railPostItems = posts; }

/* 10 louvered pergola: hung at the house, front posts straight over deck posts */
const louvres = []; let louvreMesh; const PG = { x0: -29, x1: -10, z: 20 };
{ const s = 10, w = PG.x1 - PG.x0, cx = (PG.x0 + PG.x1) / 2, b = (p, q, o) => ({ p, s: q, ...o });
  add({ geo: boxG, mat: M.black, step: s, layer: 10, items: fleet(s, [PG.x0, PG.x1].map(x => b([x, (D.H + 14.6) / 2, PG.z], [.56, 8.6, .56])), .5, 4, 2) });
  add({ geo: boxG, mat: M.black, step: s, layer: 10, items: stagger([PG.x0, PG.x1].map(x => b([x, D.H + .05, PG.z], [.95, .1, .95], { mode: 'slide', from: [0, 2, 0] })), 2.6, 4, .6) });
  add({ geo: boxG, mat: M.black, step: s, layer: 10, items: fleet(s, [b([cx, 15, .28], [w + .56, .9, .3]), b([cx, 15, PG.z], [w + .56, .9, .56]), ...[PG.x0, cx, PG.x1].map(x => b([x, 15, PG.z / 2], [.42, .9, PG.z]))], 3.6, 9, 2.2) });
  const n = 28; for (let i = 0; i < n; i++) for (const q of [-1, 1]) louvres.push({ p: [cx + q * w / 4, 15.1, .85 + i * (PG.z - 1.4) / (n - 1)], s: [w / 2 - .5, .07, .64] }); Q.louvres = louvres.length;
  louvreMesh = add({ geo: boxG, mat: M.black, step: s, layer: 10, items: fleet(s, louvres, 8.4, 17, 1.5) }); }

/* 11 heavy-timber gable cover: four 8x8 posts over deck posts, three trusses, cedar ceiling, standing seam */
const RC = { x0: 10, x1: 29, zs: [7, 13.5, 20], y: 15.6, pitch: Math.atan(5 / 12) }; RC.cx = (RC.x0 + RC.x1) / 2; RC.ry = RC.y + (RC.x1 - RC.x0) / 2 * 5 / 12;
{ const s = 11, { x0, x1, cx, y, pitch: a, ry } = RC, w = x1 - x0, layer = 10, tim = M.timber = std({ map: TX.fir, color: 0xb9977c, roughness: .72 }), T = (p, q, r, o) => ({ p, s: q, r, ...o }), sld = (f) => ({ mode: 'slide', from: f }), rl = w / 2 / Math.cos(a);
  add({ geo: boxG, mat: tim, step: s, layer, items: fleet(s, [x0, x1].flatMap(x => [7, 20].map(z => T([x, (D.H + y - 1) / 2, z], [.62, y - 1 - D.H, .62]))), .5, 4.6, 1.9) });
  add({ geo: boxG, mat: tim, step: s, layer, items: fleet(s, [x0, x1].map(x => T([x, y - .5, 13.1], [.5, 1, 18.4])), 4, 7, 2.1) });
  const tr = [], pl = []; RC.zs.forEach((z) => { tr.push(T([cx, y - .1, z], [w + .4, .8, .48]), T([cx, (y + ry) / 2 + .1, z], [.5, ry - y - .2, .46])); for (const q of [-1, 1]) { tr.push(T([cx + q * w / 4, (y + ry) / 2 + .12, z], [rl + .3, .68, .48], [0, 0, -q * a])); tr.push(T([cx + q * 2.45, y + 1.12, z], [4.1, .42, .42], [0, 0, q * -.42])); } for (const f of [-.26, .26]) { pl.push(T([cx, y - .02, z + f], [1.5, .62, .05]), T([cx, ry - .32, z + f], [1.3, .8, .05])); for (const q of [-1, 1]) pl.push(T([cx + q * (w / 2 - .5), y + .06, z + f], [1.6, .6, .05])); } });
  add({ geo: boxG, mat: tim, step: s, layer, items: fleet(s, tr, 6.4, 12.4, 1.7) });
  for (const x of [x0, x1]) for (const z of [7, 20]) { pl.push(T([x, D.H + .3, z], [.7, .6, .7]), T([x, y - 1.15, z], [.7, .5, .7])); }
  add({ geo: boxG, mat: M.black, step: s, layer, ghost: false, items: stagger(pl.map(p => ({ ...p, ...sld([0, 0, 1.5]) })), 5, 13.4, .5) });
  add({ geo: boxG, mat: tim, step: s, layer, items: stagger([x0, x1].flatMap(x => [[7, 1], [20, -1]].map(([z, q]) => T([x, y - 2.1, z + q * 1.15], [.42, 3.1, .42], [q * .78, 0, 0], sld([0, 3, 0])))), 7, 9, .8) });
  const oh = 1.9, pw = w / 2 + oh, pr = pw / Math.cos(a), n = 9, deckB = [], pan = [], seam = [], zc = 13.1, zl = 18.8; for (const q of [-1, 1]) for (let i = 0; i < n; i++) { const d = (i + .5) / n * pr, X = cx + q * d * Math.cos(a), Y = ry + .62 - d * Math.sin(a), up = (h) => [X + q * h * Math.sin(a), Y + h * Math.cos(a), zc]; deckB.push(T(up(0), [pr / n + .01, .14, zl], [0, 0, -q * a], { o: d })); pan.push(T(up(.16), [pr / n + .01, .1, zl + .3], [0, 0, -q * a], { o: d })); const e = (i + .02) / n * pr; seam.push(T([cx + q * e * Math.cos(a) + q * .28 * Math.sin(a), ry + .62 - e * Math.sin(a) + .28 * Math.cos(a), zc], [.07, .16, zl + .3], [0, 0, -q * a], sld([0, 3, 0]))); } [deckB, pan].forEach(l => l.sort((p, q) => q.o - p.o));
  const cg = boxG.clone(), uv = cg.attributes.uv, ps = cg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getZ(i) * 3, ps.getX(i) * .5 + .5); const ct = TX.cedar.clone(); ct.needsUpdate = true;
  add({ geo: cg, mat: std({ map: ct, roughness: .6 }), step: s, layer, items: fleet(s, deckB, 11.6, 16.2, 1.5) }); add({ geo: boxG, mat: H.roof, step: s, layer, items: fleet(s, pan, 15, 19.2, 1.4) }); add({ geo: boxG, mat: H.trim, step: s, layer, ghost: false, spark: false, items: stagger([...seam, T([cx, ry + .95, zc], [.6, .12, zl + .4], [0, 0, 0], sld([0, 3, 0]))], 17.6, 20.4, .6) }); Q.trusses = 3; }
function setLouvres(k) { const a = k * 1.25; for (const it of louvres) { it.q.setFromEuler(_e.set(a, 0, 0)); it.m.compose(_p.set(...it.p), it.q, _s.set(...it.s)); } louvreMesh.state = ''; }

/* 11 low-voltage LED + furniture */
const LED = new THREE.MeshBasicMaterial({ color: 0x332a1c }), GLOW = new THREE.MeshBasicMaterial({ map: TX.glow, color: 0xffb765, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
const LAMPS = [];
{ const s = LIT, strips = [], dots = [], pools = []; const slide = { mode: 'slide', from: [0, 2, 1] };
  D.railRuns.forEach((r, i) => { if (i % 2 === 0) { const v = [...r.s]; const long = v[0] > v[2]; strips.push({ p: [r.p[0], r.p[1] - .075, r.p[2]], r: r.r, s: long ? [v[0], .025, .05] : [.05, .025, v[2]], ...slide }); } });
  D.railPostItems.forEach(p => dots.push({ p: [p.p[0], p.p[1] + p.s[1] / 2 + .055, p.p[2]], s: [.14, .035, .14], ...slide }));
  for (let k = 1; k < 10; k++) for (const x of [-4.4, -1.5, 1.5, 4.4]) { const z = ST.z + ST.run * k + .068, y = D.H - .6 * k - .2; dots.push({ p: [x, y, z], s: [.34, .05, .02], ...slide }); pools.push({ p: [x, D.H - .6 * (k + 1) + .012 + (k === 9 ? -.0 : 0), z + .3], r: [-PI / 2, 0, 0], s: [2.7, 1.1, 1] }); }
  for (const sd of [-1, 1]) { for (let i = 0; i < 6; i++) { const x = sd * (7.6 + i * 4); dots.push({ p: [x, D.H + .006, D.ZE - .62], s: [.14, .02, .14], ...slide }); pools.push({ p: [x, D.H + .014, D.ZE - .9], r: [-PI / 2, 0, 0], s: [2.6, 2.6, 1] }); } for (const z of [2.2, 5.6, 9.2, 12.8, 16.4, 19.6]) { dots.push({ p: [sd * 29.1, D.H + .006, z], s: [.14, .02, .14], ...slide }); pools.push({ p: [sd * 28.9, D.H + .014, z], r: [-PI / 2, 0, 0], s: [2.6, 2.6, 1] }); } }
  const cx = (PG.x0 + PG.x1) / 2, w = PG.x1 - PG.x0; strips.push({ p: [cx, 14.62, .46], s: [w - .5, .04, .05], ...slide }, { p: [cx, 14.62, PG.z - .28], s: [w - .5, .04, .05], ...slide }, { p: [PG.x0 + .24, 14.62, 10], s: [.05, .04, 19.2], ...slide }, { p: [PG.x1 - .24, 14.62, 10], s: [.05, .04, 19.2], ...slide });
  for (const x of [-18, 18]) strips.push({ p: [x, TOJ - 9.4 * IN, D.FD + .02], s: [23.9, .03, .05], ...slide }); for (const x of [-30.03, 30.03]) strips.push({ p: [x, TOJ - 9.4 * IN, 11], s: [.05, .03, 21.8], ...slide });
  for (const x of [RC.x0 + .3, RC.x1 - .3]) strips.push({ p: [x, RC.y + .03, 13.1], s: [.08, .04, 18], ...slide }); for (const q of [-1, 1]) for (const z of [9, 11.5, 15.5, 18]) dots.push({ p: [RC.cx + q * 5, RC.ry + .53 - 5 * 5 / 12, z], r: [0, 0, -q * RC.pitch], s: [.36, .03, .36], ...slide });
  for (let i = 0; i < 12; i++) pools.push({ p: [-28 + i * 5.1, .05, 21.8], r: [-PI / 2, 0, 0], s: [9, 7, 1] });
  add({ geo: boxG, mat: LED, step: s, layer: 7.2, ghost: false, shadow: false, items: stagger(strips, .4, 5, .8) }); add({ geo: boxG, mat: LED, step: s, layer: 7.2, ghost: false, shadow: false, items: stagger(dots, 1.5, 6.4, .6) });
  Q.fixtures = dots.length; const pm = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), GLOW, pools.length); pools.forEach((q, i) => pm.setMatrixAt(i, _m.compose(_p.set(...q.p), _q.setFromEuler(_e.set(...q.r)), _s.set(...q.s)))); pm.frustumCulled = false; pm.renderOrder = 4; deck.add(pm); D.pools = pm;
  for (const [x, y, z, c, i, d] of [[cx, 13.4, 10, 0xffb469, 130, 26], [19.6, 8.4, 13.4, 0xff8a36, 60, 17], [0, 7, 26, 0xffb469, 60, 18], [-17, 3.2, 24, 0xffa64d, 60, 24], [17, 3.2, 24, 0xffa64d, 60, 24], [0, 13, 4, 0xffb978, 110, 28], [RC.cx, 14.6, 13.4, 0xffb978, 130, 26]]) { const l = new THREE.PointLight(c, 0, d, 1.8); l.position.set(x, y, z); l.userData.i = i; deck.add(l); LAMPS.push(l); }
  /* transformer */
  add({ geo: boxG, mat: M.black, step: s, items: stagger([{ p: [-31, 4.2, .2], s: [.8, 1.2, .4], mode: 'slide', from: [0, 0, 3] }], .4, 1.6, .9) }); }

/* furniture, shown for scale */
const furn = new THREE.Group(); deck.add(furn); let FO = [0, 0]; const flames = [];
{ const cu = std({ color: 0xcfc6b6, roughness: .95 }), cd = std({ color: 0x3b3d42, roughness: .95 }), wd = H.cedar, rb = (w, h, d, x, y, z, m, r = .12, par = furn) => { const g = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, h / 2.1, w / 2.1, d / 2.1)), m); g.position.set(x + (par === furn ? FO[0] : 0), y, z + (par === furn ? FO[1] : 0)); g.castShadow = g.receiveShadow = true; par.add(g); return g; }, Y = D.H;
  FO = [7.1, 5];
  /* sectional around the fire table */
  const seat = (x, z, w, d, bx, bz) => { rb(w, .45, d, x, Y + .45, z, M.black, .05); rb(w - .06, .55, d - .06, x, Y + .95, z, cu, .16); if (bx) rb(.6, 1.35, d - .06, x + bx * (w / 2 - .3), Y + 1.7, z, cu, .2); if (bz) rb(w - .06, 1.35, .6, x, Y + 1.7, z + bz * (d / 2 - .3), cu, .2); };
  for (const x of [9.4, 12.2, 15]) seat(x, 3.1, 2.7, 2.8, 0, -1); seat(17.6, 3.1, 2.6, 2.8, 1, -1); for (const z of [5.9, 8.6]) seat(17.6, z, 2.6, 2.7, 1, 0); for (const z of [6.8, 9.7]) seat(7.2, z, 2.6, 2.5, -1, 0);
  rb(1.4, 1, .5, 10.4, Y + 1.75, 2.75, cd, .2); rb(1.4, 1, .5, 16.4, Y + 1.75, 2.75, cd, .2);
  rb(5.4, 1.35, 2.3, 12.4, Y + .7, 8.4, std({ color: 0x55534f, roughness: .85 }), .06); rb(3.9, .06, .7, 12.4, Y + 1.39, 8.4, M.blackM, .02);
  const fg = new THREE.PlaneGeometry(.75, 1.15, 1, 1).translate(0, .52, 0); D.flameMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 0 } },
    vertexShader: 'varying vec2 u; varying float s; void main(){u=uv; s=(modelMatrix*vec4(0.,0.,0.,1.)).x*3.7+(modelMatrix*vec4(0.,0.,0.,1.)).z; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 u; varying float s; uniform float t,k; void main(){ float w=sin(u.y*7.-t*9.+s)*.10*u.y+sin(u.y*13.-t*14.+s*2.)*.06*u.y; float x=abs(u.x-.5+w)*2.; float h=u.y*(1.15+.25*sin(t*7.+s*3.)); float f=smoothstep(1.,0.,x/(.85*(1.-h)+.001))*step(h,1.)*smoothstep(0.,.08,u.y); vec3 c=mix(vec3(1.7,.95,.3),vec3(1.2,.25,.04),h); gl_FragColor=vec4(c*f*k,f*k); }' });
  for (let i = 0; i < 9; i++) for (const r of [0, PI / 2]) { const f = new THREE.Mesh(fg, D.flameMat); f.position.set(17.85 + i * .41, Y + 1.38, 13.4 + (i % 2 ? .1 : -.1)); f.rotation.y = r; furn.add(f); }
  /* dining under the pergola */
  FO = [-6.8, 3.6];
  rb(11.4, .16, 3.2, -12.7, Y + 2.45, 7.4, wd, .04); for (const x of [-17.4, -8]) rb(.28, 2.4, 2.4, x, Y + 1.2, 7.4, M.black, .04);
  const chair = (x, z, r) => { const g = new THREE.Group(); rb(1.55, .16, 1.5, 0, 1.45, 0, cd, .07, g); rb(1.55, 1.5, .14, 0, 2.3, -.72, cd, .07, g); for (const a of [-.66, .66]) for (const b of [-.62, .62]) rb(.09, 1.4, .09, a, .7, b, M.black, .02, g); g.position.set(x + FO[0], Y, z + FO[1]); g.rotation.y = r; furn.add(g); }; for (const x of [-17, -14.85, -12.7, -10.55, -8.4]) { chair(x, 5.1, 0); chair(x, 9.7, PI); } chair(-19.6, 7.4, PI / 2); chair(-5.8, 7.4, -PI / 2);
  for (const x of [-14, -12.7, -11.4]) { rb(.24, .5, .24, x, Y + 2.78, 7.4, M.blackM, .04); const c = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 8), LED); c.position.set(x + FO[0], Y + 3.08, 7.4 + FO[1]); furn.add(c); }
  FO = [13.2, .1];
  /* grill island at the stone chimney */
  rb(6, 2.9, 2.2, 1.2, Y + 1.45, 1.75, H.cedar, .03); rb(6.3, .18, 2.45, 1.2, Y + 2.98, 1.75, std({ color: 0x2d2f33, roughness: .35 }), .04); rb(2.9, 1.05, 1.7, 2.1, Y + 3.55, 1.7, M.steel, .28); rb(2.2, .07, .1, 2.1, Y + 3.5, 2.65, M.black, .03); rb(2.7, .8, .06, 2.1, Y + 2.35, 2.88, M.steel, .02);
  FO = [0, 0];
  /* a pair of loungers in the open bay */
  for (const x of [-6.4, 6.4]) { const s = Math.sign(x); rb(2.2, .3, 5.4, x, Y + .75, 8.4, cu, .14); const b = rb(2.2, .3, 2.6, x, Y + 1.55, 4.9, cu, .14); b.rotation.x = .75; rb(2.3, .4, 7, x, Y + .4, 7.7, M.black, .05); rb(1.1, 1.2, 1.1, x - s * 2.3, Y + .6, 6, wd, .05); }
  /* planters */
  for (const [x, z] of [[-7.2, 20.8], [7.2, 20.8], [29, 1.3], [-10.6, 1.3], [-8.8, 20.8], [8.8, 20.8], [-29, 1.3]]) { rb(1.3, 1.7, 1.3, x, Y + .85, z, M.blackM, .05); const L = new THREE.InstancedMesh(new THREE.ConeGeometry(.045, 2.2, 4).translate(0, 1.1, 0), std({ color: 0x7f9656, roughness: 1 }), 46); for (let i = 0; i < 46; i++) L.setMatrixAt(i, _m.compose(_p.set(x + (rand() - .5) * .8, Y + 1.6, z + (rand() - .5) * .8), _q.setFromEuler(_e.set((rand() - .5) * .8, rand() * 6, (rand() - .5) * .8)), _s.setScalar(.7 + rand() * .6))); L.castShadow = true; furn.add(L); }
  furn.children.forEach((c, i) => { c.userData.y = c.position.y; c.userData.d = clamp(Math.abs(c.position.x) / 30) * 3; }); }
Object.values(EVENTS).forEach(e => e && e.sort((a, b) => a.t - b.t)); DRONES.forEach(s => s && s.forEach(j => j.sort((a, b) => a.t0 - b.t0)));
function updateFurniture(step, lt, ex) { furn.position.y = 5.2 * ex; furn.visible = step >= LIT; if (step < LIT) return; for (const c of furn.children) { const k = step > LIT ? 1 : sm((lt - 7 - c.userData.d) / 1.6); c.position.y = c.userData.y + (1 - k) * 16; c.visible = k > .01; } }
function setLights(k, t) { const f = k; LED.color.setRGB(.2 + 3.0 * f, .16 + 1.95 * f, .1 + .95 * f); GLOW.opacity = .5 * f * lerp(.2, 1, nightK); D.pools.visible = f > .01; const n = lerp(.12, 1, nightK); LAMPS.forEach((l, i) => l.intensity = l.userData.i * f * n * (i === 1 ? 1 + .12 * Math.sin(t * 11) + .08 * Math.sin(t * 17) : 1)); D.flameMat.uniforms.k.value = f; D.flameMat.uniforms.t.value = t; }
