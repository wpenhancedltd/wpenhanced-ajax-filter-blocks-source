import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

import { Navbar, NavbarItem, NavbarSection } from '@/common/components/navbar';
import { StackedLayout } from '@/common/components/stacked-layout';
import { ToggleIcon } from '@/common/components/toggle-icon';
import { Sun, Moon, Search } from 'lucide-react';
import { SearchModal } from '@/common/components/search-modal';

import HomeContent from '@/common/organization/home';
import DiviEngineLicense from '@/common/organization/divi-engine/license/license';
import WPEnhancedLicense from '@/common/organization/wp-enhanced/license/license';

// Registry for runtime plugin registration
import { getRegistry, initializeWindowAPI } from './registry';

// Legacy support: static nav items (will be removed in future version)
import { additionalNavItems, pluginConfig } from './specific/nav-items';
import { getLegacyBodycommerceHubRedirect } from './specific/bodycommerce-hub-routing';

/** Basic error boundary (kept small) */
class ErrorBoundary extends React.Component {
  constructor(props){ super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error){ return { error }; }
  render(){
    if (this.state.error) {
      return (
        <div className="p-4 border border-red-300 bg-red-50 text-red-700 rounded-md">
          <h2 className="font-semibold mb-2">Something went wrong.</h2>
          <pre className="text-xs whitespace-pre-wrap">{String(this.state.error?.stack || this.state.error)}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

/** -------- Dynamic page discovery (Vite: eager glob) -------- */
// These are pages bundled WITH the core (legacy mode / single-plugin mode)
const pageModules = import.meta.glob('./specific/pages/**/*.{jsx,tsx}', { eager: true });

function pathToSlug(path) {
  const parts = path.split('/');
  const file = parts.pop();         // 'index.jsx' or 'divi-ajax-filter.jsx'
  const maybeDir = parts.pop();     // 'divi-ajax-filter'
  const isIndex = /^index\.(jsx|tsx)$/i.test(file);
  return isIndex ? maybeDir : file.replace(/\.(jsx|tsx)$/i, '');
}

// Map of slug -> component (bundled pages, for backwards compatibility)
const bundledPages = Object.fromEntries(
  Object.entries(pageModules).map(([path, mod]) => {
    const slug = pathToSlug(path);
    const Main = mod?.default
      ? mod.default
      : () => <div className="text-red-600">Page "{slug}" has no default export.</div>;
    return [slug, Main];
  })
);

const NotFound = ({ slug }) => (
  <div className="space-y-2">
    <h1 className="text-xl font-semibold">Not found</h1>
    <p className="text-sm text-neutral-500">No page registered for "{slug}".</p>
  </div>
);

function PendingPluginPage({ slug, label }) {
  return (
    <div className="space-y-2 p-2">
      <h1 className="text-xl font-semibold">{label || slug}</h1>
      <p className="text-sm text-neutral-500">Loading settings…</p>
    </div>
  );
}

/** Default hash routes for plugins (slug => route with optional section). Set via PHP filter `de_sibling_hub_hash_routes`. */
function getSiblingHubRoutes() {
  if (typeof window === 'undefined') return {};
  const routes = window.diviEngineSettingsObject?.siblingHubRoutes;
  return routes && typeof routes === 'object' ? routes : {};
}

function resolveHubHashRoute(pageSlug) {
  const routes = getSiblingHubRoutes();
  const key = pageSlug || '';
  if (key && routes[key]) {
    return routes[key];
  }
  return key;
}

/**
 * Parse location.hash into hub page + section.
 * Returns null when a bare sibling slug should redirect to its default route.
 */
function parseHubHashFromLocation() {
  if (typeof window === 'undefined') {
    return { page: 'dashboard', section: null, shouldRedirect: false, redirectTo: '' };
  }

  const raw = window.location.hash.slice(1);
  const trimmed = (raw || '').replace(/\/+$/, '');
  const [page, ...rest] = (trimmed || '').split('/');
  const section = rest.length ? rest.join('/') : null;
  const routes = getSiblingHubRoutes();

  const legacyBcRedirect = getLegacyBodycommerceHubRedirect(page || '', section);
  if (legacyBcRedirect) {
    const legacyParts = legacyBcRedirect.split('/');
    return {
      page: legacyParts[0] || 'dashboard',
      section: legacyParts.length > 1 ? legacyParts.slice(1).join('/') : null,
      shouldRedirect: true,
      redirectTo: legacyBcRedirect,
    };
  }

  // Only redirect bare #plugin-slug → default route (e.g. #divi-form-builder/), not #plugin-slug/section.
  const shouldRedirect = Boolean(page && routes[page] && raw === page);

  return {
    page: page || 'dashboard',
    section,
    shouldRedirect,
    redirectTo: shouldRedirect ? routes[page] : '',
  };
}

function DarkModeToggle() {
  const [enabled, setEnabled] = useState(() => {
    if (typeof window !== 'undefined') {
      return (
        localStorage.theme === 'light' ||
        (!('theme' in localStorage) &&
          !window.matchMedia('(prefers-color-scheme: dark)').matches)
      );
    }
    return true;
  });
  useEffect(() => {
    if (enabled) {
      document.documentElement.classList.remove('dark');
      localStorage.theme = 'light';
    } else {
      document.documentElement.classList.add('dark');
      localStorage.theme = 'dark';
    }
  }, [enabled]);
  return (
    <ToggleIcon
      checked={enabled}
      onChange={setEnabled}
      iconOn={<Sun className="size-4 text-yellow-500" />}
      iconOff={<Moon className="size-4 text-gray-400" />}
      aria-label="Toggle light mode"
      className="ml-4"
    />
  );
}

/**
 * Divi Engine React BodyCommerce hub: mirrors `bodycommerce_new_settings` (see `specific/settings.php`).
 * When Titan is in Classic mode (`no`), the tab/search entries must not mount.
 */
function bodycommerceReactHubAllowed() {
  if (typeof window === 'undefined') return true;
  const v = window.diviEngineSettingsObject?.bodycommerceHubEnabled;
  return v !== false;
}

/**
 * Register bundled pages with the registry (for backwards compatibility)
 * This allows plugins that haven't migrated yet to still work
 */
function registerBundledPages(organization) {
  const registry = getRegistry(organization);

  if (pluginConfig?.slug === 'divi-bodycommerce' && !bodycommerceReactHubAllowed()) {
    return;
  }

  const collectBodycommerceSettingsIndex = () => {
    const index = [];
    for (const mod of Object.values(pageModules)) {
      const list = mod?.settingsIndex ?? mod?.SETTINGS_INDEX;
      if (!Array.isArray(list)) continue;
      index.push(...list);
    }
    return index;
  };

  if (pluginConfig?.slug && bundledPages[pluginConfig.slug]) {
    registry.registerPlugin({
      slug: pluginConfig.slug,
      label: pluginConfig.label || pluginConfig.slug,
      color: pluginConfig.color,
      order: pluginConfig.order,
      pages: { [pluginConfig.slug]: bundledPages[pluginConfig.slug] },
      settingsIndex: collectBodycommerceSettingsIndex(),
    });
  }

  if (!pluginConfig?.slug && additionalNavItems && additionalNavItems.length > 0) {
    // Legacy: additionalNavItems without pluginConfig
    // Register each nav item as a plugin
    additionalNavItems.forEach(item => {
      const pages = {};
      if (bundledPages[item.key]) {
        pages[item.key] = bundledPages[item.key];
      }
      registry.registerPlugin({
        slug: item.key,
        label: item.label,
        pages,
      });
    });
  }
}

function SettingsApp({ children }) {
  const organization =
    typeof window !== 'undefined'
      ? window.diviEngineSettingsObject?.organization || 'divi-engine'
      : 'divi-engine';

  // Get the registry for this organization
  const registry = useMemo(() => getRegistry(organization), [organization]);

  // Register bundled pages on first render (backwards compatibility)
  useEffect(() => {
    registerBundledPages(organization);
  }, [organization]);

  const [searchOpen, setSearchOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [currentSection, setCurrentSection] = useState(null);

  const applyHubRouteFromHash = useCallback(() => {
    const { page, section, shouldRedirect, redirectTo } = parseHubHashFromLocation();
    if (shouldRedirect && redirectTo) {
      window.location.hash = `#${redirectTo}`;
      return;
    }
    setCurrentPage(page || 'dashboard');
    setCurrentSection(section);
  }, []);
  
  // Subscribe to registry changes
  const [registeredPlugins, setRegisteredPlugins] = useState(() => registry.getPlugins());
  
  useEffect(() => {
    // Update state when registry changes
    const unsubscribe = registry.subscribe((plugins) => {
      setRegisteredPlugins(plugins);
    });
    // Also set initial state
    setRegisteredPlugins(registry.getPlugins());
    return unsubscribe;
  }, [registry]);

  // Build nav items from registry (plugins with pages or an external pages bundle).
  const navItems = useMemo(() => {
    const pluginNavItems = registeredPlugins
      .filter((plugin) => {
        const hasPages = plugin.pages && Object.keys(plugin.pages).length > 0;
        const hasBundle = Boolean(plugin.scriptUrl);
        return hasPages || hasBundle;
      })
      .map(plugin => ({
        label: plugin.label,
        url: `#${resolveHubHashRoute(plugin.slug)}`,
        key: plugin.slug,
      }));

    return [
      { label: 'Dashboard', url: '#dashboard', key: 'dashboard' },
      ...pluginNavItems,
      ...((typeof window !== 'undefined' && window.diviEngineApiSettings?.showLicense !== false)
        ? [{ label: 'License', url: '#license', key: 'license' }]
        : []),
    ];
  }, [registeredPlugins]);

  // OS detect for shortcuts (covers Mac + iOS/iPadOS desktop mode)
  const isMac = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent || '';
    return /Mac|iPhone|iPad|iPod/.test(ua);
  }, []);

  const shortcutLabel = isMac ? '⌘ K' : 'Ctrl K';

  // Hash-based routing with scoped section: #<page>/<section>
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onHashChange = () => applyHubRouteFromHash();
    window.addEventListener('hashchange', onHashChange);
    onHashChange();
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [applyHubRouteFromHash]);

  // Re-resolve content when a sibling pages bundle registers after first paint.
  useEffect(() => {
    applyHubRouteFromHash();
  }, [registeredPlugins, applyHubRouteFromHash]);

  // Resolve what to render (main content) and pass currentSection down
  const MainResolved = useMemo(() => {
    if (currentPage === 'dashboard' || currentPage === '') {
      return (props) => <HomeContent organization={organization} {...props} />;
    }
    if (currentPage === 'license') {
      const LicenseComponent = organization === 'wp-enhanced' ? WPEnhancedLicense : DiviEngineLicense;
      return (props) => <LicenseComponent {...props} />;
    }
    
    // Try registry first (runtime-registered plugins)
    const registryPage = registry.getPage(currentPage);
    if (registryPage) return registryPage;

    const pluginEntry = registry.getPlugin(currentPage);
    if (pluginEntry?.scriptUrl) {
      return (props) => (
        <PendingPluginPage slug={currentPage} label={pluginEntry.label} {...props} />
      );
    }
    
    // Fallback to bundled pages (legacy / single-plugin mode)
    const bundledPage = bundledPages[currentPage];
    if (bundledPage) return bundledPage;
    
    return (props) => <NotFound slug={currentPage} {...props} />;
  }, [currentPage, organization, registry, registeredPlugins]);

  const handleTopNavClick = useCallback((e, url) => {
    e.preventDefault();
    if (typeof window === 'undefined') return;

    const page = url.replace('#', '').split('/')[0];
    const hashRoute = resolveHubHashRoute(page);
    const newHash = `#${hashRoute}`;

    if (window.location.hash === newHash) {
      applyHubRouteFromHash();
      return;
    }

    window.location.hash = newHash;
  }, [applyHubRouteFromHash]);

  // Mobile sidebar content: nav links for use when hamburger is opened (lg and below).
  // Receives close() from StackedLayout so drawer closes when a link is clicked.
  const mobileSidebarContent = useCallback(
    (close) => (
      <nav className="flex flex-col gap-1 mt-5 px-2 py-4 overflow-y-auto" aria-label="Main navigation">
        <ul role="list" className="flex flex-col gap-1">
          {navItems.map(({ label, url, key }) => (
            <li key={key}>
              <a
                href={url}
                onClick={(e) => {
                  handleTopNavClick(e, url);
                  close();
                }}
                className={`block rounded-lg px-3 py-2.5 text-base font-medium ${
                  currentPage === key
                    ? 'bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white'
                    : 'text-neutral-700 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800'
                }`}
                aria-current={currentPage === key ? 'page' : undefined}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    ),
    [navItems, currentPage, handleTopNavClick]
  );

  // Global hotkeys: ⌘K (mac), Ctrl+/ primary (win/linux), plus fallbacks
  useEffect(() => {
    function isTypingInEditable(el) {
      if (!el) return false;
      const tag = (el.tagName || '').toLowerCase();
      return (
        tag === 'input' ||
        tag === 'textarea' ||
        el.isContentEditable ||
        el.closest?.('[contenteditable=""],[contenteditable="true"],[role="textbox"]')
      );
    }

    function onKeyDown(e) {
      const k = (e.key || '').toLowerCase();
      const target = e.target;

      // don't trigger while user is typing
      if (isTypingInEditable(target)) return;

      // mac: ⌘K
      if (isMac && e.metaKey && !e.shiftKey && !e.altKey && k === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }

      // win/linux primary: Ctrl+/
      if (!isMac && e.ctrlKey && !e.shiftKey && !e.altKey && k === '/') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }

      // optional fallbacks (some browsers allow these)
      if (!isMac && e.ctrlKey && !e.altKey && k === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (!isMac && e.ctrlKey && e.shiftKey && !e.altKey && k === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }

      // optional: lone "/" to open search
      if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && k === '/') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
    }

    // capture=true for earlier handling (Chrome still reserves Ctrl+K)
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [isMac]);

  return (
    <>
      <StackedLayout
        sidebar={mobileSidebarContent}
        navbar={
          <Navbar>
            <NavbarSection className="max-lg:hidden">
              {navItems.map(({ label, url, key }) => (
                <NavbarItem
                  key={key}
                  href={url}
                  onClick={(e) => handleTopNavClick(e, url)}
                  current={currentPage === key}
                >
                  {label}
                </NavbarItem>
              ))}
            </NavbarSection>
            <div className="flex-1" />
            <NavbarSection>
              <NavbarItem
                className="flex items-center mr-2 text-xs text-neutral-500 border border-neutral-200 rounded px-1.5 py-1 sm:py-0.5 ml-1 bg-neutral-50 dark:bg-neutral-900 dark:border-neutral-700 dark:text-neutral-300 cursor-pointer min-w-0"
                onClick={() => setSearchOpen(true)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSearchOpen(true);
                }}
                aria-label="Open search"
              >
                <Search className="size-4 sm:mr-1 shrink-0 text-neutral-500 dark:text-neutral-300" />
                <span className="hidden sm:inline">{shortcutLabel}</span>
              </NavbarItem>
              <NavbarItem className="flex items-center">
                <DarkModeToggle />
              </NavbarItem>
            </NavbarSection>
          </Navbar>
        }
      >
        <div className="content flex flex-1 min-w-0 lg:flex-row flex-col bg-white dark:bg-neutral-900 min-h-0 h-full overflow-x-hidden">
          <div className="p-4 sm:p-5 lg:p-6 flex-1 flex flex-col min-h-0 min-w-0 h-full border-l border-neutral-200 dark:border-neutral-700 overflow-x-hidden">
            <ErrorBoundary>
              {/* Pass currentSection to the page */}
              <MainResolved currentSection={currentSection} />
            </ErrorBoundary>
          </div>
        </div>
        {children}
      </StackedLayout>
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

export default SettingsApp;

/** -------- Mount -------- */
let root = null;

function mountSettingsApp() {
  try {
    // Initialize the window API for plugin registration
    initializeWindowAPI();
    
    const targets = ['divi-engine-settings', 'wp-enhanced-settings'];
    let target = null;
    
    for (const id of targets) {
      const el = document.getElementById(id);
      if (el && el.dataset.reactMounted !== '1') {
        target = el;
        break;
      }
    }
    
    if (!target) return;

    root = createRoot(target);
    root.render(<SettingsApp />);
    target.dataset.reactMounted = '1';
  } catch (err) {
    console.error('[DESettingsFramework] Mount failed:', err);
    if (typeof window !== 'undefined') window.__DE_LAST_ERROR__ = String(err?.stack || err);
  }
}

if (typeof window !== 'undefined') {
  if (window.__DIVI_ENGINE_SETTINGS_APP_MOUNTED !== true) {
    window.__DIVI_ENGINE_SETTINGS_APP_MOUNTED = true;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountSettingsApp, { once: true });
    } else {
      mountSettingsApp();
    }
  }
}
