/* node render.js <three package dir> <out dir> [frame,frame,...]   renders the video in pieces, or single stills when frames are listed */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
(async () => { const [three, out, list] = process.argv.slice(2);
  const src = fs.readFileSync(path.join(__dirname, '../gsx-steel-deck-build.html'), 'utf8'), hook = 'window.deckAPI = {'; if (src.split(hook).length !== 2) throw Error('hook');
  const page0 = src.replace(hook, () => fs.readFileSync(path.join(__dirname, 'overlay.js'), 'utf8') + hook).replace('</head>', () => '<style>header,#panel,#bar{visibility:hidden}#panel{width:0!important;padding:0!important;overflow:hidden!important}#bar{left:0!important;height:112px;padding:0!important;overflow:hidden}.tag{font-size:17px!important;line-height:1.3!important}</style></head>');
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await (await br.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 })).newPage();
  pg.on('pageerror', e => { console.log('ERR', e.message); process.exit(1); }); await pg.addInitScript(() => { window.__hold = true; });
  await pg.route('http://vid.local/', r => r.fulfill({ body: page0, contentType: 'text/html' }));
  await pg.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ path: path.join(three, r.request().url().split('three@0.170.0/')[1]), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await pg.goto('http://vid.local/'); await pg.waitForSelector('body.ready', { timeout: 90000, state: 'attached' }); await pg.waitForTimeout(1200); const info = await pg.evaluate(() => VID.init()); console.log(JSON.stringify(info));
  if (list) { for (const n of list.split(',').map(Number)) { const t = Date.now(); fs.writeFileSync(path.join(out, `v_${n}.jpg`), Buffer.from(await pg.evaluate(n => VID.shot(n), n), 'base64')); console.log(n, Date.now() - t, 'ms'); } await br.close(); return; }
  /* several copies can run at once: each claims the next free 240-frame piece, so a stopped render picks up where it left off */
  const SEG = 240, t0 = Date.now(); fs.mkdirSync(out, { recursive: true });
  for (let k = 0; k * SEG < info.frames; k++) { const f = path.join(out, `seg_${String(k).padStart(3, '0')}`); if (fs.existsSync(f + '.mp4')) continue; try { fs.mkdirSync(f + '.lock'); } catch { continue; }
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-vf', 'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '13', '-threads', '1', '-color_range', 'tv', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', f + '.part.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let n = k * SEG; n < Math.min((k + 1) * SEG, info.frames); n++) { const buf = Buffer.from(await pg.evaluate(n => VID.shot(n), n), 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); fs.renameSync(f + '.part.mp4', f + '.mp4'); console.log(path.basename(f), Math.round((Date.now() - t0) / 1000) + 's'); }
  await br.close(); })();
