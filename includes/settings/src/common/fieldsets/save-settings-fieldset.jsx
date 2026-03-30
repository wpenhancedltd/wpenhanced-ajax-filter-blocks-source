// common/fieldsets/save-settings-fieldset.jsx
import React from 'react'
import { Divider } from '@/common/components/divider'
import { useSettingsForm } from '@/common/helpers/settings-form-context'

export function SaveSettingsFieldset({
  onSave,
  onReset,
  resetTo,
  saveLabel = 'Save',
  resetLabel = 'Reset',
  saveState = 'idle',       // 'idle' | 'saving' | 'saved' | 'error'
  disabled = false,
  ...props
}) {
  const { values, setValue } = useSettingsForm()

  async function handleSave(e) {
    e?.preventDefault?.()
    if (onSave) {
      await onSave(values)
    } else {
      alert('Settings saved!')
    }
  }

  async function handleReset(e) {
    e?.preventDefault?.()
    if (onReset) {
      await onReset()
      return
    }
    if (resetTo && setValue) {
      Object.keys(resetTo).forEach((k) => setValue(k, resetTo[k]))
    } else {
      alert('Settings reset!')
    }
  }

  const isSaving = saveState === 'saving'
  const isSaved  = saveState === 'saved'
  const isError  = saveState === 'error'

  const primaryLabel = isSaving ? 'Saving…' : isSaved ? 'Saved' : isError ? 'Retry' : saveLabel
  const primaryClasses =
    `inline-flex items-center px-4 py-2 rounded text-white font-semibold transition disabled:opacity-60 ` +
    (isSaved
      ? 'bg-green-600 hover:bg-green-700'
      : isError
      ? 'bg-red-600 hover:bg-red-700'
      : 'bg-indigo-600 hover:bg-indigo-700')

  return (
    <div className="mt-10" {...props}>
      <Divider />
      <div className="flex flex-col-reverse sm:flex-row gap-3 mt-10 justify-end items-stretch sm:items-center">
        <button
          type="button"
          className="inline-flex items-center px-4 py-2 rounded bg-neutral-200 text-neutral-900 font-semibold hover:bg-neutral-300 transition dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700"
          onClick={handleReset}
          disabled={isSaving || disabled}
        >
          {resetLabel}
        </button>

        <button
          type="button"
          className={primaryClasses}
          onClick={handleSave}
          disabled={isSaving || disabled}
          aria-live="polite"
        >
          {primaryLabel}
        </button>
      </div>
    </div>
  )
}