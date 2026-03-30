// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/main.jsx'),
      name: 'DESettingsApp',
      formats: ['iife'],
      fileName: () => 'settings-app.js',
    },
    rollupOptions: {
      // IMPORTANT: do NOT bundle react/react-dom
      external: ['react', 'react-dom', 'react-dom/client'],
      output: {
        // CRITICAL: map to the correct globals (NOT to “_”)
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react-dom/client': 'ReactDOM',
        },
      },
    },
    outDir: 'dist',
    emptyOutDir: true,
    cssCodeSplit: true,
  },
  define: { 
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'production')
  },
})
