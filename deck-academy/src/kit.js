/* ---------- content kit. First option is the right one; the game shuffles ---------- */
const CH = [];
const q = (t, a, w, x = {}) => ({ k: 'mc', t, a, w, ...x });                              // pick one
const ms = (t, yes, no, w, x = {}) => ({ k: 'ms', t, yes, no, w, ...x });                 // pick all that apply
const num = (gen, x = {}) => ({ k: 'num', gen, ...x });                                   // () => [question, answer, tolerance, unit, why]
const ord = (t, s, w, x = {}) => ({ k: 'ord', t, s, w, ...x });                           // tap in order
const pic = (t, good, bad, w, x = {}) => ({ k: 'pic', t, good, bad, w, ...x });           // two drawings, pick the right one
const L = (t, how, why, skip, fig, at, x = {}) => ({ k: 'L', t, how, why, skip, fig, at, ...x });
const sortT = (t, bins, items, x = {}) => ({ k: 'sort', t, bins, items, ...x });
const dialT = (t, o) => ({ k: 'dial', t, ...o });
const findT = (t, o) => ({ k: 'find', t, ...o });                                         // markers on the live 3D deck
const defT = (t, o) => ({ k: 'def', t, ...o });                                           // markers on a drawing: which ones are wrong
const drill = (t, n, pass, gens, x = {}) => ({ k: 'drill', t, n, pass, gens, ...x });
const pick = (a) => a[Math.random() * a.length | 0], ri = (a, b) => a + (Math.random() * (b - a + 1) | 0);
const fr = (v) => { let w = Math.floor(v + 1e-9), n = Math.round((v - w) * 16); if (n === 16) { w++; n = 0; } if (!n) return `${w}`; let d = 16; while (n % 2 === 0) { n /= 2; d /= 2; } return (w ? w + '-' : '') + `${n}/${d}`; };
const ftin = (v) => { let f = Math.floor(v), i = Math.round((v - f) * 12); if (i === 12) { f++; i = 0; } return `${f} ft${i ? ' ' + i + ' in' : ''}`; };
