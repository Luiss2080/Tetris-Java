/** Sesión actual y sincronización. Sin API, todo queda como siempre en el navegador. */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { api } from '../api/cliente'
import type { Usuario } from '../compartido/cuentas'
import type { Progreso } from '../compartido/fusion'
import { useAjustes } from '../estado/contexto'
import { ContextoCuenta } from './contexto'
import { ajustesSeguros, duenioLocal, guardarProgresoLocal, olvidarProgresoLocal, progresoParaSubir } from './sincronizar'

interface Remoto {
  progreso: Progreso
  ajustes: Record<string, unknown> | null
}

export function ProveedorCuenta({ children }: { children: ReactNode }) {
  const { almacen, ajustes, cambiar } = useAjustes()
  const [usuario, setUsuario] = useState<Usuario | null | undefined>(undefined)
  // Hasta traer las preferencias de la cuenta no se suben las de este equipo.
  const [listo, setListo] = useState(false)
  const actuales = useRef(ajustes)
  useEffect(() => {
    actuales.current = ajustes
  })

  useEffect(() => {
    api<{ usuario: Usuario | null }>('GET', '/api/cuenta')
      .then((r) => setUsuario(r.usuario))
      .catch(() => setUsuario(null))
  }, [])

  const id = usuario?.id

  const sincronizar = useCallback(async () => {
    if (!id) return
    try {
      const r = await api<Remoto>('PUT', '/api/progreso', { progreso: progresoParaSubir(almacen, id) })
      guardarProgresoLocal(almacen, r.progreso)
      almacen.guardar('duenio', id)
    } catch {
      // Sin conexión: se vuelve a intentar al terminar la siguiente partida.
    }
  }, [almacen, id])

  useEffect(() => {
    if (!id) return
    let vigente = true
    const ajeno = duenioLocal(almacen) !== null && duenioLocal(almacen) !== id
    void api<Remoto>('GET', '/api/progreso')
      .then(async (r) => {
        await sincronizar()
        if (!vigente) return
        if (r.ajustes) cambiar(ajustesSeguros(r.ajustes))
        else if (!ajeno) await api('PUT', '/api/progreso', { ajustes: actuales.current })
        setListo(true)
      })
      .catch(() => {})
    return () => {
      vigente = false
    }
  }, [almacen, cambiar, id, sincronizar])

  useEffect(() => {
    if (!id || !listo) return
    const espera = setTimeout(() => void api('PUT', '/api/progreso', { ajustes }).catch(() => {}), 800)
    return () => clearTimeout(espera)
  }, [ajustes, id, listo])

  const olvidar = useCallback(() => {
    olvidarProgresoLocal(almacen)
    setListo(false)
    setUsuario(null)
  }, [almacen])

  const salir = useCallback(async () => {
    await sincronizar()
    await api('POST', '/api/cuenta/salir')
    olvidar()
  }, [olvidar, sincronizar])

  const entrar = useCallback((u: Usuario) => {
    setListo(false)
    setUsuario(u)
  }, [])

  const valor = useMemo(() => ({ usuario, entrar, salir, olvidar, sincronizar }), [usuario, entrar, salir, olvidar, sincronizar])
  return <ContextoCuenta.Provider value={valor}>{children}</ContextoCuenta.Provider>
}
