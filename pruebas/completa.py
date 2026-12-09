"""Prueba completa de la app. Pasarla SIEMPRE antes de publicar.

Uso:  python3 pruebas/completa.py
Requiere: playwright (pip) y Chrome (ruta en la variable CHROME; por defecto /usr/bin/google-chrome).

Qué comprueba:
  1. App: aviso de primera apertura con licencia, pie del menú, ninguna petición externa,
     modo sin conexión (con la red cortada carga menú y escena).
  2. Sincronización: exportar, importar en otro «dispositivo», no duplicar, rechazar códigos ajenos.
  3. Patrulla: «← Volver» con y sin sellos, investigación sin límite.
  4. Resolución completa: en todos los distritos del juego, en escritorio y en móvil, cada viñeta se sella en su
     pase con un clic real, se rellena el expediente con los botones y se cierra el servicio.
     Todas tienen que salir correctas. En móvil, si una persona queda fuera del encuadre de lectura,
     se pulsa ⤢ (lámina entera) y tiene que quedar a la vista.
"""
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import pasar_titulo, copia_con_gancho, servir, Informe, CHROME
from playwright.async_api import async_playwright

PUERTO = 8790
U = f'http://localhost:{PUERTO}/'
VIA = {'adm': 'Vía administrativa · denuncia', 'pen': 'Vía penal · atestado'}
R = Informe()


async def nueva(b, w, h):
    ctx = await b.new_context(viewport={'width': w, 'height': h})
    pg = await ctx.new_page()
    pg.errores = []
    pg.on('pageerror', lambda e: pg.errores.append(str(e) + ' @ ' + (e.stack or '')[:400]))
    return ctx, pg


async def entrar(pg):
    await pg.goto(U)
    await pg.wait_for_timeout(1200)
    await pasar_titulo(pg)
    if await pg.is_visible('#avOk'):
        await pg.click('#avOk')


async def comisaria(pg):
    await pg.evaluate("T.comisaria()")
    await pg.wait_for_timeout(200)


async def distrito(pg, did):
    # v0.15: los escenarios se patrullan desde la pantalla de su barrio
    await pg.evaluate(f"T.barrio(T.LUGARES[T.DISTRITOS.find(d=>d.id==='{did}').lugar].barrio)")
    await pg.wait_for_timeout(150)
    await pg.evaluate(f"document.querySelector('[data-go={did}]').click()")
    await pg.wait_for_timeout(500)


async def centro(pg, vid):
    return await pg.evaluate(f"""(()=>{{const g=document.querySelector('#scene [data-k="{vid}"] .hb');if(!g)return null;
      const b=g.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]}})()""")


async def prueba_app(b):
    print('\n1. App')
    ctx, pg = await nueva(b, 390, 844)
    ext = []
    pg.on('request', lambda r: ext.append(r.url) if not r.url.startswith(U) else None)
    await pg.goto(U)
    await pg.wait_for_timeout(1500)
    tit = await pg.inner_text('#title') if await pg.is_visible('#title') else ''
    R.ok('Conquista la ciudad' in tit and 'supuestos prácticos' in tit.lower() and 'CC BY-NC 4.0' in tit, 'pantalla de título con «Conquista la ciudad» y licencia')
    await pasar_titulo(pg)
    txt = await pg.inner_text('#menuBody')
    R.ok(await pg.is_visible('#avOk') and 'CC BY-NC 4.0' in txt, 'aviso de primera apertura con licencia')
    await pg.click('#avOk')
    await pg.wait_for_timeout(300)
    R.ok(await pg.is_visible('#cmap') and await pg.locator('#cmap .mb').count() == 7, 'tras el aviso, el mapa con seis barrios y la comisaría')
    await pg.reload()
    await pg.wait_for_timeout(1500)
    await pasar_titulo(pg)
    R.ok(await pg.is_visible('#cmap'), 'el título lleva al mapa')
    await comisaria(pg)
    pie = await pg.inner_text('.foot .ver')
    R.ok('CC BY-NC 4.0' in pie and ' v' in pie, f'pie del menú: {pie}')
    R.ok(not ext, f'ninguna petición a servidores externos {ext[:3] if ext else ""}')
    R.ok(await pg.evaluate('!!navigator.serviceWorker.controller'), 'el modo sin conexión controla la página')
    await ctx.set_offline(True)
    await pg.reload()
    await pg.wait_for_timeout(1500)
    await pasar_titulo(pg)
    R.ok(await pg.is_visible('#cmap') and await pg.evaluate("document.querySelector('#cmap img.base').getAttribute('src')") == 'fondos/mapa/base.jpg', 'sin conexión: carga el mapa')
    await distrito(pg, 'rio')
    R.ok(await pg.evaluate("document.querySelectorAll('#scene [data-k]').length") > 0, 'sin conexión: carga la escena')
    fondos = await pg.evaluate("Promise.all(Object.values(T.LUGARES).filter(l=>l.fondo).map(l=>fetch(l.fondo).then(r=>l.fondo+':'+r.status).catch(()=>l.fondo+':falla')))")
    R.ok(bool(fondos) and all(f.endswith(':200') for f in fondos), f'sin conexión: se sirven los fondos ilustrados {fondos}')
    mascaras = await pg.evaluate("Promise.all(T.BARRIOS.map(b=>b.id).concat('comisaria').map(k=>fetch('fondos/mapa/'+k+'_c.webp').then(r=>r.status)))")
    R.ok(all(m == 200 for m in mascaras), f'sin conexión: se sirven las máscaras del mapa {mascaras}')
    await ctx.set_offline(False)
    R.ok(not pg.errores, f'sin errores JS {pg.errores[:2]}')
    await ctx.close()


