// common/fieldsets/radio-fieldset.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { HelpModal } from '@/common/components/help-modal'
import { Field, Label, Description } from '@/common/components/fieldset'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useShowIf } from '@/common/helpers/useShowIf'

/**
 * RadioFieldset (context-aware)
 *
 * Props:
 * - id?: string                   // key used in the form context (recommended)
 * - label?: string
 * - description?: string
 * - options: Array<{ label, value?, description?, image?, disabled? }>
 * - value?: string | number       // controlled value
 * - onChange?: (value) => void
 * - help?: string
 * - type?: 'normal' | 'list' | 'button' | 'image' (default: 'normal')
 * - name?: string                 // radio group name
 * - cols?: number                 // button/list/image grid columns
 * - showIf?: rule | (values)=>boolean
 * - resetOnHide?: true | string | number // true => undefined; other => set that when hidden
 * - mountWhenHidden?: boolean     // keep mounted but visually hidden/disabled
 */
export function RadioFieldset({
  id,
  label,
  description,
  options = [],
  value,               // controlled
  onChange,            // controlled
  help,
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

  const hasId = !!id
  const ctxValue = hasId ? values?.[id] : undefined
  const isControlled = value !== undefined

  // local fallback when not using context or controlled
  const initialLocal = useMemo(
    () => value ?? ctxValue ?? options?.[0]?.value ?? options?.[0]?.label ?? '',
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [] // initialize once; controlled/context will override current below
  )
  const [local, setLocal] = useState(initialLocal)

  const current = isControlled ? value : (hasId ? (ctxValue ?? '') : local)
  const groupName = useMemo(
    () => name || (label ? label.replace(/\s+/g, '-').toLowerCase() : 'radio-group'),
    [name, label]
  )
  const valOf = (opt) => (opt.value ?? opt.label)

  const select = (next) => {
    if (!isControlled && hasId) setValue(id, next)
    if (!hasId && !isControlled) setLocal(next)
    onChange?.(next)
  }

  // Reset when hiding (if requested)
  useEffect(() => {
    if (wasVisible.current && !visible && resetOnHide !== undefined) {
      const next = resetOnHide === true ? undefined : resetOnHide
      if (hasId) setValue(id, next)
      else if (!isControlled) setLocal(next ?? '')
    }
    wasVisible.current = visible
  }, [visible, resetOnHide, hasId, id, setValue, isControlled])

  if (!mountWhenHidden && showIf && !visible) return null
  const disabledAll = !visible && mountWhenHidden

  /* -------------------- RENDERERS -------------------- */

  const renderImage = () => {
    const imageCols = cols || 3
    return (
      <div
        className="gap-4"
        style={{ display: 'grid', gridTemplateColumns: `repeat(${imageCols}, minmax(0, 1fr))` }}
      >
        {options.map((opt) => {
          const optVal = valOf(opt)
          const idImg = `${groupName}-image-${optVal}`
          const checked = current === optVal
          return (
            <label
              key={idImg}
              htmlFor={idImg}
              aria-label={opt.label || 'image'}
              title={opt.label || 'image'}
              className={`group flex flex-col items-center justify-center border rounded-md p-2 cursor-pointer transition
                ${checked
                  ? 'border-indigo-600 bg-indigo-50 dark:border-indigo-500 dark:bg-neutral-900'
                  : 'border-gray-200 dark:border-neutral-700 dark:bg-neutral-900'}
                hover:border-indigo-400 dark:hover:border-indigo-400`}
              onClick={(e) => {
                if (disabledAll || opt.disabled) return
                if (e.target.tagName !== 'INPUT') {
                  e.preventDefault()
                  select(optVal)
                }
              }}
            >
              <input
                id={idImg}
                type="radio"
                name={groupName}
                value={optVal}
                checked={checked}
                onChange={() => select(optVal)}
                disabled={disabledAll || opt.disabled}
                className="de-hide-input"
              />
              {opt.image && (
                <img
                  src={opt.image}
                  alt={opt.label || 'image'}
                  className={`rounded border ${checked
                    ? 'border-indigo-600 dark:border-indigo-500'
                    : 'border-gray-200 dark:border-neutral-700'}`}
                  style={{ width: 48, height: 48, objectFit: 'cover' }}
                />
              )}
              {opt.label && (
                <span className={`text-sm mt-2 font-medium ${checked
                  ? 'text-indigo-700 dark:text-indigo-400'
                  : 'text-gray-900 dark:text-white'}`}>
                  {opt.label}
                </span>
              )}
              {opt.description && (
                <span className="block text-xs text-gray-500 dark:text-neutral-400 text-center mt-1">
                  {opt.description}
                </span>
              )}
            </label>
          )
        })}
      </div>
    )
  }

  const renderNormal = () => (
    <div className="space-y-5">
      {options.map((opt) => {
        const optVal = valOf(opt)
        const idNorm = `${groupName}-normal-${optVal}`
        const checked = current === optVal
        return (
          <div key={idNorm} className="relative flex items-start">
            <div className="flex h-6 items-center">
              <input
                id={idNorm}
                name={groupName}
                type="radio"
                value={optVal}
                checked={checked}
                onChange={() => select(optVal)}
                disabled={disabledAll || opt.disabled}
                aria-describedby={opt.description ? `${idNorm}-desc` : undefined}
                className="relative size-4 appearance-none rounded-full border border-gray-300 bg-white before:absolute before:inset-1 before:rounded-full before:bg-white checked:border-indigo-600 checked:bg-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:border-gray-300 disabled:bg-gray-100 disabled:before:bg-gray-400 dark:border-neutral-700 dark:bg-neutral-900 dark:checked:border-indigo-500 dark:checked:bg-indigo-500 dark:disabled:border-neutral-700 dark:disabled:bg-neutral-800 forced-colors:appearance-auto forced-colors:before:hidden [&:not(:checked)]:before:hidden"
              />
            </div>
            <div className="ml-3 text-sm/6">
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

  const renderButtonGrid = () => {
    const buttonCols = cols || 6
    return (
      <div
        className="mt-2 gap-3"
        style={{ display: 'grid', gridTemplateColumns: `repeat(${buttonCols}, minmax(0, 1fr))` }}
      >
        {options.map((opt) => {
          const optVal = valOf(opt)
          const idBtn = `${groupName}-button-${optVal}`
          const checked = current === optVal
          return (
            <label
              key={idBtn}
              htmlFor={idBtn}
              aria-label={opt.label}
              title={opt.label}
              className="group relative flex items-center justify-center rounded-md border border-gray-300 bg-white px-3 py-2.5 has-[:checked]:border-indigo-600 has-[:checked]:bg-indigo-600 has-[:disabled]:opacity-25 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-indigo-600 cursor-pointer dark:border-neutral-700 dark:bg-neutral-900 dark:has-[:checked]:border-indigo-500 dark:has-[:checked]:bg-indigo-500"
              onClick={(e) => {
                if (disabledAll || opt.disabled) return
                if (e.target.tagName !== 'INPUT') {
                  e.preventDefault()
                  select(optVal)
                }
              }}
            >
              <input
                id={idBtn}
                type="radio"
                name={groupName}
                value={optVal}
                checked={checked}
                onChange={() => select(optVal)}
                disabled={disabledAll || opt.disabled}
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
          const optVal = valOf(opt)
          const idList = `${groupName}-list-${optVal}`
          const checked = current === optVal
          return (
            <label
              key={idList}
              htmlFor={idList}
              aria-label={opt.label}
              aria-description={opt.description}
              title={opt.label}
              className="group flex border border-gray-200 p-4 first:rounded-tl-md first:rounded-tr-md last:rounded-bl-md last:rounded-br-md focus:outline-none has-[:checked]:relative has-[:checked]:border-indigo-200 has-[:checked]:bg-indigo-50 cursor-pointer dark:border-neutral-700 dark:bg-neutral-900 dark:has-[:checked]:border-indigo-500 dark:has-[:checked]:bg-indigo-950"
              onClick={(e) => {
                if (disabledAll || opt.disabled) return
                if (e.target.tagName !== 'INPUT') {
                  e.preventDefault()
                  select(optVal)
                }
              }}
            >
              <input
                id={idList}
                type="radio"
                name={groupName}
                value={optVal}
                checked={checked}
                onChange={() => select(optVal)}
                disabled={disabledAll || opt.disabled}
                className="de-hide-input relative mt-0.5 size-4 shrink-0 appearance-none rounded-full border border-gray-300 bg-white before:absolute before:inset-1 before:rounded-full before:bg-white checked:border-indigo-600 checked:bg-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:border-gray-300 disabled:bg-gray-100 disabled:before:bg-gray-400 dark:border-neutral-700 dark:bg-neutral-900 dark:checked:border-indigo-500 dark:checked:bg-indigo-500 dark:disabled:border-neutral-700 dark:disabled:bg-neutral-800 forced-colors:appearance-auto forced-colors:before:hidden [&:not(:checked)]:before:hidden"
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

  /* -------------------- OUTPUT -------------------- */

  return (
    <Field
      hidden={showIf && !visible}
      aria-hidden={showIf && !visible}
      className={className}
      {...props}
    >
      <div className="flex items-center gap-2 mb-2">
        {label && (
          <Label>
            {label}
            <HelpModal label={label} help={help} />
          </Label>
        )}
      </div>
      {description && <Description>{description}</Description>}

      {type === 'image'
        ? renderImage()
        : type === 'button'
        ? renderButtonGrid()
        : type === 'list'
        ? renderList()
        : renderNormal()}
    </Field>
  )
}