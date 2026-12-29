# La oca — completa y pulida (tandas 9, 10 y 11)

Juego de la oca, construido sobre la base común de la
tanda 6. La tanda 9 trajo el tablero, el dado, las fichas, los
turnos y el rebote; la tanda 10 completó el efecto de todas
las casillas especiales; la tanda 11 lo ha pulido y ha dejado
diseñado el online a futuro (en `../DISENO-ONLINE.md`, sin
montar nada). Después se le ha metido la accesibilidad de tu
patrón y los idiomas, como en el dominó (abajo). Publicado en
https://korpos94-cloud.github.io/la-oca/ (repositorio
`korpos94-cloud/la-oca`, rama `main`).

## Idiomas (2026-12-29)

- **Todos los textos viven en `src/idiomas/`**: `es.js`,
  `en.js`, `fr.js`, `ro.js`, `pt.js` e `it.js`, con el motor
  `src/js/idiomas.js` de la base común. Menú, ajustes, «Cómo
  se juega», nombres y frases de las casillas especiales,
  mensajes, carteles y nombres para el lector de pantalla:
  nada va escrito suelto en el código ni en el HTML.
- **El español está completo**; los demás idiomas están
  preparados y vacíos a propósito, sin traducciones
  inventadas: lo que les falte sale en español (caída al
  español) hasta que se rellenen por tandas.
- **Selector «Idioma» en Ajustes**, con el nombre nativo de
  cada idioma. La primera vez se detecta el idioma del
  teléfono; la elección queda guardada y se puede cambiar
  también en mitad de partida, sin perder posición ni turno:
  tablero, marcador, turno, mensaje y cartel se repintan al
  momento en el idioma nuevo.
- **Las reglas van como configuración** en `config.js`
  (meta, casillas especiales, destinos, turnos de posada,
  pozo y cárcel): `logica.js` lee esos números y «Cómo se
  juega» los enseña, sin cambiar el comportamiento de
  siempre (oca de la 59 al jardín y gana, pozo con tope de
  3 turnos, cárcel 52 dos turnos, meta exacta con rebote).
- La caché sin conexión sube a la **v5**, con los archivos
  de idiomas dentro, para que el teléfono coja la versión
  entera, nunca mezclada.

## Accesibilidad (adelanto en local, 2026-12-28)

- **Ayuda para daltonismo en Ajustes**, guardada en el teléfono
  y cambiable también en mitad de partida (botón ⚙️ Ajustes en
  la barra de la partida; al volver se sigue donde se estaba).
  Con la ayuda, nada se distingue solo por color: las fichas
  llevan número siempre (1 y 2, también en el marcador) y con
  la ayuda la 1 es redonda y la 2 cuadrada redondeada; el turno
  lleva ▶ delante del nombre, borde grueso en su caja y anillo
  de rayas en su ficha; cada casilla especial mantiene su icono
  y su frase y gana su borde propio (continuo, de rayas, de
  puntos o doble según el tipo); la casilla donde caes se marca
  con marco de rayas y ▼, no solo con brillo; y el dado listo
  para tocar lleva anillo doble blanco y negro. Funciona igual
  en los cuatro temas, porque añade forma y símbolo sin cambiar
  los colores.
- **«Menos movimiento»** (`prefers-reduced-motion`): sin latidos,
  brillos ni transiciones, y los tiempos también se acortan en
  `juego.js` — el dado apenas rueda y no gira, la ficha sigue
  andando casilla a casilla pero breve, y en el salto no crece.
- **Lector de pantalla**: el dado dice su cara («Dado: 4») y solo
  invita a tocarlo cuando de verdad te toca; turno, dado, casilla
  y efecto («De oca en oca…») y resultado se anuncian en vivo
  (`aria-live`); cada casilla se puede recorrer con su nombre
  («Casilla 5: La oca»); y el cartel de fin es un aviso
  (`alertdialog`) que recibe el foco.
- La caché sin conexión subió a la **v4** con la
  accesibilidad (y a la v5 con los idiomas, arriba).

## Pulido de la tanda 11

- **Tema «Jardín de la oca»** nuevo en Ajustes (verde y crema,
  como el tablero de cartón), junto a clásico, oscuro y claro.
