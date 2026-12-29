import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import type {} from 'vite-ssg'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  ssgOptions: { dirStyle: 'nested' },
})
