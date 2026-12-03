"""Fábrica de viñetas, formato 2 (paso 0, decisión 23): sirve para cualquier ley.

Uso:
  python3 -I herramientas/fabrica/fabrica2.py CABECERA.json LEY.txt LOTE.json SALIDA/

  CABECERA.json  cabecera del DLC de la ley (ley, expediente, autoridad, bancos, tipificación); la aprueba Sergio
                 antes del primer lote y la integra la conversación principal en dlc/<ley>.json.
  LEY.txt        texto de la ley en texto plano, sacado del BOE (o del boletín de la ordenanza) con
                 herramientas/fabrica/extraer.py (epub) o con pdftotext -layout (PDF).
  LOTE.json      {"paquete","lote","condicionales":[reglas con condición], "vinetas":[...]}
  SALIDA/        aquí escribe tabla_juicios.md (para la revisión en frío de Sergio) y paquete.json.

Comprueba:
  - ids únicos y con el prefijo de la ley (salvo LOPSC, por historia);
  - que la regla existe en el texto y que la viñeta la cita;
  - que cada cita es literal (la extrae del texto: nunca se escribe a mano);
  - que lo que va entre «comillas» en el porqué está literal en sus citas;
  - que la solución usa solo opciones del expediente (o de la propia viñeta, en los pasos «vineta»);
  - 1 a 3 momentos, un dibujo por momento, elementos de dibujo y huecos que existen en el motor (vocabulario.json);
  - avisos: regla del tercio y señuelo de condición para cada regla condicional.
Sale con código 1 si hay errores."""
import json, os, re, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
VOC = json.load(open(os.path.join(AQUI, 'vocabulario.json')))
HUECOS = set(VOC['fallback']) | {t for l in VOC['lugares'].values() for t in l['huecos']}
KIT = set(VOC['kit']) | {'p', 'bocadillo'}


# ---------- texto de la ley ----------
RX_ART = re.compile(r'^Art[íi]culo\s+(\d+(?:\s?(?:bis|ter|quater))?)\s*[\.\-–—:]', re.I)


def cargar(p):
    """Devuelve {artículo: [líneas]} a partir del texto plano de la ley."""
    arts, cur = {}, None
    for l in (x.strip() for x in open(p, encoding='utf8').read().split('\n')):
        m = RX_ART.match(l)
        if m:
            cur = m.group(1).replace(' ', '')
            arts.setdefault(cur, [])
            resto = l[m.end():].strip()
            if resto:
                arts[cur].append(resto)
            continue
        if re.match(r'(CAP[ÍI]TULO|T[ÍI]TULO|Secci[óo]n|Disposici[óo]n)\b', l):
            cur = None
        if cur is not None and l:
            arts[cur].append(l)
    return arts


def ruido(l):
    return l.startswith('Téngase') or l.startswith('Se declara') or l.startswith('Asimismo, se declara')


def extraer(arts, ref, parrafos=None):
    """ref: '36' (artículo entero, sin el título) o '36.10' (apartado). parrafos: lista 1-based dentro del apartado."""
    art, _, ap = ref.partition('.')
    if art not in arts:
        raise KeyError(ref)
    L = [l for l in arts[art] if not ruido(l)]
    if not ap:
        out = L[1:] if len(L) > 1 else L  # la primera línea suele ser el título del artículo
    else:
        n, out, on = int(ap), [], False
        for l in L:
            m = re.match(r'(\d+)\.\s', l)
            if m:
                if on and int(m.group(1)) != n:
                    break
                if int(m.group(1)) == n:
                    on = True
            if on:
                out.append(l)
        if not out:
            raise KeyError(ref)
        out[0] = re.sub(r'^\d+\.\s', '', out[0])
    if parrafos:
        out = [out[i - 1] for i in parrafos]
    return ' '.join(out)


