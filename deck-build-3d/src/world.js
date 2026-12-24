/* ---------- sky, mountains, site, house ---------- */
const TOD = [ // t, zenith, horizon, sun colour, sun strength, sun position, hemi, env
  [0, '#2f4d80', '#efb795', '#ffd3a8', 2.0, [58, 26, 52], .7, .6],
  [.25, '#3f7dbd', '#cfe1ec', '#fff0dc', 3.0, [62, 58, 58], .85, .75],
  [.5, '#2f70b8', '#d3e4ef', '#fff7ea', 3.3, [30, 92, 56], .95, .85],
  [.75, '#40649c', '#f2c596', '#ffd2a0', 3.0, [-66, 40, 56], .85, .75],
  [.88, '#24305f', '#e08a68', '#ffb48c', 1.7, [-80, 26, 52], .75, .6],
  [1, '#04060f', '#111c37', '#9fb6ff', .55, [-46, 64, 46], .2, .2],
].map(k => ({ t: k[0], top: new THREE.Color(k[1]), hor: new THREE.Color(k[2]), sun: new THREE.Color(k[3]), sI: k[4], pos: new THREE.Vector3(...k[5]), hemi: k[6], env: k[7] }));

const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sun: { value: new THREE.Color() }, dir: { value: new THREE.Vector3(0, 1, 0) }, night: { value: 0 } },
  vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.99999; }',
  fragmentShader: `uniform vec3 top,hor,sun,dir; uniform float night; varying vec3 d;
  float h(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
  float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
  void main(){ vec3 v=normalize(d); float y=max(v.y,0.); vec3 c=mix(hor,top,pow(smoothstep(0.,.62,y),.62));
   float s=max(dot(v,normalize(dir)),0.); c+=sun*(pow(s,900.)*3.+pow(s,14.)*.16)*(1.-night*.7);
   if(night>.02){ vec3 g=floor(v*190.); float r=h(g); vec3 f=fract(v*190.)-.5; float st=step(.9935,r)*smoothstep(.34,.0,length(f)); c+=vec3(.9,.95,1.)*st*night*smoothstep(.03,.25,v.y)*(.5+r*.8);
     float band=smoothstep(.34,0.,abs(dot(v,normalize(vec3(.5,.35,.78)))))*night; c+=vec3(.05,.06,.1)*band*smoothstep(.2,.95,vn(v*5.)*.5+vn(v*13.)*.3+vn(v*31.)*.2)*1.5; }
   gl_FragColor=vec4(c,1.); }` });
const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 20), skyMat); sky.renderOrder = -10; scene.add(sky);
const envMat = skyMat.clone(); envMat.uniforms = skyMat.uniforms; envMat.fragmentShader = skyMat.fragmentShader.replace('gl_FragColor=vec4(c,1.);', 'gl_FragColor=vec4(mix(c,vec3(dot(c,vec3(.3,.59,.11))),.72),1.);');
const skyScene = new THREE.Scene(), sky2 = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), envMat); skyScene.add(sky2);
skyScene.add(new THREE.Mesh(new THREE.CircleGeometry(49, 24).rotateX(-PI / 2).translate(0, -6, 0), new THREE.MeshBasicMaterial({ color: 0x4a4a40 })));
const pmrem = new THREE.PMREMGenerator(renderer);
scene.fog = new THREE.Fog(0xcfdfea, 160, 1250);

const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .045;
Object.assign(sun.shadow.camera, { left: -78, right: 78, top: 62, bottom: -56, near: 1, far: 320 }); sun.target.position.set(4, 4, 8); scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xffffff, 0x5a5140, .8); scene.add(hemi);

