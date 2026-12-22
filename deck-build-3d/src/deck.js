/* ---------- the deck: one parametric model, feet. x = right (from the yard), y = up, z = out from the house ---------- */
const deck = new THREE.Group(); scene.add(deck);
const DUR = [16, 17, 15, 18, 22, 17, 16, 36, 18, 21, 19, 21, 20, 20, 26], LIT = 13, FIN = 14;
const D = { HW: 30, H: 6, BW: 5.5 * IN, WW: 7.25 * IN, G: 3 / 16 * IN, OV: 1.3 * IN, rows: 44, DIV: [-10, 10] };
const PIT_ = D.BW + D.G; D.z0 = .036; D.ZE = D.z0 + D.rows * PIT_ + D.BW + D.G + D.WW; D.FD = D.ZE - D.OV; D.XE = D.HW + D.OV; D.BK = (3 * D.BW + 2 * D.G) / 2;
const TOJ = D.H - IN, JY = TOJ - 3 * IN, BOJ = TOJ - 6 * IN, BY = BOJ - 5 * IN, BOB = BOJ - 10 * IN;
const PX = [-29, -19.5, -10, 0, 10, 19.5, 29], BZ = [10, 20], piers = BZ.flatMap(z => PX.map(x => [x, z])), BAYS = [-30, -10, 10];
const heavy = (x) => Math.abs(x) === 29 || Math.abs(x) === 10;   // posts that also carry a roof
const ST = { w: 11.9, hw: 5.95, rise: .6, run: 10.125 * IN, n: 10, z: D.FD, no: D.OV };
const INL = { zc: D.z0 + 24 * PIT_ - D.G / 2, R: 15 * PIT_ };                    // diamond inlay: corners land on board gaps
const Q = {};                                                                  // live quantities, read off the model
const add = (o) => new Batch({ parent: deck, ...o });
const sl_ = (f) => ({ mode: 'slide', from: f });

/* 1 foundation */
{ const s = 1, head = new THREE.CylinderGeometry(.32, .5, .62, 4).toNonIndexed(); head.computeVertexNormals(); const k0 = 1.35;
  add({ geo: head, mat: M.conc, step: s, items: fleet(s, piers.map(([x, z]) => ({ p: [x, .12, z], r: [0, PI / 4, 0], s: [k0, 1, k0] })), .8, 9.5) });
  const a = .72, pins = piers.flatMap(([x, z], i) => [0, 1, 2, 3].map(k => { const L = 63 * IN, w = k * PI / 2, dx = Math.cos(w), dz = Math.sin(w), c = L / 2 - .55, q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-dx * Math.sin(a), Math.cos(a), -dz * Math.sin(a))), e = new THREE.Euler().setFromQuaternion(q);
    const t = 3 + i * .6 + k * .5; return { p: [x + dx * Math.sin(a) * c, .16 - Math.cos(a) * c, z + dz * Math.sin(a) * c], r: [e.x, e.y, e.z], s: [.1, L, .1], t0: t, t1: t + .5, mode: 'slide', from: [-dx * Math.sin(a) * 4, Math.cos(a) * 4, -dz * Math.sin(a) * 4], at: [x, .4, z] }; }));
  add({ geo: cylG, mat: M.galvD, step: s, items: pins, shadow: false }); Q.piers = piers.length; Q.pins = pins.length; Q.heavy = piers.filter(p => heavy(p[0])).length;
  add({ geo: boxG, mat: M.galvD, step: s, items: stagger(piers.map(([x, z]) => ({ p: [x, .5, z], s: [.5, .14, .5], ...sl_([0, 3, 0]) })), 12.6, 16.2, .5) }); }

/* 2 ledger + flashing */
{ const s = 2, mid = BAYS.map(x => x + 10);
  add({ geo: boxG, mat: M.membrane, step: s, items: stagger(mid.map(x => ({ p: [x, 5.62, .09], s: [20, 1.05, .02], mode: 'slide', from: [0, 0, 4] })), .6, 3, 1.2) });
  add({ geo: uGeo, mat: M.galv, step: s, items: fleet(s, BAYS.map(x => ({ p: [x, JY, .11], r: [0, PI / 2, 0], s: [-1, 1, 20], at: [x + 10, JY, .2] })), 2.6, 7, 2.4) });
  const b = []; for (let i = 0; i < 60; i++) for (const r of [0, 1]) b.push({ p: [-29.5 + i + (r ? .25 : -.25), JY + (r ? .13 : -.13), .15], r: [PI / 2, 0, 0], s: [.055, .06, .055], mode: 'slide', from: [0, 0, 2.5] });
  add({ geo: cylG, mat: M.gold, step: s, ghost: false, shadow: false, items: stagger(b, 6.6, 11.4, .35) }); Q.ledgerScrews = b.length;
  add({ geo: boxG, mat: M.flash, step: s, items: stagger(mid.flatMap(x => [{ p: [x, 5.97, .1], s: [20, .5, .02], mode: 'slide', from: [0, 1.5, 2.5] }, { p: [x, 5.925, .2], s: [20, .02, .2], mode: 'slide', from: [0, 1.5, 2.5] }]), 11, 14.2, 1.2) }); }

/* 3 posts + boxed 10 in beams on two lines */
{ const s = 3, y0 = .57, h = BOB - y0, bG = cGeo(10 * IN, 1.7 * IN, .5 * IN);
  add({ geo: boxG, mat: M.fir, step: s, items: fleet(s, piers.map(([x, z]) => ({ p: [x, y0 + h / 2, z], s: [.458, h, .458] })), .6, 8) });
  add({ geo: boxG, mat: M.black, step: s, items: stagger(piers.map(([x, z]) => ({ p: [x, BOB - .1, z], s: [.52, .3, .52], ...sl_([0, 1.6, 0]) })), 6.6, 9.8, .5) });
  const it = []; for (const z of BZ) for (const x of BAYS) for (const q of [1, -1]) it.push({ p: [x, BY, z - q * .145], r: [0, PI / 2, 0], s: [-q, 1, 20], at: [x + 10, BY, z] });
  add({ geo: bG, mat: M.galv, step: s, layer: 1.1, items: fleet(s, it, 9, 17.2, 2.2) }); Q.posts = piers.length; }

/* 4 joists + rims */
const JX = []; for (let x = -29; x <= 29; x++) if (![10, 29].includes(Math.abs(x))) JX.push(x);
for (const d of D.DIV) for (const o of [.2, .6, .86]) JX.push(d - o, d + o); for (const q of [-1, 1]) JX.push(q * 30, q * 29.45, q * 28.85); JX.sort((a, b) => a - b);
const jl = D.FD - .2;
{ const s = 4, js = JX.map(x => ({ p: [x, JY, .13], s: [x > 0 ? -1 : 1, 1, jl], at: [x, JY + .3, 11] })); Q.joists = js.length;
  add({ geo: cGeo(), mat: M.galv, step: s, layer: 2.6, items: fleet(s, js, .6, 15.5, 1.6) });
  add({ geo: uGeo, mat: M.galv, step: s, layer: 2.6, items: fleet(s, BAYS.map(x => ({ p: [x, JY, D.FD], r: [0, PI / 2, 0], s: [1, 1, 20], at: [x + 10, JY, D.FD] })), 15, 18.8, 2) });
  add({ geo: uGeo, mat: M.galv, step: s, layer: 2.6, items: stagger([-1, 1].map(q => ({ p: [q * 30.02, JY, .13], s: [-q, 1, D.FD - .13], ...sl_([q * 5, 0, 0]), at: [q * 30, JY, 11] })), 17, 19.4, 1.4) });
  const c = JX.flatMap(x => [{ p: [x + (x > 0 ? .07 : -.07), JY, .19], s: [.02, .36, .16], ...sl_([0, 2, 0]) }, ...BZ.map(z => ({ p: [x + (x > 0 ? .06 : -.06), BOJ + .06, z], s: [.1, .16, .4], ...sl_([0, 2, 0]) }))]); Q.clips = c.length;
  add({ geo: boxG, mat: M.gold, step: s, layer: 2.6, ghost: false, shadow: false, items: stagger(c, 10, 21, .35) }); }

