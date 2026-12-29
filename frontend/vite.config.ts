import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { resolveBackendUrl } from './src/apiBaseUrl.ts'

const apiProxy = {
  '/web': {
    target: resolveBackendUrl(),
    changeOrigin: true,
    secure: true,
  },
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: apiProxy,
  },
  preview: {
    port: 4173,
    proxy: apiProxy,
  },
})