let lastEnv = -9, envRT = null, nightK = 0;
function setTime(t) {
  let i = 0; while (i < TOD.length - 2 && t > TOD[i + 1].t) i++;
  const a = TOD[i], b = TOD[i + 1], k = sm((t - a.t) / (b.t - a.t)), u = skyMat.uniforms;
  u.top.value.lerpColors(a.top, b.top, k); u.hor.value.lerpColors(a.hor, b.hor, k); u.sun.value.lerpColors(a.sun, b.sun, k);
  sun.position.lerpVectors(a.pos, b.pos, k); u.dir.value.copy(sun.position); nightK = sm((t - .86) / .14); u.night.value = nightK;
  sun.color.copy(u.sun.value); sun.intensity = lerp(a.sI, b.sI, k); hemi.intensity = lerp(a.hemi, b.hemi, k); hemi.color.copy(u.top.value).lerp(u.hor.value, .55).lerp(new THREE.Color(1, 1, 1), .62);
  scene.fog.color.copy(u.hor.value).multiplyScalar(lerp(1, .6, nightK)); scene.environmentIntensity = lerp(a.env, b.env, k);
  if (Math.abs(t - lastEnv) > .05) { lastEnv = t; const rt = pmrem.fromScene(skyScene, .02, .1, 100); scene.environment = rt.texture; envRT?.dispose(); envRT = rt; }
}