/* 5 blocking, inlay frame, lateral ties, wire rough-in */
{ const s = 5, it = [], g = cGeo(); for (const z of [3.4, 6.7, 10, 13.4, 16.7, 20, D.FD - .5]) for (let i = 0; i < JX.length - 1; i++) { const a = JX[i], b = JX[i + 1], w = b - a - .02; if (w < .3) continue; it.push({ p: [a + .01, JY, z], r: [0, PI / 2, 0], s: [1, 1, w], at: [a + .5, JY + .3, z], ...sl_([0, 3.2, 0]) }); } Q.blocks = it.length;
  add({ geo: g, mat: M.galv, step: s, layer: 2.6, items: stagger(it, .6, 8.4, .7) });
  const dg = [], R = INL.R; for (let x = -7; x < 7; x++) for (const q of [-1, 1]) { const f = (v) => INL.zc + q * (R - .25 - Math.abs(v)), dz = f(x + 1) - f(x); dg.push({ p: [x + .02, JY, f(x)], r: [0, Math.atan2(1, dz), 0], s: [1, 1, Math.SQRT2 - .05], at: [x + .5, JY + .3, (f(x) + f(x + 1)) / 2], ...sl_([0, 3.2, 0]) }); } Q.inlayBlocks = dg.length;
  add({ geo: g, mat: M.galv, step: s, layer: 2.6, items: stagger(dg, 7.4, 11, .7) });
  add({ geo: boxG, mat: M.black, step: s, layer: 2.6, ghost: false, items: stagger([-28.6, -17.1, -7.1, 7.1, 17.1, 28.6].map(x => ({ p: [x, JY, .6], s: [.1, .22, .9], ...sl_([0, 2, 0]) })), 9, 10.6, .5) });
  const wire = new THREE.MeshBasicMaterial({ color: 0xffb52e }), w = []; for (let k = 0; k < 60; k++) w.push({ p: [-29.5 + k, JY - .1, D.FD - .62], s: [1.02, .035, .035] }); for (const x of [-29.7, 29.7]) for (let k = 0; k < 21; k++) w.push({ p: [x, JY - .1, .9 + k], s: [.035, .035, 1.02] });
  w.forEach(i => { i.mode = 'grow'; }); w.sort((a, b) => a.p[0] + a.p[2] * .2 - b.p[0] - b.p[2] * .2); add({ geo: boxG, mat: wire, step: s, layer: 2.6, ghost: false, shadow: false, items: stagger(w, 11, 15.4, .3) }); }

/* 6 stair: pad, stringers */
{ const s = 6, z = ST.z;
  add({ geo: boxG, mat: M.conc, step: s, items: fleet(s, [{ p: [0, -.13, z + ST.run * 9 + 1.35], s: [13.4, .32, 4.4] }], .5, 3.4, 2.6) });
  const pts = [[0, 5.317]], r = ST.rise, u = ST.run, c = 5.917; for (let k = 1; k <= 9; k++) { pts.push([u * k, c - r * k]); pts.push([u * k, Math.max(.03, c - r * (k + 1))]); } pts.push([6.7, .03], [0, 4.75]);
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(a => new THREE.Vector2(...a))), { depth: 1.5 * IN, bevelEnabled: false }); g.rotateY(-PI / 2);
  const it = []; for (let i = 0; i < 16; i++) it.push({ p: [-5.85 + i * .78 + .06, 0, z], at: [-5.85 + i * .78, 3, z + 4] }); Q.stringers = 16;
  add({ geo: g, mat: M.pt, step: s, items: fleet(s, it, 3, 12, 1.8) });
  add({ geo: boxG, mat: M.galvD, step: s, ghost: false, items: stagger(it.map(i => ({ p: [i.p[0] - .06, 5.05, z + .05], s: [.17, .5, .1], ...sl_([0, 0, 2]) })), 11, 14, .4) });
  add({ geo: boxG, mat: M.pt, step: s, items: stagger([{ p: [0, .09, z + u * 9 - .34], s: [11.6, .12, .45], ...sl_([0, 0, 5]) }], 12.6, 14.2, 1) }); }

