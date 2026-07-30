/**
 * Settings Framework Entry Point
 * 
 * This is the main entry point for the settings framework bundle.
 * It initializes the registry API and mounts the app.
 * 
 * For production (WordPress), the bundle is loaded as an IIFE and:
 * 1. Exposes window.DESettingsFramework and window.WPESettingsFramework
 * 2. Auto-mounts to #divi-engine-settings or #wp-enhanced-settings
 * 
 * For development, you can run `npm run dev` which uses Vite's dev server.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';

// Import styles
import './index.css';

// Import the main app (also runs side-effect mounting for WordPress)
import SettingsApp from './App';

// Import registry for re-export
import { getRegistry, initializeWindowAPI } from './registry';

// Expose registerPlugin before plugin satellite scripts run (footer order: core → *-pages.js).
if (!import.meta.env?.DEV) {
  initializeWindowAPI();
}

// Re-export for any code that imports from main
export { SettingsApp, getRegistry, initializeWindowAPI };
export default SettingsApp;

/**
 * Development mode mounting
 * In dev mode, mount to #root (standard Vite/React setup)
 * In production, App.jsx handles mounting to #divi-engine-settings
 */
if (import.meta.env?.DEV) {
  const devRoot = document.getElementById('root');
  if (devRoot) {
    // Initialize the API for dev mode
    initializeWindowAPI();
    
    ReactDOM.createRoot(devRoot).render(
      <React.StrictMode>
        <SettingsApp />
      </React.StrictMode>
    );
  }
}