- **El dado se puede tocar para tirar**, igual que el botón: se
  enciende con un anillo dorado solo cuando de verdad te toca y
  se apaga mientras tira la máquina o la ficha anda.
- **Se ve de quién es el turno**: la ficha lleva anillo dorado y
  late suave, y su caja del marcador va resaltada.
- **Cada casilla buena suena distinta**: la oca «grazna», el
  puente sube nota a nota y los dados repiquetean, para
  reconocerla sin mirar. La casilla donde caes brilla un momento
  y la ficha crece un poco en el salto, como si volara.
- Manejo en el teléfono: sin zoom por doble toque, sin destello
  gris, nada se selecciona al tocar rápido, botón apagado que se
  nota apagado, foco visible con teclado y respeto a «menos
  movimiento» si el teléfono lo pide.

## Qué trae

- **Tablero de 63 casillas en espiral** (más la salida en la
  esquina): un cuadrado de 8 × 8, legible en el teléfono, con el
  número en cada casilla y la meta (el jardín, 63) en el centro.
- **Dado con animación**: rueda enseñando caras y se queda en la
  definitiva; la ficha anda casilla a casilla hasta su destino,
  y si cae en una casilla especial, la casilla se resalta, suena
  su sonido y la ficha salta deslizándose a donde le toque.
- **Fichas de jugador y máquina** (verde 1 y naranja 2), que se
  apartan un poco cuando comparten casilla. El marcador dice la
  casilla de cada uno y si está castigado sin tirar, y por qué.
- **Turnos**: contra la máquina tiras tú y luego tira ella sola
  (y repite sola si le toca otra tirada); **1 contra 1 local**
  en el mismo teléfono. Quien abre alterna en cada partida y el
  marcador suma las ganadas.
- **Rebote y llegada exacta**: si te pasas de la 63, llegas a la
  meta y retrocedes lo que sobre (en la 60 con un 5, terminas
  en la 61). La casilla donde termines tras el rebote cuenta,
  con su efecto si es especial.
- **Casillas especiales con su efecto tradicional**:
  - 🪿 **Ocas** (5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54 y
    59): «de oca en oca y tiro porque me toca», saltas a la oca
    siguiente y tiras otra vez. Desde la 59 saltas al jardín
    (63) y ganas.
  - 🌉 **Puentes** (6 y 12): «de puente a puente y tiro porque
    me lleva la corriente», pasas al otro puente y tiras otra
    vez (desde el 12 se vuelve al 6).
  - 🎲 **Dados** (26 y 53): «de dado a dado y tiro porque me ha
    tocado», pasas a la otra casilla de dados y tiras otra vez
    (desde la 53 se vuelve a la 26).
  - 🏠 **Posada** (19): pierdes un turno.
  - 🕳️ **Pozo** (31): sin tirar hasta que el otro caiga en el
    pozo y te rescate (se queda él), o pasen 3 turnos tuyos.
  - 🌀 **Laberinto** (42): retrocedes a la casilla 30.
  - 🔒 **Cárcel** (52): pierdes dos turnos.
  - 💀 **Calavera** (58): vuelves a la salida.
  - 🏁 **Jardín** (63): la meta, cayendo exacto.

  Hay variantes según el tablero de cartón (la cárcel a veces
  es la 56, el pozo a veces no tiene tope, desde la oca de la
  59 a veces no se gana…); aquí están las más habituales en
  España y que nunca bloquean una partida de dos. El salto de
  una especial no dispara el efecto de la casilla donde
  aterrizas (si no, puentes y dados serían un bucle sin fin).
- Todo lo de tu patrón, heredado de la base común: menú de
  inicio, ajustes guardados (idioma, tema, sonido, ayuda
  para daltonismo, volumen), «Cómo se
  juega» con cada casilla explicada, sonidos sin archivos
  (dado, paso, rebote, salto, castigo, fin), temas, manifest y
  service worker para jugar sin conexión, iconos SVG propios,
  online bloqueado «Próximamente», y diseño que encaja en
  vertical y en horizontal sin cortes.

La oca es un juego de suerte, así que **no hay selector de
dificultad**: sería mentir, el dado manda igual para los dos. Si
un día quieres una regla ajustable (por ejemplo, efectos de las
casillas especiales sí/no), se añade en `ajustes.js` y se bloquea
durante la partida, como en tus otros juegos.