/* 7 decking: three field bays, triple breakers, wide double border, diamond inlay */
const SCREW = [], uvb = (l) => [l / 20, .25, rand() * Math.max(0, 1 - l / 20), Math.floor(rand() * 4) * .25];
{ const s = 7, it = [], P = PIT_, y = D.H - IN / 2, B = D.BW, W = D.WW, G = D.G, X = D.XE, Z = D.ZE, bk = D.BK, side = W + G + B + G, bays = [[-X + side, -10 - bk - G], [-10 + bk + G, 10 - bk - G], [10 + bk + G, X - side]], { zc, R } = INL;
  const push = (a, b, z, kp = 0, kn = 0) => { const L = b - a; it.push({ p: [(a + b) / 2, y, z], s: [L, 1, 1], uv: uvb(L), sk: [kp / L, kn / L], at: [(a + b) / 2 + (rand() - .5) * L * .7, y, z] }); };
  for (let i = 0; i < D.rows; i++) for (const k of [1, 0, 2]) { const [a, b] = bays[k], z = D.z0 + B / 2 + i * P, hw = R - Math.abs(z - zc); if (k !== 1 || hw < 0) { push(a, b, z); continue; } const u = z < zc ? -1 : 1, e = hw + G * .7; push(a, -e, z, u, 0); push(e, b, z, 0, -u); }
  Q.field = it.length; add({ geo: boardGeo(), mat: M.field, step: s, layer: 5.2, tint: .13, items: fleet(s, it, .5, 19.5, 1.5) });
  const scr = (j, z, t) => { for (const e of [-.14, .14]) SCREW.push({ t, p: [j, D.H + .003, z + e] }); };
  it.forEach(b => { for (const j of JX) if (Math.abs(j - b.p[0]) < b.s[0] / 2 - .1) scr(j, b.p[2], b.t1 + .25); });
  let n = 0; const one = (pts, z, f, t, mat = M.border, w = B) => { const c = pts.reduce((a, q) => [a[0] + q[0] / pts.length, a[1] + q[1] / pts.length], [0, 0]); add({ geo: mitreGeo(pts, IN, z, w), mat, step: s, layer: 5.2, items: [{ p: [0, y, 0], uv: [1, .25, .05, (n++ % 4) * .25], ...sl_(f), t0: t, t1: t + 1.4, at: [c[0], y, c[1]] }] }); };
  /* breakers: dark, light, dark. 22 ft runs take one scarf joint, staggered over blocking */
  D.DIV.forEach((c, i) => [-1, 0, 1].forEach((o, j) => { const a = c + o * P - B / 2, b = a + B, zs = [13.6, 6.9, 13.6][j], t = 19.6 + i * .9 + j * .3, m = o ? M.border : M.field; one([[a, D.z0], [b, D.z0], [b, zs], [a, zs - B]], true, [0, 6, 0], t, m); one([[a, zs - B + G], [b, zs + G], [b, Z], [a, Z]], true, [0, 6, 0], t + .3, m); }));
  /* double border */
  for (const q of [-1, 1]) for (const [o, w, zs] of [[0, W, 13.6], [W + G, B, 6.9]]) { const a = q * (X - o), b = q * (X - o - w), z1 = Z - o, z2 = Z - o - w, t = 22 + (o ? 0 : .8) + (q > 0 ? .3 : 0); one([[a, D.z0], [b, D.z0], [b, zs - w], [a, zs]], true, [q * 5, 1, 0], t, M.border, w); one([[a, zs + G], [b, zs - w + G], [b, z2], [a, z1]], true, [q * 5, 1, 0], t + .3, M.border, w); }
  for (const [o, w] of [[0, W], [W + G, B]]) { const z1 = Z - o, z2 = z1 - w, t = 24 + (o ? 0 : .8), e = 10 + bk + G, m = 10 - bk - G; one([[-X + o, z1], [-X + o + w, z2], [-e, z2], [-e, z1]], false, [0, 1, 5], t, M.border, w); one([[-m, z1], [-m, z2], [m, z2], [m, z1]], false, [0, 1, 5], t + .3, M.border, w); one([[e, z1], [e, z2], [X - o - w, z2], [X - o, z1]], false, [0, 1, 5], t + .6, M.border, w); }
  /* inlay: mitered ring, light channel, solid diamond, lettering */
  const dO = R / Math.SQRT2, d1 = dO - G - W / 2, h2 = 9 * P - G / 2, ring = [], fill = []; INL.h2 = h2; INL.ch = (dO - G - W + h2) / 2;
  for (let k = 0; k < 4; k++) { const th = PI / 4 + k * PI / 2, L = 2 * d1; ring.push({ p: [Math.sin(th) * d1, y, zc + Math.cos(th) * d1], r: [0, th, 0], s: [L, 1, 1], uv: uvb(L), sk: [1 / L, -1 / L], ...sl_([Math.sin(th) * 4, 3, Math.cos(th) * 4]) }); }
  add({ geo: boardGeo(W), mat: M.border, step: s, layer: 5.2, items: stagger(ring, 25.6, 28.2, 1.4) });
  for (let i = 0; i < 18; i++) { const o = (i - 8.5) * P, c = Math.SQRT1_2; fill.push({ p: [o * c, y, zc + o * c], r: [0, PI / 4, 0], s: [2 * h2, 1, 1], uv: uvb(2 * h2), ...sl_([0, 5, 0]) }); }
  add({ geo: boardGeo(), mat: M.border, step: s, layer: 5.2, tint: .1, items: stagger(fill, 27.2, 31.6, 1) });
  const base = new THREE.Mesh(new THREE.PlaneGeometry(dO * 2 - .3, dO * 2 - .3).rotateX(-PI / 2).rotateY(PI / 4), M.blackM); base.position.set(0, D.H - IN * 1.02, zc); deck.add(base); D.inBase = base;
  Q.inlay = ring.length + fill.length; const lt = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 3.15).rotateX(-PI / 2), M.inlay); lt.receiveShadow = true; lt.position.set(0, D.H + .005, zc); deck.add(lt); D.letters = lt;
  SCREW.sort((a, b) => a.t - b.t); Q.screws = SCREW.length; }
const screwMat = new THREE.MeshBasicMaterial({ color: 0xffc23c, transparent: true });
const screwMesh = new THREE.InstancedMesh(new THREE.CircleGeometry(.034, 8).rotateX(-PI / 2), screwMat, 900); screwMesh.frustumCulled = false; deck.add(screwMesh);
function updateScrews(step, lt, ex) {
  const k = step > 7 ? 1 : step === 7 ? sm((lt - 31.4) / 1.6) : 0; D.letters.visible = k > .01; D.letters.position.y = D.H + .005 + 5.2 * ex + (1 - k) * 5; D.inBase.visible = step > 7 || (step === 7 && lt > 26); D.inBase.position.y = D.H - IN * 1.02 + 5.2 * ex;
  screwMesh.visible = step === 7; if (step !== 7) return; let a = 0, b = SCREW.length; while (a < b) { const c = (a + b) >> 1; SCREW[c].t <= lt ? a = c + 1 : b = c; } const e = a; while (a > 0 && e - a < 900 && SCREW[a - 1].t > lt - 1.5) a--; for (let i = a; i < e; i++) screwMesh.setMatrixAt(i - a, _m.makeTranslation(...SCREW[i].p)); screwMesh.count = e - a; screwMesh.instanceMatrix.needsUpdate = true; screwMesh.position.y = 5.2 * ex; }

/* 8 waterfall edges and waterfall stair */
const faceOut = (q) => { const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(q, 0, 0), new THREE.Vector3(0, q, 0)))); return [e.x, e.y, e.z]; };
const vUp = (() => { const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)))); return [e.x, e.y, e.z]; })();
{ const s = 8, W = D.WW, y = D.H - W / 2 + .001, zf = D.ZE - IN / 2 + .003, it = [], bk = D.BK, e = 10 + bk + D.G, m = 10 - bk - D.G;
  for (const q of [-1, 1]) { it.push({ p: [q * (D.XE + .003 + e) / 2, y, zf], r: [PI / 2, 0, 0], s: [D.XE + .003 - e, 1, 1], uv: uvb(19), ...sl_([0, 0, 6]) }, { p: [q * (m + 6.03) / 2, y, zf], r: [PI / 2, 0, 0], s: [m - 6.03, 1, 1], uv: uvb(4), ...sl_([0, 0, 6]) });
    for (const [z0, z1] of [[D.z0, 10], [10.016, D.ZE]]) it.push({ p: [q * (D.XE - IN / 2 + .003), y, (z0 + z1) / 2], r: faceOut(q), s: [z1 - z0, 1, 1], uv: uvb(z1 - z0), ...sl_([q * 6, 0, 0]) }); }
  add({ geo: boardGeo(W), mat: M.border, step: s, layer: 5.2, items: stagger(it, .5, 5.4, 1.4) });
  const bd = [[], []]; for (const c of D.DIV) [-1, 0, 1].forEach(o => bd[o ? 0 : 1].push({ p: [c + o * PIT_, y, zf], r: vUp, s: [W, 1, 1], uv: uvb(1), ...sl_([0, 0, 5]) })); bd.forEach((b, i) => add({ geo: boardGeo(), mat: i ? M.field : M.border, step: s, layer: 5.2, items: stagger(b, 4.4, 6.2, .9) }));
  const ri = [], nose = [], back = [], sc = [], u = ST.run, F = (k) => ST.z + u * k + ST.no; for (let k = 0; k < 10; k++) ri.push({ p: [0, D.H - .6 * k - .3 + .001, F(k) - IN / 2 + .004], r: [PI / 2, 0, 0], s: [ST.w + .1, 1, 1], uv: uvb(12), ...sl_([0, 0, 5]) });
  for (let k = 1; k < 10; k++) { const yt = D.H - .6 * k - IN / 2; nose.push({ p: [0, yt, F(k) - D.BW / 2], s: [ST.w + .1, 1, 1], uv: uvb(12) }); back.push({ p: [0, yt, F(k) - D.BW * 1.5 - D.G], s: [ST.w + .1, 1, 1], uv: uvb(12) }); for (const q of [-1, 1]) sc.push({ p: [q * (ST.hw + .09), D.H - .6 * k - .3 + .002, ST.z + (u * k + ST.no) / 2 + .006], r: faceOut(q), s: [u * k + ST.no, 1, 1], uv: uvb(u * k), ...sl_([q * 5, 0, 0]) }); }
  add({ geo: boardGeo(.598), mat: M.border, step: s, items: stagger(ri.reverse(), 5.6, 9.6, 1) }); add({ geo: boardGeo(.598), mat: M.border, step: s, items: stagger(sc.reverse(), 7, 11.6, 1) });
  add({ geo: boardGeo(), mat: M.field, step: s, tint: .1, items: fleet(s, back.reverse(), 9, 13.6, 1.3) }); add({ geo: boardGeo(), mat: M.border, step: s, items: fleet(s, nose.reverse(), 11.6, 16.6, 1.3) }); Q.treads = 9; Q.risers = 10; }

