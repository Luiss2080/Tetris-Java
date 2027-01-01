/** Preguntas frecuentes: las usan la portada, el buscador y el chat. */
export interface Pregunta {
  id: string
  pregunta: string
  respuesta: string
}

export const PREGUNTAS: Pregunta[] = [
  { id: 'cuenta', pregunta: '¿Necesito crear una cuenta?', respuesta: 'No. Puedes jugar sin ella. Con cuenta se sincronizan récords, logros y ajustes, y apareces en la clasificación y en el reto diario.' },
  { id: 'precio', pregunta: '¿Cuánto cuesta jugar?', respuesta: 'Nada. No hay pagos, anuncios ni compras dentro del juego.' },
  { id: 'sinred', pregunta: '¿Funciona sin conexión?', respuesta: 'Sí, después de la primera visita el navegador guarda la aplicación y puedes seguir jugando.' },
  { id: 'movil', pregunta: '¿Se puede jugar en el teléfono?', respuesta: 'Sí. Hay botonera táctil y gestos: toque para rotar, arrastre para mover y deslizamiento rápido para soltar.' },
  { id: 'ia', pregunta: '¿El piloto es una inteligencia artificial entrenada?', respuesta: 'No es una red entrenada. Es una heurística: prueba cada columna y rotación y puntúa el muro que queda.' },
  { id: 'borrar', pregunta: '¿Puedo perder mis récords?', respuesta: 'Sin cuenta, sí: si borras los datos del sitio o usas una ventana privada. Con cuenta quedan guardados en el servidor.' },
  { id: 'tetris', pregunta: '¿Es el Tetris oficial?', respuesta: 'No. Hornada es un juego propio de encajar piezas y no está afiliado a Tetris ni a sus titulares.' },
]
