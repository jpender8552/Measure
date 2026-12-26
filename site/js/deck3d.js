PCG.page('deck3d', p => {
  const $ = s => p.querySelector(s);
  const stage = $('.d-stage'), room = $('.d-room'), still = $('.d-still'), canvas = $('.d-gl'), wires = $('.d-wires'), big = $('#deck3d-big');
  const names = [...p.querySelectorAll('.d-names button')], texts = [...p.querySelectorAll('.d-say>div')], lead = $('.d-say>.lead'), how = $('.d-how');
  const KEY = ['footings', 'posts', 'beam', 'joists', 'decking', 'stairs', 'railing', 'kitchen', 'roof', 'ledger'];
  const btnOf = KEY.map(k => names.find(b => b.dataset.k === k)), textOf = KEY.map(k => texts.find(t => t.dataset.k === k));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const low = a => Math.min(...a), top = a => Math.max(...a);
  let open = false, sel = -1, live = false, moved = () => {};
  const FEET = 0;                                    // the first pull shows the footings: they come first
  function set(o, s) {
    const turnedOver = o !== open; if (turnedOver && live === true) hold();
    open = o; sel = o ? s : -1;
    stage.classList.toggle('is-open', open); stage.classList.toggle('is-picked', sel >= 0);
    big.textContent = open ? 'Put it together' : 'Pull it apart';
    btnOf.forEach((b, i) => { b.setAttribute('aria-pressed', i === sel); textOf[i].hidden = i !== sel; });
    wires.querySelectorAll('g').forEach((g, i) => g.classList.toggle('on', i === sel));
    lead.hidden = sel >= 0; how.hidden = open;
    if (o) show();
    moved(turnedOver);
  }
  function show() {
    const s = stage.getBoundingClientRect().top;
    if (s < -4) scrollTo({ top: scrollY + s, behavior: PCG.calm ? 'instant' : 'smooth' });
  }
  big.addEventListener('click', () => set(!open, FEET));
  let tapped = -1e9;                                 // a tap on the deck brings the names, and the click that follows it must not press the one that came up under the finger
  btnOf.forEach((b, i) => b.addEventListener('click', e => { if (e.timeStamp - tapped > 400) set(true, i); }));
  document.addEventListener('keydown', e => {
    const r = stage.getBoundingClientRect();
    if (e.key !== 'Escape' || !open || !r.height || r.bottom < 80 || r.top > innerHeight || document.querySelector('.menu:not([hidden]),.viewer:not([hidden]),.filmbox:not([hidden])')) return;
    set(false, -1);
  });
  wires.innerHTML = KEY.map(() => '<g><path pathLength="1"/><circle r="2.6"/></g>').join('');
  const IN = 1 / 12, T2 = 1.5 * IN;                // an inch, a two-by
  const TOP = 6, BT = 1 * IN;                      // finished deck height, board thickness
  const HX = 10, HZ = 14 + 1 * IN;                 // the frame: 20 feet along the house, 14 feet 1 out: that is 29 full boards and the border
  const JT = TOP - BT, JB = JT - 9.25 * IN;        // 2x10 joists
  const BB = JB - 11.25 * IN, B3 = 2.25 * IN;      // the beam: three 2x12, its bottom and half its width
  const BZ = HZ - 2;                               // beam line: two feet back from the edge
  const PX = [-8.95, 0, 8.95], GR = .42, PB = GR + 1 * IN, P = 5.5 * IN / 2;   // three 6x6 posts, pier tops 5 inches above grade
  const W = 5.5 * IN, GAP = 3 / 16 * IN, FA = .75 * IN, OV = FA + 1 * IN, EX = HX + OV, EZ = HZ + OV;   // 5.5 inch boards, 3/16 gaps, fascia
  const PAD = 2 * IN, RISE = (TOP - PAD) / 10, RUN = 10.5 * IN, Z0 = HZ + FA, SW = 2.2, NOSE = 1 * IN, RT = .75 * IN;   // ten 7 inch risers, nine 10.5 inch treads
  const treadY = k => TOP - k * RISE;
  const RP = 1.5 * IN, RT0 = TOP + 3, RE = HX - .28, RZ = HZ - .28;     // 3 inch rail posts, 36 inch top rail
  const BAY = 2 * RE / 5, RAILX = [0, 1, 2, 3, 4].map(n => -RE + n * BAY), RAILZ = [0, 1, 2, 3, 4].map(n => mix(.3, RZ, n / 4));   // no bay is wider than four feet
  const SL = RAILX[4], SX = (SL + RE) / 2;                               // the stair takes the last bay of the front
  const NZ = Z0 + RT + NOSE, noseY = z => TOP - (z - NZ) * RISE / RUN, ZE = Z0 + 8.58 * RUN;
  const QX = [PX[0], PX[1]], QZ = [.9, BZ], Q = .25, RB = TOP + 7.7, RH = 9 * IN;           // 7 feet 8 of headroom, a 9 inch beam
  const KX = [-8.58, -.37], KZ = [.45, 2.84], KT = TOP + 3, HOOD = [-6.88, -4.08];          // the counter: 36 inches high, 29 deep, 8 feet 2 long; the grill in it
  const FX = 2.9, FZ = 7.5, FT = TOP + 16 * IN;                                             // the fire table: 24 by 54 by 16 inches
  const CHAIRS = [[2.8, 2.7, -.1], [-.6, 7.9, 1.38]];                                      // where they stand and how far they are turned
  const box = (x0, x1, y0, y1, z0, z1) => [x0, x1].flatMap(x => [y0, y1].flatMap(y => [z0, z1].map(z => [x, y, z])));
  const ring = (x, z, r, y) => Array.from({ length: 10 }, (_, n) => [x + r * Math.cos(n * .6283), y, z + r * Math.sin(n * .6283)]);
  const spun = (x, z, a, pts) => pts.map(([u, y, w]) => [x + u * Math.cos(a) + w * Math.sin(a), y, z - u * Math.sin(a) + w * Math.cos(a)]);
  const panel = (x0, z0, x1, z1) => [[x0, TOP, z0], [x1, TOP, z1], [x1, TOP + 3.12, z1], [x0, TOP + 3.12, z0]];
  const BODY = [
    ...PX.map(x => [0, [...ring(x, BZ, .5, GR), ...ring(x, BZ, .5, -2.3), ...ring(x, BZ, .95, -3)], false, [...ring(x, BZ, .5, GR), ...ring(x, BZ, .5, -2.3)]]),
    ...PX.map(x => [0, box(x - .255, x + .255, GR, GR + .62, BZ - .24, BZ + .24)]),
    ...PX.map(x => [1, box(x - P, x + P, PB, BB + .3, BZ - P, BZ + P)]),
    [2, box(-HX, HX, BB, JB, BZ - B3, BZ + B3)],
    [3, box(-HX, HX, JB, JT, 0, HZ)],
    [4, box(-EX, EX, JB, TOP, 0, EZ)],
    [5, [-1, 1].flatMap(s => [[TOP - BT, 0], [treadY(1), 1.2], [treadY(1) - .63, 0], [treadY(9), 9.17], [PAD, 9.17], [PAD, 7.93]].map(([y, n]) => [SX + s * SW, y, Z0 + n * RUN]))],
    [5, box(SX - SW, SX + SW, JB - .82, JB, Z0 - T2, Z0)],
    [5, box(SX - 2.75, SX + 2.75, PAD - 4 * IN, PAD, Z0 + 6.5, Z0 + 11.4)],
    ...[SL, RE].map(x => [6, [[x, noseY(RZ), RZ], [x, noseY(ZE) - .4, ZE + RP], [x, noseY(ZE) + 3, ZE + RP], [x, noseY(RZ) + 3, RZ]], true]),
    [6, panel(-RE - RP, RZ, SL + RP, RZ)], [6, panel(-RE, .3 - RP, -RE, RZ + RP)], [6, panel(RE, .3 - RP, RE, RZ + RP)],
    [7, box(...KX, TOP, KT, ...KZ)], [7, box(...HOOD, KT, KT + .9, .62, 2.72)], [7, box(FX - 1, FX + 1, TOP, FT, FZ - 2.25, FZ + 2.25)],
    ...CHAIRS.map(([x, z, a]) => [7, spun(x, z, a, [...box(-1.27, 1.27, TOP, TOP + 1.85, -1.24, 1.18), ...box(-1.02, 1.02, TOP + 1.8, TOP + 2.36, -1.24, -.72)])]),
    [8, box(QX[0] - Q, QX[1] + Q, RB, RB + RH, QZ[0] - Q, QZ[1] + Q)], ...QX.flatMap(x => QZ.map(z => [8, box(x - Q, x + Q, TOP, RB, z - Q, z + Q)])),
    [9, box(-HX, HX, JB, JT, 0, T2)], [9, box(-HX - 2 * IN, HX + 2 * IN, JB - 4 * IN, JT + 8 * IN, -.55, -.5), false, null, true]
  ];
  const DX = [1.4, 9.4], DOOR = [[DX[0], TOP, 0], [DX[1], TOP, 0], [DX[1], TOP + 7.2, 0], [DX[0], TOP + 7.2, 0]];   // the lit door in the house wall
  const VIEW = {
    wide: { shut: { az: .3, el: .28, D: 66, c: [0, 6, 9] }, apart: { az: -.48, el: .335, D: 140, c: [1, 9, 9] }, ways: [{ stair: [5.6, -2.6, 1.2], rail: .8 }, { stair: [5.6, -4.4, .3], rail: .8 }], spread: [1, 1.2] },
    phone: { shut: { az: .32, el: .14, D: 66, c: [0, 6, 9] }, apart: { az: -.48, el: .28, D: 140, c: [1, 9, 9] }, ways: [{ stair: [3.4, -6.8, 2], rail: .8 }, { stair: [4.3, -6.1, 1.3], rail: .8 }, { stair: [6, -2.1, .3], rail: .8 }, { stair: [4.4, -3.2, .3], rail: .8, spare: true }], spread: [1, 1.2] },
    tall: { shut: { az: .3, el: .28, D: 66, c: [0, 6, 9] }, apart: { az: -.48, el: .33, D: 140, c: [1, 9, 9] }, ways: [{ stair: [-1.2, -12.2, 6], rail: .8 }, { stair: [4.3, -6.1, 1.3], rail: .8 }], spread: [1, 1.2] }
  };
  const LIFT = [0, 1.35, 2.6, 4.05, 5.9, 0, 7.7, 10.8, 18.4, 0], OUT = .55;   // how far every piece goes up; the stair steps aside instead, the ledger stays at the house and only comes off the wall by OUT
  const TALL = 1;                                    // a phone with a room higher than wide gets the tall view; css asks the same question for the still
  let kind = 'wide', way = VIEW.wide.ways[0], spread = 1;
  const small = () => kind !== 'wide';
  const gone = (i, rail, t) => i === 5 || rail ? [way.stair[0] * t, (way.stair[1] + (rail ? way.rail : 0)) * t, way.stair[2] * t] : [0, LIFT[i] * spread * t, i === 9 ? OUT * t : 0];
  const eye = (az, el, D, c) => {
    const s = Math.sin(az), k = Math.cos(az), S = Math.sin(el), K = Math.cos(el);
    return { D, c, f: [s * K, S, k * K], r: [k, 0, -s], u: [-s * S, K, -k * S] };
  };
  const flat = (v, q, d) => {                        // a point, moved by d, on the picture
    const x = q[0] + d[0] - v.c[0], y = q[1] + d[1] - v.c[1], z = q[2] + d[2] - v.c[2], far = v.D - (x * v.f[0] + y * v.f[1] + z * v.f[2]);
    return [(x * v.r[0] + z * v.r[2]) / far, -(x * v.u[0] + y * v.u[1] + z * v.u[2]) / far];
  };
  function hull(pts) {                               // the outline round a handful of points
    pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const h = [], turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    for (const row of [pts, pts.slice().reverse()]) {
      const n = h.length;
      for (const q of row) { while (h.length >= n + 2 && turn(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); }
      h.pop();
    }
    return h;
  }
  const NONE = [0, 0, 0];
  function outlines(v, up, part = () => up) {        // up: 0 together, 1 apart; part: how far each piece is on its way
    const o = [];
    for (const [i, pts, rail, side, mute] of BODY) if (up || i % 9) { const d = up ? gone(i, rail, part(i, rail)) : NONE, to = q => flat(v, q, d); o.push({ i, rail, mute, p: hull(pts.map(to)), side: up && side ? hull(side.map(to)) : null }); }   // together, nobody sees the footings and the ledger
    if (!up && small()) o.push({ i: -1, p: hull(DOOR.map(q => flat(v, q, NONE))) });
    return o;
  }
  const edges = list => { const x = [], y = []; for (const q of list) for (const a of q.p) { x.push(a[0]); y.push(a[1]); } return [low(x), low(y), top(x), top(y)]; };
  function fit(b, r, most = 1e9, least = 0) {
    const k = clamp(Math.min((r[2] - r[0]) / (b[2] - b[0]), (r[3] - r[1]) / (b[3] - b[1])), least, most);
    return { k, x: (r[0] + r[2]) / 2 - k * (b[0] + b[2]) / 2, y: (r[1] + r[3]) / 2 - k * (b[1] + b[3]) / 2 };
  }
  function span(p, a, b) {
    let l = 1e9, r = -1e9;
    for (let n = 0; n < p.length; n++) {
      const q = p[n], s = p[(n + 1) % p.length];
      if (q[1] >= a && q[1] <= b) { l = Math.min(l, q[0]); r = Math.max(r, q[0]); }
      for (const y of [a, b]) if (q[1] < y !== s[1] < y) { const x = q[0] + (s[0] - q[0]) * (y - q[1]) / (s[1] - q[1]); l = Math.min(l, x); r = Math.max(r, x); }
    }
    return r < l ? null : [l, r];
  }
  const cuts = (p, a, b) => {                        // does the line a-b run through the outline?
    const side = (o, u, w) => (u[0] - o[0]) * (w[1] - o[1]) - (u[1] - o[1]) * (w[0] - o[0]);
    let all = 0; for (let n = 0; n < p.length; n++) { const q = p[n], s = p[(n + 1) % p.length]; if (side(a, b, q) > 0 !== side(a, b, s) > 0 && side(q, s, a) > 0 !== side(q, s, b) > 0) return true; all += Math.sign(side(q, s, b)); }
    return Math.abs(all) === p.length;
  };
  const groups = skip => {
    const had = {}; return [[9, 2, 1, 0], [9, 3, 2, 1, 0], [2, 1, 0], [9, 1, 0], [1, 0], [0], [1]].flatMap(q => {
      const a = q.filter(i => i !== skip), b = [8, 7, 6, 4, 3, 9, 2, 1, 0].filter(i => i !== skip && !a.includes(i)); if (had[a]) return []; had[a] = 1; return [{ L: a, R: b }, { L: b, R: a }];
    });
  };
  const GROUP = groups(), GROUP9 = groups(9);
  const away = list => { const q = list.find(q => q.i === 9 && !q.mute).p.slice().sort((a, b) => a[0] - b[0]); return [q[0], q[q.length - 1]].every(t => list.some(d => d.i !== 9 && cuts(d.p, t, t))); };
  function tryAt(list, k, y, o, group, stairIn) {
    const px = p => p.map(a => [a[0] * k, y + a[1] * k]), Q = list.map(q => ({ i: q.i, rail: q.rail, p: px(q.p), side: q.side && px(q.side) })), b = edges(Q), R = o.room;
    if (b[1] < R[1] - .5 || b[3] > R[3] + .5) return null;
    let lo = R[0] - b[0], hi = R[2] - b[2]; const at = [];
    for (const s of ['L', 'R']) {
      const L = s === 'L', own = group[s].concat(stairIn === s ? [5] : []).map(i => {
        let e = L ? 1e9 : -1e9, q = null; const own = [];
        for (const c of Q) if (c.i === i && !c.rail && !c.mute) { const x = L ? low(c.p.map(a => a[0])) : top(c.p.map(a => a[0])); own.push([c, x]); if (L ? x < e : x > e) { e = x; q = c; } }
        const h = sideOf(q, i, e); let want = (low(h) + top(h)) / 2;
        if (i === 7) out: for (const t of [.5, .3, .15]) for (const [c, x] of own.sort((a, c) => L ? a[1] - c[1] : c[1] - a[1])) {
          const g = sideOf(c, i, x), y = mix(low(g), top(g), t); if (!Q.some(d => { const w = d.i !== i && span(d.p, y - 2, y + 2); return w && (L ? w[0] < x : w[1] > x); })) { want = y; break out; }
        }
        return { i, s, want };
      }).sort((a, c) => a.want - c.want);
      if (!own.length) continue; const H = spreadOut(own.map(a => a.want), o.step, R[1] + o.clear[own[0].i], R[3] - o.clear[own[own.length - 1].i]); if (!H) return null;
      own.forEach((a, n) => {
        a.y = H[n]; const c = o.clear[a.i], e = Q.map(q => span(q.p, a.y - c, a.y + c)).filter(Boolean);
        a.edge = e.length ? (L ? low(e.map(q => q[0])) : top(e.map(q => q[1]))) : L ? b[2] : b[0];
        if (o.margin) { if (L) lo = Math.max(lo, o.from + o.w[a.i] + o.line - a.edge); else hi = Math.min(hi, o.to - o.w[a.i] - o.line - a.edge); }
      });
      const wide = top(own.map(a => o.w[a.i]));
      if (L && !o.margin) lo = Math.max(lo, o.from + wide + o.line - low(own.map(a => a.edge)));
      if (!L && !o.margin) hi = Math.min(hi, o.to - wide - o.line - top(own.map(a => a.edge)));
      at.push(...own);
    }
    if (!stairIn) {                                  // the stair carries its own name close beside the flight
      const st = Q.filter(q => q.i === 5), rest = Q.filter(q => q.i !== 5), S = edges(st), c5 = o.clear[5]; let mine = null;
      for (const s of group.L.includes(8) ? ['R', 'L'] : ['L', 'R']) for (const t of [.62, .66, .58, .7, .54, .74, .5, .78, .82, .86, .9, .45, .4, .35, .3]) {
        if (mine) break;
        const L = s === 'L', h = S[1] + (S[3] - S[1]) * t; if (h + c5 > R[3] + 4) continue;
        const e = st.map(q => span(q.p, h - c5, h + c5)).filter(Boolean), tip = st.map(q => span(q.p, h - 1, h + 1)).filter(Boolean); if (!tip.length) continue;
        const near = L ? low(e.map(q => q[0])) : top(e.map(q => q[1])), x = L ? near - o.near - o.w[5] : near + o.near;
        const x0 = L ? x - 6 : low(tip.map(q => q[1])) + 2, x1 = L ? low(tip.map(q => q[0])) - 2 : x + o.w[5] + 6;
        if (rest.some(q => { const c = span(q.p, h - c5 - 2, h + c5 + 2); return c && c[1] > x0 && c[0] < x1; })) continue;
        if (at.some(a => a.s === s && Math.abs(a.y - h) < o.step - 6 && (L ? x - 12 < a.edge : x + o.w[5] + 12 > a.edge))) continue;
        const l = L ? o.from - x : lo, r = L ? hi : o.to - x - o.w[5]; if (Math.max(lo, l) > Math.min(hi, r)) continue;
        lo = Math.max(lo, l); hi = Math.min(hi, r); mine = { i: 5, s, y: h, x, own: true };
      }
      if (!mine) return null; at.push(mine);
    }
    return lo > hi + .01 ? null : { k, y, lo, hi, at, Q, group, stairIn };
  }
  const sideOf = (q, i, e) => { if (q.side) return q.side.map(a => a[1]); const w = top(q.p.map(a => a[0])) - low(q.p.map(a => a[0])); return q.p.filter(a => i < 2 || Math.abs(a[0] - e) < Math.max(3, w * .04)).map(a => a[1]); };
  function spreadOut(y, step, lo, hi) {              // at their own height if they can, a finger apart if they must
    const n = y.length - 1; if ((hi - lo) < step * n) return null;
    for (let t = 0; t < 60; t++) for (let j = 1; j <= n; j++) { const g = step - (y[j] - y[j - 1]); if (g > .01) { y[j] += g / 2; y[j - 1] -= g / 2; } }
    if (y[0] < lo) { y[0] = lo; for (let j = 1; j <= n; j++) y[j] = Math.max(y[j], y[j - 1] + step); }
    if (y[n] > hi) { y[n] = hi; for (let j = n - 1; j >= 0; j--) y[j] = Math.min(y[j], y[j + 1] - step); }
    return y;
  }
  function seat(list, o, quick) {
    const b = edges(list), R = o.room, most = Math.min((R[3] - R[1]) / (b[3] - b[1]), (R[2] - R[0]) / (b[2] - b[0]));
    let best = null; const t0 = performance.now(), sides = quick || !away(list) ? GROUP : GROUP9;
    for (let j = 0; j < (quick ? 1 : sides.length); j++) {
      if (j > 1 && best && (!best.miss || performance.now() - t0 > 100)) break;   // every name has its line: good. A slow phone takes the best so far
      for (const s of ['', 'L', 'R']) {              // the stair joins a column only when there is no room beside it
        const at = k => {
          const y0 = R[1] - b[1] * k, y1 = R[3] - b[3] * k; let r = null;
          for (const t of [.5, .25, .75, 0, 1]) { const q = tryAt(list, k, mix(y0, y1, t), o, sides[j], s); if (q && (!r || q.hi - q.lo > r.hi - r.lo + 1)) r = q; if (y1 - y0 < 2) break; }
          return r;
        };
        let got = at(most), l = 0, h = most;         // step by step down to the first size that works, then as near to the one before as it goes. A deck can be too small as well: then the name of the stair finds no room beside it
        while (!got && h > most * .4) { l = h * (quick ? .94 : .9); got = at(l); if (!got) h = l; }
        for (let n = 0; got && l && n < 4; n++) { const m = (l + h) / 2, q = at(m); if (q) { got = q; l = m; } else h = m; }
        if (!got) continue;
        const f = finish(got, o); if (!best || f.miss < best.miss || f.miss === best.miss && f.k > best.k * 1.03) best = f;
        break;
      }
    }
    return best;
  }
  function finish(q, o) {
    const x = (q.lo + q.hi) / 2, side = s => q.at.filter(a => a.s === s && !a.own), L = side('L'), R = side('R');
    const endL = low(L.map(a => a.edge)) - o.line, wideR = top(R.map(a => o.w[a.i])), startR = Math.min(top(R.map(a => a.edge)) + o.line + x, o.to - wideR);
    const out = [], stand = a => a.own ? x + a.x : a.s === 'L' ? (o.margin ? o.from : x + endL - o.w[a.i]) : o.margin ? o.to - o.w[a.i] : startR;
    const solid = q.Q.map(d => { const p = d.p.map(e => [e[0] + x, e[1]]); return { d, p, b: edges([{ p }]) }; }), words = q.at.map(a => { const l = stand(a) - 4, r = l + o.w[a.i] + 8, h = Math.max(11, o.clear[a.i] - 5); return { a, p: [[l, a.y - h], [r, a.y - h], [r, a.y + h - 2], [l, a.y + h - 2]] }; });
    let miss = 0;
    for (const a of q.at) {
      const left = a.s === 'L', w = o.w[a.i], wx = stand(a), from = [left ? wx + w + 7 : wx - 7, a.y];
      let line = null; const far = c => { const e = c.p.map(d => d[0]); return left ? low(e) : top(e); }, reach = (c, y) => c.side && span(c.side, y - .5, y + .5) || span(c.p, y - .5, y + .5);
      const parts = q.Q.filter(c => c.i === a.i && !c.rail && !c.mute && (!a.own || span(c.p, a.y - .5, a.y + .5)));
      const out1 = c => { const s = a.own ? span(c.p, a.y - .5, a.y + .5) : [far(c), far(c)]; return left ? s[0] : -s[1]; };
      parts.sort((c, d) => out1(c) - out1(d));
      const free = (c, l, air, gap) => !solid.some(({ d, p, b }) => d !== c && !(d.i === a.i && a.i !== 5) && !(air && d.i === 6) && l.some(e => e[0] > b[0] - 4) && l.some(e => e[0] < b[2] + 4) && l.some(e => e[1] > b[1]) && l.some(e => e[1] < b[3]) && l.slice(1).some((r, n) => { const f = n ? l[n] : [l[0][0] + (left ? -1.5 : 1.5), l[0][1]]; return [-gap, gap].some(e => cuts(p, [f[0] + e, f[1]], [r[0] + e, r[1]])); }))
        && !words.some(b => b.a !== a && l.slice(1).some((r, n) => cuts(b.p, l[n], r)));
      for (const air of [false, true]) for (const c of parts) for (const gap of air ? [0] : [2.5, 0]) {   // with a little room to all other pieces if it can. A railing is mostly air: only if there is no other way, a line may pass behind it
        if (line) break;
        const h = sideOf(c, a.i, far(c)), m = Math.min(3, (top(h) - low(h)) * .12), y0 = low(h) + m, y1 = top(h) - m;
        const at = span(c.p, a.y - .5, a.y + .5), level = a.y > y0 - 9 && a.y < y1 + 9 && at && Math.abs((left ? at[0] : at[1]) - far(c)) < 12 ? a.y : clamp(a.y, y0, y1);   // a line that is almost level is made level, if it still ends near the corner
        for (const ty of a.own ? [a.y] : [level, clamp(a.y, y0, y1), (y0 + y1) / 2, y0, y1]) {
          const s = reach(c, ty); if (!s) continue;
          const tx = x + (left ? s[0] : s[1]), len = Math.abs(from[0] - tx), dy = Math.abs(ty - a.y);
          for (const out of dy < 3 || len < 22 ? [0] : [Math.min(len * .55, dy * .8 + 6), len * .8, len * .3, 8]) {   // where it bends: somewhere else only if something stands in the way
            const l = out ? [[tx, ty], [tx + (left ? -out : out), a.y], from] : [[tx, ty], from];
            if (free(c, l, air, gap)) { line = l; if (air) miss += .5; break; }
          }
          if (line) break;
        }
      }
      if (!line) miss++;
      out[a.i] = { x: wx, y: a.y, left, line };
    }
    return { k: q.k, x, y: q.y, at: out, miss };
  }
  let W_ = 1, H_ = 1, shutBox = null, plan = null, opts = null, shut0 = null;
  const boxOf = el => { const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left - s.left, r.top - s.top, r.right - s.left, r.bottom - s.top]; };
  const view0 = o => { const v = VIEW[kind][o ? 'apart' : 'shut']; return eye(v.az, v.el, v.D, v.c); };
  function measure() {                               // the words change with the state, so each state measures its own room
    W_ = stage.clientWidth; H_ = stage.clientHeight; if (!W_ || !H_) return false;
    const r = boxOf(room), css = getComputedStyle(stage).getPropertyValue('--kind').trim(), wide = css !== 'phone', low = css === 'low', far = W_ >= 600;
    if (!open || !shut0 || wide !== (kind === 'wide')) kind = wide ? 'wide' : r[3] - r[1] > (r[2] - r[0]) * TALL ? 'tall' : 'phone';
    if (!open) { shutBox = r; shut0 = fit(edges(outlines(view0(0), 0)), r); }
    else {
      const s = small(); btnOf.forEach(b => { const r = b.querySelector('br'); b.classList.toggle('is-two', !!r && getComputedStyle(r).display !== 'none'); });   // a name on two lines needs more height
      const w = btnOf.map(b => { const c = getComputedStyle(b); return Math.ceil((b.offsetWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight)) * 1.03); });
      const margin = W_ < 1240, x = wide ? 0 : boxOf(lead.parentNode)[0] - r[0], line = low ? 30 : !margin ? clamp(W_ * .055, 60, 84) : far ? 40 : clamp(W_ * .052, 17, 24), near = low ? 26 : !s ? clamp(W_ * .05, 54, 78) : far ? 44 : 20;
      opts = { room: r, w, from: r[0] + x, to: r[2] - x, line, near, step: 44, clear: btnOf.map(b => b.classList.contains('is-two') ? 21 : s || low ? 13 : 16), margin };
      const V = VIEW[kind]; let best = null;
      for (const q of V.ways) {
        if (q.spare) continue; way = q; spread = V.spread[0]; const a = seat(outlines(view0(1), 1), opts, true); if (!a) continue;
        if (!best || a.miss < best.a.miss || a.miss === best.a.miss && a.k > best.k * 1.02) best = { k: a.k, a, way: q, spread };
      }
      if (best) {
        way = best.way; let l = V.spread[0], h = V.spread[1];
        for (let n = 0; n < 5; n++) { spread = n ? (l + h) / 2 : h; const a = seat(outlines(view0(1), 1), opts, true); if (a && a.k > best.k * .99) { l = spread; best.a = a; if (!n) break; } else h = spread; }
        spread = l; plan = best.a;
        if (plan.miss) {
          const a = seat(outlines(view0(1), 1), opts); if (a && a.miss < plan.miss) plan = a;
          for (const q of V.ways.slice().reverse()) if (plan.miss >= 1 && q !== best.way) {
            const was = [way, spread]; way = q; spread = V.spread[0];
            const a = seat(outlines(view0(1), 1), opts); if (a && a.miss < plan.miss) plan = a; else [way, spread] = was;
          }
        }
      } else plan = null;
    }
    return true;
  }
  function putNames(q) {                             // the words and their lines, once, when all stands still
    if (!q) return;
    wires.setAttribute('viewBox', `0 0 ${W_} ${H_}`);
    KEY.forEach((_, i) => {
      const a = q.at[i], b = btnOf[i], g = wires.children[i], pad = parseFloat(getComputedStyle(b).paddingLeft);
      b.style.visibility = a ? '' : 'hidden'; if (!a) { g.style.display = 'none'; return; }
      b.style.transform = `translate(${Math.round(a.x - pad)}px,${Math.round(a.y - 22)}px)`;
      const d = a.line; g.style.display = d ? '' : 'none'; if (!d) return;
      const r = n => (Math.round(n * 2) / 2).toFixed(1);
      g.children[0].setAttribute('d', 'M' + d.map(c => r(c[0]) + ' ' + (Math.round(c[1]) + .5)).join('L'));
      g.children[1].setAttribute('cx', r(d[0][0])); g.children[1].setAttribute('cy', Math.round(d[0][1]) + .5);
    });
  }
  function hold() {
    const s = stage.getBoundingClientRect(), r = still.getBoundingClientRect(); still.style.cssText = '';
    if (open) return; shutBox = [r.left - s.left, r.top - s.top, r.right - s.left, r.bottom - s.top];
    requestAnimationFrame(() => {
      if (!open || live === 'on') return;
      const n = room.getBoundingClientRect(), t = stage.getBoundingClientRect();
      still.style.cssText = `left:${r.left - s.left - n.left + t.left}px;top:${r.top - s.top - n.top + t.top}px;width:${r.width}px;transform:none`;
    });
  }
  try { if (!document.createElement('canvas').getContext('webgl2')) throw 0; } catch (e) { return flatOnly(); }
  live = true; stage.classList.add('is-live');
  start().catch(() => { live = false; flatOnly(); });
  function flatOnly() {
    live = false; stage.classList.remove('is-live');
    const lay = () => {
      still.style.cssText = ''; if (!open || !measure()) return;
      way = VIEW[small() ? 'phone' : 'wide'].ways[0]; spread = 1; plan = seat(outlines(view0(1), 1), opts, true); if (!plan) return;   // as in the picture
      const b = edges(outlines(view0(1), 1)), r = boxOf(room);
      still.style.cssText = `left:${plan.x + b[0] * plan.k - r[0]}px;top:${plan.y + b[1] * plan.k - r[1]}px;width:${(b[2] - b[0]) * plan.k}px;transform:none;--r:${(b[2] - b[0]) / (b[3] - b[1])}`;
      putNames(plan); stage.classList.add('is-named');
    };
    moved = lay; new ResizeObserver(lay).observe(stage); lay();
  }
  async function start() {
    const THREE = window.THREE || await new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = '../vendor/three.min.js'; s.onload = () => ok(window.THREE); s.onerror = no;
      document.head.append(s);
    });
    const NIGHT = 0x0c1220, pause = () => new Promise(r => setTimeout(r));   // between two pieces of work a finger may be waiting
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });   // kept, because the flame draws only its own small part
    measure();                                       // a phone gets smaller pictures of the wood
    renderer.setClearColor(NIGHT, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.localClippingEnabled = true;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(27, 1, 4, 260);
    const soil = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);   // hides the footings below grade while the ground is there
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const v = V(), v2 = V(), v3 = V(), m = new THREE.Matrix4();
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const tex = (w, h, draw, repeat) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      if (repeat) t.wrapS = t.wrapT = 1000;          // 1000: start again at the end
      return t;
    };
    const paint = (w, h, row) => tex(w, h, g => {    // row(y) gives a function that gives the colour of every pixel in it
      const im = g.createImageData(w, h), d = im.data; let n = 0;
      for (let y = 0; y < h; y++) { const f = row(y); for (let x = 0; x < w; x++) { const c = f(x); d[n++] = c[0]; d[n++] = c[1]; d[n++] = c[2]; d[n++] = 255; } }
      g.putImageData(im, 0, 0);
    }, true);
    const dice = Float32Array.from({ length: 8192 }, rnd);
    const noise = (x, y, n, up = 1e9) => {           // smooth chance that comes back after n steps along x, and after so many steps up
      const i = Math.floor(x), j = Math.floor(y), u = x - i, w = y - j, s = u * u * (3 - 2 * u), t = w * w * (3 - 2 * w);
      const a = i % n, b = (i + 1) % n, c = j % up * 131, d = (j + 1) % up * 131, a0 = dice[(a * 61 + c) & 8191], b0 = dice[(b * 61 + c) & 8191], a1 = dice[(a * 61 + d) & 8191], b1 = dice[(b * 61 + d) & 8191];
      return a0 + (b0 - a0) * s + (a1 + (b1 - a1) * s - a0 - (b0 - a0) * s) * t;
    };
    const LANES = 8, LONG = 8, lane = 64, along = small() ? 256 : 512;
    const wood = (dark, light, edge, fine, wave) => {
      let last = -1; const sway = new Float32Array(along), c = [0, 0, 0];
      return paint(along, LANES * lane, y => {
        const n = Math.floor(y / lane), t = (y % lane + .5) / lane, s = n * 23.7, side = Math.min(t, 1 - t), e = !edge ? 1 : side < .02 ? .1 : mix(.6, 1, smooth(.02, edge, side));
        if (n !== last) { last = n; for (let x = 0; x < along; x++) sway[x] = (noise(x / along * 3, s, 3) - .5) * wave; }
        return x => {
          const u = x / along, w = t + sway[x], k = clamp((noise(u * 2, w * 2.4 + s, 2) * .3 + noise(u * 6, w * 9 + s + 5, 6) * .38 + noise(u * 22, w * 31 + s + 9, 22) * .32 - .5) * fine + .5);
          for (let q = 0; q < 3; q++) c[q] = (dark[q] + (light[q] - dark[q]) * k) * e;
          return c;
        };
      });
    };
    const boardTex = wood([146, 133, 123], [255, 247, 238], .08, 2, .12), woodTex = wood([180, 163, 143], [255, 248, 236], 0, 1.8, .22);
    const stoneTex = paint(128, 128, y => x => { const k = 226 + (noise(x / 16, y / 16, 8) - .5) * 16 + (noise(x / 4, y / 4, 32) - .5) * 14 + (dice[(x * 57 + y * 131) & 8191] - .5) * 18; return [k, k, k]; });
    await pause();
    const glowTex = tex(128, 128, (g, w) => {
      const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      for (const [at, k] of [[0, 1], [.05, .86], [.11, .5], [.2, .25], [.34, .11], [.52, .04], [.75, .01], [1, 0]]) r.addColorStop(at, `rgba(255,255,255,${k})`);
      g.fillStyle = r; g.fillRect(0, 0, w, w);
    });
    const veinTex = paint(256, 256, y => x => {
      const w = noise(x / 64, y / 64, 4, 4) * .8 + noise(x / 32, y / 32, 8, 8) * .16, f = Math.abs((x / 256 + y / 256 + w) % 1 - .5), g = Math.abs((x / 256 - y / 128 + w * 1.3 + 9) % 1 - .5);
      const k = 234 + (noise(x / 3, y / 3, 85) - .5) * 9 + (noise(x / 32, y / 32, 8, 8) - .5) * 12 - 34 * smooth(.045, 0, f) * smooth(.3, .7, noise(x / 32 + 3, y / 32, 8, 8)) - 16 * smooth(.025, 0, g);
      return [k, k * .985, k * .96];
    });
    const sky = tex(256, 128, (g, w, h) => {
      const l = g.createLinearGradient(0, 0, 0, h); for (const [at, c] of [[0, '#101b30'], [.24, '#2c4469'], [.4, '#6b88ae'], [.47, '#a9bbd0'], [.495, '#cfc3b3'], [.515, '#85766a'], [.57, '#5b4e45'], [.75, '#2c2623'], [1, '#171310']]) l.addColorStop(at, c);
      g.fillStyle = l; g.fillRect(0, 0, w, h);
      g.fillStyle = '#1a222c'; g.fillRect(w * .04, h * .16, w * .42, h * .35); g.fillStyle = '#7d6146'; g.fillRect(w * .1, h * .24, w * .22, h * .27); g.fillStyle = '#ffcf98'; g.fillRect(w * .4, h * .33, w * .07, h * .18);
      const r = g.createRadialGradient(w * .62, h * .53, 0, w * .62, h * .53, h * .16); r.addColorStop(0, 'rgba(255,190,110,1)'); r.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = r; g.fillRect(w * .4, h * .3, w * .45, h * .5);   // the fire
    });
    sky.mapping = 303;                               // 303: a picture of all that is around
    const looks = {
      concrete: { color: 0xb4bac1, roughness: .95, map: stoneTex },
      edge: { color: new THREE.Color().setRGB(.86, .68, .5), roughness: 1, map: stoneTex },   // the sides of the stair pad: warm enough that the blue moon leaves them concrete grey
      steel: { color: 0x7d8894, roughness: .42, metalness: .55 },
      black: { color: 0x1c2128, roughness: .42, metalness: .3 },
      cable: { color: 0xbcb9b0, roughness: .34, metalness: .45 },
      lumber: { color: 0xc2a27a, roughness: .84, map: woodTex },
      board: { color: 0x96836a, roughness: .7, map: boardTex },
      border: { color: 0x54443a, roughness: .66, map: boardTex },
      metal: { color: 0x454d57, roughness: .4, metalness: .3, envMap: sky, envMapIntensity: 1.2 },
      inox: { color: 0xc9ccd1, roughness: .27, metalness: 1, envMap: sky, envMapIntensity: 1.15 },
      stone: { color: 0xe9e5dd, roughness: .32, map: veinTex, envMap: sky, envMapIntensity: .6 },
      slat: { color: 0xb07a48, roughness: .6, map: boardTex },
      matte: { color: 0xffffff, roughness: .95, map: stoneTex }     // the concrete of the fire table and the cloth of the chairs: each brings its own colour
    };
    const WOOD = { lumber: 1, board: 1, border: 1, slat: 1 };
    const layers = KEY.map((name, i) => {
      const g = new THREE.Group(); scene.add(g);
      return { name, i, g, bins: {}, mats: {}, trim: [], shine: [], solids: [], shade: { value: 1 } };
    });
    const low2 = { name: 'stair rail', i: 6, low: true, g: new THREE.Group(), bins: {}, mats: layers[6].mats, trim: [], shine: [], solids: [], shade: layers[6].shade };
    scene.add(low2.g);
    const pieces = [...layers, low2];
    const shaded = L => sh => {
      sh.uniforms.shade = L.shade;
      sh.fragmentShader = 'uniform float shade;\n' + sh.fragmentShader.replace('#include <lights_fragment_begin>', '#define shadowIntensity shadowIntensity * shade\n#include <lights_fragment_begin>\n#undef shadowIntensity');
    };
    const matOf = (L, look) => { let q = L.mats[look]; if (!q) { q = L.mats[look] = new THREE.MeshStandardMaterial({ ...looks[look], vertexColors: true }); q.onBeforeCompile = shaded(L); } return q; };
    const grow = { value: 0 }, face = { value: V(0, 1, 0) };
    matOf(layers[6], 'cable').onBeforeCompile = sh => {
      sh.uniforms.grow = grow; sh.uniforms.face = face;   // one side only, up and to the eye: four sides in one pixel would flicker
      sh.vertexShader = 'attribute vec3 off;\nuniform float grow;\nuniform vec3 face;\n' + sh.vertexShader
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = face;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += off * grow;');
    };
    const binOf = (L, look) => L.bins[look] || (L.bins[look] = { pos: [], nor: [], uv: [], col: [], idx: [] });
    const CORNER = [0, 1, 2, 3, 4, 5, 6, 7].map(n => [n & 1 ? 1 : -1, n & 2 ? 1 : -1, n & 4 ? 1 : -1]);
    const [FACES, EASED] = (() => {
      const at = (n, a) => CORNER[n].map((s, q) => s * (q === a ? 1 : .8)), out = [[], []];
      const tri = (o, ...t) => {                      // all turned to the outside
        const [a, b, c] = t.map(([n, x]) => V(...at(n, x))), n = V().crossVectors(b.sub(a), c.sub(a));
        out[o].push(...(n.dot(a) < 0 ? [t[0], t[2], t[1]] : t).map(([k, x]) => k * 3 + x));
      };
      const bit = [1, 2, 4];
      for (let a = 0; a < 3; a++) for (const s of [0, bit[a]]) {
        const [p1, p2] = bit.filter(b => b !== bit[a]), q = [s, s | p1, s | p1 | p2, s | p2];
        tri(0, [q[0], a], [q[1], a], [q[2], a]); tri(0, [q[0], a], [q[2], a], [q[3], a]);
      }
      for (let c = 0; c < 3; c++) {                  // the twelve edges
        const [a, b] = [0, 1, 2].filter(n => n !== c);
        for (const s of [0, bit[a], bit[b], bit[a] | bit[b]]) { const o = s | bit[c]; tri(1, [s, a], [o, a], [o, b]); tri(1, [s, a], [o, b], [s, b]); }
      }
      for (let n = 0; n < 8; n++) tri(1, [n, 0], [n, 1], [n, 2]);
      return out;
    })();
    const moonDir = V(-.62, .62, -.48).normalize(), frontDir = V(-.5, .55, .67).normalize();
    function stick(L, look, a, b, h, w, tint = 1, ease = .01) {
      const X = V().subVectors(b, a), len = X.length(); X.normalize();
      const Y = Math.abs(X.y) > .99 ? V(0, 0, 1) : V(0, 1, 0).addScaledVector(X, -X.y).normalize(), Z = V().crossVectors(X, Y);
      const B = binOf(L, look), n0 = B.pos.length / 3, S = [len / 2, h / 2, w / 2], e = Math.min(ease, h * .25, w * .25, len * .25), c = V().addVectors(a, b).multiplyScalar(.5);
      const ln = Math.floor(rnd() * LANES), u0 = rnd(), wide = Math.max(h, w), rgb = tint.length ? tint : [tint, tint, tint];
      for (const s of CORNER) for (let f = 0; f < 3; f++) {
        const q = S.map((k, n) => s[n] * (k - (n === f ? 0 : e))), N = [X, Y, Z][f];
        v.copy(c).addScaledVector(X, q[0]).addScaledVector(Y, q[1]).addScaledVector(Z, q[2]);
        B.pos.push(v.x, v.y, v.z); B.nor.push(N.x * s[f], N.y * s[f], N.z * s[f]); B.col.push(...rgb);
        if (look === 'cable') (B.off = B.off || []).push(Y.x * s[1] + Z.x * s[2], Y.y * s[1] + Z.y * s[2], Y.z * s[1] + Z.z * s[2]);
        const across = f === 1 ? q[2] : f === 2 ? q[1] : Math.abs(w) > Math.abs(h) ? q[2] : q[1];
        if (WOOD[look]) B.uv.push(u0 + (f ? q[0] : q[f === 0 && w > h ? 1 : 2] * .1) / LONG, (ln + .5 + across / wide * (ease ? .92 : 1)) / LANES);
        else B.uv.push((q[0] + q[2]) * .5, (q[1] + q[2]) * .5);
      }
      for (const t of e > .001 ? FACES.concat(EASED) : look === 'board' ? FACES.slice(12, 24) : FACES) B.idx.push(n0 + t);   // a butted board needs its top and bottom only
      if ((look === 'black' || look === 'metal') && len > .5) for (const [y, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {   // the long edges of the railing, brighter where the light comes from
        const n = V().addScaledVector(Y, y).addScaledVector(Z, z).normalize(), k = .1 + .9 * Math.max(0, n.dot(moonDir)) ** 1.5 + .45 * Math.max(0, n.dot(frontDir)) ** 2;
        for (const x of [-1, 1]) { v.copy(c).addScaledVector(X, x * (S[0] - e)).addScaledVector(Y, y * (S[1] - e * .3)).addScaledVector(Z, z * (S[2] - e * .3)); L.trim.push(v.x, v.y, v.z); L.shine.push(k, k, k); }
      }
    }
    function block(L, look, x0, x1, y0, y1, z0, z1, tint, ease) {
      const x = (x0 + x1) / 2, y = (y0 + y1) / 2, z = (z0 + z1) / 2, sx = x1 - x0, sy = y1 - y0, sz = z1 - z0;
      if (sx >= sy && sx >= sz) stick(L, look, V(x0, y, z), V(x1, y, z), sy, sz, tint, ease);
      else if (sz >= sy) stick(L, look, V(x, y, z0), V(x, y, z1), sy, sx, tint, ease);
      else stick(L, look, V(x, y0, z), V(x, y1, z), sz, sx, tint, ease);
    }
    function solid(L, look, geo, spots = [[0, 0, 0]], grain, tints = [1]) {
      const B = binOf(L, look), g = geo, ps = g.attributes.position, ns = g.attributes.normal, us = g.attributes.uv, ix = g.index;
      spots.forEach((s, n) => {
        const n0 = B.pos.length / 3, ln = Math.floor(rnd() * LANES), u0 = rnd(), t = tints[n % tints.length], rgb = t.length ? t : [t, t, t];
        for (let i = 0; i < ps.count; i++) {
          B.pos.push(ps.getX(i) + s[0], ps.getY(i) + s[1], ps.getZ(i) + s[2]); B.nor.push(ns.getX(i), ns.getY(i), ns.getZ(i)); B.col.push(...rgb);
          if (grain && grain.call) { const [al, ac] = grain(ps.getX(i), ps.getY(i), ps.getZ(i)); B.uv.push(u0 + al / LONG, (ln + .5 + ac * .92) / LANES); }
          else { const k = grain === undefined ? 3 : grain; B.uv.push(us.getX(i) * k, us.getY(i) * k); }
        }
        for (let i = 0; i < (ix ? ix.count : ps.count); i++) B.idx.push(n0 + (ix ? ix.getX(i) : i));
      });
    }
    function placed(L, x, y, z, turn, build) {
      const from = {}, t0 = L.trim.length; for (const k in L.bins) from[k] = L.bins[k].pos.length;
      build(); m.makeRotationY(turn).setPosition(x, y, z);
      for (const k in L.bins) { const B = L.bins[k]; for (let i = from[k] || 0; i < B.pos.length; i += 3) { v.fromArray(B.pos, i).applyMatrix4(m).toArray(B.pos, i); v.fromArray(B.nor, i).transformDirection(m).toArray(B.nor, i); } }
      for (let i = t0; i < L.trim.length; i += 3) v.fromArray(L.trim, i).applyMatrix4(m).toArray(L.trim, i);
    }
    function loft(L, look, line, x0, x1, tint = 1) {
      const B = binOf(L, look), n0 = B.pos.length / 3, N = line.length, put = (x, y, z, a, b, c, w) => { B.pos.push(x, y, z); B.nor.push(a, b, c); B.col.push(tint, tint, tint); B.uv.push(x, w); };
      line.forEach(([z, y], i) => {
        const a = line[Math.max(0, i - 1)], b = line[Math.min(N - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), o = n0 + i * 2;
        for (const x of [x0, x1]) put(x, y, z, 0, (b[0] - a[0]) / d, (a[1] - b[1]) / d, i / N);
        if (i) B.idx.push(o - 2, o, o + 1, o - 2, o + 1, o - 1);
      });
      for (const [x, s] of [[x0, -1], [x1, 1]]) {
        const o = B.pos.length / 3; for (const [z, y] of line) put(x, y, z, s, 0, 0, y);
        for (let i = 1; i < N - 1; i++) B.idx.push(o, o + (s > 0 ? i : i + 1), o + (s > 0 ? i + 1 : i));
      }
    }
    function slab(L, look, plan, holes, y0, y1, ease, tint) {
      const s = new THREE.Shape(plan.map(q => new THREE.Vector2(...q))); s.holes = holes.map(h => new THREE.Shape(h.map(q => new THREE.Vector2(...q))));
      solid(L, look, new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 2 * ease, bevelThickness: ease, bevelSize: ease, bevelOffset: -ease, bevelSegments: 1 }).rotateX(Math.PI / 2).translate(0, y1 - ease, 0), undefined, .5, [tint]);
    }
    const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    function pipe(L, look, pts, r, bend, tint, sides = 8) {
      const B = binOf(L, look), way = [pts[0]], n0 = B.pos.length / 3;
      for (let i = 1; i < pts.length - 1; i++) {
        const p = pts[i], a = V().subVectors(pts[i - 1], p), b = V().subVectors(pts[i + 1], p), turn = Math.PI - a.angleTo(b), t = Math.min(bend * Math.tan(turn / 2), a.length() * .5, b.length() * .5), n = Math.ceil(turn * 3.2);
        a.normalize(); b.normalize(); for (let j = 0; j <= n; j++) { const u = j / n; way.push(p.clone().addScaledVector(a, t * (1 - u) ** 2).addScaledVector(b, t * u * u)); }
      }
      way.push(pts[pts.length - 1]); const N = V();
      way.forEach((p, i) => {
        const T = V().subVectors(way[Math.min(way.length - 1, i + 1)], way[Math.max(0, i - 1)]).normalize(); if (!i) N.set(Math.abs(T.y) > .9 ? 1 : 0, Math.abs(T.y) > .9 ? 0 : 1, 0);
        N.addScaledVector(T, -N.dot(T)).normalize(); const U = V().crossVectors(T, N);
        for (let j = 0; j < sides; j++) {
          const w = j / sides * Math.PI * 2; v.copy(N).multiplyScalar(Math.cos(w)).addScaledVector(U, Math.sin(w));
          B.nor.push(v.x, v.y, v.z); B.pos.push(p.x + v.x * r, p.y + v.y * r, p.z + v.z * r); B.col.push(tint, tint, tint); B.uv.push(0, 0);
          if (i) { const a = n0 + (i - 1) * sides, k = (j + 1) % sides; B.idx.push(a + j, a + k, a + k + sides, a + j, a + k + sides, a + j + sides); }
        }
        if (i && p.distanceTo(way[i - 1]) > .3) { v2.set(0, 1, 0).addScaledVector(T, -T.y).normalize().multiplyScalar(r * 1.01); for (const q of [way[i - 1], p]) { L.trim.push(q.x + v2.x, q.y + v2.y, q.z + v2.z); L.shine.push(.85, .85, .85); } }   // the light along it
      });
    }
    function sheet4(L, look, q, n, tint = 1, bend = 0) {
      const B = binOf(L, look), o = B.pos.length / 3, c = q.reduce((a, b) => a.map((k, i) => k + b[i] / 4), [0, 0, 0]);
      for (const a of q) { v.set(a[0] - c[0], a[1] - c[1], a[2] - c[2]).normalize().multiplyScalar(bend).add(v2.set(...n)).normalize(); B.pos.push(...a); B.nor.push(v.x, v.y, v.z); B.col.push(tint, tint, tint); B.uv.push(a[0] * .5, a[1] * .5 + a[2] * .5); }
      B.idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    function basin(L, look, x0, x1, z0, z1, y0, y1, tint) {
      sheet4(L, look, [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], [0, 1, 0], tint, .3);
      sheet4(L, look, [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, 1], tint, .3); sheet4(L, look, [[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]], [0, 0, -1], tint * .6);
      sheet4(L, look, [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]], [1, 0, 0], tint * .8); sheet4(L, look, [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [-1, 0, 0], tint * .8);
    }
    function cushion(w, h, d) {
      const g = new THREE.BoxGeometry(2, 2, 2, 6, 4, 6), q = g.attributes.position, n = g.attributes.normal, S = [w / 2, h / 2, d / 2];
      for (let i = 0; i < q.count; i++) {
        const c = [q.getX(i), q.getY(i), q.getZ(i)].map(a => Math.sign(a) * (1 - (1 - Math.abs(a)) ** 1.8)), k = c.reduce((a, b) => a + Math.abs(b) ** 6, 0) ** (-1 / 6);   // most of its corners where it is round
        q.setXYZ(i, ...c.map((a, j) => a * k * S[j])); v.set(...c.map((a, j) => Math.sign(a) * Math.abs(a * k) ** 5 / S[j])).normalize(); n.setXYZ(i, v.x, v.y, v.z);
      }
      return g;
    }
    const [FOOT, POST, BEAM, JOIST, DECK, STAIR, RAILS, KITCHEN, ROOF, LEDGER] = layers;
    solid(FOOT, 'concrete', new THREE.CylinderGeometry(.5, .5, GR + 2.3, 40), PX.map(x => [x, (GR - 2.3) / 2, BZ]));
    const bell = new THREE.CylinderGeometry(.5, .95, .7, 40), bu = bell.attributes.uv; for (let i = 0; i < bu.count; i++) bu.setY(i, bu.getY(i) * .26);   // the same grain as on the pier
    solid(FOOT, 'concrete', bell, PX.map(x => [x, -2.65, BZ]));
    for (const x of PX) {
      block(FOOT, 'steel', x - .24, x + .24, GR, PB, BZ - .24, BZ + .24);
      for (const s of [-1, 1]) block(FOOT, 'steel', x + s * .243 - .012, x + s * .243 + .012, GR, GR + .62, BZ - .16, BZ + .16);
    }
    PX.forEach((x, i) => {
      block(POST, 'lumber', x - P, x + P, PB, BB, BZ - P, BZ + P, [1, .93, 1.05][i], .02);
      for (const s of [-1, 1]) block(POST, 'steel', x - .2, x + .2, BB - .3, BB + .3, BZ + s * .243 - .012, BZ + s * .243 + .012);
    });
    for (const n of [-1, 0, 1]) for (const [x0, x1, t] of n ? [[-HX, PX[1] - .005, .96], [PX[1] + .005, HX, 1.1]] : [[-HX, HX, 1]]) block(BEAM, 'lumber', x0, x1, BB, JB, BZ + n * T2 - T2 / 2 + .003, BZ + n * T2 + T2 / 2 - .003, t, n ? 0 : .012);
    for (const s of [-1, 1]) block(BEAM, 'lumber', PX[1] - .015, PX[1] + .015, BB + .004, JB + .003, BZ + s * (B3 - .02), BZ + s * (B3 + .002), .03, 0);   // the joint itself, dark
    block(JOIST, 'lumber', -HX, HX, JB, JT, HZ - T2, HZ, 1.05);
    const JX = [-HX + T2 / 2]; for (let x = -HX + 16 * IN; x < HX - 1; x += 16 * IN) JX.push(x); JX.push(HX - T2 / 2);
    const all = [...JX, -HX + 6.6 * IN, HX - 6.6 * IN].sort((a, b) => a - b), filler = (x0, x1, z0, z1, t) => block(JOIST, 'lumber', x0, x1, JB, JT, z0, z1, t, 0);
    all.forEach((x, i) => {
      block(JOIST, 'lumber', x - T2 / 2, x + T2 / 2, JB, JT, T2, HZ - T2, .88 + rnd() * .24);
      if (i) {
        const a = all[i - 1] + T2 / 2, b = x - T2 / 2;
        const o = i % 2 ? T2 / 2 : -T2 / 2;          // staggered so each block can be end nailed
        filler(a, b, 6 + o - T2 / 2, 6 + o + T2 / 2, .9 + rnd() * .2);
        filler(a, b, BZ - T2 / 2, BZ + T2 / 2, .9 + rnd() * .2);
      }
    });
    block(LEDGER, 'lumber', -HX, HX, JB, JT, 0, T2, .92);
    for (const x of all.slice(1, -1)) {
      const a = x - T2 / 2 - .012, b = x + T2 / 2 + .012; block(LEDGER, 'steel', a - .1, b + .1, JB + .01, JB + .5, T2, T2 + .012, .9, 0);
      for (const c of [a, b]) block(LEDGER, 'steel', c - .008, c + .008, JB - .012, JB + .5, T2, T2 + .15, 1, 0); block(LEDGER, 'steel', a, b, JB - .02, JB - .004, T2, T2 + .15, 1.1, 0);
    }
    solid(LEDGER, 'steel', new THREE.CylinderGeometry(.05, .05, .04, 6).rotateX(Math.PI / 2), Array.from({ length: 20 }, (_, n) => {
      const x = -HX + .5 + n, near = all.find(q => Math.abs(q - x) < .24);   // never behind a hanger
      return [near === undefined ? x : near + (x < near ? -.26 : .26), n % 2 ? JT - 2 * IN : JB + 2 * IN, T2 + .02];
    }), .5, [[2, 1.4, .7]]);
    const SHEETS = [], sheetAt = (y, z, build) => { const n = LEDGER.bins.steel.pos.length / 3; build(); SHEETS.push([n, LEDGER.bins.steel.pos.length / 3, y, z]); };
    sheetAt(0, -OUT + .06, () => block(LEDGER, 'steel', -HX - 2 * IN, HX + 2 * IN, JB - 4 * IN, JT + 8 * IN, -.06, -.05, [.52, .56, .64], 0));
    sheetAt(.3, -.2, () => {
      block(LEDGER, 'steel', -HX, HX, JT, JT + 4 * IN, -.06, -.05, 1.7, 0); block(LEDGER, 'steel', -HX, HX, JT, JT + .01, -.06, T2 + .015, 1.9, 0); block(LEDGER, 'steel', -HX, HX, JT - .07, JT + .01, T2 + .012, T2 + .024, 1.7, 0);
      for (const s of [-1, 1]) block(LEDGER, 'steel', s * HX - .008, s * HX + .008, JT, JT + 1 * IN, -.05, T2 + .02, 1.7, 0);
    });
    for (const x of all) {
      const s = x > 0 ? -1 : 1, a = x + s * T2 / 2, f = BZ + B3, wing = [a, a + s * 1.7 * IN].sort((q, r) => q - r), leaf = [a, a + s * .014].sort((q, r) => q - r);
      block(BEAM, 'steel', ...wing, JB - 2.8 * IN, JB + .01, f, f + .014, 1.25, 0);
      block(BEAM, 'steel', ...leaf, JB - .01, JB + 3.2 * IN, f - 1.8 * IN, f + .014, 1.25, 0);
    }
    for (let z = EZ - W - GAP; z > .1; z -= W + GAP)
      block(DECK, 'board', -(EX - W - GAP), EX - W - GAP, JT, TOP, Math.max(.02, z - W - GAP / 2), z + GAP / 2, .8 + rnd() * .34, 0);   // butted: their gap is in the picture of the wood
    const mitred = (len, both) => {                  // long point on the outside (+z), cut back a board width inside
      const g = new THREE.BoxGeometry(len, BT, W), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getZ(i) < 0) {
        if (p.getX(i) > 0) p.setX(i, len / 2 - W); else if (both) p.setX(i, -len / 2 + W);
      }
      g.computeVertexNormals(); return g;
    };
    solid(DECK, 'border', mitred(EX * 2, true).translate(0, JT + BT / 2, EZ - W / 2), undefined, (x, y, z) => [x, (z - EZ) / W + .5 + (y - TOP)]);
    const side = EZ - .02;
    const right = mitred(side, false).rotateY(-Math.PI / 2).scale(-1, 1, 1), ix = right.index;
    for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); }   // mirrored, so turn the faces back out
    right.computeVertexNormals();
    solid(DECK, 'border', right.translate(EX - W / 2, JT + BT / 2, .02 + side / 2), undefined, (x, y, z) => [z, (x - EX) / W + .5 + (y - TOP)]);
    solid(DECK, 'border', mitred(side, false).rotateY(-Math.PI / 2).translate(-EX + W / 2, JT + BT / 2, .02 + side / 2), undefined, (x, y, z) => [z, (x + EX) / W - .5 + (y - TOP)]);
    block(DECK, 'border', -HX - FA, HX + FA, JB, JT, HZ, HZ + FA, 1.1);
    for (const s of [-1, 1]) block(DECK, 'border', Math.min(s * HX, s * (HX + FA)), Math.max(s * HX, s * (HX + FA)), JB, JT, 0, HZ, 1);
    const hyp = Math.hypot(RISE, RUN), drop = (11.25 * IN - RISE * RUN / hyp) * hyp / RUN;
    const sh = new THREE.Shape();                    // drawn in (z, y)
    const under = z => treadY(1) - BT - drop - (z - Z0) * RISE / RUN;
    sh.moveTo(Z0, under(Z0));
    sh.lineTo(Z0, treadY(1) - BT);
    for (let k = 1; k <= 9; k++) {
      sh.lineTo(Z0 + k * RUN, treadY(k) - BT);
      sh.lineTo(Z0 + k * RUN, k < 9 ? treadY(k + 1) - BT : PAD);
    }
    sh.lineTo(Z0 + (treadY(1) - BT - drop - PAD) * RUN / RISE, PAD);
    const sg = new THREE.ExtrudeGeometry(sh, { depth: T2, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(T2 / 2, 0, 0);
    solid(STAIR, 'lumber', sg, [-2, -1, 0, 1, 2].map(i => [SX + i * (SW - .12) / 2, 0, 0]), (x, y, z) => [((z - Z0) * RUN - y * RISE) / hyp, clamp(((z - Z0) * RISE + y * RUN) / hyp - 4.1, -.5, .5)]);
    block(STAIR, 'lumber', SX - SW + .05, SX + SW - .05, JB - .82, JB - .005, Z0 - T2 - .004, Z0 - .004, .95); // hanger board under the rim: the whole plumb cut of the stringers bears on it
    for (let k = 1; k <= 10; k++) {                  // risers, then two boards per tread
      const z = Z0 + (k - 1) * RUN, y0 = k === 10 ? PAD : treadY(k), y1 = treadY(k - 1) - BT;
      if (k > 1) block(STAIR, 'border', SX - SW + .03, SX + SW - .03, y0 + .004, y1, z, z + RT, 1.25);
      if (k === 10) break;
      const a = z + (k > 1 ? RT : 0), b = z + RUN + RT + NOSE, half = (b - a - GAP) / 2;
      block(STAIR, 'board', SX - SW, SX + SW, treadY(k) - BT, treadY(k), a + .004, a + half, .94 + rnd() * .2, .012);
      block(STAIR, 'border', SX - SW, SX + SW, treadY(k) - BT, treadY(k), b - half, b, 1.05, .014);
    }
    block(STAIR, 'edge', SX - 2.75, SX + 2.75, PAD - 4 * IN, PAD - .003, Z0 + 6.5, Z0 + 11.4);
    block(STAIR, 'concrete', SX - 2.75, SX + 2.75, PAD - .003, PAD, Z0 + 6.5, Z0 + 11.4, 1, 0);
    const caps = [];
    const rpost = (x, y0, y1, z, R = RAILS) => {
      block(R, 'black', x - RP, x + RP, y0, y1, z - RP, z + RP, 1.1, .015);
      block(R, 'black', x - RP - .05, x + RP + .05, y0, y0 + .035, z - RP - .05, z + RP + .05, 1.1);
      block(R, 'black', x - RP - .035, x + RP + .035, y1 + .07, y1 + .12, z - RP - .035, z + RP + .035, 1.5);
      caps.push([x, y1 + .035, z]);
    };
    const runOf = (a, b, down = 0, R = RAILS) => {   // rail and cables between two points on the walking surface
      const d = V().subVectors(b, a); d.normalize().multiplyScalar(RP);
      const p = a.clone().add(d), q = b.clone().sub(d);
      stick(R, 'black', V(p.x, p.y + 3 - .07 - down, p.z), V(q.x, q.y + 3 - .07 - down, q.z), .12, .22, 1.3, .015);
      for (let i = 1; i <= 10; i++) {                // each cable runs through all the posts of its side, from end to end
        const h = i * (2.86 - down) / 11;
        stick(R, 'cable', V(p.x, p.y + h, p.z), V(q.x, q.y + h, q.z), .02, .02, 1, 0);
      }
    };
    for (let i = 1; i < all.length; i++) {
      const a = all[i - 1] + T2 / 2, b = all[i] - T2 / 2;
      if (RAILX.concat(RE).some(x => x + RP > a && x - RP < b)) for (const n of [0, 1]) filler(a, b, HZ - T2 * (n + 2) + .002, HZ - T2 * (n + 1) - .002, 1.08 + n * .08);
      if (i === 1 || i === all.length - 1) for (const z of RAILZ.slice(0, 4)) filler(a, b, Math.max(z, .33) - .2, Math.max(z, .33) + .2, 1.1);
    }
    RAILX.forEach(x => rpost(x, TOP, RT0, RZ));
    for (const x of [-RE, RE]) RAILZ.forEach((z, i) => { if (i < 4 || x > 0) rpost(x, TOP, RT0, z); });
    runOf(V(-RE, TOP, RZ), V(SL, TOP, RZ)); runOf(V(-RE, TOP, .3), V(-RE, TOP, RZ)); runOf(V(RE, TOP, .3), V(RE, TOP, RZ));
    for (const x of [SL, RE]) {
      let end = null;
      for (const k of [3, 6, 9]) { const z = Z0 + (k - .42) * RUN; end = V(x, noseY(z), z); rpost(x, treadY(k), end.y + 2.85, z, low2); }
      runOf(V(x, noseY(RZ + RP) + RP * RISE / RUN, RZ), end, .16, low2);
    }
    {
      const r = .75 * IN, x = SL + .36, up = 35 * IN - r, y = z => noseY(z) + up, z1 = Z0 + 9 * RUN + RT + .07, face = SL + RP;
      pipe(low2, 'black', [V(face, y(NZ), RZ), V(x, y(NZ), RZ), V(x, y(NZ), NZ), V(x, y(z1), z1), V(SL, y(z1), z1), V(SL, y(z1), ZE + RP)], r, .15, 2.6);
      block(low2, 'black', face, face + .016, y(NZ) - .1, y(NZ) + .1, RZ - .1, RZ + .1, 1.4, 0); block(low2, 'black', SL - .1, SL + .1, y(z1) - .1, y(z1) + .1, ZE + RP, ZE + RP + .016, 1.4, 0);
      for (const k of [3, 6, 9]) {                   // on a bracket at every post
        const z = Z0 + (k - .42) * RUN, h = y(z);
        pipe(low2, 'black', [V(face, h - .2, z), V(x, h - .2, z), V(x, h - r * .6, z)], .026, .07, 1.4, 5); block(low2, 'black', face, face + .014, h - .29, h - .11, z - .06, z + .06, 1.4, 0);
      }
    }
    const kf = KZ[1] - .13, ky = TOP + .36, kt = KT - .17, SINK = [-2.62, -1.1, .98, 2.16];    // the front of the doors, their lower and upper edge
    const boxy = (look, x0, x1, y0, y1, z0, z1, tint, ease) => block(KITCHEN, look, x0, x1, y0, y1, z0, z1, tint, ease);
    const GL = HOOD[0] - .03, GR0 = HOOD[1] + .03, HM = (HOOD[0] + HOOD[1]) / 2;
    slab(KITCHEN, 'stone', [[KX[0], KZ[0]], [KX[1], KZ[0]], [KX[1], KZ[1]], [GR0, KZ[1]], [GR0, .62], [GL, .62], [GL, KZ[1]], [KX[0], KZ[1]]], [rect(...SINK)], KT - .14, KT, .014, 1);
    for (const x of [KX[0], KX[1] - .14]) boxy('stone', x, x + .14, TOP, KT - .142, ...KZ, .97, .012);
    boxy('black', KX[0] + .14, SINK[0] - .05, TOP + .33, KT - .145, KZ[0] + .05, kf - .07, .7, 0);
    boxy('black', SINK[0] - .05, KX[1] - .14, TOP + .33, KT - .75, KZ[0] + .05, kf - .07, .7, 0); boxy('black', SINK[0] - .05, KX[1] - .14, KT - .75, KT - .145, SINK[3] + .06, kf - .07, .7, 0);
    boxy('black', KX[0] + .14, KX[1] - .14, TOP, TOP + .33, KZ[0] + .05, kf - .32, .5, 0);
    boxy('slat', KX[0] + .15, KX[1] - .15, TOP + .2, KT - .16, KZ[0] + .02, KZ[0] + .06, .3, 0);
    basin(KITCHEN, 'inox', SINK[0] - .015, SINK[1] + .015, SINK[2] - .015, SINK[3] + .015, KT - .62, KT - .141, .55);
    const clad = (x0, x1, y0, y1) => solid(KITCHEN, 'slat', new THREE.BoxGeometry(x1 - x0, y1 - y0, .07).translate((x0 + x1) / 2, (y0 + y1) / 2, kf - .035), undefined, (x, y) => [x, ((y - ky) / .305 - .5) / .92], [.92 + rnd() * .16]);
    const front = (x0, x1, y0, y1, z = kf) => { boxy('inox', x0, x1, y0, y1, z - .07, z, .8, .012); sheet4(KITCHEN, 'inox', [[x0 + .012, y0 + .012, z + .002], [x1 - .012, y0 + .012, z + .002], [x1 - .012, y1 - .012, z + .002], [x0 + .012, y1 - .012, z + .002]], [0, 0, 1], 1, .2); };
    const pull = (look, x0, x1, y0, y1) => { boxy(look, x0, x1, y0, y1, kf + .07, kf + .115, look === 'black' ? 1.4 : 1, 0); for (const t of [.12, .88]) { const x = mix(x0, x1, t), y = mix(y0, y1, t); boxy(look, x - .02, x + .02, y - .02, y + .02, kf, kf + .08, 1, 0); } };
    const DR = [KX[0] + .17, HOOD[0] - .05], DO = [HOOD[1] + .05, HOOD[1] + 1.52], FR = [HOOD[1] + 1.55, KX[1] - .17];
    for (let n = 0; n < 3; n++) { const h = (kt - ky + .03) / 3, y = ky + n * h; clad(...DR, y, y + h - .03); pull('black', DR[0] + .4, DR[1] - .4, y + h - .2, y + h - .165); }
    clad(...DO, ky, kt); pull('black', DO[0] + .13, DO[0] + .165, ky + 1.15, kt - .22);
    front(...FR, ky + .2, kt); boxy('black', ...FR, ky, ky + .17, kf - .07, kf - .02, 1, 0); pull('inox', FR[0] + .14, FR[0] + .185, ky + .75, kt - .3);
    for (const [a, b, x] of [[HOOD[0], HM - .015, HM - .2], [HM + .015, HOOD[1], HM + .16]]) { front(a, b, ky, KT - .84); pull('inox', x, x + .04, ky + .45, KT - 1.12); }
    front(HOOD[0] - .02, HOOD[1] + .02, KT - .8, KT + .02, KZ[1] + .1); boxy('inox', HOOD[0] - .02, HOOD[1] + .02, KT - .8, KT + .02, kf - .07, KZ[1] + .04, .8, 0);
    boxy('inox', HOOD[0] - .02, HOOD[1] + .02, KT - .02, KT + .05, .62, KZ[1] + .1, 1, .01);
    const knob = new THREE.CylinderGeometry(.075, .085, .1, 14).rotateX(Math.PI / 2);
    solid(KITCHEN, 'black', knob, [0, 1, 2, 3].map(n => [mix(HOOD[0] + .45, HOOD[1] - .45, n / 3), KT - .4, KZ[1] + .15]), undefined, [1.5]);
    loft(KITCHEN, 'inox', [[.66, .05], [.67, .5], [.74, .7], [.9, .82], [1.15, .87], [1.45, .87], [1.75, .81], [2.02, .7], [2.24, .54], [2.4, .34], [2.48, .14], [2.49, .05]].map(([z, y]) => [z, KT + y]), HOOD[0] + .03, HOOD[1] - .03);
    solid(KITCHEN, 'inox', new THREE.CylinderGeometry(.042, .042, 2.2, 10).rotateZ(Math.PI / 2), [[HM, KT + .3, 2.62]]);
    for (const s of [-1, 1]) boxy('inox', HM + s * 1 - .03, HM + s * 1 + .03, KT + .26, KT + .34, 2.36, 2.62, .8, 0);
    solid(KITCHEN, 'inox', new THREE.CylinderGeometry(.13, .13, .03, 18).rotateX(Math.PI / 2 - .75), [[HM, KT + .59, 2.18]]); solid(KITCHEN, 'black', new THREE.CylinderGeometry(.1, .1, .05, 16).rotateX(Math.PI / 2 - .75), [[HM, KT + .59, 2.18]], undefined, [1.6]);
    const TAP = [[0, 0], [0, .95], [.08, 1.1], [.22, 1.17], [.38, 1.14], [.47, 1.02], [.5, .82]];   // a tall tap behind the sink
    TAP.forEach(([z, y], i) => { if (i) stick(KITCHEN, 'black', V(-1.86, KT + TAP[i - 1][1], .8 + TAP[i - 1][0]), V(-1.86, KT + y, .8 + z), .05, .05, 1.5, 0); });
    const CAST = [.2, .205, .215], TOPC = [.25, .255, .265];
    boxy('matte', FX - .92, FX + .92, TOP, FT - .25, FZ - 2.17, FZ + 2.17, CAST, .02);
    slab(KITCHEN, 'matte', rect(FX - 1, FX + 1, FZ - 2.25, FZ + 2.25), [rect(FX - .27, FX + .27, FZ - 1.6, FZ + 1.6)], FT - .24, FT, .018, TOPC);
    basin(KITCHEN, 'black', FX - .26, FX + .26, FZ - 1.59, FZ + 1.59, FT - .23, FT - .02, .6);
    for (let n = 0; n < 34; n++) {
      const g = new THREE.BoxGeometry(1, 1, 1), q = g.attributes.position, r = .05 + rnd() * .05, bump = CORNER.map(() => 1 + (rnd() - .5) * .8);
      for (let i = 0; i < q.count; i++) { const k = bump[(q.getX(i) > 0) + (q.getY(i) > 0) * 2 + (q.getZ(i) > 0) * 4] * r * 1.3; q.setXYZ(i, q.getX(i) * k, q.getY(i) * k, q.getZ(i) * k); }
      g.rotateY(rnd() * 6).rotateX(rnd() * .8); g.computeVertexNormals();
      solid(KITCHEN, 'matte', g, [[FX + (rnd() - .5) * .42, FT - .15 + rnd() * .04, FZ + (n / 33 - .5) * 3.0]], undefined, [[.1, .085, .08]]);
    }
    const seat0 = cushion(2.16, .5, 2.1), back0 = cushion(2.12, 1.4, .5).rotateX(-.24), CLOTH = [.66, .64, .59];
    for (const [x, z, a] of CHAIRS) placed(KITCHEN, x, TOP, z, a, () => {
      for (const s of [-1, 1]) {
        const c = s * 1.15, bar = (z0, z1, y0, y1) => boxy('black', c - .035, c + .035, y0, y1, z0, z1, 1.2, 0);
        bar(-1.18, 1.12, 0, .07); bar(-1.18, 1.12, 1.72, 1.78); bar(-1.18, -1.05, .07, 1.72); bar(.99, 1.12, .07, 1.72);
        boxy('slat', c - .12, c + .12, 1.78, 1.85, -1.24, 1.18, 1.05, .012);
      }
      boxy('black', -1.12, 1.12, .66, .74, -1.05, 1.02, 1, 0); boxy('black', -1.12, 1.12, .5, .66, .94, 1.02, 1.2, 0);
      stick(KITCHEN, 'black', V(-1.05, 1.45, -1.13), V(1.05, 1.45, -1.13), 1.3, .06, 1, 0);
      solid(KITCHEN, 'matte', seat0, [[0, .98, .02]], 0, [CLOTH]); solid(KITCHEN, 'matte', back0, [[0, 1.72, -.82]], 0, [CLOTH.map(c => c * 1.04)]);
    });
    for (const x of QX) for (const z of QZ) { block(ROOF, 'metal', x - Q, x + Q, TOP, RB, z - Q, z + Q, 1, .015); block(ROOF, 'metal', x - Q - .07, x + Q + .07, TOP, TOP + .06, z - Q - .07, z + Q + .07, 1.1, .01); }
    for (const z of [QZ[0] - Q, QZ[1] - Q]) block(ROOF, 'metal', QX[0] - Q, QX[1] + Q, RB, RB + RH, z, z + 2 * Q, 1.05, .02);
    for (const x of [QX[0] - Q, QX[1] - Q]) block(ROOF, 'metal', x, x + 2 * Q, RB, RB + RH, QZ[0] + Q, QZ[1] - Q, 1.05, .02);
    const blade = new THREE.Shape(); [[-.3, .012], [-.27, .042], [.27, .042], [.3, .012], [.3, -.03], [.27, -.03], [.2, -.012], [-.2, -.012], [-.27, -.03], [-.3, -.03]].forEach(([a, b], i) => blade[i ? 'lineTo' : 'moveTo'](a, b));
    const LV = 13, x0v = QX[0] + Q, dv = (QX[1] - QX[0] - 2 * Q) / LV, lv = QZ[1] - QZ[0] - 2 * Q - .02;   // they run away from the house, so their light crosses the boards
    const glow = { value: 1 };                       // how much of the light in the beam lies on the underside of the blades
    ROOF.mats.louver = new THREE.MeshStandardMaterial({ ...looks.metal, color: 0x67707b });
    ROOF.mats.louver.onBeforeCompile = sh => {
      shaded(ROOF)(sh); sh.uniforms.glow = glow;
      sh.vertexShader = 'varying float vGlow;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvGlow = max(0., -(mat3(instanceMatrix) * normal).y) * (.07 + .93 * pow(smoothstep(.1, 1., abs(position.z - ${mix(QZ[0], QZ[1], .5).toFixed(3)}) / ${(lv / 2).toFixed(3)}), 2.));`);
      sh.fragmentShader = 'uniform float glow;\nvarying float vGlow;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vec3(1.25, .56, .2) * vGlow * glow;');
    };
    const louvers = new THREE.InstancedMesh(new THREE.ExtrudeGeometry(blade, { depth: lv, steps: 8, bevelEnabled: false }).translate(0, 0, QZ[0] + Q + .01), ROOF.mats.louver, LV);
    louvers.castShadow = louvers.receiveShadow = true; ROOF.g.add(louvers); ROOF.solids.push(louvers);
    let turnedTo = null;
    const turnLouvers = a => {
      if (a === turnedTo) return; turnedTo = a;
      for (let n = 0; n < LV; n++) louvers.setMatrixAt(n, m.makeRotationZ(a).setPosition(x0v + (n + .5) * dv, RB + .42, 0)); louvers.instanceMatrix.needsUpdate = true;
      renderer.info.render.frame++;                  // three sends the places of an instanced mesh once per picture, and the shadow of the last picture has used up this one: without it they come one picture late
    };
    const bulbs = [];                                // {x, y, z, s: its size, i: its piece, step, cap}
    for (let k = 10; k >= 1; k--) {
      const y = treadY(k - 1) - BT - .045, z = Z0 + (k - 1) * RUN + (k > 1 ? RT : 0) + .012;
      bulbs.push({ x: SX, y, z, s: [3.3, .05, .02], i: 5, step: true, k });
    }
    caps.slice().sort((a, b) => b[2] - a[2]).forEach(c => bulbs.push({ x: c[0], y: c[1], z: c[2], s: [.235, .07, .235], i: 6, low: c[2] > HZ + .2, cap: true }));
    const strips = [[KX[0] + .16, HOOD[0] - .06], [HOOD[1] + .06, KX[1] - .16]];
    for (const [a, b] of strips) bulbs.push({ x: (a + b) / 2, y: KT - .155, z: kf + .05, s: [b - a, .028, .04], i: 7 });
    for (const x of [QX[0] + Q + .03, QX[1] - Q - .03]) bulbs.push({ x, y: RB + .08, z: (QZ[0] + QZ[1]) / 2, s: [.05, .05, 10], i: 8 });
    bulbs.push({ x: (QX[0] + QX[1]) / 2, y: RB + .08, z: QZ[0] + Q + .03, s: [8, .05, .05], i: 8 });
    const unit = new THREE.BoxGeometry(1, 1, 1);
    const fixtures = new THREE.InstancedMesh(unit, new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true }), bulbs.length);
    const lamp0 = bulbs.map(b => new THREE.Matrix4().makeScale(...b.s).setPosition(b.x, b.y, b.z));
    const halos = bulbs.filter(b => b.cap);
    const hg = new THREE.BufferGeometry();
    hg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(halos.length * 3), 3));
    hg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(halos.length * 3), 3));
    const halo = new THREE.Points(hg, new THREE.PointsMaterial({ map: glowTex, size: 1.9, vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }));
    const barTex = tex(256, 64, (g, w, h) => {
      const im = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const u = Math.min(x + .5, w - x - .5) / w, t = (y + .5) / h, end = smooth(0, .2, u), f = (1 - t) ** 1.5 * (1 - smooth(.8, 1, t) * .6);
        im.data.set([255, 255, 255, 255 * end * f], (y * w + x) * 4);
      }
      g.putImageData(im, 0, 0);
    });
    barTex.generateMipmaps = false; barTex.minFilter = THREE.LinearFilter;
    const washes = [], flat0 = (x, y, z, w, d) => new THREE.Matrix4().makeRotationX(-Math.PI / 2).multiply(new THREE.Matrix4().makeScale(w, d, 1)).setPosition(x, y, z), upright = (x, y, z, w, h) => new THREE.Matrix4().makeScale(w, h, 1).setPosition(x, y, z);   // [matrix, its piece, strength, only while all is together]
    for (let k = 1; k <= 10; k++) {
      const face = Z0 + (k - 1) * RUN + (k > 1 ? RT : 0), y1 = treadY(k - 1) - BT, y0 = k === 10 ? PAD : treadY(k), wide = 2 * SW - .1, deep = k === 10 ? 1.9 : RUN + NOSE - .01;
      washes.push([upright(SX, (y0 + y1) / 2, face + .006, wide, y1 - y0 - .01), 5, .62, k === 1], [flat0(SX, y0 + .008, face + deep / 2, wide, deep), 5, k === 10 ? .5 : .62]);
    }
    [[...strips[0], .5], [strips[1][0], FR[0] - .02, .5], [FR[0], strips[1][1], .2]].forEach(([a, b, k]) => washes.push([upright((a + b) / 2, (ky + kt) / 2, kf + .008, b - a + .25, kt - ky), 7, k]));
    washes.push([flat0((KX[0] + KX[1]) / 2, TOP + .012, KZ[1] + .8, KX[1] - KX[0] + .6, 2.4), 7, .3, true]);
    const add = (geo, map, n) => { const o = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }), n); o.frustumCulled = false; scene.add(o); return o; };
    const wash = add(new THREE.PlaneGeometry(1, 1), barTex, washes.length);
    const ember = new THREE.Color(0xffb877), blaze = new THREE.Color(0xff8436), lying = (x, y, z, w, d) => new THREE.Matrix4().makeScale(w, 1, d).setPosition(x, y, z);
    const pools = halos.filter(b => !b.low).map(b => [lying(b.x, TOP + .014, b.z, 3.6, 3.6), 4, .42, true, ember]);
    pools.push([lying((DX[0] + DX[1]) / 2, TOP + .016, 2.2, 11, 7), 4, .3, true, ember], [lying(FX, TOP + .018, FZ, 9, 11), 4, .5, true, blaze], [lying(FX, FT - .05, FZ, 1.1, 4.4), 7, 1, false, blaze], [lying(FX, FT + .45, FZ, 4.6, 4.6), 7, .4, false, blaze]);
    const pool = add(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), glowTex, pools.length);
    const time = { value: 4 }, heat = { value: 1 }, FN = 9;
    const fireTex = paint(64, 64, y => x => { const k = 255 * clamp((noise(x / 8, y / 8, 8, 8) * .66 + noise(x / 4, y / 4, 16, 16) * .34 - .5) * 1.5 + .5); return [k, k, k]; }); fireTex.colorSpace = '';
    const fireMat = new THREE.MeshBasicMaterial({ map: fireTex, premultipliedAlpha: true, transparent: true, depthWrite: false, toneMapped: false });   // half light, half cover: light alone turns grey on the blue of the night
    fireMat.onBeforeCompile = sh => {
      sh.uniforms.time = time; sh.uniforms.heat = heat;
      sh.fragmentShader = 'uniform float time;\nuniform float heat;\n' + sh.fragmentShader.replace('#include <color_fragment>', '').replace('#include <map_fragment>', `
        vec2 q = vMapUv; float ph = vColor.r * 7.;
        float a = texture2D(map, vec2(q.x * .22 + ph, q.y * .3 - time * .5)).r, b = texture2D(map, vec2(q.x * .55 - ph, q.y * .62 - time * .95)).r, c = texture2D(map, vec2(ph, time * .22)).r;
        float y = q.y / (vColor.g * (.62 + .6 * c)), x = (q.x - .5) * 2. + ((a - .5) * 1.5 + (b - .5) * .7) * q.y;
        float d = 1. - abs(x) / (.56 * max(.2, 1. - .4 * y)) - pow(y, 1.3) * (.8 + b);
        float k = smoothstep(0., .32, d) * smoothstep(0., .1, q.y) * smoothstep(1., .8, q.y) * (1. - .55 * smoothstep(.45, 1.15, y)) * heat;
        vec3 fire = mix(vec3(1., .19, .02), vec3(1., .39, .05), smoothstep(0., .3, d)); fire = mix(fire, vec3(1., .7, .3), smoothstep(.3, .95, d) * (1. - .55 * smoothstep(.1, .9, y)));
        diffuseColor = vec4(fire * k * .76, k * .72);`).replace('#include <premultiplied_alpha_fragment>', '');
    };
    const flame = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), fireMat, FN), tongues = [];
    for (let n = 0; n < FN; n++) { const mid = 1 - Math.abs(n / (FN - 1) - .5) * 2; tongues.push({ x: FX + (n % 2 ? .06 : -.06), z: FZ + (n / (FN - 1) - .5) * 2.7, w: 1.35 + rnd() * .35, h: 2.2 }); flame.setColorAt(n, new THREE.Color(n * .137 + rnd() * .05, .55 + .3 * mid + rnd() * .15, 0)); }
    flame.frustumCulled = false; KITCHEN.g.add(flame);
    for (const o of [fixtures, halo]) { o.frustumCulled = false; scene.add(o); }
    await pause();
    for (const L of pieces) {
      for (const look in L.bins) {
        const B = L.bins[look], g = new THREE.BufferGeometry();
        for (const [n, a, s] of [['position', B.pos, 3], ['normal', B.nor, 3], ['uv', B.uv, 2], ['color', B.col, 3]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
        if (B.off) g.setAttribute('off', new THREE.Float32BufferAttribute(B.off, 3));
        g.setIndex(B.idx);
        const mesh = new THREE.Mesh(g, matOf(L, look));
        mesh.castShadow = look !== 'cable'; mesh.receiveShadow = L !== FOOT;   // the piers are underground: no shadow from the stair on them
        if (look === 'cable') { mesh.material.transparent = true; mesh.renderOrder = -.5; }   // after the wall and the ground, before the lights
        L.solids.push(mesh); L.g.add(mesh);
      }
      if (L.trim.length) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(L.trim, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(L.shine, 3));
        L.lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xc4d8f2, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false }));
        L.g.add(L.lines);
      }
      L.bins = L.trim = L.shine = null;
    }
    const metal = LEDGER.solids.find(o => o.material === LEDGER.mats.steel).geometry.attributes.position, atHome = metal.array.slice(); let sheetsOut = 0;
    for (const L of layers) for (const k in L.mats) { const q = L.mats[k]; q.userData.base = q.color.clone(); q.polygonOffset = L === RAILS; q.polygonOffsetFactor = q.polygonOffsetUnits = 1; }
    for (const o of [FOOT.mats.concrete, STAIR.mats.concrete, STAIR.mats.edge]) o.clippingPlanes = [soil];
    const wf = small() ? 32 : 64;
    const wallTex = tex(40 * wf, 20 * wf, (g, w, h) => {   // 40 x 20 feet
      const f = wf, u = f / 64, X = x => (x + 20) * f, Y = y => h - y * f;
      g.fillStyle = '#1b2736'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += f * .58) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, y, w, 4 * u); g.fillStyle = 'rgba(170,200,235,.06)'; g.fillRect(0, y + 4 * u, w, 4 * u); }
      const s0 = X(-9.9), s1 = X(DX[0]), top0 = Y(RB + RH - .1), foot = Y(TOP);
      g.fillStyle = '#070b14'; g.fillRect(s0 - 5 * u, top0, s1 - s0 + 10 * u, foot - top0);
      for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { const a = (s1 - s0) / 3.2, x = s0 + (c - (r % 2) / 2) * a, y = foot - (r + 1) * 1.67 * f, k = 38 + rnd() * 9; g.fillStyle = `rgb(${k + 6},${k + 4},${k + 4})`; g.fillRect(Math.max(s0, x + 2 * u), y + 2 * u, Math.min(s1, x + a - 2 * u) - Math.max(s0, x + 2 * u), 1.67 * f - 4 * u); }
      const warmth = g.createRadialGradient(X(-4.5), Y(13.2), 0, X(-4.5), Y(13.2), 7.4 * f); warmth.addColorStop(0, 'rgba(255,190,125,.6)'); warmth.addColorStop(.5, 'rgba(255,180,115,.3)'); warmth.addColorStop(1, 'rgba(255,170,100,0)');
      g.fillStyle = warmth; g.fillRect(s0, top0, s1 - s0, foot - top0);
      const y1 = Y(TOP), y0 = Y(TOP + 7.2), x0 = X(DX[0]), dw = (DX[1] - DX[0]) * f;
      g.fillStyle = '#070b14'; g.fillRect(x0 - 13 * u, y0 - 13 * u, dw + 26 * u, y1 - y0 + 13 * u);
      const lg = g.createLinearGradient(0, y0, 0, y1); lg.addColorStop(0, '#ffcf98'); lg.addColorStop(.5, '#d18a4a'); lg.addColorStop(1, '#6d4120');
      g.fillStyle = lg; g.fillRect(x0, y0, dw, y1 - y0);
      g.save(); g.beginPath(); g.rect(x0, y0, dw, y1 - y0); g.clip();   // a plain room behind the glass
      const poly = (c, ...q) => { g.fillStyle = c; g.beginPath(); q.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x0 + x * dw, y0 + y * (y1 - y0))); g.fill(); };
      poly('#d99a5c', [.2, .17], [.8, .17], [.8, .72], [.2, .72]);
      poly('#f3c288', [0, 0], [1, 0], [.8, .17], [.2, .17]);
      poly('#b87a43', [0, 0], [.2, .17], [.2, .72], [0, 1]);
      poly('#c08048', [1, 0], [.8, .17], [.8, .72], [1, 1]);
      poly('#6e4326', [0, 1], [.2, .72], [.8, .72], [1, 1]);
      poly('#4a2c19', [.26, .66], [.74, .66], [.76, .7], [.24, .7]);
      poly('#5d391f', [.27, .7], [.73, .7], [.73, .9], [.27, .9]);
      for (const x of [.36, .5, .64]) {
        const cx = x0 + x * dw, cy = y0 + .4 * (y1 - y0);
        g.fillStyle = '#4a2c19'; g.fillRect(cx - 1.5 * u, y0 + f * .5, 3 * u, cy - y0 - f * .5);
        const b = g.createRadialGradient(cx, cy, 0, cx, cy, f * 1.5); b.addColorStop(0, 'rgba(255,238,200,1)'); b.addColorStop(.13, 'rgba(255,232,188,1)'); b.addColorStop(.17, 'rgba(255,220,165,.45)'); b.addColorStop(1, 'rgba(255,230,190,0)');
        g.fillStyle = b; g.fillRect(cx - f * 1.5, cy - f * 1.5, f * 3, f * 3);
      }
      const dim = g.createLinearGradient(0, y0, 0, y1); dim.addColorStop(0, 'rgba(60,25,5,.05)'); dim.addColorStop(1, 'rgba(40,16,4,.5)');
      g.fillStyle = dim; g.fillRect(x0, y0, dw, y1 - y0); g.restore();
      g.fillStyle = '#070b14'; for (const k of [1, 2]) g.fillRect(x0 + dw * k / 3 - 7 * u, y0, 14 * u, y1 - y0);
      g.globalCompositeOperation = 'destination-in';  // let the wall fall off into the dark
      const fade = g.createLinearGradient(0, 0, w, 0); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(.24, '#000'); fade.addColorStop(.76, '#000'); fade.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = fade; g.fillRect(0, 0, w, h);
      const up = g.createLinearGradient(0, 0, 0, h); up.addColorStop(0, 'rgba(0,0,0,0)'); up.addColorStop(.32, '#000'); up.addColorStop(1, '#000');
      g.fillStyle = up; g.fillRect(0, 0, w, h);
    });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 20).translate(0, 10, -.03), new THREE.MeshBasicMaterial({ map: wallTex, transparent: true, toneMapped: false }));
    wall.renderOrder = -.9; scene.add(wall);
    const groundTex = tex(256, 256, (g, w) => {
      const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      r.addColorStop(0, '#fff'); r.addColorStop(.45, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, w, w);
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2).translate(1, 0, 15),
      new THREE.MeshStandardMaterial({ color: 0x2b323a, roughness: 1, map: groundTex, transparent: true, depthWrite: false }));
    ground.receiveShadow = true; ground.renderOrder = -1;
    scene.add(ground);
    const ringGeo = new THREE.LatheGeometry([[.48, .13], [.6, .15], [.78, .11], [.96, .05], [1.1, -.04], [.98, -.16], [.78, -.32], [.49, -.45]].map(([x, y]) => new THREE.Vector2(x, y)), 40), rows = 8, rp = ringGeo.attributes.position;
    for (let i = 0; i < rp.count; i++) {
      const c = Math.floor(i / rows) % 40, n = Math.sin(c * 2.4 + i % rows) * .5 + Math.sin(c * 5.1 + (i % rows) * 2) * .5, k = i % rows && i % rows < 7 ? 1 + n * .06 : 1;   // same bump on the seam
      rp.setXYZ(i, rp.getX(i) * k, rp.getY(i) + (i % rows && i % rows < 4 ? n * .025 : i % rows > 4 ? n * .06 : 0), rp.getZ(i) * k);
    }
    ringGeo.computeVertexNormals();
    const dug = new THREE.InstancedMesh(ringGeo, new THREE.MeshStandardMaterial({ color: 0x5a4d42, roughness: 1, flatShading: true, side: THREE.DoubleSide, transparent: true, clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)] }), 3);
    const shade = new THREE.InstancedMesh(new THREE.PlaneGeometry(5, 5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: groundTex, color: 0x04070b, transparent: true, opacity: .6, depthWrite: false }), 3 + 6 + CHAIRS.length);
    PX.forEach((x, i) => { dug.setMatrixAt(i, m.makeTranslation(x, 0, BZ)); shade.setMatrixAt(i, m.makeTranslation(x, .01, BZ)); });
    [[(KX[0] + KX[1]) / 2, KZ[1] - .4, 12, 3.4], [FX, FZ, 3.6, 7.2], ...QX.flatMap(x => QZ.map(z => [x, z, 1.5, 1.5])), ...CHAIRS.map(([x, z]) => [x, z, 4.2, 4.2])].forEach(([x, z, w, d], i) => shade.setMatrixAt(i + 3, m.makeScale(w / 5, 1, d / 5).setPosition(x, TOP + .008, z)));   // and soft dark under all that stands on the boards
    dug.receiveShadow = true; dug.frustumCulled = shade.frustumCulled = false;
    dug.renderOrder = shade.renderOrder = -.8; scene.add(dug, shade);
    const hazeTex = tex(128, 128, (g, w) => {
      const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      for (let n = 0; n <= 10; n++) { const k = Math.round((Math.cos(n / 10 * Math.PI) * .5 + .5) * 255); r.addColorStop(n / 10, `rgb(${k},${k},${k})`); }
      g.fillStyle = r; g.fillRect(0, 0, w, w);
    });
    const haze = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: hazeTex, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false, dithering: true }));
    haze.renderOrder = -2; haze.frustumCulled = false; scene.add(haze);
    const hemi = new THREE.HemisphereLight(0x9dbbe6, 0x141a22, 1); scene.add(hemi);
    const key = new THREE.DirectionalLight(0xdfeaff, 1); key.castShadow = true;
    key.shadow.bias = -.0006; key.shadow.normalBias = .03;
    Object.assign(key.shadow.camera, { left: -19, right: 19, top: 22, bottom: -18, near: 1, far: 120 });
    scene.add(key, key.target);
    const fill = new THREE.DirectionalLight(0xfff3e4, 0); scene.add(fill, fill.target);   // apart: comes with the camera from the other side, so no face goes black
    const rim = new THREE.DirectionalLight(0x8fb4ea, 1); rim.position.set(-16, 12, -14); scene.add(rim);
    const warm = 0xffa860;
    const lamps = [[[SX, 5.6, HZ + 9], 1.15, 5], [[(QX[0] + QX[1]) / 2, RB - .3, 5.6], .8, 7], [[FX, FT + 2, FZ], .75, 7], [[(DX[0] + DX[1]) / 2, 10, 1.6], 1.2, 6]].map(([at, k, i]) => {
      const l = new THREE.PointLight(warm, 1, 17, 1.6); scene.add(l); return { l, at, k, i };
    });
    const LUX = { hemi: [.8, 1.05], key: [1.05, 3.3], rim: [.9, 1.9], fill: [0, .55], lamp: [46, 46], dim: .45, haze: .62, trim: .95, cable: 1.5, halo: [8, 13] };
    const lagOf = i => i === 9 ? .2 : (8 - i) / 8 * .32, going = (i, up) => smooth(lagOf(i), lagOf(i) + .68, up);   // the roof goes first, the frame follows
    const moon = new THREE.Color(0xbcd2f5), clear = new THREE.Color(0xfff0dd), c3 = new THREE.Color(), hot = new THREE.Color(1, .93, .8);
    const SHUT = .2, OPEN = -.9;                     // how far the louvers are turned
    const st = { up: 0, from: 0, t: 1, az: 0, azTo: 0, el: 0, elTo: 0, e: KEY.map(() => 1), hint: 0, k: 0, x: 0, y: 0, dk: 0, dx: 0, dy: 0 };   // e: 1 = full light, 0 = stepped back
    let shadowKey = '', rest = null;                 // rest: the plan for a deck that was turned and let go
    const turned = () => Math.abs(Math.atan2(Math.sin(st.az), Math.cos(st.az)));   // how far from the first view, all the way round is home again
    const eyeNow = (up, az = st.az, el = st.el) => {
      const a = VIEW[kind].shut, b = VIEW[kind].apart, t = smooth(0, 1, up);
      return eye(mix(a.az, b.az, t) + az, mix(a.el, b.el, t) + el, mix(a.D, b.D, t), a.c.map((n, i) => mix(n, b.c[i], t)));
    };
    const shutNow = () => st.az || st.el ? fit(edges(outlines(eyeNow(0), 0)), shutBox, shut0.k) : shut0;
    function goal() {                                // how big the picture is and where it stands
      const up = st.up; let b = null;
      if (!up) return shutNow();
      if (plan) {
        if (rest) b = rest;
        else if (!st.az && !st.el) b = plan;
        else {                                       // while it turns, the whole deck stays in its room
          const list = outlines(eyeNow(1), 1), q = fit(edges(list), opts.room, plan.k), t = 1 - smooth(0, .5, turned());
          const h = fit(edges(outlines(view0(1), 1)), opts.room, plan.k); b = { k: q.k, x: q.x + (plan.x - h.x) * t, y: q.y + (plan.y - h.y) * t };
        }
      } else b = fit(edges(outlines(eyeNow(1), 1)), opts ? opts.room : shutBox);
      if (up === 1) return b;
      const t = smooth(0, 1, up), f = opts ? opts.room : shutBox, air = 28 * (1 - smooth(0, .35, up)), box = shutBox.map((n, i) => mix(n, f[i], t) + (i < 2 ? -air : air));   // air: the footings come into the picture without a jolt
      const e = edges(outlines(eyeNow(up), up, (i, rail) => going(rail ? 5 : i, up))), q = fit(e, box);
      const go = (a, b, t) => ({ k: Math.min(q.k, a.k * (b.k / a.k) ** t), x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) }), r = go(go(shutNow(), q, smooth(0, .3, up)), b, smooth(.5, 1, up));
      r.x = clamp(r.x, box[0] - e[0] * r.k, box[2] - e[2] * r.k); r.y = clamp(r.y, box[1] - e[1] * r.k, box[3] - e[3] * r.k);
      return r;
    }
    function pose() {
      const { up } = st, e = eyeNow(up), g = goal();
      st.k = g.k * Math.exp(st.dk); st.x = g.x + st.dx; st.y = g.y + st.dy;
      pieces.forEach(L => L.g.position.set(...gone(L.i, L.low, going(L.low ? 5 : L.i, up))));
      camera.position.set(e.c[0] + e.f[0] * e.D, e.c[1] + e.f[1] * e.D, e.c[2] + e.f[2] * e.D);
      camera.lookAt(...e.c);
      camera.fov = Math.atan(H_ / 2 / st.k) * 360 / Math.PI; camera.aspect = W_ / H_;
      camera.setViewOffset(W_, H_, W_ / 2 - st.x, H_ / 2 - st.y, W_, H_);
      camera.updateMatrixWorld(); scene.updateMatrixWorld();
      return e;
    }
    function draw() {
      const { up, e } = st, night = 1 - up, q = pose(), lx = n => mix(LUX[n][0], LUX[n][1], up);
      grow.value = Math.max(0, .58 * q.D / st.k / renderer.getPixelRatio() - .01); face.value.set(q.f[0], q.f[1] + .7, q.f[2]).normalize();
      pieces.forEach(L => {
        const on = mix(1, mix(LUX.dim, 1, e[L.i]), up);
        if (!L.low) for (const n in L.mats) { const mt = L.mats[n]; mt.color.copy(mt.userData.base).multiplyScalar(on); }
        for (const s of L.solids) if (s.isMesh && s.visible) s.castShadow = s.material !== RAILS.mats.cable && (L.i !== 6 && L.i !== 8 || up < .3);
        if (L.lines) L.lines.material.opacity = (L.i === 8 ? mix(.5, 1, up) : up) * LUX.trim * on;
      });
      const wire = RAILS.mats.cable, half = .01 + grow.value;
      wire.color.multiplyScalar(mix(.01 / half, 1, .3) * mix(1, LUX.cable, up)); wire.opacity = Math.min(1, .22 * .24 / (2 * half));
      soil.constant = up * 40; BEAM.shade.value = POST.shade.value = LEDGER.shade.value = 1 - smooth(.1, .8, up); DECK.shade.value = 1 - smooth(.04, .28, up); KITCHEN.shade.value = 1 - smooth(.04, .28, up) * (1 - smooth(.32, .7, up));
      turnLouvers(mix(SHUT, OPEN, smooth(.3, 1, up)));
      const g9 = going(9, up); if (g9 !== sheetsOut) { sheetsOut = g9; for (const [a, b, y, z] of SHEETS) for (let i = a; i < b; i++) metal.setXYZ(i, atHome[i * 3], atHome[i * 3 + 1] + y * g9, atHome[i * 3 + 2] + z * g9); metal.needsUpdate = true; }
      const lit = i => mix(1, mix(.5, 1, e[i]), up), off = KEY.map((_, i) => gone(i, false, going(i, up))), low5 = gone(6, true, going(5, up)), go = (a, d) => { m.copy(a); m.elements[12] += d[0]; m.elements[13] += d[1]; m.elements[14] += d[2]; return m; };
      const hc = hg.attributes.color, hp = hg.attributes.position; let h = 0;
      bulbs.forEach((b, i) => {
        const d = b.low ? low5 : off[b.i], k = b.low ? Math.max(lit(5), lit(6)) : lit(b.i); go(lamp0[i], d);
        if (b.k === 1) m.elements[0] *= 1 - smooth(0, .25, up);   // the bar of the first riser has no riser of its own once the deck is apart
        fixtures.setMatrixAt(i, m); fixtures.setColorAt(i, c3.copy(ember).lerp(hot, .45).multiplyScalar(1.28 * k));
        if (!b.cap) return;
        hp.setXYZ(h, b.x + d[0], b.y + d[1], b.z + d[2]); c3.copy(ember).multiplyScalar(mix(.8, 1, up) * k); hc.setXYZ(h++, c3.r, c3.g, c3.b);
      });
      fixtures.instanceMatrix.needsUpdate = fixtures.instanceColor.needsUpdate = hc.needsUpdate = hp.needsUpdate = true;
      halo.material.size = lx('halo') * st.k * 2 / H_ / 4.4;
      washes.forEach(([a, i, k, once], n) => { wash.setMatrixAt(n, go(a, off[i])); wash.setColorAt(n, c3.copy(ember).multiplyScalar(k * (once ? night : lit(i)))); });
      pools.forEach(([a, i, k, once, hue], n) => { go(a, off[i]); if (n === pools.length - 1) m.makeBasis(v.set(...q.r), v2.set(...q.f), v3.set(...q.u)).scale(v.set(4.6, 1, 4.6)).setPosition(FX + off[7][0], FT + .5 + off[7][1], FZ + off[7][2]); pool.setMatrixAt(n, m); pool.setColorAt(n, c3.copy(hue).multiplyScalar(k * (once ? night ** 4 : lit(i)))); });
      wash.instanceMatrix.needsUpdate = wash.instanceColor.needsUpdate = pool.instanceMatrix.needsUpdate = pool.instanceColor.needsUpdate = true;
      const face0 = Math.atan2(q.f[0], q.f[2]); tongues.forEach((t, n) => flame.setMatrixAt(n, m.makeRotationY(face0).scale(v.set(t.w, t.h, 1)).setPosition(t.x, FT - .1, t.z))); flame.instanceMatrix.needsUpdate = true; heat.value = lit(7);
      lamps.forEach(({ l, at, k, i }) => { const d = off[i]; l.position.set(at[0] + d[0], at[1] + d[1], at[2] + d[2]); l.intensity = lx('lamp') * k * lit(i); });
      wall.material.opacity = night ** 4; wall.visible = night > .02;
      ground.material.opacity = night ** 3; ground.visible = night > .02;
      dug.visible = shade.visible = night > .02; dug.material.opacity = night ** 3; shade.material.opacity = .6 * night ** 3;
      haze.visible = up > .01; haze.material.color.setHex(0x15263b).multiplyScalar(LUX.haze * up);
      haze.position.set(q.c[0] - q.f[0] * 30, q.c[1] + 4 - q.f[1] * 30, q.c[2] - q.f[2] * 30); haze.quaternion.copy(camera.quaternion); haze.scale.set(64, 52, 1);
      hemi.intensity = lx('hemi'); hemi.color.setHex(0x9dbbe6).lerp(c3.setHex(0xc4cede), up); hemi.groundColor.setHex(0x141a22).lerp(c3.setHex(0x243044), up);
      key.shadow.intensity = mix(1, .78, up); key.intensity = lx('key'); key.color.copy(moon).lerp(clear, up * .7);
      rim.intensity = lx('rim'); fill.intensity = lx('fill');
      key.target.position.set(0, mix(4, 7, up), 9);
      const a0 = Math.atan2(q.f[0], q.f[2]), la = mix(.72, a0 - .7, up);
      key.position.copy(key.target.position).add(v.set(Math.sin(la) * 22, mix(31, 24, up), Math.cos(la) * 22));
      const lf = a0 + .9; fill.target.position.copy(key.target.position); fill.position.copy(key.target.position).add(v.set(Math.sin(lf) * 22, 9, Math.cos(lf) * 22));
      const lr = mix(-2.29, a0 - 2.5, up); rim.position.set(Math.sin(lr) * 21, mix(12, 5, up), Math.cos(lr) * 21);
      const sk = up.toFixed(2) + (up > 0 ? la.toFixed(2) : '');
      if (sk !== shadowKey) { shadowKey = sk; renderer.shadowMap.needsUpdate = true; }
      renderer.setScissorTest(false); renderer.render(scene, camera);
    }
    const burner = [-1, 1].flatMap(x => [-.15, 2.05].flatMap(y => [-1.9, 1.9].map(z => [x, y, z])));
    function drawFlame() {
      const r = [1e9, 1e9, -1e9, -1e9]; for (const [x, y, z] of burner) { v.set(FX + x, FT + y, FZ + z).add(KITCHEN.g.position).project(camera); const a = (v.x + 1) / 2 * W_, b = (v.y + 1) / 2 * H_; r[0] = Math.min(r[0], a); r[1] = Math.min(r[1], b); r[2] = Math.max(r[2], a); r[3] = Math.max(r[3], b); }
      const x = Math.floor(clamp(r[0], 0, W_)), y = Math.floor(clamp(r[1], 0, H_)), w = Math.ceil(clamp(r[2], 0, W_)) - x, h = Math.ceil(clamp(r[3], 0, H_)) - y; if (w < 1 || h < 1) return;
      renderer.setScissor(x, y, w, h); renderer.setScissorTest(true); renderer.render(scene, camera); renderer.setScissorTest(false);
    }
    const sheet = (L, pts) => {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const s = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); s.visible = false; s.userData.air = true; L.g.add(s); L.solids.push(s);
    };
    for (const [i, pts, rail] of BODY) if (i === 6) sheet(rail ? low2 : RAILS, pts);
    const solids = pieces.flatMap(L => L.solids.map(s => (s.userData.i = L.i, s)));
    let hinted = 0, lag = 0, sized = false, seen = false, frame = 0, before = 0, held = null, dirty = true, built = false, lost = false, slow = 0, count = 0, spent = 0, fire = 0, fed = 0, beat = 0, late = 0;
    const MS = 1050, wake = () => { if (built && seen && !frame && !lost) { before = 0; frame = requestAnimationFrame(tick); } };
    const ratio = moving => { const r = Math.min(devicePixelRatio || 1, 3, Math.sqrt(4.4e6 / (W_ * H_))); return moving ? Math.min(r, 2) * [1, .7, .5][slow] : r; };
    const grain = moving => { const r = ratio(moving); if (Math.abs(renderer.getPixelRatio() - r) > .01) { renderer.setPixelRatio(r); renderer.setSize(W_, H_, false); return true; } };
    function jump(f) {                               // the room changes at once, the picture follows softly
      const k = st.k, x = st.x, y = st.y; f(); if (PCG.calm || !k) { st.dk = st.dx = st.dy = 0; return; }
      const g = goal(); st.dk = Math.log(k / g.k); st.dx = x - g.x; st.dy = y - g.y;
    }
    function flicker(t) {
      fire = 0; if (frame || !seen || lost || PCG.calm || late > 40 || slow > 1) return;
      if (beat) late = Math.max(0, late + (t - beat > 45 ? 2 : -1));
      beat = t; if (t - fed > 38) { time.value += fed ? Math.min(.08, (t - fed) / 1000) : .04; fed = t; drawFlame(); }
      fire = requestAnimationFrame(flicker);
    }
    const nameless = () => stage.classList.remove('is-named'), quiet = () => { hinted = 2; st.hint = 0; };
    function tick(t) {
      frame = 0; if (lost) return;                   // the still picture stands in until the model is back
      const dt = before ? Math.min(.1, (t - before) / 1000) : .016;
      if (before && ++count > 3) { spent += t - before; if (count === 10) { if (spent > 7 * 27 && slow < 2) slow++; count = spent = 0; } }
      before = t; if (!PCG.calm && stage.classList.contains('is-drawn')) time.value += dt;
      const to = +open, near = (a, b, r, tol) => PCG.calm || Math.abs(b - a) < tol ? b : a + (b - a) * (1 - Math.exp(-dt * r));
      let go = false;
      if (st.up !== to) {
        st.t = PCG.calm ? 1 : clamp(st.t + dt * 1000 / MS);
        st.up = st.t >= 1 ? to : mix(st.from, to, 1 - (1 - st.t) ** 2.2); go = true;
      }
      const all = sel < 0 || open && st.up < .8;
      if (all && sel >= 0) go = true;
      for (let i = 0; i < KEY.length; i++) { const n = near(st.e[i], all || sel === i ? 1 : 0, all ? 12 : 7, .01); if (n !== st.e[i]) { st.e[i] = n; go = true; } }
      const az = st.hint ? st.az : near(st.az, st.azTo, held ? 26 : 8, .0006), el = near(st.el, st.elTo, held ? 26 : 8, .0006);
      if (az !== st.az || el !== st.el) { st.az = az; st.el = el; go = true; }
      for (const n of ['dk', 'dx', 'dy']) if (st[n]) { st[n] = near(st[n], 0, 8, n === 'dk' ? .0005 : .15); go = true; }
      const rested = () => !st.dk && !st.dx && !st.dy;
      if (open && st.up === 1 && !held && rested() && st.az === st.azTo && st.el === st.elTo && !stage.classList.contains('is-named')) {
        if (!rest && (st.az || st.el)) { jump(() => { rest = seat(outlines(eyeNow(1), 1), opts) || plan; }); go = true; }
        if (rested()) { putNames(rest || plan); stage.classList.add('is-named'); }
      }
      if (st.hint && dt > .09 && ++lag > 3) { quiet(); go = true; }
      if (st.hint) {
        const u = st.hint = Math.min(1, st.hint + dt / 2.4);
        st.az = -.13 * Math.sin(Math.PI * smooth(0, .55, u)) + .07 * Math.sin(Math.PI * smooth(.42, 1, u)); st.azTo = 0; go = true;
        if (u === 1) st.hint = st.az = 0;
      }
      if (go || dirty) { grain(go); draw(); } else if (grain(false)) draw();
      dirty = false;
      if (!stage.classList.contains('is-drawn')) first();
      if (go || renderer.getPixelRatio() < ratio() - .01) frame = requestAnimationFrame(tick); else { count = spent = beat = fed = 0; if (!fire) fire = requestAnimationFrame(flicker); }
    }
    function first() {                               // the first frame lies exactly on the still picture: change over at once, without a fade
      live = 'on'; stage.classList.add('is-drawn'); still.style.cssText = '';
      if (PCG.calm || open || hinted) return;
      hinted = 1; setTimeout(() => { if (hinted === 1 && !open && !held && st.up === 0) { st.hint = 1e-6; wake(); } }, 900);
    }
    moved = flip => {
      quiet();
      if (flip) {
        nameless(); rest = null; st.from = st.up; st.t = 0;
        if (!open) st.az = Math.atan2(Math.sin(st.az), Math.cos(st.az));
        st.azTo = st.elTo = 0; if (built && st.k) measure();
      }
      dirty = true; wake();
    };
    function size() {
      const w = W_, h = H_, was = kind; if (!measure()) return;
      const fresh = !sized || w !== W_ || h !== H_ || was !== kind; sized = true;
      if (open && !shut0) { shutBox = shutBox || opts.room; shut0 = fit(edges(outlines(view0(0), 0)), shutBox); }
      if (fresh) { renderer.setPixelRatio(ratio()); renderer.setSize(W_, H_, false); }
      const m0 = small() ? 1024 : 2048;
      if (key.shadow.mapSize.x !== m0) { key.shadow.mapSize.set(m0, m0); key.shadow.map?.dispose(); key.shadow.map = null; }
      shadowKey = ''; rest = null; st.dk = st.dx = st.dy = 0; nameless();
      if (fresh && built && seen && !lost) draw();   // a new size clears the picture: fill it again before it is shown
      dirty = true; wake();
    }
    const ray = new THREE.Raycaster();
    function pick(e) {
      const s = stage.getBoundingClientRect(), x = e.clientX - s.left, y = e.clientY - s.top, touch = e.pointerType !== 'mouse';
      ray.setFromCamera(new THREE.Vector2(x / W_ * 2 - 1, 1 - y / H_ * 2), camera);
      const hits = ray.intersectObjects(solids, false).filter(h => st.up > .5 || h.point.y > 0), n = hits.findIndex(h => !h.object.userData.air);
      if (hits.length) return (n > 0 && [5, 7].includes(hits[n].object.userData.i) ? hits[n] : hits[0]).object.userData.i;
      let best = -1, far = touch ? 26 : 12;          // close enough counts
      for (const q of outlines(eyeNow(st.up), st.up)) if (q.i >= 0) for (let n = 0; n < q.p.length; n++) {
        const a = q.p[n].map((c, i) => c * st.k + (i ? st.y : st.x)), b = q.p[(n + 1) % q.p.length].map((c, i) => c * st.k + (i ? st.y : st.x)), dx = b[0] - a[0], dy = b[1] - a[1];
        const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)), d = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); if (d < far) { far = d; best = q.i; }
      }
      return best;
    }
    canvas.addEventListener('pointerdown', e => {
      if (e.button) return; quiet();
      held = { x: e.clientX, y: e.clientY, az: st.azTo, el: st.elTo, turn: false, t: e.timeStamp, v: 0, px: e.clientX };
      try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
    });
    let asked = 0;                                   // under the mouse a piece and its name answer together
    const over = i => { if (!held) canvas.style.cursor = i >= 0 ? 'pointer' : ''; btnOf.forEach((b, n) => b.classList.toggle('is-near', n === i)); };
    canvas.addEventListener('pointerleave', () => { cancelAnimationFrame(asked); asked = 0; over(-1); });
    canvas.addEventListener('pointermove', e => {
      if (!held) {
        if (e.pointerType === 'mouse' && built && !asked) asked = requestAnimationFrame(() => { asked = 0; over(held ? -1 : pick(e)); });
        return;
      }
      const dx = e.clientX - held.x, dy = e.clientY - held.y;
      if (!held.turn) { if (Math.hypot(dx, dy) < 7) return; held.turn = true; over(-1); canvas.style.cursor = 'grabbing'; if (open) { nameless(); if (rest) jump(() => { rest = null; }); } }
      const step = small() ? W_ * .55 : 420, dt = e.timeStamp - held.t; if (dt > 0) { held.v = mix(held.v, (e.clientX - held.px) / dt, .4); held.t = e.timeStamp; held.px = e.clientX; }
      st.azTo = clamp(held.az - dx / step, open ? -1e9 : -1.45, open ? 1e9 : .65);
      if (e.pointerType === 'mouse') st.elTo = clamp(held.el + dy / 700, open ? -.3 : -.03, open ? .6 : .42);
      wake();
    });
    const letGo = e => {
      if (!held) return; const h = held; held = null; canvas.style.cursor = '';
      if (e.type === 'pointerup' && !h.turn) { const i = pick(e); if (i >= 0) { if (e.pointerType !== 'mouse') tapped = e.timeStamp; set(true, i); } return; }
      if (h.turn && open && e.timeStamp - h.t < 80 && !PCG.calm) st.azTo -= clamp(h.v * 160, -260, 260) / (small() ? W_ * .55 : 420);   // a flick carries it a little further
      wake();
    };
    canvas.addEventListener('pointerup', letGo); canvas.addEventListener('pointercancel', letGo);
    canvas.addEventListener('keydown', e => {
      const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return;
      e.preventDefault(); quiet(); if (open) { nameless(); if (rest) jump(() => { rest = null; }); }
      st.azTo = open ? st.azTo + d * .26 : clamp(st.azTo + d * .26, -1.45, .65); wake();
    });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; stage.classList.remove('is-drawn'); });
    canvas.addEventListener('webglcontextrestored', () => { renderer.setClearColor(NIGHT, 1); lost = false; dirty = true; shadowKey = ''; wake(); });
    size();
    try { await Promise.race([renderer.compileAsync(scene, camera), new Promise(r => setTimeout(r, 5000))]); } catch (e) {}
    built = true; dirty = true; if (open) st.t = 0;
    new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; wake(); }).observe(stage);
    new ResizeObserver(size).observe(stage);
    wake();
    p.dataset.ready = '1';
  }
});
