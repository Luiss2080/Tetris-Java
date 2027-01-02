/** Juegos de opciones con nombre: se guardan, se aplican y se borran con deshacer. */
import { Save, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useAvisar } from '../../avisos/contexto'
import { Boton } from '../../componentes/Boton'
import { useAjustes } from '../../estado/contexto'
import { AJUSTES_BASE, guardarPerfil, MAX_PERFILES, type Perfil } from '../../persistencia/ajustes'
import { Grupo } from './Grupo'

export function Perfiles() {
  const { ajustes, cambiar } = useAjustes()
  const avisar = useAvisar()
  const [nombre, setNombre] = useState('')

  const aplicar = (p: Perfil) => {
    const antes = { ...ajustes }
    cambiar(p.ajustes)
    avisar(`Perfil «${p.nombre}» aplicado.`, () => cambiar(antes))
  }
  const borrar = (p: Perfil) => {
    const antes = ajustes.perfiles
    cambiar({ perfiles: antes.filter((x) => x !== p) })
    avisar(`Perfil «${p.nombre}» borrado.`, () => cambiar({ perfiles: antes }))
  }
  const restaurar = () => {
    const antes = { ...ajustes }
    cambiar({ ...AJUSTES_BASE, perfiles: antes.perfiles })
    avisar('Opciones de fábrica restauradas.', () => cambiar(antes))
  }

  return (
    <Grupo titulo="Perfiles de opciones">
      <p className="m-0 text-center text-sm text-suave">Guarda hasta {MAX_PERFILES} combinaciones, por ejemplo una para el teléfono y otra para competir. Con cuenta, viajan contigo.</p>
      <form
        className="flex flex-wrap justify-center gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!nombre.trim()) return avisar('Escribe un nombre para el perfil.')
          cambiar({ perfiles: guardarPerfil(ajustes, nombre) })
          avisar(`Perfil «${nombre.trim()}» guardado.`)
          setNombre('')
        }}
      >
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={24} aria-label="Nombre del perfil" placeholder="Nombre del perfil" className="min-h-11 min-w-48 flex-1 rounded-full border border-borde bg-fondo px-4 text-base text-texto" />
        <Boton tono="maiz" type="submit"><Save aria-hidden className="size-4" /> Guardar</Boton>
      </form>
      {ajustes.perfiles.length === 0 && <p className="m-0 rounded-xl border border-dashed border-borde p-3 text-center text-sm">Aún no guardaste ningún perfil.</p>}
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {ajustes.perfiles.map((p) => (
          <li key={p.nombre} className="flex items-center gap-2 rounded-xl border border-borde bg-fondo p-2">
            <b className="min-w-0 flex-1 truncate">{p.nombre}</b>
            <Boton tono="esmalte" onClick={() => aplicar(p)} aria-label={`Aplicar ${p.nombre}`}>Aplicar</Boton>
            <Boton onClick={() => borrar(p)} aria-label={`Borrar ${p.nombre}`} className="!px-3"><Trash2 aria-hidden className="size-4" /></Boton>
          </li>
        ))}
      </ul>
      <Boton onClick={restaurar}>Restaurar opciones de fábrica</Boton>
    </Grupo>
  )
}
