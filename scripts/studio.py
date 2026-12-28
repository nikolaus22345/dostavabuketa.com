# Slike u jedinstvenom stilu: python3 scripts/studio.py <ime> <izvornik.jpg> [blize] (treba Pillow >= 11).
# "blize" izreže rub kad je buket u kadru manji nego na ostalim slikama.
# Sprema web veličine u public/foto/studio i slike za tražilice u public/foto/seo. Build sam prepoznaje koje slike postoje.
import os, sys
from PIL import Image, ImageOps
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'foto')
# Google Merchant traži oznaku da je sliku izradila umjetna inteligencija (IPTC DigitalSourceType).
XMP = b'<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"/></rdf:RDF></x:xmpmeta>'
ime, izvor = sys.argv[1:3]
blize = 'blize' in sys.argv[3:]
im = ImageOps.exif_transpose(Image.open(izvor)).convert('RGB')
if blize:
    w, h = im.size
    im = im.crop((round(w * .05), round(h * .09), round(w * .95), round(h * .99)))
os.makedirs(R + '/studio', exist_ok=True)
def spremi(size, path, c, **k):
    ImageOps.fit(im, size, Image.LANCZOS, centering=c).save(f'{R}/{path}', xmp=XMP, **k)
if ime == 'naslovna':
    for w in (640, 780, 1200): spremi((w, w), f'studio/naslovna-{w}.webp', (.5, .22), quality=76, method=6)
else:
    for w in (480, 960): spremi((w, w * 5 // 4), f'studio/{ime}-{w}.webp', (.5, .5), quality=78, method=6)
for k, s in {'1x1': (1200, 1200), '4x3': (1200, 900), 'og': (1200, 630)}.items():
    spremi(s, f'seo/studio-{ime}-{k}.jpg', (.5, .3 if k == '1x1' else .18 if blize else .24), quality=80, optimize=True, progressive=True)
