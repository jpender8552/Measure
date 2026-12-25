"""Build gsx-deck-academy.html: one self-contained training game. The 3D world comes from ../deck-build-3d/src."""
import base64, json, re
from pathlib import Path
R = Path(__file__).parent; S = R / 'src'; D = R.parent / 'deck-build-3d' / 'src'
rd = lambda p: p.read_text()
tex = {n: 'data:image/jpeg;base64,' + base64.b64encode((D / 'tex' / f'{f}.jpg').read_bytes()).decode() for f, n in {'weathered-teak': 'Weathered Teak', 'dark-hickory': 'Dark Hickory'}.items()}
logo = re.sub(r'<\?xml.*?\?>\s*|data-name="[^"]*"|\sid="Layer[^"]*"', '', rd(D / 'logo.svg'))
story = rd(D / 'main.js').split('/* state */')[0]                       # step list, times, camera moves: one source for both pages
world = '\n'.join([*(rd(D / f) for f in ['prelude.js', 'core.js', 'world.js', 'deck.js', 'robots.js']), story, rd(S / 'stage.js')])
logo_uri = 'data:image/svg+xml;base64,' + base64.b64encode(logo.replace('<svg ', '<svg width="1450" height="545" ', 1).encode()).decode()
for mark, code in (('/* board colours */', 'const TEXDATA = ' + json.dumps(tex) + ';'), ('/* brand art */', f'const LOGOURI = "{logo_uri}";')):
    assert world.count(mark) == 1, mark; world = world.replace(mark, code)
content = sorted((S / 'content').glob('*.js'))
game = '\n'.join(rd(f) for f in [S / 'robots2d.js', S / 'figs.js', S / 'kit.js', *content, S / 'engine.js'])
assert '</script' not in game + world
h = rd(S / 'index.html')
for i in ('LOGO',):
    h = h.replace(f'%%{i}%%', logo.replace('linear-gradient)', f'{i})').replace('id="linear-gradient"', f'id="{i}"').replace('cls-', i + '-').replace('<svg ', '<svg role="img" aria-label="GS Exterior Experts" ', 1))
h = h.replace('%%GAME%%', game).replace('%%WORLD%%', world); assert '%%' not in h.replace('100%%', '')
(R / 'gsx-deck-academy.html').write_text(h); print(len(h) // 1024, 'KB')
