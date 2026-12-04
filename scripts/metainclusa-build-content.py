"""Turns [[fig:name|alt|caption]] markers in MetaInclusa tutorial drafts into <figure> HTML with the
image's real width and height (prevents layout shift) and lazy loading.
Usage: python3 scripts/metainclusa-build-content.py <drafts folder> content/metainclusa"""
import re, sys, pathlib
from PIL import Image

src, dst = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
img_dir = pathlib.Path('public/uploads/images/metainclusa')
pat = re.compile(r'\[\[fig:([^|\]]+)\|([^|\]]+)\|([^\]]+)\]\]')

def figure(m):
    name, alt, cap = m.group(1).strip(), m.group(2).strip(), m.group(3).strip()
    f = img_dir / f'{name}.webp'
    w, h = Image.open(f).size
    return (f'<figure><img src="/uploads/images/metainclusa/{name}.webp" alt="{alt}" width="{w}" height="{h}" '
            f'loading="lazy" decoding="async" /><figcaption>{cap}</figcaption></figure>')

for p in sorted(src.glob('*.md')):
    text = pat.sub(figure, p.read_text(encoding='utf-8'))
    (dst / p.name).write_text(text, encoding='utf-8')
    print('ok', p.name)
