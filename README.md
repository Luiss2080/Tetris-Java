<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de Hornada" />
  <h1>TetrisIA · Hornada</h1>
  <p><b>Juego web de encajar piezas con piloto automático heurístico. El producto se llama Hornada; TetrisIA es el nombre del repositorio.</b></p>
  <img src="https://github.com/Luiss2080/TetrisIA/actions/workflows/ci.yml/badge.svg" alt="CI" />
  <img src="https://img.shields.io/badge/licencia-MIT-blue?style=flat-square" alt="Licencia MIT" />
</div>

Hornada usa la mecánica clásica (muro de 10×20 y siete formas de cuatro celdas) con arte, colores, sonidos, música y
mascota propios (Tito, un hornero albañil). No está afiliado a Tetris ni a sus titulares, y no usa sus recursos.

## Capturas

| Portada | Partida con pista y nota |
|:---:|:---:|
| ![Portada con los cinco modos](docs/screenshots/portada.png) | ![Partida con reserva, cola, fantasma y consejo](docs/screenshots/partida.png) |
| **Duelo contra el piloto** | **Piloto automático** |
| ![Duelo con el tablero del rival](docs/screenshots/duelo.png) | ![El piloto completando líneas](docs/screenshots/piloto.png) |

<p align="center"><img src="docs/screenshots/movil.png" width="260" alt="Juego en un teléfono con botonera táctil" /></p>

## Características

- **Modos:** maratón, sprint (40 líneas), ultra (2 minutos), zen y duelo contra la IA con envío de escombro.
- **Piloto:** cuatro niveles (Aprendiz, Oficial con la heurística original, Maestro y Arquitecto, que miran piezas
  siguientes), velocidad regulable, pista sobre el tablero y nota de cada pieza colocada.
- **Juego:** reserva, pieza fantasma, cola de hasta cinco piezas, fijado suave o inmediato, bolsa de siete o azar puro.
- **Personalización:** tres temas, cuatro estilos de bloque, volumen de efectos y música, teclas y repetición configurables.
- **Web:** portada con el piloto en vivo y el taller «Pregúntale al maestro», buscador con Ctrl K, chat con Tito,
  preguntas, páginas legales, créditos y novedades. Comparación con la referencia en `docs/comparacion.md`.
- **Progreso:** récords por modo, estadísticas, once logros y repetición de la última partida. Todo en el navegador.

## Inicio rápido

Requiere Node.js 22 o superior.

```bash
npm ci
npm run dev        # http://localhost:5320
```

En Windows basta con `ejecutar.bat`. Para producción: `npm run build` y `npm run preview`.

## Contacto y redes

Copia `.env.example` a `.env` y completa lo que tengas (WhatsApp, correo, TikTok, Instagram, Facebook y X). Lo que
quede vacío no se muestra.

## Controles

| Acción | Teclado (configurable) | Táctil |
|:---|:---:|:---|
| Mover / caída suave | Flechas | Arrastrar o botones |
| Rotar / al revés | Flecha arriba / Z | Toque o botones |
| Caída instantánea | Espacio | Deslizar rápido hacia abajo |
| Guardar pieza | C | Deslizar hacia arriba |
| Pausa / piloto / pista | P / I / H | Botones superiores |

## Arquitectura

```text
src/motor/         Reglas puras en TypeScript, sin DOM (piezas, tablero, juego, partida, repetición)
src/ia/            Heurística, búsqueda, niveles, piloto y consejos
src/juego/         Sesión, cierre de partida, reloj y entrada
src/persistencia/  Ajustes, récords y logros detrás de la interfaz Almacen
src/dibujo, audio/ Lienzo, partículas y sonido sintetizado
src/componentes, paginas, diseno/  Interfaz React
src/sitio, chat, widgets/  Web pública, respuestas de Tito y ventanas flotantes
src/pruebas/       Pruebas con Vitest
```

### Cómo decide el piloto

Prueba cada columna y rotación, simula la caída y puntúa el muro resultante (altura total, huecos, líneas,
irregularidad y altura máxima). La versión original contaba las líneas después de borrarlas, así que ese peso
nunca actuaba; ahora se cuentan las que la jugada elimina. No es una red entrenada.

## Pruebas y calidad

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

82 pruebas (incluyen el porte de las 42 pruebas JUnit de la versión en Java). La interfaz no tiene pruebas
automáticas.

## Lo que todavía no existe

Cuentas, clasificación en línea, panel, y la web pública completa (pie, chat, WhatsApp).

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md) antes de abrir un PR. Para bugs o ideas usá las [plantillas de issues](../../issues/new/choose); los problemas de seguridad se reportan según la [política de seguridad](SECURITY.md). ¿Dudas? Mirá [SUPPORT.md](SUPPORT.md). Los cambios por versión están en el [CHANGELOG](CHANGELOG.md).

## 📄 Licencia

MIT. Consulta [`LICENSE`](LICENSE).

<div align="center"><sub>Hecho por Luiss2080 · TypeScript y React</sub></div>
