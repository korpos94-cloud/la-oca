/* ============================================================
   config.js — LA FICHA DEL JUEGO: LA OCA
   ------------------------------------------------------------
   OJO, dos archivos no pueden leer esta configuración porque
   el navegador los lee antes que el juego: manifest.json y
   service-worker.js. El nombre está cambiado también ahí.
   ============================================================ */

window.CONFIG_JUEGO = {
  // Identificador corto: los ajustes se guardan con este
  // nombre, sin mezclarse con los de tus otros juegos.
  id: 'oca',

  titulo: 'La oca',

  subtitulo: 'La carrera de las 63 casillas en espiral: tira el dado, salta de oca en oca y llega exacto al jardín. Contra la máquina o contra alguien en el mismo teléfono.',

  comoSeJuega: [
    'El tablero tiene 63 casillas en espiral. Empiezas en la salida, en la esquina, y la meta (el jardín de la oca) está en el centro, en la casilla 63.',
    'En tu turno, toca «Tirar el dado»: tu ficha avanza tantas casillas como marque el dado, una a una para que se vea el camino. Contra la máquina tiras tú y luego tira ella sola; en 1 contra 1 local, cada jugador tira en su turno en el mismo teléfono.',
    'Para ganar hay que caer EXACTO en la 63. Si te pasas, rebotas: llegas a la meta y retrocedes las casillas que sobran. Por ejemplo, en la 60 con un 5 terminas en la 61. La casilla donde termines tras el rebote cuenta, con su efecto si es especial.',
    '🪿 Las ocas (5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54 y 59): «de oca en oca y tiro porque me toca». Saltas a la oca siguiente y tiras otra vez. Desde la última, la 59, saltas al jardín (63) y ganas.',
    '🌉 Los puentes (6 y 12): «de puente a puente y tiro porque me lleva la corriente». Pasas al otro puente y tiras otra vez; ojo, desde el 12 se vuelve al 6.',
    '🎲 Los dados (26 y 53): «de dado a dado y tiro porque me ha tocado». Pasas a la otra casilla de dados y tiras otra vez; desde la 53 se vuelve a la 26.',
    '🏠 La posada (19): pierdes un turno descansando. 🔒 La cárcel (52): pierdes dos turnos.',
    '🕳️ El pozo (31): te quedas sin tirar hasta que el otro caiga en el pozo y te rescate (entonces se queda él), o hasta que pasen 3 turnos tuyos.',
    '🌀 El laberinto (42): retrocedes a la casilla 30. 💀 La calavera (58): vuelves a la salida y empiezas de nuevo.',
    'El salto de una casilla especial no dispara el efecto de la casilla donde aterrizas: si el puente te deja en el otro puente, tiras otra vez y ya está, no rebotas de vuelta.',
    'La oca es un juego de suerte: no hay dificultad que elegir, el dado manda igual para los dos. Quien abre alterna en cada partida, porque abrir da ventaja.',
    'El marcador suma las partidas ganadas y dice en qué casilla va cada uno y si está castigado sin tirar; la ficha y la caja de quien tiene el turno van resaltadas. Puedes tirar con el botón o tocando el dado. El sonido, el tema (incluido el jardín de la oca) y la ayuda para daltonismo se pueden cambiar en cualquier momento, también en mitad de partida desde ⚙️ Ajustes: con la ayuda, nada se distingue solo por color (fichas con número y forma, turno con ▶ y borde, casillas especiales con icono y borde propio). Y si tu teléfono pide «menos movimiento», el dado y la ficha se mueven lo justo.'
  ]
};
