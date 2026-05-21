import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import { visualizer } from 'rollup-plugin-visualizer'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    visualizer({
      open: true, // 自动打开浏览器
      gzipSize: true, // 显示gzip后的大小
      brotliSize: false, // 先关掉，看gzip就行
    })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server:{
    proxy:{
      '/api':{
        target:'http://159.75.169.224:1235/api',
        changeOrigin:true,
        rewrite: (path) => path.replace(/^\/api/, '')  // 关键：移除 /api
      }
    }
  }
})
