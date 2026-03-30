// specific/pages/license.jsx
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
      {/* Title */}
      <div className="h-5 w-40 rounded bg-gray-200 dark:bg-neutral-700 max-w-lg" />

      {/* Description lines */}
      <div className="mt-3 space-y-2">
        <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-neutral-700 max-w-lg" />
        <div className="h-4 w-2/3 rounded bg-gray-200 dark:bg-neutral-700 max-w-lg" />
      </div>

      {/* Input + button row */}
      <div className="mt-5 flex gap-3 max-w-lg">
        <div className="h-10 flex-1 rounded bg-gray-200 dark:bg-neutral-700" />
        <div className="h-10 w-28 rounded bg-gray-300 dark:bg-neutral-600" />
      </div>
    </div>
  )
}

export default function License() {
  const [plugins, setPlugins] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let alive = true
    async function fetchPlugins() {
      try {
        setLoading(true)
        setError(null)
        const res = await fetch(`${REST_BASE}de/v1/get-licenses`, {
          method: 'GET',
          headers: { 'X-WP-Nonce': REST_NONCE },
          credentials: 'same-origin',
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        const withStatus = (data || []).map((p) => ({
          ...p,
          status: p.licenseKey ? 'Active' : 'Inactive',
        }))
        if (alive) setPlugins(withStatus)
      } catch (e) {
        if (alive) setError(e.message || 'Failed to load licenses')
      } finally {
        if (alive) setLoading(false)
      }
    }
    fetchPlugins()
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

  return (
    <div className="p-4" aria-busy={loading}>
      <h1 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">License Management</h1>
      <p className="mb-4 text-gray-700 dark:text-gray-300">
        Manage your licenses for Divi Engine plugins here. Ensure your licenses are up-to-date to access all features and updates.
      </p>

      {/* Loading skeletons */}
      {loading && (
        <>
          <SkeletonLicenseCard />
          <SkeletonLicenseCard />
        </>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="bg-white dark:bg-neutral-800 shadow rounded-lg p-6 mb-4 text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Loaded content */}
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
            plugin_id={plugin.plugin_id}
            plugin={plugin.plugin}
            restNamespace="de/v1"
          />
        </div>
      ))}

      {/* Empty state */}
      {!loading && !error && plugins.length === 0 && (
        <div className="bg-white dark:bg-neutral-800 shadow rounded-lg p-6 mb-4 text-gray-600 dark:text-neutral-300">
          No License Keys Required.
        </div>
      )}
    </div>
  )
}
