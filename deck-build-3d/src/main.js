/* ---------- story, timeline, camera, interface ---------- */
let EX = 0;
const S = (title, line, stats, how, check, tags) => ({ title, line, stats, how, check, tags });
const STEPS = [
  S('Site and layout', 'Material lands, the pad is scanned, and the footprint is strung square.', [['60 × 22', 'feet'], ['6 ft', 'off grade'], ['63′-11″', 'both diagonals']],
    ['Locates marked before anything goes in the ground', 'Ledger height shot across the house with a laser', 'Strings at the deck edge and all three beam lines: 7, 13½ and 20 ft off the house', 'Every pier point marked off the strings'], ['Diagonals match', 'Pier marks sit on the beam lines'], [['Beam line, 20 ft', [-18, .7, 20], 11], ['Square: 63′-11″', [0, .8, 11.2], 11.8]]),
  S('Diamond Pier foundation', 'Precast heads with steel pins driven on four angles. No digging, no concrete to pour.', [[Q.piers, 'piers'], [Q.pins, 'driven pins'], ['0', 'yards poured']],
    ['Diamond Pier DP-50/50 head set level on each mark', `Larger DP-75/63 at the ${Q.heavy} posts that also carry the pergola and roof`, 'Four pins driven through each head at opposing angles', 'Pins finish below the 36 in frost line', 'Simpson ABA66Z post base bolted to the head'], ['Heads level and on line', 'All four pins fully driven', 'Post bases square to the beam'], [['Diamond Pier DP-50/50', [-3.33, .5, 20], 4], ['Driven pins', [10, -2, 20], 7], ['Frost line, 36″', [22, -3, 26], 3]]),
  S('Ledger and flashing', 'A steel track carries the house side. Flashing keeps water off the wall.', [['60 ft', 'steel track'], [Q.ledgerScrews, 'LedgerLOKs'], ['12″', 'on center, staggered']],
    ['Self-adhered membrane on the wall first', 'CEMCO 600T150-54 track set to the laser line', 'LedgerLOK in two rows, staggered 12 in on center', 'Metal Z-flashing over the top, end dams at both ends'], ['Track level end to end', 'Fasteners land in the house rim, never in stone veneer', 'Flashing laps over the track'], [['600T150-54 track', [-18, 5.4, .3], 5.6], ['LedgerLOK, 2 rows', [-5, 5.5, .3], 9], ['Z-flashing', [12, 6.1, .3], 13]]),
  S('Posts and boxed beams', 'Fir posts on every pier, then three dropped beams boxed from stud and track.', [[Q.posts, '6x6 posts'], ['3', 'beam lines'], ['2 ft', 'cantilever']],
    ['6x6 Douglas fir #1 posts cut to the laser line', 'CEMCO 600S162-54 stud nested in 600T150-54 track to form each beam', 'Beams set at 7, 13½ and 20 ft off the house', 'Splices land over a post, never in a span'], ['Posts plumb both ways', 'Beam tops in plane with the ledger', 'Every splice centered on a post'], [['6x6 Douglas fir', [-16.33, 2.6, 20], 4], ['Boxed steel beam', [3, BY, 20], 13], ['Splice over post', [-10, BY, 20.2], 15]]),
  S('Steel joists', 'Light, straight, galvanized steel at 12 inches on center.', [[Q.joists, 'joists'], ['12″', 'on center'], ['0', 'rolls of joist tape']],
    ['CEMCO 600S162-54 joists: 6 in web, 54 mil, galvanized', 'Clip angle at the ledger track, clip at each beam', 'Paired joists at both breakers leave a pocket for each divider board', 'Extra joist 5¼ in from each side to carry the picture frame', 'Rim is a stud nested in track on all three open sides'], ['Joist tops flush', '12 in spacing holds at every beam', 'Frame square before blocking'], [['600S162-54 @ 12″', [-14, 5.95, 15], 8], ['Breaker joists', [10, 6, 9], 12], ['2 ft cantilever', [18, 5.6, 21.4], 17]]),
  S('Blocking and wire rough-in', 'Rows every four feet or less, then the lighting wire goes in while the frame is open.', [[Q.blocks, 'blocks'], ['7', 'rows'], ['12 V', 'wire roughed in']],
    ['Steel blocks between joists, one row over each beam', 'A row at the front edge backs the picture frame and rail posts', 'Lateral ties back to the house framing', 'Low-voltage wire run inside the rim and down to the stair'], ['A block behind every rail post', 'Wire clear of every screw line', 'Leads left at each light location'], [['Steel blocking', [-8, 6, 13.5], 5], ['Picture frame row', [8, 6, 21.8], 8], ['12 V wire', [22, 5.6, 21.6], 13]]),
  S('Stair', 'Twelve feet wide, centered on the great room.', [['10', 'risers at 7.2″'], [Q.stringers, 'stringers'], ['10⅛″', 'unit run']],
    ['Landing pad set level at the bottom', '2x12 ground-contact stringers at 10 in on center or tighter', 'Stringer connectors at the steel rim', 'Kicker anchored to the pad', 'G-Tape on the stringer cuts'], ['Every riser the same height', 'Stringer tops in plane', 'Bottoms bear on the pad, not on soil'], [['2x12 stringers', [-5.8, 3.2, 26], 7], ['Landing pad', [5, .1, 31.8], 3]]),
  S('TimberTech Vintage decking', 'Full-length boards in three 20-foot bays. Two dividers mean no butt joints.', [[Q.field, 'field boards'], [Q.screws.toLocaleString(), 'Cortex screws'], ['0', 'butt joints or rips']],
    ['20 ft Vintage boards, 5½ in wide, parallel to the house', 'Two Cortex screws for steel at every joist, then color-matched plugs', '3⁄16 in gap held on every row', 'Dividers and mitered picture frame go on last', 'Frame is sized to the boards, so every row is full width'], ['Gaps even, rows straight', 'Miters tight', 'Plugs flush with the grain running with the board'], [['Vintage field boards', [-15, 6.1, 7], 7], ['Divider board', [-10, 6.1, 14], 24], ['Mitered picture frame', [29.8, 6.1, 22], 26]]),
  S('Fascia, risers and treads', 'The steel disappears behind matching Vintage.', [['92 ft', 'fascia'], ['10', 'risers'], ['18', 'tread boards']],
    ['Vintage fascia over the steel rim on three sides', 'Riser boards first, treads second', 'Two boards per tread, fastened from the top', 'Color-matched screws for metal at the fascia'], ['Fascia tight up under the deck board', 'Mitered outside corners closed', 'Tread overhang the same on every step'], [['Vintage fascia', [-16, 5.5, 22.4], 3], ['Two-board treads', [3, 3.1, 26.4], 11]]),
  S('Fulton rail', 'Black steel panels, 36 inches high, on 2-inch steel posts.', [[Q.rposts, 'steel posts'], [Q.panels, 'panels'], ['36″', 'rail height']],
    ['TimberTech Fulton posts through-bolted into the blocking', 'Level panels cut ¾ in under the opening', 'Panels lower onto the brackets, then get screwed off', 'Stair panels follow the pitch, with a graspable handrail each side', 'Cut ends painted before they go in'], ['Posts plumb', 'Top rail runs in one line', 'No gap a 4 in ball can pass'], [['Fulton 2″ post', [-14, 8.8, 21.9], 4], ['36″ steel panel', [12, 7.8, 21.9], 11], ['Graspable handrail', [5.6, 6.6, 26], 18.6]]),
  S('Louvered pergola', 'Black aluminum over the dining bay, with blades that open and close.', [['19 × 20', 'feet'], [Q.louvres, 'louvers'], ['8′-6″', 'to the beam']],
    ['Front posts stand straight over deck posts and piers', 'Base plates bolt through the decking into steel blocking', 'House side hangs on its own ledger beam', 'Louvers drop in last and link to one drive'], ['Load path runs post to post to pier', 'Posts plumb, beams level', 'Louvers open and close clear'], [['Louver blades', [-19, 15.6, 12], 12], ['Post over post', [-29, 9, 20], 4]]),
  S('Heavy-timber roof cover', 'A gable roof on 8x8 timber, with a cedar ceiling and black standing seam.', [[Q.trusses, 'timber trusses'], ['5:12', 'pitch'], ['23 × 19', 'feet of roof']],
    ['Four 8x8 Douglas fir posts, each straight over a deck post and pier', 'Beams down both sides, then three trusses lifted in one at a time', 'Black steel plates at every truss joint', 'Tongue-and-groove cedar goes up first and stays as the ceiling', 'Black standing seam metal on top'], ['Posts plumb before the trusses fly', 'Ridge straight end to end', 'Wire for the ceiling lights run before the metal goes on'], [['8x8 post over pier', [29, 9.5, 20], 4], ['King-post truss', [19.5, 18, 20], 11], ['Standing seam', [24, 18.4, 21], 19.4]]),
  S('Light it up', 'Loom low-voltage LED in the rail, risers, border, pergola and timber ceiling.', [[Q.fixtures, 'point lights'], ['12 V', 'low voltage'], ['1', 'transformer']],
    ['Strip under every top rail and around the pergola', 'Four lights in each riser, eight in the cedar ceiling', 'Dot lights set into the picture frame', 'Strip under the fascia washes the gravel', 'Leads land on one transformer at the house'], ['Every light on before the crew leaves', 'Same color temperature throughout'], [['Under-rail LED', [18, 8.8, 21.9], 4], ['Riser lights', [4.4, 3.4, 26], 6], ['Border dot lights', [-15.6, 6.1, 21.7], 5]]),
  S('End of construction', 'Drag to look around. Open Design to change boards, louvers and time of day.', [[Math.round(2 * D.XE * D.ZE).toLocaleString(), 'square feet'], ['Steel', 'frame'], ['Vintage', 'and Fulton']],
    ['Diamond Pier, CEMCO steel, TimberTech Vintage, Fulton rail, louvered pergola, heavy-timber roof cover, low-voltage LED', 'Every part you watched go in is still in the model: use the Explode slider in Design to pull it apart'], [], []),
];
const N = STEPS.length, START = DUR.reduce((a, d) => (a.push(a[a.length - 1] + d), a), [0]), TOTAL = START[N];
const TODS = [.03, .13, .21, .28, .35, .41, .46, .5, .56, .64, .72, .79, .88, 1];
const V = (a) => new THREE.Vector3(...a);
const SHOTS = [
  [[0, [104, 9, 96], [62, 78, 14]], [5.4, [102, 9, 88], [62, 22, 14]], [8, [74, 18, 76], [34, 5, 14]], [16, [-20, 38, 62], [0, 0, 13]]],
  [[0, [-38, 18, 54], [-6, 0, 14]], [8, [5, 6, 46], [4, -1.5, 16]], [17, [38, 14, 50], [6, 0, 14]]],
  [[0, [-42, 11, 34], [-16, 5.5, 0]], [8, [-4, 7, 20], [-9, 5.4, 0]], [15, [32, 14, 38], [8, 5, 1]]],
  [[0, [42, 15, 50], [6, 3, 12]], [9, [-38, 9, 46], [-6, 3.5, 13]], [18, [-28, 20, 52], [0, 4, 10]]],
  [[0, [-46, 26, 50], [-4, 5, 10]], [11, [6, 40, 52], [0, 5, 10]], [22, [42, 17, 48], [6, 5, 10]]],
  [[0, [-19, 16, 38], [-5, 5.4, 11]], [9, [18, 15, 38], [6, 5.5, 11]], [17, [38, 23, 46], [0, 5.4, 11]]],
  [[0, [25, 13, 56], [0, 3, 24]], [8, [-19, 8, 48], [0, 3, 24]], [16, [-30, 17, 54], [0, 4, 18]]],
  [[0, [-37, 25, 46], [-5, 6, 9]], [10, [14, 31, 49], [1, 6, 10]], [20, [-16, 15, 35], [-4, 6, 12]], [30, [37, 22, 52], [2, 6, 11]]],
  [[0, [-42, 9, 46], [-13, 5, 18]], [7, [15, 8, 52], [0, 4, 23]], [16, [27, 13, 56], [0, 4, 18]]],
  [[0, [-48, 14, 46], [-11, 7, 13]], [10, [-18, 11, 52], [-2, 6.5, 19]], [20, [42, 15, 50], [6, 7, 13]]],
  [[0, [-56, 16, 50], [-17, 10, 10]], [9, [-45, 29, 48], [-18, 11, 10]], [18, [-12, 14, 60], [-5, 10, 9]]],
  [[0, [12, 12, 58], [15, 11, 12]], [10, [50, 24, 52], [19, 13, 12]], [21, [22, 10, 56], [10, 12, 9]]],
  [[0, [-40, 13, 58], [-2, 8, 11]], [9, [31, 13, 48], [9, 8, 11]], [18, [0, 12, 74], [0, 11, 4]]],
  [[0, [0, 10, 78], [0, 14, 0]], [7, [-26, 7, 82], [0, 32, -6]], [14, [10, 7, 92], [16, 34, 0]], [26, [20, 11, 88], [2, 22, 0]]]];

