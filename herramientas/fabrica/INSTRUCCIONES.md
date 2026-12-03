# Fábrica por ley: instrucciones comunes (paso 0, 03-12-2026)

**Este documento se pega igual al empezar cada conversación de ley** (tráfico, penal, municipal…). Junto con él, la conversación lee `BIBLIA_DEL_PERFIL.md`, `DECISIONES_DISENO.md` (sobre todo las decisiones 6 a 15 y los requisitos), `PROPUESTA_FABRICA.md`, `TRIAJE_LOPSC.md` (como modelo de triaje), `CSL_METODO_Y_JUEGO.md` y una tabla de juicios ya validada (`fabrica/TABLA_JUICIOS_LOTE3.md`) como modelo de tono y de nivel.

## 1. Reparto del trabajo
- **Conversación de ley** (una por ley o grupo de leyes): hace el triaje, propone la cabecera del DLC y produce los lotes de viñetas. Sergio los valida allí mismo.
- **Conversación principal** (APPatrullando): integra. Monta cada lote en `dlc/<ley>.json`, decide en qué escenarios va cada caso, dibuja los elementos nuevos del kit, publica versiones y lleva `DECISIONES_DISENO.md`.
- **Una conversación de ley no toca el repositorio:** no hace commit ni push, y no cambia el motor, los fondos ni otras leyes. Puede añadir el repositorio **en lectura** (`add_repo`, acceso de lectura) para usar las herramientas de `herramientas/fabrica/`.
- **Entrega:** el `paquete.json` y la `tabla_juicios.md` aprobados se guardan en el proyecto como `claude/fabrica/<ley>/loteN.json` y `claude/fabrica/<ley>/TABLA_JUICIOS_LOTEN.md`, y Sergio avisa en la conversación principal.

## 2. Qué conversación cubre qué (temario oficial, Anexo I de las bases)
| Conversación | Prefijo de los ids | Temas | Normas |
|---|---|---|---|
| **Tráfico** | `TR-` | 37 a 42 | Ley de Tráfico (RDL 6/2015); reglamentos generales de Circulación, de Conductores y de Vehículos (con ITV); Ordenanza General de Tráfico y ordenanzas de peatones, ciclistas, estacionamiento y VMP de Zaragoza |
| **Penal** | `CP-` | 14 a 31 | Código Penal (parte general y delitos de los temas 18 a 27); LO 5/2000 de responsabilidad penal de los menores; LECrim (denuncia, detención, juicio rápido y delitos leves); LO 1/2004 y LO 3/2007 |
| **Municipal** | `OM-` | 46 a 50 | Potestad sancionadora; actividades comerciales en terrenos públicos (venta ambulante, veladores); ruidos, limpieza, residuos, zonas verdes y convivencia; Ley 11/2005 de espectáculos de Aragón; disciplina urbanística (LUA título VI y Ordenanza de Medios de Intervención) |
| (más adelante) | `AR-` | 32 y 34 | Reglamento de Armas (toca a la LOPSC: navajas, art. 36.10) y LO 2/1986 |

- La LOPSC (tema 33) ya está hecha: 57 viñetas en tres lotes.
- **Lo que necesita cada conversación:** el texto de sus normas, del BOE consolidado (epub o PDF) o del boletín oficial (ordenanzas), adjunto en el chat. Las citas se extraen de ese texto con el script; **nunca se escriben a mano**. El material de CSL (carpeta `CSL_Academia`) sirve de cantera de situaciones y de trampas, **pero no se copia**: sus documentos prohíben la reproducción, y los casos del juego son propios.

## 3. Fases de una conversación de ley
1. **F0 · Cabecera del DLC.** Proponer a Sergio:
   - el expediente de la ley (vía y pasos, con sus opciones; ver §5);
   - quién sanciona;
   - los bancos de preguntas, si los hay (como el del art. 45 en la LOPSC);
   - la plantilla de la Persecución.

   Sin la cabecera aprobada no se hace ningún lote. **La conversación principal tiene que darle el visto bueno antes de integrarla**, porque cambia lo que ve el jugador.
2. **F1 · Triaje.** Como en `TRIAJE_LOPSC.md`: cada conducta sancionable de la norma, en **Alfa** (escenificable en una patrulla, clara), **Bravo** (escenificable con matices o con una norma externa) o **Charlie** (no escenificable o de jurisprudencia). Lo aprueba Sergio.
3. **F2 · Lotes.** De 15 a 25 viñetas por lote. Al menos 2 variantes por regla (una para su escenario y otra para los rescates), señuelos y señuelos de condición.
   - Se pasa `fabrica2.py` (§6) hasta que salga «Sin errores».
   - Sergio revisa la tabla de juicios en frío y marca OK o el cambio en cada fila.
