/* ============================================================
   logica.js — LAS REGLAS PURAS DE LA OCA (completa)
   ------------------------------------------------------------
   Aquí no hay pantalla ni botones: solo las reglas, para
   poder probarlas miles de veces sin abrir el juego
   (pruebas.mjs hace justo eso).

   Trae: tablero de 63 casillas en espiral, dado de 1 a 6,
   avance casilla a casilla, rebote al pasarse de la meta,
   llegada EXACTA a la 63 para ganar y el efecto de todas
   las casillas especiales tradicionales:

     ocas (5…59)  de oca en oca y tiro porque me toca
     puentes (6, 12)  de puente a puente… y tiro otra vez
     posada (19)  pierdes un turno
     dados (26, 53)  de dado a dado… y tiro otra vez
     pozo (31)  sin tirar hasta que el otro caiga y te
                rescate, o pasen 3 turnos tuyos
     laberinto (42)  retrocedes a la 30
     cárcel (52)  pierdes dos turnos
     calavera (58)  vuelves a la salida
     jardín (63)  la meta

   Hay variantes según el tablero de cartón (la cárcel a
   veces es la 56, el pozo a veces no tiene tope…); aquí se
   han elegido las más habituales en España y que nunca
   dejan una partida de dos bloqueada para siempre. En
   «Cómo se juega» están escritas tal cual se juegan aquí.

   Los NÚMEROS de estas reglas (meta, casillas especiales,
   destinos y turnos de castigo) viven como configuración
   en config.js y este archivo los lee de ahí; los NOMBRES
   de las casillas viven en src/idiomas/ (casilla.oca,
   casilla.puente…), porque son textos del jugador. Aquí
   solo quedan el tipo y el icono de cada especial.
   ============================================================ */