/* state */
const st = { T: 0, play: true, speed: 1, auto: true, tab: 'build', labels: true, crew: true, tod: null, field: 'Weathered Teak', border: 'Dark Hickory', louvre: .35, lights: true, ex: 0 };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; if (reduce) st.play = false;
const at = (T) => { let i = N - 1; while (i > 0 && T < START[i]) i--; return [i, T - START[i]]; };

/* board colours */
const COL = { 'Weathered Teak': '#b6a186', Cypress: '#9b6147', Coastline: '#a3a3a1', Mahogany: '#8e654e', 'English Walnut': '#68524a', 'Dark Hickory': '#565352' }, tex = {};
const loadTex = (n) => tex[n] ||= new Promise(r => { const im = new Image(); im.onload = () => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; r(t); }; im.src = TEXDATA[n]; });
async function setBoard(which, n) { st[which] = n; const t = await loadTex(n); if (st[which] !== n) return; M[which].map = t; M[which].needsUpdate = true; dirty = 3; ui(); }

/* post + sizing */
const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 }), composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .42, .55, 1); { const h = bloom.materialHighPassFilter, a = 'vec4 texel = texture2D( tDiffuse, vUv );'; if (!h.fragmentShader.includes(a)) console.warn('bloom guard not applied'); h.fragmentShader = h.fragmentShader.replace(a, a + ' if (!(texel.r+texel.g+texel.b < 1e4)) texel = vec4(0.);'); h.needsUpdate = true; } composer.addPass(bloom); // one NaN pixel would otherwise blur into a black block composer.addPass(new OutputPass());
const ctl = new OrbitControls(camera, canvas); Object.assign(ctl, { enableDamping: true, dampingFactor: .08, minDistance: 6, maxDistance: 210, maxPolarAngle: PI * .515, zoomSpeed: .8 }); ctl.target.set(0, 6, 8);
let W = 1, HH = 1, dpr = Math.min(devicePixelRatio || 1, 2), K = 1, dirty = 3, slow = 0;
function size() { W = innerWidth; HH = innerHeight; renderer.setPixelRatio(dpr); renderer.setSize(W, HH, false); composer.setPixelRatio(dpr); composer.setSize(W, HH); const p = $('#panel').getBoundingClientRect(), wide = W > 860, x = wide ? p.right : 0, bot = wide ? $('#bar').getBoundingClientRect().top : $('#dock').getBoundingClientRect().top, top = wide ? 0 : 54, vw = W - x, vh = Math.max(200, bot - top);
  const a = vw / vh; camera.fov = 45 * (HH / vh) ** .75; if (a < 1) camera.fov = Math.min(74, camera.fov * 1.12); K = clamp(1.45 / a, .86, 1.75); camera.aspect = W / HH; camera.setViewOffset(W, HH, -x / 2, (HH - (top + bot)) / 2, W, HH); camera.updateProjectionMatrix(); smoke.material.uniforms.px.value = HH * dpr / (2 * Math.tan(camera.fov * PI / 360)); dirty = 3; }
