/** Borrar la cuenta, con confirmación propia y contraseña. */
import { Lock, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { api } from '../../api/cliente'
import { Boton } from '../../componentes/Boton'
import { BotonEnvio } from '../../componentes/cuenta/BotonEnvio'
import { CampoTexto } from '../../componentes/cuenta/CampoTexto'
import { useEnvio } from '../../componentes/cuenta/useEnvio'
import { Dialogo } from '../../componentes/Dialogo'
import { useCuenta } from '../../cuenta/contexto'

export function PerfilBaja() {
  const { olvidar } = useCuenta()
  const [abierto, setAbierto] = useState(false)
  const [clave, setClave] = useState('')
  const { enviando, error, alEnviar } = useEnvio(async () => {
    await api('DELETE', '/api/perfil', { clave })
    olvidar()
  })
  return (
    <>
      <Boton onClick={() => setAbierto(true)}>
        <Trash2 aria-hidden className="size-4 text-brasa" /> Borrar mi cuenta
      </Boton>
      {abierto && (
        <Dialogo titulo="¿Borrar la cuenta?" alCerrar={() => setAbierto(false)}>
          <Trash2 aria-hidden className="size-12 text-brasa" />
          <p className="m-0 text-suave">Se borran tus récords, logros, preferencias y marcas de la clasificación. No se puede deshacer.</p>
          <form onSubmit={alEnviar} className="flex w-full flex-col gap-3">
            <CampoTexto etiqueta="Tu contraseña" icono={Lock} type="password" autoComplete="current-password" required valor={clave} alCambiar={setClave} />
            <BotonEnvio enviando={enviando} error={error} texto="Borrar para siempre" />
            <Boton onClick={() => setAbierto(false)}>Cancelar</Boton>
          </form>
        </Dialogo>
      )}
    </>
  )
}
