/* ============================================================
   juego.js — LA OCA (pantalla, dado y turnos)
   ------------------------------------------------------------
   Las reglas puras están en logica.js, incluido el motor
   de turnos (jugarTirada): avance, rebote, efecto de cada
   casilla especial, tirar otra vez, turnos perdidos y
   rescate del pozo. Aquí está lo que se ve y se toca: el
   tablero en espiral de 63 casillas (más la salida), las
   dos fichas, el dado con su animación y el marcador.

   Contrato con la base (igual que en la plantilla):
     Juego.iniciar(modo, ajustes, avisos)
     Juego.detener()

   Una «partida» desde el menú es una serie de partidas: el
   marcador suma las ganadas y quien abre alterna en cada
   una, porque abrir da ventaja. Salir al menú y volver a
   entrar empieza un marcador nuevo.

   Todos los textos salen de src/idiomas/ (Idiomas.t): aquí
   no se escribe ninguna frase suelta. Al cambiar el idioma
   en mitad de partida, repintar() vuelve a pintar la
   pantalla entera —tablero, marcador, turno, mensaje y
   cartel si se ve— sin tocar posiciones ni turno: el
   mensaje y el turno se guardan como «cómo se dicen», no
   como texto ya escrito, para poder decirlos otra vez en
   el idioma nuevo.

   OJO, dos estados y cada uno manda en lo suyo:
     - `estado` es el motor de logica.js: la verdad de la
       partida (posiciones finales, turno, castigos).
     - `posicionesVisual` es dónde se pinta cada ficha
       mientras anda casilla a casilla o salta por un
       efecto. Al terminar cada tirada, las dos coinciden.
   ============================================================ */

