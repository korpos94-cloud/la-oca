/* ============================================================
   app.js — EL QUE LO CONECTA TODO
   ------------------------------------------------------------
   Al abrir el juego, este archivo:
     1. carga los ajustes guardados (la primera vez detecta
        el idioma del teléfono) y aplica idioma, tema y
        ayuda para daltonismo,
     2. pone todos los textos desde src/idiomas/,
     3. conecta los botones del menú, ajustes y cómo se juega,
     4. arranca y para las partidas hablando con juego.js,
     5. registra el service worker (jugar sin conexión).

   Al cambiar el idioma en Ajustes se repinta todo al
   momento —menú, ajustes, cómo se juega y la partida si
   está en curso, sin perder su estado—, también en mitad
   de una partida.
   ============================================================ */

(function () {
  'use strict';

  var partidaEnCurso = false;
  // Estás en la pantalla de partida (también con la partida
  // ya terminada y el marcador a la vista): si entras en
  // Ajustes desde ahí, al volver regresas a la partida y
  // no al menú. Distinto de partidaEnCurso, que se apaga
  // al terminar cada partida de la serie.
  var enPantallaJuego = false;
  // En la oca una visita es una serie de partidas y cada
  // partida terminada enseña su cartel una sola vez: por
  // eso la clave lleva el número de partida.
  var rondasTerminadas = 0;

  function $(id) { return document.getElementById(id); }
  function t(clave, parametros) { return window.Idiomas.t(clave, parametros); }

  // Los números de las reglas (config.js), para enseñarlos
  // en «Cómo se juega»: si una regla cambia allí, la frase
  // que la explica cambia sola.
  function numerosReglas() {
    var r = (window.CONFIG_JUEGO && window.CONFIG_JUEGO.reglas) || {};
    var ocas = r.ocas || [];
    return {
      meta: r.meta,
      ocas: ocas.slice(0, -1).join(', ') + ' y ' + ocas[ocas.length - 1],
      ultimaOca: ocas[ocas.length - 1],
      puente1: r.puentes && r.puentes[0],
      puente2: r.puentes && r.puentes[1],
      dados1: r.dados && r.dados[0],
      dados2: r.dados && r.dados[1],
      posadaCasilla: r.posada && r.posada.casilla,
      pozoCasilla: r.pozo && r.pozo.casilla,
      pozoTurnos: r.pozo && r.pozo.turnos,
      carcelCasilla: r.carcel && r.carcel.casilla,
      laberintoCasilla: r.laberinto && r.laberinto.casilla,
      laberintoDestino: r.laberinto && r.laberinto.destino,
      calaveraCasilla: r.calavera && r.calavera.casilla
    };
  }

  // --- Todos los textos, desde el idioma elegido ---
  function pintarTextos() {
    document.title = t('juego.titulo');
    $('metaDescripcion').setAttribute('content', t('juego.descripcion'));
    $('metaTituloApp').setAttribute('content', t('juego.titulo'));

    // Menú, ajustes, botones, opciones de los desplegables,
    // leyenda, nombres para el lector… todo lo que lleva
    // data-i18n en index.html.
    window.Idiomas.aplicar(document);

    // «Cómo se juega»: una frase por línea, del archivo de
    // idioma (comoSeJuega.linea1, linea2…). Se para en la
    // primera que no exista, así cada juego pone las suyas.
    var lista = $('listaComoSeJuega');
    while (lista.firstChild) lista.removeChild(lista.firstChild);
    for (var i = 1; i <= 50; i++) {
      var clave = 'comoSeJuega.linea' + i;
      var frase = t(clave, numerosReglas());
      if (frase === clave) break; // ya no hay más líneas
      var li = document.createElement('li');
      li.textContent = frase;
      lista.appendChild(li);
    }

    // «Pasa el teléfono» y, si hay partida en curso, su
    // pantalla también se repinta en el idioma nuevo, sin
    // perder posiciones ni turno.
    if (window.Pantallas && window.Pantallas.repintar) {
      window.Pantallas.repintar();
    }
    if (window.Juego && window.Juego.repintar) window.Juego.repintar();
  }

  // --- Tema visual: se aplica poniendo data-tema en <html>;
  // los colores de cada tema están en base.css como variables.
  function aplicarTema(tema) {
    document.documentElement.setAttribute('data-tema', tema);
  }

  // Ayuda para daltonismo: solo cambia cómo se ve (símbolos,
  // formas y bordes además de color, en juego.css), así que
  // se puede tocar siempre, también en mitad de partida.
  function aplicarDaltonismo(activa) {
    document.documentElement.setAttribute(
      'data-daltonismo', activa ? 'si' : 'no');
  }

  // --- Ajustes en pantalla: la pantalla refleja lo que dice
  // Ajustes (la única fuente), nunca al revés.
  function pintarAjustes() {
    var a = window.Ajustes.obtener();
    $('ajIdioma').value = a.idioma;
    $('ajTema').value = a.tema;
    $('ajSonido').checked = a.sonido;
    $('ajDaltonismo').checked = a.daltonismo;
    $('ajVolumen').value = Math.round(a.volumen * 100);

    // La oca no tiene reglas ajustables (es de suerte), así
    // que no hay nada que bloquear en partida; el idioma, el
    // sonido, el tema y la ayuda para daltonismo se pueden
    // tocar siempre.
    $('ajIdioma').disabled = false;
    $('notaBloqueo').textContent = '';
  }

  function cambiarAjuste(clave, valor) {
    var resultado = window.Ajustes.cambiar(clave, valor, partidaEnCurso);
    if (resultado.ok && clave === 'idioma') {
      // Cambiar de idioma repinta todo al momento, también
      // en partida. Lo que aún no esté traducido sale en
      // español (caída al español del motor de idiomas).
      window.Idiomas.cambiar(valor);
      pintarTextos();
    }
    if (resultado.ok && clave === 'tema') aplicarTema(valor);
    if (resultado.ok && clave === 'daltonismo') aplicarDaltonismo(valor);
    if (resultado.ok && clave === 'sonido' && valor) window.Sonidos.clic();
    pintarAjustes(); // si no se pudo, la pantalla vuelve a lo guardado
  }

  // --- Partida ---
  function empezarPartida(modo) {
    partidaEnCurso = true;
    enPantallaJuego = true;
    window.Pantallas.reiniciarCarteles();
    window.Pantallas.mostrar('pantallaJuego');
    pintarAjustes();

    window.Juego.iniciar(modo, window.Ajustes.obtener(), {
      fin: function (titulo, texto) {
        partidaEnCurso = false;
        pintarAjustes();
        rondasTerminadas++;
        window.Pantallas.cartelUnaVez(
          'fin-ronda-' + rondasTerminadas, titulo, texto);
      },
      // Al empezar cada partida (también la primera), el
      // estado de «hay partida» vuelve a ser verdad: vive
      // aquí y tiene que decir la verdad durante todas las
      // partidas, no solo la primera.
      nuevaRonda: function () {
        partidaEnCurso = true;
        pintarAjustes();
      },
      salir: salirAlMenu
    });
  }

  function salirAlMenu() {
    window.Juego.detener();
    partidaEnCurso = false;
    enPantallaJuego = false;
    pintarAjustes();
    window.Pantallas.mostrar('pantallaMenu');
  }

  // --- Arranque ---
  function arrancar() {
    // Primero los ajustes: de ahí sale el idioma (guardado, o
    // detectado del teléfono la primera vez), el tema y la
    // ayuda para daltonismo.
    var ajustes = window.Ajustes.cargar();
    window.Idiomas.cambiar(ajustes.idioma);
    window.Idiomas.rellenarSelector($('ajIdioma'));
    aplicarTema(ajustes.tema);
    aplicarDaltonismo(ajustes.daltonismo);
    pintarTextos();
    pintarAjustes();
    window.Pantallas.mostrar('pantallaMenu');

    // Botones del menú
    $('btnJugarMaquina').onclick = function () { empezarPartida('maquina'); };
    $('btnJugarLocal').onclick = function () { empezarPartida('local'); };
    // El botón online queda bloqueado «Próximamente» hasta que
    // se prepare de verdad (servidor, cuentas: decisiones tuyas).
    $('btnAjustes').onclick = function () { window.Pantallas.mostrar('pantallaAjustes'); };
    $('btnComoSeJuega').onclick = function () { window.Pantallas.mostrar('pantallaComoSeJuega'); };
    // Ajustes desde la partida, sin perderla: idioma, tema,
    // sonido y ayuda para daltonismo se pueden cambiar en
    // mitad de partida y al volver se sigue donde se estaba.
    $('btnAjustesPartida').onclick = function () { window.Pantallas.mostrar('pantallaAjustes'); };
    $('btnVolverAjustes').onclick = function () {
      window.Pantallas.mostrar(enPantallaJuego ? 'pantallaJuego' : 'pantallaMenu');
    };
    $('btnVolverComoSeJuega').onclick = function () { window.Pantallas.mostrar('pantallaMenu'); };
    $('btnSalirPartida').onclick = salirAlMenu;
    $('btnCerrarCartel').onclick = function () { window.Pantallas.cerrarCartel(); };

    // Ajustes: cada control escribe pasando por Ajustes
    $('ajIdioma').onchange = function () { cambiarAjuste('idioma', this.value); };
    $('ajTema').onchange = function () { cambiarAjuste('tema', this.value); };
    $('ajSonido').onchange = function () { cambiarAjuste('sonido', this.checked); };
    $('ajDaltonismo').onchange = function () { cambiarAjuste('daltonismo', this.checked); };
    $('ajVolumen').onchange = function () { cambiarAjuste('volumen', this.value / 100); };
  }

  // Service worker: guarda el juego en el teléfono para poder
  // jugar sin conexión. Solo funciona servido por http(s),
  // no abriendo el archivo suelto; por eso va con su if.
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./service-worker.js',
        { updateViaCache: 'none' }).catch(function () {
        // Sin service worker el juego funciona igual, solo
        // que necesitará conexión. Nunca debe romper el arranque.
      });
    });
  }

  document.addEventListener('DOMContentLoaded', arrancar);
})();
