/* ============================================================
   es.js — LOS TEXTOS EN ESPAÑOL DE LA OCA
   ------------------------------------------------------------
   Aquí viven TODOS los textos que ve (o escucha con lector
   de pantalla) el jugador: menú, ajustes, cómo se juega,
   nombres de las casillas especiales y sus frases, mensajes
   de la partida, carteles y nombres para el lector.

   Cada texto tiene una clave (p. ej. 'menu.ajustes') y el
   resto del juego pide el texto por su clave, nunca lo
   escribe suelto. Así, para traducir el juego basta con
   rellenar el archivo de ese idioma con las mismas claves.

   El español es el idioma de respaldo: si a otro idioma le
   falta un texto, ese texto sale en español mientras tanto.

   Algunos textos llevan huecos entre llaves, como
   {nombre} o {casilla}: el juego rellena el hueco con lo
   que toque en cada momento. Los números de las reglas
   (la meta, las casillas especiales, los turnos de castigo)
   salen de config.js, no de aquí.

   OJO con las claves acabadas en «Tu»: son la misma frase
   hablándote a ti («Tú sacas un 5») frente a hablar de otro
   («La máquina saca un 5», «Jugador 1 saca un 5»). En otros
   idiomas puede que las dos formas sean la misma frase, y
   no pasa nada: se rellenan las dos igual.
   ============================================================ */

window.IDIOMAS_JUEGO = window.IDIOMAS_JUEGO || {};