(function () {
  'use strict';

  var Logica = window.LogicaOca;

  // Tiempos de la animación, en milisegundos.
  var MS_DADO = 650;        // lo que dura rodando el dado
  var MS_CARA_DADO = 90;    // cada cara que se ve al rodar
  var MS_PASO = 240;        // cada casilla que pisa la ficha
  var MS_SALTO = 600;       // pausa para ver el efecto y el salto
  var MS_ESPERA_MAQUINA = 700; // respiro antes de que tire la máquina

  // «Menos movimiento»: si el teléfono lo pide, el CSS ya
  // quita latidos, brillos y transiciones; aquí se acortan
  // también los tiempos. La ficha sigue andando casilla a
  // casilla (para que se vea el camino), pero breve; el dado
  // apenas rueda y no gira, y en el salto la ficha no crece.
  // Se pregunta en cada tirada, por si el ajuste del teléfono
  // cambia con el juego abierto.
  function menosMovimiento() {
    return !!(window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function tiempos() {
    if (!menosMovimiento()) {
      return {
        dado: MS_DADO, cara: MS_CARA_DADO, paso: MS_PASO,
        salto: MS_SALTO, esperaMaquina: MS_ESPERA_MAQUINA
      };
    }
    return { dado: 180, cara: 90, paso: 90, salto: 250, esperaMaquina: 400 };
  }

  // --- Estado: todo en un solo sitio, como manda la base ---
  var modo = 'maquina';        // 'maquina' | 'local'
  var avisos = null;
  var estado = Logica.nuevoEstado('A'); // el motor (logica.js)
  var posicionesVisual = { A: 0, B: 0 }; // dónde se pinta cada ficha
  // Castigos tal como se enseñan en el marcador: se copian
  // del motor al terminar cada tirada, para que el marcador
  // no adelante acontecimientos mientras la ficha anda.
  var esperaEnPantalla = { A: 0, B: 0 };
  var motivoEnPantalla = { A: null, B: null };
  var turnoEnPantalla = 'A';   // de quién se dice que es el turno
  var abrePartida = 'A';
  var partidaEnCurso = false;
  var ocupado = false;         // dado rodando, ficha andando o saltando
  var marcador = { A: 0, B: 0 };
  var temporizadores = [];
  // Número de partida: una tirada programada de una partida
  // vieja no debe colarse en la nueva (p. ej. si sales al
  // menú y entras otra vez muy rápido).
  var numeroPartida = 0;
  var tableroDibujado = false;
  var iniciado = false; // ya se ha entrado en una partida alguna vez
  // Turno y mensaje guardados como función que los dice, y
  // el fin de partida igual: al cambiar de idioma se vuelven
  // a decir en el idioma nuevo sin perder la partida.
  var turnoFn = null;
  var mensajeFn = null;
  var finActual = null; // { titulo: fn, texto: fn } del último fin
  var elementosCasilla = [];   // para destacar la casilla del efecto
  var casillaDestacada = null;

  function $(id) { return document.getElementById(id); }
  function t(clave, parametros) { return window.Idiomas.t(clave, parametros); }

  function nombreDe(ficha) {
    if (modo === 'local') {
      return t(ficha === 'A' ? 'jugador.uno' : 'jugador.dos');
    }
    return t(ficha === 'A' ? 'jugador.tu' : 'jugador.maquina');
  }

  // «Tú sacas» frente a «La máquina saca» / «Jugador 1 saca»:
  // cada frase tiene su forma para ti (clave acabada en Tu)
  // y su forma para el otro, en el archivo de idioma.
  function esTu(ficha) {
    return modo === 'maquina' && ficha === 'A';
  }
  function frase(clave, ficha, parametros) {
    return t(esTu(ficha) ? clave + 'Tu' : clave, parametros);
  }

  function esTurnoMaquina() {
    return modo === 'maquina' && turnoEnPantalla === 'B';
  }

  function programar(fn, ms) {
    var partida = numeroPartida;
    var id = setTimeout(function () {
      if (partida !== numeroPartida) return; // partida vieja: se descarta
      fn();
    }, ms);
    temporizadores.push(id);
    return id;
  }

  function cancelarTemporizadores() {
    temporizadores.forEach(function (id) { clearTimeout(id); });
    temporizadores = [];
  }

  // --- Dibujar el tablero una sola vez ---
  // Las 64 posiciones de la espiral (salida + 63) se crean
  // desde logica.js: la pantalla no decide dónde va cada
  // casilla, solo la pinta donde la lógica dice.
  function dibujarTablero() {
    if (tableroDibujado) return;
    tableroDibujado = true;
    var rejilla = $('rejillaOca');

    for (var n = 0; n <= Logica.META; n++) {
      var coord = Logica.coordenadaDe(n);
      var especial = Logica.especialDe(n);
      var casilla = document.createElement('div');
      casilla.className = 'casilla-oca' +
        (n === 0 ? ' salida' : '') +
        (especial ? ' especial especial-' + especial.tipo : '') +
        ((coord.columna + coord.fila) % 2 === 0 ? ' clara' : ' oscura');
      casilla.style.gridColumn = String(coord.columna + 1);
      casilla.style.gridRow = String(coord.fila + 1);
      // Nombre claro para el lector de pantalla («Casilla 5:
      // La oca»); el número y el icono de dentro son solo
      // para la vista, para que no se lean dos veces.
      casilla.setAttribute('role', 'img');
      nombrarCasilla(casilla, n, especial);

      var numero = document.createElement('span');
      numero.className = 'numero-casilla';
      numero.setAttribute('aria-hidden', 'true');
      numero.textContent = n === 0 ? t('tablero.salidaCorta') : String(n);
      casilla.appendChild(numero);

      if (especial) {
        var icono = document.createElement('span');
        icono.className = 'icono-casilla';
        icono.setAttribute('aria-hidden', 'true');
        icono.textContent = especial.icono;
        casilla.appendChild(icono);
      }
      rejilla.appendChild(casilla);
      elementosCasilla[n] = casilla;
    }
  }

  // Nombre de una casilla para el lector de pantalla, en el
  // idioma elegido («Salida», «Casilla 5: La oca»…).
  function nombrarCasilla(casilla, n, especial) {
    casilla.setAttribute('aria-label',
      n === 0 ? t('tablero.salida') :
      especial
        ? t('tablero.casillaEspecial',
            { casilla: n, nombre: t('casilla.' + especial.tipo) })
        : t('tablero.casilla', { casilla: n }));
  }

  // Al cambiar de idioma, las casillas ya dibujadas se
  // renombran sin redibujar el tablero.
  function repintarTableroTextos() {
    if (!tableroDibujado) return;
    for (var n = 0; n <= Logica.META; n++) {
      var casilla = elementosCasilla[n];
      if (!casilla) continue;
      nombrarCasilla(casilla, n, Logica.especialDe(n));
      if (n === 0 && casilla.children[0]) {
        casilla.children[0].textContent = t('tablero.salidaCorta');
      }
    }
  }

  // Resaltar la casilla donde ha caído (y a donde salta).
  function destacar(casilla) {
    if (casillaDestacada !== null && elementosCasilla[casillaDestacada]) {
      elementosCasilla[casillaDestacada].classList.remove('destacada');
    }
    casillaDestacada = casilla;
    if (casilla !== null && elementosCasilla[casilla]) {
      elementosCasilla[casilla].classList.add('destacada');
    }
  }

  // --- Pintar: la pantalla refleja el estado, nunca al revés ---
  function pintarFicha(ficha) {
    var coord = Logica.coordenadaDe(posicionesVisual[ficha]);
    var elemento = $(ficha === 'A' ? 'fichaA' : 'fichaB');
    // Centro de su casilla, en porcentaje del tablero.
    elemento.style.left = ((coord.columna + 0.5) / Logica.COLUMNAS * 100) + '%';
    elemento.style.top = ((coord.fila + 0.5) / Logica.FILAS * 100) + '%';
    // Si las dos fichas comparten casilla, se apartan un
    // poco para que se vean las dos. En el salto largo la
    // ficha crece un poco, como si volara (tanda 11).
    var juntas = posicionesVisual.A === posicionesVisual.B;
    var escala = elemento.classList.contains('salto-largo') ? ' scale(1.3)' : '';
    elemento.style.transform = 'translate(' +
      (juntas ? (ficha === 'A' ? '-85%' : '-15%') : '-50%') + ', -50%)' + escala;
    // Anillo dorado en la ficha de quien tiene el turno.
    elemento.classList.toggle('de-turno',
      partidaEnCurso && turnoEnPantalla === ficha);
  }

  function textoPosicion(ficha) {
    var texto = posicionesVisual[ficha] === 0
      ? t('partida.enLaSalida')
      : t('partida.enCasilla', { casilla: posicionesVisual[ficha] });
    if (esperaEnPantalla[ficha] > 0) {
      texto += t(esperaEnPantalla[ficha] === 1
          ? 'partida.sinTirar' : 'partida.sinTirarPlural', {
        turnos: esperaEnPantalla[ficha],
        motivo: t('motivo.' + motivoEnPantalla[ficha])
      });
    }
    return texto;
  }

  function pintar() {
    $('modoTexto').textContent = !iniciado
      ? t('partida.titulo')
      : t(modo === 'local' ? 'partida.modoLocal' : 'partida.modoMaquina');
    pintarFicha('A');
    pintarFicha('B');
    $('marcadorANombre').textContent = nombreDe('A');
    $('marcadorBNombre').textContent = nombreDe('B');
    $('marcadorA').textContent = String(marcador.A);
    $('marcadorB').textContent = String(marcador.B);
    $('posicionA').textContent = textoPosicion('A');
    $('posicionB').textContent = textoPosicion('B');
    // Y su caja del marcador, también resaltada (tanda 11).
    $('marcadorCajaA').classList.toggle('de-turno',
      partidaEnCurso && turnoEnPantalla === 'A');
    $('marcadorCajaB').classList.toggle('de-turno',
      partidaEnCurso && turnoEnPantalla === 'B');
    $('btnOtraPartida').classList.toggle('oculta', partidaEnCurso);
    pintarBotonDado();
  }

  function pintarBotonDado() {
    var boton = $('btnTirar');
    boton.disabled = !partidaEnCurso || ocupado || esTurnoMaquina();
    // El dado se puede tocar para tirar, igual que el botón:
    // se enciende solo cuando de verdad te toca (tanda 11).
    var dado = $('dado');
    dado.disabled = boton.disabled;
    dado.classList.toggle('tocable', !boton.disabled);
    nombrarDado();
    boton.textContent = esTurnoMaquina()
      ? t('partida.tiraMaquina')
      : modo === 'local'
        ? t('partida.tirarDadoLocal', { nombre: nombreDe(turnoEnPantalla) })
        : t('partida.tirarDado');
  }

  function decirTurno(tiraOtraVez) {
    var ficha = turnoEnPantalla;
    turnoFn = function () {
      if (tiraOtraVez) {
        return esTurnoMaquina()
          ? t('turno.otraVezMaquina')
          : frase('turno.otraVez', ficha, { nombre: nombreDe(ficha) });
      }
      return esTurnoMaquina()
        ? t('turno.maquina')
        : t('turno.de', { nombre: nombreDe(ficha) });
    };
    $('turnoTexto').textContent = turnoFn();
    pintarBotonDado();
  }

  // El mensaje se guarda como función que lo dice, para
  // poder repetirlo en otro idioma si se cambia en mitad
  // de partida.
  function decirMensaje(fn) {
    mensajeFn = fn;
    $('mensajeTexto').textContent = mensajeFn();
  }

  // --- El dado: se pinta con puntos, como un dado de verdad ---
  var PUNTOS = {
    1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8]
  };

  var caraDado = 6; // la cara que se ve, para nombrarla bien

  function pintarDado(cara) {
    caraDado = cara;
    var dado = $('dado');
    for (var i = 0; i < 9; i++) {
      dado.children[i].classList.toggle(
        'punto-visible', PUNTOS[cara].indexOf(i) !== -1);
    }
    nombrarDado();
  }

  // Nombre del dado para el lector de pantalla: dice la cara
  // («Dado: 4») y solo invita a tocarlo cuando de verdad te
  // toca; si no, no promete un toque que no hace nada.
  function nombrarDado() {
    var tocable = partidaEnCurso && !ocupado && !esTurnoMaquina();
    $('dado').setAttribute('aria-label', tocable
      ? t('partida.dadoTocalo', { cara: caraDado })
      : t('partida.dado', { cara: caraDado }));
  }

  // --- Flujo de una partida ---
  function empezarPartida() {
    numeroPartida++;
    cancelarTemporizadores();
    // Avisar a la base: hay partida en curso.
    if (avisos && avisos.nuevaRonda) avisos.nuevaRonda();
    estado = Logica.nuevoEstado(abrePartida);
    posicionesVisual = { A: 0, B: 0 };
    esperaEnPantalla = { A: 0, B: 0 };
    motivoEnPantalla = { A: null, B: null };
    turnoEnPantalla = estado.turno;
    partidaEnCurso = true;
    ocupado = false;
    finActual = null;
    destacar(null);
    pintarDado(6);
    pintar();
    decirTurno(false);
    var abre = turnoEnPantalla;
    decirMensaje(function () {
      return frase('mensaje.abre', abre, { nombre: nombreDe(abre) });
    });
    if (esTurnoMaquina()) programarMaquina();
  }

  function terminarPartida(resultado) {
    var ganador = resultado.ficha;
    partidaEnCurso = false;
    ocupado = false;
    marcador[ganador]++;
    var marcadorFinal = { A: marcador.A, B: marcador.B };
    var desdeOca = !!(resultado.efecto &&
      resultado.efecto.tipo === 'oca');
    var casillaOca = resultado.efecto ? resultado.efecto.casilla : null;

    // Título y texto como funciones: si se cambia el idioma
    // con el cartel a la vista, se dicen en el idioma nuevo.
    finActual = {
      titulo: function () {
        if (modo === 'maquina') {
          return t(ganador === 'A' ? 'fin.hasGanado' : 'fin.ganaMaquina');
        }
        return t('fin.gana', { nombre: nombreDe(ganador) });
      },
      texto: function () {
        var comoLlego = frase(
          desdeOca ? 'fin.textoOca' : 'fin.textoExacto', ganador, {
            nombre: nombreDe(ganador),
            desde: casillaOca,
            meta: Logica.META
          });
        return comoLlego + t('fin.marcador', {
          marcadorA: marcadorFinal.A, marcadorB: marcadorFinal.B
        });
      }
    };

    if (modo === 'maquina' && ganador === 'A') {
      window.Sonidos.acierto();
    } else {
      window.Sonidos.fin();
    }

    sincronizarEspera();
    pintar();
    turnoFn = finActual.titulo;
    $('turnoTexto').textContent = turnoFn();
    decirMensaje(finActual.texto);

    // La próxima partida abre el otro: abrir da ventaja y
    // así se reparte.
    abrePartida = Logica.rivalDe(abrePartida);

    // Cartel de fin: la base lo enseña una sola vez por
    // partida.
    avisos.fin(finActual.titulo(), finActual.texto());
  }

  function sincronizarEspera() {
    esperaEnPantalla = { A: estado.espera.A, B: estado.espera.B };
    motivoEnPantalla = { A: estado.motivoEspera.A, B: estado.motivoEspera.B };
  }

  // Tira el dado quien tenga el turno: anima las caras,
  // deja la definitiva y luego anda la ficha paso a paso.
  // El motor (logica.js) ya ha calculado todo lo que pasa
  // con esta tirada; aquí solo se enseña en orden.
  function tirar() {
    if (!partidaEnCurso || ocupado) return;
    ocupado = true;
    destacar(null);
    pintarBotonDado();
    window.Sonidos.dado();

    var cara = Logica.tirarDado(Math.random);
    var resultado = Logica.jugarTirada(estado, cara);
    var t = tiempos();
    var carasVistas = 0;
    var carasTotales = Math.round(t.dado / t.cara);

    function rodar() {
      carasVistas++;
      if (carasVistas < carasTotales) {
        pintarDado(Logica.tirarDado(Math.random));
        // Con «menos movimiento» el dado no gira: solo
        // enseña una cara y se queda en la definitiva.
        if (!menosMovimiento()) {
          $('dado').classList.toggle('rodando', carasVistas % 2 === 0);
        }
        programar(rodar, t.cara);
        return;
      }
      $('dado').classList.remove('rodando');
      pintarDado(cara);
      decirMensaje(function () {
        return frase('mensaje.saca', resultado.ficha, {
          nombre: nombreDe(resultado.ficha), dado: cara
        });
      });
      andar(resultado);
    }
    rodar();
  }

  function andar(resultado) {
    var paso = 0;
    var msPaso = tiempos().paso;

    function darPaso() {
      if (paso < resultado.camino.length) {
        posicionesVisual[resultado.ficha] = resultado.camino[paso];
        paso++;
        window.Sonidos.paso();
        pintar();
        programar(darPaso, msPaso);
        return;
      }
      llegar(resultado);
    }
    programar(darPaso, msPaso);
  }

  // La ficha ha llegado a la casilla del dado: si es
  // especial, se cuenta su efecto, suena y la ficha salta
  // (o se queda castigada) antes de pasar el turno.
  function llegar(resultado) {
    decirMensaje(function () { return mensajeDeTirada(resultado); });
    destacar(resultado.casillaDado);

    var efecto = resultado.efecto;
    if (resultado.rebote && !efecto) window.Sonidos.rebote();

    if (efecto && efecto.destino !== resultado.casillaDado) {
      // Salto: oca, puente, dados, laberinto o calavera.
      // Cada casilla buena suena distinta (tanda 11).
      if (efecto.tipo === 'laberinto' || efecto.tipo === 'calavera') {
        window.Sonidos.castigo();
      } else if (window.Sonidos[efecto.tipo]) {
        window.Sonidos[efecto.tipo]();
      } else {
        window.Sonidos.salto();
      }
      var elemento = $(resultado.ficha === 'A' ? 'fichaA' : 'fichaB');
      var msSalto = tiempos().salto;
      programar(function () {
        // Crecer como si volara es movimiento: con «menos
        // movimiento» la ficha salta sin crecer.
        if (!menosMovimiento()) elemento.classList.add('salto-largo');
        posicionesVisual[resultado.ficha] = efecto.destino;
        destacar(efecto.destino);
        pintar();
        programar(function () {
          elemento.classList.remove('salto-largo');
          pintar(); // que la ficha vuelva a su tamaño normal
          finalizarTirada(resultado);
        }, msSalto);
      }, msSalto);
      return;
    }

    if (efecto && efecto.pierdeTurnos > 0) window.Sonidos.castigo();
    finalizarTirada(resultado);
  }

  function finalizarTirada(resultado) {
    posicionesVisual[resultado.ficha] = resultado.destinoFinal;
    sincronizarEspera();
    ocupado = false;

    if (resultado.gana) {
      terminarPartida(resultado);
      return;
    }

    turnoEnPantalla = estado.turno;
    pintar();
    decirTurno(resultado.tiraOtraVez);
    if (esTurnoMaquina()) {
      // Si el mensaje cuenta un turno perdido, la máquina
      // espera un poco más antes de tirar: que dé tiempo
      // a leer por qué repite.
      // Los 1700 ms para leer el turno perdido se quedan
      // igual con «menos movimiento»: es tiempo de lectura,
      // no de animación.
      programarMaquina(resultado.saltos.length > 0 ? 1700 : tiempos().esperaMaquina);
    }
  }

  // El relato completo de la tirada: dado, rebote si lo
  // hay, efecto y turnos perdidos. Todas las frases salen
  // del archivo de idioma.
  function mensajeDeTirada(resultado) {
    var ficha = resultado.ficha;
    var mensaje = frase('mensaje.sacaBase', ficha, {
      nombre: nombreDe(ficha), dado: resultado.dado
    });

    if (resultado.rebote) {
      mensaje += frase('mensaje.rebote', ficha,
        { casilla: resultado.casillaDado });
    } else if (resultado.casillaDado === 0) {
      mensaje += frase('mensaje.quedaSalida', ficha);
    } else {
      mensaje += frase('mensaje.quedaCasilla', ficha,
        { casilla: resultado.casillaDado });
    }

    if (resultado.efecto) {
      mensaje += ' ' + fraseEfecto(resultado);
    }

    resultado.saltos.forEach(function (salto) {
      mensaje += frase('mensaje.pierdeTurno', salto.ficha, {
        nombre: nombreDe(salto.ficha),
        motivo: t('motivo.' + salto.motivo)
      });
      mensaje += salto.quedan > 0
        ? frase('mensaje.quedanPorPerder', salto.ficha,
            { turnos: salto.quedan })
        : '.';
    });

    return mensaje;
  }

  function fraseEfecto(resultado) {
    var ficha = resultado.ficha;
    var efecto = resultado.efecto;
    var datos = {
      nombre: nombreDe(ficha),
      desde: efecto.casilla,
      destino: efecto.destino,
      turnos: efecto.pierdeTurnos
    };

    switch (efecto.tipo) {
      case 'oca':
        return frase(efecto.gana ? 'efecto.ocaJardin' : 'efecto.oca',
          ficha, datos);
      case 'puente':
        return frase('efecto.puente', ficha, datos);
      case 'dados':
        return frase('efecto.dados', ficha, datos);
      case 'posada':
        return frase('efecto.posada', ficha, datos);
      case 'pozo': {
        var frasePozo = frase('efecto.pozo', ficha, datos);
        if (resultado.rescatado) {
          frasePozo += frase('efecto.pozoRescate', ficha,
            { rescatado: nombreDe(resultado.rescatado) });
        }
        return frasePozo;
      }
      case 'laberinto':
        return frase('efecto.laberinto', ficha, datos);
      case 'carcel':
        return frase('efecto.carcel', ficha, datos);
      case 'calavera':
        return frase('efecto.calavera', ficha, datos);
      case 'meta':
        return t('efecto.meta');
      default:
        return '';
    }
  }

  function programarMaquina(espera) {
    programar(function () {
      if (!partidaEnCurso || !esTurnoMaquina() || ocupado) return;
      tirar();
    }, espera || tiempos().esperaMaquina);
  }

  window.Juego = {
    iniciar: function (modoElegido, ajustes, avisosDeLaBase) {
      modo = modoElegido;
      avisos = avisosDeLaBase;
      iniciado = true;
      marcador = { A: 0, B: 0 };
      abrePartida = 'A'; // la primera partida la abres tú / Jugador 1

      dibujarTablero();
      $('btnTirar').onclick = function () {
        if (!esTurnoMaquina()) tirar();
      };
      // Tocar el dado tira también: mismo camino que el
      // botón, con las mismas guardas (tanda 11).
      $('dado').onclick = function () {
        if (!esTurnoMaquina()) tirar();
      };
      $('btnOtraPartida').onclick = function () {
        if (!partidaEnCurso) empezarPartida();
      };

      empezarPartida();
    },

    // Repinta la partida en el idioma elegido, sin tocar
    // posiciones, turno ni marcador. Lo llama la base al
    // cambiar el idioma en Ajustes, también en mitad de
    // partida o con el cartel de fin a la vista.
    repintar: function () {
      repintarTableroTextos();
      pintar();
      if (turnoFn) $('turnoTexto').textContent = turnoFn();
      if (mensajeFn) $('mensajeTexto').textContent = mensajeFn();
      if (finActual && window.Pantallas &&
          window.Pantallas.actualizarCartelSiVisible) {
        window.Pantallas.actualizarCartelSiVisible(
          finActual.titulo(), finActual.texto());
      }
    },

    detener: function () {
      partidaEnCurso = false;
      ocupado = false;
      numeroPartida++; // invalida cualquier tirada programada
      cancelarTemporizadores();
    }
  };
})();
