import type { ReactNode } from 'react'
import { sonar } from '../audio/sonidos'
import { Campo, Deslizador, Interruptor, Segmentos } from '../componentes/Campos'
import { Miniatura } from '../componentes/Miniatura'
import { useAjustes } from '../estado/contexto'
import { NIVELES_IA, type NivelIA } from '../ia/niveles'
import { TIPOS } from '../motor/piezas'
import { Encabezado } from './Encabezado'
import { OpcionesControles } from './OpcionesControles'

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-borde bg-panel p-5">
      <h2 className="m-0 text-center text-2xl font-extrabold">{titulo}</h2>
      {children}
    </section>
  )
}

const porciento = (v: number) => `${Math.round(v * 100)} %`

export function Opciones() {
  const { ajustes: a, cambiar } = useAjustes()
  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 py-8">
      <Encabezado etiqueta="Se guarda solo" titulo="Arma tu" resalte="taller" texto="Aspecto, sonido, reglas, piloto y controles a tu gusto." />
      <div className="grid w-full gap-4 lg:grid-cols-2">
        <Grupo titulo="Aspecto">
          <Campo titulo="Tema"><Segmentos etiqueta="Tema" valor={a.tema} alElegir={(tema) => cambiar({ tema })} opciones={[['horno', 'Horno'], ['cal', 'Cal'], ['noche', 'Noche']]} /></Campo>
          <Campo titulo="Estilo de bloque"><Segmentos etiqueta="Estilo de bloque" valor={a.estilo} alElegir={(estilo) => cambiar({ estilo })} opciones={[['ladrillo', 'Ladrillo'], ['esmalte', 'Esmalte'], ['plano', 'Plano'], ['plano-linea', 'Contorno']]} /></Campo>
          <div className="flex flex-wrap justify-center gap-2" aria-hidden>
            {TIPOS.map((t) => <Miniatura key={t} tipo={t} className="h-7 w-14" />)}
          </div>
          <Interruptor titulo="Pieza fantasma" activo={a.fantasma} alCambiar={(fantasma) => cambiar({ fantasma })} />
          <Deslizador titulo="Piezas siguientes visibles" valor={a.siguientes} min={0} max={5} paso={1} formato={String} alCambiar={(siguientes) => cambiar({ siguientes })} />
        </Grupo>
        <Grupo titulo="Sonido">
          <Interruptor titulo="Silenciar todo" activo={a.silencio} alCambiar={(silencio) => cambiar({ silencio })} />
          <Deslizador titulo="Efectos" valor={a.efectos} min={0} max={1} paso={0.05} formato={porciento} alCambiar={(efectos) => { cambiar({ efectos }); sonar('rotar', efectos) }} />
          <Deslizador titulo="Música" valor={a.musica} min={0} max={1} paso={0.05} formato={porciento} alCambiar={(musica) => cambiar({ musica })} />
          <h2 className="m-0 text-center text-2xl font-extrabold">Reglas</h2>
          <Campo titulo="Reparto de piezas" ayuda="La bolsa reparte las siete antes de repetir; el azar puro es el de la versión original.">
            <Segmentos etiqueta="Reparto de piezas" valor={a.reparto} alElegir={(reparto) => cambiar({ reparto })} opciones={[['bolsa', 'Bolsa de siete'], ['puro', 'Azar puro']]} />
          </Campo>
          <Interruptor titulo="Fijado inmediato (como el original)" activo={a.fijadoInmediato} alCambiar={(fijadoInmediato) => cambiar({ fijadoInmediato })} />
          <Deslizador titulo="Nivel inicial" valor={a.nivelInicial} min={1} max={15} paso={1} formato={String} alCambiar={(nivelInicial) => cambiar({ nivelInicial })} />
        </Grupo>
        <Grupo titulo="Piloto">
          <Campo titulo="Nivel del rival" ayuda={NIVELES_IA[a.nivelIA].detalle}>
            <Segmentos etiqueta="Nivel del rival" valor={a.nivelIA} alElegir={(nivelIA) => cambiar({ nivelIA })} opciones={(Object.keys(NIVELES_IA) as NivelIA[]).map((n) => [n, NIVELES_IA[n].nombre])} />
          </Campo>
          <Deslizador titulo="Velocidad" valor={a.velocidadIA} min={0.5} max={10} paso={0.5} formato={(v) => `${v} piezas/s`} alCambiar={(velocidadIA) => cambiar({ velocidadIA })} />
          <Interruptor titulo="Mostrar la pista" activo={a.pista} alCambiar={(pista) => cambiar({ pista })} />
          <Interruptor titulo="Tito califica cada pieza" activo={a.nota} alCambiar={(nota) => cambiar({ nota })} />
          <Interruptor titulo="Ataques en el duelo" activo={a.ataques} alCambiar={(ataques) => cambiar({ ataques })} />
        </Grupo>
        <Grupo titulo="Controles">
          <OpcionesControles />
        </Grupo>
      </div>
    </div>
  )
}
