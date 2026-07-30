/**
 * Error Logs Viewer Component
 *
 * A reusable component for viewing, copying, exporting, and deleting plugin error logs.
 *
 * @package Settings_Framework
 * @since 2.1.0
 *
 * ## Usage
 *
 * Import the component:
 * ```jsx
 * import { ErrorLogsViewer } from '@/common/components/error-logs-viewer'
 * ```
 *
 * Use in your settings page:
 * ```jsx
 * <ErrorLogsViewer
 *   logPath="your-plugin-folder/error_log.txt"
 *   title="Your Plugin Error Logs"
 *   description="Errors and warnings from your plugin are displayed here."
 * />
 * ```
 *
 * ## Props
 *
 * | Prop | Type | Default | Description |
 * |------|------|---------|-------------|
 * | logPath | string | (required) | Relative path to log file from wp-content/uploads/ |
 * | title | string | "Error Logs" | Title displayed above the log viewer |
 * | description | string | "Notable errors..." | Description text below the title |
 * | emptyMessage | string | "No errors logged yet." | Message when no logs exist |
 * | restNamespace | string | null | Override REST namespace (auto-detected if null) |
 *
 * ## Log Path Convention
 *
 * Use this pattern for log paths:
 * - Free Downloads: `free-downloads-files/free_downloads_log.txt`
 * - Divi Ajax Filter: `divi-ajax-filter/error_log.txt`
 * - Divi Machine: `divi-machine/error_log.txt`
 * - Your Plugin: `{plugin-folder}/error_log.txt`
 *
 * ## Implementing Logging (PHP)
 *
 * Add a logging function to your plugin:
 *
 * ```php
 * function your_plugin_write_log( $message = '', $level = 0 ) {
 *     if ( empty( $message ) ) {
 *         return;
 *     }
 *
 *     // Optional: Check if debug is enabled
 *     // if ( ! your_plugin_is_debug_on() ) { return; }
 *
 *     $log_types = array(
 *         0 => '[DEBUG]',
 *         1 => '[WARNING]',
 *         2 => '[ERROR]',
 *         3 => '[CRITICAL]',
 *     );
 *     $log_type = $log_types[ $level ] ?? '';
 *
 *     $upload_dir = wp_upload_dir();
 *     $log_dir    = $upload_dir['basedir'] . '/your-plugin-folder';
 *     $log_file   = $log_dir . '/error_log.txt';
 *
 *     if ( ! file_exists( $log_dir ) ) {
 *         wp_mkdir_p( $log_dir );
 *     }
 *
 *     $timezone_string = get_option( 'timezone_string' );
 *     $log_time        = current_time( '[d-M-Y H:i:s' );
 *     $log_timezone    = empty( $timezone_string ) ? ']' : ' ' . $timezone_string . ']';
 *
 *     $entry = $log_time . $log_timezone . ' ' . $log_type . ' ' . sanitize_text_field( $message );
 *
 *     // Prepend new entries (newest first)
 *     if ( file_exists( $log_file ) ) {
 *         $existing = file_get_contents( $log_file );
 *         file_put_contents( $log_file, $entry . "\n\n" . $existing );
 *     } else {
 *         file_put_contents( $log_file, $entry . "\n" );
 *     }
 * }
 *
 * // Usage:
 * your_plugin_write_log( 'Something happened', 0 ); // DEBUG
 * your_plugin_write_log( 'This might be a problem', 1 ); // WARNING
 * your_plugin_write_log( 'Something failed', 2 ); // ERROR
 * your_plugin_write_log( 'Critical failure!', 3 ); // CRITICAL
 * ```
 */

import React, { useState, useEffect, useCallback } from 'react'

const REST_BASE = (typeof window !== 'undefined' && window.diviEngineApiSettings?.restUrl)
  ? window.diviEngineApiSettings.restUrl.replace(/\/?$/, '/')
  : '/wp-json/'
const REST_NONCE = (typeof window !== 'undefined' && window.diviEngineApiSettings?.nonce) || ''

const getRestNamespace = () => {
  const organization = (typeof window !== 'undefined' && window.diviEngineSettingsObject?.organization) || 'divi-engine'
  return organization === 'wp-enhanced' ? 'wpe/v1' : 'de/v1'
}

const formatLogContent = (rawContent) => {
  if (!rawContent || typeof rawContent !== 'string') {
    return ''
  }

  const lines = rawContent.split('\n')
  const formattedLines = lines.map((line) => {
    const trimmed = line.trim()
    if (!trimmed) {
      return ''
    }

    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const parsed = JSON.parse(trimmed)
        return JSON.stringify(parsed, null, 2)
      } catch (error) {
        return line
      }
    }

    return line
  })

  return formattedLines.join('\n\n')
}

