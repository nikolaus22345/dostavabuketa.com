# Slike za rezultate pretrage i dijeljenje: python3 scripts/seo_slike.py (treba Pillow). Izvor su fotografije iz public/foto/primjer.
from PIL import Image, ImageOps; import glob, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public'); O = R + '/foto/seo'; os.makedirs(O, exist_ok=True)
for f in sorted(glob.glob(R + '/foto/primjer/*-960.webp') + glob.glob(R + '/foto/primjer/naslovna-1200.webp')):
    n = os.path.basename(f).rsplit('-', 1)[0]; im = Image.open(f).convert('RGB')
    for k, s in {'1x1': (1200, 1200), '4x3': (1200, 900), 'og': (1200, 630)}.items():
        ImageOps.fit(im, s, Image.LANCZOS, centering=(.5, .45)).save(f'{O}/{n}-{k}.jpg', quality=78, optimize=True, progressive=True)
