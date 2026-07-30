// common/fieldsets/input-fieldset.jsx
import React, { useEffect, useMemo, useRef } from 'react'
import { Field, Label } from '@/common/components/fieldset'
import { HelpModal } from '@/common/components/help-modal'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useShowIf } from '@/common/helpers/useShowIf'

/** Wrapper when a prefix/suffix is shown — no box border (unit is shown as plain text beside the value). */
const ADDON_WRAPPER_CLASSES = 'flex items-center gap-2'

const ADDON_INPUT_CLASSES =
  'block min-w-0 grow border-0 bg-transparent py-0 text-base text-gray-900 shadow-none outline-none ring-0 placeholder:text-gray-400 focus:border-0 focus:outline-none focus:ring-0 sm:text-sm/6 dark:bg-transparent dark:text-white dark:placeholder:text-neutral-500 [appearance:textfield] [&::-webkit-inner-spin-button]:m-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-outer-spin-button]:appearance-none'

const ADDON_AFFIX_CLASSES =
  'shrink-0 select-none text-sm text-gray-500 dark:text-neutral-400'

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
            <HelpModal label={label} help={help} description={description} />
          </Label>
        )}
        {optional && (
          <span id={`${id}-optional`} className="text-sm/6 text-gray-500 dark:text-neutral-400">
            Optional
          </span>
        )}
      </div>

      <div className="mt-2 max-w-lg">
        {(inputPrefix || inputSuffix) ? (
          <div className={ADDON_WRAPPER_CLASSES}>
            {inputPrefix && (
              <span className={ADDON_AFFIX_CLASSES}>{inputPrefix}</span>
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
              className={ADDON_INPUT_CLASSES}
              {...inputProps}
            />

            {inputSuffix && (
              <span
                id={type === 'price' ? `${id}-currency` : undefined}
                className={ADDON_AFFIX_CLASSES}
              >
                {inputSuffix}
              </span>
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