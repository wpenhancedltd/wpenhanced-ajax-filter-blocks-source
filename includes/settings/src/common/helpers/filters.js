/**
 * WordPress-style filters for the settings React UI (e.g. Pro badges, disabled controls).
 * Addon or Pro bundles may call window.wpeSettingsFilters.addFilter() to replace UI.
 *
 * In React (alias @ = settings src root):
 *   import { applyFilters } from '@/common/helpers/filters'
 */

/** @type {Map<string, Array<{ namespace: string, callback: Function, priority: number }>>} */
const hooks = new Map();

function sortHook(name) {
	const list = hooks.get(name);
	if (!list) return;
	list.sort((a, b) => a.priority - b.priority);
}

/**
 * Register a filter callback.
 * @param {string} hookName
 * @param {string} namespace Unique id (used by removeFilter)
 * @param {(value: *, ...args: *) => *} callback
 * @param {number} [priority=10] Lower runs earlier (WordPress-style)
 */
export function addFilter(hookName, namespace, callback, priority = 10) {
	if (typeof callback !== 'function' || !hookName) return;
	if (!hooks.has(hookName)) hooks.set(hookName, []);
	hooks.get(hookName).push({
		namespace: String(namespace),
		callback,
		priority: Number(priority) || 10,
	});
	sortHook(hookName);
}

/**
 * @param {string} hookName
 * @param {string} namespace
 */
export function removeFilter(hookName, namespace) {
	const list = hooks.get(hookName);
	if (!list?.length) return;
	const ns = String(namespace);
	const next = list.filter((item) => item.namespace !== ns);
	if (next.length) hooks.set(hookName, next);
	else hooks.delete(hookName);
}

/**
 * Run all callbacks for a hook (like WP apply_filters).
 * @param {string} hookName
 * @param {*} value Initial value (often a React element)
 * @param {...*} args Extra arguments passed to each callback
 * @returns {*}
 */
export function applyFilters(hookName, value, ...args) {
	const list = hooks.get(hookName);
	if (!list?.length) return value;
	return list.reduce((acc, { callback }) => {
		try {
			return callback(acc, ...args);
		} catch (err) {
			console.error(`[wpeSettingsFilters] "${hookName}":`, err);
			return acc;
		}
	}, value);
}

function ensureWindowAPI() {
	if (typeof window === 'undefined') return;
	if (!window.wpeSettingsFilters) {
		window.wpeSettingsFilters = {
			addFilter,
			removeFilter,
			applyFilters,
		};
		return;
	}
	const w = window.wpeSettingsFilters;
	if (typeof w.addFilter !== 'function') w.addFilter = addFilter;
	if (typeof w.removeFilter !== 'function') w.removeFilter = removeFilter;
	if (typeof w.applyFilters !== 'function') w.applyFilters = applyFilters;
}

ensureWindowAPI();
