/**
 * Plugin Configuration for Divi Ajax Filter / WPEnhanced Ajax Filter Blocks
 *
 * We ship one shared settings bundle for two product flavors:
 * - Divi Engine flavor: Divi Ajax Filter
 * - WP Enhanced flavor: Ajax Filter Blocks
 */

const ORGANIZATION =
  (typeof window !== 'undefined' && window.diviEngineSettingsObject?.organization) ||
  'divi-engine';

export function getPluginConfig() {
  if (ORGANIZATION === 'wp-enhanced') {
    return {
      slug: 'ajax-filter-blocks',
      label: 'Ajax Filter Blocks',
      color: '#3b82f6',
    };
  }

  return {
    slug: 'divi-ajax-filter',
    label: 'Divi Ajax Filter',
    color: '#3b82f6',
  };
}

// New format: plugin configuration used by registry.js/App.jsx
export const pluginConfig = getPluginConfig();

// Legacy format: static nav items (backwards compatible)
export const additionalNavItems = [
  { label: pluginConfig.label, url: `#${pluginConfig.slug}`, key: pluginConfig.slug },
];
