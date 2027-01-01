/** Muro con un boquete, para lo que no se encuentra o está vacío. */
export function MuroRoto({ className = '' }: { className?: string }) {
  const filas = [[0, 1, 2, 3, 4], [0, 1, 4], [0, 4], [0, 1, 3, 4], [0, 1, 2, 3, 4]]
  return (
    <svg viewBox="0 0 200 110" className={className} aria-hidden>
      {filas.map((cols, y) => cols.map((x) => (
        <rect key={`${x}-${y}`} x={x * 40 + 2} y={y * 20 + 2} width="36" height="16" rx="3" fill={['var(--brasa)', 'var(--maiz)', 'var(--esmalte)'][(x + y) % 3]} opacity=".9" />
      )))}
      <rect x="96" y="90" width="30" height="14" rx="3" fill="var(--maiz)" transform="rotate(-14 111 97)" />
    </svg>
  )
}