/* 9 horizontal cable rail, drink rail with waterfall ends */
const RAIL = { X: 29.72, Z: D.FD - .3, xs: 6.24, sx: 5.7 };
{ const s = 9, { X, Z, xs, sx } = RAIL, y0 = D.H, layer = 7.2, u = ST.run, fx = [6.24, 12.11, 17.98, 23.85, X], fz = [.36, 5.6, 10.85, 16.1], nose = (z) => D.H - (z - ST.z - ST.no) * ST.rise / u, sl = Math.atan2(ST.rise, u);
  const P = []; for (const q of [-1, 1]) { fx.forEach((x, i) => P.push([q * x, Z, i % 2 === 0])); fz.forEach((z, i) => P.push([q * X, z, i % 2 === 0])); }
  const TL = 3.72, SH = 2.98, posts = P.map(([x, z, l]) => ({ p: [x, y0 + (l ? TL : SH) / 2, z], s: [.25, l ? TL : SH, .25] })), caps = P.filter(p => p[2]).map(([x, z]) => [x, y0 + TL, z]), plates = P.map(([x, z]) => [x, y0 + .03, z]);
  const stz = [[ST.z + .62, D.H - .6], [ST.z + u * 4.5, D.H - 3], [ST.z + u * 9 + .32, .03]]; for (const q of [-1, 1]) for (const [z, yb] of stz) { const top = nose(z) + 3.5; posts.push({ p: [q * sx, (yb + top) / 2, z], s: [.25, top - yb, .25] }); caps.push([q * sx, top, z]); plates.push([q * sx, yb + .03, z]); }
  add({ geo: boxG, mat: M.black, step: s, layer, items: fleet(s, posts, .5, 6.4, 1.4) }); add({ geo: boxG, mat: M.black, step: s, layer, ghost: false, items: stagger(plates.map(p => ({ p, s: [.42, .06, .42], ...sl_([0, 2, 0]) })), 4, 7, .5) });
  const runs = [], cab = [], sup = [], rails = []; for (const q of [-1, 1]) { runs.push([[q * xs, Z], [q * X, Z]], [[q * X, .36], [q * X, Z]]); }
  let ft = 0; runs.forEach(([a, b], ri) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ry = Math.atan2(-dz, dx), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; rails.push({ p: [m[0], y0 + 2.94, m[1]], r: [0, ry, 0], s: [L, .1, .19] }); for (let i = 0; i < 10; i++) { cab.push({ p: [m[0], y0 + .27 + i * .265, m[1]], r: [0, ry, PI / 2], s: [.03, L, .03], g: i + ri }); ft += L; } });
  for (const q of [-1, 1]) { for (let i = 0; i < 4; i++) { sup.push({ p: [q * (fx[i] + fx[i + 1]) / 2, y0 + 1.5, Z], s: [.13, 2.85, .035] }); sup.push({ p: [q * X, y0 + 1.5, (fz[i] + (fz[i + 1] ?? Z)) / 2], s: [.035, 2.85, .13] }); }
    const za = stz[0][0], zb = stz[2][0], zm = (za + zb) / 2, L = (zb - za) / Math.cos(sl); rails.push({ p: [q * sx, nose(zm) + 3.2, zm], r: [sl, 0, 0], s: [.19, .1, L] }); for (let i = 0; i < 10; i++) { cab.push({ p: [q * sx, nose(zm) + .42 + i * .272, zm], r: [sl + PI / 2, 0, 0], s: [.03, L, .03], g: i + 6 }); ft += L; }
    rails.push({ p: [q * (sx - .27), nose(zm) + 2.95, zm], r: [sl, 0, 0], s: [.12, .12, L], hr: 1 }); }
  cab.sort((a, b) => a.g - b.g); cab.forEach(c => Object.assign(c, sl_([0, 2.5, 2]))); [...sup, ...rails].forEach(c => Object.assign(c, sl_([0, 4, 2])));
  add({ geo: boxG, mat: M.black, step: s, layer, items: stagger(rails, 5.6, 8.8, 1.2) }); add({ geo: boxG, mat: M.black, step: s, layer, ghost: false, items: stagger(sup, 6.8, 9.4, .7) }); add({ geo: cylG, mat: M.steel, step: s, layer, ghost: false, shadow: false, items: stagger(cab, 8.8, 14.4, .9) });
  /* drink rail: local +z faces out, mitered at the deck corners, turned down to the deck at every open end */
  const W = D.WW, yd = y0 + 3.04, Zd = Z, dr = [], plank = (a, b, kn = 0, kp = 0) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); dr.push({ p: [(a[0] + b[0]) / 2, yd, (a[1] + b[1]) / 2], r: [0, Math.atan2(-dz, dx), 0], s: [L, 1, 1], uv: uvb(L), sk: [kp / L, kn / L], L }); };
  const ex = xs - .21, ez = .36 - .21; plank([-X, ez], [-X, 10.85]); plank([-X, 10.866], [-X, Zd], 0, 1); plank([-X, Zd], [-17.98, Zd], -1, 0); plank([-17.964, Zd], [-ex, Zd]); plank([ex, Zd], [17.964, Zd]); plank([17.98, Zd], [X, Zd], 0, 1); plank([X, Zd], [X, 10.866], -1, 0); plank([X, 10.85], [X, ez]);
  add({ geo: boardGeo(W), mat: M.field, step: s, layer, items: fleet(s, dr, 13.4, 17.8, 1.6) }); D.drink = dr;
  const lg = [], h = 3.08; for (const q of [-1, 1]) { lg.push({ p: [q * (ex + IN / 2 - .003), y0 + h / 2 + .002, Zd], r: (() => { const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1)))); return [e.x, e.y, e.z]; })(), s: [h, 1, 1], uv: uvb(3), ...sl_([-q * 3, 1, 0]) }, { p: [q * X, y0 + h / 2 + .002, ez + IN / 2 - .003], r: vUp, s: [h, 1, 1], uv: uvb(3), ...sl_([0, 1, 3]) }); }
  add({ geo: boardGeo(W), mat: M.field, step: s, layer, items: stagger(lg, 17, 19.2, 1) });
  add({ geo: boxG, mat: M.black, step: s, layer, ghost: false, items: stagger(caps.map(p => ({ p: [p[0], p[1] + .13, p[2]], s: [.34, .05, .34], ...sl_([0, 2, 0]) })), 18, 20.4, .5) });
  Q.cable = Math.round(ft); Q.rposts = posts.length; D.nose = nose; D.caps = caps; Q.drink = Math.round(dr.reduce((a, b) => a + b.L, 0)); }

