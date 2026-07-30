// common/fieldsets/toggle-fieldset.jsx
import React from 'react'
import { Field, Label } from '@/common/components/fieldset'
import { ToggleIcon } from '@/common/components/toggle-icon'
import { HelpModal } from '@/common/components/help-modal'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useShowIf } from '@/common/helpers/useShowIf'

/** @param {unknown} raw */
function isToggleOn(raw) {
  return raw === true || raw === 'on' || raw === 1 || raw === '1'
}

/**
 * @param {unknown} raw Stored value from options.
 * @param {boolean} defaultChecked Schema `std` is on when true.
 */
function isToggleChecked(raw, defaultChecked) {
  if (raw === 'off' || raw === 'no' || raw === false) {
    return false
  }
  if (isToggleOn(raw)) {
    return true
  }
  if (raw === '0' || raw === 0) {
    return Boolean(defaultChecked)
  }
  if (raw === undefined || raw === null || raw === '') {
    return Boolean(defaultChecked)
  }
  return Boolean(defaultChecked)
}

export function ToggleFieldset({
  label,
  id,
  description,
  value,
  onChange,
  help,
  showIf,
  mountWhenHidden = true,
  layout = 'stack',
  defaultChecked = false,
}) {
  const { values, setValue } = useSettingsForm()

  const visible = useShowIf(showIf)
  if (!mountWhenHidden && showIf && !visible) return null

  const rawValue = value ?? values?.[id]
  const checked = isToggleChecked(rawValue, defaultChecked)
  const toggleId = id || (label ? label.replace(/\s+/g, '-').toLowerCase() : 'toggle')

  const toggleControl = (
    <ToggleIcon
      id={toggleId}
      checked={checked}
      disabled={showIf && !visible}
      onChange={(v) => {
        const next = v ? '1' : 'off'
        if (id) setValue(id, next)
        onChange?.(v)
      }}
      className="bg-gray-200 data-[checked]:bg-indigo-600 dark:bg-neutral-800 dark:data-[checked]:bg-indigo-500"
      iconOn={
        <svg fill="currentColor" viewBox="0 0 12 12" className="size-3 text-indigo-600 dark:text-indigo-300">
          <path d="M3.707 5.293a1 1 0 00-1.414 1.414l1.414-1.414zM5 8l-.707.707a1 1 0 001.414 0L5 8zm4.707-3.293a1 1 0 00-1.414-1.414l1.414 1.414zm-7.414 2l2 2 1.414-1.414-2-2-1.414 1.414zm3.414 2l4-4-1.414-1.414-4 4 1.414 1.414z" />
        </svg>
      }
      iconOff={
        <svg fill="none" viewBox="0 0 12 12" className="size-3 text-gray-400 dark:text-neutral-400">
          <path
            d="M4 8l2-2m0 0l2-2M6 6L4 4m2 2l2 2"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      }
    />
  )

  if (layout === 'inline') {
    return (
      <Field
        hidden={showIf && !visible}
        aria-hidden={showIf && !visible}
        className="settings-toggle-fieldset-inline border-b border-neutral-100 py-3 last:border-b-0 dark:border-neutral-800"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {label && (
              <Label className="!mb-0">
                {label}
                <HelpModal label={label} help={help} description={description} />
              </Label>
            )}
          </div>
          <div className="shrink-0 overflow-visible p-1 -m-1 pt-0.5">{toggleControl}</div>
        </div>
      </Field>
    )
  }

  return (
    <Field hidden={showIf && !visible} aria-hidden={showIf && !visible}>
      <div className="flex items-center gap-2">
        {label && (
          <Label>
            {label}
            <HelpModal label={label} help={help} description={description} />
          </Label>
        )}
      </div>
      <div className="mt-2 inline-flex overflow-visible p-1 -ms-1">{toggleControl}</div>
    </Field>
  )
}
