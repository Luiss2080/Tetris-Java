import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ProveedorAvisos } from './avisos/ProveedorAvisos'
import { ProveedorCuenta } from './cuenta/ProveedorCuenta'
import { Disposicion } from './diseno/Disposicion'
import { ProveedorAjustes } from './estado/ProveedorAjustes'
import { Clasificacion } from './paginas/Clasificacion'
import { Ingresar } from './paginas/cuenta/Ingresar'
import { Perfil } from './paginas/cuenta/Perfil'
import { Recuperar } from './paginas/cuenta/Recuperar'
import { Registro } from './paginas/cuenta/Registro'
import { Restablecer } from './paginas/cuenta/Restablecer'
import { Documento } from './paginas/Documento'
import { Inicio } from './paginas/Inicio'
import { Jugar } from './paginas/Jugar'
import { Logros } from './paginas/Logros'
import { Opciones } from './paginas/Opciones'
import { Records } from './paginas/Records'
import { Cargando } from './arte/Cargando'
import { Campania } from './paginas/obra/Campania'
import { NivelJuego } from './paginas/obra/NivelJuego'
import { MarcoJuego } from './paginas/obra/MarcoJuego'
import { Negocios } from './paginas/obra/Negocios'
import { NoEncontrado } from './paginas/obra/NoEncontrado'
import { Temporada } from './paginas/obra/Temporada'
import { DOCUMENTOS } from './sitio/textos'

// El panel se descarga aparte: quien solo juega no lo carga.
const Panel = lazy(() => import('./panel/Panel'))

export function App() {
  return (
    <ProveedorAvisos>
    <ProveedorAjustes>
      <ProveedorCuenta>
        <BrowserRouter>
          <Routes>
            <Route path="ingresar" element={<Ingresar />} />
            <Route path="registro" element={<Registro />} />
            <Route path="recuperar" element={<Recuperar />} />
            <Route path="restablecer" element={<Restablecer />} />
            <Route path="panel/*" element={<Suspense fallback={<Cargando />}><Panel /></Suspense>} />
            <Route path="marco/:modo" element={<MarcoJuego />} />
            <Route element={<Disposicion />}>
              <Route index element={<Inicio />} />
              <Route path="jugar/:modo" element={<Jugar />} />
              <Route path="campana" element={<Campania />} />
              <Route path="obra/:id" element={<NivelJuego />} />
              <Route path="records" element={<Records />} />
              <Route path="clasificacion" element={<Clasificacion />} />
              <Route path="perfil" element={<Perfil />} />
              <Route path="logros" element={<Logros />} />
              <Route path="opciones" element={<Opciones />} />
              {DOCUMENTOS.map((d) => <Route key={d.ruta} path={d.ruta} element={<Documento datos={d} />} />)}
              <Route path="temporada" element={<Temporada />} />
              <Route path="negocios" element={<Negocios />} />
              <Route path="*" element={<NoEncontrado />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ProveedorCuenta>
    </ProveedorAjustes>
    </ProveedorAvisos>
  )
}
