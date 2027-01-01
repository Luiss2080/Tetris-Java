import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Disposicion } from './diseno/Disposicion'
import { ProveedorAjustes } from './estado/ProveedorAjustes'
import { Documento } from './paginas/Documento'
import { Inicio } from './paginas/Inicio'
import { Jugar } from './paginas/Jugar'
import { Logros } from './paginas/Logros'
import { Opciones } from './paginas/Opciones'
import { Records } from './paginas/Records'
import { DOCUMENTOS } from './sitio/textos'

export function App() {
  return (
    <ProveedorAjustes>
      <BrowserRouter>
        <Routes>
          <Route element={<Disposicion />}>
            <Route index element={<Inicio />} />
            <Route path="jugar/:modo" element={<Jugar />} />
            <Route path="records" element={<Records />} />
            <Route path="logros" element={<Logros />} />
            <Route path="opciones" element={<Opciones />} />
            {DOCUMENTOS.map((d) => <Route key={d.ruta} path={d.ruta} element={<Documento datos={d} />} />)}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ProveedorAjustes>
  )
}
