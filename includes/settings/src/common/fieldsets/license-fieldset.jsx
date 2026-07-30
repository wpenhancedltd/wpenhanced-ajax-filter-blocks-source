import React, { useState } from 'react'
import { Field, Label, Description } from '@/common/components/fieldset'
import { KeyRound } from 'lucide-react'

const REST_BASE =
  (typeof window !== 'undefined' && window.diviEngineApiSettings?.restUrl)
    ? window.diviEngineApiSettings.restUrl.replace(/\/?$/, '/')
    : '/wp-json/';
const REST_NONCE =
  (typeof window !== 'undefined' && window.diviEngineApiSettings?.nonce) || ''

/**
 * LicenseFieldset
 *
 * Props:
 * - id: string
 * - label: string
 * - description: string
 * - value: string (license key)
 * - onChange: (string) => void
 * - restNamespace: string (e.g., 'de/v1' or 'wpe/v1')
 * - plugin: string (plugin slug for wp-enhanced, optional)
 * - plugin_id: string/number (EDD item ID or plugin identifier)
 * - addonSlug: string (when set, uses validate-addon-license / deactivate-addon-license with addon_slug)
 */
export function LicenseFieldset({
  id = 'license-key',
  label = 'License Key',
  description = 'Enter your license key to activate updates and support.',
  plugin_id,
  plugin = '',
  addonSlug = '',
  value,
  action = 'Validate',
  status = 'Inactive',
  onChange,
  formattedKey = '',
  restNamespace = 'de/v1',
  ...props
}){
  const [input, setInput] = useState(value || formattedKey || '')
  const [statusState, setStatusState] = useState(status)
  const [message, setMessage] = useState('')
  const [isValidating, setIsValidating] = useState(false)
  const [showForceRemove, setShowForceRemove] = useState(false)

  // Sync input with value or formattedKey prop
  React.useEffect(() => {
    setInput(value || formattedKey || '')
  }, [value, formattedKey])

  // Reset showForceRemove when status changes
  React.useEffect(() => {
    if (statusState === 'Inactive') {
      setShowForceRemove(false)
    }
  }, [statusState])

  const isAddon = Boolean(addonSlug)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setIsValidating(true)
    try {
      const url = isAddon
        ? `${REST_BASE}${restNamespace}/validate-addon-license`
        : `${REST_BASE}${restNamespace}/validate-license`
      const body = isAddon
        ? { addon_slug: addonSlug, license_key: input }
        : { license_key: input, plugin_id: plugin_id, plugin: plugin, action: action.toLowerCase() }
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': REST_NONCE,
        },
        body: JSON.stringify(body),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setStatusState('Active')
        setMessage(data.message || `License ${action.toLowerCase()}d successfully!`)
        setInput(data.formatted_key || input) // Update input with formatted key
      } else {
        setStatusState('Inactive')
        setMessage(data.message || `Failed to ${action.toLowerCase()} license.`)
      }
    } catch (error) {
      setStatusState('Inactive')
      setMessage(`An error occurred while trying to ${action.toLowerCase()} the license.`)
    } finally {
      setIsValidating(false)
    }
  }

  const handleDeactivate = async () => {
    setMessage('');
    setIsValidating(true);
    try {
      const url = isAddon
        ? `${REST_BASE}${restNamespace}/deactivate-addon-license`
        : `${REST_BASE}${restNamespace}/deactivate-license`
      const body = isAddon
        ? { addon_slug: addonSlug }
        : { license_key: input, plugin_id: plugin_id, plugin: plugin }
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': REST_NONCE,
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusState('Inactive');
        setMessage(data.message || 'License deactivated successfully!');
        setInput(''); // Clear input on deactivation
        setShowForceRemove(false);
      } else {
        setMessage(data.message || 'Failed to deactivate license.');
        setShowForceRemove(true);
      }
    } catch (error) {
      setMessage('An error occurred while trying to deactivate the license.');
      setShowForceRemove(true);
    } finally {
      setIsValidating(false);
    }
  };

  const handleForceRemove = async () => {
    if (!confirm('Are you sure you want to remove the license key locally? This will not contact the license server. You can add a new license key after removal.')) {
      return;
    }

    setMessage('');
    setIsValidating(true);
    try {
      const response = await fetch(`${REST_BASE}${restNamespace}/force-remove-license`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': REST_NONCE,
        },
        body: JSON.stringify({
          plugin: plugin,
          plugin_id: plugin_id,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusState('Inactive');
        setMessage(data.message || 'License key removed successfully!');
        setInput('');
        setShowForceRemove(false);
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        setMessage(data.message || 'Failed to remove license key.');
      }
    } catch (error) {
      setMessage('An error occurred while trying to remove the license key.');
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <Field {...props}>
      {label && <Label htmlFor={id}>{label}</Label>}
      {description && <Description>{description}</Description>}
      <form className="max-w-lg flex gap-2 mt-2" onSubmit={handleSubmit}>
        <div className="relative flex-1">
          <input
            id={id}
            type="text"
            value={input}
            onChange={e => {
              setInput(e.target.value)
              onChange && onChange(e.target.value)
            }}
            className="h-full border rounded p-2 w-full bg-white text-gray-900 dark:bg-neutral-900 dark:text-white dark:border-neutral-700 placeholder:text-gray-400 dark:placeholder:text-neutral-500 !pl-10"
            placeholder="Enter license key"
            autoComplete="off"
            disabled={statusState === 'Active'}
          />
          <KeyRound
            aria-hidden="true"
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4"
          />
        </div>
        {statusState === 'Active' ? (
          <button
            type="button"
            onClick={handleDeactivate}
            className="px-4 py-2 rounded bg-red-600 text-white font-semibold text-sm"
            disabled={isValidating} // Disable button while processing
          >
            {isValidating ? 'Disabling' : 'Deactivate'}
          </button>
        ) : (
          <button
            type="submit"
            className="px-4 py-2 rounded bg-indigo-600 text-white font-semibold text-sm"
            disabled={!input && action === 'Validate'}
          >
            {isValidating ? 'Validating' : 'Validate'}
          </button>
        )}
      </form>
      {message && (
        <div className="mt-2">
          <div className={`text-sm ${statusState === 'Active' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {message}
          </div>
          {showForceRemove && statusState === 'Active' && (
            <div className="mt-2">
              <button
                type="button"
                onClick={handleForceRemove}
                className="px-3 py-1.5 rounded bg-orange-600 hover:bg-orange-700 text-white font-medium text-xs"
                disabled={isValidating}
              >
                {isValidating ? 'Removing...' : 'Force Remove Locally'}
              </button>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Remove the license key from this site without contacting the server. Use this if the server is unreachable or the license was already removed.
              </p>
            </div>
          )}
        </div>
      )}
    </Field>
  )
}
