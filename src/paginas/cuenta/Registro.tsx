import { Lock, Mail, User } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api } from '../../api/cliente'
import { BotonEnvio } from '../../componentes/cuenta/BotonEnvio'
import { CampoTexto } from '../../componentes/cuenta/CampoTexto'
import { useEnvio } from '../../componentes/cuenta/useEnvio'
import { REGLA_CLAVE, type Usuario } from '../../compartido/cuentas'
import { useCuenta } from '../../cuenta/contexto'
import { TarjetaAcceso } from './TarjetaAcceso'

export function Registro() {
  const { usuario, entrar } = useCuenta()
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const { enviando, error, alEnviar } = useEnvio(async () => {
    entrar((await api<{ usuario: Usuario }>('POST', '/api/cuenta/registro', { nombre, correo, clave })).usuario)
  })

  if (usuario) return <Navigate to="/perfil" replace />
  return (
    <TarjetaAcceso titulo="Tu primer ladrillo" texto="Crea la cuenta y tu progreso de este navegador se sube con ella." error={error}>
      <form onSubmit={alEnviar} className="flex flex-col gap-3">
        <CampoTexto etiqueta="Nombre visible" icono={User} autoComplete="nickname" required minLength={3} maxLength={24} valor={nombre} alCambiar={setNombre} ayuda="Es el que aparece en la clasificación." />
        <CampoTexto etiqueta="Correo" icono={Mail} type="email" autoComplete="email" required valor={correo} alCambiar={setCorreo} />
        <CampoTexto etiqueta="Contraseña" icono={Lock} type="password" autoComplete="new-password" required minLength={8} maxLength={72} valor={clave} alCambiar={setClave} ayuda={REGLA_CLAVE} />
        <BotonEnvio enviando={enviando} error={error} texto="Crear cuenta" />
      </form>
      <p className="m-0 text-xs text-suave">
        Al crear la cuenta aceptas los <Link to="/terminos" className="font-bold text-maiz">términos</Link> y la <Link to="/privacidad" className="font-bold text-maiz">privacidad</Link>.
      </p>
    </TarjetaAcceso>
  )
}
