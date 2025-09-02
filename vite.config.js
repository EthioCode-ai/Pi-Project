import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    'process.env.GMAPS_KEY': JSON.stringify(process.env.GMAPS_KEY),
    'import.meta.env.VITE_GMAPS_KEY': JSON.stringify(process.env.GMAPS_KEY)
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    hmr: {
      port: 5173,
      host: '0.0.0.0'
    },
    watch: {
      usePolling: true,
      interval: 1000
    },
    proxy: {
      '/api': {
        target: 'http://0.0.0.0:3001',
        changeOrigin: true,
        secure: false,
        timeout: 60000
      }
    }
  },
  preview: {
    host: '0.0.0.0',
    port: 5173
  }
})