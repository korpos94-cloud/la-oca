# Historial de versiones — La oca

## Cómo se numeran

Sistema de tres números, como los programas serios:

- **0.x.y** — antes de la primera publicación pública: el juego se
  está preparando y probando.
- **1.0.0** — la primera publicación pública (en itch.io).
- **1.1.0** — funciones nuevas: sube el número del medio.
- **1.1.1** — correcciones de fallos: sube el último número.
- **2.0.0** — cambios grandes que rompen lo anterior: sube el
  primer número.

La versión visible sale de `src/js/version.js` y se ve en pequeño en
la esquina inferior derecha. El contador interno de caché de ese
mismo archivo no es la versión: solo renueva la copia sin conexión
en cada subida.

## Versiones

> **Cambio de numeración (29 de diciembre de 2026):** hasta ahora contábamos las subidas de prueba y este juego iba por la «v6» interna. Desde hoy se usa el sistema serio de tres números y esa misma versión se ve como **0.6.0**. Es solo un cambio de nombre de la versión: no cambia cómo se juega.

### 0.6.0 — 29 de diciembre de 2026

Primera versión con numeración seria. Antes se contaban las subidas
de prueba (la última fue la «v6»); esa misma versión pasa a
llamarse 0.6.0, sin cambiar cómo se juega. Incluye: Tablero tradicional de 63 casillas contra la máquina y en local, casillas especiales, dado tocable y animado; accesibilidad e idiomas preparados.
