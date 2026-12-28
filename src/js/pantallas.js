/* ============================================================
   pantallas.js — MOSTRAR UNA PANTALLA CADA VEZ Y CARTELES
   ------------------------------------------------------------
   El juego es una sola página con varias pantallas (menú,
   ajustes, cómo se juega, partida). Solo se ve una cada vez:
   mostrar() esconde todas y enseña la pedida. Un solo sitio
   manda en «qué pantalla se ve», igual que Ajustes manda en
   los ajustes.

   También están los carteles que se muestran UNA SOLA VEZ
   (como el de fin de mano del dominó): cartelUnaVez() lleva
   la cuenta de los ya enseñados para no repetirlos.
   ============================================================ */

(function () {
  'use strict';

  var yaMostrados = {}; // claves de carteles ya enseñados
  var nombrePasarTelefono = null; // a quién se le pasa, si se ve

  function t(clave, parametros) {
    return window.Idiomas ? window.Idiomas.t(clave, parametros) : clave;
  }

  function mostrar(idPantalla) {
    document.querySelectorAll('.pantalla').forEach(function (p) {
      p.classList.toggle('oculta', p.id !== idPantalla);
    });
  }

  // Enseña un cartel solo la primera vez que se pide con esa
  // clave. Devuelve true si lo enseñó, false si ya se había
  // enseñado (y no hace nada).
  function cartelUnaVez(clave, titulo, texto) {
    if (yaMostrados[clave]) return false;
    yaMostrados[clave] = true;

    document.getElementById('cartelTitulo').textContent = titulo;
    document.getElementById('cartelTexto').textContent = texto;
    document.getElementById('cartel').classList.remove('oculta');
    // El foco va al botón del cartel: con teclado o lector de
    // pantalla se llega al aviso sin buscarlo (es un
    // alertdialog en index.html).
    var boton = document.getElementById('btnCerrarCartel');
    if (boton && boton.focus) boton.focus();
    return true;
  }

  // Al empezar una partida nueva, los carteles pueden volver
  // a salir (p. ej. el de fin de partida de la nueva partida).
  function reiniciarCarteles() {
    yaMostrados = {};
    document.getElementById('cartel').classList.add('oculta');
  }

  function cerrarCartel() {
    document.getElementById('cartel').classList.add('oculta');
  }

  // Si el cartel está a la vista y cambia el idioma, su
  // texto se repinta en el idioma nuevo sin cerrarlo.
  function actualizarCartelSiVisible(titulo, texto) {
    var cartel = document.getElementById('cartel');
    if (!cartel || cartel.classList.contains('oculta')) return;
    document.getElementById('cartelTitulo').textContent = titulo;
    document.getElementById('cartelTexto').textContent = texto;
  }

  // Pantalla de «pasa el teléfono» para el 1 contra 1 local:
  // tapa el tablero entre turno y turno para que el otro
  // jugador no vea lo que no debe. Al tocar, sigue el juego.
  function pasarTelefono(nombreJugador, alContinuar) {
    nombrePasarTelefono = nombreJugador;
    document.getElementById('pasarTexto').textContent =
      t('pasarTelefono.texto', { jugador: nombreJugador });
    var pantalla = document.getElementById('pasarTelefono');
    pantalla.classList.remove('oculta');

    document.getElementById('btnPasarListo').onclick = function () {
      pantalla.classList.add('oculta');
      nombrePasarTelefono = null;
      if (alContinuar) alContinuar();
    };
  }

  // Repinta «pasa el teléfono» en el idioma elegido: con el
  // nombre si está a la vista, o su título si está escondido.
  function repintar() {
    var pantalla = document.getElementById('pasarTelefono');
    var texto = document.getElementById('pasarTexto');
    if (!pantalla || !texto) return;
    if (!pantalla.classList.contains('oculta') && nombrePasarTelefono) {
      texto.textContent =
        t('pasarTelefono.texto', { jugador: nombrePasarTelefono });
    } else {
      texto.textContent = t('pasarTelefono.titulo');
    }
  }

  window.Pantallas = {
    mostrar: mostrar,
    cartelUnaVez: cartelUnaVez,
    reiniciarCarteles: reiniciarCarteles,
    cerrarCartel: cerrarCartel,
    actualizarCartelSiVisible: actualizarCartelSiVisible,
    pasarTelefono: pasarTelefono,
    repintar: repintar
  };
})();