async def prueba_sync(b):
    print('\n2. Sincronización')
    ca, a = await nueva(b, 1300, 850)
    await entrar(a)
    await a.evaluate("localStorage.setItem('inv5.cola',JSON.stringify([{regla:'37.6',tipo:'hallazgo',vid:'37.6-B',t:'Art. 37.6'}]));"
                     "localStorage.setItem('inv5.distrito.hospital',JSON.stringify({res:['35.4-A'],quem:['37.6-B'],sup:false}))")
    await a.reload()
    await a.wait_for_timeout(1000)
    await pasar_titulo(a)
    await comisaria(a)
    await a.click('#goSync')
    codigo = await a.input_value('#syOut')
    R.ok(codigo.startswith('INV1.'), 'exporta un código INV1.')
    cb, q = await nueva(b, 1300, 850)
    await entrar(q)
    await q.evaluate("localStorage.setItem('inv5.cola',JSON.stringify([{regla:'36.3',tipo:'senuelo',vid:'S-36.3',t:'Art. 36.3'}]))")
    await q.reload()
    await q.wait_for_timeout(1000)
    await pasar_titulo(q)
    await comisaria(q)
    await q.click('#goSync')
    await q.fill('#syIn', codigo)
    await q.click('#syGo')
    cola = await q.evaluate("JSON.parse(localStorage.getItem('inv5.cola')).map(c=>c.vid).sort().join(',')")
    R.ok(cola == '37.6-B,S-36.3', f'importa sumando, sin perder lo propio: {cola}')
    await q.fill('#syIn', codigo)
    await q.click('#syGo')
    R.ok('0 casos' in await q.inner_text('#syMsg'), 'reimportar no duplica')
    await q.fill('#syIn', 'basura')
    await q.click('#syGo')
    R.ok('no es de esta app' in await q.inner_text('#syMsg'), 'rechaza un código ajeno')
    R.ok(not a.errores and not q.errores, 'sin errores JS')
    await ca.close()
    await cb.close()


