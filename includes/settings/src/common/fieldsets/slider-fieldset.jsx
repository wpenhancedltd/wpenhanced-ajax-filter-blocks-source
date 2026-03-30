// common/fieldsets/slider-fieldset.jsx
import React, { useEffect, useMemo, useRef } from 'react'
import * as RadixSlider from '@radix-ui/react-slider'
import { Field, Label, Description } from '@/common/components/fieldset'
import { HelpModal } from '@/common/components/help-modal'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useShowIf } from '@/common/helpers/useShowIf'

/**
 * SliderFieldset (context-aware)
 *
 * Props:
 * - id?: string                       // key in the form context (recommended)
 * - label?: string
 * - description?: string
 * - value?: number | ''               // controlled
 * - onChange?: (number|'' ) => void   // controlled
 * - min?: number (default 0)
 * - max?: number (default 100)
 * - step?: number (default 1)
 * - steps?: Array<{ value:number, label?:string }>  // tick marks
 * - unit?: string                     // e.g. 'ms', '%'
 * - help?: string
 * - showIf?: rule | (values)=>boolean
 * - resetOnHide?: true | number | ''  // true => undefined; other => set when hidden
 * - mountWhenHidden?: boolean         // keep mounted but visually hidden/disabled
 */
export function SliderFieldset({
  id,
  label,
  description,
  value,                 // controlled
  onChange,              // controlled
  min = 0,
  max = 100,
  step = 1,
  steps,                 // tick marks
  help,
  unit,
  showIf,
  resetOnHide,
  mountWhenHidden = true,
  className,
  ...props
}) {
  const { values, setValue } = useSettingsForm()
  const visible = useShowIf(showIf)
  const wasVisible = useRef(visible)

  const ctxValue = id ? values?.[id] : undefined
  const isControlled = value !== undefined
  const current = isControlled ? value : ctxValue

  const numOrDefault = (v, fallback) =>
    typeof v === 'number' && Number.isFinite(v) ? v : fallback

  // Slider needs a number; if empty string/undefined, render the knob at min
  const sliderValue = numOrDefault(current, min)

  // Reset when hidden
  useEffect(() => {
    if (wasVisible.current && !visible && resetOnHide !== undefined && id) {
      setValue(id, resetOnHide === true ? undefined : resetOnHide)
    }
    wasVisible.current = visible
  }, [visible, resetOnHide, id, setValue])

  if (!mountWhenHidden && showIf && !visible) return null
  const disabledAll = !visible && mountWhenHidden

  const clamp = (n) => Math.max(min, Math.min(max, n))

  const write = (next) => {
    if (!isControlled && id) setValue(id, next)
    onChange?.(next)
  }

  const handleSlider = ([val]) => {
    const clamped = clamp(typeof val === 'number' ? val : min)
    write(clamped)
  }

  const handleInputChange = (e) => {
    let raw = e.target.value
    if (raw === '') {
      // keep input empty; slider will still render at min
      write('')
      return
    }
    const num = Number(raw)
    if (!Number.isNaN(num)) {
      write(clamp(num))
    }
  }

  const ariaValueText = useMemo(() => {
    const n = numOrDefault(current, sliderValue)
    return unit ? `${n} ${unit}` : String(n)
  }, [current, sliderValue, unit])

  return (
    <Field
      hidden={showIf && !visible}
      aria-hidden={showIf && !visible}
      className={className}
      {...props}
    >
      {label && (
        <Label htmlFor={id}>
          {label}
          <HelpModal label={label} help={help} />
        </Label>
      )}
      {description && <Description>{description}</Description>}

      <div className="flex items-center gap-3 mt-2 max-w-lg">
        <div className="flex-1">
          <RadixSlider.Root
            className="relative flex w-full touch-none select-none items-center h-6"
            min={min}
            max={max}
            step={step}
            value={[sliderValue]}
            onValueChange={handleSlider}
            id={id}
            aria-label={label}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={numOrDefault(current, sliderValue)}
            aria-valuetext={ariaValueText}
            disabled={disabledAll}
          >
            <RadixSlider.Track className="bg-gray-200 relative grow rounded-full h-2 dark:bg-neutral-800">
              <RadixSlider.Range className="absolute bg-indigo-600 rounded-full h-full dark:bg-indigo-500" />
            </RadixSlider.Track>
            <RadixSlider.Thumb
              className="block size-5 rounded-full bg-white border-2 border-indigo-600 shadow transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-600 disabled:opacity-50 dark:bg-neutral-900 dark:border-indigo-500"
              aria-label="Slider Thumb"
            />
          </RadixSlider.Root>

          {/* Tick marks */}
          {Array.isArray(steps) && steps.length > 0 && (
            <div className="relative mt-2 select-none">
              {steps.map((s) => {
                const leftPct = ((s.value - min) / (max - min)) * 100
                return (
                  <div
                    key={s.value}
                    className="absolute top-0 -translate-x-1/2 text-xs text-gray-500 dark:text-neutral-400"
                    style={{ left: `${leftPct}%` }}
                  >
                    <div className="w-0.5 h-2 bg-gray-300 mx-auto mb-0.5 dark:bg-neutral-700" />
                    <div className="whitespace-nowrap">{s.label ?? s.value}</div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={current ?? ''} // show '' when undefined
          onChange={handleInputChange}
          disabled={disabledAll}
          className="border rounded p-1 w-20 text-right dark:bg-neutral-900 dark:text-white dark:border-neutral-700"
          style={{ minWidth: 0 }}
          aria-label={`${label || 'Value'} input`}
        />
        {unit ? (
          <span className="text-xs text-gray-500 ml-1 dark:text-neutral-400">{unit}</span>
        ) : null}
      </div>
    </Field>
  )
}