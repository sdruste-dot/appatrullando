"""Capas ligeras del mapa (v0.18.1). A partir de ciudad.jpg y de las máscaras fondos/mapa/<barrio>.png genera:
  fondos/mapa/base.jpg          mapa entero en gris (saturación .12), con el blanco de alrededor pasado al color de papel
  fondos/mapa/<barrio>_g.webp   recorte del barrio en gris, con transparencia, ajustado a su caja
  fondos/mapa/<barrio>_c.webp   el mismo recorte a color
  fondos/mapa/<barrio>_s.webp   su silueta en sombra (lo que queda debajo cuando el barrio se eleva)
y escribe fondos/mapa/capas.json con la caja de cada barrio en píxeles del mapa.
Así el navegador no aplica filtros ni máscaras al animar: solo mueve capas y cambia opacidades."""
import json, os
import numpy as np
from PIL import Image, ImageEnhance
AQUI = os.path.dirname(os.path.abspath(__file__))
D = os.path.join(AQUI, '..', '..', 'fondos', 'mapa')
IDS = ['parque_norte', 'extrarradio', 'ribera', 'ensanche', 'barrio_nuevo', 'casco', 'comisaria']
PAPEL = (243, 239, 230)
SOMBRA = (155, 147, 131)
col = Image.open(os.path.join(AQUI, 'ciudad.jpg')).convert('RGB')
gris = ImageEnhance.Color(col).enhance(0.12)
# base: blanco exterior → papel
a = np.asarray(gris).astype(int)
blanco = (a.min(2) > 238)
from scipy import ndimage as nd
lab, n = nd.label(blanco)
borde = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
fuera = np.isin(lab, list(borde))
a[fuera] = PAPEL
Image.fromarray(a.astype(np.uint8)).save(os.path.join(D, 'base.jpg'), quality=84, optimize=True)
cajas = {}
for k in IDS:
    m = Image.open(os.path.join(D, k + '.png')).convert('L')
    bb = m.getbbox()
    x0, y0, x1, y1 = max(bb[0] - 2, 0), max(bb[1] - 2, 0), min(bb[2] + 2, m.width), min(bb[3] + 2, m.height)
    mc = m.crop((x0, y0, x1, y1))
    for suf, src in (('c', col), ('g', gris)):
        im = src.crop((x0, y0, x1, y1)).convert('RGBA'); im.putalpha(mc)
        im.save(os.path.join(D, f'{k}_{suf}.webp'), quality=82, method=6)
    sh = Image.new('RGBA', mc.size, SOMBRA + (255,)); sh.putalpha(mc)
    sh.save(os.path.join(D, f'{k}_s.webp'), quality=80, method=6)
    cajas[k] = [x0, y0, x1 - x0, y1 - y0]
json.dump(cajas, open(os.path.join(D, 'capas.json'), 'w'))
print(json.dumps(cajas))