(function () {
  'use strict';

  // Las reglas como configuración (config.js). Si faltara
  // la configuración, se usan los valores tradicionales de
  // siempre, para que las reglas nunca queden a medias.
  var REGLAS = (window.CONFIG_JUEGO && window.CONFIG_JUEGO.reglas) || {};
  var META = REGLAS.meta || 63;
  var COLUMNAS = REGLAS.columnas || 8;
  var FILAS = REGLAS.filas || 8; // 8 x 8 = 64: salida + 63 casillas
  var CARAS_DADO = REGLAS.carasDado || 6;
  var OCAS = REGLAS.ocas || [5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59];
  var PUENTES = REGLAS.puentes || [6, 12];
  var DADOS = REGLAS.dados || [26, 53];
  var POSADA = REGLAS.posada || { casilla: 19, turnos: 1 };
  var POZO = REGLAS.pozo || { casilla: 31, turnos: 3 };
  var CARCEL = REGLAS.carcel || { casilla: 52, turnos: 2 };
  var LABERINTO = REGLAS.laberinto || { casilla: 42, destino: 30 };
  var CALAVERA = REGLAS.calavera || { casilla: 58, destino: 0 };
  var ULTIMA_OCA_AL_JARDIN = REGLAS.ultimaOcaSaltaAlJardin !== false;
  var TURNOS_POZO = POZO.turnos; // tope del pozo si nadie te rescata

  /* Casillas especiales del tablero tradicional español,
     montadas desde la configuración: tipo e icono. El
     nombre que ve el jugador está en src/idiomas/
     (casilla.oca, casilla.puente…); su efecto lo calcula
     efectoDe() más abajo, en un solo sitio. */
  var ICONOS = {
    oca: '🪿', puente: '🌉', posada: '🏠', dados: '🎲',
    pozo: '🕳️', laberinto: '🌀', carcel: '🔒',
    calavera: '💀', meta: '🏁'
  };
  var ESPECIALES = {};
  function marcarEspecial(casilla, tipo) {
    ESPECIALES[casilla] = { tipo: tipo, icono: ICONOS[tipo] };
  }
  OCAS.forEach(function (n) { marcarEspecial(n, 'oca'); });
  PUENTES.forEach(function (n) { marcarEspecial(n, 'puente'); });
  DADOS.forEach(function (n) { marcarEspecial(n, 'dados'); });
  marcarEspecial(POSADA.casilla, 'posada');
  marcarEspecial(POZO.casilla, 'pozo');
  marcarEspecial(LABERINTO.casilla, 'laberinto');
  marcarEspecial(CARCEL.casilla, 'carcel');
  marcarEspecial(CALAVERA.casilla, 'calavera');
  marcarEspecial(META, 'meta');

  function especialDe(casilla) {
    return ESPECIALES[casilla] || null;
  }

  /* --- El efecto de caer en una casilla ---
     Devuelve null si es normal. Si es especial:
       tipo, icono:  qué casilla es (su nombre, en idiomas)
       destino:     dónde queda la ficha tras el efecto
                    (la misma casilla si no se mueve)
       tiraOtraVez: true en ocas, puentes y dados
       pierdeTurnos: turnos propios que se quedará sin tirar
       enPozo:      true solo en el pozo (para el rescate)
       gana:        true solo llegando al jardín (63),
                    también saltando desde la oca de la 59,
                    que es la última oca antes del jardín

     OJO: el destino de un salto NO vuelve a disparar su
     efecto. Si el puente de la 6 te deja en el de la 12,
     no rebotas al 6 otra vez: tiras de nuevo y ya está.
     Lo mismo con las ocas y los dados. Sin esta regla,
     puentes y dados serían un bucle sin fin. */
  function efectoDe(casilla) {
    var especial = especialDe(casilla);
    if (!especial) return null;

    var efecto = {
      tipo: especial.tipo,
      icono: especial.icono,
      casilla: casilla,
      destino: casilla,
      tiraOtraVez: false,
      pierdeTurnos: 0,
      enPozo: false,
      gana: false
    };

    switch (especial.tipo) {
      case 'oca': {
        var siguiente = OCAS[OCAS.indexOf(casilla) + 1];
        // Tras la última oca (la 59) no hay más ocas: la
        // siguiente es el jardín (63), y llegar ahí es
        // ganar (config.js: ultimaOcaSaltaAlJardin).
        if (siguiente === undefined && ULTIMA_OCA_AL_JARDIN) {
          siguiente = META;
        }
        efecto.destino = siguiente === undefined ? casilla : siguiente;
        efecto.tiraOtraVez = efecto.destino !== META;
        efecto.gana = efecto.destino === META;
        break;
      }
      case 'puente':
        efecto.destino = casilla === PUENTES[0] ? PUENTES[1] : PUENTES[0];
        efecto.tiraOtraVez = true;
        break;
      case 'dados':
        efecto.destino = casilla === DADOS[0] ? DADOS[1] : DADOS[0];
        efecto.tiraOtraVez = true;
        break;
      case 'posada':
        efecto.pierdeTurnos = POSADA.turnos;
        break;
      case 'pozo':
        efecto.pierdeTurnos = TURNOS_POZO;
        efecto.enPozo = true;
        break;
      case 'laberinto':
        efecto.destino = LABERINTO.destino;
        break;
      case 'carcel':
        efecto.pierdeTurnos = CARCEL.turnos;
        break;
      case 'calavera':
        efecto.destino = CALAVERA.destino; // la salida
        break;
      case 'meta':
        efecto.gana = true;
        break;
    }
    return efecto;
  }

  /* --- La espiral ---
     El recorrido entra por la esquina superior izquierda,
     recorre el borde en el sentido de las agujas del reloj
     y se va cerrando hacia dentro hasta la meta, en el
     centro. La primera posición de la espiral es la salida
     (casilla 0, en la esquina) y la última la meta (63).
     Se calcula una sola vez: COORDENADAS[n] dice en qué
     columna y fila (desde 0) se dibuja la casilla n. */
  var COORDENADAS = (function () {
    var coords = []; // coords[0] = salida, coords[63] = meta
    var izquierda = 0, derecha = COLUMNAS - 1;
    var arriba = 0, abajo = FILAS - 1;
    var col, fila;

    while (izquierda <= derecha && arriba <= abajo) {
      for (col = izquierda; col <= derecha; col++) {
        coords.push({ columna: col, fila: arriba });
      }
      arriba++;
      for (fila = arriba; fila <= abajo; fila++) {
        coords.push({ columna: derecha, fila: fila });
      }
      derecha--;
      if (arriba <= abajo) {
        for (col = derecha; col >= izquierda; col--) {
          coords.push({ columna: col, fila: abajo });
        }
        abajo--;
      }
      if (izquierda <= derecha) {
        for (fila = abajo; fila >= arriba; fila--) {
          coords.push({ columna: izquierda, fila: fila });
        }
        izquierda++;
      }
    }
    return coords;
  })();

  function coordenadaDe(casilla) {
    return COORDENADAS[casilla] || null;
  }

  /* --- El dado --- */
  function tirarDado(azar) {
    var r = (azar || Math.random)();
    return 1 + Math.floor(r * CARAS_DADO); // de 1 a 6, nunca 0 ni 7
  }

  /* --- Mover una ficha con el dado ---
     Desde `posicion` (0 = salida) avanzando `dado` casillas.
     Devuelve:
       camino:  las casillas pisadas, una a una, para animar
                la ficha paso a paso (incluye la ida hasta la
                meta y la vuelta si hay rebote).
       destino: dónde termina el avance del dado, ANTES del
                efecto de la casilla especial si la hay.
       rebote:  true si se pasó de la meta y retrocedió.
       gana:    true solo si cae EXACTO en la 63.
     Ejemplo: en la 60 con un 5 -> 61, 62, 63, 62, 61. */
  function mover(posicion, dado) {
    var camino = [];
    var actual = posicion;
    var direccion = 1;

    for (var paso = 0; paso < dado; paso++) {
      if (actual === META) direccion = -1; // rebote en la meta
      actual += direccion;
      camino.push(actual);
    }

    return {
      camino: camino,
      destino: actual,
      rebote: posicion + dado > META,
      gana: actual === META
    };
  }

  /* ==========================================================
     EL MOTOR DE TURNOS
     ----------------------------------------------------------
     El estado de una partida vive en UN solo objeto, y tanto
     la pantalla como las simulaciones usan el mismo motor:
     así lo que se prueba es exactamente lo que se juega.

       estado = {
         posiciones: { A: 0, B: 0 },
         turno: 'A' | 'B',          // a quién le toca tirar
         espera: { A: 0, B: 0 },    // turnos propios que
                                    // cada uno se salta
         motivoEspera: { A: null, B: null },
         enPozo: { A: false, B: false },
         ganador: null | 'A' | 'B'
       }

     jugarTirada(estado, dado) hace TODO lo que pasa con una
     tirada: avanza, aplica el efecto de la casilla, apunta
     castigos y rescates, decide si tira otra vez o pasa el
     turno, y salta automáticamente los turnos perdidos de
     quien sea (devolviéndolos en `saltos` para poder
     contarlos en pantalla). Al volver, estado.turno es
     siempre alguien que SÍ puede tirar (o hay ganador).
     ========================================================== */

  function rivalDe(ficha) { return ficha === 'A' ? 'B' : 'A'; }

  function nuevoEstado(abre) {
    return {
      posiciones: { A: 0, B: 0 },
      turno: abre === 'B' ? 'B' : 'A',
      espera: { A: 0, B: 0 },
      motivoEspera: { A: null, B: null },
      enPozo: { A: false, B: false },
      ganador: null
    };
  }

  /* Saltar los turnos perdidos que toquen: mientras a quien
     le toca tenga espera, pierde ese turno (se le resta uno)
     y el turno pasa al otro. Si los dos están castigados a
     la vez, se van restando por turnos hasta que uno puede
     tirar: nunca hay bloqueo. Devuelve la lista de saltos
     { ficha, motivo, quedan } en el orden en que ocurren. */
  function procesarEsperas(estado) {
    var saltos = [];
    while (!estado.ganador && estado.espera[estado.turno] > 0) {
      var ficha = estado.turno;
      estado.espera[ficha]--;
      saltos.push({
        ficha: ficha,
        motivo: estado.motivoEspera[ficha],
        quedan: estado.espera[ficha]
      });
      if (estado.espera[ficha] === 0) {
        estado.motivoEspera[ficha] = null;
        estado.enPozo[ficha] = false; // salió del pozo por tiempo
      }
      estado.turno = rivalDe(ficha);
    }
    return saltos;
  }

  function jugarTirada(estado, dado) {
    var ficha = estado.turno;
    var rival = rivalDe(ficha);
    var desde = estado.posiciones[ficha];
    var movimiento = mover(desde, dado);
    var efecto = efectoDe(movimiento.destino);
    var rescatado = null;

    // La ficha queda donde diga el efecto (o el dado).
    estado.posiciones[ficha] = efecto ? efecto.destino : movimiento.destino;

    if (efecto) {
      if (efecto.enPozo && estado.enPozo[rival]) {
        // Caer en el pozo rescata al que estaba dentro:
        // sale libre y te quedas tú en su lugar.
        estado.espera[rival] = 0;
        estado.motivoEspera[rival] = null;
        estado.enPozo[rival] = false;
        rescatado = rival;
      }
      if (efecto.pierdeTurnos > 0) {
        estado.espera[ficha] = efecto.pierdeTurnos;
        estado.motivoEspera[ficha] = efecto.tipo;
        estado.enPozo[ficha] = efecto.enPozo;
      }
      if (efecto.gana) estado.ganador = ficha;
    }

    var tiraOtraVez = !estado.ganador && !!(efecto && efecto.tiraOtraVez);
    var saltos = [];
    if (!estado.ganador && !tiraOtraVez) {
      estado.turno = rival;
      saltos = procesarEsperas(estado);
    }

    return {
      ficha: ficha,
      dado: dado,
      desde: desde,
      camino: movimiento.camino,
      rebote: movimiento.rebote,
      casillaDado: movimiento.destino, // donde cayó con el dado
      efecto: efecto,                  // null si era normal
      destinoFinal: estado.posiciones[ficha],
      rescatado: rescatado,            // rival liberado del pozo
      tiraOtraVez: tiraOtraVez,
      gana: estado.ganador === ficha,
      saltos: saltos,                  // turnos perdidos saltados
      siguienteTurno: estado.turno
    };
  }

  /* --- Una partida entera, sin pantalla ---
     Dos fichas ('A' y 'B') juegan con el motor de arriba
     hasta que una gana. Sirve para simular miles de
     partidas en las pruebas: siempre hay ganador, nadie se
     sale del tablero y los castigos nunca bloquean.
     También cuenta cuántas veces cae cada efecto, para ver
     que las casillas especiales salen de verdad. */
  function simularPartida(azar, abre) {
    var estado = nuevoEstado(abre);
    var tiradas = 0;
    var efectos = {};

    while (!estado.ganador && tiradas < 10000) { // tope, nunca se alcanza
      var resultado = jugarTirada(estado, tirarDado(azar));
      tiradas++;
      if (resultado.efecto) {
        var tipo = resultado.efecto.tipo;
        efectos[tipo] = (efectos[tipo] || 0) + 1;
        if (resultado.efecto.gana && tipo === 'oca') {
          efectos['jardin-desde-oca'] = (efectos['jardin-desde-oca'] || 0) + 1;
        }
      }
    }
    return {
      ganador: estado.ganador,
      tiradas: tiradas,
      posiciones: estado.posiciones,
      efectos: efectos
    };
  }

  window.LogicaOca = {
    META: META,
    COLUMNAS: COLUMNAS,
    FILAS: FILAS,
    ESPECIALES: ESPECIALES,
    REGLAS: REGLAS,
    OCAS: OCAS,
    TURNOS_POZO: TURNOS_POZO,
    especialDe: especialDe,
    efectoDe: efectoDe,
    coordenadaDe: coordenadaDe,
    tirarDado: tirarDado,
    mover: mover,
    rivalDe: rivalDe,
    nuevoEstado: nuevoEstado,
    procesarEsperas: procesarEsperas,
    jugarTirada: jugarTirada,
    simularPartida: simularPartida
  };
})();
