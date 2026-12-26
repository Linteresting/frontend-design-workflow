"""Render a private reference and direction board with local raster images only."""
import argparse
import base64
import html
import json
from pathlib import Path

KINDS = {
    'reference': ('source', 'observed', 'adapt', 'limit', 'check'),
    'option': ('structure', 'benefit', 'cost', 'check'),
    'result': ('observed', 'remaining', 'check'),
}
LABELS = dict(source='Source', observed='Observed', adapt='Transfer', limit='Limit',
              check='Test', structure='Structure', benefit='Benefit', cost='Cost',
              remaining='Remaining risk', evidence='Evidence', state='Matched state')


def field(obj, key):
    value = obj.get(key)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f'Expected nonempty {key}')
    return value.strip()


def unique_key(pairs):
    obj = {}
    for k, v in pairs:
        if k in obj:
            raise ValueError(f'Duplicate key {k}')
        obj[k] = v
    return obj


def picture(root, relative):
    path = (root / relative).resolve(strict=True)
    if Path(relative).is_absolute() or not path.is_relative_to(root) or not path.is_file():
        raise ValueError('Images must be local files under the manifest directory')
    if path.stat().st_size > 12 * 1024 * 1024:
        raise ValueError('Image exceeds 12 MiB')
    raw = path.read_bytes()
    if raw.startswith(b'\x89PNG\r\n\x1a\n'):
        ext = 'png'
    elif raw.startswith(b'\xff\xd8\xff'):
        ext = 'jpeg'
    elif raw.startswith(b'RIFF') and raw[8:12] == b'WEBP':
        ext = 'webp'
    else:
        raise ValueError('Use a PNG, JPEG or WebP capture')
    return f'data:image/{ext};base64,' + base64.b64encode(raw).decode('ascii')


def build(path):
    path = Path(path).resolve()
    if path.stat().st_size > 512 * 1024:
        raise ValueError('Manifest too large')
    spec = json.loads(path.read_text(encoding='utf8'), object_pairs_hook=unique_key)
    if not isinstance(spec, dict):
        raise ValueError('Expected a manifest object')
    task = html.escape(field(spec, 'task'))
    cards = spec.get('cards')
    if not isinstance(cards, list) or not 1 <= len(cards) <= 24:
        raise ValueError('Supply 1 to 24 cards')
    out, variants, names = [], set(), set()
    total = 0
    for n, card in enumerate(cards):
        if not isinstance(card, dict):
            raise ValueError('Expected a card object')
        kind = field(card, 'kind')
        title = field(card, 'name')
        if kind not in KINDS or (kind, title) in names:
            raise ValueError('Unknown kind or duplicate name within section')
        names.add((kind, title))
        keys = KINDS[kind]
        if kind == 'reference':
            evidence = field(card, 'evidence')
            if evidence not in ('operated', 'screenshot', 'documentation', 'local'):
                raise ValueError('Unknown reference evidence type')
            keys = ('evidence',) + keys
        if kind == 'option':
            signature = field(card, 'structure').casefold()
            if signature in variants:
                raise ValueError('Describe a distinct structure for each option')
            variants.add(signature)
        optional = kind == 'reference' and card['evidence'] == 'documentation'
        if kind in ('option', 'result'):
            keys = ('state',) + keys
        details = ''.join(f'<dt>{LABELS[k]}</dt><dd>{html.escape(field(card,k))}</dd>' for k in keys)
        name = html.escape(title)
        if optional and 'image' not in card:
            media = '<p class="placeholder">Text evidence only</p>'
        else:
            data = picture(path.parent, field(card, 'image'))
            total += len(data)
            if total > 80 * 1024 * 1024:
                raise ValueError('Split the board into smaller files')
            media = f'<div class="window"><button class="frame" aria-label="Inspect {name}"><img src="{data}" alt="{name}"></button></div>'
        out.append(f'<article data-kind="{kind}"><h2><em>{n+1:02} / {kind}</em>{name}</h2>{media}<dl>{details}</dl></article>')
    if variants:
        states = {field(c, 'state') for c in cards if c['kind'] == 'option'}
        if len(variants) < 2 or len(states) != 1:
            raise ValueError('Use at least two options with the same fixture, state and viewport')
    decision = ''
    if 'decision' in spec:
        decision = '<footer>' + html.escape(field(spec, 'decision')) + '</footer>'
    return HEADER + '<h1>' + task + '</h1>' + CONTROLS + ''.join(out) + '</main>' + decision + SCRIPT


