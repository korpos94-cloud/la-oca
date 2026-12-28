/* ============================================================
   sonidos.js — SONIDOS SIN ARCHIVOS
   ------------------------------------------------------------
   Los sonidos se fabrican al momento con el altavoz del
   navegador (WebAudio): no hay archivos de audio que cargar,
   así el juego pesa poco y funciona sin conexión.

   Los navegadores no dejan sonar nada hasta que el jugador
   toca algo (para que las webs no hagan ruido solas), por
   eso el «altavoz» se crea en el primer toque, no al cargar.
   ============================================================ */

(function () {
  'use strict';

  var contexto = null; // el «altavoz», creado al primer uso

  function altavoz() {
    if (!contexto) {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      contexto = new AudioCtx();
    }
    if (contexto.state === 'suspended') contexto.resume();
    return contexto;
  }

  // Una nota: frecuencia (tono), cuánto dura y cuándo empieza.
  function nota(frecuencia, duracion, retraso) {
    var ajustes = window.Ajustes ? window.Ajustes.obtener() : { sonido: true, volumen: 0.7 };
    if (!ajustes.sonido || ajustes.volumen <= 0) return;

    var ctx = altavoz();
    if (!ctx) return;

    var inicio = ctx.currentTime + (retraso || 0);
    var oscilador = ctx.createOscillator();
    var volumen = ctx.createGain();

    oscilador.type = 'sine';
    oscilador.frequency.value = frecuencia;

    // Volumen que baja poco a poco: suena suave, sin chasquido.
    volumen.gain.setValueAtTime(ajustes.volumen * 0.25, inicio);
    volumen.gain.exponentialRampToValueAtTime(0.001, inicio + duracion);

    oscilador.connect(volumen);
    volumen.connect(ctx.destination);
    oscilador.start(inicio);
    oscilador.stop(inicio + duracion);
  }

  // Los sonidos con nombre que usa el juego. La oca añade
  // el dado rodando, el paso de la ficha, el rebote, el
  // salto de las casillas buenas (oca, puente, dados) y el
  // castigo de las malas (laberinto, calavera, posada…).
  // Tanda 11: cada casilla buena suena distinta — la oca
  // «grazna» con dos notas, el puente sube como quien cruza
  // y los dados repiquetean — para reconocerla sin mirar.
  window.Sonidos = {
    clic:   function () { nota(600, 0.08, 0); },
    acierto: function () { nota(880, 0.12, 0); nota(1320, 0.16, 0.09); },
    error:  function () { nota(200, 0.2, 0); },
    fin:    function () { nota(523, 0.15, 0); nota(659, 0.15, 0.14); nota(784, 0.3, 0.28); },
    dado:   function () { nota(300, 0.05, 0); nota(240, 0.05, 0.12); nota(340, 0.05, 0.24); nota(260, 0.05, 0.38); },
    paso:   function () { nota(520, 0.06, 0); },
    rebote: function () { nota(700, 0.1, 0); nota(420, 0.16, 0.1); },
    salto:  function () { nota(660, 0.09, 0); nota(880, 0.09, 0.08); nota(1175, 0.14, 0.16); },
    oca:    function () { nota(740, 0.11, 0); nota(587, 0.16, 0.12); nota(740, 0.11, 0.3); nota(587, 0.18, 0.42); },
    puente: function () { nota(523, 0.1, 0); nota(659, 0.1, 0.1); nota(784, 0.1, 0.2); nota(1047, 0.16, 0.3); },
    dados:  function () { nota(880, 0.05, 0); nota(660, 0.05, 0.08); nota(990, 0.05, 0.16); nota(770, 0.05, 0.24); nota(1175, 0.12, 0.34); },
    castigo: function () { nota(392, 0.14, 0); nota(311, 0.14, 0.13); nota(233, 0.22, 0.26); }
  };
})();
