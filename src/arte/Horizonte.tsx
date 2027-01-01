/** Silueta de la obra: grúa con su carga, chimeneas con humo y andamios. */
export function Horizonte({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 160" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <g fill="var(--borde)">
        <path d="M0 160v-34h60v-22h44v22h30v34zM180 160v-48h70v48zM560 160v-40h48v-30h40v70zM690 160v-26h110v26z" />
        <path d="M200 112V66h16v46zM612 90V46h14v44z" />
      </g>
      <g stroke="var(--maiz)" strokeWidth="3" fill="none" opacity=".75">
        <path d="M430 160V18M450 160V18M430 150l20-20-20-20 20-20-20-20 20-20-20-20" />
        <path d="M380 18h190M440 2l-60 16M440 2l130 16M440 2v16" />
        <g className="izar">
          <path d="M536 18v44" />
          <rect x="516" y="62" width="40" height="18" fill="var(--brasa)" stroke="none" />
        </g>
        <path d="M268 160V96h60v64M268 128h60M268 96l60 32M328 96l-60 32" stroke="var(--esmalte)" />
      </g>
      {[208, 619].map((x, i) => [0, 1, 2].map((n) => (
        <circle key={`${x}-${n}`} className="humo" style={{ animationDelay: `${n + i * 0.5}s` }} cx={x} cy={i ? 40 : 60} r="7" fill="var(--suave)" opacity="0" />
      )))}
      <path d="M0 158h800" stroke="var(--brasa)" strokeWidth="4" />
    </svg>
  )
}
