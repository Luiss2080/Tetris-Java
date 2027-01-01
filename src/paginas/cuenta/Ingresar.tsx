import { Lock, LogIn, Mail } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api } from '../../api/cliente'
import { AccesoRapido } from '../../componentes/cuenta/AccesoRapido'
import { BotonEnvio } from '../../componentes/cuenta/BotonEnvio'
import { CampoTexto } from '../../componentes/cuenta/CampoTexto'
import { useEnvio } from '../../componentes/cuenta/useEnvio'
import type { Usuario } from '../../compartido/cuentas'
import { useCuenta } from '../../cuenta/contexto'
import { TarjetaAcceso } from './TarjetaAcceso'

export function Ingresar() {
  const { usuario, entrar } = useCuenta()
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const formulario = useRef<HTMLFormElement>(null)
  const { enviando, error, alEnviar } = useEnvio(async () => {
    entrar((await api<{ usuario: Usuario }>('POST', '/api/cuenta/ingresar', { correo, clave })).usuario)
  })

  if (usuario) return <Navigate to="/perfil" replace />
  return (
    <TarjetaAcceso titulo="Hola de nuevo" texto="Entra con el correo de tu cuenta." error={error}>
      <form ref={formulario} onSubmit={alEnviar} className="flex flex-col gap-3">
        <AccesoRapido
          alElegir={(a) => {
            setCorreo(a.correo)
            setClave(a.clave)
            formulario.current?.querySelector<HTMLButtonElement>('[type="submit"]')?.focus()
          }}
        />
        <CampoTexto etiqueta="Correo" icono={Mail} type="email" autoComplete="email" required valor={correo} alCambiar={setCorreo} />
        <CampoTexto etiqueta="Contraseña" icono={Lock} type="password" autoComplete="current-password" required valor={clave} alCambiar={setClave} />
        <Link to="/recuperar" className="text-sm font-bold text-esmalte">¿Olvidaste tu contraseña?</Link>
        <BotonEnvio enviando={enviando} error={error} texto="Iniciar sesión" />
      </form>
      <p className="m-0 flex items-center justify-center gap-2 text-sm text-suave">
        <LogIn aria-hidden className="size-4" /> También puedes <Link to="/jugar/maraton" className="font-bold text-maiz">jugar sin cuenta</Link>
      </p>
    </TarjetaAcceso>
  )
}