addEventListener('resize', size);
const cP = new THREE.Vector3(), cT = new THREE.Vector3();
function shot(step, lt, now) { const L = SHOTS[step]; let i = 0; while (i < L.length - 2 && lt > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], k = sm((lt - a[0]) / (b[0] - a[0])); cP.lerpVectors(V(a[1]), V(b[1]), k); cT.lerpVectors(V(a[2]), V(b[2]), k); const f = step === 0 && lt < 6 ? 1 : K; cP.sub(cT).multiplyScalar(f).add(cT); cP.y = Math.max(cP.y, 2.2); if (!reduce) { cP.x += Math.sin(now * .23) * .7; cP.y += Math.sin(now * .31) * .25; } }

/* labels */
const tagBox = $('#tags'); let tagStep = -1, tagEls = [];
function tags(step, lt) { if (step !== tagStep) { tagStep = step; tagBox.innerHTML = ''; tagEls = STEPS[step].tags.map(([t, p, s]) => { const e = document.createElement('div'); e.className = 'tag'; e.textContent = t; tagBox.append(e); return { e, p: V(p), s }; }); }
  const used = []; const lim = W > 860 ? 0 : $('#dock').getBoundingClientRect().top; for (const g of tagEls) { _p.copy(g.p); _p.y += EXL(step) * EX; _p.project(camera); const x = (_p.x * .5 + .5) * W; let y = (-_p.y * .5 + .5) * HH; const on = st.labels && lt > g.s && _p.z < 1 && x > (W > 860 ? $('#panel').getBoundingClientRect().right + 10 : 30) && x < W - 30 && y > 90 && y < (lim || HH - 110) - 6; g.e.classList.toggle('on', on); if (!on) continue; let ly = y - 46; for (const u of used) if (Math.abs(u[0] - x) < 170 && Math.abs(u[1] - ly) < 32) ly = u[1] - 34; used.push([x, ly]); const half = g.e.offsetWidth / 2 + 8, lx = clamp(x, half + (W > 860 ? $('#panel').getBoundingClientRect().right : 0), W - half); g.e.style.transform = `translate(${lx}px,${ly}px) translate(-50%,-50%)`; g.e.style.setProperty('--l', Math.max(0, y - ly - 14) + 'px'); g.e.style.setProperty('--x', x - lx + 'px'); } }
