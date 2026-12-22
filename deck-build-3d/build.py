"""Inline src/ into one self-contained page: gsx-steel-deck-build.html (three.js comes from jsDelivr)."""
import base64, json, re
from pathlib import Path
R = Path(__file__).parent; S = R / 'src'
rd = lambda n: (S / n).read_text()
names = {'weathered-teak': 'Weathered Teak', 'cypress': 'Cypress', 'coastline': 'Coastline', 'mahogany': 'Mahogany', 'english-walnut': 'English Walnut', 'dark-hickory': 'Dark Hickory'}
tex = {n: 'data:image/jpeg;base64,' + base64.b64encode((S / 'tex' / f'{f}.jpg').read_bytes()).decode() for f, n in names.items()}
logo = re.sub(r'<\?xml.*?\?>\s*|data-name="[^"]*"|\sid="Layer[^"]*"', '', rd('logo.svg'))
js = '\n'.join(rd(f) for f in ['prelude.js', 'core.js', 'world.js', 'deck.js', 'robots.js', 'main.js'])
assert '/* board colours */' in js
js = js.replace('/* board colours */', 'const TEXDATA = ' + json.dumps(tex) + ';', 1)
logo_uri = 'data:image/svg+xml;base64,' + base64.b64encode(logo.replace('<svg ', '<svg width="1450" height="545" ', 1).encode()).decode()
js = js.replace('/* brand art */', f'const LOGOURI = "{logo_uri}";', 1); assert 'const LOGOURI' in js
h = rd('index.html').replace('%%JS%%', js)
for k in ('%%LOGO%%', '%%LOGO2%%'):
    i = k.strip('%'); h = h.replace(k, logo.replace('linear-gradient)', f'{i})').replace('id="linear-gradient"', f'id="{i}"').replace('cls-', i + '-').replace('<svg ', '<svg role="img" aria-label="GS Exterior Experts" ', 1))
(R / 'gsx-steel-deck-build.html').write_text(h); print(len(h) // 1024, 'KB')
