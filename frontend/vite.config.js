import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// The finished site lives at http://localhost/footvault-shop (see scripts/deploy.mjs).
// In development, /api and /uploads are passed on to PHP. By default that is the
// copy running in XAMPP. To use the source folder instead, run
//   npm run api      (starts PHP on port 8001)
// and set VITE_API_TARGET=http://localhost:8001 in a file called .env.local
export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_API_TARGET || 'http://localhost/footvault-shop'
  const proxy = { target, changeOrigin: true }
  return {
    plugins: [react()],
    base: command === 'build' ? env.VITE_BASE_PATH || '/footvault-shop/' : '/',
    server: { port: 5174, proxy: { '/api': proxy, '/uploads': proxy } },
  }
})
