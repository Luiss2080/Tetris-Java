/** Andamio con cubo colgante, para la esquina de los encabezados. */
export function Andamio({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 120" preserveAspectRatio="xMaxYMin meet" className={className} aria-hidden>
      <g fill="none" stroke="var(--maiz)" strokeWidth="3">
        <path d="M150 0v120M232 0v120M150 40h82M150 84h82M150 40l82 44M232 40l-82 44M60 8h172" />
        <g className="izar"><path d="M90 8v34" /><path d="M76 42h28l-4 22H80z" fill="var(--brasa)" stroke="none" /></g>
      </g>
      {[158, 182, 206].map((x, i) => <rect key={x} x={x} y="100" width="22" height="14" rx="2" fill={['var(--brasa)', 'var(--esmalte)', 'var(--maiz)'][i]} />)}
    </svg>
  )
}
