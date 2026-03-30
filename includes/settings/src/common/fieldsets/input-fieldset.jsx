// common/fieldsets/input-fieldset.jsx
import React, { useEffect, useMemo, useRef } from 'react'
import { Field, Label, Description } from '@/common/components/fieldset'
import { HelpModal } from '@/common/components/help-modal'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useShowIf } from '@/common/helpers/useShowIf'

/**
 * InputFieldset (context-aware)
 *
 * Extras vs your original:
 * - showIf, resetOnHide, mountWhenHidden
 * - Reads/writes form context via `id` (still works controlled with value/onChange)
 * - Types: text | number | email | url | price (price = number + default prefix/suffix)
 */
export function InputFieldset({
  id,
  name,
  label,
  description,
  help,
  value,                // optional controlled value
  onChange,             // optional controlled handler
  type = 'text',
  placeholder,
  prefix,
  suffix,
  optional,
  showIf,
  resetOnHide,          // true => undefined; otherwise set provided default when hidden
  mountWhenHidden = true,      // keep mounted but hidden/disabled
  className,
  step,
  min,
  max,
  ...props
}) {
  const { values, setValue } = useSettingsForm()
  const visible = useShowIf(showIf)
  const wasVisible = useRef(visible)

  // Map special types to actual input attributes
  let inputType = type
  let inputPrefix = prefix
  let inputSuffix = suffix
  const inputProps = { step, min, max }

  if (type === 'price') {
    inputType = 'number'
    inputPrefix = inputPrefix ?? '$'
    inputSuffix = inputSuffix ?? 'USD'
    if (inputProps.step === undefined) inputProps.step = 'any'
    if (inputProps.min === undefined) inputProps.min = '0'
  } else if (type === 'url') {
    inputType = 'text'
    inputPrefix = inputPrefix ?? 'https://'
  } else if (type === 'email') {
    inputType = 'email'
  } else if (type === 'number') {
    inputType = 'number'
  }

  // Controlled vs uncontrolled:
  const ctxValue = id ? values?.[id] : undefined
  const isControlled = value !== undefined
  const currentValue = useMemo(() => {
    const raw = isControlled ? value : ctxValue
    // Ensure empty string instead of undefined/null for inputs
    return raw ?? ''
  }, [isControlled, value, ctxValue])

  // Reset value when hiding (if requested)
  useEffect(() => {
    if (wasVisible.current && !visible && resetOnHide !== undefined && id) {
      setValue(id, resetOnHide === true ? undefined : resetOnHide)
    }
    wasVisible.current = visible
  }, [visible, resetOnHide, id, setValue])

  if (!mountWhenHidden && showIf && !visible) return null
  const disabledAll = !visible && mountWhenHidden

  const handleChange = (e) => {
    const next =
      inputType === 'number'
        ? e.target.value === '' ? '' : Number(e.target.value)
        : e.target.value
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
        {(inputPrefix || inputSuffix) ? (
          <div className="flex items-center rounded-md bg-white px-3 outline outline-1 -outline-offset-1 outline-gray-300 focus-within:outline focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-indigo-600 dark:bg-neutral-900 dark:outline-neutral-700">
            {inputPrefix && (
              <div className="shrink-0 select-none text-base text-gray-500 dark:text-neutral-400 sm:text-sm/6">
                {inputPrefix}
              </div>
            )}

            <input
              id={id}
              name={name || id}
              type={inputType}
              value={currentValue}
              onChange={handleChange}
              placeholder={placeholder}
              aria-describedby={optional ? `${id}-optional` : undefined}
              disabled={disabledAll}
              className={`block min-w-0 grow py-1.5 !pl-1 pr-3 text-base text-gray-900 placeholder:text-gray-400 focus:outline focus:outline-0 sm:text-sm/6 bg-transparent dark:text-white dark:placeholder:text-neutral-500 ${
                type === 'url'
                  ? '!border-0 !outline-none !shadow-none !focus:ring-0 !focus:border-0 dark:!bg-neutral-900'
                  : ''
              }`}
              {...inputProps}
            />

            {inputSuffix && (
              <div
                id={type === 'price' ? `${id}-currency` : undefined}
                className="shrink-0 select-none text-base text-gray-500 dark:text-neutral-400 sm:text-sm/6"
              >
                {inputSuffix}
              </div>
            )}
          </div>
        ) : (
          <input
            id={id}
            name={name || id}
            type={inputType}
            value={currentValue}
            onChange={handleChange}
            placeholder={placeholder}
            aria-describedby={optional ? `${id}-optional` : undefined}
            disabled={disabledAll}
            className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6 dark:bg-neutral-900 dark:text-white dark:placeholder:text-neutral-500 dark:outline-neutral-700"
            {...inputProps}
          />
        )}
      </div>
    </Field>
  )
}