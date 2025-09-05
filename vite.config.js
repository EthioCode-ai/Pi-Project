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
    port: 5000,
    strictPort: true,
    // FORCE NO CACHE - Fix fake stats display issue
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
      'Surrogate-Control': 'no-store'
    },
    hmr: {
      port: 5000,
      host: '0.0.0.0'
    },
    watch: {
      usePolling: true,
      interval: 1000
    },
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
        timeout: 60000
      },
      '/socket.io': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        ws: true
      }
    }
  },
  preview: {
    host: '0.0.0.0',
    port: 5000
  }
})