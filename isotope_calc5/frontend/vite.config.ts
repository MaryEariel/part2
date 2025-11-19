import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',  // Бэкенд на 8000
        changeOrigin: true,
        secure: false,
      },
      '/minio': {
        target: 'http://localhost:9000',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/minio/, '')
      },
    },
    port: 3000,
    host: true,
    watch: {
      usePolling: true,
    },
  },
})