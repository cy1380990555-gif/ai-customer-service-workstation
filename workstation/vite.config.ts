import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { apiPlugin } from './vite.plugins'

export default defineConfig({
  plugins: [react(), tailwindcss(), apiPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    // 完全禁用所有缓存，确保模块始终重新加载
    cors: true,
    host: true,
    strictPort: true,
    watch: {
      usePolling: true,
      interval: 100,
    },
    proxy: {
      '/api': {
        target: 'http://localhost:5173',
        changeOrigin: true,
      },
    },
  },
  // 优化构建配置，避免缓存问题
  optimizeDeps: {
    disabled: false,
    include: ['react', 'react-dom', 'react-dom/client'],
  },
  css: {
    devSourcemap: true,
  },
})
