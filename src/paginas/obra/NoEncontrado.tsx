import { Link, useLocation } from 'react-router-dom'
import { MuroRoto } from '../../arte/MuroRoto'
import { claseBoton } from '../../componentes/claseBoton'
import { Mascota } from '../../componentes/Mascota'

export function NoEncontrado() {
  const { pathname } = useLocation()
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <Mascota animo="preocupado" className="cae size-28" />
      <MuroRoto className="w-64" />
      <h1 className="m-0 text-4xl font-extrabold">Aquí falta un <span className="teja">ladrillo</span></h1>
      <p className="m-0 text-suave">No hay ninguna página en <code className="break-all">{pathname}</code>.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/" className={claseBoton('brasa')}>Volver a la obra</Link>
        <Link to="/jugar/zen" className={claseBoton('contorno')}>Jugar sin prisa</Link>
      </div>
    </div>
  )
}