/* 10 A-frame louvered roof: black aluminum, blades run with the ridge on both slopes */
const louvres = []; let louvreMesh; const PG = { x0: -29, x1: -10, y: 15.6, pitch: Math.atan(5 / 12), z: 20 }; PG.cx = -19.5; PG.ry = PG.y + 9.5 * 5 / 12;
{ const s = 10, layer = 10, { x0, x1, cx, y, ry, pitch: a } = PG, w = x1 - x0, rl = w / 2 / Math.cos(a), b = (p, q, o) => ({ p, s: q, ...o }), fr = [4.2, 12.2, 20.2];
  add({ geo: boxG, mat: M.black, step: s, layer, items: fleet(s, [x0, x1].flatMap(x => BZ.map(z => b([x, (D.H + y - 1) / 2, z], [.5, y - 1 - D.H, .5]))), .5, 4, 1.8) });
  add({ geo: boxG, mat: M.black, step: s, layer, items: stagger([x0, x1].flatMap(x => BZ.map(z => b([x, D.H + .05, z], [.95, .1, .95], sl_([0, 2, 0])))), 2.6, 4, .6) });
  add({ geo: boxG, mat: M.black, step: s, layer, items: fleet(s, [...[x0, x1].map(x => b([x, y - .55, 11.2], [.5, .9, 21.9])), b([cx, y - .55, .3], [w, .9, .3]), ...[12.2, 20.2].map(z => b([cx, y - .5, z], [w - .4, .6, .34]))], 3.4, 7.4, 1.8) });
  const f = []; for (const z of fr) for (const q of [-1, 1]) f.push(b([cx + q * w / 4, (y + ry) / 2 + .1, z], [rl + .3, .5, .34], { r: [0, 0, -q * a] })); f.push(b([cx, ry + .02, 12.2], [.5, .62, 16.6])); add({ geo: boxG, mat: M.black, step: s, layer, items: fleet(s, f, 6.4, 10.6, 1.6) });
  const n = 15; for (let i = n - 1; i >= 0; i--) for (const z of [8.2, 16.2]) for (const q of [-1, 1]) { const d = .55 + (i + .5) * (rl - .75) / n; louvres.push({ q0: -q * a, sg: q, p: [cx + q * d * Math.cos(a), ry + .16 - d * Math.sin(a), z], r: [0, 0, -q * a], s: [.66, .06, 7.62] }); } Q.louvres = louvres.length;
  louvreMesh = add({ geo: boxG, mat: std({ color: 0x1b1c21, metalness: .5, roughness: .45 }), step: s, layer, items: fleet(s, louvres, 9.8, 18, 1.4) }); }

/* 11 heavy-timber gable cover: four 8x8 posts over the beam lines, three trusses, cedar ceiling, standing seam */
const RC = { x0: 10, x1: 29, zs: [4.6, 12.3, 20], y: 15.6, pitch: Math.atan(5 / 12) }; RC.cx = (RC.x0 + RC.x1) / 2; RC.ry = RC.y + (RC.x1 - RC.x0) / 2 * 5 / 12;
{ const s = 11, { x0, x1, cx, y, pitch: a, ry } = RC, w = x1 - x0, layer = 10, tim = M.timber = std({ map: TX.fir, color: 0xb9977c, roughness: .72 }), T = (p, q, r, o) => ({ p, s: q, r, ...o }), sld = (f) => ({ mode: 'slide', from: f }), rl = w / 2 / Math.cos(a);
  add({ geo: boxG, mat: tim, step: s, layer, items: fleet(s, [x0, x1].flatMap(x => BZ.map(z => T([x, (D.H + y - 1) / 2, z], [.62, y - 1 - D.H, .62]))), .5, 4.6, 1.9) });
  add({ geo: boxG, mat: tim, step: s, layer, items: fleet(s, [x0, x1].map(x => T([x, y - .5, 11.3], [.55, 1.15, 22])), 4, 7, 2.1) });
  const tr = [], pl = []; RC.zs.forEach((z) => { tr.push(T([cx, y - .1, z], [w + .4, .8, .48]), T([cx, (y + ry) / 2 + .1, z], [.5, ry - y - .2, .46])); for (const q of [-1, 1]) { tr.push(T([cx + q * w / 4, (y + ry) / 2 + .12, z], [rl + .3, .68, .48], [0, 0, -q * a])); tr.push(T([cx + q * 2.45, y + 1.12, z], [4.1, .42, .42], [0, 0, q * -.42])); } for (const f of [-.26, .26]) { pl.push(T([cx, y - .02, z + f], [1.5, .62, .05]), T([cx, ry - .32, z + f], [1.3, .8, .05])); for (const q of [-1, 1]) pl.push(T([cx + q * (w / 2 - .5), y + .06, z + f], [1.6, .6, .05])); } });
  add({ geo: boxG, mat: tim, step: s, layer, items: fleet(s, tr, 6.4, 12.4, 1.7) });
  for (const x of [x0, x1]) for (const z of BZ) { pl.push(T([x, D.H + .3, z], [.7, .6, .7]), T([x, y - 1.15, z], [.7, .5, .7])); }
  add({ geo: boxG, mat: M.black, step: s, layer, ghost: false, items: stagger(pl.map(p => ({ ...p, ...sld([0, 0, 1.5]) })), 5, 13.4, .5) });
  add({ geo: boxG, mat: tim, step: s, layer, items: stagger([x0, x1].flatMap(x => [[10, 1], [20, -1]].map(([z, q]) => T([x, y - 2.1, z + q * 1.15], [.42, 3.1, .42], [q * .78, 0, 0], sld([0, 3, 0])))), 7, 9, .8) });
  const oh = 1.9, pw = w / 2 + oh, pr = pw / Math.cos(a), n = 9, deckB = [], pan = [], seam = [], zc = 13.1, zl = 18.8; for (const q of [-1, 1]) for (let i = 0; i < n; i++) { const d = (i + .5) / n * pr, X = cx + q * d * Math.cos(a), Y = ry + .62 - d * Math.sin(a), up = (h) => [X + q * h * Math.sin(a), Y + h * Math.cos(a), zc]; deckB.push(T(up(0), [pr / n + .01, .14, zl], [0, 0, -q * a], { o: d })); pan.push(T(up(.16), [pr / n + .01, .1, zl + .3], [0, 0, -q * a], { o: d })); const e = (i + .02) / n * pr; seam.push(T([cx + q * e * Math.cos(a) + q * .28 * Math.sin(a), ry + .62 - e * Math.sin(a) + .28 * Math.cos(a), zc], [.07, .16, zl + .3], [0, 0, -q * a], sld([0, 3, 0]))); } [deckB, pan].forEach(l => l.sort((p, q) => q.o - p.o));
  const cg = boxG.clone(), uv = cg.attributes.uv, ps = cg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getZ(i) * 3, ps.getX(i) * .5 + .5); const ct = TX.cedar.clone(); ct.needsUpdate = true;
  add({ geo: cg, mat: std({ map: ct, roughness: .6 }), step: s, layer, items: fleet(s, deckB, 11.6, 16.2, 1.5) }); add({ geo: boxG, mat: H.roof, step: s, layer, items: fleet(s, pan, 15, 19.2, 1.4) }); add({ geo: boxG, mat: H.trim, step: s, layer, ghost: false, spark: false, items: stagger([...seam, T([cx, ry + .95, zc], [.6, .12, zl + .4], [0, 0, 0], sld([0, 3, 0]))], 17.6, 20.4, .6) }); Q.trusses = 3; }
