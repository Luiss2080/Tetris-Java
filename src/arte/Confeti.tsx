/** Cascotes de colores al celebrar. */
const COLORES = ['var(--brasa)', 'var(--maiz)', 'var(--esmalte)']

export function Confeti({ piezas = 36 }: { piezas?: number }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden">
      {Array.from({ length: piezas }, (_, i) => (
        <span key={i} className="cascote absolute top-0 h-3 rounded-[3px] opacity-0 [animation-fill-mode:both]"
          style={{ left: `${(i * 37) % 100}%`, width: i % 3 ? 22 : 12, background: COLORES[i % 3], opacity: 1, animationDuration: `${2 + (i % 5) * 0.35}s`, animationDelay: `${(i % 9) * 0.12}s` }} />
      ))}
    </div>
  )
}
