import { Mail } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/cliente'
import { BotonEnvio } from '../../componentes/cuenta/BotonEnvio'
import { CampoTexto } from '../../componentes/cuenta/CampoTexto'
import { useEnvio } from '../../componentes/cuenta/useEnvio'
import { TarjetaAcceso } from './TarjetaAcceso'

export function Recuperar() {
  const [correo, setCorreo] = useState('')
  const { enviando, error, hecho, alEnviar } = useEnvio(async () =>
    (await api<{ mensaje: string }>('POST', '/api/cuenta/recuperar', { correo })).mensaje,
  )

  return (
    <TarjetaAcceso titulo="Recuperar acceso" texto="Te enviamos un enlace que sirve una sola vez y vence en 30 minutos." error={error}>
      <form onSubmit={alEnviar} className="flex flex-col gap-3">
        <CampoTexto etiqueta="Correo" icono={Mail} type="email" autoComplete="email" required valor={correo} alCambiar={setCorreo} />
        <BotonEnvio enviando={enviando} error={error} hecho={hecho} texto="Enviar enlace" />
      </form>
      {import.meta.env.DEV && <p className="m-0 text-xs text-suave">Correo simulado: en desarrollo el mensaje se guarda en server/correos.</p>}
      <Link to="/ingresar" className="text-sm font-bold text-esmalte">Volver a ingresar</Link>
    </TarjetaAcceso>
  )
}
