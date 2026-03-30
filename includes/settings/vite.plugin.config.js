/**
 * Vite Configuration for Building Plugin Pages Bundle
 * 
 * This config builds ONLY the plugin-specific pages as a small bundle.
 * It expects the core framework to already be loaded via settings-core.js.
 * 
 * USAGE:
 * 1. Copy this file to your plugin's includes/settings/ directory
 * 2. Rename to vite.plugin.config.js
 * 3. Update PLUGIN_SLUG to match your plugin
 * 4. Run: npx vite build --config vite.plugin.config.js
 * 
 * OUTPUT:
 * - dist/{plugin-slug}-pages.js (~5-20KB, just the page components)
 * 
 * REQUIREMENTS:
 * - Plugin pages should be in src/specific/pages/
 * - nav-items.js should export pluginConfig with slug and label
 * - The core framework (settings-core.js) must load before this bundle
 */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// ============================================
// CONFIGURE THIS FOR YOUR PLUGIN
// ============================================
const PLUGIN_SLUG = process.env.PLUGIN_SLUG || 'divi-ajax-filter';
// ============================================

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/specific/plugin-entry.js'),
      name: 'DESettingsPluginPages',
      formats: ['iife'],
      fileName: () => `${PLUGIN_SLUG}-pages.js`,
    },
    rollupOptions: {
      // CRITICAL: Do NOT bundle React or the framework
      // These are provided by WordPress and settings-core.js
      external: [
        'react',
        'react-dom',
        'react-dom/client',
      ],
      output: {
        globals: {
          'react': 'React',
          'react-dom': 'ReactDOM',
          'react-dom/client': 'ReactDOM',
        },
        // Don't hash the filename
        entryFileNames: `${PLUGIN_SLUG}-pages.js`,
        assetFileNames: `${PLUGIN_SLUG}-pages.[ext]`,
      },
    },
    outDir: 'dist',
    // Don't empty the output dir (preserve settings-core.js)
    emptyOutDir: false,
    // Generate source maps for debugging
    sourcemap: false,
    // Minify for production (use esbuild, it's faster and built-in)
    minify: 'esbuild',
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
});
