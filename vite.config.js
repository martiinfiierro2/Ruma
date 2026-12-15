import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { ajustes } from './backend/config/ajustes.js'

// Puertos fijos y distintos de Portafolio (5174) y Proyecta (5175).
// /api va a la API local (npm run start:api), así la app la llama desde su mismo origen, como en Vercel.
const api = { '/api': { target: `http://127.0.0.1:${ajustes.puertoLocal}` } }

export default defineConfig({
  plugins: [react()],
  server: { host: '127.0.0.1', port: 5176, strictPort: true, proxy: api },
  preview: { host: '127.0.0.1', port: 4176, strictPort: true, proxy: api },
})
