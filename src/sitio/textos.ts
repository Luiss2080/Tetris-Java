/** Textos de las páginas informativas. Los legales necesitan revisión de un profesional. */
export interface Documento {
  ruta: string
  etiqueta: string
  titulo: string
  resalte: string
  resumen: string
  bloques: { titulo: string; texto: string }[]
}

const AVISO_LEGAL = { titulo: 'Texto genérico', texto: 'Este texto es una base general y necesita revisión legal antes de un uso comercial.' }

export const DOCUMENTOS: Documento[] = [
  {
    ruta: 'privacidad', etiqueta: 'Legal', titulo: 'Tu', resalte: 'privacidad', resumen: 'Qué se guarda al jugar y dónde.',
    bloques: [
      { titulo: 'Qué guardamos', texto: 'Ajustes, récords, estadísticas, logros, la última repetición y la charla con Tito (esta última solo mientras dura la pestaña).' },
      { titulo: 'Dónde', texto: 'Sin cuenta, solo en el almacenamiento de tu navegador: no se envía nada.' },
      { titulo: 'Si creas una cuenta', texto: 'Se guardan en el servidor tu nombre visible, correo, contraseña cifrada, progreso, preferencias y las jugadas de tus partidas clasificadas. El nombre y las marcas se ven en la clasificación.' },
      { titulo: 'Enlaces externos', texto: 'Si pulsas un enlace de WhatsApp o de una red social, se aplican las condiciones de ese servicio.' },
      { titulo: 'Cómo borrarlo', texto: 'Borra los datos del sitio desde tu navegador y, si tienes cuenta, bórrala desde «Mi cuenta».' },
      AVISO_LEGAL,
    ],
  },
  {
    ruta: 'terminos', etiqueta: 'Legal', titulo: 'Términos de', resalte: 'uso', resumen: 'Las condiciones para jugar.',
    bloques: [
      { titulo: 'El servicio', texto: 'Hornada es un juego gratuito que se ofrece tal como está, sin garantía de disponibilidad.' },
      { titulo: 'Licencia', texto: 'El código se publica con licencia MIT en el repositorio TetrisIA.' },
      { titulo: 'Marcas', texto: 'Hornada no está afiliado a Tetris ni a sus titulares y no usa sus recursos.' },
      AVISO_LEGAL,
    ],
  },
  {
    ruta: 'cookies', etiqueta: 'Legal', titulo: 'Cookies y', resalte: 'almacenamiento', resumen: 'No hay cookies de rastreo ni publicidad; solo la de tu sesión.',
    bloques: [
      { titulo: 'Cookie de sesión', texto: 'Si inicias sesión, una cookie propia te mantiene dentro hasta 14 días. No sirve para rastrearte.' },
      { titulo: 'Almacenamiento local', texto: 'Las claves que empiezan por «hornada:» guardan el progreso y la respuesta a este aviso.' },
      { titulo: 'Caché', texto: 'Un service worker guarda la aplicación para que funcione sin conexión.' },
      { titulo: 'Terceros', texto: 'No hay analítica ni anuncios.' },
      AVISO_LEGAL,
    ],
  },
  {
    ruta: 'creditos', etiqueta: 'Gracias', titulo: 'Quién puso cada', resalte: 'ladrillo', resumen: 'Recursos de terceros y propios.',
    bloques: [
      { titulo: 'Tipografías', texto: 'Bricolage Grotesque y Figtree, con licencia SIL Open Font License, vía Fontsource.' },
      { titulo: 'Iconos', texto: 'Lucide (licencia ISC) y Simple Icons (CC0) para los logos de redes, que son marcas de sus dueños.' },
      { titulo: 'Arte y sonido', texto: 'Tito, el logotipo, los fondos y los sonidos sintetizados son propios de este proyecto. No se usan fotografías.' },
      { titulo: 'Herramientas', texto: 'React, Vite, TypeScript y Tailwind CSS.' },
    ],
  },
  {
    ruta: 'novedades', etiqueta: 'Registro', titulo: 'Qué hay de', resalte: 'nuevo', resumen: 'Los cambios más recientes.',
    bloques: [
      { titulo: 'Cuentas', texto: 'Cuenta opcional con sincronización, perfil, clasificación por modo y reto diario comprobados en el servidor.' },
      { titulo: 'Sitio completo', texto: 'Taller para preguntar al maestro, buscador con Ctrl K, menú renovado, chat con Tito y páginas informativas.' },
      { titulo: 'Versión web', texto: 'El juego deja Java y pasa al navegador con cinco modos, cuatro niveles de piloto, récords, logros y repetición.' },
      { titulo: 'Corrección del piloto', texto: 'La heurística ahora cuenta las hiladas que elimina cada jugada.' },
      { titulo: '1.0.0', texto: 'Primera versión publicada del proyecto de escritorio (19 de octubre de 2026).' },
    ],
  },
]
