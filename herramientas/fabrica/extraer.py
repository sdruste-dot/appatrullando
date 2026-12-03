"""epub del BOE → texto plano, en el orden del libro. Uso: python3 -I extraer.py ley.epub ley.txt
Para un PDF: pdftotext -layout ley.pdf ley.txt (y revisar que los «Artículo N.» queden al principio de línea)."""
import zipfile, re, sys, html
z = zipfile.ZipFile(sys.argv[1])
opf = [n for n in z.namelist() if n.endswith('.opf')][0]
o = z.read(opf).decode('utf8')
ids = dict(re.findall(r'<item[^>]*id="([^"]+)"[^>]*href="([^"]+)"', o))
ids.update({a: b for b, a in re.findall(r'<item[^>]*href="([^"]+)"[^>]*id="([^"]+)"', o)})
spine = re.findall(r'<itemref[^>]*idref="([^"]+)"', o)
base = opf.rsplit('/', 1)[0] + '/' if '/' in opf else ''
out = []
for n in [base + ids[i] for i in spine if i in ids]:
    t = z.read(n).decode('utf8')
    t = re.sub(r'<(br|/p|/h\d|/div|/li)[^>]*>', '\n', t)
    t = re.sub(r'<[^>]+>', '', t)
    out.append(html.unescape(t))
txt = '\n'.join(out)
txt = re.sub(r'[ \t ]+', ' ', txt)
txt = re.sub(r'\n\s*\n+', '\n', txt)
open(sys.argv[2], 'w').write(txt)
print(len(txt), 'caracteres')
