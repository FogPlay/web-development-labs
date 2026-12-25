import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// BASE_PATH задаётся только при сборке для GitHub Pages, локально сайт живёт в корне
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
})