async def prueba_patrulla(b):
    print('\n3. Patrulla')
    ctx, pg = await nueva(b, 1300, 850)
    await entrar(pg)
    # v0.15: mapa → ficha del barrio → pantalla del barrio, con clics reales
    c = await pg.evaluate("(()=>{const r=document.querySelector('#cmap .hitz[data-b=ensanche]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    await pg.mouse.click(*c)
    await pg.wait_for_timeout(300)
    ficha = await pg.inner_text('#ccard')
    R.ok('El Ensanche' in ficha and await pg.locator('#cmap .mb.up[data-b=ensanche]').count() == 1, 'tocar un barrio lo eleva y abre su ficha')
    await pg.click('#cGo')
    await pg.wait_for_timeout(200)
    R.ok(not await pg.is_visible('#cmap') and await pg.locator('#menuBody [data-go=hospital]').count() == 1 and await pg.locator('#menuBody .obra').count() == 0,
         'pantalla del barrio: con todos los DLC, los cuatro escenarios tienen casos')
    # v0.20: el selector de DLC de la Comisaría filtra los casos
    await pg.evaluate("T.comisaria()")
    await pg.wait_for_timeout(200)
    n_dlc = await pg.locator('.dlc input').count()
    R.ok(n_dlc == 10 and await pg.locator('.dlc input:checked').count() == 10, f'la Comisaría lista los {n_dlc} DLC, todos activos')
    for l in ['civica', 'bebidas', 'ruidos', 'limpieza', 'zonasverdes', 'terrazas', 'venta', 'espectaculos', 'urbanismo']:
        await pg.click(f'.dlc input[data-ley={l}]')
    await pg.click('.dlc input[data-ley=lopsc]')
    R.ok(await pg.locator('.dlc input:checked').count() == 1, 'no se puede dejar ningún DLC activo')
    R.ok(await pg.evaluate("JSON.parse(localStorage.getItem('inv.leyes'))") == ['lopsc'], 'solo LOPSC activa, guardado')
    await pg.evaluate("T.barrio('ensanche')")
    await pg.wait_for_timeout(200)
    R.ok(await pg.locator('#menuBody [data-go=hospital]').count() == 1 and await pg.locator('#menuBody .obra').count() == 2,
         'solo con LOPSC: dos escenarios con casos y dos en obras')
    await pg.evaluate("localStorage.removeItem('inv.leyes')")
    await pg.click('#toMap')
    await pg.wait_for_timeout(200)
    R.ok(await pg.is_visible('#cmap'), '«← Mapa» vuelve al mapa')
    c = await pg.evaluate("(()=>{const r=document.querySelector('#cmap .hitz[data-b=comisaria]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    await pg.mouse.click(*c)
    await pg.wait_for_timeout(300)
    await pg.click('#cGo')
    await pg.wait_for_timeout(200)
    R.ok(await pg.is_visible('#goR') and await pg.is_visible('#goSync'), 'la comisaría del mapa abre rescate y sincronización')
    await distrito(pg, 'hospital')
    await pg.click('#back')
    await pg.wait_for_timeout(200)
    R.ok(await pg.is_visible('#menuBody') and await pg.locator('[data-go=hospital]').count() == 1, '«← Volver» sin sellos vuelve directamente al barrio')
    await distrito(pg, 'hospital')
    ks = await pg.evaluate("[...new Set([...document.querySelectorAll('#scene [data-k]')].map(e=>e.dataset.k))]")
    hechas = 0
    for k in ks:
        r = await centro(pg, k)
        if not r:
            continue
        await pg.mouse.click(*r)
        await pg.wait_for_timeout(80)
        if await pg.locator('#inv').count() and await pg.is_enabled('#inv'):
            await pg.click('#inv')
            hechas += 1
    R.ok(hechas == len(ks), f'investigación sin límite: {hechas} de {len(ks)}')
    await pg.mouse.click(*(await centro(pg, ks[0])))
    await pg.wait_for_timeout(100)
    if await pg.locator('#sealSin').count():
        await pg.click('#sealSin')
    await pg.click('#back')
    await pg.wait_for_timeout(200)
    R.ok(await pg.is_visible('#abn'), '«← Volver» con sellos pide confirmación')
    R.ok(not pg.errores, 'sin errores JS')
    await ctx.close()


async def prueba_academia(b):
    print('\n5. Academia: repaso')
    ctx, pg = await nueva(b, 1300, 850)
    await entrar(pg)
    await pg.evaluate("localStorage.setItem('inv5.cola','[]');localStorage.setItem('inv5.distrito.hospital',JSON.stringify({res:['35.4-A','36.3-B','S-36.3','37.13-A'],quem:['37.6-B'],sup:false}))")
    await pg.goto(U)
    await pg.wait_for_timeout(800)
    await pasar_titulo(pg)
    await pg.evaluate("T.academia()")
    await pg.wait_for_timeout(200)
    R.ok(await pg.is_visible('#goRep') and not await pg.is_disabled('#goRep'), 'la academia ofrece repasar lo cerrado')
    await pg.click('#goRep')
    await pg.wait_for_timeout(400)
    tipo, ids, lug = await pg.evaluate("[T.st.mis.tipo,T.st.mis.items.map(p=>p.v.id),Object.keys(T.LUGARES).find(k=>T.LUGARES[k]===T.st.mis.lug)]")
    cerr = {'35.4-A', '36.3-B', 'S-36.3', '37.13-A', '37.6-B'}
    R.ok(tipo == 'repaso' and ids and set(ids) <= cerr and lug not in ('comisaria', 'hospital'), f'el repaso solo trae casos cerrados, en otra lámina (ni la suya ni la comisaría) ({lug}: {ids})')
    # un fallo a propósito: sello «sin infracción» en un hallazgo
    h = await pg.evaluate("T.st.mis.items.find(p=>p.v.tipo==='hallazgo').v.id")
    await pg.evaluate(f"T.st.exp['{h}']={{tipo:'sin',m:0}}")
    estrellas = await pg.evaluate("T.estrellasLugar('hospital')")
    await pg.click('#close')
    await pg.click('#cfmYes')
    await pg.wait_for_timeout(300)
    cola = await pg.evaluate("JSON.parse(localStorage.getItem('inv5.cola')).map(c=>c.vid)")
    R.ok(h in cola, f'el fallo del repaso va a la cola ({cola})')
    R.ok(await pg.evaluate("T.estrellasLugar('hospital')") == estrellas and 'Repaso' in await pg.inner_text('#resBody'), 'el repaso no cambia las estrellas')
    await pg.click('#toMenu')
    await pg.wait_for_timeout(200)
    R.ok(await pg.is_visible('#goRep'), '«Volver» del repaso lleva a la academia')
    # persecución: todo bien → detenido; con un fallo, aparece en el resumen con su cita
    cola_antes = await pg.evaluate("localStorage.getItem('inv5.cola')")
    for fallar in (False, True):
        await pg.click('#perOtra' if fallar else '#goPer')
        await pg.wait_for_timeout(200)
        primero = True
        for _ in range(60):
            fin = await pg.evaluate("T.per.fin")
            if fin:
                break
            ok, ops = await pg.evaluate("(()=>{const F=T.per.frases[T.per.f],h=F.huecos[T.per.h];return [h.ok,h.ops]})()")
            elige = ok if not (fallar and primero) else next(o for o in ops if o != ok)
            primero = False
            await pg.click(f'[data-po="{ops.index(elige)}"]')
            await pg.wait_for_timeout(60)
        fin = await pg.evaluate("T.per.fin")
        txt = await pg.inner_text('#menuBody')
        if not fallar:
            R.ok(fin == 'detenido' and 'No has fallado' in txt, f'persecución sin fallos: {fin}')
        else:
            R.ok('Lo que has fallado' in txt and 'Pusiste' in txt, 'persecución con un fallo: sale en el resumen')
    R.ok(await pg.evaluate("localStorage.getItem('inv5.cola')") == cola_antes, 'la persecución no toca la cola')
    R.ok(not pg.errores, f'sin errores JS {pg.errores[:2]}')
    await ctx.close()


async def prueba_multiley(b):
    """v0.19: con dos leyes activas, el expediente empieza por la norma y cada ley trae sus pasos."""
    print('\n6. Varias leyes (paquete de prueba, solo en la copia de pruebas)')
    import json as _j, os as _o
    c = copia_con_gancho()
    pr = {'formato': 2, 'paquete': 'PRUEBA', 'lote': '0', 'ley': {'id': 'prueba', 'nombre': 'Prueba'},
          'expediente': {'sin': 'Sin infracción de prueba', 'via': {'q': '¿Por qué vía?', 'ops': {'adm': 'Administrativa', 'pen': 'Penal'}},
                         'ramas': {'adm': [{'id': 'calif', 'q': '¿Calificación?', 'etq': 'Calificación', 'ops': 'vineta'},
                                           {'id': 'acc', 'q': '¿Qué haces?', 'ops': ['Denuncia', 'Nada']}], 'pen': []}},
          'citas': {'1.1': 'Texto de prueba.'},
          'vinetas': [{'id': 'PR-1', 'regla': '1.1', 'tipo': 'hallazgo', 'hueco': 'plaza', 'duracion': 'continuo',
                       'beats': ['Un hombre hace algo raro.'], 'info': {'tipo': 'voz', 'texto': '—Nada.'},
                       'sol': {'via': 'adm', 'calif': 'Leve', 'acc': 'Denuncia'}, 'opciones': {'calif': ['Muy grave', 'Grave', 'Leve']},
                       'why': 'Prueba.', '_c': ['1.1'], 'dibujo': [[['p', 0, 0, {}]]]}]}
    _j.dump(pr, open(_o.path.join(c, 'dlc', 'prueba.json'), 'w'), ensure_ascii=False)
    _j.dump({'formato': 2, 'paquetes': ['lopsc.json', 'prueba.json']}, open(_o.path.join(c, 'dlc', 'index.json'), 'w'))
    srv = servir(c, PUERTO + 7)
    ctx = await b.new_context(viewport={'width': 1300, 'height': 850})
    pg = await ctx.new_page()
    pg.errores = []
    pg.on('pageerror', lambda e: pg.errores.append(str(e)))
    await pg.goto(f'http://localhost:{PUERTO + 7}/')
    await pg.wait_for_timeout(1000)
    await pg.evaluate("localStorage.setItem('inv.aviso.v2','true')")
    R.ok(await pg.evaluate("Object.keys(T.DLCS).join(',')") == 'lopsc,prueba' and await pg.evaluate("T.VIN.length") == 58, 'se cargan los dos paquetes')
    await pg.evaluate("document.getElementById('title').classList.add('off');T.st.mis.items.push({v:T.VIN.find(v=>v.id==='PR-1'),slot:[6,6],s:0});T.st.sel='PR-1';T.st.m=0")
    await pg.evaluate("document.querySelector('#tlab button[data-m=\"0\"]').click()")
    await pg.wait_for_timeout(200)
    await pg.click('#seal')
    R.ok(await pg.is_visible('button[data-f="ley"][data-v="prueba"]') and await pg.is_visible('button[data-f="ley"][data-v="lopsc"]'), 'con dos leyes, el primer paso es la norma')
    await pg.click('button[data-f="ley"][data-v="prueba"]')
    await pg.click('button[data-f="via"][data-v="adm"]')
    R.ok(await pg.locator('button[data-f="calif"]').count() == 3, 'las opciones de un paso pueden venir de la viñeta')
    await pg.click('button[data-f="calif"][data-v="Leve"]')
    await pg.click('button[data-f="acc"][data-v="Denuncia"]')
    R.ok(await pg.evaluate("T.st.exp['PR-1'].r.acc") == 'Denuncia' and 'completo' in await pg.inner_text('#panel .exp .hint'), 'el expediente de otra ley se completa con sus pasos')
    await pg.click('#close')
    await pg.click('#cfmYes')
    await pg.wait_for_timeout(300)
    res = await pg.inner_text('#resBody')
    R.ok('Correcto' in res and 'Texto de prueba.' in res and 'Prueba' in res, 'se corrige con su ley y cita su texto')
    R.ok(not pg.errores, f'sin errores JS {pg.errores[:2]}')
    await ctx.close()
    srv.shutdown()


async def prueba_resolucion(b, w, h):
    etiqueta = 'escritorio' if w > 700 else 'móvil'
    print(f'\n4. Resolución completa ({etiqueta})')
    ctx, pg = await nueva(b, w, h)
    await entrar(pg)
    distritos = await pg.evaluate('T.DISTRITOS.map(d=>d.id)')
    R.ok(len(distritos) >= 4, f'distritos en el juego: {distritos}')
    for did in distritos:
        await pg.evaluate("localStorage.removeItem('inv5.cola');Object.keys(localStorage).filter(k=>k.startsWith('inv5.distrito')).forEach(k=>localStorage.removeItem(k))")
        await pg.goto(U)
        await pg.wait_for_timeout(800)
        await pasar_titulo(pg)
        await distrito(pg, did)
        items = await pg.evaluate("T.st.mis.items.map(p=>({id:p.v.id,tipo:p.v.tipo,s:p.s,am:T.actM(p),sol:p.v.sol}))")
        n_act = await pg.evaluate(f"T.DISTRITOS.find(d=>d.id==='{did}').ids.filter(i=>T.VIN.some(v=>v.id===i)).length")
        R.ok(len(items) == n_act, f'{did}: caben en la lámina los {n_act} casos con todos los DLC activos ({len(items)} colocados)')
        problemas = []
        entera = False
        for it in items:
            m = it['am'] if it['am'] is not None else it['s']
            await pg.click(f'#tlab button[data-m="{m}"]')
            await pg.wait_for_timeout(120)
            if await pg.is_visible('#panel #hide'):
                await pg.click('#panel #hide')
                await pg.wait_for_timeout(500)
            r = await centro(pg, it['id'])
            if r and not (0 <= r[0] <= w and 0 <= r[1] <= h) and not entera:
                await pg.click('#zfit')
                await pg.wait_for_timeout(200)
                entera = True
                r = await centro(pg, it['id'])
            if not r or not (0 <= r[0] <= w and 0 <= r[1] <= h):
                problemas.append(f"{it['id']}: fuera de pantalla")
                continue
            await pg.mouse.click(*r)
            await pg.wait_for_timeout(120)
            sel = await pg.evaluate('T.st.sel')
            if sel != it['id']:
                problemas.append(f"{it['id']}: el toque seleccionó {sel}")
                continue
            if it['tipo'] == 'senuelo':
                await pg.click('#sealSin')
            else:
                s = it['sol']
                await pg.click('#seal')
                # v0.20: con varias leyes activas, el primer paso es la norma; luego, los pasos del expediente de su DLC
                ley = await pg.evaluate(f"T.plOf('{it['id']}').v.ley")
                if await pg.is_visible('button[data-f="ley"]'):
                    await pg.click(f'button[data-f="ley"][data-v="{ley}"]')
                await pg.click(f'button[data-f="via"][data-v="{s["via"]}"]')
                rama = await pg.evaluate(f"T.DLCS['{ley}'].expediente.ramas['{s['via']}']")
                for paso in rama:
                    if paso.get('banco'):
                        i = await pg.evaluate(f"(()=>{{const e=T.st.exp['{it['id']}'];const B=e.bk&&e.bk['{paso['id']}'];return B?B.ops.indexOf(B.ok):-1}})()")
                        if i >= 0:
                            await pg.click(f'button[data-f="{paso['id']}"][data-i="{i}"]')
                        elif paso['id'] == 'q45':
                            problemas.append(f"{it['id']}: vía penal sin pregunta del art. 45")
                    else:
                        val = s[paso['id']]
                        val = val[0] if isinstance(val, list) else val
                        await pg.evaluate("([f,v])=>[...document.querySelectorAll('#panel button[data-f=\"'+f+'\"]')].find(b=>b.dataset.v===v).click()", [paso['id'], val])
                        await pg.wait_for_timeout(30)
                if 'completo' not in await pg.inner_text('#panel .exp .hint'):
                    problemas.append(f"{it['id']}: el expediente no se completa")
        await pg.click('#close')
        await pg.click('#cfmYes')
        await pg.wait_for_timeout(300)
        res = await pg.inner_text('#resBody')
        n = len(await pg.evaluate('Object.keys(T.st.exp)'))
        lug = await pg.evaluate(f"T.DISTRITOS.find(d=>d.id==='{did}').lugar")
        R.ok(await pg.evaluate(f"T.estrellasLugar('{lug}')") == 2, f'{did}: dos estrellas al superarlo y completarlo')
        R.ok(not problemas and n == len(items) and 'Errores de este servicio' not in res,
             f'{did}: {n} de {len(items)} viñetas selladas y resueltas, todas correctas' + (f' · {problemas}' if problemas else ''))
        if did == distritos[0]:
            R.ok('Sanciona el Delegado del Gobierno' in res, 'la resolución dice quién sanciona (art. 32.1)')
            await pg.click('#look')
            await pg.wait_for_timeout(200)
            R.ok(await pg.evaluate('T.st.mis.items.length') == len(items), '«Mirar la lámina» aún muestra los casos cerrados')
            await pg.click('#back')
            await pg.wait_for_timeout(200)
            await distrito(pg, did)
            R.ok(await pg.evaluate('T.st.mis.items.length') == 0, 'en la patrulla siguiente, los casos cerrados ya no salen')
        if any(i['sol'].get('via') == 'pen' and i['id'][0].isdigit() for i in items):  # penal LOPSC
            R.ok('Art. 45' in res, f'{did}: la resolución penal cita el apartado del art. 45 preguntado')
    R.ok(not pg.errores, f'sin errores JS {pg.errores[:2]}')
    await ctx.close()


async def main():
    carpeta = copia_con_gancho()
    srv = servir(carpeta, PUERTO)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        await prueba_app(b)
        await prueba_sync(b)
        await prueba_patrulla(b)
        await prueba_academia(b)
        await prueba_multiley(b)
        await prueba_resolucion(b, 1300, 850)
        await prueba_resolucion(b, 390, 844)
        await b.close()
    srv.shutdown()
    sys.exit(R.fin())

asyncio.run(main())
