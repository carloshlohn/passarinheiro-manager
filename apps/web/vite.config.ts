import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Caminhos relativos: o GitHub Pages publica numa subpasta, e outros serviços, na raiz.
export default defineConfig({ base: './', plugins: [react()] })