window.IDIOMAS_JUEGO.es = {
  codigo: 'es',
  nombre: 'Español',
  textos: {
    // Nombre e identidad del juego
    'juego.titulo': 'La oca',
    'version.etiqueta': 'Versión {numero}',
    'juego.subtitulo': 'La carrera de las 63 casillas en espiral: tira el dado, salta de oca en oca y llega exacto al jardín. Contra la máquina o contra alguien en el mismo teléfono.',
    'juego.descripcion': 'La oca: tablero de 63 casillas en espiral, contra la máquina o 1 contra 1 local, gratis y sin conexión',

    // Menú de inicio
    'menu.jugarMaquina': 'Jugador contra máquina',
    'menu.jugarLocal': '1 contra 1 local',
    'menu.jugarOnline': '1 contra 1 online',
    'menu.proximamente': 'Próximamente',
    'menu.ajustes': 'Ajustes',
    'menu.comoSeJuega': 'Cómo se juega',

    // Pantalla de ajustes
    'ajustes.titulo': 'Ajustes',
    'ajustes.idioma': 'Idioma',
    'ajustes.tema': 'Tema visual',
    'ajustes.sonidos': 'Sonidos',
    'ajustes.daltonismo': 'Ayuda para daltonismo',
    'ajustes.volumen': 'Volumen',

    // Temas visuales
    'tema.clasico': 'Clásico',
    'tema.oscuro': 'Oscuro',
    'tema.claro': 'Claro',
    'tema.jardin': 'Jardín de la oca',

    // Botones que se repiten
    'comun.volver': 'Volver',
    'comun.salir': 'Salir',
    'comun.vale': 'Vale',

    // Cómo se juega (una frase por línea; los números entre
    // llaves salen de las reglas de config.js)
    'comoSeJuega.titulo': 'Cómo se juega',
    'comoSeJuega.linea1': 'El tablero tiene {meta} casillas en espiral. Empiezas en la salida, en la esquina, y la meta (el jardín de la oca) está en el centro, en la casilla {meta}.',
    'comoSeJuega.linea2': 'En tu turno, toca «Tirar el dado»: tu ficha avanza tantas casillas como marque el dado, una a una para que se vea el camino. Contra la máquina tiras tú y luego tira ella sola; en 1 contra 1 local, cada jugador tira en su turno en el mismo teléfono.',
    'comoSeJuega.linea3': 'Para ganar hay que caer EXACTO en la {meta}. Si te pasas, rebotas: llegas a la meta y retrocedes las casillas que sobran. Por ejemplo, en la 60 con un 5 terminas en la 61. La casilla donde termines tras el rebote cuenta, con su efecto si es especial.',
    'comoSeJuega.linea4': '🪿 Las ocas ({ocas}): «de oca en oca y tiro porque me toca». Saltas a la oca siguiente y tiras otra vez. Desde la última, la {ultimaOca}, saltas al jardín ({meta}) y ganas.',
    'comoSeJuega.linea5': '🌉 Los puentes ({puente1} y {puente2}): «de puente a puente y tiro porque me lleva la corriente». Pasas al otro puente y tiras otra vez; ojo, desde el {puente2} se vuelve al {puente1}.',
    'comoSeJuega.linea6': '🎲 Los dados ({dados1} y {dados2}): «de dado a dado y tiro porque me ha tocado». Pasas a la otra casilla de dados y tiras otra vez; desde la {dados2} se vuelve a la {dados1}.',
    'comoSeJuega.linea7': '🏠 La posada ({posadaCasilla}): pierdes un turno descansando. 🔒 La cárcel ({carcelCasilla}): pierdes dos turnos.',
    'comoSeJuega.linea8': '🕳️ El pozo ({pozoCasilla}): te quedas sin tirar hasta que el otro caiga en el pozo y te rescate (entonces se queda él), o hasta que pasen {pozoTurnos} turnos tuyos.',
    'comoSeJuega.linea9': '🌀 El laberinto ({laberintoCasilla}): retrocedes a la casilla {laberintoDestino}. 💀 La calavera ({calaveraCasilla}): vuelves a la salida y empiezas de nuevo.',
    'comoSeJuega.linea10': 'El salto de una casilla especial no dispara el efecto de la casilla donde aterrizas: si el puente te deja en el otro puente, tiras otra vez y ya está, no rebotas de vuelta.',
    'comoSeJuega.linea11': 'La oca es un juego de suerte: no hay dificultad que elegir, el dado manda igual para los dos. Quien abre alterna en cada partida, porque abrir da ventaja.',
    'comoSeJuega.linea12': 'El marcador suma las partidas ganadas y dice en qué casilla va cada uno y si está castigado sin tirar; la ficha y la caja de quien tiene el turno van resaltadas. Puedes tirar con el botón o tocando el dado. El idioma, el sonido, el tema (incluido el jardín de la oca) y la ayuda para daltonismo se pueden cambiar en cualquier momento, también en mitad de partida desde ⚙️ Ajustes: con la ayuda, nada se distingue solo por color (fichas con número y forma, turno con ▶ y borde, casillas especiales con icono y borde propio). Y si tu teléfono pide «menos movimiento», el dado y la ficha se mueven lo justo.',

    // Jugadores
    'jugador.tu': 'Tú',
    'jugador.maquina': 'La máquina',
    'jugador.uno': 'Jugador 1',
    'jugador.dos': 'Jugador 2',

    // Pantalla de partida
    'partida.titulo': 'Partida',
    'partida.modoMaquina': '🤖 Contra la máquina',
    'partida.modoLocal': '👥 1 contra 1 local',
    'partida.ajustes': 'Ajustes',
    'partida.marcador': 'Marcador',
    'partida.enLaSalida': 'en la salida',
    'partida.enCasilla': 'casilla {casilla}',
    'partida.sinTirar': ' · sin tirar {turnos} turno ({motivo})',
    'partida.sinTirarPlural': ' · sin tirar {turnos} turnos ({motivo})',
    'partida.tirarDado': '🎲 Tirar el dado',
    'partida.tirarDadoLocal': '🎲 Tirar el dado ({nombre})',
    'partida.tiraMaquina': '🤖 Tira la máquina…',
    'partida.otraPartida': '🔄 Jugar otra partida',
    'partida.leyenda': '🪿🌉🎲 saltan y tiran otra vez · 🏠🔒🕳️ sin tirar · 🌀 a la 30 · 💀 a la salida · 🏁 meta exacta. Puedes tirar tocando el dado o el botón. El detalle, en «Cómo se juega».',
    'partida.dado': 'Dado: {cara}',
    'partida.dadoTocalo': 'Dado: {cara}. Tócalo para tirar',

    // El tablero, para el lector de pantalla
    'tablero.aria': 'Tablero de la oca: 63 casillas en espiral, de la salida a la meta en el centro',
    'tablero.salida': 'Salida',
    'tablero.salidaCorta': 'SALIDA',
    'tablero.casilla': 'Casilla {casilla}',
    'tablero.casillaEspecial': 'Casilla {casilla}: {nombre}',

    // Nombres de las casillas especiales
    'casilla.oca': 'La oca',
    'casilla.puente': 'El puente',
    'casilla.posada': 'La posada',
    'casilla.dados': 'Los dados',
    'casilla.pozo': 'El pozo',
    'casilla.laberinto': 'El laberinto',
    'casilla.carcel': 'La cárcel',
    'casilla.calavera': 'La calavera',
    'casilla.meta': 'El jardín (meta)',

    // Motivos de castigo, tal como se dicen en el marcador
    'motivo.posada': 'la posada',
    'motivo.carcel': 'la cárcel',
    'motivo.pozo': 'el pozo',

    // Turnos
    'turno.de': 'Turno de {nombre}',
    'turno.maquina': 'Turno de la máquina',
    'turno.otraVez': '¡{nombre} tira otra vez!',
    'turno.otraVezTu': '¡{nombre} tiras otra vez!',
    'turno.otraVezMaquina': 'La máquina tira otra vez',

    // Mensajes de la partida
    'mensaje.abre': '{nombre} abre la partida desde la salida.',
    'mensaje.abreTu': '{nombre} abres la partida desde la salida.',
    'mensaje.saca': '{nombre} saca un {dado}.',
    'mensaje.sacaTu': '{nombre} sacas un {dado}.',
    'mensaje.sacaBase': '{nombre} saca un {dado}',
    'mensaje.sacaBaseTu': '{nombre} sacas un {dado}',
    'mensaje.rebote': ', se pasa de la meta y rebota hasta la casilla {casilla}.',
    'mensaje.reboteTu': ', te pasas de la meta y rebotas hasta la casilla {casilla}.',
    'mensaje.quedaSalida': ' y queda en la salida.',
    'mensaje.quedaSalidaTu': ' y quedas en la salida.',
    'mensaje.quedaCasilla': ' y queda en la casilla {casilla}.',
    'mensaje.quedaCasillaTu': ' y quedas en la casilla {casilla}.',
    'mensaje.pierdeTurno': ' {nombre} pierde este turno ({motivo})',
    'mensaje.pierdeTurnoTu': ' {nombre} pierdes este turno ({motivo})',
    'mensaje.quedanPorPerder': ', le quedan {turnos} por perder.',
    'mensaje.quedanPorPerderTu': ', te quedan {turnos} por perder.',

    // La frase de cada casilla especial al caer en ella
    'efecto.oca': '🪿 ¡De oca en oca y tiro porque me toca! {nombre} salta a la casilla {destino} y tira otra vez.',
    'efecto.ocaTu': '🪿 ¡De oca en oca y tiro porque me toca! {nombre} saltas a la casilla {destino} y tiras otra vez.',
    'efecto.ocaJardin': '🪿 ¡De oca en oca y tiro porque me toca! {nombre} salta de la {desde} al jardín ({destino}).',
    'efecto.ocaJardinTu': '🪿 ¡De oca en oca y tiro porque me toca! {nombre} saltas de la {desde} al jardín ({destino}).',
    'efecto.puente': '🌉 ¡De puente a puente y tiro porque me lleva la corriente! {nombre} pasa de la {desde} a la {destino} y tira otra vez.',
    'efecto.puenteTu': '🌉 ¡De puente a puente y tiro porque me lleva la corriente! {nombre} pasas de la {desde} a la {destino} y tiras otra vez.',
    'efecto.dados': '🎲 ¡De dado a dado y tiro porque me ha tocado! {nombre} pasa de la {desde} a la {destino} y tira otra vez.',
    'efecto.dadosTu': '🎲 ¡De dado a dado y tiro porque me ha tocado! {nombre} pasas de la {desde} a la {destino} y tiras otra vez.',
    'efecto.posada': '🏠 {nombre} cae en la posada y pierde un turno.',
    'efecto.posadaTu': '🏠 {nombre} caes en la posada y pierdes un turno.',
    'efecto.pozo': '🕳️ {nombre} cae en el pozo: sin tirar hasta que el otro caiga y le rescate, o pasen {turnos} turnos suyos.',
    'efecto.pozoTu': '🕳️ {nombre} caes en el pozo: sin tirar hasta que el otro caiga y te rescate, o pasen {turnos} turnos tuyos.',
    'efecto.pozoRescate': ' Además rescata a {rescatado}, que queda libre.',
    'efecto.pozoRescateTu': ' Además rescatas a {rescatado}, que queda libre.',
    'efecto.laberinto': '🌀 {nombre} cae en el laberinto y retrocede a la casilla {destino}.',
    'efecto.laberintoTu': '🌀 {nombre} caes en el laberinto y retrocedes a la casilla {destino}.',
    'efecto.carcel': '🔒 {nombre} cae en la cárcel y pierde dos turnos.',
    'efecto.carcelTu': '🔒 {nombre} caes en la cárcel y pierdes dos turnos.',
    'efecto.calavera': '💀 ¡La calavera! {nombre} vuelve a la salida.',
    'efecto.calaveraTu': '💀 ¡La calavera! {nombre} vuelves a la salida.',
    'efecto.meta': '🏁 ¡El jardín de la oca!',

    // Fin de partida
    'fin.hasGanado': '¡Has ganado! 🎉',
    'fin.ganaMaquina': 'Gana la máquina 🤖',
    'fin.gana': '¡Gana {nombre}! 🎉',
    'fin.textoOca': '{nombre} ha saltado de oca en oca desde la {desde} hasta el jardín ({meta}).',
    'fin.textoOcaTu': '{nombre} has saltado de oca en oca desde la {desde} hasta el jardín ({meta}).',
    'fin.textoExacto': '{nombre} ha caído exacto en la casilla {meta}, el jardín.',
    'fin.textoExactoTu': '{nombre} has caído exacto en la casilla {meta}, el jardín.',
    'fin.marcador': ' Marcador: {marcadorA} – {marcadorB}.',

    // «Pasa el teléfono» (1 contra 1 local)
    'pasarTelefono.titulo': 'Pasa el teléfono',
    'pasarTelefono.texto': 'Pasa el teléfono a {jugador}',
    'pasarTelefono.listo': 'Ya estoy, ¡a jugar!'
  }
};
