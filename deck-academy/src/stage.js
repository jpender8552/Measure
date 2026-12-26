/* ---------- 3D stage: the steel deck world, driven by the game instead of a player bar ---------- */
const st = { T: 0, a: 0, b: 0, mode: 'hold', speed: 1, auto: true, orbit: false, labels: true, on: true, done: null };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const at = (T) => { let i = N - 1; while (i > 0 && T < START[i]) i--; return [i, T - START[i]]; };
const stageBox = $('#stage');

/* board colours */
/* brand art */
const loadTex = (n) => new Promise(r => { const im = new Image(); im.onload = () => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; r(t); }; im.src = TEXDATA[n]; });
async function setBoard(which, n) { const t = await loadTex(n); M[which].map = t; M[which].needsUpdate = true; if (which === 'field') { const c = t.clone(); c.wrapT = THREE.RepeatWrapping; c.repeat.set(.42, 1.7); c.needsUpdate = true; M.inlay.map = c; M.inlay.needsUpdate = true; } }

const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 }), composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .42, .55, 1); { const h = bloom.materialHighPassFilter, a = 'vec4 texel = texture2D( tDiffuse, vUv );'; h.fragmentShader = h.fragmentShader.replace(a, a + ' if (!(texel.r+texel.g+texel.b < 1e4)) texel = vec4(0.);'); h.needsUpdate = true; } composer.addPass(bloom); /* the guard keeps one NaN pixel from blurring into a black block */
composer.addPass(new OutputPass());
const ctl = new OrbitControls(camera, canvas); Object.assign(ctl, { enableDamping: true, dampingFactor: .08, minDistance: 6, maxDistance: 260, maxPolarAngle: PI * .515, zoomSpeed: .8 }); ctl.target.set(0, 10, 8);
let W = 1, HH = 1, dpr = Math.min(devicePixelRatio || 1, 2), K = 1;
function size() { const w = stageBox.clientWidth, h = stageBox.clientHeight; if (w < 8 || h < 8) return; W = w; HH = h; renderer.setPixelRatio(dpr); renderer.setSize(W, HH, false); composer.setPixelRatio(dpr); composer.setSize(W, HH); const a = W / HH; camera.fov = a < 1 ? 50 : 45; K = clamp(1.45 / a, .8, 1.75); camera.aspect = a; camera.clearViewOffset(); camera.updateProjectionMatrix(); }
new ResizeObserver(size).observe(stageBox);
const cP = new THREE.Vector3(), cT = new THREE.Vector3();
function shot(step, lt, now) { const L = SHOTS[step]; let i = 0; while (i < L.length - 2 && lt > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], k = sm((lt - a[0]) / (b[0] - a[0])); cP.lerpVectors(V(a[1]), V(b[1]), k); cT.lerpVectors(V(a[2]), V(b[2]), k);
  if (st.cam) { cP.set(...st.cam[0]); cT.set(...st.cam[1]); } else if (st.orbit) { const q = now * .035 + .4; cT.set(0, 9, 6); cP.set(Math.sin(q) * 96, 34 + Math.sin(now * .05) * 6, 12 + Math.abs(Math.cos(q)) * 92); }
  cP.sub(cT).multiplyScalar(step === 0 && lt < 6 && !st.orbit && !st.cam ? 1 : K).add(cT); cP.y = Math.max(cP.y, 2.2); if (!reduce && !st.cam) { cP.x += Math.sin(now * .23) * .7; cP.y += Math.sin(now * .31) * .25; } }

/* labels and pins */
const tagBox = $('#tags'); let tagKey = '', tagEls = [];
function tags(step, lt) { const key = st.pins ? 'pins' + st.pinId : 's' + step;
  if (key !== tagKey) { tagKey = key; tagBox.replaceChildren(); tagEls = st.pins ? st.pins.map((p, i) => { const e = document.createElement('button'); e.className = 'pin'; e.dataset.l = 'ABCDEFGHIJ'[i]; e.setAttribute('aria-label', 'Marker ' + 'ABCDEFGHIJ'[i]); e.onclick = () => st.pick?.(i, e); tagBox.append(e); return { e, p: V(p.p), pin: 1 }; })
    : STEPS[step].tags.map(([t, p, s, u = 1e9]) => { const e = document.createElement('div'); e.className = 'tag'; e.textContent = t; tagBox.append(e); return { e, p: V(p), s, u }; }); }
  const used = [];
  for (const g of tagEls) { _p.copy(g.p).project(camera); const x = (_p.x * .5 + .5) * W, y = (-_p.y * .5 + .5) * HH;
    if (g.pin) { g.e.style.transform = `translate(${clamp(x, 24, W - 24)}px,${clamp(y, 24, HH - 24)}px) translate(-50%,-50%)`; continue; }
    const on = st.labels && lt > g.s && lt < g.u && _p.z < 1 && x > 20 && x < W - 20 && y > 50 && y < HH - 8; g.e.classList.toggle('on', on); const was = g.on; g.on = on; if (!on) continue; const half = g.e.offsetWidth / 2 + 6, lx = clamp(x, half, W - half); let ly = y - 38; for (let n = 0, hit = 1; hit && n < 8; n++) { hit = 0; for (const u of used) if (Math.abs(u[0] - lx) < half + u[2] && Math.abs(u[1] - ly) < 30) { ly = u[1] - 31; hit = 1; } } if (ly < 16) { g.e.classList.remove('on'); g.on = false; continue; } used.push([lx, ly, half]); g.up = was ? lerp(g.up, ly - y, .3) : ly - y; ly = y + g.up; g.e.style.transform = `translate(${lx}px,${ly}px) translate(-50%,-50%)`; g.e.style.setProperty('--l', Math.max(0, y - ly - 12) + 'px'); g.e.style.setProperty('--x', x - lx + 'px'); } }

