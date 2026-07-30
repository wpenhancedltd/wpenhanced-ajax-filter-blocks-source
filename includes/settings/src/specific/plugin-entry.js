/**
 * Plugin Entry Point for Settings Framework
 * 
 * This file is the entry point for building the plugin-specific pages bundle.
 * It discovers all pages in the ./pages/ directory and registers them with
 * the settings framework.
 * 
 * USAGE:
 * 1. Create your page components in ./pages/ (e.g., pages/my-plugin.jsx)
 * 2. Update nav-items.js with your pluginConfig
 * 3. Build with: npx vite build --config vite.plugin.config.js
 * 
 * The resulting bundle will be ~5-20KB and will register your pages
 * with the framework when loaded.
 */

// Import plugin configuration
import { pluginConfig } from './nav-items';

// Dynamically discover all page components
// Top-level page components only (exclude ./pages/sections/* helpers).
const pageModules = import.meta.glob('./pages/*.{jsx,tsx}', { eager: true });

/**
 * Convert file path to page slug
 * @param {string} path - File path like './pages/my-plugin.jsx'
 * @returns {string} Slug like 'my-plugin'
 */
function pathToSlug(path) {
  const parts = path.split('/');
  const file = parts.pop(); // 'my-plugin.jsx' or 'index.jsx'
  const maybeDir = parts.pop(); // 'my-plugin' (for nested)
  const isIndex = /^index\.(jsx|tsx)$/i.test(file);
  return isIndex ? maybeDir : file.replace(/\.(jsx|tsx)$/i, '');
}

// Build pages object and collect settingsIndex from discovered modules
const pages = {};
const settingsIndex = [];
for (const [path, mod] of Object.entries(pageModules)) {
  const slug = pathToSlug(path);
  if (mod.default) {
    pages[slug] = mod.default;
  } else {
    console.warn(`[DESettingsFramework] Page "${slug}" has no default export`);
  }
  // Collect settingsIndex from page modules (supports both naming conventions)
  if (Array.isArray(mod.settingsIndex)) {
    settingsIndex.push(...mod.settingsIndex);
  } else if (Array.isArray(mod.SETTINGS_INDEX)) {
    settingsIndex.push(...mod.SETTINGS_INDEX);
  }
}

/**
 * Register this plugin with the settings framework
 * 
 * This handles three scenarios:
 * 1. Framework already loaded - register immediately
 * 2. Framework not loaded yet - queue for later registration
 * 3. Legacy mode - framework will pick up from bundled pages
 */
function registerPlugin() {
  if (!pluginConfig || !pluginConfig.slug) {
    // No plugin config, likely running in legacy mode
    // The framework will handle this via bundled pages
    if (process.env.NODE_ENV !== 'production') {
      console.log('[DESettingsFramework] No pluginConfig found, using legacy mode');
    }
    return;
  }

  const config = {
    slug: pluginConfig.slug,
    label: pluginConfig.label || pluginConfig.slug,
    color: pluginConfig.color,
    order: pluginConfig.order,
    pages,
    settingsIndex,
  };

  // Check which organization this is for
  const organization = 
    (typeof window !== 'undefined' && window.diviEngineSettingsObject?.organization) || 
    'divi-engine';

  if (organization === 'wp-enhanced') {
    // WP Enhanced registration
    if (typeof window !== 'undefined' && window.WPESettingsFramework?.registerPlugin) {
      window.WPESettingsFramework.registerPlugin(config);
    } else {
      // Queue for later
      window.__WPE_PENDING_PLUGINS__ = window.__WPE_PENDING_PLUGINS__ || [];
      window.__WPE_PENDING_PLUGINS__.push(config);
    }
  } else {
    // Divi Engine registration
    if (typeof window !== 'undefined' && window.DESettingsFramework?.registerPlugin) {
      window.DESettingsFramework.registerPlugin(config);
    } else {
      // Queue for later
      window.__DE_PENDING_PLUGINS__ = window.__DE_PENDING_PLUGINS__ || [];
      window.__DE_PENDING_PLUGINS__.push(config);
    }
  }
}

// Register on load
if (typeof window !== 'undefined') {
  registerPlugin();
}

// Export for potential programmatic use
export { pages, pluginConfig, registerPlugin };
