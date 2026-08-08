import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    hmr: {
      // Better for mobile
      timeout: 60000
    }
  },
  // Ensure proper MIME types for mobile
  optimizeDeps: {
    include: ['vue']
  }
})