function setLouvres(k) { for (const it of louvres) { it.q.setFromEuler(_e.set(0, 0, it.q0 - it.sg * k * 1.18)); it.m.compose(_p.set(...it.p), it.q, _s.set(...it.s)); } louvreMesh.state = ''; }

/* 12 drop screens, heaters, ceiling fans, GSX emblems */
const comfort = new THREE.Group(); deck.add(comfort); const fans = [], screens = [], HEAT = new THREE.MeshBasicMaterial({ color: 0x1a0a06 });
{ const s = 12, layer = 10, hs = [], tr = [], hb = [], hr = [], X = [[PG.x0, PG.x1, -1], [RC.x0, RC.x1, 1]], top = 14.86;
  for (const [x0, x1, q] of X) { const cx = (x0 + x1) / 2, xo = q < 0 ? x0 : x1, L = [[[x0 + .34, 20], [x1 - .34, 20], 1], [[xo, .55], [xo, 9.7], 0], [[xo, 10.3], [xo, 19.66], 0]];
    for (const [a, b, f] of L) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), al = a[1] === b[1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; hs.push({ p: [m[0], top - .02, m[1]], s: al ? [l, .46, .46] : [.46, .46, l], ...sl_([0, 0, 5]) }); for (const e of [a, b]) tr.push({ p: [e[0], (D.H + top) / 2, e[1]], s: [.12, top - D.H, .12], ...sl_([0, 3, 0]) });
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(l - .1, 1).translate(0, -.5, 0), f ? M.screenL : M.screen); pl.position.set(m[0], top - .2, m[1]); if (!al) pl.rotation.y = PI / 2; const bar = new THREE.Mesh(boxG, M.black); bar.scale.set(l - .1, .14, .12); bar.position.copy(pl.position); bar.rotation.y = pl.rotation.y; pl.renderOrder = 3; comfort.add(pl, bar); screens.push([pl, bar, top - .2 - D.H - .12]); }
    for (const e of [x0, x1]) { const g = e < cx ? 1 : -1; hb.push({ p: [e + g * .62, 14.75, 15.4], r: [0, 0, g * .5], s: [.62, .16, 5], ...sl_([0, -2, 0]) }); for (const o of [-.13, .13]) hr.push({ p: [e + g * (.62 + .05 * g * g) + o * .9 + g * .04, 14.66 + g * o * .48, 15.4], s: [.07, .05, 4.6], ...sl_([0, -2, 0]) }); }
    for (const z of [8.4, 16.2]) { const g = grp_(comfort, cx, 14.3, z); const pt = (geo, m, p, sc) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.scale.set(...sc); o.castShadow = true; g.add(o); return o; }; pt(cylG, M.black, [0, 2.4, 0], [.09, 4.6, .09]); pt(cylG, M.gold, [0, .18, 0], [.62, .1, .62]); pt(cylG, M.black, [0, 0, 0], [.75, .3, .75]); const hub = grp_(g, 0, -.05, 0); for (let k = 0; k < 6; k++) { const bl = new THREE.Mesh(boxG, q < 0 ? M.black : H.cedar); bl.scale.set(3.5, .045, .46); const h = grp_(hub, 0, 0, 0); h.rotation.y = k * PI / 3; bl.position.x = 2.05; bl.rotation.x = .2; bl.castShadow = true; h.add(bl); } g.hub = hub; fans.push(g); } }
  Q.screens = screens.length; Q.heaters = hb.length; Q.fans = fans.length;
  add({ geo: boxG, mat: M.black, step: s, layer, items: fleet(s, hs, .5, 4.6, 1.4) }); add({ geo: boxG, mat: M.black, step: s, layer, ghost: false, items: stagger(tr, 3.4, 5.8, .8) }); add({ geo: boxG, mat: M.black, step: s, layer, items: stagger(hb, 5, 7, .9) }); add({ geo: boxG, mat: HEAT, step: s, layer, ghost: false, shadow: false, items: stagger(hr, 6, 7.6, .7) });
  D.emblems = [PG, RC].map((r, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 3), M.shield); m.position.set(r.cx, 17.35, 20.62); comfort.add(m); return m; }); }
function grp_(par, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); return g; }
function setScreens(k) { for (const [p, b, h] of screens) { p.scale.y = Math.max(.001, h * k); p.visible = k > .005; b.position.y = p.position.y - h * k; } for (const m of [M.screen, M.screenL]) { m.map.repeat.set(m.rx, m.ry * Math.max(.001, k)); } }
function updateComfort(step, lt, ex, now, k) { comfort.visible = step >= 12; comfort.position.y = 10 * ex; if (step < 12) return; const L = step > 12; fans.forEach((g, i) => { const e = L ? 1 : sm((lt - 7 - i * .5) / 1.4); g.position.y = 14.3 + (1 - e) * 14; g.visible = e > .01; g.hub.rotation.y = now * 3.4 * (L ? 1 : sm((lt - 9.5) / 3)); });
  for (const [p, b] of screens) b.visible = L || lt > 4.6; if (!L && lt < 4.6) k = 0; setScreens(k); D.emblems.forEach((m, i) => { const e = L ? 1 : sm((lt - 16.4 - i * .4) / 1); m.scale.setScalar(e || .001); m.visible = e > .01; }); const h = L ? 1 : sm((lt - 8.6) / 2); HEAT.color.setRGB(.08 + 3.1 * h, .04 + .62 * h, .03 + .12 * h); }

