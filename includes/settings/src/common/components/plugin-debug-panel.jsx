import React from 'react'
import { ToggleFieldset } from '@/common/fieldsets/toggle-fieldset'
import { ErrorLogsViewer } from '@/common/components/error-logs-viewer'

/**
 * Reusable debug settings panel for plugin pages.
 *
 * @param {Object} props
 * @param {string} props.toggleId - Option key for debug enable/disable toggle.
 * @param {string} props.logPath - Relative uploads path for the plugin debug log.
 * @param {string} [props.title] - Section title.
 * @param {string} [props.description] - Section description.
 * @param {string} [props.toggleLabel] - Toggle field label.
 * @param {string} [props.toggleDescription] - Toggle field description.
 * @param {string} [props.viewerTitle] - Logs viewer title.
 * @param {string} [props.viewerDescription] - Logs viewer description.
 */
export function PluginDebugPanel({
  toggleId,
  logPath,
  title = 'Debug',
  description = 'Enable debug logging, reproduce the issue, then export or copy logs and share them with support.',
  toggleLabel = 'Enable debug logging',
  toggleDescription = 'Capture lifecycle diagnostics and troubleshooting events. Sensitive values are masked automatically.',
  viewerTitle = 'Debug logs',
  viewerDescription = 'Debug events are stored on the server and displayed here for troubleshooting.',
}) {
  return (
    <section className="space-y-6" id="debug">
      <h2 className="text-lg font-semibold dark:text-white">
        {title}
      </h2>

      <p className="pb-2 text-base/6 text-neutral-500 sm:text-sm/6 dark:text-neutral-400">
        {description}
      </p>

      <ToggleFieldset
        id={toggleId}
        label={toggleLabel}
        description={toggleDescription}
      />

      <div className="mt-8">
        <ErrorLogsViewer
          logPath={logPath}
          title={viewerTitle}
          description={viewerDescription}
        />
      </div>
    </section>
  )
}
