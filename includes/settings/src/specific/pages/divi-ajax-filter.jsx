// specific/pages/divi-ajax-filter.jsx
import React, { useEffect, useState, useMemo, useCallback } from 'react'
import { Database, ShoppingCart, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { CheckboxFieldset } from '@/common/fieldsets/checkbox-fieldset'
import { ToggleFieldset } from '@/common/fieldsets/toggle-fieldset'
import { SelectFieldset } from '@/common/fieldsets/select-fieldset'
import { InputFieldset } from '@/common/fieldsets/input-fieldset'
import { ButtonFieldset } from '@/common/fieldsets/button-fieldset'
import { SliderFieldset } from '@/common/fieldsets/slider-fieldset'
import { SaveSettingsFieldset } from '@/common/fieldsets/save-settings-fieldset'
import { SettingsFormProvider } from '@/common/helpers/settings-form-context'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useSettingsResource } from '@/common/helpers/use-settings-resource'
import { pluginConfig } from '../nav-items'
import { TypesenseSettingsPanel } from '../typesense/typesense-settings-panel'
import { CloudIndexSettingsPanel } from '../cloud-index/cloud-index-settings-panel'
import { ElasticsearchSettingsPanel } from '../elasticsearch/elasticsearch-settings-panel'
import { InternalIndexSetupPanel } from '../internal/internal-index-panel'
import { AutosuggestSettings } from './sections/autosuggest-settings'
import { Tabs } from '@/common/components/tabs'
import { CatalogIndexMaintenance } from '../catalog/catalog-index-maintenance'
import { getExternalEngineConnectionHint } from '../catalog/catalog-connection-utils'
import { ProFeatureBadge } from '@/common/components/pro-feature-badge'

const REST_BASE =
  (typeof window !== 'undefined' && window.diviEngineApiSettings?.restUrl)
    ? window.diviEngineApiSettings.restUrl.replace(/\/?$/, '/')
    : '/wp-json/'
const REST_NONCE =
  (typeof window !== 'undefined' && window.diviEngineApiSettings?.nonce) || ''
const IS_PRO = !!(typeof window !== 'undefined' && window.diviEngineApiSettings?.isPro)
const PRO_UPGRADE_URL =
  (typeof window !== 'undefined' && window.diviEngineApiSettings?.proUpgradeUrl) ||
  'https://wpenhanced.com/'

function ProFeatureNotice({ title, description }) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold dark:text-white">{title}</h2>
        <ProFeatureBadge
          title={title}
          description={description}
          upgradeUrl={PRO_UPGRADE_URL}
        />
      </div>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        {description}{' '}
        <a
          href={PRO_UPGRADE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
        >
          Learn more about the Pro add-on
        </a>
        .
      </p>
    </section>
  )
}

// Status hooks for button feedback
function useButtonStatus() {
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [message, setMessage] = useState('');
  const setLoading = (msg = '') => { setStatus('loading'); setMessage(msg || ''); };
  const setProgress = (msg) => { setStatus('loading'); setMessage(msg || ''); };
  const setSuccess = (msg) => { setStatus('success'); setMessage(msg); setTimeout(() => setStatus('idle'), 4000); };
  const setError = (msg) => { setStatus('error'); setMessage(msg); setTimeout(() => setStatus('idle'), 3000); };
  return { status, message, setLoading, setProgress, setSuccess, setError };
}

// Clear cache with button feedback
function useClearCacheButton() {
  const { status, message, setLoading, setSuccess, setError } = useButtonStatus();
  const clearCache = async () => {
    setLoading();
    try {
      const res = await fetch(`${REST_BASE}de/v1/clear-cache`, {
        method: 'POST',
        headers: {
          'X-WP-Nonce': REST_NONCE
        }
      });
      if (!res.ok) {
        throw new Error(`Error clearing cache: ${res.statusText}`);
      }
      setSuccess('Cache cleared!');
    } catch (error) {
      console.error('Error clearing cache:', error);
      setError('Failed to clear cache.');
    }
  };
  return { clearCache, status, message };
}

// Check connection with button feedback
function useCheckConnectionButton() {
  const { status, message, setLoading, setSuccess, setError } = useButtonStatus();
  const checkConnection = async ({ daf_cache_type, daf_cache_ip, daf_cache_port }) => {
    setLoading();
    try {
      const res = await fetch(`${REST_BASE}de/v1/check-cache-connection`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': REST_NONCE
        },
        body: JSON.stringify({ daf_cache_type, daf_cache_ip, daf_cache_port })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unknown error');
      }
      setSuccess(data.message || 'Connection successful!');
    } catch (error) {
      console.error('Connection error:', error);
      setError(error.message || 'Connection failed.');
    }
  };
  return { checkConnection, status, message };
}

