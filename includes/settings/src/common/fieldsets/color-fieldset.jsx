// common/fieldsets/color-fieldset.jsx
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { Field, Label, Description } from '@/common/components/fieldset'
import { HelpModal } from '@/common/components/help-modal'
import { RgbaColorPicker } from 'react-colorful'
import { Dialog } from '@headlessui/react'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useShowIf } from '@/common/helpers/useShowIf'

/**
 * ColorFieldset
 *
 * Props:
 * - id: string                         // key used in the form context
 * - label?: string
 * - description?: string
 * - help?: string
 * - value?: { r,g,b,a } | string       // controlled; can be rgba object, 'rgba(...)', 'rgb(...)', or '#rrggbb'
 * - onChange?: (rgba) => void          // controlled
 * - optional?: boolean
 * - showIf?: rule | (values)=>boolean
 * - resetOnHide?: true | {r,g,b,a} | string  // true => set undefined; object/string => set that value when hidden
 * - mountWhenHidden?: boolean               // keep mounted (disabled) when hidden
 * - defaultColor?: {r,g,b,a} | string       // fallback when empty; default: {255,0,0,1}
 * - allowClear?: boolean                    // show "Clear" button to set undefined
 */
export function ColorFieldset({
  id,
  label,
  description,
  help,
  value,
  onChange,
  optional,
  showIf,
  resetOnHide,
  mountWhenHidden = true,
  defaultColor = { r: 255, g: 0, b: 0, a: 1 },
  allowClear = false,
  ...props
}) {
  const { values, setValue } = useSettingsForm()
  const visible = useShowIf(showIf)
  const wasVisible = useRef(visible)

  // Controlled vs uncontrolled
  const ctxVal = id ? values?.[id] : undefined
  const isControlled = value !== undefined
  const external = isControlled ? value : ctxVal

  // Normalize to RGBA object
  const normalizedExternal = useMemo(
    () => normalizeColor(external, defaultColor),
    [external, defaultColor]
  )

  // Local UI state for the picker (so the modal feels snappy)
  const [modalOpen, setModalOpen] = useState(false)
  const [rgba, setRgba] = useState(normalizedExternal)

  // Sync local state when external value changes
  useEffect(() => {
    if (!isEqualRgba(rgba, normalizedExternal)) {
      setRgba(normalizedExternal)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalizedExternal])

  // Reset the value when hiding, if requested
  useEffect(() => {
    if (wasVisible.current && !visible && resetOnHide !== undefined && id) {
      const next =
        resetOnHide === true
          ? undefined
          : normalizeColor(resetOnHide, defaultColor)
      setValue(id, next)
    }
    wasVisible.current = visible
  }, [visible, resetOnHide, id, setValue, defaultColor])

  const handleRgbaChange = useCallback(
    (newRgba) => {
      setRgba(newRgba)
      if (isControlled) {
        onChange?.(newRgba)
      } else if (id) {
        setValue(id, newRgba)
      }
    },
    [id, isControlled, onChange, setValue]
  )

  if (!mountWhenHidden && showIf && !visible) return null
  const disabledAll = !visible && mountWhenHidden
  const swatch = toRgbaString(rgba)

  return (
    <Field hidden={showIf && !visible} aria-hidden={showIf && !visible} {...props}>
      <div className="flex justify-between items-center mb-2">
        {label && (
          <Label htmlFor={id}>
            {label}
            <HelpModal label={label} help={help} />
          </Label>
        )}
        <div className="flex items-center gap-3">
          {optional && (
            <span id={`${id}-optional`} className="text-sm/6 text-gray-500 dark:text-neutral-400">
              Optional
            </span>
          )}
          {allowClear && (
            <button
              type="button"
              className="text-xs px-2 py-1 rounded border border-gray-300 hover:bg-gray-50 dark:border-neutral-700 dark:hover:bg-neutral-800"
              onClick={() => {
                if (isControlled) onChange?.(undefined)
                else if (id) setValue(id, undefined)
              }}
              disabled={disabledAll}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {description && <Description>{description}</Description>}

      <button
        type="button"
        className="inline-flex items-center gap-2 mt-2"
        onClick={() => setModalOpen(true)}
        disabled={disabledAll}
        style={{ outline: 'none' }}
      >
        <span
          className="inline-block w-8 h-8 rounded-full border border-gray-300 shadow dark:border-neutral-700"
          style={{ background: swatch }}
        />
        <span className="text-sm dark:text-white">
          {swatch}
        </span>
      </button>

      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} className="relative z-50">
        <div className="fixed inset-0 bg-black/30" aria-hidden="true" onClick={() => setModalOpen(false)} />
        <div className="fixed inset-0 flex items-center justify-center">
          <Dialog.Panel className="bg-white dark:bg-neutral-900 rounded-lg p-6 shadow-xl max-w-xs w-full">
            <RgbaColorPicker color={rgba} onChange={handleRgbaChange} />
            <div className="mt-4 flex items-center gap-2">
              <span
                className="inline-block w-8 h-8 rounded-full border border-gray-300 dark:border-neutral-700"
                style={{ background: toRgbaString(rgba) }}
              />
              <span className="text-sm dark:text-white">{toRgbaString(rgba)}</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {allowClear && (
                <button
                  className="px-4 py-1.5 rounded border border-neutral-300 dark:border-neutral-700"
                  onClick={() => {
                    const next = undefined
                    if (isControlled) onChange?.(next)
                    else if (id) setValue(id, next)
                    setModalOpen(false)
                  }}
                >
                  Clear
                </button>
              )}
              <button
                className="col-span-2 px-4 py-1.5 rounded bg-indigo-600 text-white font-semibold text-sm w-full"
                onClick={() => setModalOpen(false)}
              >
                Done
              </button>
            </div>
          </Dialog.Panel>
        </div>
      </Dialog>
    </Field>
  )
}

/* ----------------- helpers ----------------- */

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

function isObj(val) {
  return val && typeof val === 'object'
}

function expandHex3(hex) {
  return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
}

function parseCssColor(str) {
  if (typeof str !== 'string') return null
  const s = str.trim()

  // #rgb or #rrggbb
  const hex3 = /^#([0-9a-fA-F]{3})$/.exec(s)
  if (hex3) {
    const full = expandHex3(hex3[0])
    return parseCssColor(full)
  }
  const hex6 = /^#([0-9a-fA-F]{6})$/.exec(s)
  if (hex6) {
    const h = hex6[1]
    const r = parseInt(h.slice(0, 2), 16)
    const g = parseInt(h.slice(2, 4), 16)
    const b = parseInt(h.slice(4, 6), 16)
    return { r, g, b, a: 1 }
  }

  // rgb(...) or rgba(...)
  const rgb = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(s)
  if (rgb) {
    const r = clamp(Number(rgb[1]) || 0, 0, 255)
    const g = clamp(Number(rgb[2]) || 0, 0, 255)
    const b = clamp(Number(rgb[3]) || 0, 0, 255)
    const a = clamp(rgb[4] !== undefined ? Number(rgb[4]) : 1, 0, 1)
    return { r, g, b, a }
  }

  return null
}

function normalizeColor(input, fallback) {
  // rgba object
  if (isObj(input) && 'r' in input && 'g' in input && 'b' in input) {
    const r = clamp(Number(input.r) || 0, 0, 255)
    const g = clamp(Number(input.g) || 0, 0, 255)
    const b = clamp(Number(input.b) || 0, 0, 255)
    const a = clamp(input.a !== undefined ? Number(input.a) : 1, 0, 1)
    return { r, g, b, a }
  }
  // CSS string
  const parsed = parseCssColor(input)
  if (parsed) return parsed
  // fallback
  const fb = parseCssColor(fallback) || (isObj(fallback) ? fallback : { r: 255, g: 0, b: 0, a: 1 })
  return { r: fb.r, g: fb.g, b: fb.b, a: fb.a ?? 1 }
}

function toRgbaString({ r, g, b, a }) {
  const aa = a === undefined ? 1 : a
  return `rgba(${clamp(r, 0, 255)}, ${clamp(g, 0, 255)}, ${clamp(b, 0, 255)}, ${Number(aa).toFixed(2)})`
}

function isEqualRgba(a, b) {
  if (!a || !b) return a === b
  return a.r === b.r && a.g === b.g && a.b === b.b && Number(a.a ?? 1) === Number(b.a ?? 1)
}