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
  const robot = line(d.website, 200) || !(Number(d.t) >= 3) ? 'Maybe spam: ' : '';
  const rows = [['Name', a.name], ['Company', a.company], ['Who', a.who], ['Yearly sales', a.sales], ['Email', a.email], ['Phone', a.phone]].filter(r => r[1]);
  const mail = {
    to: env.TO,
    from: { email: env.FROM || 'website@penderconsultinggroup.com', name: 'PCG website' },
    replyTo: { email: a.email, name: a.name },
    subject: line(robot + [a.company || a.name, a.who, a.sales].filter(Boolean).join(', '), 180),
    text: rows.map(r => r[0] + ': ' + r[1]).join('\n') + (a.want ? '\n\n' + a.want : '') + '\n\nAnswer this email and it goes straight to ' + a.name + '.',
  };
  try { await env.EMAIL.send(mail); return say(200, { ok: true }); }
  catch (e) { console.error('the form could not send:', e && (e.code || ''), e && e.message); return say(502, { ok: false }); }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    return url.pathname.replace(/\/$/, '') === '/api/contact' ? contact(req, env, url) : env.ASSETS.fetch(req);
  },
};
