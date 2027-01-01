import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// La web habla con la API por el mismo origen.
const proxy = { '/api': 'http://127.0.0.1:4320' }

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Las pruebas de API comparten la base _test: los archivos van de uno en uno.
  test: { fileParallelism: false },
  server: { port: 5320, strictPort: true, proxy },
  preview: { port: 5320, strictPort: true, proxy },
})
