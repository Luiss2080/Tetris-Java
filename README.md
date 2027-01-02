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
| **Ingreso de dos zonas** | **Clasificación comprobada** |
| ![Pantalla de ingreso con acceso rápido de desarrollo](docs/screenshots/ingreso.png) | ![Tabla de posiciones de maratón](docs/screenshots/clasificacion.png) |
| **Duelo contra el piloto** | **Piloto automático** |
| ![Duelo con el tablero del rival](docs/screenshots/duelo.png) | ![El piloto completando líneas](docs/screenshots/piloto.png) |
| **Panel: portada** | **Panel: marcas** |
| ![Portada del panel con contadores y avisos](docs/screenshots/panel-inicio.png) | ![Listado de marcas con cifras, pestañas y tabla](docs/screenshots/panel-marcas.png) |
| **Panel: detalle** | **Panel: roles** |
| ![Modal de dos columnas con la repetición comprobada](docs/screenshots/panel-modal.png) | ![Matriz de permisos por rol](docs/screenshots/panel-roles.png) |

| **Campaña por niveles** | **Opciones y accesibilidad** |
|:---:|:---:|
| ![Campaña con rango y niveles](docs/screenshots/campana.png) | ![Opciones de aspecto, sonido y reglas](docs/screenshots/opciones.png) |

![Panel de niveles propios](docs/screenshots/panel-niveles.png)

| **Temporada de obra** | **Insertable para colegios y negocios** |
|:---:|:---:|
| ![Pase, encargos y alacena](docs/screenshots/temporada.png) | ![Generador del marco con vista previa](docs/screenshots/negocios.png) |

<p align="center"><img src="docs/screenshots/movil.png" width="260" alt="Juego en un teléfono con botonera táctil" /></p>

## Características

- **Modos:** maratón, sprint (40 líneas), ultra (2 minutos), zen y duelo contra la IA con envío de escombro.
- **Piloto:** cuatro niveles (Aprendiz, Oficial con la heurística original, Maestro y Arquitecto, que miran piezas
  siguientes), velocidad regulable, pista sobre el tablero y nota de cada pieza colocada.
- **Juego:** reserva, pieza fantasma, cola de hasta cinco piezas, fijado suave o inmediato, bolsa de siete o azar puro.
- **Campaña:** doce niveles en capítulos, tres dificultades, estrellas, desbloqueos, experiencia y rango; más los niveles propios creados en el panel.
- **Personalización:** cinco temas, cuatro estilos de bloque, volumen de efectos y música, teclas y repetición configurables,
  hasta cinco perfiles de ajustes sincronizados con la cuenta.
- **Accesibilidad y ayuda:** tamaño de texto, contraste, colores para daltonismo, movimiento reducido, vibración,
  tutorial de primer uso y atajos (tecla `?`).
- **Web:** portada con el piloto en vivo y el taller «Pregúntale al maestro», buscador con Ctrl K, chat con Tito,
  preguntas, páginas legales, créditos y novedades. Comparación con la referencia en `docs/comparacion.md`.
- **Progreso:** récords por modo, estadísticas, catorce logros por categorías y repetición de la última partida. Sin cuenta, todo queda en el navegador.
- **Obra y temporada:** pase gratuito con doce niveles, tres encargos diarios, esmaltes y sombreros que se ganan jugando.
- **Compartir:** tarjeta de obra en SVG, reto por enlace (misma semilla, sin servidor) y juego insertable en `/negocios`.
- **Cuentas (opcionales):** roles de jugador, moderador y administrador, recuperación de contraseña, perfil,
  sincronización, clasificación por modo y reto diario.
- **Panel de gestión** (`/panel`, moderación y administración): jugadores, marcas (anular, restaurar, borrar),
  clasificaciones, reto diario, logros, niveles de campaña, auditoría, permisos por rol (jugador y moderador, aplicados
  en la API) y ajustes de redes y contacto. Listados con
  búsqueda, filtros, pestañas, orden y paginación en el servidor, exportación CSV, buscador con Ctrl K y gráficos de actividad y modos.

## Inicio rápido

Requiere Node.js 22 o superior.

```bash
npm ci
npm run dev        # http://localhost:5320
```

En Windows basta con `ejecutar.bat`: la primera vez prepara la base (con MySQL en marcha) y arranca la web y la API. Para producción: `npm run build` y `npm run preview`.

## Cuentas, API y base de datos

Requiere MySQL 8 en marcha (en Laragon basta con iniciarlo).

```bash
npm run db:crear      # bases hornada_web y hornada_web_test, usuario propio, .env y migraciones
npm run db:demo       # cuentas y partidas de demostración (marcadas como demo)
npm run db:verificar  # migraciones, roles y cada marca reproducida con el motor
npm run api           # http://127.0.0.1:4320 (la web la usa a través de /api)
```

El acceso rápido por rol aparece solo en desarrollo, con `ACCESO_RAPIDO=1`. El correo es simulado: cada mensaje
queda en `server/correos/`.

**Cómo se valida una marca:** el servidor entrega la semilla, recibe solo las pulsaciones y vuelve a jugar la
partida con el mismo motor; además compara la duración con su propio reloj. Esto impide inventar puntos, pero no
distingue a una persona de un programa que pulse teclas válidas.

Clasifican maratón, sprint, ultra, duelo (solo victorias) y el reto diario (tres intentos), siempre con las
opciones de juego estándar y sin piloto ni pista. Zen no clasifica.

En producción, la API necesita `NODE_ENV=production` y un proxy con HTTPS que sirva la web y `/api` en el mismo
origen.

## Contacto y redes

Se editan en **Panel > Ajustes** (solo enlaces `https://`; lo vacío no se muestra). Lo que nunca se guardó allí sale
del entorno: copia `.env.example` a `.env` y completa lo que tengas (WhatsApp, correo, TikTok, Instagram, Facebook y X). Lo que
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
src/taller/        Temporada, encargos, colección, retos, tarjeta e insertable
src/arte/          Ilustraciones SVG de la obra
src/persistencia/  Ajustes, récords y logros detrás de la interfaz Almacen
src/dibujo, audio/ Lienzo, partículas y sonido sintetizado
src/componentes, paginas, diseno/  Interfaz React
src/panel/         Panel de gestión (se descarga aparte)
src/sitio, chat, widgets/  Web pública, respuestas de Tito y ventanas flotantes
src/compartido, cuenta/    Reglas y verificación comunes con la API; sesión y sincronización
server/                    API (Fastify + mysql2), migraciones, semilla y pruebas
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

169 pruebas (incluyen el porte de las 42 pruebas JUnit de la versión en Java). Las de la API usan la base
`hornada_web_test` y se omiten si no se ejecutó `db:crear`; en CI se levanta un MySQL desechable para ejecutarlas.
La interfaz no tiene pruebas automáticas.

## Lo que todavía no existe

No hay roles nuevos (los tres son fijos), papelera ni importación de datos. Las estrellas de la campaña se guardan
como progreso del jugador: el servidor no las comprueba. La interfaz no tiene pruebas automáticas.

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md) antes de abrir un PR. Para bugs o ideas usá las [plantillas de issues](../../issues/new/choose); los problemas de seguridad se reportan según la [política de seguridad](SECURITY.md). ¿Dudas? Mirá [SUPPORT.md](SUPPORT.md). Los cambios por versión están en el [CHANGELOG](CHANGELOG.md).

## 📄 Licencia

MIT. Consulta [`LICENSE`](LICENSE).

<div align="center"><sub>Hecho por Luiss2080 · TypeScript y React</sub></div>
