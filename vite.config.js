import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Puertos fijos y distintos de Portafolio (5174) y Proyecta (5175).
export default defineConfig({
  plugins: [react()],
  server: { host: '127.0.0.1', port: 5176, strictPort: true },
  preview: { host: '127.0.0.1', port: 4176, strictPort: true },
})
