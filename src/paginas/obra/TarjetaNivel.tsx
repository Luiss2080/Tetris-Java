import { Lock, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { textoMeta, type Nivel } from '../../taller/campania'

export function TarjetaNivel({ nivel, estrellas, abierto, orden }: { nivel: Nivel; estrellas: number; abierto: boolean; orden: number }) {
  const cuerpo = (
    <>
      <span className={`loseta ${abierto ? '' : 'opacity-60'}`}>{abierto ? <b className="font-titulo text-maiz">{orden}</b> : <Lock aria-hidden className="size-4" />}</span>
      <h3 className="m-0 text-lg font-extrabold">{nivel.nombre}</h3>
      <p className="m-0 grow text-sm text-suave">{textoMeta(nivel.tipo, nivel.valor)}{nivel.escombro ? ` · ${nivel.escombro} filas de escombro` : ''}</p>
      <span role="img" aria-label={`${estrellas} de 3 estrellas`} className="flex gap-1">
        {[1, 2, 3].map((i) => <Star key={i} aria-hidden className={`size-5 ${i <= estrellas ? 'fill-maiz text-maiz' : 'text-borde'}`} />)}
      </span>
      <span className="text-xs font-bold">{!abierto ? 'Supera el anterior' : estrellas ? 'Repetir' : 'Jugar'}</span>
    </>
  )
  const clase = 'ladrillo flex h-full w-full flex-col items-center gap-2 p-4 text-center text-texto no-underline'
  return (
    <li style={{ animationDelay: `${orden * 40}ms` }} className="aparece flex w-full sm:w-52">
      {abierto ? <Link to={`/obra/${nivel.id}`} className={`${clase} alzar`}>{cuerpo}</Link> : <div aria-disabled className={`${clase} opacity-70`}>{cuerpo}</div>}
    </li>
  )
}
