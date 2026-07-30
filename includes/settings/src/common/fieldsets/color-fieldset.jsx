// common/fieldsets/color-fieldset.jsx
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { Field, Label } from '@/common/components/fieldset'
import { HelpModal } from '@/common/components/help-modal'
import { RgbaColorPicker } from 'react-colorful'
import { Dialog } from '@headlessui/react'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useShowIf } from '@/common/helpers/useShowIf'

/** Neutral picker default when no color is set (stable reference — do not recreate per render). */
const PICKER_FALLBACK = { r: 255, g: 255, b: 255, a: 1 }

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
 * - defaultColor?: {r,g,b,a} | string | null // fallback when empty; default: null (no color)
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
  defaultColor = null,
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

  // Normalize to RGBA object, or null when unset
  const normalizedExternal = useMemo(
    () => normalizeColor(external, defaultColor),
    [external, defaultColor]
  )

  // Local UI state for the picker (so the modal feels snappy)
  const [modalOpen, setModalOpen] = useState(false)
  const [rgba, setRgba] = useState(normalizedExternal)
  const [pickerDraft, setPickerDraft] = useState(PICKER_FALLBACK)
  const wasModalOpen = useRef(false)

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
      if (resetOnHide === true) {
        setValue(id, '')
      } else {
        const next = normalizeColor(resetOnHide, defaultColor)
        setValue(id, next ? toRgbaString(next) : '')
      }
    }
    wasVisible.current = visible
  }, [visible, resetOnHide, id, setValue, defaultColor])

  const persistColor = useCallback(
    (nextRgba) => {
      const stored = nextRgba ? toRgbaString(nextRgba) : ''
      setRgba(nextRgba)
      if (isControlled) {
        onChange?.(stored || undefined)
      } else if (id) {
        setValue(id, stored)
      }
    },
    [id, isControlled, onChange, setValue]
  )

  // Initialize draft only when the modal opens — not on every re-render while open.
  useEffect(() => {
    if (modalOpen && !wasModalOpen.current) {
      setPickerDraft(rgba ?? PICKER_FALLBACK)
    }
    wasModalOpen.current = modalOpen
  }, [modalOpen, rgba])

  const clearColor = useCallback(() => {
    persistColor(null)
  }, [persistColor])

  if (!mountWhenHidden && showIf && !visible) return null
  const disabledAll = !visible && mountWhenHidden
  const hasColor = Boolean(rgba)
  const swatch = hasColor ? toRgbaString(rgba) : null

  return (
    <Field hidden={showIf && !visible} aria-hidden={showIf && !visible} {...props}>
      <div className="flex justify-between items-center mb-2">
        {label && (
          <Label htmlFor={id}>
            {label}
            <HelpModal label={label} help={help} description={description} />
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
              onClick={clearColor}
              disabled={disabledAll}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        className="inline-flex items-center gap-2 mt-2"
        onClick={() => {
          setPickerDraft(rgba ?? PICKER_FALLBACK)
          setModalOpen(true)
        }}
        disabled={disabledAll}
        style={{ outline: 'none' }}
      >
        <span
          className={`inline-block w-8 h-8 rounded-full border shadow dark:border-neutral-700 ${
            hasColor
              ? 'border-gray-300'
              : 'border-dashed border-gray-300 bg-[linear-gradient(45deg,#e5e7eb_25%,transparent_25%,transparent_75%,#e5e7eb_75%,#e5e7eb),linear-gradient(45deg,#e5e7eb_25%,transparent_25%,transparent_75%,#e5e7eb_75%,#e5e7eb)] [background-size:8px_8px] [background-position:0_0,4px_4px] dark:border-neutral-600'
          }`}
          style={hasColor ? { background: swatch } : undefined}
        />
        <span className={`text-sm ${hasColor ? 'dark:text-white' : 'text-neutral-500 dark:text-neutral-400'}`}>
          {hasColor ? swatch : 'No color selected'}
        </span>
      </button>

      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} className="relative z-50">
        <div className="fixed inset-0 bg-black/30" aria-hidden="true" onClick={() => setModalOpen(false)} />
        <div className="fixed inset-0 flex items-center justify-center">
          <Dialog.Panel className="bg-white dark:bg-neutral-900 rounded-lg p-6 shadow-xl max-w-xs w-full">
            <RgbaColorPicker color={pickerDraft} onChange={setPickerDraft} />
            <div className="mt-4 flex items-center gap-2">
              <span
                className="inline-block w-8 h-8 rounded-full border border-gray-300 dark:border-neutral-700"
                style={{ background: toRgbaString(pickerDraft) }}
              />
              <span className="text-sm dark:text-white">{toRgbaString(pickerDraft)}</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {allowClear && (
                <button
                  className="px-4 py-1.5 rounded border border-neutral-300 dark:border-neutral-700"
                  onClick={() => {
                    clearColor()
                    setModalOpen(false)
                  }}
                >
                  Clear
                </button>
              )}
              <button
                className="col-span-2 px-4 py-1.5 rounded bg-indigo-600 text-white font-semibold text-sm w-full"
                onClick={() => {
                  if (!rgba && isEqualRgba(pickerDraft, PICKER_FALLBACK)) {
                    setModalOpen(false)
                    return
                  }
                  persistColor(pickerDraft)
                  setModalOpen(false)
                }}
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
  let s = str.trim()
  // Classic Divi et_color_palette values may be wrapped in pipes, e.g. |#96588a|
  if (s.includes('|')) {
    s = s.replace(/\|/g, '').trim()
    if (!s) return null
  }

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

function isEmptyColorInput(input) {
  if (input === undefined || input === null) return true
  if (typeof input === 'string' && input.trim() === '') return true
  return false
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

  if (isEmptyColorInput(input)) {
    if (fallback === null || fallback === undefined) return null
    const fbEmpty = parseCssColor(fallback) || (isObj(fallback) ? fallback : null)
    return fbEmpty
      ? { r: fbEmpty.r, g: fbEmpty.g, b: fbEmpty.b, a: fbEmpty.a ?? 1 }
      : null
  }

  if (fallback === null || fallback === undefined) return null
  const fb = parseCssColor(fallback) || (isObj(fallback) ? fallback : null)
  if (!fb) return null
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