function useCatalogStatus() {
  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${REST_BASE}de/v1/catalog/status`, {
        headers: { 'X-WP-Nonce': REST_NONCE },
      });
      const data = await res.json();
      if (res.ok) {
        setStatusData(data);
      }
    } catch (e) {
      console.error('Catalog status error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  return { statusData, loading, refresh };
}

function useCatalogRebuildButton() {
  const { status, message, setLoading, setProgress, setSuccess, setError } = useButtonStatus();
  const rebuild = async (options = {}) => {
    setLoading('Rebuilding…');
    try {
      const postType =
        options?.post_type && String(options.post_type).trim()
          ? String(options.post_type).trim()
          : '';

      let offset = 0;
      let total = 0;
      let lastData = null;

      for (let i = 0; i < 10000; i++) {
        const body = {
          offset,
          limit: 500,
        };
        if (postType) {
          body.post_type = postType;
        }
        const res = await fetch(`${REST_BASE}de/v1/catalog/rebuild`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-WP-Nonce': REST_NONCE,
          },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Rebuild failed');
        }
        lastData = data;
        const chunkTotal = Number(data.total_posts) || 0;
        if (chunkTotal > 0) {
          total = chunkTotal;
        }
        const done = Number(data.next_offset) || offset;
        const progressMsg =
          total > 0 ? `Rebuilding ${Math.min(done, total)}/${total}…` : `Rebuilding ${done}…`;
        setProgress(progressMsg);

        if (!data.has_more) {
          break;
        }
        const next = Number(data.next_offset);
        if (!Number.isFinite(next) || next <= offset) {
          break;
        }
        offset = next;
      }

      const rowCount = Number(lastData?.index_row_count) || 0;
      const msg =
        lastData?.message ||
        (rowCount > 0
          ? `Rebuild finished — ${rowCount.toLocaleString()} items indexed.`
          : 'Rebuild finished.');
      setSuccess(msg);
      return lastData;
    } catch (error) {
      console.error('Catalog rebuild error:', error);
      setError(error.message || 'Rebuild failed.');
      return null;
    }
  };
  return { rebuild, status, message, loading: status === 'loading' };
}

const CATALOG_ENGINE_OPTIONS = [
  { label: 'WordPress (legacy WP_Query)', value: 'wordpress' },
  { label: 'Internal SQL index', value: 'internal' },
  { label: 'Typesense', value: 'typesense' },
  { label: 'Cloud index', value: 'cloud' },
  { label: 'Elasticsearch', value: 'elasticsearch' },
];

function classNames(...classes) {
  return classes.filter(Boolean).join(' ')
}

const PLUGIN_SLUG = pluginConfig.slug || 'divi-ajax-filter'
const PAGE_KEY = PLUGIN_SLUG

function useSetMany() {
  const { setValue } = useSettingsForm()
  return (record = {}) => {
    Object.entries(record).forEach(([k, v]) => setValue(k, v))
  }
}

// Save/reset footer that reads from the shared form state
function SaveFooter({ resource }) {
  const { values } = useSettingsForm()
  const setMany = useSetMany()
  return (
    <SaveSettingsFieldset
      onSave={() => resource.saveWithState(values)}
      onReset={() => setMany(resource.defaults)}
      saveState={resource.saveState}
    />
  )
}

export default function DiviAjaxFilter({ currentSection }) {
  const hasWoo = !!(typeof window !== 'undefined' && window.diviEngineApiSettings?.hasWoo)

  const defaults = {
    daf_cache: true,
    daf_cache_type: 'none',
    daf_cache_ip: '',
    daf_cache_port: 0,
    daf_cache_expiry: 3600,
    price_filter_setting: true,
    daf_loadmore_use_merged_code: true,
    daf_layout_rendering_mode: 'standard',
    daf_catalog_engine: 'wordpress',
    daf_catalog_internal_post_types: ['product', 'post'],
    daf_catalog_internal_taxonomies: ['product_cat', 'product_tag'],
    daf_catalog_internal_meta_keys: '',
    daf_internal_index_profiles: [],
    daf_internal_index_profiles_configured: false,
    daf_catalog_internal_rebuild_schedule: 'manual',
    daf_catalog_incremental_on_save: false,
    daf_catalog_cron_sync_external: false,
    daf_catalog_rate_limit_enabled: true,
    daf_catalog_rate_limit_per_minute: 120,
    daf_typesense_host: '',
    daf_typesense_port: 443,
    daf_typesense_protocol: 'https',
    daf_typesense_api_key: '',
    daf_typesense_search_only_key: '',
    daf_typesense_profiles: [],
    daf_typesense_profiles_configured: false,
    daf_cloud_index_api_key: '',
    daf_cloud_index_subscription_status: 'none',
    daf_cloud_index_tier: 'starter',
    daf_cloud_index_document_limit: 0,
    daf_cloud_index_document_count: 0,
    daf_cloud_index_trial_ends_at: '',
    daf_cloud_index_trial_used: false,
    daf_cloud_index_profiles: [],
    daf_cloud_index_profiles_configured: false,
    daf_elasticsearch_host: '127.0.0.1',
    daf_elasticsearch_port: 9200,
    daf_elasticsearch_protocol: 'http',
    daf_elasticsearch_username: '',
    daf_elasticsearch_password: '',
    daf_elasticsearch_index_prefix: 'daf_',
    daf_elasticsearch_enabled: true,
    daf_elasticsearch_fallback_wp: true,
    daf_elasticsearch_profiles: [],
    daf_elasticsearch_profiles_configured: false,
    daf_elasticpress_enabled: true,
    daf_elasticpress_fallback_wp: true,
    daf_catalog_hybrid_fallback: true,
    daf_catalog_max_ids: 5000,
    daf_catalog_flush_cache_on_rebuild: true,
    autosuggest_index_enabled: false,
    autosuggest_index_product_categories: true,
    autosuggest_index_product_tags: false,
    autosuggest_index_post_categories: false,
    autosuggest_curated_phrases: '',
    autosuggest_post_types: { post: true, product: false },
    autosuggest_include_product_sku: false,
  }

  // 👇 replaces all the inline load/save logic
  const resource = useSettingsResource({ slug: PLUGIN_SLUG, defaults })

  const navigation = useMemo(
    () => [
      { name: 'Transient Caching', key: 'transient-caching', icon: Database },
      { name: 'Catalog index', key: 'catalog-index', icon: Search },
      { name: 'Auto suggest', key: 'auto-suggest', icon: Search },
      ...(hasWoo ? [{ name: 'WooCommerce', key: 'woocommerce', icon: ShoppingCart }] : []),
    ],
    [hasWoo]
  )

  const allowedSections = useMemo(
    () => navigation.map((item) => item.key),
    [navigation]
  )

  const section = allowedSections.includes(currentSection || 'transient-caching')
    ? (currentSection || 'transient-caching')
    : 'transient-caching'

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('daf-settings-sidebar-collapsed')
      return saved ? JSON.parse(saved) : false
    }
    return false
  })

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev
      if (typeof window !== 'undefined') {
        localStorage.setItem('daf-settings-sidebar-collapsed', JSON.stringify(next))
        document.body.setAttribute('data-daf-settings-sidebar-collapsed', String(next))
      }
      return next
    })
  }, [])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.body.setAttribute('data-daf-settings-sidebar-collapsed', String(sidebarCollapsed))
    }
  }, [sidebarCollapsed])

  const Skeleton = ({ className = '' }) => (
    <div className={`animate-pulse rounded-md bg-gray-200/70 dark:bg-neutral-800/70 ${className}`} />
  );

  // Full-page skeleton that mirrors your layout
  function SettingsSkeleton() {
    return (
      <div className="flex gap-6">
        {/* LEFT: sidebar skeleton */}
        <aside className="w-72 shrink-0 border-r border-neutral-200 dark:border-neutral-700 pr-4">
          <nav className="py-2">
            <Skeleton className="h-8 mb-2" />
            <Skeleton className="h-8 mb-2" />
            <Skeleton className="h-8 w-2/3" />
          </nav>
        </aside>

        {/* RIGHT: content skeleton */}
        <main className="flex-1 py-6">
          {/* Title + intro text */}
          <Skeleton className="h-7 w-72 mb-3" />
          <div className="space-y-3 mb-8">
            <Skeleton className="h-3 w-5/6" />
            <Skeleton className="h-3 w-4/6" />
            <Skeleton className="h-3 w-3/5" />
          </div>

          {/* Field blocks */}
          <div className="space-y-6 max-w-2xl">
            {/* Toggle */}
            <div>
              <Skeleton className="h-4 w-40 mb-2" />
              <Skeleton className="h-7 w-16 rounded-full" />
            </div>
          </div>

          {/* Footer buttons */}
          <div className="mt-10 pt-10 border-t border-neutral-200 dark:border-neutral-700">
            <div className="flex justify-end gap-3">
              <Skeleton className="h-9 w-24" />
              <Skeleton className="h-9 w-24" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (resource.loading) {
  return <SettingsSkeleton />;
}

  return (
    <SettingsFormProvider initialValues={resource.initialValues}>
      <div className="flex gap-6">
        {/* LEFT: internal menu (icons + collapsible, same pattern as Free Downloads settings) */}
        <aside
          className={classNames(
            sidebarCollapsed ? 'w-16' : 'w-72',
            'shrink-0 border-r border-neutral-200 dark:border-neutral-700 transition-all duration-200',
            sidebarCollapsed ? 'px-0 -ml-4 sm:-ml-5 lg:-ml-6' : 'pr-4'
          )}
        >
          <nav className="relative flex flex-col">
            <div
              className={classNames(
                'mb-4 flex',
                sidebarCollapsed ? 'justify-center' : 'justify-end'
              )}
            >
              <button
                type="button"
                onClick={toggleSidebar}
                className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-neutral-200 transition-colors"
                aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {sidebarCollapsed ? (
                  <ChevronRight className="size-4" />
                ) : (
                  <ChevronLeft className="size-4" />
                )}
              </button>
            </div>
            <ul role="list" className="flex flex-col gap-y-1">
              {navigation.map((item) => {
                const href = `#${PAGE_KEY}/${item.key}`
                const active = section === item.key
                const Icon = item.icon
                return (
                  <li
                    key={item.key}
                    className={classNames(sidebarCollapsed && 'relative group')}
                  >
                    <a
                      href={href}
                      className={classNames(
                        active ? 'bg-neutral-50 dark:bg-white/5' : 'hover:bg-neutral-50 dark:hover:bg-white/5',
                        'block rounded-md py-2 text-sm font-medium text-neutral-800 dark:text-neutral-300 inline-flex items-center gap-2 transition-colors',
                        sidebarCollapsed ? 'justify-center px-0 w-full' : 'pl-3 pr-2'
                      )}
                      aria-current={active ? 'page' : undefined}
                    >
                      {Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />}
                      {!sidebarCollapsed && <span>{item.name}</span>}
                    </a>
                    {sidebarCollapsed && (
                      <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-2 py-1.5 bg-neutral-900 dark:bg-neutral-800 text-white text-xs font-medium rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-lg">
                        {item.name}
                        <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-neutral-900 dark:border-r-neutral-800" />
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </nav>
        </aside>
      <main className="flex-1">
          {section === 'transient-caching' && <TransientCaching />}
          {section === 'catalog-index' && (
            IS_PRO ? (
              <CatalogIndex resource={resource} />
            ) : (
              <ProFeatureNotice
                title="Catalog index"
                description="Advanced catalog indexing (built-in index, Typesense, Cloud Index, and Elasticsearch) is provided by the separate Pro add-on. It is not included in this free plugin. Filtering here uses the standard WordPress query path."
              />
            )
          )}
          {section === 'auto-suggest' && (
            IS_PRO ? (
              <AutosuggestSettings />
            ) : (
              <ProFeatureNotice
                title="Auto suggest"
                description="Search phrase indexing and Auto suggest are provided by the separate Pro add-on. They are not included in this free plugin."
              />
            )
          )}
          {hasWoo && section === 'woocommerce' && <WooCommerce />}
          {!allowedSections.includes(section) && <UnknownSection section={section} />}

          <SaveFooter resource={resource} />
        </main>
      </div>
    </SettingsFormProvider>
  )
}

/** ---- Section components ---- */

function TransientCaching() {
  const { values } = useSettingsForm();
  const clearCacheBtn = useClearCacheButton();
  const checkConnBtn = useCheckConnectionButton();

  return (
    <section className="space-y-6" id="transient-caching">
      <h2 className="text-lg font-semibold dark:text-white">
        What is Transient Caching?
      </h2>

      <p className="pb-2 text-base/6 text-neutral-500 data-disabled:opacity-50 sm:text-sm/6 dark:text-neutral-400">
        Transient caching makes your website faster by temporarily saving filtered results, so the database does not have to do the same work over and over. When someone uses filters on your site, the plugin stores the results for a short time. If someone else uses the same filters, the cached results load instantly, which means less work for your server and a better experience for your visitors. The cache updates automatically, but you can also clear it anytime in the plugin settings.
      </p>

      <ToggleFieldset
        id="daf_cache"
        label="Enable caching"
        defaultChecked
      />

      <SelectFieldset
        id="daf_cache_type"
        label="Cache Type"
        help="Select the type of cache system you want to connect to."
        options={[
          { label: '-- Select --', value: 'none' },
          { label: 'Redis', value: 'redis' },
          { label: 'Memcached', value: 'memcached' },
          { label: 'WordPress DB Cache', value: 'wordpress-db' }
        ]}
        showIf={{ daf_cache: true }}
      />

      <InputFieldset
        id="daf_cache_ip"
        label="Cache Server IP"
        help="Enter the IP address of the cache server. This is the network address used to locate your cache instance (e.g., 192.168.1.100 or a domain like cache.example.com). If connecting via a Unix socket, enter the full file path (e.g., /var/run/redis/redis.sock)."
        placeholder="e.g., 192.168.1.100"
        showIf={{ daf_cache: true, daf_cache_type: ['redis', 'memcached'] }}
      />

      <InputFieldset
        id="daf_cache_port"
        label="Cache Server Port"
        help="Specify the port number used to connect to the cache service. Common ports include 6379 for Redis or 11211 for Memcached. If you're connecting via a Unix socket, set this to 0."
        placeholder="0"
        type="number"
        min={0}
        showIf={{ daf_cache: true, daf_cache_type: ['redis', 'memcached'] }}
      />

      <ButtonFieldset
        id="daf_connection_status"
        action={() => checkConnBtn.checkConnection({
          daf_cache_type: values.daf_cache_type,
          daf_cache_ip: values.daf_cache_ip || '',
          daf_cache_port: Number(values.daf_cache_port || 0),
        })}
        showIf={{ daf_cache: true, daf_cache_type: ['redis', 'memcached'] }}
        disabled={checkConnBtn.status === 'loading'}
      >
        {checkConnBtn.status === 'loading'
          ? 'Checking...'
          : checkConnBtn.status === 'success'
          ? `Success! ${checkConnBtn.message}`
          : checkConnBtn.status === 'error'
          ? `Failed! ${checkConnBtn.message}`
          : 'Check Connection'}
      </ButtonFieldset>

      <SliderFieldset
        id="daf_cache_expiry"
        label="Transient Expiry (seconds)"
        description="Set the duration (in seconds) for which transient cache data is stored before it expires and refreshes."
        min={0}
        max={50000}
        step={1}
        unit="seconds"
        showIf={{ daf_cache: true }}
      />

      <ButtonFieldset
        id="daf_cache_clear"
        action={clearCacheBtn.clearCache}
        showIf={{ daf_cache: true }}
        disabled={clearCacheBtn.status === 'loading'}
      >
        {clearCacheBtn.status === 'loading'
          ? 'Clearing...'
          : clearCacheBtn.status === 'success'
          ? 'Cache Cleared!'
          : clearCacheBtn.status === 'error'
          ? 'Failed!'
          : 'Clear Cache'}
      </ButtonFieldset>

      <div className="pt-8 mt-8 border-t border-neutral-200 dark:border-neutral-700">
        <h3 className="text-base font-semibold dark:text-white mb-4">
          Load More Settings
        </h3>
        
        <ToggleFieldset
          id="daf_loadmore_use_merged_code"
          label="Enhanced Load More"
          help="Use the improved Load More system with better compatibility and ACF support. Disable only if you experience issues with loading posts."
        />
      </div>

      <div className="pt-8 mt-8 border-t border-neutral-200 dark:border-neutral-700">
        <h3 className="text-base font-semibold dark:text-white mb-4">
          Layout rendering
        </h3>

        <SelectFieldset
          id="daf_layout_rendering_mode"
          label="Layout Rendering Mode"
          help="Standard mode is fastest and recommended for most sites. If you have rendering issues, switch to Compatibility mode for stricter output handling (slower, but more tolerant)."
          options={[
            { label: 'Standard (fastest, recommended)', value: 'standard' },
            { label: 'Compatibility (use if you have rendering issues)', value: 'compatibility' },
          ]}
        />
      </div>
    </section>
  );
}

function CatalogIndex({ resource }) {
  const { values } = useSettingsForm();
  const setMany = useSetMany();
  const catalogStatus = useCatalogStatus();
  const rebuildBtn = useCatalogRebuildButton();
  const [catalogSubTab, setCatalogSubTab] = useState('setup');
  useEffect(() => {
    catalogStatus.refresh();
  }, [catalogStatus.refresh]);

  const saveCatalogSettings = useCallback(
    async (nextValues) => {
      setMany({
        daf_catalog_internal_post_types: nextValues.daf_catalog_internal_post_types,
        daf_catalog_internal_taxonomies: nextValues.daf_catalog_internal_taxonomies,
        daf_catalog_internal_meta_keys: nextValues.daf_catalog_internal_meta_keys,
        daf_internal_index_profiles: nextValues.daf_internal_index_profiles,
        daf_internal_index_profiles_configured:
          nextValues.daf_internal_index_profiles_configured,
      });
      return resource.saveWithState(nextValues);
    },
    [resource, setMany]
  );

  const handleRebuildAfterSave = useCallback(async () => {
    const data = await rebuildBtn.rebuild();
    if (data) catalogStatus.refresh();
    return data;
  }, [rebuildBtn, catalogStatus]);

  const handleRebuildProfile = useCallback(
    async (profile) => {
      const postType = profile?.post_type || profile?.id;
      if (!postType) return null;
      const data = await rebuildBtn.rebuild({ post_type: postType });
      if (data) catalogStatus.refresh();
      return data;
    },
    [rebuildBtn, catalogStatus]
  );

  const engine = values.daf_catalog_engine || 'wordpress';
  const showInternal = engine === 'internal';
  const showTypesense = engine === 'typesense';
  const showCloud = engine === 'cloud';
  const showElasticsearch = engine === 'elasticsearch' || engine === 'elasticpress';
  const showEngineConfig = showInternal || showTypesense || showCloud || showElasticsearch;
  const showMaintenanceTab = engine !== 'wordpress';

  useEffect(() => {
    if (!showMaintenanceTab && catalogSubTab === 'maintenance') {
      setCatalogSubTab('setup');
    }
  }, [showMaintenanceTab, catalogSubTab]);

  const statusLine = catalogStatus.statusData
    ? `Resolved engine: ${catalogStatus.statusData.resolved_engine} · Index rows: ${catalogStatus.statusData.index_row_count} · Revision: ${catalogStatus.statusData.index_revision}`
    : '';

  const connectionHint = getExternalEngineConnectionHint(engine, values);

  const catalogSubTabs = [
    { name: 'Setup', value: 'setup', current: catalogSubTab === 'setup' },
    ...(showMaintenanceTab
      ? [{ name: 'Maintenance', value: 'maintenance', current: catalogSubTab === 'maintenance' }]
      : []),
  ];

  return (
    <section className="space-y-6" id="catalog-index">
      <h2 className="text-lg font-semibold dark:text-white">Catalog index</h2>
      <p className="pb-2 text-base/6 text-neutral-500 sm:text-sm/6 dark:text-neutral-400">
        Choose how filter and search requests resolve post IDs before the main query runs. Use Setup
        to pick an engine and connect it; use Maintenance for schedules, limits, and advanced
        options.
      </p>

      {statusLine && (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">{statusLine}</p>
      )}

      <Tabs tabs={catalogSubTabs} value={catalogSubTab} setValue={setCatalogSubTab} />

      {catalogSubTab === 'setup' && (
        <div className="space-y-6">
          <SelectFieldset
            id="daf_catalog_engine"
            label="Catalog engine"
            help="WordPress uses the existing query path. Built-in index resolves filters from the local table after you rebuild. Typesense and Elasticsearch fall back to WordPress until configured."
            options={CATALOG_ENGINE_OPTIONS}
          />

          {engine === 'auto' && (
            <p className="text-sm text-amber-800 dark:text-amber-200">
              Legacy Auto mode is no longer offered in settings. Choose WordPress, Internal SQL
              index, Typesense, or Elasticsearch above and save to replace it.
            </p>
          )}

          {engine === 'wordpress' && (
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              WordPress uses the standard query path. No catalog index setup or maintenance settings
              apply.
            </p>
          )}

          {connectionHint && (
            <p className="text-sm text-amber-800 dark:text-amber-200">{connectionHint}</p>
          )}

          {showEngineConfig && !connectionHint && (
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Configure the selected engine below.
            </p>
          )}

          {showInternal && (
            <div className="space-y-4 pt-4 border-t border-neutral-200 dark:border-neutral-700">
              <h3 className="text-base font-semibold dark:text-white">Internal SQL index</h3>
              <InternalIndexSetupPanel
                onSaveSettings={saveCatalogSettings}
                onRebuildAfterSave={handleRebuildAfterSave}
                onRebuildProfile={handleRebuildProfile}
                rebuildAllStatus={rebuildBtn.status}
                rebuildAllMessage={rebuildBtn.message}
                rebuildAllLoading={rebuildBtn.loading}
                indexedItemCount={
                  catalogStatus.statusData?.index_row_count != null
                    ? Number(catalogStatus.statusData.index_row_count)
                    : undefined
                }
              />
              <ButtonFieldset
                id="daf_catalog_rebuild"
                action={async () => {
                  const data = await rebuildBtn.rebuild();
                  if (data) catalogStatus.refresh();
                }}
                disabled={rebuildBtn.status === 'loading'}
              >
                {rebuildBtn.status === 'loading'
                  ? rebuildBtn.message || 'Rebuilding...'
                  : rebuildBtn.status === 'success'
                  ? rebuildBtn.message
                  : rebuildBtn.status === 'error'
                  ? rebuildBtn.message
                  : 'Rebuild internal index'}
              </ButtonFieldset>
            </div>
          )}

          {showTypesense && (
            <TypesenseSettingsPanel
              catalogEngineActive={engine === 'typesense'}
              onSyncComplete={catalogStatus.refresh}
              onSaveSettings={(nextValues) => resource.saveWithState(nextValues)}
            />
          )}

          {showCloud && (
            <CloudIndexSettingsPanel
              catalogEngineActive={engine === 'cloud'}
              onSyncComplete={catalogStatus.refresh}
              onSaveSettings={(nextValues) => resource.saveWithState(nextValues)}
            />
          )}

          {showElasticsearch && (
            <ElasticsearchSettingsPanel
              catalogEngineActive={engine === 'elasticsearch' || engine === 'elasticpress'}
              onSyncComplete={catalogStatus.refresh}
              onSaveSettings={(nextValues) => resource.saveWithState(nextValues)}
            />
          )}
        </div>
      )}

      {catalogSubTab === 'maintenance' && showMaintenanceTab && <CatalogIndexMaintenance />}
    </section>
  );
}

function WooCommerce() {
  return (
    <section className="space-y-4" id="woocommerce">
       <h2 className="text-lg font-semibold dark:text-white">
        WooCommerce
      </h2>

        <ToggleFieldset
            id="price_filter_setting"
            label="Filter individual variation prices for price range filter?"
            help="If this is enabled, it will show the product if ANY of the variations are within the price range filter. If you want it so that it only shows the product if ALL of the variations are in the specified price range, disable this."
            initialValue={true}
        />
        
    </section>
  );
}

export const settingsIndex = [
  {
    fieldId: 'daf_cache',
    label: 'Enable caching',
    help: 'Turn on transient caching of filtered results to reduce DB load.',
    sectionKey: 'transient-caching',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['cache', 'transient', 'performance']
  },
  {
    fieldId: 'daf_cache_type',
    label: 'Cache Type',
    help: 'Select the type of cache system you want to connect to.',
    sectionKey: 'transient-caching',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['cache', 'type', 'redis', 'memcached', 'wordpress']
  },
  {
    fieldId: 'daf_cache_ip',
    label: 'Cache Server IP',
    help: 'Enter the IP address of the cache server. This is the network address used to locate your cache instance (e.g., 127.0.0.1 for localhost).',
    sectionKey: 'transient-caching',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['cache', 'ip', 'address', 'redis', 'memcached', 'wordpress']
  },
  {
    fieldId: 'daf_cache_port',
    label: 'Cache Server Port',
    help: 'Specify the port number used to connect to the cache service. Common ports include 6379 for Redis or 11211 for Memcached. If you\'re connecting via a Unix socket, set this to 0.',
    sectionKey: 'transient-caching',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['cache', 'port', 'redis', 'memcached', 'wordpress']
  },
  {
    fieldId: 'daf_cache_expiry',
    label: 'Transient Expiry (seconds)',
    help: 'Set the duration (in seconds) for which transient cache data is stored before it expires and refreshes.',
    sectionKey: 'transient-caching',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['cache', 'expiry', 'duration', 'seconds', 'transient']
  },
  // clear cache
  {
    fieldId: 'daf_cache_clear',
    label: 'Clear Cache',
    help: 'Click to clear the cache for the current page.',
    sectionKey: 'transient-caching',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['cache', 'clear', 'transient']
  },
  {
    fieldId: 'price_filter_setting',
    label: 'Filter individual variation prices for price range filter?',
    help: 'If this is enabled, it will show the product if ANY of the variations are within the price range filter. If you want it so that it only shows the product if ALL of the variations are in the specified price range, disable this.',
    sectionKey: 'woocommerce',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['woocommerce', 'price', 'filter', 'variations']
  },
  {
    fieldId: 'daf_loadmore_use_merged_code',
    label: 'Use merged loadmore code',
    help: 'Enable the merged loadmore code that uses filter\'s robust implementation. This provides better ACF support and consistency. Disable to use legacy loadmore code if you encounter issues.',
    sectionKey: 'transient-caching',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['loadmore', 'merged', 'legacy', 'acf', 'compatibility']
  },
  {
    fieldId: 'daf_layout_rendering_mode',
    label: 'Layout Rendering Mode',
    help: 'Use Standard for best speed. If layouts render incorrectly, switch to Compatibility mode for stricter (slower) handling.',
    sectionKey: 'transient-caching',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['layout', 'rendering', 'mode', 'compatibility', 'performance', 'sanitization']
  },
  {
    fieldId: 'daf_catalog_engine',
    label: 'Catalog engine',
    help: 'Choose how filters resolve matching post IDs.',
    sectionKey: 'catalog-index',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['catalog', 'index', 'typesense', 'cloud', 'elasticpress', 'search']
  },
  {
    fieldId: 'daf_catalog_incremental_on_save',
    label: 'Update index when content is saved',
    help: 'Refresh the search index when posts or products are saved.',
    sectionKey: 'catalog-index',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['incremental', 'save', 'index', 'sync', 'catalog']
  },
  {
    fieldId: 'daf_catalog_internal_rebuild_schedule',
    label: 'Scheduled full rebuild',
    help: 'Run a full catalog rebuild manually or on a daily WordPress cron schedule.',
    sectionKey: 'catalog-index',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['rebuild', 'schedule', 'cron', 'daily', 'catalog']
  },
  {
    fieldId: 'daf_catalog_cron_sync_external',
    label: 'Sync external search on daily schedule',
    help: 'Batch-sync Typesense or Elasticsearch when the daily rebuild runs.',
    sectionKey: 'catalog-index',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['typesense', 'elasticsearch', 'cron', 'sync', 'daily']
  },
  {
    fieldId: 'daf_catalog_rate_limit_enabled',
    label: 'Enable rate limiting',
    help: 'Limit public filter requests per visitor.',
    sectionKey: 'catalog-index',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['rate limit', 'throttle', 'filter', 'requests']
  },
  {
    fieldId: 'daf_catalog_rate_limit_per_minute',
    label: 'Requests per minute',
    help: 'Maximum filter requests per IP per minute.',
    sectionKey: 'catalog-index',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['rate limit', 'requests', 'per minute', 'filter']
  },
  {
    fieldId: 'daf_cloud_index_subscription_status',
    label: 'Cloud index subscription',
    help: 'Hosted Cloud index subscription status and document usage.',
    sectionKey: 'catalog-index',
    pluginSlug: 'divi-ajax-filter',
    keywords: ['cloud', 'subscription', 'billing', 'trial'],
  },
  {
    fieldId: 'daf_cloud_index_api_key',
    label: 'Cloud index API key',
    help: 'API key for Divi Engine hosted Cloud index (usually provisioned automatically after subscribe).',
    sectionKey: 'catalog-index',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['cloud', 'index', 'typesense', 'catalog', 'api key']
  },
  {
    fieldId: 'daf_typesense_host',
    label: 'Typesense host',
    help: 'Hostname or IP for your Typesense server.',
    sectionKey: 'catalog-index',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['typesense', 'host', 'connection']
  },
  {
    fieldId: 'daf_typesense_setup',
    label: 'Setup Typesense collections',
    help: 'Create or update Typesense collection schema from indexed taxonomies.',
    sectionKey: 'catalog-index',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['typesense', 'collection', 'schema', 'setup']
  },
  {
    fieldId: 'daf_typesense_sync',
    label: 'Sync catalog to Typesense',
    help: 'Upsert published products and posts into Typesense collections.',
    sectionKey: 'catalog-index',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['typesense', 'sync', 'index', 'catalog']
  },
  {
    fieldId: 'daf_catalog_rebuild',
    label: 'Rebuild internal index',
    help: 'Rebuild the SQL catalog index table.',
    sectionKey: 'catalog-index',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['rebuild', 'index', 'internal']
  },
  {
    fieldId: 'daf_elasticsearch_host',
    label: 'Elasticsearch host',
    help: 'Hostname or IP for your Elasticsearch cluster.',
    sectionKey: 'catalog-index',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['elasticsearch', 'host', 'connection']
  },
  {
    fieldId: 'daf_elasticsearch_enabled',
    label: 'Elasticsearch catalog',
    help: 'Use Elasticsearch for catalog filter resolution via direct index search.',
    sectionKey: 'catalog-index',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['elasticsearch', 'search', 'catalog']
  },
  {
    fieldId: 'autosuggest_index_enabled',
    label: 'Enable search phrase indexing',
    help: 'Maintains a lightweight phrase index for Auto suggest on Text Search fields.',
    sectionKey: 'auto-suggest',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['autosuggest', 'search', 'index', 'suggestions']
  },
  {
    fieldId: 'autosuggest_curated_phrases',
    label: 'Popular search phrases',
    help: 'Optional phrases to include in the autosuggest index.',
    sectionKey: 'auto-suggest',
    pluginSlug: PLUGIN_SLUG,
    keywords: ['autosuggest', 'phrases', 'curated']
  },
]
