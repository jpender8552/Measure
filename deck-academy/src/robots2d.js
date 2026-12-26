/* ---------- the crew: one robot per trade, drawn to match the 3D bots ---------- */
const CREW = {
  GUS:    { job: 'Foreman', tone: '#f3efe6', voice: 'rounded', rate: 1, pitch: .7, line: 'I run the site. Nothing goes in until you can tell me why.' },
  PLUMB:  { job: 'Layout and measure', tone: '#efe9dc', voice: 'glassy', rate: 1.05, pitch: 1.2, line: 'I see in sixteenths. It is a gift and a burden.' },
  AUGER:  { job: 'Footings', tone: '#d9c9a4', voice: 'rounded', rate: .92, pitch: .55, line: 'I like holes. Straight ones. Clean ones.' },
  DRIP:   { job: 'Water', tone: '#cdd6d2', voice: 'airy', rate: 1, pitch: 1.3, line: 'Water is patient. So am I.' },
  TIMBER: { job: 'Posts, beams and roofs', tone: '#e2cfa9', voice: 'rounded', rate: .9, pitch: .5, line: 'Every pound up here is somebody else\'s problem down there.' },
  RIVET:  { job: 'Joists and blocking', tone: '#d5d8da', voice: 'buttery', rate: 1.08, pitch: .95, line: 'If a nail hole is empty, I will know.' },
  RISER:  { job: 'Stairs', tone: '#ece7dd', voice: 'glassy', rate: 1.05, pitch: 1.05, line: 'One bad step and everybody remembers it.' },
  MITER:  { job: 'Boards and finish', tone: '#f0e4cd', voice: 'buttery', rate: 1, pitch: 1.1, line: 'They will look at my work for thirty years.' },
  TORQ:   { job: 'Rail', tone: '#c9cccd', voice: 'rounded', rate: 1.05, pitch: .8, line: 'Lean on it. Go ahead. That is what it is for.' },
  TANK:   { job: 'Kitchens, spas and big loads', tone: '#cfc6b2', voice: 'rounded', rate: .88, pitch: .4, line: 'I weigh what I weigh. So does a hot tub.' },
  VOLT:   { job: 'Lighting', tone: '#f4efdf', voice: 'airy', rate: 1.12, pitch: 1.4, line: 'Wire first. Boards second. I will not say it a third time.' },
};
const BOT = (() => { let uid = 0;
  const gold = '#d49e1b', dk = '#1b1a18', jt = '#3a3732';
  const eyes = (m) => ({
    idle: '<rect class="eye" x="41" y="48" width="13" height="7" rx="3.5"/><rect class="eye" x="66" y="48" width="13" height="7" rx="3.5"/>',
    happy: '<path d="M40 55q7-10 14 0M66 55q7-10 14 0" fill="none" stroke="#ffc94a" stroke-width="4.4" stroke-linecap="round"/>',
    oops: '<path d="M41 55l12-7M79 55l-12-7" stroke="#ff9d5c" stroke-width="4.6" stroke-linecap="round"/>',
    think: '<rect class="eye" x="41" y="50" width="13" height="4.5" rx="2.2"/><rect class="eye" x="66" y="45" width="13" height="10" rx="5"/>',
    wow: '<circle class="eye" cx="47.5" cy="51" r="6.6"/><circle class="eye" cx="72.5" cy="51" r="6.6"/>' }[m] || '');
  const mouth = (m) => m === 'oops' ? '<path d="M52 65h16" stroke="#ff9d5c" stroke-width="2.6" stroke-linecap="round"/>' : `<g class="talk" fill="#ffc94a">${[50, 54.5, 59, 63.5, 68].map((x, i) => `<rect x="${x}" y="${64 - [1, 2.2, 3, 2.2, 1][i]}" width="2.4" height="${[2, 4.4, 6, 4.4, 2][i]}" rx="1.2" style="--d:${i * .09}s"/>`).join('')}</g>`;
  const heads = {
    GUS: '<rect x="28" y="30" width="64" height="50" rx="20"/>', PLUMB: '<rect x="31" y="26" width="58" height="55" rx="26"/>', AUGER: '<path d="M30 36q0-8 8-8h44q8 0 8 8v24q0 8-6 13l-8 8H44l-8-8q-6-5-6-13z"/>', DRIP: '<path d="M60 14q31 26 31 44 0 23-31 23T29 58q0-18 31-44z"/>',
    TIMBER: '<rect x="27" y="29" width="66" height="52" rx="7"/>', RIVET: '<path d="M27 40l10-11h46l10 11v30l-10 11H37L27 70z"/>', RISER: '<path d="M29 80V38h13V28h13V18h30q6 0 6 6v50q0 6-6 6z" stroke-linejoin="round"/>', MITER: '<path d="M28 32q0-4 4-4h42l18 18v31q0 4-4 4H32q-4 0-4-4z"/>',
    TORQ: '<path d="M60 22l31 16v34L60 85 29 72V38z" stroke-linejoin="round"/>', TANK: '<rect x="20" y="32" width="80" height="49" rx="13"/>', VOLT: '<circle cx="60" cy="54" r="30"/>' };
  const kit = {
    GUS: `<path d="M27 36q2-22 33-22t33 22z" fill="${gold}"/><rect x="21" y="33" width="78" height="6" rx="3" fill="${gold}"/><path d="M53 15q7-3 14 0v19H53z" fill="#f0c04a"/><text x="60" y="30" text-anchor="middle" font-size="9.5" font-weight="900" fill="#1b1a18">GS</text>`,
    PLUMB: `<rect x="44" y="30" width="32" height="8" rx="4" fill="#d9e36a" stroke="${jt}" stroke-width="1.6"/><rect x="55" y="31.4" width="10" height="5.2" rx="2.6" fill="#f7ffd0"/><path d="M53 30v8M67 30v8" stroke="${jt}" stroke-width="1.3"/><path d="M60 26V12" stroke="${jt}" stroke-width="2.4"/><circle cx="60" cy="10" r="4" fill="${gold}"/>`,
    AUGER: `<path d="M56 28V8h8v20z" fill="${jt}"/><path d="M50 24l20-6M50 17l20-6M52 10l16-5" stroke="${gold}" stroke-width="4" stroke-linecap="round"/>`,
    DRIP: `<path d="M46 32q4-8 10-13" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".85"/><path d="M93 26q6 7 6 11a6 6 0 0 1-12 0q0-4 6-11z" fill="#8fc6d6"/>`,
    TIMBER: `<g stroke="#a67b3e" stroke-width="1.6" fill="none" opacity=".75"><path d="M31 34q28 5 58 0M31 76q30-4 58 0"/></g><rect x="36" y="18" width="48" height="12" rx="2" fill="#b98a4c"/><path d="M39 22h42M39 26h42" stroke="#8b6330" stroke-width="1.2"/>`,
    RIVET: `<g fill="${gold}">${[[38, 35], [82, 35], [33, 55], [87, 55], [38, 75], [82, 75]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8"/>`).join('')}</g><path d="M50 29v-9h20v9" fill="none" stroke="${jt}" stroke-width="4"/>`,
    RISER: `<path d="M29 38h13V28h13V18h31" fill="none" stroke="${gold}" stroke-width="4" stroke-linejoin="round"/>`,
    MITER: `<path d="M74 28l18 18" stroke="${gold}" stroke-width="4.4" stroke-linecap="round"/><path d="M86 22l6-6M91 28l7-3" stroke="${gold}" stroke-width="2.4" stroke-linecap="round"/>`,
    TORQ: `<g stroke="#8c8f90" stroke-width="2.6"><path d="M4 46h25M4 58h25M4 70h25M91 46h25M91 58h25M91 70h25"/></g><path d="M60 22l31 16v34L60 85 29 72V38z" fill="none" stroke="${gold}" stroke-width="2.4" stroke-linejoin="round"/>`,
    TANK: `<rect x="12" y="44" width="10" height="26" rx="4" fill="${jt}"/><rect x="98" y="44" width="10" height="26" rx="4" fill="${jt}"/><path d="M42 26q3-5 0-10M60 26q3-5 0-10M78 26q3-5 0-10" stroke="#c9c0ab" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`,
    VOLT: `<circle cx="60" cy="54" r="38" fill="#ffd76a" opacity=".16"/><path d="M64 6l-11 14h8l-4 11 13-15h-8z" fill="#ffc94a"/>` };
  return (n, mood = 'idle', cls = '') => { const c = CREW[n], id = 'b' + ++uid;
    return `<svg class="bot ${cls}" viewBox="0 0 120 120" role="img" aria-label="${n}, the ${c.job.toLowerCase()} robot"><defs><linearGradient id="${id}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${c.tone}"/><stop offset="1" stop-color="#9d9685"/></linearGradient></defs>
    <g class="bob"><rect x="51" y="76" width="18" height="17" rx="4" fill="${jt}"/><path d="M14 120q0-25 24-28h44q24 3 24 28z" fill="url(#${id})"/><path d="M44 92h32l-5 12H49z" fill="${jt}"/><circle cx="60" cy="109" r="4.6" fill="${gold}"/>
    <g fill="url(#${id})" stroke="#00000022">${heads[n]}</g><rect x="${n === 'TANK' ? 28 : 34}" y="41" width="${n === 'TANK' ? 64 : 52}" height="31" rx="12" fill="${dk}"/><path d="M42 44.5h22" stroke="#fff" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/>${eyes(mood)}${mouth(mood)}${kit[n]}</g></svg>`; }; })();
