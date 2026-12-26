import { defineConfig } from 'vite'
import pkg from './package.json' with { type: 'json' }

export default defineConfig({
  // Keep assets relative so the game can also be served from /worm-quest/.
  base: './',
  define: { 'import.meta.env.GAME_VERSION': JSON.stringify(pkg.version) },
})