/* 13 low-voltage LED */
const LED = new THREE.MeshBasicMaterial({ color: 0x332a1c }), GLOW = new THREE.MeshBasicMaterial({ map: TX.glow, color: 0xffcf98, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
const LAMPS = [];
{ const s = LIT, G = {}, pools = []; let feet = 0, pts = 0; const slide = sl_([0, 2, 1]), put = (layer, it) => (G[layer] ||= []).push({ ...it, ...slide });
  const strip = (layer, p, sz, r) => { feet += Math.max(...sz); put(layer, { p, s: sz, r }); }, dot = (layer, p, sz, r, cnt = 1) => { pts += cnt; put(layer, { p, s: sz, r }); }, pool = (x, y, z, a, b) => pools.push({ p: [x, y, z], r: [-PI / 2, 0, 0], s: [a, b, 1] });
  /* under both edges of the drink rail */
  for (const d of D.drink) for (const o of [-.2, .2]) { const ry = d.r[1]; strip(7.2, [d.p[0] + Math.sin(ry) * o, d.p[1] - .058, d.p[2] + Math.cos(ry) * o], [d.L - .5, .03, .045], d.r); }
  for (const [x, y, z] of D.caps) { dot(7.2, [x, y + .055, z], [.24, .1, .24]); if (y > 9) pool(x, D.H + .016, z, 3.4, 3.4); }
  /* in-deck: inner border and the center board of each breaker */
  const zi = D.ZE - D.WW - D.G - D.BW / 2, xi = D.XE - D.WW - D.G - D.BW / 2; for (const q of [-1, 1]) { for (const x of [7.6, 14, 18, 22, 26]) { dot(5.2, [q * x, D.H + .006, zi], [.15, .02, .15]); pool(q * x, D.H + .014, zi, 2.6, 2.6); } for (const z of [2.2, 5.6, 9, 12.4, 15.8, 19.2]) { dot(5.2, [q * xi, D.H + .006, z], [.15, .02, .15]); pool(q * xi, D.H + .014, z, 2.6, 2.6); } for (const z of [2.2, 5.2, 8.2, 12, 15, 18]) { dot(5.2, [q * 10, D.H + .006, z], [.15, .02, .15]); pool(q * 10, D.H + .014, z, 2.6, 2.6); } }
  /* channel around the inlay */
  for (let k = 0; k < 4; k++) { const th = PI / 4 + k * PI / 2, d = INL.ch; strip(5.2, [Math.sin(th) * d, D.H - .012, INL.zc + Math.cos(th) * d], [2 * d + .05, .03, .06], [0, th, 0]); }
  /* tucked under the waterfall edge */
  const yb = D.H - D.WW - .012; for (const q of [-1, 1]) { strip(5.2, [q * 18.1, yb, D.ZE - .05], [23.9, .03, .06]); strip(5.2, [q * (D.XE - .05), yb, 11], [.06, .03, 21.8]); }
  /* stair: line under every nosing, pucks in every riser */
  for (let k = 0; k < 10; k++) { const z = ST.z + ST.run * k + ST.no + .008, y = D.H - .6 * k; strip(0, [0, y - 1.15 * IN, z], [ST.w - .1, .03, .02]); for (const x of [-4.4, -1.5, 1.5, 4.4]) { dot(0, [x, y - .36, z], [.34, .06, .02]); pool(x, y - .6 + .014 + (k === 9 ? .03 : 0), z + .32, 2.7, 1.1); } }
  /* roofs: eaves, ridge, gable outlines, downlights */
  for (const [r, off] of [[PG, 0], [RC, 1.9]]) { const { x0, x1, cx, y, ry, pitch: a } = r, w = x1 - x0, rl = w / 2 / Math.cos(a), pr = (w / 2 + off) / Math.cos(a);
    for (const x of [x0 + .32, x1 - .32]) strip(10, [x, y - .16, 11.4], [.06, .05, 20.6]); strip(10, [cx, ry - (off ? .02 : .34), 12.2], [.08, .04, 15.4]);
    for (const q of [-1, 1]) { const d = pr / 2, yy = off ? ry + .5 : ry + .4, zz = off ? 22.56 : 20.38; strip(10, [cx + q * d * Math.cos(a), yy - d * Math.sin(a), zz], [pr - .1, .06, .05], [0, 0, -q * a]); }
    if (off) for (const q of [-1, 1]) for (const z of [7, 10, 14.5, 17.5]) dot(10, [cx + q * 5, ry + .53 - 5 * 5 / 12, z], [.36, .03, .36], [0, 0, -q * a]); }
  for (const q of [-1, 1]) for (let i = 0; i < 6; i++) pool(q * (8 + i * 4.4), .05, 21.6, 8.5, 7);
  Q.fixtures = pts; Q.led = Math.round(feet); let t = .4; for (const [l, it] of Object.entries(G)) { add({ geo: boxG, mat: LED, step: s, layer: +l, ghost: false, shadow: false, items: stagger(it, t, t + 5, .6) }); t += .3; }
  const pm = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), GLOW, pools.length); pools.forEach((q, i) => pm.setMatrixAt(i, _m.compose(_p.set(...q.p), _q.setFromEuler(_e.set(...q.r)), _s.set(...q.s)))); pm.frustumCulled = false; pm.renderOrder = 4; deck.add(pm); D.pools = pm;
  /* GSX shield projected on the lawn */
  const gb = new THREE.Mesh(new THREE.PlaneGeometry(13, 14.4).rotateX(-PI / 2), M.gobo); gb.position.set(0, .06, 41.5); gb.renderOrder = 5; deck.add(gb); D.gobo = gb;
  for (const [x, y, z, c, i, d] of [[PG.cx, 14, 11.5, 0xffdcb4, 130, 27], [19.6, 8.4, 13.4, 0xff8a36, 60, 17], [0, 7, 27, 0xffdcb4, 60, 18], [-17, 3.2, 24, 0xffc68a, 70, 24], [17, 3.2, 24, 0xffc68a, 70, 24], [0, 13, 6, 0xffdfba, 120, 28], [RC.cx, 14.4, 12.6, 0xffdfba, 120, 27]]) { const l = new THREE.PointLight(c, 0, d, 1.8); l.position.set(x, y, z); l.userData.i = i; deck.add(l); LAMPS.push(l); }
  add({ geo: boxG, mat: M.black, step: s, items: stagger([{ p: [-31, 4.2, .2], s: [.8, 1.2, .4], ...sl_([0, 0, 3]) }], .4, 1.6, .9) }); }