/* terrain with a hole under the deck so the site scan can look below grade */
const LIFT = 4.2;   // main floor raised over a walk-out lower level
const PIT = { x0: -55, x1: 55, z0: -26.5, z1: 26.5 };
{
  const g = new THREE.PlaneGeometry(900, 900, 150, 150).rotateX(-PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x * .8, z - 5), k = sm((r - 78) / 130); p.setY(i, -.02 + k * ((fbm(x * .012 + 5, z * .012 + 3) - .36) * 70 * (z < 0 ? 1.25 : .5)) - (z > 60 ? sm((z - 60) / 200) * 14 : 0)); }
  g.computeVertexNormals();
  const m = std({ map: TX.grass, roughness: 1 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n wp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;').replace('#include <map_fragment>', `#include <map_fragment>\n if(wp.x>${PIT.x0.toFixed(2)}&&wp.x<${PIT.x1.toFixed(2)}&&wp.z>${PIT.z0.toFixed(2)}&&wp.z<${PIT.z1.toFixed(2)}) discard;
      float n1=sin(wp.x*.11+sin(wp.z*.07)*2.)*.5+.5; diffuseColor.rgb*=.82+.3*n1; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.27,.15),smoothstep(70.,240.,length(wp.xz))*.45);`); };
  const t = new THREE.Mesh(g, m); t.receiveShadow = true; scene.add(t);
}
const pitW = PIT.x1 - PIT.x0, pitD = PIT.z1 - PIT.z0, pitCx = (PIT.x0 + PIT.x1) / 2, pitCz = (PIT.z0 + PIT.z1) / 2;
const patchMat = std({ roughness: 1, transparent: true, map: (() => { const t = TX.gravel.clone(); t.repeat.set(22, 10.6); t.needsUpdate = true; return t; })() });
const patchU = { scan: { value: -1 } };
patchMat.onBeforeCompile = (s) => { s.uniforms.scan = patchU.scan;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n wp=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wp; uniform float scan;').replace('#include <emissivemap_fragment>', `
   if(scan>-1.){ vec2 g=abs(fract(wp.xz+.5)-.5); float l=smoothstep(.045,.0,min(g.x,g.y)); float d=wp.z-scan; float beam=exp(-d*d*5.); float tail=smoothstep(-26.,0.,d)*step(d,0.); totalEmissiveRadiance+=vec3(1.,.66,.12)*(beam*2.6+l*tail*.55); }`); };
const patch = new THREE.Mesh(new THREE.PlaneGeometry(pitW, pitD).rotateX(-PI / 2), patchMat); patch.position.set(pitCx, 0, pitCz); patch.receiveShadow = true; scene.add(patch);
const pit = new THREE.Group(); scene.add(pit);
{ const soil = canvasTex(512, 256, (g, w, h) => { const c = ['#4a3a26', '#5d482e', '#6e5536', '#5b4a35']; c.forEach((q, i) => { g.fillStyle = q; g.fillRect(0, i * 64, w, 65); });
    for (let i = 0; i < 2600; i++) { const v = 50 + rand() * 90; g.fillStyle = `rgba(${v + 20},${v},${v * .7},.4)`; g.beginPath(); g.ellipse(rand() * w, rand() * h, 1 + rand() * 5, 1 + rand() * 3, 0, 0, 7); g.fill(); } }, 5, 1);
  const wall = std({ map: soil, roughness: 1, side: THREE.DoubleSide, emissive: 0x2b1d0c, emissiveIntensity: .8 });
  const a = (w, x, z, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 11), wall); m.position.set(x, -5.52, z); m.rotation.y = r; pit.add(m); };
  a(pitW, 0, PIT.z0 + .02, 0); a(pitW, 0, PIT.z1 - .02, PI); a(pitD, PIT.x0 + .02, pitCz, PI / 2); a(pitD, PIT.x1 - .02, pitCz, -PI / 2);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(pitW, pitD).rotateX(-PI / 2), wall); f.position.set(0, -11, pitCz); pit.add(f);
  const frost = new THREE.Mesh(new THREE.PlaneGeometry(pitW, pitD).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x58b7ff, transparent: true, opacity: .12, side: THREE.DoubleSide, depthWrite: false })); frost.position.set(0, -3, pitCz); pit.add(frost); }

/* mountains */
{ const mk = (z, amp, seed, base, w) => {
    const g = new THREE.PlaneGeometry(w, 420, 170, 34).rotateX(-PI / 2), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), zz = p.getZ(i), k = sm(1 - Math.abs(zz) / 210);
      let r = 0, a = .55, f = .0042; for (let o = 0; o < 5; o++) { r += a * (1 - Math.abs(2 * vnoise(x * f + seed + o * 7, zz * f + seed) - 1)); a *= .5; f *= 2.1; }
      const y = k * amp * Math.pow(r, 1.7) * (.72 + .5 * vnoise(x * .0024 + seed, 1)); p.setY(i, y + base); }
    g.computeVertexNormals(); const n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) - base, sn = sm((y - amp * .36 + (vnoise(p.getX(i) * .05, p.getZ(i) * .05) - .5) * 40) / 26) * sm((n.getY(i) - .42) / .2), tr = sm((amp * .3 - y) / 40);
      c.set('#5d5a5e').lerp(new THREE.Color('#2c3a2b'), tr).lerp(new THREE.Color('#f2f5fb'), sn); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); const m = new THREE.Mesh(g, std({ vertexColors: true, roughness: 1 })); m.position.z = z; scene.add(m); };
  mk(-430, 175, 3.1, -14, 1500); mk(-780, 370, 11.7, -20, 2300); }

/* pines */
{ const parts = [], col = (g, a, b) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), A = new THREE.Color(a), B = new THREE.Color(b), q = new THREE.Color(); g.computeBoundingBox(); const y0 = g.boundingBox.min.y, h = g.boundingBox.max.y - y0; for (let i = 0; i < p.count; i++) { q.lerpColors(A, B, (p.getY(i) - y0) / h * .5 + rand() * .3); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g.index ? g.toNonIndexed() : g; };
  parts.push(col(new THREE.CylinderGeometry(.35, .6, 5, 6).translate(0, 2.5, 0), '#3a2a1c', '#5a4430'));
  for (let k = 0; k < 7; k++) { const r = 5.2 * (1 - k / 7.6), g = new THREE.ConeGeometry(r, 5.6, 9, 1, true).translate(0, 5 + k * 3.1, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 4 + k * 3.1) { const j = i % 2 ? .8 : 1.12; p.setX(i, p.getX(i) * j); p.setZ(i, p.getZ(i) * j); p.setY(i, p.getY(i) - (i % 2 ? 0 : .7)); } g.computeVertexNormals(); parts.push(col(g, '#1a2c1e', '#41603a')); }
  const g = mergeGeometries(parts), spots = [];
  while (spots.length < 340) { const x = (rand() - .5) * 460, z = -rand() * 250 + 60, r = Math.hypot(x, z); if (Math.abs(x) < 80 && z > -52) continue; if (z > 4 && Math.abs(x) < 104) continue; if (r > 260) continue;
    const k = sm((Math.hypot(x * .8, z - 5) - 78) / 130); spots.push([x, -.02 + k * ((fbm(x * .012 + 5, z * .012 + 3) - .36) * 70 * (z < 0 ? 1.25 : .5)) - 1, z]); }
  const near = spots.filter(s => Math.hypot(s[0], s[2]) < 95), far = spots.filter(s => Math.hypot(s[0], s[2]) >= 95), mat = std({ vertexColors: true, roughness: 1, side: THREE.DoubleSide });
  [near, far].forEach((L, k) => { const m = new THREE.InstancedMesh(g, mat, L.length); L.forEach((s, i) => { const h = .75 + rand() * .95; m.setMatrixAt(i, _m.compose(_p.set(...s), _q.setFromEuler(_e.set(0, rand() * 6, 0)), _s.set(h * (.8 + rand() * .3), h * (.95 + rand() * .4), h * .9))); }); m.castShadow = !k; m.frustumCulled = false; scene.add(m); }); }
/* boulders + ornamental grass at the pad */
{ const L = [[-68, 3, 2.6], [-71, 9, 1.7], [-66.5, -1, 1.3], [66, -14, 2], [69, -9, 1.3], [-74, 17, 1.9], [-70, 24, 1.2], [64, -8, 1]], g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = .8 + hash(Math.round(p.getX(i) * 50), Math.round(p.getY(i) * 50 + p.getZ(i) * 90)) * .4; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .75, p.getZ(i) * k); } g.computeVertexNormals();
  const m = new THREE.InstancedMesh(g, std({ color: 0x7b756c, roughness: .95, flatShading: true }), L.length); L.forEach((b, i) => m.setMatrixAt(i, _m.compose(_p.set(b[0], b[2] * .3, b[1]), _q.setFromEuler(_e.set(0, i, 0)), _s.setScalar(b[2])))); m.castShadow = m.receiveShadow = true; scene.add(m); }

/* ---------- house: black board & batten, stone base, gabled glass great room ---------- */
const house = new THREE.Group(); house.position.y = LIFT; scene.add(house);
const H = { siding: std({ color: 0x1b1c1f, roughness: .72 }), trim: std({ color: 0x0c0d0f, roughness: .5, metalness: .3 }), roof: std({ color: 0x17191c, metalness: .65, roughness: .42 }),
  glass: std({ color: 0x1c2730, metalness: .9, roughness: .06, transparent: true, opacity: .34 }), room: new THREE.MeshBasicMaterial({ color: 0xffb066 }), lamp: new THREE.MeshBasicMaterial({ color: 0xffd9a0 }), cedar: std({ map: TX.cedar, roughness: .6 }) };
const stoneMat = (rx, ry) => { const t = TX.stone.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return std({ map: t, bumpMap: t, bumpScale: 1.4, roughness: .95 }); };
const box = (w, h, d, x, y, z, m, par = house, sh = true) => { const b = new THREE.Mesh(boxG, m); b.scale.set(w, h, d); b.position.set(x, y, z); b.castShadow = sh; b.receiveShadow = true; par.add(b); return b; };
const battens = [], bat = (x, y0, y1, z = .05) => battens.push([x, (y0 + y1) / 2, z, y1 - y0]);
{
  /* stone base */
  box(72, 5.3 + LIFT, 26, 0, 2.65 - LIFT / 2, -13.02, stoneMat(11, 1.8)); box(72.4, .22, 26.3, 0, 5.36, -13.02, H.trim);
  /* great room gable: x -12..12, eave 20, ridge 32 */
  const EV = 20, RG = 32, GW = 10, pit = (RG - EV) / 12, gl = [[-GW, 6.12], [GW, 6.12], [GW, 19.4], [0, 29.4], [-GW, 19.4]];
  const sh = new THREE.Shape([[-12, 5.4], [12, 5.4], [12, EV], [0, RG], [-12, EV]].map(a => new THREE.Vector2(...a)));
  sh.holes.push(new THREE.Path([...gl].reverse().map(a => new THREE.Vector2(...a))));
  const gw = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .8, bevelEnabled: false }), H.siding); gw.position.z = -.7; gw.castShadow = gw.receiveShadow = true; house.add(gw);
  const glass = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(gl.map(a => new THREE.Vector2(...a)))), H.glass); glass.position.z = -.3; house.add(glass);
  for (const x of [-10, -6, -2, 2, 6, 10]) { const t = 29.4 - Math.abs(x); box(.28, t - 6.1, .36, x, (t + 6.1) / 2, -.28, H.trim); }
  for (const [y, h] of [[14.4, .4], [6.2, .3], [19.4, .3]]) box(20, h, .4, 0, y, -.28, H.trim);
  const sl = Math.atan(pit), run = 14.6, rl = run / Math.cos(sl), D0 = 33;
  const cedarT = (rx, ry) => { const t = TX.cedar.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return std({ map: t, roughness: .6, side: THREE.DoubleSide }); };
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(0, RG + .45, -11.5); g.rotation.z = -s * sl; house.add(g); const sb = (w, h, d, x, y, z, m) => box(w, h, d, x, y, z, m, g);
    sb(rl, .32, D0, s * rl / 2, 0, 0, H.roof); const c = new THREE.Mesh(new THREE.PlaneGeometry(rl - .3, 4.4).rotateX(PI / 2), cedarT(3, 1)); c.position.set(s * rl / 2, -.18, 14.1); c.receiveShadow = true; g.add(c);
    sb(rl + .2, .75, .3, s * rl / 2, -.1, 16.5, H.trim); for (let k = 0; k < 13; k++) sb(.09, .22, D0, s * (.8 + k * 1.55), .2, 0, H.trim); }
  /* interior */
  const room = new THREE.Mesh((() => { const s = new THREE.Shape([[-11.4, -11], [11.4, -11], [11.4, 3], [0, 14.2], [-11.4, 3]].map(a => new THREE.Vector2(...a))); return new THREE.ExtrudeGeometry(s, { depth: 18, bevelEnabled: false }).translate(0, 0, -9); })(), new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true }));
  { const p = room.geometry.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = p.getY(i) > 5 ? .5 : p.getZ(i) < 0 ? 1.05 : .72; c.set([1 * k, .62 * k, .3 * k], i * 3); } room.geometry.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  room.position.set(0, 17, -9.8); house.add(room); H.roomMesh = room;
  const dk = new THREE.MeshBasicMaterial({ color: 0x2a1a0e }); H.dk = dk; const inn = (w, h, d, x, y, z, m = dk) => box(w, h, d, x, y, z, m, house, false);
  inn(7, 21, 1.6, 0, 16.5, -17.6); H.fire = inn(4.2, 1, .2, 0, 8.6, -16.7, H.lamp); inn(7.6, .4, 2.2, 0, 11, -17); inn(7, 1.9, 3, -5.6, 7.1, -9); inn(.9, 2.8, 3, -8.8, 7.5, -9); inn(6, 1.9, 3, 6, 7.1, -9); inn(1, 2.8, 3, 9, 7.5, -9);
  for (const [x, y] of [[-3.4, 17.5], [0, 19.4], [3.4, 17.5]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(.62, 16, 12), H.lamp); s.position.set(x, y, -7); house.add(s); inn(.04, 28 - y, .04, x, (28 + y) / 2, -7); }
  /* wings, mirrored: sliders out to the pergola and the roof cover */
  for (const s of [-1, 1]) { const LW = (x0, x1, y0, y1) => box(x1 - x0, y1 - y0, .7, s * (x0 + x1) / 2, (y0 + y1) / 2, -.35, H.siding);
    LW(12, 18.6, 5.4, 17); LW(18.6, 30.6, 14.2, 17); LW(18.6, 30.6, 5.4, 6.12); LW(30.6, 36, 5.4, 17); for (let x = 12.5; x < 36; x += 1) x > 18.4 && x < 30.8 ? bat(s * x, 14.3, 17) : bat(s * x, 5.5, 17);
    box(.7, 11.6, 25, s * 36, 11.2, -13, H.siding); box(24, 11.6, .7, s * 24, 11.2, -25.6, H.siding);
    const r = new THREE.Mesh(new THREE.PlaneGeometry(12.4, 8.2), H.room); r.position.set(s * 24.6, 10.2, -6); house.add(r); inn(4, 5.6, .4, s * 21.6, 8.9, -5.6); inn(5, 2.4, .6, s * 27.6, 7.3, -5); inn(12.6, .3, 6, s * 24.6, 14.3, -3, H.room);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(12, 8.1), H.glass); g.position.set(s * 24.6, 10.15, -.3); house.add(g); for (const x of [18.6, 22.6, 26.6, 30.6]) box(.26, 8.1, .3, s * x, 10.15, -.24, H.trim); for (const [y, h] of [[14.2, .3], [6.2, .22]]) box(12.2, h, .34, s * 24.6, y, -.24, H.trim);
    for (const q of [-1, 1]) { const f = box(26, .3, 16.2, s * 24.6, 19.85, -13 + q * 7.1, H.roof); f.rotation.x = q * .38; for (let x = 12.6; x < 37.4; x += 1.5) { const m = box(.09, .2, 16.2, s * x, 20.05, -13 + q * 7.1, H.trim); m.rotation.x = q * .38; } }
    const t = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[-14, 17], [14, 17], [0, 22.6]].map(a => new THREE.Vector2(...a)))), H.siding.clone()); t.material.side = THREE.DoubleSide; t.rotation.y = -PI / 2; t.position.set(s * 36.3, 0, -13); house.add(t); }
  /* sliders out to each wing, rim band on the sides, walk-out lower level */
  for (const s of [-1, 1]) { const g = inn(.1, 8, 9, s * 36.37, 10.2, -12, H.room); g.castShadow = false; box(.12, 8, 9, s * 36.42, 10.2, -12, H.glass, house, false); for (const z of [-16.5, -12, -7.5]) box(.2, 8.2, .28, s * 36.44, 10.2, z, H.trim); for (const y of [6.2, 14.2]) box(.2, .3, 9.2, s * 36.44, y, -12, H.trim); box(.12, .95, 26, s * 36.3, 5.55, -13, H.trim);
    for (const x of [6, 23]) { inn(8, 7, .1, s * x, 3.6 - LIFT, .0, H.room); box(8.4, 7.3, .06, s * x, 3.65 - LIFT, .05, H.glass, house, false); for (const q of [-4.1, 0, 4.1]) box(.26, 7.4, .24, s * x + q, 3.7 - LIFT, .08, H.trim); box(8.5, .34, .26, s * x, 7.4 - LIFT, .08, H.trim); } }
  /* twin stone chimneys frame the great room */
  for (const s of [-1, 1]) { box(4.2, s > 0 ? 38 : 36, 5, s * 15.2, s > 0 ? 19 : 18, -2.44, stoneMat(.9, 5)); box(4.2, LIFT, 5, s * 15.2, -LIFT / 2, -2.44, stoneMat(.9, .6)); box(4.9, .5, 5.7, s * 15.2, s > 0 ? 38.2 : 36.2, -2.44, H.trim); box(2.8, 1.4, 3.2, s * 15.2, s > 0 ? 39 : 37, -2.44, H.trim); }
  /* smooth black rim band where the ledger lands */
  box(72, .95, .16, 0, 5.55, .0, H.trim);
  const bm = new THREE.InstancedMesh(boxG, H.siding, battens.length); battens.forEach((b, i) => bm.setMatrixAt(i, _m.compose(_p.set(b[0], b[1], b[2]), _q.identity(), _s.set(.13, b[3], .1)))); bm.castShadow = true; house.add(bm);
  /* wall sconces */
  H.sconce = []; for (const x of [-32.4, -11, 11, 32.4]) { box(.35, 1.3, .3, x, 11.6, .2, H.trim); const s = box(.22, .5, .2, x, 11.6, .28, new THREE.MeshBasicMaterial({ color: 0xffd9a0 }), house, false); H.sconce.push(s); }
}
function houseLights(k) { const v = .045 + k * 1.08; H.room.color.setRGB(1 * v, .66 * v, .36 * v); H.lamp.color.setRGB(1.6 * v + .1, 1.15 * v + .1, .7 * v + .05); H.roomMesh.material.color.setScalar(v); H.glass.opacity = lerp(.82, .2, k); H.dk.color.setRGB(.16 * v, .1 * v, .055 * v); H.sconce.forEach(s => s.material.color.setRGB(.3 + 2 * k, .2 + 1.4 * k, .1 + .8 * k)); }