4. **F3 · Entrega** (§1). Cada lote propone en qué escenarios encaja cada viñeta (campo `distrito`, que la principal puede cambiar).

## 4. Reglas de contenido (resumen; manda `DECISIONES_DISENO.md`)
- **Nada se resuelve por la forma (§3.3).** Ni el texto de los momentos ni el dibujo pueden delatar el dato decisivo (requisito 9). Si dos viñetas son gemelas (mismo dibujo, distinta solución), van en escenarios distintos.
- **Regla del tercio:** al menos un tercio de las viñetas con el dato decisivo **solo** en la información (campo `info_decisiva`).
- **Regla del giro (requisito 10):** situaciones que parecen claras y que, al investigar, cambian de infracción, de gravedad, de vía o de actuación. Sin que sea la norma: cada escena mezcla información que gira, información que confirma lo visible e información neutra.
- **Señuelos:** lo que parece infracción y no lo es. Señuelo de condición obligatorio para cada regla con condición. Las trampas de CSL son de este tipo (ciclista de 16 años sin casco, VMP con el permiso retirado, etc.).
- **Coherencia con el escenario:** lo que dice la viñeta tiene que poder ocurrir en el lugar donde se coloca. Los fondos ya traen dibujados sus letreros y vehículos fijos (decisión 19). Las señales que decidan un caso van en la viñeta (`fijo`), no en el fondo.
- **Una viñeta = un hecho = un expediente.** Si un implicado tiene varias infracciones, son varias viñetas (o se reserva para un jefe de barrio).
- **Nunca porcentajes ni tasas de acierto (§9).**
- **Leyes mezcladas:** si una viñeta necesita dos leyes para resolverse (p. ej., un señuelo de LOPSC que es infracción de ordenanza), declara las dos en `leyes`. Solo saldrá cuando ambas estén activas.

## 5. El expediente de cada ley (borradores para la F0)
El motor ya no tiene opciones escritas (v0.19): cada DLC trae su `expediente`. Estructura:
```json
"expediente": {
  "sin": "Sin infracción de tráfico",
  "via": {"q": "¿Por qué vía?", "ops": {"adm": "Vía administrativa · denuncia", "pen": "Vía penal · atestado"}},
  "ramas": {
    "adm": [ {"id": "calif", "q": "¿Qué calificación?", "etq": "Calificación", "ops": ["Leve · art. 75 LTSV", "Grave · art. 76 LTSV", "Muy grave · art. 77 LTSV"]},
             {"id": "delito", "q": "¿Qué delito?", "ops": "vineta"} ],
    "pen": [ {"id": "q45", "banco": "penal45"} ]
  }
}
```
- `ops` como lista: opciones fijas, iguales para todas las viñetas de la ley.
- `"ops": "vineta"`: las opciones las trae cada viñeta en `opciones.<id>` (mínimo 3, con distractores plausibles). Es lo que conviene para «¿qué delito?» o «¿qué artículo?».
- `banco`: pregunta sorteada de un banco de la cabecera (`{"id","q","ok","mal":[3],"cita"}`), como el art. 45. Sale al elegir la vía, se acierte o no.
- La solución de cada viñeta va en `sol` con las mismas claves: `{"via": "adm", "calif": "Grave · art. 76 LTSV", "acc": ["Denuncia"]}`. Una lista acepta varias respuestas correctas.
- `autoridad`: `{"por": "<id de paso>", "ref": "art. 84 LTSV", "valores": {"<opción>": "el Alcalde"}}`. Sale en la resolución como «Sanciona…».

**Borrador · Tráfico** (plantilla de CSL: artículo infringido, calificación, multa, puntos, autoridad y actuaciones):
- vía: administrativa o penal;
- `adm`:
  - norma infringida: LTSV, RGC, RGCond, RGVeh u ordenanza;
  - calificación (art. 75, 76 o 77 LTSV);
  - puntos: sin puntos, 2, 3, 4 o 6;
  - quién sanciona: Alcalde o Jefatura Provincial de Tráfico. Aquí **sí** es paso, porque discrimina;
  - actuación: denuncia; denuncia e inmovilización; inmovilización y retirada al depósito; retirada del permiso y remisión a Jefatura;
- `pen`:
  - delito (`vineta`: 379.1, 379.2, 380, 381, 383, 384…);
  - actuación: detención, lectura de derechos y atestado (juicio rápido); atestado y citación sin detención; vehículo a disposición judicial…;
