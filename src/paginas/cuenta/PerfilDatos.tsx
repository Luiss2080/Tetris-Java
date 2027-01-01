/** Formularios del perfil: nombre y contraseña. */
import { KeyRound, Lock, User } from 'lucide-react'
import { useState } from 'react'
import { api } from '../../api/cliente'
import { BotonEnvio } from '../../componentes/cuenta/BotonEnvio'
import { CampoTexto } from '../../componentes/cuenta/CampoTexto'
import { useEnvio } from '../../componentes/cuenta/useEnvio'
import { REGLA_CLAVE, REGLA_NOMBRE, type Usuario } from '../../compartido/cuentas'
import { useCuenta } from '../../cuenta/contexto'

const TARJETA = 'flex flex-col items-stretch gap-3 rounded-3xl border border-borde bg-panel p-5 text-center'

export function CambiarNombre({ usuario }: { usuario: Usuario }) {
  const { entrar } = useCuenta()
  const [nombre, setNombre] = useState(usuario.nombre)
  const { enviando, error, hecho, alEnviar } = useEnvio(async () => {
    entrar((await api<{ usuario: Usuario }>('PATCH', '/api/perfil', { nombre })).usuario)
    return 'Nombre guardado.'
  })
  return (
    <form onSubmit={alEnviar} className={TARJETA}>
      <User aria-hidden className="mx-auto size-8 text-esmalte" />
      <h2 className="m-0 text-xl font-extrabold">Nombre visible</h2>
      <CampoTexto etiqueta="Nombre" icono={User} required minLength={3} maxLength={24} valor={nombre} alCambiar={setNombre} ayuda={REGLA_NOMBRE} />
      <div className="mt-auto"><BotonEnvio enviando={enviando} error={error} hecho={hecho} texto="Guardar nombre" tono="esmalte" /></div>
    </form>
  )
}

export function CambiarClave() {
  const [actual, setActual] = useState('')
  const [nueva, setNueva] = useState('')
  const { enviando, error, hecho, alEnviar } = useEnvio(async () => {
    await api('POST', '/api/perfil/clave', { actual, nueva })
    setActual('')
    setNueva('')
    return 'Contraseña cambiada. Se cerraron tus otras sesiones.'
  })
  return (
    <form onSubmit={alEnviar} className={TARJETA}>
      <KeyRound aria-hidden className="mx-auto size-8 text-maiz" />
      <h2 className="m-0 text-xl font-extrabold">Contraseña</h2>
      <CampoTexto etiqueta="Actual" icono={Lock} type="password" autoComplete="current-password" required valor={actual} alCambiar={setActual} />
      <CampoTexto etiqueta="Nueva" icono={Lock} type="password" autoComplete="new-password" required minLength={8} maxLength={72} valor={nueva} alCambiar={setNueva} ayuda={REGLA_CLAVE} />
      <div className="mt-auto"><BotonEnvio enviando={enviando} error={error} hecho={hecho} texto="Cambiar contraseña" tono="maiz" /></div>
    </form>
  )
}
