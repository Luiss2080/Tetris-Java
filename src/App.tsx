import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Disposicion } from './diseno/Disposicion'
import { ProveedorAjustes } from './estado/ProveedorAjustes'
import { Inicio } from './paginas/Inicio'
import { Jugar } from './paginas/Jugar'
import { Logros } from './paginas/Logros'
import { Opciones } from './paginas/Opciones'
import { Records } from './paginas/Records'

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
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ProveedorAjustes>
  )
}