const EXL = (s) => [0, 0, 0, 1, 2.6, 2.6, 0, 5.2, 3.4, 7.2, 10, 10, 7.2, 0][s];

/* interface */
const bar = $('#segs'); bar.innerHTML = STEPS.map((s, i) => `<button data-i="${i}" aria-label="Step ${i + 1}: ${s.title}" style="flex:${DUR[i]}"><i></i></button>`).join('');
const li = (a) => a.map(x => `<li>${x}</li>`).join(''); let uiStep = -1;
function ui() { const [i] = at(st.T), s = STEPS[i];
  if (i !== uiStep) { uiStep = i; $('#num').textContent = i === N - 1 ? 'Finished' : `Step ${i + 1} of ${N - 1}`; $('#ttl').textContent = s.title; $('#line').textContent = s.line; $('#stats').innerHTML = s.stats.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join(''); $('#how').innerHTML = `<h3>${i === N - 1 ? 'In the model' : 'How it goes in'}</h3><ul>${li(s.how)}</ul>` + (s.check.length ? `<h3>Check before the next step</h3><ul class="chk">${li(s.check)}</ul>` : ''); $('#how').scrollTop = 0; requestAnimationFrame(size); }
  $('#play').dataset.on = st.play; $('#play').setAttribute('aria-label', st.play ? 'Pause' : 'Play'); $('#spd').textContent = st.speed + '×'; $('#cam').setAttribute('aria-pressed', st.auto); $('#cam span').textContent = st.auto ? 'Auto camera' : 'Free camera';
  for (const w of ['field', 'border']) document.querySelectorAll(`#${w} button`).forEach(b => b.setAttribute('aria-pressed', b.dataset.c === st[w])); $('#fieldN').textContent = st.field; $('#borderN').textContent = st.border;
  document.body.dataset.tab = st.tab; for (const t of ['build', 'design']) $('#t-' + t).setAttribute('aria-selected', st.tab === t); }
