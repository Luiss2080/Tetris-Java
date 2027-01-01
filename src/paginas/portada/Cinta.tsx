/** Cinta en movimiento con lo que trae el juego. */
const FRASES = ['Maratón', 'Sprint de 40 hiladas', 'Ultra de dos minutos', 'Zen', 'Duelo contra el piloto', 'Pieza fantasma', 'Reserva', 'Repetición', 'Once logros', 'Tres temas']
const COLORES = ['bg-brasa', 'bg-maiz', 'bg-esmalte']

export function Cinta() {
  return (
    <div className="cinta-pausa overflow-hidden border-y border-borde bg-panel py-3">
      <ul className="cinta m-0 flex w-max list-none gap-8 p-0">
        {[...FRASES, ...FRASES].map((f, i) => (
          <li key={i} aria-hidden={i >= FRASES.length} className="flex items-center gap-3 whitespace-nowrap font-titulo font-extrabold">
            <span className={`size-3 rounded-sm ${COLORES[i % 3]}`} /> {f}
          </li>
        ))}
      </ul>
    </div>
  )
}
