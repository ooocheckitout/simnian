import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  build: {
    rolldownOptions: {
      input: [
        'index.html',
        'gt1-evo/index.html',
        'p1x-pro/index.html',
        'tr120s/index.html',
        'tr160s/index.html',
        'gt-omega-prime/index.html',
        'wheel-stand-2/index.html',
      ],
    },
  },
})
