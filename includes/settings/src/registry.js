/**
 * Settings Framework Plugin Registry
 * 
 * Allows multiple plugins to register their settings pages at runtime.
 * Only one core framework loads (highest version), but each plugin
 * registers its own pages via this registry.
 * 
 * @example
 * // In a plugin's pages bundle:
 * window.DESettingsFramework.registerPlugin({
 *     slug: 'divi-ajax-filter',
 *     label: 'Divi Ajax Filter',
 *     pages: {
 *         'divi-ajax-filter': MySettingsPage,
 *     }
 * });
 */

import './common/helpers/filters';

class SettingsRegistry {
    constructor(namespace = 'divi-engine') {
        this.namespace = namespace;
        this.plugins = new Map();
        this.listeners = new Set();
        this.initialized = false;
    }

    /**
     * Register a plugin with the settings framework
     * @param {Object} config - Plugin configuration
     * @param {string} config.slug - Unique plugin identifier (used in URL hash)
     * @param {string} config.label - Display label for navigation
     * @param {Object} config.pages - Map of page slugs to React components
     * @param {Array} [config.settingsIndex] - Optional search index for settings
     * @param {string} [config.color] - Optional brand color (hex)
     * @param {number} [config.order] - Optional sort order (lower = first, default uses alphabetical)
     */
    registerPlugin({ slug, label, pages, settingsIndex, color, order, scriptUrl }) {
        if (!slug || !label) {
            console.warn('[DESettingsFramework] registerPlugin requires slug and label');
            return;
        }

        const existing = this.plugins.get(slug);
        const mergedPages =
            pages && typeof pages === 'object' && Object.keys(pages).length > 0
                ? { ...(existing?.pages ?? {}), ...pages }
                : { ...(existing?.pages ?? {}) };
        const mergedIndex = [
            ...(Array.isArray(existing?.settingsIndex) ? existing.settingsIndex : []),
            ...(Array.isArray(settingsIndex) ? settingsIndex : []),
        ];

        this.plugins.set(slug, {
            slug,
            label,
            pages: mergedPages,
            settingsIndex: mergedIndex,
            color: color || existing?.color || '#7c3aed', // Default purple
            order: typeof order === 'number' ? order : (existing?.order ?? null),
            scriptUrl: scriptUrl || existing?.scriptUrl || '',
        });
        
        // Re-sort plugins (alphabetical by label, unless order is specified)
        this.sortPlugins();
        
        // Notify listeners of change
        this.notify();
        
        if (process.env.NODE_ENV !== 'production') {
            console.log(`[DESettingsFramework] Registered plugin: ${label} (${slug})`);
        }
    }
    
    /**
     * Get all settings indexes from all registered plugins
     * @returns {Array} Combined settings index from all plugins
     */
    getAllSettingsIndexes() {
        const allIndexes = [];
        for (const plugin of this.plugins.values()) {
            if (Array.isArray(plugin.settingsIndex)) {
                allIndexes.push(...plugin.settingsIndex);
            }
        }
        return allIndexes;
    }

    /**
     * Sort plugins - by order if specified, otherwise alphabetically by label
     */
    sortPlugins() {
        const entries = [...this.plugins.entries()];
        entries.sort((a, b) => {
            const pluginA = a[1];
            const pluginB = b[1];
            
            // If both have explicit order, use that
            if (pluginA.order !== null && pluginB.order !== null) {
                return pluginA.order - pluginB.order;
            }
            // If only one has order, it comes first
            if (pluginA.order !== null) return -1;
            if (pluginB.order !== null) return 1;
            // Otherwise alphabetical by label
            return pluginA.label.localeCompare(pluginB.label);
        });
        this.plugins = new Map(entries);
    }

    /**
     * Get all registered plugins as an array
     * @returns {Array} Array of plugin configs
     */
    getPlugins() {
        return [...this.plugins.values()];
    }

    /**
     * Get a specific plugin by slug
     * @param {string} slug - Plugin slug
     * @returns {Object|null} Plugin config or null
     */
    getPlugin(slug) {
        return this.plugins.get(slug) || null;
    }

    /**
     * Get a page component by slug
     * Searches through all registered plugins
     * @param {string} pageSlug - Page slug (e.g., 'divi-ajax-filter' or 'divi-ajax-filter/advanced')
     * @returns {React.Component|null} Page component or null
     */
    getPage(pageSlug) {
        // First, try exact match in each plugin's pages
        for (const plugin of this.plugins.values()) {
            if (plugin.pages && plugin.pages[pageSlug]) {
                return plugin.pages[pageSlug];
            }
        }
        
        // If not found, check if it's a plugin's main page (slug matches plugin slug)
        const plugin = this.plugins.get(pageSlug);
        if (plugin && plugin.pages) {
            // Return the first page, or a page matching the plugin slug
            return plugin.pages[pageSlug] || Object.values(plugin.pages)[0] || null;
        }
        
        return null;
    }

