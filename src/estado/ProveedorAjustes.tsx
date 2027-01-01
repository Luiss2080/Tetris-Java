import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ajustarVolumen, detenerMusica } from '../audio/musica'
import { cargarAjustes, guardarAjustes, type Ajustes } from '../persistencia/ajustes'
import { almacenLocal, ContextoAjustes } from './contexto'

export function ProveedorAjustes({ children }: { children: ReactNode }) {
  const [ajustes, setAjustes] = useState(() => cargarAjustes(almacenLocal))

  const cambiar = useCallback((parcial: Partial<Ajustes>) => setAjustes((a) => ({ ...a, ...parcial })), [])

  useEffect(() => {
    guardarAjustes(almacenLocal, ajustes)
    document.documentElement.dataset.tema = ajustes.tema
    const volumen = ajustes.silencio ? 0 : ajustes.musica
    ajustarVolumen(volumen)
    if (!volumen) detenerMusica()
  }, [ajustes])

  const valor = useMemo(() => ({ ajustes, cambiar, almacen: almacenLocal }), [ajustes, cambiar])
  return <ContextoAjustes.Provider value={valor}>{children}</ContextoAjustes.Provider>
}
