// specific/pages/divi-ajax-filter.jsx
import React, { useEffect, useState, useMemo } from 'react'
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

const REST_BASE =
  (typeof window !== 'undefined' && window.diviEngineApiSettings?.restUrl)
    ? window.diviEngineApiSettings.restUrl.replace(/\/?$/, '/')
    : '/wp-json/';
const REST_NONCE =
  (typeof window !== 'undefined' && window.diviEngineApiSettings?.nonce) || ''


// Status hooks for button feedbackUse merged loadmore code
function useButtonStatus() {
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [message, setMessage] = useState('');
  const setLoading = () => { setStatus('loading'); setMessage(''); };
  const setSuccess = (msg) => { setStatus('success'); setMessage(msg); setTimeout(() => setStatus('idle'), 2000); };
  const setError = (msg) => { setStatus('error'); setMessage(msg); setTimeout(() => setStatus('idle'), 3000); };
  return { status, message, setLoading, setSuccess, setError };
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
    daf_cache: false,
    daf_cache_type: 'none',
    daf_cache_ip: '',
    daf_cache_port: 0,
    daf_cache_expiry: 3600,
    price_filter_setting: true,
    daf_loadmore_use_merged_code: true,
  }

  // 👇 replaces all the inline load/save logic
  const resource = useSettingsResource({ slug: PLUGIN_SLUG, defaults })

  const allowedSections = useMemo(
    () => ['transient-caching', ...(hasWoo ? ['woocommerce'] : [])],
    [hasWoo]
  )

  const section = allowedSections.includes(currentSection || 'transient-caching')
    ? (currentSection || 'transient-caching')
    : 'transient-caching'

  const navigation = useMemo(
    () => [
      { name: 'Transient Caching', key: 'transient-caching' },
      ...(hasWoo ? [{ name: 'WooCommerce', key: 'woocommerce' }] : []),
    ],
    [hasWoo]
  )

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
        {/* LEFT: internal menu */}
        <aside className="w-72 shrink-0 border-r border-neutral-200 dark:border-neutral-700 pr-4">
          <nav className="relative flex flex-col">
          <ul role="list" className="flex flex-col gap-y-2">
            {navigation.map((item) => {
              const href = `#${PAGE_KEY}/${item.key}`;
              const active = section === item.key;
              return (
                <li key={item.key}>
                  <a
                    href={href}
                    className={classNames(
                      active ? 'bg-neutral-50 dark:bg-white/5' : 'hover:bg-neutral-50 dark:hover:bg-white/5',
                      'block rounded-md py-2 pl-3 pr-2 text-sm font-medium text-neutral-800 dark:text-neutral-300'
                    )}
                    aria-current={active ? 'page' : undefined}
                  >
                    {item.name}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
      <main className="flex-1">
          {section === 'transient-caching' && <TransientCaching />}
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
  }
]
