import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({ base: '/tracker/', css: { postcss: {} }, plugins: [react()], build: { outDir: '../public/tracker', emptyOutDir: true } })
