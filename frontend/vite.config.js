import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react' // Double check this line!

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      }
    }
  }
})