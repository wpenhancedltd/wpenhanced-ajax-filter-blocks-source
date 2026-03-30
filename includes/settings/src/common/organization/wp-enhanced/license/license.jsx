import React, { useState, useEffect } from 'react'
import { LicenseFieldset } from '@/common/fieldsets/license-fieldset'

const REST_BASE =
  (typeof window !== 'undefined' && window.diviEngineApiSettings?.restUrl)
    ? window.diviEngineApiSettings.restUrl.replace(/\/?$/, '/')
    : '/wp-json/'
const REST_NONCE =
  (typeof window !== 'undefined' && window.diviEngineApiSettings?.nonce) || ''

function SkeletonLicenseCard() {
  return (
    <div
      className="bg-white dark:bg-neutral-800 shadow rounded-lg p-6 mb-4 animate-pulse"
      aria-hidden="true"
    >
      <div className="h-5 w-40 rounded bg-gray-200 dark:bg-neutral-700 max-w-lg" />

      <div className="mt-3 space-y-2">
        <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-neutral-700 max-w-lg" />
        <div className="h-4 w-2/3 rounded bg-gray-200 dark:bg-neutral-700 max-w-lg" />
      </div>

      <div className="mt-5 flex gap-3 max-w-lg">
        <div className="h-10 flex-1 rounded bg-gray-200 dark:bg-neutral-700" />
        <div className="h-10 w-28 rounded bg-gray-300 dark:bg-neutral-600" />
      </div>
    </div>
  )
}

export default function License() {
  const [plugins, setPlugins] = useState([])
  const [addonLicenses, setAddonLicenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let alive = true
    async function fetchAll() {
      try {
        setLoading(true)
        setError(null)
        const licRes = await fetch(`${REST_BASE}wpe/v1/get-licenses`, {
          method: 'GET',
          headers: { 'X-WP-Nonce': REST_NONCE },
          credentials: 'same-origin',
        })
        let addonRes = null
        try {
          addonRes = await fetch(`${REST_BASE}wpe/v1/get-addon-licenses`, {
            method: 'GET',
            headers: { 'X-WP-Nonce': REST_NONCE },
            credentials: 'same-origin',
          })
        } catch (addonErr) {
          // Addon endpoint may not be registered (e.g. Pro not active)
        }
        if (!licRes.ok) throw new Error(`HTTP ${licRes.status}`)
        const data = await licRes.json()
        const withStatus = (data || []).map((p) => ({
          ...p,
          status: p.licenseKey ? 'Active' : 'Inactive',
        }))
        if (alive) setPlugins(withStatus)
        if (alive && addonRes) {
          let addonData = null
          try {
            addonData = await addonRes.json()
          } catch (_) {
            addonData = null
          }
          if (addonRes.ok && Array.isArray(addonData)) {
            setAddonLicenses(addonData)
          }
        }
      } catch (e) {
        if (alive) setError(e.message || 'Failed to load licenses')
      } finally {
        if (alive) setLoading(false)
      }
    }
    fetchAll()
    return () => { alive = false }
  }, [])

  const handleLicenseUpdate = (index, newKey) => {
    setPlugins((prev) => {
      const copy = [...prev]
      copy[index] = {
        ...copy[index],
        licenseKey: newKey,
        status: newKey ? 'Active' : 'Inactive',
      }
      return copy
    })
  }

  const handleAddonLicenseUpdate = (index, newKey) => {
    setAddonLicenses((prev) => {
      const copy = [...prev]
      copy[index] = {
        ...copy[index],
        licenseKey: newKey,
        status: newKey ? 'Active' : 'Inactive',
      }
      return copy
    })
  }

  return (
    <div className="p-4" aria-busy={loading}>
      <h1 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">License Management</h1>
      <p className="mb-4 text-gray-700 dark:text-gray-300">
        Manage your licenses for WP Enhanced plugins here. Ensure your licenses are up-to-date to access all features and updates.
      </p>

      {loading && (
        <>
          <SkeletonLicenseCard />
          <SkeletonLicenseCard />
        </>
      )}

      {!loading && error && (
        <div className="bg-white dark:bg-neutral-800 shadow rounded-lg p-6 mb-4 text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {!loading && !error && plugins.length > 0 && plugins.map((plugin, index) => (
        <div key={plugin.plugin || index} className="bg-white dark:bg-neutral-800 shadow rounded-lg p-6 mb-4">
          <LicenseFieldset
            id={`license-${plugin.plugin}`}
            label={plugin.name}
            description={plugin.description}
            value={plugin.licenseKey || ''}
            action={plugin.action}
            status={plugin.status}
            onChange={(newKey) => handleLicenseUpdate(index, newKey)}
            plugin={plugin.plugin}
            plugin_id={plugin.plugin_id}
            restNamespace="wpe/v1"
          />
        </div>
      ))}

      {!loading && !error && addonLicenses.length > 0 && (
        <>
          <h2 className="text-xl font-semibold mt-6 mb-2 text-gray-900 dark:text-white">Addon licenses</h2>
          <p className="mb-4 text-gray-700 dark:text-gray-300">
            Licenses for add-ons (e.g. CRM / Email) that extend Free Downloads WooCommerce Pro.
          </p>
          {addonLicenses.map((addon, index) => (
            <div key={addon.plugin || index} className="bg-white dark:bg-neutral-800 shadow rounded-lg p-6 mb-4">
              <LicenseFieldset
                id={`license-addon-${addon.plugin}`}
                label={addon.name}
                description={addon.description}
                value={addon.licenseKey || ''}
                action={addon.action}
                status={addon.status}
                onChange={(newKey) => handleAddonLicenseUpdate(index, newKey)}
                addonSlug={addon.plugin}
                restNamespace="wpe/v1"
              />
            </div>
          ))}
        </>
      )}

      {!loading && !error && plugins.length === 0 && addonLicenses.length === 0 && (
        <div className="bg-white dark:bg-neutral-800 shadow rounded-lg p-6 mb-4 text-gray-600 dark:text-neutral-300">
          No plugins found.
        </div>
      )}
    </div>
  )
}
