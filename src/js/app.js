/* ============================================================
   app.js — EL QUE LO CONECTA TODO
   ------------------------------------------------------------
   Al abrir el juego, este archivo:
     1. pone el título y los textos de config.js,
     2. carga los ajustes guardados y aplica el tema,
     3. conecta los botones del menú, ajustes y cómo se juega,
     4. arranca y para las partidas hablando con juego.js,
     5. registra el service worker (jugar sin conexión).

   En un juego nuevo normalmente NO hay que tocar este
   archivo. Si añades un ajuste nuevo, se añade su fila en
   index.html y su valor en ajustes.js; aquí solo haría falta
   tocar si el ajuste hace algo especial al cambiar.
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
    $('ajTema').value = a.tema;
    $('ajSonido').checked = a.sonido;
    $('ajDaltonismo').checked = a.daltonismo;
    $('ajVolumen').value = Math.round(a.volumen * 100);

    // La oca no tiene reglas ajustables (es de suerte), así
    // que no hay nada que bloquear en partida; el sonido, el
    // tema y la ayuda para daltonismo se pueden tocar siempre.
    $('notaBloqueo').textContent = '';
  }

  function cambiarAjuste(clave, valor) {
    var resultado = window.Ajustes.cambiar(clave, valor, partidaEnCurso);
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
    var config = window.CONFIG_JUEGO;
    document.title = config.titulo;
    $('tituloJuego').textContent = config.titulo;
    $('subtituloJuego').textContent = config.subtitulo;

    var lista = $('listaComoSeJuega');
    config.comoSeJuega.forEach(function (frase) {
      var li = document.createElement('li');
      li.textContent = frase;
      lista.appendChild(li);
    });

    var ajustes = window.Ajustes.cargar();
    aplicarTema(ajustes.tema);
    aplicarDaltonismo(ajustes.daltonismo);
    pintarAjustes();
    window.Pantallas.mostrar('pantallaMenu');

    // Botones del menú
    $('btnJugarMaquina').onclick = function () { empezarPartida('maquina'); };
    $('btnJugarLocal').onclick = function () { empezarPartida('local'); };
    // El botón online queda bloqueado «Próximamente» hasta que
    // se prepare de verdad (servidor, cuentas: decisiones tuyas).
    $('btnAjustes').onclick = function () { window.Pantallas.mostrar('pantallaAjustes'); };
    $('btnComoSeJuega').onclick = function () { window.Pantallas.mostrar('pantallaComoSeJuega'); };
    // Ajustes desde la partida, sin perderla: tema, sonido y
    // ayuda para daltonismo se pueden cambiar en mitad de
    // partida y al volver se sigue donde se estaba.
    $('btnAjustesPartida').onclick = function () { window.Pantallas.mostrar('pantallaAjustes'); };
    $('btnVolverAjustes').onclick = function () {
      window.Pantallas.mostrar(enPantallaJuego ? 'pantallaJuego' : 'pantallaMenu');
    };
    $('btnVolverComoSeJuega').onclick = function () { window.Pantallas.mostrar('pantallaMenu'); };
    $('btnSalirPartida').onclick = salirAlMenu;
    $('btnCerrarCartel').onclick = function () { window.Pantallas.cerrarCartel(); };

    // Ajustes: cada control escribe pasando por Ajustes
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
      navigator.serviceWorker.register('./service-worker.js').catch(function () {
        // Sin service worker el juego funciona igual, solo
        // que necesitará conexión. Nunca debe romper el arranque.
      });
    });
  }

  document.addEventListener('DOMContentLoaded', arrancar);
})();
