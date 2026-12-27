// penderconsultinggroup.com: the pages as they are, plus one address for the form. Every entry becomes one email to Jade.
// His inbox (TO) is set in the Cloudflare dashboard, never here, because this repository is public.
const MOST = { who: 60, sales: 40, name: 120, company: 160, email: 200, phone: 60, want: 5000 };
const say = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const line = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').trim().slice(0, max);
const text = (v, max) => String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ').trim().slice(0, max);

async function contact(req, env, url) {
  if (req.method !== 'POST') return say(405, { ok: false });
  const from = req.headers.get('origin');
  if (from && from !== url.origin) return say(403, { ok: false });
  const raw = await req.text();
  if (raw.length > 20000) return say(413, { ok: false });
  let d; try { d = JSON.parse(raw); } catch { return say(400, { ok: false }); }
  if (!d || typeof d !== 'object') return say(400, { ok: false });
  const a = {}; for (const k in MOST) a[k] = (k === 'want' ? text : line)(d[k], MOST[k]);
  if (!a.name || !/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(a.email)) return say(400, { ok: false, need: a.name ? 'email' : 'name' });
  // nothing is ever thrown away: what looks like a robot arrives too, with a word in front of the subject
  const robot = line(d.leave_empty, 200) || !(Number(d.t) >= 3) ? 'Maybe spam: ' : '';
  const rows = [['Name', a.name], ['Company', a.company], ['Who', a.who], ['Yearly sales', a.sales], ['Email', a.email], ['Phone', a.phone]].filter(r => r[1]);
  const mail = {
    to: env.TO,
    from: { email: env.FROM || 'website@penderconsultinggroup.com', name: 'PCG website' },
    replyTo: { email: a.email, name: a.name },
    subject: line(robot + [a.company || a.name, a.who, a.sales].filter(Boolean).join(', '), 180),
    text: rows.map(r => r[0] + ': ' + r[1]).join('\n') + (a.want ? '\n\n' + a.want : '') + '\n\nAnswer this email and it goes straight to ' + a.name + '.',
  };
  try { await env.EMAIL.send(mail); return say(200, { ok: true }); }
  catch (e) {
    console.error('form, first try:', e && (e.code || ''), e && e.message);
    // once more without the reply address, which is in the text anyway; if that fails too, the entry stays in the Worker's log
    try { const { replyTo, ...plain } = mail; await env.EMAIL.send(plain); return say(200, { ok: true }); }
    catch (e2) { console.error('ENTRY NOT SENT:', e2 && (e2.code || ''), e2 && e2.message, '\n' + mail.text); return say(502, { ok: false }); }
  }
}

// Safari on iPhone and iPad only plays a film when the server answers for a part of the file (206)
async function film(req, env) {
  const r = await env.ASSETS.fetch(req), h = new Headers(r.headers); h.set('accept-ranges', 'bytes');
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
  if (req.method !== 'GET' || r.status !== 200 || !m || (!m[1] && !m[2])) return new Response(r.body, { status: r.status, headers: h });
  const b = await r.arrayBuffer(), n = b.byteLength, s = m[1] ? +m[1] : Math.max(0, n - m[2]), e = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  h.delete('content-length');
  if (s > e) { h.set('content-range', 'bytes */' + n); return new Response(null, { status: 416, headers: h }); }
  h.set('content-range', 'bytes ' + s + '-' + e + '/' + n);
  return new Response(new Uint8Array(b, s, e - s + 1), { status: 206, headers: h });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.replace(/\/$/, '') === '/api/contact') return contact(req, env, url);
    return url.pathname.startsWith('/films/') ? film(req, env) : env.ASSETS.fetch(req);
  },
};
