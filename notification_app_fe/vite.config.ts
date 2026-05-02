import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Alias to import from the sibling logging_middleware module
      '@logging': path.resolve(__dirname, '../logging_middleware/src'),
    },
  },
  server: {
    port: 5173,
    open: true,
    // Allow Vite to serve files from the logging_middleware sibling directory
    fs: {
      allow: [
        // Default: project root
        path.resolve(__dirname),
        // Allow the logging middleware sibling folder
        path.resolve(__dirname, '../logging_middleware'),
      ],
    },
  },
})