- la multa sale de la calificación (100, 200 o 500 €, art. 80): para la Persecución, no como paso.

**Borrador · Penal:**
- vía: delito, delito leve o no es delito;
- `delito`:
  - tipo (`vineta`);
  - participación: autor (art. 28), cooperador necesario o cómplice;
  - grado: consumado o tentativa;
  - actuación: detención y derechos (arts. 490 y 520 LECrim); denuncia e identificación sin detención; menor de edad (LORPM, comunicación al Ministerio Fiscal);
- `leve`: tipo (`vineta`) y actuación;
- `no`: qué es (`vineta`: «infracción LOPSC 36.6», «sin infracción»…).

**Borrador · Municipal:**
- vía: única;
- ordenanza o norma (`vineta` o lista);
- calificación: leve, grave o muy grave, con su artículo;
- actuación: denuncia; denuncia y decomiso; denuncia y precinto o suspensión; requerimiento previo; acta o informe sin denuncia.

## 6. Herramientas (`herramientas/fabrica/` del repositorio)
- `extraer.py`: epub del BOE → texto. Para un PDF: `pdftotext -layout`. Hay que revisar que cada «Artículo N.» quede al principio de línea.
- `fabrica2.py CABECERA.json LEY.txt LOTE.json SALIDA/`: valida el lote y genera `tabla_juicios.md` y `paquete.json`. Comprueba:
  - las citas literales (extraídas del texto, nunca escritas a mano) y que la viñeta cite su propia regla;
  - que la solución use solo opciones del expediente;
  - los ids con su prefijo;
  - de 1 a 3 momentos, con su dibujo;
  - los huecos y los elementos del kit;
  - y avisa de la regla del tercio y de los señuelos de condición.
- `vocabulario.json`: huecos de cada lugar, elementos del kit y opciones de las personas. Lo genera la principal desde el motor.

## 7. Formato de una viñeta
```json
{"id": "TR-91.2-A", "regla": "91.2", "tipo": "hallazgo", "gemela": "TR-91.2-B",
 "hueco": "calzada", "duracion": "continuo", "distrito": "esquina", "lugares": ["esquina"],
 "leyes": ["trafico"],
 "beats": ["Un coche se para en doble fila con los warnings puestos.", "El conductor descarga cajas hacia un portal."],
 "info": {"tipo": "doc", "texto": "Comprobación: no tiene autorización de carga y descarga."},
 "info_decisiva": true,
 "sol": {"via": "adm", "norma": "Reglamento General de Circulación", "calif": "Grave · art. 76 LTSV", "puntos": "Sin puntos", "aut": "Alcalde", "acc": ["Denuncia"]},
 "opciones": {},
 "why": "Texto propio que explica el juicio. Lo que vaya «entre comillas» tiene que estar literal en sus citas.",
 "citas": [{"ref": "91.2"}],
 "dudas": "Lo que Claude no tiene claro, para que Sergio lo mire.",
 "dibujo": [ [["coche", 0, 0, {}], ["p", 1.2, 0.3, {"arm": "hold"}]],
             [["coche", 0, 0, {}], ["p", 1.6, 0.6, {"arm": "hold"}]] ]}
```
- **Momentos (`beats`):** 1 a 3. **`dibujo`:** uno por momento. Cada elemento es `[tipo, dx, dy, opciones]`, relativo al hueco. Las personas (`p`) aceptan `arm` (none, hold, up, aim, phone, cross, punch), `item` (navaja, porro, espray, bottle…) y marcas (flip, hair, cap, sit, uni, hood, kid…); la lista completa está en `vocabulario.json`.
- **`duracion`:** `instantaneo` (se sella en el pase en que ocurre; `acto` indica el momento) o `continuo`.
- **`info`:** voz, radio o doc. Es la capa de investigación.
- **Señuelo:** `"tipo": "senuelo"`, `"sol": {"senuelo": true}` y, si es de condición, `"condicion": true`.
- **Kit nuevo:** si hace falta un dibujo que no existe (moto, patinete, señal concreta…), se declara en el lote como `"kit_nuevo": [{"nombre": "moto", "descripcion": "motocicleta de lado, eje x"}]`. La principal lo dibuja antes de integrar.

## 8. Escenarios y huecos disponibles
Los escenarios en obras esperan casos de estas leyes; elegir el lugar por lo que se ve en su fondo. Hueco = sitio donde cabe una viñeta (×n = cuántos hay).

