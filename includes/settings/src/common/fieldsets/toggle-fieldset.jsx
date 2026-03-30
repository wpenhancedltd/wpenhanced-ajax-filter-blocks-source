// common/fieldsets/toggle-fieldset.jsx
import React from 'react'
import { Field, Label, Description } from '@/common/components/fieldset'
import { ToggleIcon } from '@/common/components/toggle-icon'
import { HelpModal } from '@/common/components/help-modal'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useShowIf } from '@/common/helpers/useShowIf'

export function ToggleFieldset({
  label,
  id,
  description,
  value,        // optional controlled value
  onChange,     // optional controlled handler
  help,
  showIf,       // optional: rule object/function evaluated against form values
  mountWhenHidden = true, // optional: keep mounted but hidden/disabled
}) {
  const { values, setValue } = useSettingsForm()

  // Evaluate visibility (defaults to true if no rule provided)
  const visible = useShowIf(showIf)
  if (!mountWhenHidden && showIf && !visible) return null

  // prefer controlled value -> then context -> then false
  // Use !! to handle both boolean true and string 'on' from server
  const rawValue = value ?? values?.[id] ?? false
  const checked = rawValue === true || rawValue === 'on' || rawValue === 1 || rawValue === '1'
  const toggleId = id || (label ? label.replace(/\s+/g, '-').toLowerCase() : 'toggle')

  return (
    <Field hidden={showIf && !visible} aria-hidden={showIf && !visible}>
      <div className="flex items-center gap-2">
        {label && (
          <Label>
            {label}
            <HelpModal label={label} help={help} />
          </Label>
        )}
      </div>
      {description && <Description>{description}</Description>}
      <div className="mt-2">
        <ToggleIcon
          id={toggleId}
          checked={checked}
          disabled={showIf && !visible}
          onChange={(v) => {
            const next = Boolean(v)
            if (id) setValue(id, next)      // write boolean to the shared form state
            onChange?.(next)                // still call external handler if provided
          }}
          className="
            bg-gray-200 data-[checked]:bg-indigo-600
            dark:bg-neutral-800 dark:data-[checked]:bg-indigo-500
            border-2 border-transparent
            focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2
            transition-colors
          "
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
      </div>
    </Field>
  )
}
