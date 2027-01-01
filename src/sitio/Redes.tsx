/** Logos reales de redes (Simple Icons). Solo aparecen las que tienen enlace. */
import { siFacebook, siInstagram, siTiktok, siWhatsapp, siX } from 'simple-icons'
import type { IdRed } from './config'
import { useContacto } from './contacto'

const MARCAS: Record<IdRed, { trazo: string; color: string }> = {
  tiktok: { trazo: siTiktok.path, color: '#000000' },
  whatsapp: { trazo: siWhatsapp.path, color: '#128C4A' },
  instagram: { trazo: siInstagram.path, color: '#E1306C' },
  facebook: { trazo: siFacebook.path, color: '#0866FF' },
  x: { trazo: siX.path, color: '#000000' },
}

export function LogoRed({ red, className = 'size-5' }: { red: IdRed; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`fill-current ${className}`}>
      <path d={MARCAS[red].trazo} />
    </svg>
  )
}

export function Redes() {
  const { redes } = useContacto()
  if (!redes.length) return null
  return (
    <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0" aria-label="Redes sociales">
      {redes.map((r) => (
        <li key={r.id}>
          <a href={r.url} target="_blank" rel="noopener noreferrer" aria-label={r.nombre} title={r.nombre} style={{ background: MARCAS[r.id].color }} className="grid size-11 place-items-center rounded-full border border-white/20 text-white transition hover:-translate-y-1 hover:brightness-125">
            <LogoRed red={r.id} />
          </a>
        </li>
      ))}
    </ul>
  )
}