export function ErrorLogsViewer({
  logPath,
  title = 'Error Logs',
  description = 'Notable errors and warnings are stored on the server and displayed here for convenience.',
  emptyMessage = 'No errors logged yet.',
  restNamespace = null,
}) {
  const [logs, setLogs] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [exists, setExists] = useState(false)
  const [copied, setCopied] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [testing, setTesting] = useState(false)

  const namespace = restNamespace || getRestNamespace()

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(
        `${REST_BASE}${namespace}/error-logs?log_path=${encodeURIComponent(logPath)}`,
        {
          credentials: 'same-origin',
          headers: { 'X-WP-Nonce': REST_NONCE },
        }
      )
      if (!response.ok) {
        throw new Error(`Failed to fetch logs: ${response.status}`)
      }
      const data = await response.json()
      setLogs(formatLogContent(data.content || ''))
      setExists(data.exists)
    } catch (err) {
      setError(err.message || 'Failed to fetch logs')
    } finally {
      setLoading(false)
    }
  }, [logPath, namespace])

  useEffect(() => {
    fetchLogs()
  }, [fetchLogs])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(logs)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleExport = () => {
    const blob = new Blob([logs], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `error-logs-${new Date().toISOString().split('T')[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete the error logs? This cannot be undone.')) {
      return
    }

    setDeleting(true)
    try {
      const response = await fetch(
        `${REST_BASE}${namespace}/error-logs?log_path=${encodeURIComponent(logPath)}`,
        {
          method: 'DELETE',
          credentials: 'same-origin',
          headers: { 'X-WP-Nonce': REST_NONCE },
        }
      )
      if (!response.ok) {
        throw new Error(`Failed to delete logs: ${response.status}`)
      }
      setLogs('')
      setExists(false)
    } catch (err) {
      setError(err.message || 'Failed to delete logs')
    } finally {
      setDeleting(false)
    }
  }

  const handleWriteTest = async () => {
    setTesting(true)
    try {
      const response = await fetch(
        `${REST_BASE}${namespace}/error-logs/test?log_path=${encodeURIComponent(logPath)}`,
        {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'X-WP-Nonce': REST_NONCE,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ message: 'Test log entry from settings page' }),
        }
      )
      if (!response.ok) {
        throw new Error(`Failed to write test log: ${response.status}`)
      }
      // Refresh logs after writing
      await fetchLogs()
    } catch (err) {
      setError(err.message || 'Failed to write test log')
    } finally {
      setTesting(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <h3 className="text-base font-medium dark:text-white">{title}</h3>
        <div className="animate-pulse rounded-md bg-gray-200/70 dark:bg-neutral-800/70 h-48" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h3 className="text-base font-medium dark:text-white">{title}</h3>
        <div className="rounded-md bg-red-50 p-4 dark:bg-red-900/20">
          <p className="text-sm text-red-700 dark:text-red-300">Error: {error}</p>
        </div>
      </div>
    )
  }

  const displayContent = exists ? logs : emptyMessage
  const hasContent = exists && logs.trim().length > 0

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-medium dark:text-white">{title}</h3>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          {description}
        </p>
      </div>

      <div className="relative">
        <pre className="bg-neutral-100 dark:bg-neutral-800 rounded-lg p-4 text-sm font-mono text-neutral-700 dark:text-neutral-300 overflow-auto max-h-96 whitespace-pre-wrap break-words border border-neutral-200 dark:border-neutral-700">
          {displayContent}
        </pre>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleCopy}
          disabled={!hasContent}
          className="inline-flex items-center gap-1.5 rounded-md bg-white dark:bg-neutral-800 px-3 py-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 shadow-sm ring-1 ring-inset ring-neutral-300 dark:ring-neutral-600 hover:bg-neutral-50 dark:hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {copied ? (
            <>
              <svg className="h-4 w-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleExport}
          disabled={!hasContent}
          className="inline-flex items-center gap-1.5 rounded-md bg-white dark:bg-neutral-800 px-3 py-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 shadow-sm ring-1 ring-inset ring-neutral-300 dark:ring-neutral-600 hover:bg-neutral-50 dark:hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Export
        </button>

        <button
          type="button"
          onClick={handleDelete}
          disabled={!hasContent || deleting}
          className="inline-flex items-center gap-1.5 rounded-md bg-white dark:bg-neutral-800 px-3 py-2 text-sm font-medium text-red-600 dark:text-red-400 shadow-sm ring-1 ring-inset ring-neutral-300 dark:ring-neutral-600 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          {deleting ? 'Deleting...' : 'Delete'}
        </button>

        <button
          type="button"
          onClick={fetchLogs}
          className="inline-flex items-center gap-1.5 rounded-md bg-white dark:bg-neutral-800 px-3 py-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 shadow-sm ring-1 ring-inset ring-neutral-300 dark:ring-neutral-600 hover:bg-neutral-50 dark:hover:bg-neutral-700"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>

        <button
          type="button"
          onClick={handleWriteTest}
          disabled={testing}
          className="inline-flex items-center gap-1.5 rounded-md bg-white dark:bg-neutral-800 px-3 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 shadow-sm ring-1 ring-inset ring-neutral-300 dark:ring-neutral-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          {testing ? 'Writing...' : 'Write Test Log'}
        </button>
      </div>
    </div>
  )
}
