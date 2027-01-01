export type Tono = 'brasa' | 'esmalte' | 'maiz' | 'contorno'

const TONOS: Record<Tono, string> = {
  brasa: 'bg-brasa text-fondo border-transparent',
  esmalte: 'bg-esmalte text-fondo border-transparent',
  maiz: 'bg-maiz text-fondo border-transparent',
  contorno: 'bg-panel text-texto border-borde hover:border-maiz',
}

export const claseBoton = (tono: Tono): string =>
  `boton-obra inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 font-titulo font-bold transition duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 disabled:opacity-50 ${TONOS[tono]}`