# ---------- validación ----------
def main():
    CAB, LEY, LOTE, OUT = sys.argv[1:5]
    cab = json.load(open(CAB, encoding='utf8'))
    D = json.load(open(LOTE, encoding='utf8'))
    arts = cargar(LEY)
    ley = cab['ley']['id']
    X = cab['expediente']
    err, avisos, citas, ids = [], [], {}, set()
    # Elementos de dibujo que aún no existen en el motor: se declaran en el lote y los dibuja la conversación principal.
    NUEVOS = {k['nombre']: k.get('descripcion', '') for k in D.get('kit_nuevo', [])}
    usados_nuevos = set()

    def cita(c):
        k = c['ref'] + ('#' + ','.join(map(str, c['p'])) if c.get('p') else '')
        citas[k] = extraer(arts, c['ref'], c.get('p'))
        return k

    for v in D['vinetas']:
        i = v.get('id', '?')
        if i in ids:
            err.append(f'{i}: id repetido')
        ids.add(i)
        if ley != 'lopsc' and not i.upper().startswith(cab.get('prefijo', ley).upper() + '-') and not i.upper().startswith('S-' + cab.get('prefijo', ley).upper()):
            err.append(f'{i}: el id debe empezar por «{cab.get("prefijo", ley).upper()}-» (o «S-{cab.get("prefijo", ley).upper()}» si es señuelo)')
        try:
            extraer(arts, v['regla'])
        except KeyError:
            err.append(f'{i}: la regla {v["regla"]} no está en el texto de la ley')
        try:
            v['_c'] = [cita(c) for c in v.get('citas', [])]
        except KeyError as e:
            err.append(f'{i}: cita a un precepto que no está en el texto ({e})')
            v['_c'] = []
        if v['regla'] not in [c['ref'] for c in v.get('citas', [])] and v['regla'].split('.')[0] not in [c['ref'] for c in v.get('citas', [])]:
            err.append(f'{i}: no cita su propia regla')
        s = v.get('sol', {})
        if v.get('tipo') == 'senuelo':
            if not s.get('senuelo'):
                err.append(f'{i}: un señuelo lleva "sol":{{"senuelo":true}}')
        elif v.get('tipo') == 'hallazgo':
            via = s.get('via')
            if via not in X['via']['ops']:
                err.append(f'{i}: vía «{via}» no está en el expediente ({list(X["via"]["ops"])})')
            for p in X['ramas'].get(via, []):
                if p.get('banco'):
                    if not cab.get(p['banco']):
                        err.append(f'{i}: el paso «{p["id"]}» usa el banco «{p["banco"]}», que no está en la cabecera')
                    continue
                sol = s.get(p['id'])
                if sol is None:
                    err.append(f'{i}: falta la solución del paso «{p["id"]}»')
                    continue
                ops = (v.get('opciones') or {}).get(p['id']) if p['ops'] == 'vineta' else p['ops']
                if not ops:
                    err.append(f'{i}: el paso «{p["id"]}» toma las opciones de la viñeta y no tiene "opciones"')
                    continue
                if p['ops'] == 'vineta' and len(ops) < 3:
                    err.append(f'{i}: el paso «{p["id"]}» necesita al menos 3 opciones')
                for x in (sol if isinstance(sol, list) else [sol]):
                    if x not in ops:
                        err.append(f'{i}: «{x}» no es una opción del paso «{p["id"]}»')
        else:
            err.append(f'{i}: tipo «{v.get("tipo")}» (debe ser hallazgo o senuelo)')
        for q in re.findall(r'«([^»]+)»', v.get('why', '')):
            if q.startswith('¡') or q.startswith('Me '):
                continue
            if not any(q in citas[k] for k in v['_c']):
                err.append(f'{i}: la cita «{q}» del porqué no está literal en sus artículos')
        n = len(v.get('beats', []))
        if not 1 <= n <= 3:
            err.append(f'{i}: debe tener de 1 a 3 momentos')
        if len(v.get('dibujo', [])) != n:
            err.append(f'{i}: tiene {n} momentos y {len(v.get("dibujo", []))} dibujos')
        for b in v.get('dibujo', []):
            for el in b:
                if el[0] in NUEVOS:
                    usados_nuevos.add(el[0])
                elif el[0] not in KIT:
                    err.append(f'{i}: elemento de dibujo «{el[0]}» desconocido (si hace falta uno nuevo, decláralo en "kit_nuevo")')
        if v.get('hueco') not in HUECOS:
            err.append(f'{i}: hueco «{v.get("hueco")}» desconocido')
        if v.get('duracion') not in ('continuo', 'instantaneo'):
            err.append(f'{i}: duración «{v.get("duracion")}» (continuo o instantaneo)')
        if v.get('info', {}).get('tipo') not in ('voz', 'radio', 'doc'):
            err.append(f'{i}: info.tipo debe ser voz, radio o doc')

    reglas = {v['regla'] for v in D['vinetas'] if v.get('tipo') == 'hallazgo'}
    cub = {v['regla'] for v in D['vinetas'] if v.get('tipo') == 'senuelo' and v.get('condicion')}
    avisos += [f'{r}: regla con condición sin señuelo de condición en este lote' for r in sorted(set(D.get('condicionales', [])) & reglas - cub)]
    for k in sorted(usados_nuevos):
        avisos.append(f'kit nuevo «{k}» ({NUEVOS[k]}): lo tiene que dibujar la conversación principal antes de integrar el lote')
    n_info = sum(1 for v in D['vinetas'] if v.get('info_decisiva'))
    if n_info * 3 < len(D['vinetas']):
        avisos.append(f'regla del tercio: solo {n_info} de {len(D["vinetas"])} viñetas con el dato decisivo solo en la información')

    # ---------- tabla de juicios ----------
    def sol_txt(v):
        s = v['sol']
        if s.get('senuelo'):
            return '**Señuelo' + (' de condición' if v.get('condicion') else '') + f': {X["sin"].lower()}**'
        partes = [X['via']['ops'].get(s.get('via'), '?')]
        for p in X['ramas'].get(s.get('via'), []):
            if p.get('banco'):
                partes.append(f'(pregunta de {p["banco"]})')
            elif s.get(p['id']) is not None:
                x = s[p['id']]
                partes.append(' / '.join(x) if isinstance(x, list) else x)
        return ' · '.join(partes)

    L = [f"# Tabla de juicios — {D['paquete']}, lote {D['lote']}\n",
         'Revísala en frío. En cada fila, marca **OK** o escribe qué cambiarías. Las citas literales ya están verificadas por script: aquí solo se revisa el **juicio** (si la escena lleva a esa solución sin ambigüedad).\n',
         '| # | Viñeta | Qué se ve | Información | Solución | Por qué | Duda de Claude |', '|---|---|---|---|---|---|---|']
    for j, v in enumerate(D['vinetas'], 1):
        tit = v['id'] + (f" (gemela de {v['gemela']})" if v.get('gemela') else '') + (' · *dato solo en la información*' if v.get('info_decisiva') else '') + (f" · {v['distrito']}" if v.get('distrito') else '')
        L.append(f"| {j} | {tit} | {' → '.join(v['beats'])} | {v['info']['texto']} | {sol_txt(v)} | {v.get('why', '')} | {v.get('dudas') or '—'} |")
    os.makedirs(OUT, exist_ok=True)
    open(os.path.join(OUT, 'tabla_juicios.md'), 'w', encoding='utf8').write('\n'.join(L) + '\n')
    paquete = {k: x for k, x in cab.items()}
    paquete.update({'formato': 2, 'paquete': D['paquete'], 'lote': D['lote'], 'citas': citas,
                    'vinetas': [{k: x for k, x in v.items() if k != 'citas'} for v in D['vinetas']]})
    json.dump(paquete, open(os.path.join(OUT, 'paquete.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(f"{len(D['vinetas'])} viñetas · {len(citas)} citas literales · {n_info} con el dato solo en la información")
    for a in avisos:
        print(' aviso:', a)
    print('ERRORES:' if err else 'Sin errores.')
    for e in err:
        print(' -', e)
    sys.exit(1 if err else 0)


if __name__ == '__main__':
    main()