const sw = (id) => { $('#' + id).innerHTML = Object.entries(COL).map(([n, c]) => `<button data-c="${n}" aria-label="${n}" title="${n}" style="background-image:url(${TEXDATA[n]});background-color:${c}"></button>`).join(''); $('#' + id).onclick = (e) => { const b = e.target.closest('button'); if (b) setBoard(id, b.dataset.c); }; }; sw('field'); sw('border');
const go = (T, play) => { st.T = clamp(T, 0, TOTAL - .001); if (play !== undefined) st.play = play; dirty = 3; ui(); };
$('#play').onclick = () => { if (!st.play && st.T >= TOTAL - .01) go(0, true); else { st.play = !st.play; ui(); } };
$('#prev').onclick = () => { const [i, l] = at(st.T); st.auto = true; go(START[l > 2.5 ? i : Math.max(0, i - 1)]); }; $('#next').onclick = () => { const [i] = at(st.T); st.auto = true; go(i < N - 1 ? START[i + 1] : TOTAL); };
$('#spd').onclick = () => { st.speed = { 1: 2, 2: 4, 4: .5, .5: 1 }[st.speed]; ui(); }; $('#cam').onclick = () => { st.auto = !st.auto; ui(); };
$('#t-build').onclick = () => { st.tab = 'build'; ui(); size(); }; $('#t-design').onclick = () => { st.tab = 'design'; if (at(st.T)[0] < N - 1) { st.T = TOTAL - .001; st.play = false; } if (st.tod === null) { st.tod = .8; $('#tod').value = 80; } setCam([-46, 17, 66], [0, 10, 6]); ui(); requestAnimationFrame(size); };
$('#more').onclick = () => { const o = document.body.classList.toggle('open'); $('#more').setAttribute('aria-expanded', o); $('#more').textContent = o ? 'Show less' : 'How it goes in'; size(); };
{ let drag = false; const mv = (e) => { const r = bar.getBoundingClientRect(), x = clamp((e.clientX - r.left) / r.width); go(x * TOTAL); }; bar.onpointerdown = (e) => { drag = true; bar.setPointerCapture(e.pointerId); mv(e); }; bar.onpointermove = (e) => drag && mv(e); bar.onpointerup = bar.onpointercancel = () => drag = false; bar.onkeydown = (e) => { const b = e.target.closest('button'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(START[+b.dataset.i]); } }; }
addEventListener('keydown', (e) => { if (/INPUT|BUTTON|SUMMARY/.test(e.target.tagName)) return; if (e.key === ' ') { e.preventDefault(); $('#play').click(); } if (e.key === 'ArrowRight') $('#next').click(); if (e.key === 'ArrowLeft') $('#prev').click(); });
let fly = null; function setCam(p, t) { st.auto = false; const T = V(t), P = V(p).sub(T).multiplyScalar(K).add(T); fly = { a: camera.position.clone(), b: ctl.target.clone(), P, T, k: 0 }; }
ctl.addEventListener('start', () => { fly = null; if (st.auto) { st.auto = false; ui(); } }); 
const VIEWS = { yard: [[-46, 17, 66], [0, 10, 6]], deck: [[-8, 11.6, 21], [16, 9, 7]], under: [[-40, 3.4, 34], [0, 4.6, 9]], top: [[0, 84, 30], [0, 0, 11]] }; $('#views').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const v = VIEWS[b.dataset.v]; const k = K; if (b.dataset.v === 'deck') K = 1; setCam(...v); K = k; ui(); };
$('#tod').oninput = (e) => { st.tod = e.target.value / 100; dirty = 3; }; $('#lou').oninput = (e) => { st.louvre = e.target.value / 100; setLouvres(st.louvre); dirty = 3; }; $('#exp').oninput = (e) => { st.ex = e.target.value / 100; dirty = 3; };
for (const [id, k] of [['#oL', 'lights'], ['#oC', 'crew'], ['#oT', 'labels']]) $(id).onchange = (e) => { st[k] = e.target.checked; dirty = 3; };