| Barrio | Lugar | Turno | Estado | Huecos |
|---|---|---|---|---|
| Barrio Nuevo | `cortes` · Explanada de las Cortes | tarde | en obras | explanada ×9, parque ×2, portal_local ×1, calzada_y ×2, parada ×1, plaza ×2 |
| Barrio Nuevo | `esquina` · Esquina comercial | tarde | en obras | portal_local ×4, portal_x ×2, plaza ×5, calzada ×3, calzada_y ×2, terraza ×1, plazoleta ×2 |
| Barrio Nuevo | `garaje` · Bloque con garaje | noche (noche) | en obras | portal_local ×2, rampa ×2, aparcamiento ×4, plaza ×4, calzada ×3, trastero ×1 |
| Barrio Nuevo | `obras_calle` · Calle en obras | mañana | en obras | calzada ×4, obra ×3, plaza ×5, portal_local ×3, plazoleta ×2 |
| Casco Viejo | `bares` · Calle de bares | madrugada (noche) | en obras | portal_local ×6, plaza ×6, plazoleta ×4, terraza ×1, calzada_y ×2 |
| Casco Viejo | `discoteca` · Interior de una discoteca | madrugada (noche) | en obras | barra ×3, pista ×5, reservado ×2, aseos ×1, salida ×1, entrada ×1, dj ×1, plaza ×3 |
| Casco Viejo | `patio` · Patio de manzana | tarde | en obras | portal_local ×4, portal_x ×2, patio ×6, calzada_y ×3, plaza ×3 |
| Casco Viejo | `procesion` · Día de procesión en el casco viejo | mediodía | con casos | recorrido ×7, monumento ×1, plaza ×4 |
| El Ensanche | `colegio` · Salida del colegio | mediodía | en obras | puerta_colegio ×1, plaza ×5, calzada ×5, parque ×3, patio ×2, terraza ×1 |
| El Ensanche | `estacion` · Estación de autobuses | noche (noche) | con casos | parada ×4, calzada ×5, portal_local ×4, terraza ×1, plaza ×4, parque ×1 |
| El Ensanche | `hospital` · Glorieta del hospital | mañana | con casos | portal_local ×3, parque ×3, plaza ×2, terraza ×1, parada ×3, calzada ×5 |
| El Ensanche | `rotonda` · Gran rotonda | mañana | en obras | rotonda ×6, calzada ×4, calzada_y ×2, cruce ×3, gasolinera ×2, parada ×1, aparcamiento ×3, plaza ×3 |
| Extrarradio | `aparcamiento` · Aparcamiento del centro comercial | tarde | en obras | aparcamiento ×11, calzada ×5, portal_local ×2, carga ×1, plaza ×3 |
| Extrarradio | `poligono` · Polígono industrial | noche (noche) | en obras | calzada ×9, portal_local ×4, solar ×4, chatarreria ×2, plaza ×2 |
| Extrarradio | `residuos` · Punto limpio | mañana | en obras | calzada ×4, plaza ×3, recinto ×5, bascula ×1, carga ×3 |
| Extrarradio | `subestacion` · Subestación y paso a nivel | noche (noche) | en obras | vias ×3, valla ×2, paso ×2, calzada_y ×3, descampado ×4, anden ×1, plaza ×1 |
| La Ribera | `avenida` · Avenida con carril bus | mañana | en obras | calzada ×9, carril_bici ×2, parada ×2, plaza ×5, mediana ×2, cruce ×2 |
| La Ribera | `mercadillo` · Mercadillo en la calle comercial | mañana | en obras | puesto ×9, plaza ×5, portal_local ×4, calzada_y ×2 |
| La Ribera | `puente` · Puente de la avenida | tarde | en obras | calzada ×5, plaza ×6, embarcadero ×2, skate ×3, parque ×2 |
| La Ribera | `rio` · Paseo del río | tarde | con casos | parque ×5, plaza ×5, calzada ×6, terraza ×1, parada ×1, portal_local ×3 |
| Parque Norte | `estadio` · Estadio en día de partido | noche (noche) | en obras | explanada ×7, portal_local ×3, taquilla ×1, plaza ×2 |
| Parque Norte | `feria` · Recinto ferial | madrugada (noche) | en obras | plaza ×7, caseta ×3, atraccion ×2, entrada ×1 |
| Parque Norte | `parque` · Parque grande | mañana | en obras | parque ×5, plaza ×4, canina ×2, pista ×2, estanque ×1 |
| Parque Norte | `piscina` · Piscina municipal | mediodía | en obras | cesped ×5, borde ×5, entrada ×1, vestuario ×2, plaza ×2 |

Para ver un fondo: `fondos/<lugar>.jpg` en el repositorio. Para ver dónde cae cada hueco, la principal puede sacar un plano con `herramientas/plano.py <lugar>`.