    /**
     * Check if a page exists
     * @param {string} pageSlug - Page slug
     * @returns {boolean}
     */
    hasPage(pageSlug) {
        return this.getPage(pageSlug) !== null;
    }

    /**
     * Subscribe to registry changes
     * @param {Function} listener - Callback function
     * @returns {Function} Unsubscribe function
     */
    subscribe(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    /**
     * Notify all listeners of changes
     */
    notify() {
        const plugins = this.getPlugins();
        this.listeners.forEach(listener => {
            try {
                listener(plugins);
            } catch (err) {
                console.error('[DESettingsFramework] Listener error:', err);
            }
        });
    }

    /**
     * Build navigation items from registered plugins
     * Only includes plugins that have at least one page
     * @returns {Array} Nav items array for the navbar
     */
    getNavItems() {
        return this.getPlugins()
            .filter(plugin => {
                const hasPages = plugin.pages && Object.keys(plugin.pages).length > 0;
                const hasBundle = Boolean(plugin.scriptUrl);
                return hasPages || hasBundle;
            })
            .map(plugin => ({
                label: plugin.label,
                url: `#${plugin.slug}`,
                key: plugin.slug,
            }));
    }

    /**
     * Clear all registrations (mainly for testing)
     */
    clear() {
        this.plugins.clear();
        this.notify();
    }
}

// Create singleton instances for each organization
const registries = {
    'divi-engine': new SettingsRegistry('divi-engine'),
    'wp-enhanced': new SettingsRegistry('wp-enhanced'),
};

/**
 * Get the registry for a specific organization
 * @param {string} namespace - 'divi-engine' or 'wp-enhanced'
 * @returns {SettingsRegistry}
 */
export function getRegistry(namespace = 'divi-engine') {
    if (!registries[namespace]) {
        registries[namespace] = new SettingsRegistry(namespace);
    }
    return registries[namespace];
}

/**
 * Initialize the global window API for plugin registration
 * This is called by main.jsx when the framework loads
 */
export function initializeWindowAPI() {
    if (typeof window === 'undefined') return;

    // Divi Engine namespace
    window.DESettingsFramework = window.DESettingsFramework || {};
    window.DESettingsFramework.registerPlugin = (config) => {
        getRegistry('divi-engine').registerPlugin(config);
    };
    window.DESettingsFramework.registry = getRegistry('divi-engine');
    window.DESettingsFramework.version = '__FRAMEWORK_VERSION__'; // Replaced at build time

    // WP Enhanced namespace (separate settings page)
    window.WPESettingsFramework = window.WPESettingsFramework || {};
    window.WPESettingsFramework.registerPlugin = (config) => {
        getRegistry('wp-enhanced').registerPlugin(config);
    };
    window.WPESettingsFramework.registry = getRegistry('wp-enhanced');
    window.WPESettingsFramework.version = '__FRAMEWORK_VERSION__';

    // Process any plugins that registered before framework loaded
    if (window.__DE_PENDING_PLUGINS__) {
        window.__DE_PENDING_PLUGINS__.forEach(config => {
            getRegistry('divi-engine').registerPlugin(config);
        });
        delete window.__DE_PENDING_PLUGINS__;
    }
    if (window.__WPE_PENDING_PLUGINS__) {
        window.__WPE_PENDING_PLUGINS__.forEach(config => {
            getRegistry('wp-enhanced').registerPlugin(config);
        });
        delete window.__WPE_PENDING_PLUGINS__;
    }
    
    // Initialize from PHP-registered plugins (for plugins without JS bundles).
    // Must target the same organization as the admin screen (divi-engine vs wp-enhanced).
    const phpPlugins = window.diviEngineSettingsObject?.registeredPlugins;
    const phpOrg = window.diviEngineSettingsObject?.organization || 'divi-engine';
    if (Array.isArray(phpPlugins) && phpPlugins.length > 0) {
        const targetRegistry = getRegistry(phpOrg);
        phpPlugins.forEach(plugin => {
            if (plugin.slug && plugin.label) {
                // Only register if not already registered (JS bundle takes priority)
                if (!targetRegistry.getPlugin(plugin.slug)) {
                    targetRegistry.registerPlugin({
                        slug: plugin.slug,
                        label: plugin.label,
                        color: plugin.color || undefined,
                        pages: {},
                        scriptUrl: plugin.script_url || '',
                    });
                } else {
                    // Plugin exists, but update color if PHP provides one and JS didn't
                    const existing = targetRegistry.getPlugin(plugin.slug);
                    if (existing && plugin.color && !existing.color) {
                        targetRegistry.registerPlugin({
                            ...existing,
                            color: plugin.color,
                        });
                    }
                }
            }
        });
    }
}

// Default export is the Divi Engine registry for convenience
export default getRegistry('divi-engine');
