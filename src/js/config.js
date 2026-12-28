/* ============================================================
   config.js — LA FICHA DEL JUEGO: LA OCA (identidad y reglas)
   ------------------------------------------------------------
   Aquí va:

     · id:     el identificador corto del juego.
     · reglas: las REGLAS de la oca como configuración
               (números y listas, sin textos). logica.js lee
               estos valores en vez de llevarlos escritos por
               dentro: la meta, dónde están las casillas
               especiales, a dónde salta cada una y cuántos
               turnos se pierden en posada, pozo y cárcel.
               «Cómo se juega» enseña estos mismos números,
               así que si un día cambias una regla aquí, el
               juego y su explicación cambian a la vez.

   Los TEXTOS ya no van aquí: viven en src/idiomas/, un
   archivo por idioma (es.js, en.js, fr.js, ro.js, pt.js,
   it.js). El título, el subtítulo y las frases de «Cómo se
   juega» están en es.js, y los demás idiomas se rellenan
   por tandas con las mismas claves; mientras tanto, lo que
   falte sale en español.

   OJO, dos archivos no pueden leer esta configuración porque
   el navegador los lee antes que el juego: manifest.json y
   service-worker.js. El nombre está cambiado también ahí.
   ============================================================ */

window.CONFIG_JUEGO = {
  // Identificador corto: los ajustes se guardan con este
  // nombre, sin mezclarse con los de tus otros juegos.
  id: 'oca',

  // Las reglas del juego, como configuración. Son las
  // tradicionales españolas de siempre, tal cual se juegan:
  // cambiar un número aquí cambia la partida, así que ojo.
  reglas: {
    // Ajustes que son reglas: se bloquean mientras hay
    // partida en curso (ajustes.js lee esta lista). En la
    // oca no hay ninguna regla ajustable desde la pantalla
    // (es de suerte, no hay dificultad), así que la lista
    // va vacía: el idioma, el tema, el sonido y la ayuda
    // para daltonismo se pueden cambiar siempre, también en
    // mitad de partida.
    clavesBloqueadas: [],

    // El tablero: salida + 63 casillas en espiral de 8 x 8,
    // con la meta (el jardín) en el centro. Para ganar hay
    // que caer EXACTO en la meta; si te pasas, rebotas.
    meta: 63,
    columnas: 8,
    filas: 8,
    carasDado: 6,

    // Casillas que saltan y dan otra tirada.
    ocas: [5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59],
    // Desde la última oca (la 59) se salta al jardín y se
    // gana, en vez de tirar otra vez.
    ultimaOcaSaltaAlJardin: true,
    puentes: [6, 12], // de un puente al otro, y otra tirada
    dados: [26, 53],  // de un dado al otro, y otra tirada

    // Casillas de castigo: casilla y turnos propios sin tirar.
    posada: { casilla: 19, turnos: 1 },
    // El pozo: sin tirar hasta que el otro caiga y te
    // rescate, o hasta que pasen estos turnos tuyos (el
    // tope que evita que una partida de dos se bloquee).
    pozo: { casilla: 31, turnos: 3 },
    carcel: { casilla: 52, turnos: 2 },

    // Casillas que te mueven atrás, sin tirada extra.
    laberinto: { casilla: 42, destino: 30 },
    calavera: { casilla: 58, destino: 0 } // 0 = la salida
  }
};