HEADER = """<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Visual review · local board</title><style>
*{box-sizing:border-box}body{margin:0;padding:2vw 3vw;background:#eff2f1;color:#142f34;font:15px/1.5 system-ui,sans-serif}
h1{font-size:clamp(21px,2.3vw,34px);margin:12px 0;overflow-wrap:anywhere}nav{display:flex;gap:6px;flex-wrap:wrap;padding:10px 0 18px}
button,select{border:1px solid #c2d2cf;background:white;border-radius:6px;color:inherit;padding:7px 12px;font:inherit;cursor:pointer}
button[aria-pressed=true]{color:white;background:#126053}button:focus-visible,select:focus-visible{outline:3px solid #247ded}
main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;align-items:start}
main.small{grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))}
article,footer{background:white;border:1px solid #d9dfdd;border-radius:10px;overflow:hidden;overflow-wrap:anywhere}
h2{font-size:17px;margin:14px 16px}em{font:12px monospace;display:block;text-transform:uppercase;letter-spacing:1px;color:#486467}
.frame{position:relative;background:none;padding:0;cursor:zoom-in;border:0;display:block;width:100%}
img{width:100%;height:auto;display:block}.mono img{filter:grayscale(100%)}
.window{overflow:auto;max-height:72vh}.native .frame,.native img{width:auto;max-width:none}
.grid .frame:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(#ef3d5e35 1px,transparent 1px),linear-gradient(90deg,#ef3d5e35 1px,transparent 1px);background-size:16px 16px}
dl{margin:16px;display:grid;grid-template-columns:auto 1fr;gap:6px 12px}dt{font-weight:600}dd{margin:0;min-width:0}
footer,.placeholder{padding:16px;margin:18px 0}.clean dl,.clean footer{display:none}
dialog{padding:0;border:none;max-width:96vw;max-height:94vh}dialog::backdrop{background:#0d212dd9}
dialog form{position:sticky;left:0;top:0;background:white;display:flex;gap:8px;padding:8px;z-index:1;width:max-content}
dialog .frame{cursor:zoom-out}dialog img{width:auto}
@media(max-width:750px){main{grid-template-columns:minmax(0,1fr)}nav{font-size:13px}button{padding:7px}}
</style><body>"""


CONTROLS = """<nav aria-label="Review tools"><select aria-label="Show section" id="kind"><option value="">All</option>
<option value="reference">References</option><option value="option">Directions</option><option value="result">Renders</option></select>
<button data-mode="small" aria-pressed="false">Thumbnails</button><button data-mode="clean" aria-pressed="false">Hide notes</button>
<button data-mode="mono" aria-pressed="false">Grayscale</button><button data-mode="grid" aria-pressed="false">16px grid</button>
<button data-mode="native" aria-pressed="false">1:1 pixels</button></nav><main>"""

SCRIPT = """<dialog><form method="dialog"><button>Close</button><button type="button" id="zoom">2×</button></form>
<button class="frame" aria-label="Close detail"><img alt=""></button></dialog>
<script>
const q=s=>document.querySelector(s),dlg=q('dialog'),detail=q('dialog img');

q('#kind').onchange=e=>document.querySelectorAll('article').forEach(c=>c.hidden=!!e.target.value&&e.target.value!==c.dataset.kind);
for(const btn of document.querySelectorAll('[data-mode]')){
 btn.onclick=()=>{
 const mode=btn.dataset.mode, host=mode==='small'||mode==='native'?q('main'):document.body;
 if((mode==='small'||mode==='native')&&!host.classList.contains(mode)){
  const other=mode==='small'?'native':'small';host.classList.remove(other);
  q('[data-mode='+other+']').setAttribute('aria-pressed','false')
 }
 btn.setAttribute('aria-pressed',String(host.classList.toggle(mode)));
 }
}
for(const btn of document.querySelectorAll('main .frame')){
 const img=btn.firstElementChild;
 function broken(){btn.replaceWith(document.createTextNode('Image could not be decoded'))}
 img.onerror=broken;
 if(img.complete&&!img.naturalWidth)broken();
 btn.onclick=()=>{detail.alt=img.alt;detail.src=img.src;detail.style.width=img.naturalWidth+'px';q('#zoom').textContent='2×';dlg.showModal();dlg.scrollTo(0,0)}
}
q('#zoom').onclick=e=>{const double=e.target.textContent==='2×';detail.style.width=detail.naturalWidth*(double?2:1)+'px';e.target.textContent=double?'1×':'2×'}
q('dialog .frame').onclick=()=>dlg.close();
</script></body></html>"""


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('manifest', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    try:
        document = build(args.manifest)
        with args.output.open('x', encoding='utf8') as f:
            f.write(document)
    except (ValueError, OSError, RecursionError) as exc:
        parser.error(str(exc))