let last = performance.now(), ft = 16, frames = 0, tick = 0, snap = true;
function frame(dt, now) {
  if (st.mode !== 'hold') { st.T += dt * st.speed; if (st.T >= st.b) { if (st.mode === 'loop' && !reduce) { st.T = st.a; settle(); } else { st.T = st.b; st.mode = 'hold'; const d = st.done; st.done = null; d?.(); } } }
  const [i, lt] = at(st.T), k = lt / DUR[i], t = i === N - 1 ? 1 : lerp(TODS[i], TODS[Math.min(N - 1, i + 1)], sm(k)); setTime(t);
  for (const b of BATCH) b.update(i, lt, 0); updateScrews(i, lt, 0); updateFurniture(i, lt, 0); updateComfort(i, lt, 0, now, i === 12 ? sm((lt - 9.5) / 3) * (1 - sm((lt - 15) / 3)) : 0); updateLayout(i, lt); updateSparks(i, lt);
  setLights(i > LIT ? 1 : i === LIT ? sm((lt - 6.6) / .5) * (lt < 7.4 ? .55 + .45 * Math.sign(Math.sin(lt * 34)) : 1) : 0, now); houseLights(clamp(.12 + sm((t - .7) / .2)));
  const c = Math.min(dt * Math.max(1, st.speed), .12); updateDrones(i, lt, c, now); updateCrawlers(i, lt, c); updateBots(i, lt, c, now); updateBooster(i, lt, now); updateShow(i, lt, now);
  if (st.auto) { shot(i, lt, now); const e = snap ? 1 : 1 - Math.exp(-dt * 3.2); camera.position.lerp(cP, e); ctl.target.lerp(cT, e); snap = false; camera.lookAt(ctl.target); camera.updateMatrixWorld(); } else { ctl.update(); if (camera.position.y < 1) camera.position.y = 1; }
  tags(i, lt); composer.render(); }
/* after a jump, walk the crew to where they should be */
function settle() { const [i, l] = at(st.T); for (let q = 0; q < 40; q++) { updateCrawlers(i, l, .1); updateBots(i, l, .1, tick); updateDrones(i, l, .1, tick); } }
ctl.addEventListener('start', () => { st.auto = false; });
function loop(n) { requestAnimationFrame(loop); const raw = n - last; last = n; if (document.hidden || !st.on || window.__hold || stageBox.clientHeight < 8) return; const dt = Math.min(raw / 1000, .1); tick += dt;
  if (raw < 400) ft = lerp(ft, raw, .04); if (++frames > 60 && ft > 30) { frames = 0; if (dpr > 1.1) { dpr = Math.max(1, dpr - .35); size(); } else if (bloom.enabled) bloom.enabled = false; else if (sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; } }
  frame(dt, tick); }
const set = (o) => { Object.assign(st, { auto: true, orbit: false, cam: null, pins: null, pick: null, done: null, speed: 1, labels: true }, o); snap = true; settle(); };
const API = {
  hold(step, t, o = {}) { const T = START[step] + clamp(t, 0, DUR[step] - .001); set({ mode: 'hold', T, a: T, b: T, ...o }); },
  loop(step, a, b) { const A = START[step] + a, B = Math.min(START[step] + b, TOTAL - .001); set({ mode: 'loop', T: reduce ? B : A, a: A, b: B }); },
  cine(s0, a, s1, b, done) { set({ mode: 'once', T: START[s0] + a, a: START[s0] + a, b: Math.min(START[s1] + Math.min(b, DUR[s1]), TOTAL - .001), done }); if (reduce) st.speed = 6; },
  speed(x) { st.speed = x; }, skip() { st.T = st.b; },
  pins(pins, pick, cam) { st.pins = pins; st.pick = pick; st.pinId = Math.random(); st.cam = cam || null; st.labels = false; snap = true; },
  run(on) { st.on = on; }, recenter() { st.auto = true; },
  progress() { return (st.T - st.a) / Math.max(.01, st.b - st.a); }, frame: (d = .016) => frame(d, tick += d), st, DUR
};
const drawBrand = () => { REDRAW.forEach(f => f(null)); const im = new Image(); im.onload = () => REDRAW.forEach(f => f(im)); im.src = LOGOURI; };
(document.fonts?.load ? Promise.race([document.fonts.load('900 100px "Nunito Sans"'), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).finally(async () => {
  drawBrand(); setLouvres(.55); size(); setTime(0); await Promise.all([setBoard('field', 'Weathered Teak'), setBoard('border', 'Dark Hickory')]);
  window.Stage3D = API; document.body.classList.add('has3d'); window.dispatchEvent(new Event('stage3d')); requestAnimationFrame(loop); });