/* loop */
let last = performance.now(), ft = 16, frames = 0;
function frame(dt, now) {
  if (st.play) { st.T += dt * st.speed; if (st.T >= TOTAL) { st.T = TOTAL - .001; st.play = false; ui(); } }
  const [i, lt] = at(st.T); if (i !== uiStep) ui(); const k = lt / DUR[i], design = st.tab === 'design';
  EX = lerp(EX, design ? st.ex * 1.7 : 0, Math.min(1, dt * 6)); const t = design && st.tod !== null ? st.tod : lerp(TODS[i], TODS[Math.min(N - 1, i + 1)], sm(k)); setTime(i === N - 1 && !design ? 1 : t);
  for (const b of BATCH) b.update(i, lt, EX); updateScrews(i, lt, EX); updateFurniture(i, lt, EX); updateLayout(i, lt); updateSparks(i, lt);
  const L = i > LIT ? 1 : i === LIT ? sm((lt - 6.6) / .5) * (lt < 7.4 ? .55 + .45 * Math.sign(Math.sin(lt * 34)) : 1) : 0; setLights(st.lights ? L : 0, now); houseLights(clamp(.12 + sm((t - .7) / .2)));
  crew.visible = st.crew; const cdt = Math.min(dt * Math.max(1, st.speed), .12); updateDrones(i, lt, cdt, now); updateCrawlers(i, lt, cdt); updateBots(i, lt, cdt, now); updateBooster(i, lt, now); updateShow(i, lt, now); if (design || !st.crew) { BO.visible = pad.visible = false; smoke.visible = false; crew.visible = st.crew && !design; if (design) show.o.visible = false; } else pad.visible = true;
  if (st.auto) { shot(i, lt, now); const e = snap ? 1 : 1 - Math.exp(-dt * 3.2); camera.position.lerp(cP, e); ctl.target.lerp(cT, e); snap = false; camera.lookAt(ctl.target); } else { if (fly) { fly.k = Math.min(1, fly.k + dt / 1.4); const e = sm(fly.k); camera.position.lerpVectors(fly.a, fly.P, e); ctl.target.lerpVectors(fly.b, fly.T, e); if (fly.k >= 1) fly = null; } ctl.update(); if (camera.position.y < 1) camera.position.y = 1; }
  tags(i, lt); [...bar.children].forEach((b, j) => b.firstChild.style.transform = `scaleX(${j < i ? 1 : j > i ? 0 : clamp(k)})`);
  composer.render(); }