/* furniture, shown for scale */
const furn = new THREE.Group(); deck.add(furn); let FO = [0, 0]; const flames = [];
{ const cu = std({ color: 0xcfc6b6, roughness: .95 }), cd = std({ color: 0x3b3d42, roughness: .95 }), wd = H.cedar, rb = (w, h, d, x, y, z, m, r = .12, par = furn) => { const g = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, h / 2.1, w / 2.1, d / 2.1)), m); g.position.set(x + (par === furn ? FO[0] : 0), y, z + (par === furn ? FO[1] : 0)); g.castShadow = g.receiveShadow = true; par.add(g); return g; }, Y = D.H;
  const decal = (w, h, x, y, z, ry = 0, m = M.brand) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; furn.add(o); return o; };
  FO = [7.1, 5]; decal(2.4, .9, 19.5, Y + .68, 14.57);
  /* sectional around the fire table */
  const seat = (x, z, w, d, bx, bz) => { rb(w, .45, d, x, Y + .45, z, M.black, .05); rb(w - .06, .55, d - .06, x, Y + .95, z, cu, .16); if (bx) rb(.6, 1.35, d - .06, x + bx * (w / 2 - .3), Y + 1.7, z, cu, .2); if (bz) rb(w - .06, 1.35, .6, x, Y + 1.7, z + bz * (d / 2 - .3), cu, .2); };
  for (const x of [9.4, 12.2, 15]) seat(x, 3.1, 2.7, 2.8, 0, -1); seat(17.6, 3.1, 2.6, 2.8, 1, -1); for (const z of [5.9, 8.6]) seat(17.6, z, 2.6, 2.7, 1, 0); for (const z of [6.8, 9.7]) seat(7.2, z, 2.6, 2.5, -1, 0);
  rb(1.4, 1, .5, 10.4, Y + 1.75, 2.75, cd, .2); rb(1.4, 1, .5, 16.4, Y + 1.75, 2.75, cd, .2);
  rb(5.4, 1.35, 2.3, 12.4, Y + .7, 8.4, std({ color: 0x55534f, roughness: .85 }), .06); rb(3.9, .06, .7, 12.4, Y + 1.39, 8.4, M.blackM, .02);
  const fg = new THREE.PlaneGeometry(.75, 1.15, 1, 1).translate(0, .52, 0); D.flameMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 0 } },
    vertexShader: 'varying vec2 u; varying float s; void main(){u=uv; s=(modelMatrix*vec4(0.,0.,0.,1.)).x*3.7+(modelMatrix*vec4(0.,0.,0.,1.)).z; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 u; varying float s; uniform float t,k; void main(){ float w=sin(u.y*7.-t*9.+s)*.10*u.y+sin(u.y*13.-t*14.+s*2.)*.06*u.y; float x=abs(u.x-.5+w)*2.; float h=u.y*(1.15+.25*sin(t*7.+s*3.)); float f=smoothstep(1.,0.,x/(.85*(1.-h)+.001))*step(h,1.)*smoothstep(0.,.08,u.y); vec3 c=mix(vec3(1.7,.95,.3),vec3(1.2,.25,.04),h); gl_FragColor=vec4(c*f*k,f*k); }' });
  for (let i = 0; i < 9; i++) for (const r of [0, PI / 2]) { const f = new THREE.Mesh(fg, D.flameMat); f.position.set(17.85 + i * .41, Y + 1.38, 13.4 + (i % 2 ? .1 : -.1)); f.rotation.y = r; furn.add(f); }
  /* dining under the louvered roof */
  FO = [-6.8, 3.6];
  rb(11.4, .16, 3.2, -12.7, Y + 2.45, 7.4, wd, .04); for (const x of [-17.4, -8]) rb(.28, 2.4, 2.4, x, Y + 1.2, 7.4, M.black, .04);
  const chair = (x, z, r) => { const g = new THREE.Group(); rb(1.55, .16, 1.5, 0, 1.45, 0, cd, .07, g); rb(1.55, 1.5, .14, 0, 2.3, -.72, cd, .07, g); for (const a of [-.66, .66]) for (const b of [-.62, .62]) rb(.09, 1.4, .09, a, .7, b, M.black, .02, g); g.position.set(x + FO[0], Y, z + FO[1]); g.rotation.y = r; furn.add(g); }; for (const x of [-17, -14.85, -12.7, -10.55, -8.4]) { chair(x, 5.1, 0); chair(x, 9.7, PI); } chair(-19.6, 7.4, PI / 2); chair(-5.8, 7.4, -PI / 2);
  for (const x of [-14, -12.7, -11.4]) { rb(.24, .5, .24, x, Y + 2.78, 7.4, M.blackM, .04); const c = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 8), LED); c.position.set(x + FO[0], Y + 3.08, 7.4 + FO[1]); furn.add(c); }
  FO = [13.2, .1];
  /* grill island at the stone chimney */
  rb(6, 2.9, 2.2, 1.2, Y + 1.45, 1.75, H.cedar, .03); rb(6.3, .18, 2.45, 1.2, Y + 2.98, 1.75, std({ color: 0x2d2f33, roughness: .35 }), .04); rb(2.9, 1.05, 1.7, 2.1, Y + 3.55, 1.7, M.steel, .28); rb(2.2, .07, .1, 2.1, Y + 3.5, 2.65, M.black, .03); rb(2.7, .8, .06, 2.1, Y + 2.35, 2.88, M.steel, .02);
  FO = [0, 0];
  /* a pair of loungers in the open bay */
  FO = [0, -3.5]; for (const x of [-6.9, 6.9]) { const s = Math.sign(x); rb(2.2, .3, 5.4, x, Y + .75, 8.4, cu, .14); const b = rb(2.2, .3, 2.6, x, Y + 1.55, 4.9, cu, .14); b.rotation.x = .75; rb(2.3, .4, 7, x, Y + .4, 7.7, M.black, .05); rb(1.1, 1.2, 1.1, x - s * 2.3, Y + .6, 6, wd, .05); }
  FO = [0, 0];
  /* planters */
  for (const [x, z] of [[-7.4, 20.1], [7.4, 20.1], [28.4, 1.6], [-10.6, 1.3], [-28.4, 1.6]]) { rb(1.5, 1.8, 1.5, x, Y + .9, z, M.blackM, .05); decal(1.2, .45, x, Y + 1, z + .765); if (z > 9) decal(1.2, .45, x, Y + 1, z - .765, PI); const L = new THREE.InstancedMesh(new THREE.ConeGeometry(.045, 2.2, 4).translate(0, 1.1, 0), std({ color: 0x7f9656, roughness: 1 }), 46); for (let i = 0; i < 46; i++) L.setMatrixAt(i, _m.compose(_p.set(x + (rand() - .5) * .8, Y + 1.6, z + (rand() - .5) * .8), _q.setFromEuler(_e.set((rand() - .5) * .8, rand() * 6, (rand() - .5) * .8)), _s.setScalar(.7 + rand() * .6))); L.castShadow = true; furn.add(L); }
  { const m = rb(6, .05, 2.6, 0, Y + .03, 1.7, M.blackM, .02); m.castShadow = false; const d = decal(4.6, 1.73, 0, Y + .062, 1.7, 0, M.mat); d.rotation.x = -PI / 2; }
  furn.children.forEach((c, i) => { c.userData.y = c.position.y; c.userData.d = clamp(Math.abs(c.position.x) / 30) * 3; }); }
Object.values(EVENTS).forEach(e => e && e.sort((a, b) => a.t - b.t)); DRONES.forEach(s => s && s.forEach(j => j.sort((a, b) => a.t0 - b.t0)));
function updateFurniture(step, lt, ex) { furn.position.y = 5.2 * ex; furn.visible = step >= LIT; if (step < LIT) return; for (const c of furn.children) { const k = step > LIT ? 1 : sm((lt - 7 - c.userData.d) / 1.6); c.position.y = c.userData.y + (1 - k) * 16; c.visible = k > .01; } }
function setLights(k, t) { const f = k; LED.color.setRGB(.2 + 3.0 * f, .16 + 2.2 * f, .1 + 1.35 * f); GLOW.opacity = .5 * f * lerp(.2, 1, nightK); D.pools.visible = f > .01; D.gobo.visible = f * nightK > .02; M.gobo.opacity = .5 * f * nightK; M.brand.emissiveIntensity = 1.5 * f; M.shield.color.setScalar(.85 + 1.1 * f); const n = lerp(.12, 1, nightK); LAMPS.forEach((l, i) => l.intensity = l.userData.i * f * n * (i === 1 ? 1 + .12 * Math.sin(t * 11) + .08 * Math.sin(t * 17) : 1)); D.flameMat.uniforms.k.value = f; D.flameMat.uniforms.t.value = t; }