## La estructura, archivo a archivo

```
oca/
├── index.html            Las pantallas (menú, ajustes, partida).
├── manifest.json         La ficha para instalarlo en el teléfono.
├── service-worker.js     La copia para jugar sin conexión.
├── icons/                Iconos SVG (192, 512 y maskable).
└── src/
    ├── css/
    │   ├── base.css      Aspecto del menú y los temas (base común).
    │   └── juego.css     Tablero, fichas, dado y panel.
    ├── idiomas/          Los textos: es, en, fr, ro, pt, it
    │                     (español completo, demás con
    │                     caída al español).
    └── js/
        ├── config.js     Identidad y reglas como configuración.
        ├── idiomas.js    El motor de idiomas (base común).
        ├── ajustes.js    Ajustes guardados (única fuente).
        ├── sonidos.js    Sonidos sin archivos.
        ├── pantallas.js  Mostrar pantallas y carteles.
        ├── logica.js     LAS REGLAS PURAS: espiral, dado,
        │                 avance, rebote, efecto de cada
        │                 casilla y el motor de turnos.
        ├── juego.js      Pantalla, animación y mensajes.
        └── app.js        Conecta todo.
```

La idea clave, como en el tres en raya: **las reglas están
separadas de la pantalla**. `logica.js` no sabe nada de botones,
y su motor de turnos (`jugarTirada`) es el mismo que usa la
pantalla y el que prueban las simulaciones: lo que se prueba es
exactamente lo que se juega. La pantalla solo enseña en orden
lo que el motor ya ha calculado (camino, salto, turnos
perdidos) y cuenta cada cosa con su frase.

## Probarlo en local

El service worker (jugar sin conexión) solo funciona servido por
http, no abriendo el archivo suelto. Para probarlo:

```
cd oca
python3 -m http.server 8000
```

y abrir `http://localhost:8000` en el navegador.

Las pruebas de estas tandas están un nivel más arriba, en
`../pruebas.mjs` (`node pruebas.mjs` desde `11-oca-pulido/`).

## Pendiente conocido

- El icono de iPhone (`apple-touch-icon`) tiene que ser PNG; se
  añadirá cuando haya una vía de subida binaria, igual que en el
  dominó. Para Play Store también hará falta un PNG de 512.
- Guardar la partida para continuarla no viene en la base común;
  se puede añadir cuando decidas que todos tus juegos lo lleven.
- Online: solo está el hueco en el menú («Próximamente»). Montar
  servidor y cuentas necesita tus decisiones.

## Versión visible y memoria sin conexión

En la esquina inferior derecha se ve en pequeño la versión
que se está jugando, también con lector de
pantalla («Versión» y su número). El número vive en un único sitio,
`src/js/version.js`: de ahí salen el indicador y el nombre de
la caché sin conexión. Para publicar cualquier arreglo
futuro basta subir ese número; no hay que tocar el indicador
ni la caché a mano.

## Cómo se numeran las versiones

Este juego usa el sistema de versiones de tres números, como los
programas serios. La versión se ve en pequeño en la esquina inferior
derecha de la pantalla y su única fuente es `src/js/version.js`.

- **0.x.y** — antes de la primera publicación pública: el juego se
  está preparando y probando.
- **1.0.0** — la primera publicación pública (en itch.io).
- **1.1.0** — funciones nuevas: sube el número del medio.
- **1.1.1** — correcciones de fallos: sube el último número.
- **2.0.0** — cambios grandes que rompen lo anterior: sube el
  primer número.

El historial de qué lleva cada versión está en
[CHANGELOG.md](CHANGELOG.md). Aparte va un contador interno e
invisible (`CACHE_BUILD` en `version.js`) que solo renueva la
memoria sin conexión en cada subida, para que el teléfono descargue
siempre el juego nuevo entero.

> **Cambio de numeración (29 de diciembre de 2026):** hasta ahora contábamos las subidas de prueba y este juego iba por la «v6» interna. Desde hoy se usa el sistema serio de tres números y esa misma versión se ve como **0.6.0**. Es solo un cambio de nombre de la versión: no cambia cómo se juega.
