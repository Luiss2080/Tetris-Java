/** Redes, WhatsApp y correo de la web, con vista previa. */
import { Check, EyeOff, Globe } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { api, mensajeDe } from '../api/cliente'
import { Boton } from '../componentes/Boton'
import { CAMPOS_SITIO, errorSitio, type CampoSitio } from '../compartido/sitio'
import { aplicarContacto, useContacto } from '../sitio/contacto'
import { LogoRed } from '../sitio/Redes'
import type { IdRed } from '../sitio/config'
import { ENTRADA } from './CamposForm'
import { usePanel } from './contexto'
import { EncabezadoPanel } from './Encabezado'
import type { Modulo } from './modulos'

const CAMPOS = Object.keys(CAMPOS_SITIO) as CampoSitio[]
const LOGOS: Partial<Record<CampoSitio, IdRed>> = {
  VITE_RED_TIKTOK: 'tiktok', VITE_RED_INSTAGRAM: 'instagram', VITE_RED_FACEBOOK: 'facebook', VITE_RED_X: 'x', VITE_WHATSAPP: 'whatsapp',
}
const EJEMPLOS: Record<CampoSitio, string> = {
  VITE_RED_TIKTOK: 'https://www.tiktok.com/@cuenta', VITE_RED_INSTAGRAM: 'https://www.instagram.com/cuenta',
  VITE_RED_FACEBOOK: 'https://www.facebook.com/cuenta', VITE_RED_X: 'https://x.com/cuenta',
  VITE_WHATSAPP: '591 y el número', VITE_CORREO: 'hola@tudominio.com',
}

export function Ajustes({ modulo }: { modulo: Modulo }) {
  const { refrescar } = usePanel()
  const contacto = useContacto()
  const [guardado, setGuardado] = useState<Record<string, string>>()
  const [valores, setValores] = useState<Record<string, string>>({})
  const [mensaje, setMensaje] = useState({ texto: '', fallo: false })

  useEffect(() => {
    api<{ contacto: Record<string, string> }>('GET', '/api/sitio')
      .then((r) => { setGuardado(r.contacto); setValores(r.contacto) })
      .catch((e) => setMensaje({ texto: mensajeDe(e), fallo: true }))
  }, [])

  // Solo viajan los campos tocados: lo demás sigue saliendo del entorno.
  const cambios = Object.fromEntries(CAMPOS.filter((c) => (valores[c] ?? '') !== (guardado?.[c] ?? '')).map((c) => [c, valores[c] ?? '']))
  const errores = CAMPOS.filter((c) => errorSitio(c, (valores[c] ?? '').trim()))

  const guardar = async (e: FormEvent) => {
    e.preventDefault()
    try {
      const r = await api<{ contacto: Record<string, string> }>('PUT', '/api/panel/ajustes', cambios)
      setGuardado(r.contacto)
      setValores(r.contacto)
      aplicarContacto(r.contacto)
      setMensaje({ texto: 'Guardado. La web ya lo muestra.', fallo: false })
      refrescar()
    } catch (error) {
      setMensaje({ texto: mensajeDe(error), fallo: true })
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <EncabezadoPanel modulo={modulo} />
      <div className="grid items-stretch gap-4 lg:grid-cols-[3fr_2fr]">
        <form onSubmit={(e) => void guardar(e)} noValidate className="flex flex-col gap-3 rounded-3xl border border-borde bg-panel p-4 text-center">
          <div className="grid gap-3 sm:grid-cols-2">
            {CAMPOS.map((c) => {
              const error = errorSitio(c, (valores[c] ?? '').trim())
              return (
                <label key={c} className="flex flex-col gap-1">
                  <span className="flex items-center justify-center gap-2 font-titulo text-sm font-bold">
                    {LOGOS[c] ? <LogoRed red={LOGOS[c]} className="size-4" /> : <Globe aria-hidden className="size-4" />}
                    {CAMPOS_SITIO[c]}
                  </span>
                  <input value={valores[c] ?? ''} placeholder={EJEMPLOS[c]} aria-invalid={!!error} onChange={(e) => { setValores((v) => ({ ...v, [c]: e.target.value })); setMensaje({ texto: '', fallo: false }) }} className={`${ENTRADA} aria-invalid:border-brasa`} />
                  {error && <span className="text-xs font-bold text-brasa">{error}</span>}
                </label>
              )
            })}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Boton tono="maiz" type="submit" disabled={!Object.keys(cambios).length || errores.length > 0}><Check aria-hidden className="size-4" /> Guardar cambios</Boton>
            <span role="status" className={`text-sm font-bold ${mensaje.fallo ? 'text-brasa' : 'text-esmalte'}`}>{mensaje.texto}</span>
          </div>
        </form>
        <section aria-label="Vista previa" className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-borde bg-[linear-gradient(160deg,color-mix(in_oklab,var(--brasa)_22%,var(--panel)),color-mix(in_oklab,var(--esmalte)_22%,var(--panel)))] p-5 text-center">
          <h2 className="m-0 text-xl font-extrabold">Así se ve <span className="text-maiz">en la web</span></h2>
          {contacto.redes.length ? (
            <ul className="m-0 flex list-none flex-wrap justify-center gap-3 p-0">
              {contacto.redes.map((r) => (
                <li key={r.id}><a href={r.url} target="_blank" rel="noopener noreferrer" aria-label={r.nombre} className="flota grid size-12 place-items-center rounded-full border border-borde bg-panel text-texto"><LogoRed red={r.id} /></a></li>
              ))}
            </ul>
          ) : (
            <p className="m-0 flex flex-col items-center gap-2 text-suave"><EyeOff aria-hidden className="size-10 text-maiz" /> No hay redes publicadas.</p>
          )}
          <p className="m-0 break-all text-sm">{contacto.correo ?? 'Sin correo publicado'}</p>
          <p className="m-0 text-xs text-suave">Los enlaces deben empezar con https://. Un campo vacío oculta esa red.</p>
        </section>
      </div>
    </div>
  )
}
