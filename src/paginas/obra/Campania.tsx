/** Mapa de la campaña: rango, dificultad y niveles por capítulo. */
import { useState } from 'react'
import { Boton } from '../../componentes/Boton'
import { Segmentos } from '../../componentes/Campos'
import { useAjustes } from '../../estado/contexto'
import { leerEstadisticas } from '../../persistencia/progreso'
import { CAPITULOS, desbloqueado, DIFICULTADES, leerCampania, NIVELES, type Capitulo, type Dificultad } from '../../taller/campania'
import { useEspeciales } from '../../taller/useEspeciales'
import { Encabezado } from '../Encabezado'
import { Rango } from './Rango'
import { TarjetaNivel } from './TarjetaNivel'

export function Campania() {
  const { ajustes, cambiar, almacen } = useAjustes()
  const [filtro, setFiltro] = useState<Capitulo | 'todos'>('todos')
  const especiales = useEspeciales()
  const hechas = leerCampania(almacen)
  const todos = [...NIVELES, ...especiales.niveles]
  const capitulos = CAPITULOS.filter((c) => (filtro === 'todos' || c.id === filtro) && (c.id !== 'encargos' || filtro === 'encargos' || especiales.niveles.length))

  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-4 py-8">
      <Encabezado etiqueta={`${NIVELES.filter((n) => hechas[n.id]).length} de ${NIVELES.length} niveles superados`} titulo="La obra" resalte="por niveles" texto="Supera cada nivel para abrir el siguiente. Cuanto menos tiempo uses, más estrellas." />
      <Rango estadisticas={leerEstadisticas(almacen)} />
      <div className="flex flex-col items-center gap-2 text-center">
        <Segmentos etiqueta="Dificultad" valor={ajustes.dificultad} alElegir={(dificultad) => cambiar({ dificultad })} opciones={(Object.keys(DIFICULTADES) as Dificultad[]).map((d) => [d, DIFICULTADES[d].nombre])} />
        <p className="m-0 text-sm text-suave">{DIFICULTADES[ajustes.dificultad].detalle}</p>
      </div>
      <Segmentos etiqueta="Capítulo" valor={filtro} alElegir={setFiltro} opciones={[['todos', 'Todos'], ...CAPITULOS.map((c) => [c.id, c.nombre] as [Capitulo, string])]} />
      {capitulos.map((c) => {
        const niveles = todos.filter((n) => n.capitulo === c.id)
        return (
          <section key={c.id} aria-label={c.nombre} className="flex w-full flex-col items-center gap-3">
            <h2 className="letrero m-0 px-5 py-2 text-2xl font-extrabold">{c.nombre}</h2>
            <p className="m-0 text-center text-suave">{c.lema}</p>
            <ul className="m-0 flex w-full list-none flex-wrap justify-center gap-4 p-0">
              {niveles.map((n, i) => <TarjetaNivel key={n.id} nivel={n} orden={i + 1} estrellas={hechas[n.id] ?? 0} abierto={desbloqueado(n, hechas)} />)}
            </ul>
            {!niveles.length && !especiales.cargando && <p role="status" className="ladrillo m-0 p-4 text-center">Todavía no hay encargos especiales. Vuelve pronto.</p>}
          </section>
        )
      })}
      {especiales.cargando && <p role="status" className="m-0 text-sm text-suave">Buscando encargos especiales…</p>}
      {especiales.error && (
        <p role="alert" className="m-0 flex flex-wrap items-center justify-center gap-2 text-sm">Sin conexión con el servidor: los encargos especiales no se pudieron cargar. <Boton onClick={especiales.reintentar}>Reintentar</Boton></p>
      )}
    </div>
  )
}
