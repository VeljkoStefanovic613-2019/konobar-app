import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,    // Expose to network
    port: 3000,    // Change to port 3000
    strictPort: true // Don't try other ports if 3000 is taken
  },
  preview: {
    host: true,
    port: 3000
  }
})