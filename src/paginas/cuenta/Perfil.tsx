import { Award, LogOut, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api, mensajeDe } from '../../api/cliente'
import { Boton } from '../../componentes/Boton'
import { claseBoton } from '../../componentes/claseBoton'
import { numero } from '../../componentes/formato'
import { NOMBRE_ROL } from '../../compartido/cuentas'
import { useCuenta } from '../../cuenta/contexto'
import { useAjustes } from '../../estado/contexto'
import { MODOS } from '../../motor/modos'
import { conseguidos, leerEstadisticas, LOGROS } from '../../persistencia/progreso'
import { Encabezado } from '../Encabezado'
import { PerfilBaja } from './PerfilBaja'
import { CambiarClave, CambiarNombre } from './PerfilDatos'

interface Marca {
  categoria: string
  partidas: number
  puntos: number
}

const nombreDe = (c: string) => (c === 'reto' ? 'Reto diario' : MODOS[c as keyof typeof MODOS].nombre)

export function Perfil() {
  const { usuario, salir } = useCuenta()
  const { almacen } = useAjustes()
  const [marcas, setMarcas] = useState<Marca[]>([])
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    if (!usuario?.id) return
    api<{ marcas: Marca[] }>('GET', '/api/perfil').then((r) => setMarcas(r.marcas)).catch((e) => setAviso(mensajeDe(e)))
  }, [usuario?.id])

  if (usuario === undefined) return <p role="status" className="min-h-[60dvh] py-20 text-center text-suave">Abriendo tu horno…</p>
  if (!usuario) return <Navigate to="/ingresar" replace />
  const e = leerEstadisticas(almacen)

  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 py-8">
      <Encabezado etiqueta={NOMBRE_ROL[usuario.rol]} titulo="El horno de" resalte={usuario.nombre} texto={`${usuario.correo} · tu progreso se sincroniza con esta cuenta.`} />
      <dl className="m-0 grid w-full grid-cols-3 gap-3">
        {[['Partidas', numero(e.partidas)], ['Líneas', numero(e.lineas)], ['Logros', `${conseguidos(e).length}/${LOGROS.length}`]].map(([n, v]) => (
          <div key={n} className="flex flex-col-reverse rounded-2xl border border-borde bg-panel p-3 text-center">
            <dt className="text-sm text-suave">{n}</dt>
            <dd className="m-0 font-titulo text-2xl font-extrabold text-maiz">{v}</dd>
          </div>
        ))}
      </dl>
      <section aria-label="Tus marcas clasificadas" className="flex w-full flex-col items-center gap-3 rounded-3xl border border-borde bg-panel p-5 text-center">
        <Trophy aria-hidden className="size-8 text-maiz" />
        <h2 className="m-0 text-xl font-extrabold">Tus marcas clasificadas</h2>
        {aviso && <p role="alert" className="m-0 text-sm">{aviso}</p>}
        {marcas.length ? (
          <ul className="m-0 grid w-full list-none grid-cols-2 gap-3 p-0 sm:flex sm:flex-wrap sm:justify-center">
            {marcas.map((m) => (
              <li key={m.categoria} className="flex flex-col rounded-2xl bg-fondo p-3 max-sm:last:odd:col-span-2 sm:min-w-40">
                <b className="font-titulo">{nombreDe(m.categoria)}</b>
                <span className="font-titulo text-2xl font-extrabold text-maiz">{numero(m.puntos)}</span>
                <span className="text-sm text-suave">{m.partidas === 1 ? '1 partida' : `${m.partidas} partidas`}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-suave">Termina una partida clasificada para verla aquí.</p>
        )}
        <div className="flex flex-wrap justify-center gap-2">
          <Link to="/clasificacion" className={`${claseBoton('brasa')} no-underline`}>Ver clasificación</Link>
          <Link to="/logros" className={`${claseBoton('contorno')} no-underline`}><Award aria-hidden className="size-4" /> Mis logros</Link>
        </div>
      </section>
      <div className="grid w-full gap-4 md:grid-cols-2">
        <CambiarNombre usuario={usuario} />
        <CambiarClave />
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Boton tono="esmalte" onClick={() => void salir().catch((err) => setAviso(mensajeDe(err)))}>
          <LogOut aria-hidden className="size-4" /> Cerrar sesión
        </Boton>
        <PerfilBaja />
      </div>
    </div>
  )
}
