// common/fieldsets/textarea-fieldset.jsx
import React, { useEffect, useMemo, useRef } from 'react'
import { Field, Label, Description } from '@/common/components/fieldset'
import { HelpModal } from '@/common/components/help-modal'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useShowIf } from '@/common/helpers/useShowIf'

/**
 * TextareaFieldset (drop-in, context-aware)
 *
 * Props:
 * - id: string                          // key in form context
 * - name?: string
 * - label?: string
 * - description?: string
 * - help?: string (HTML allowed)
 * - value?: string                      // controlled
 * - onChange?: (value:string) => void   // controlled
 * - rows?: number (default 4)
 * - placeholder?: string
 * - optional?: boolean
 * - showIf?: rule | (values)=>boolean
 * - resetOnHide?: true | string         // true => undefined; or set provided value when hidden
 * - mountWhenHidden?: boolean           // keep mounted but hidden/disabled
 * - className?: string
 * - ...props                            // forwarded to <Field>
 */
export function TextareaFieldset({
  id,
  name,
  label,
  description,
  help,
  value,               // optional controlled value
  onChange,            // optional controlled handler
  rows = 4,
  placeholder,
  optional,
  showIf,
  resetOnHide,         // true => undefined; otherwise set provided default when hidden
  mountWhenHidden = true,     // keep mounted but hidden/disabled
  className,
  ...props
}) {
  const { values, setValue } = useSettingsForm()
  const visible = useShowIf(showIf)
  const wasVisible = useRef(visible)

  // Controlled vs uncontrolled
  const ctxValue = id ? values?.[id] : undefined
  const isControlled = value !== undefined
  const currentValue = useMemo(() => {
    const raw = isControlled ? value : ctxValue
    return raw ?? '' // keep textarea controlled
  }, [isControlled, value, ctxValue])

  // Reset the value when hiding, if requested
  useEffect(() => {
    if (wasVisible.current && !visible && resetOnHide !== undefined && id) {
      setValue(id, resetOnHide === true ? undefined : resetOnHide)
    }
    wasVisible.current = visible
  }, [visible, resetOnHide, id, setValue])

  if (!mountWhenHidden && showIf && !visible) return null
  const disabledAll = !visible && mountWhenHidden

  const handleChange = (e) => {
    const next = e.target.value
    if (!isControlled && id) setValue(id, next)
    onChange?.(next)
  }

  return (
    <Field
      hidden={showIf && !visible}
      aria-hidden={showIf && !visible}
      className={className}
      {...props}
    >
      <div className="flex justify-between items-center">
        {label && (
          <Label htmlFor={id}>
            {label}
            <HelpModal label={label} help={help} />
          </Label>
        )}
        {optional && (
          <span id={`${id}-optional`} className="text-sm/6 text-gray-500 dark:text-neutral-400">
            Optional
          </span>
        )}
      </div>

      {description && <Description>{description}</Description>}

      <div className="mt-2 max-w-lg">
        <textarea
          id={id}
          name={name || id}
          rows={rows}
          value={currentValue}
          onChange={handleChange}
          placeholder={placeholder}
          aria-describedby={optional ? `${id}-optional` : undefined}
          disabled={disabledAll}
          className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6 dark:bg-neutral-900 dark:text-white dark:placeholder:text-neutral-500 dark:outline-neutral-700"
        />
      </div>
    </Field>
  )
}