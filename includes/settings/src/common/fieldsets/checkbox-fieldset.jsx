// common/fieldsets/checkbox-fieldset.jsx
import React, { useEffect, useMemo, useRef } from 'react'
import { Field, Label, Description } from '@/common/components/fieldset'
import { HelpModal } from '@/common/components/help-modal'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useShowIf } from '@/common/helpers/useShowIf'

/**
 * CheckboxFieldset
 *
 * Props:
 * - id?: string                // key in the form context (required for context storage)
 * - label?: string
 * - description?: string
 * - help?: string
 * - options: Array<{ label: string, value?: string|number, description?: string, disabled?: boolean }>
 * - value?: Array<string|number>     // controlled value (array)
 * - onChange?: (arr: Array<string|number>) => void
 * - type?: 'normal' | 'list' | 'button'  (default: 'normal')
 * - name?: string               // group name for inputs
 * - cols?: number               // grid cols for list/button
 * - showIf?: rule | (values)=>boolean
 * - resetOnHide?: true | Array<string|number> // true -> set undefined, or provide default array
 * - mountWhenHidden?: boolean   // keep mounted but hidden/disabled
 * - className?: string
 * - ...props
 */
export function CheckboxFieldset({
  id,
  label,
  description,
  help,
  options = [],
  value,                // controlled
  onChange,             // controlled
  type = 'normal',
  name,
  cols,
  showIf,
  resetOnHide,
  mountWhenHidden = true,
  className,
  ...props
}) {
  const { values, setValue } = useSettingsForm()
  const visible = useShowIf(showIf)
  const wasVisible = useRef(visible)

  // Prefer controlled value; otherwise pull from context via `id`; fallback to []
  const ctxValue = id ? values?.[id] : undefined
  const isControlled = value !== undefined
  const current = useMemo(() => {
    const raw = isControlled ? value : ctxValue
    if (Array.isArray(raw)) return raw
    if (raw == null) return []
    return [raw]
  }, [isControlled, value, ctxValue])

  // Helpers
  const groupName = useMemo(
    () => name || (label ? label.replace(/\s+/g, '-').toLowerCase() : 'checkbox-group'),
    [name, label]
  )
  const asVal = (opt) => (opt.value ?? opt.label)

  const write = (nextArr) => {
    if (!isControlled && id) setValue(id, nextArr)
    onChange?.(nextArr)
  }

  const toggleItem = (optVal, checked) => {
    if (checked) {
      if (!current.includes(optVal)) write([...current, optVal])
    } else {
      if (current.includes(optVal)) write(current.filter((v) => v !== optVal))
    }
  }

  // Reset value when hiding, if requested
  useEffect(() => {
    if (wasVisible.current && !visible && resetOnHide !== undefined && id) {
      // true -> undefined (let schema/defaults decide), or set explicit default array
      setValue(id, resetOnHide === true ? undefined : (Array.isArray(resetOnHide) ? resetOnHide : []))
    }
    wasVisible.current = visible
  }, [visible, resetOnHide, id, setValue])

  if (!mountWhenHidden && !visible) return null

  const disabledAll = !visible && mountWhenHidden

  // Renderers for 3 styles
  const renderButtonGrid = () => {
    const buttonCols = cols || 6
    return (
      <div
        className="mt-2 gap-3"
        style={{ display: 'grid', gridTemplateColumns: `repeat(${buttonCols}, minmax(0, 1fr))` }}
      >
        {options.map((opt) => {
          const optVal = asVal(opt)
          const idBtn = `${groupName}-button-${optVal}`
          const checked = current.includes(optVal)
          const optDisabled = disabledAll || !!opt.disabled
          return (
            <label
              key={idBtn}
              htmlFor={idBtn}
              aria-label={opt.label}
              title={opt.label}
              className="group relative flex items-center justify-center rounded-md border border-gray-300 bg-white px-3 py-2.5 has-[:checked]:border-indigo-600 has-[:checked]:bg-indigo-600 has-[:disabled]:opacity-25 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-indigo-600 cursor-pointer dark:border-neutral-700 dark:bg-neutral-900 dark:has-[:checked]:border-indigo-500 dark:has-[:checked]:bg-indigo-500"
              onClick={(e) => {
                if (optDisabled) return
                if (e.target.tagName !== 'INPUT') {
                  e.preventDefault()
                  toggleItem(optVal, !checked)
                }
              }}
            >
              <input
                id={idBtn}
                type="checkbox"
                name={groupName}
                value={optVal}
                checked={checked}
                disabled={optDisabled}
                onChange={(e) => toggleItem(optVal, e.target.checked)}
                className="de-hide-input absolute inset-0 appearance-none focus:outline focus:outline-0 disabled:cursor-not-allowed"
              />
              <span className="text-sm font-semibold uppercase group-has-[:checked]:text-white dark:group-has-[:checked]:text-white">
                {opt.label}
              </span>
            </label>
          )
        })}
      </div>
    )
  }

  const renderList = () => {
    const listCols = cols || 1
    return (
      <div
        className="gap-3"
        style={{ display: 'grid', gridTemplateColumns: `repeat(${listCols}, minmax(0, 1fr))` }}
      >
        {options.map((opt) => {
          const optVal = asVal(opt)
          const idList = `${groupName}-list-${optVal}`
          const checked = current.includes(optVal)
          const optDisabled = disabledAll || !!opt.disabled
          return (
            <label
              key={idList}
              htmlFor={idList}
              aria-label={opt.label}
              aria-description={opt.description}
              title={opt.label}
              className="group flex border border-gray-200 p-4 first:rounded-tl-md first:rounded-tr-md last:rounded-bl-md last:rounded-br-md focus:outline-none has-[:checked]:relative has-[:checked]:border-indigo-200 has-[:checked]:bg-indigo-50 cursor-pointer dark:border-neutral-700 dark:bg-neutral-900 dark:has-[:checked]:border-indigo-500 dark:has-[:checked]:bg-indigo-950"
              onClick={(e) => {
                if (optDisabled) return
                if (e.target.tagName !== 'INPUT') {
                  e.preventDefault()
                  toggleItem(optVal, !checked)
                }
              }}
            >
              <input
                id={idList}
                type="checkbox"
                name={groupName}
                value={optVal}
                checked={checked}
                disabled={optDisabled}
                onChange={(e) => toggleItem(optVal, e.target.checked)}
                className="de-hide-input relative mt-0.5 size-4 shrink-0 appearance-none rounded border border-gray-300 bg-white checked:border-indigo-600 checked:bg-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:border-gray-300 disabled:bg-gray-100 forced-colors:appearance-auto dark:border-neutral-700 dark:bg-neutral-900 dark:checked:border-indigo-500 dark:checked:bg-indigo-500 dark:disabled:border-neutral-700 dark:disabled:bg-neutral-800"
              />
              <span className="ml-3 flex flex-col">
                <span className="block text-sm font-medium text-gray-900 group-has-[:checked]:text-indigo-900 dark:text-white dark:group-has-[:checked]:text-indigo-300">
                  {opt.label}
                </span>
                {opt.description && (
                  <span className="block text-sm text-gray-500 group-has-[:checked]:text-indigo-700 dark:text-neutral-400 dark:group-has-[:checked]:text-indigo-400">
                    {opt.description}
                  </span>
                )}
              </span>
            </label>
          )
        })}
      </div>
    )
  }

  const renderNormal = () => (
    <div className="space-y-5">
      {options.map((opt) => {
        const optVal = asVal(opt)
        const idNorm = `${groupName}-normal-${optVal}`
        const checked = current.includes(optVal)
        const optDisabled = disabledAll || !!opt.disabled
        return (
          <div className="flex gap-3" key={idNorm}>
            <div className="flex h-6 shrink-0 items-center">
              <div className="group grid size-4 grid-cols-1">
                <input
                  id={idNorm}
                  name={groupName}
                  type="checkbox"
                  value={optVal}
                  checked={checked}
                  disabled={optDisabled}
                  aria-describedby={opt.description ? `${idNorm}-desc` : undefined}
                  onChange={(e) => toggleItem(optVal, e.target.checked)}
                  className="!mt-[3px] !m-0 col-start-1 row-start-1 appearance-none rounded border border-gray-300 bg-white checked:border-indigo-600 checked:bg-indigo-600 indeterminate:border-indigo-600 indeterminate:bg-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:border-gray-300 disabled:bg-gray-100 disabled:checked:bg-gray-100 forced-colors:appearance-auto dark:border-neutral-700 dark:bg-neutral-900 dark:checked:border-indigo-500 dark:checked:bg-indigo-500 dark:disabled:border-neutral-700 dark:disabled:bg-neutral-800"
                />
                <svg
                  fill="none"
                  viewBox="0 0 14 14"
                  className="pointer-events-none col-start-1 row-start-1 size-3.5 self-center justify-self-center stroke-white group-has-[:disabled]:stroke-gray-950/25"
                >
                  <path
                    d="M3 8L6 11L11 3.5"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={`opacity-0 ${checked ? 'opacity-100' : ''}`}
                  />
                  <path
                    d="M3 7H11"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="opacity-0"
                  />
                </svg>
              </div>
            </div>
            <div className="text-sm/6">
              <label htmlFor={idNorm} className="font-medium text-gray-900 dark:text-white cursor-pointer">
                {opt.label}
              </label>
              {opt.description && (
                <p id={`${idNorm}-desc`} className="text-gray-500 dark:text-neutral-400">
                  {opt.description}
                </p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )

  return (
    <Field
      hidden={showIf && !visible}
      aria-hidden={showIf && !visible}
      className={className}
      {...props}
    >
      <div className="flex items-center gap-2">
        {label && (
          <Label>
            {label}
            <HelpModal label={label} help={help} />
          </Label>
        )}
      </div>
      {description && <Description>{description}</Description>}

      {type === 'button'
        ? renderButtonGrid()
        : type === 'list'
        ? renderList()
        : renderNormal()}
    </Field>
  )
}