let snap = true, tick = 0;
function loop(n) { requestAnimationFrame(loop); if (document.hidden || window.__hold) { last = n; return; } const raw = n - last; last = n; const dt = Math.min(raw / 1000, .1); tick += dt;
  if (raw < 400) ft = lerp(ft, raw, .04); if (++frames > 90 && ft > 30) { frames = 0; if (dpr > 1.1) { dpr = Math.max(1, dpr - .35); size(); } else if (bloom.enabled) { bloom.enabled = false; } else if (sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; } }
  frame(dt, tick); }
window.deckAPI = { seek: (s, t) => { st.T = START[s] + Math.min(t, DUR[s] - .001); st.play = false; snap = true; for (let q = 0; q < 70; q++) { const [i, l] = at(st.T); updateCrawlers(i, l, .1); updateBots(i, l, .1, tick); updateDrones(i, l, .1, tick); } ui(); frame(.016, tick += 1); }, st, Q, D, renderer, setCam, frame, camera, ctl };
function start(saved) { if (saved && saved.T) { st.T = saved.T; st.play = false; st.field = saved.field; st.border = saved.border; } setLouvres(st.louvre); ui(); size(); setTime(0); Promise.all([setBoard('field', st.field), setBoard('border', st.border)]).then(() => { document.body.classList.add('ready'); requestAnimationFrame(loop); }); }
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ T: st.T, field: st.field, border: st.border })); (document.fonts?.load ? Promise.race([document.fonts.load('900 100px "Nunito Sans"'), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).finally(() => hot?.ready ? hot.ready(start) : start(hot?.data));
