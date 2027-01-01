import { Lock } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api } from '../../api/cliente'
import { claseBoton } from '../../componentes/claseBoton'
import { BotonEnvio } from '../../componentes/cuenta/BotonEnvio'
import { CampoTexto } from '../../componentes/cuenta/CampoTexto'
import { useEnvio } from '../../componentes/cuenta/useEnvio'
import { REGLA_CLAVE } from '../../compartido/cuentas'
import { useCuenta } from '../../cuenta/contexto'
import { TarjetaAcceso } from './TarjetaAcceso'

export function Restablecer() {
  const token = useLocation().hash.slice(1)
  const { olvidar, usuario } = useCuenta()
  const [clave, setClave] = useState('')
  const { enviando, error, hecho, alEnviar } = useEnvio(async () => {
    await api('POST', '/api/cuenta/restablecer', { token, clave })
    // El cambio cierra las sesiones de esa cuenta; si era la de este equipo, se olvida.
    if (usuario && !(await api<{ usuario: unknown }>('GET', '/api/cuenta')).usuario) olvidar()
    return 'Tu contraseña cambió. Ya puedes ingresar.'
  })

  return (
    <TarjetaAcceso titulo="Nueva contraseña" texto={token ? 'Elige una que no uses en otro sitio.' : 'Abre el enlace completo que llegó a tu correo.'} error={error}>
      {token && !hecho && (
        <form onSubmit={alEnviar} className="flex flex-col gap-3">
          <CampoTexto etiqueta="Contraseña nueva" icono={Lock} type="password" autoComplete="new-password" required minLength={8} maxLength={72} valor={clave} alCambiar={setClave} ayuda={REGLA_CLAVE} />
          <BotonEnvio enviando={enviando} error={error} texto="Guardar contraseña" />
        </form>
      )}
      {hecho && <p role="status" className="m-0 rounded-xl border border-esmalte bg-esmalte/15 px-3 py-2 font-semibold">{hecho}</p>}
      {(hecho || !token) && <Link to={hecho ? '/ingresar' : '/recuperar'} className={`${claseBoton('maiz')} no-underline`}>{hecho ? 'Ingresar' : 'Pedir otro enlace'}</Link>}
    </TarjetaAcceso>
  )
}
