/**
 * Date Range Picker Components
 * 
 * Components for selecting date ranges with presets and custom options.
 */
import React, { useState, useMemo } from 'react'
import clsx from 'clsx'
import {
  startOfDay,
  endOfDay,
  subDays,
  subWeeks,
  subMonths,
  subYears,
  startOfWeek,
  startOfMonth,
  startOfYear,
  format,
} from 'date-fns'

/**
 * DateRangePicker - Full featured date range picker with presets
 * 
 * @param {Object} props
 * @param {Object} props.value - Current range: { start: Date, end: Date }
 * @param {Function} props.onChange - Callback when range changes
 * @param {Array} props.presets - Custom presets array (optional)
 * @param {boolean} props.showCustom - Whether to show custom date inputs
 * @param {string} props.className - Additional CSS classes
 */
export function DateRangePicker({
  value = { start: subDays(new Date(), 30), end: new Date() },
  onChange,
  presets: customPresets,
  showCustom = true,
  className,
}) {
  const [isCustom, setIsCustom] = useState(false)
  const [customStart, setCustomStart] = useState(format(value.start, 'yyyy-MM-dd'))
  const [customEnd, setCustomEnd] = useState(format(value.end, 'yyyy-MM-dd'))

  const defaultPresets = useMemo(() => [
    {
      label: 'Today',
      getValue: () => ({
        start: startOfDay(new Date()),
        end: endOfDay(new Date()),
      }),
    },
    {
      label: 'Last 7 days',
      getValue: () => ({
        start: startOfDay(subDays(new Date(), 6)),
        end: endOfDay(new Date()),
      }),
    },
    {
      label: 'Last 30 days',
      getValue: () => ({
        start: startOfDay(subDays(new Date(), 29)),
        end: endOfDay(new Date()),
      }),
    },
    {
      label: 'This week',
      getValue: () => ({
        start: startOfWeek(new Date(), { weekStartsOn: 1 }),
        end: endOfDay(new Date()),
      }),
    },
    {
      label: 'This month',
      getValue: () => ({
        start: startOfMonth(new Date()),
        end: endOfDay(new Date()),
      }),
    },
    {
      label: 'Last month',
      getValue: () => ({
        start: startOfMonth(subMonths(new Date(), 1)),
        end: endOfDay(subDays(startOfMonth(new Date()), 1)),
      }),
    },
    {
      label: 'This year',
      getValue: () => ({
        start: startOfYear(new Date()),
        end: endOfDay(new Date()),
      }),
    },
    {
      label: 'Last year',
      getValue: () => ({
        start: startOfYear(subYears(new Date(), 1)),
        end: endOfDay(subDays(startOfYear(new Date()), 1)),
      }),
    },
    {
      label: 'All time',
      getValue: () => ({
        start: new Date(2000, 0, 1),
        end: endOfDay(new Date()),
      }),
    },
  ], [])

  const presets = customPresets || defaultPresets

  const handlePresetClick = (preset) => {
    setIsCustom(false)
    const range = preset.getValue()
    onChange?.(range)
  }

  const handleCustomApply = () => {
    const start = new Date(customStart)
    const end = new Date(customEnd)
    if (start <= end) {
      onChange?.({ start: startOfDay(start), end: endOfDay(end) })
    }
  }

  const currentLabel = useMemo(() => {
    if (!value.start || !value.end) return 'Select range'
    return `${format(value.start, 'MMM d, yyyy')} - ${format(value.end, 'MMM d, yyyy')}`
  }, [value])

  return (
    <div className={clsx('flex flex-wrap items-center gap-2', className)}>
      {/* Preset buttons */}
      <div className="flex flex-wrap gap-1">
        {presets.map((preset, index) => (
          <button
            key={index}
            type="button"
            onClick={() => handlePresetClick(preset)}
            className={clsx(
              'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              'bg-neutral-100 text-neutral-700 hover:bg-neutral-200',
              'dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'
            )}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Custom date inputs */}
      {showCustom && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-neutral-500 dark:text-neutral-400">or</span>
          <input
            type="date"
            value={customStart}
            onChange={(e) => {
              setCustomStart(e.target.value)
              setIsCustom(true)
            }}
            className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-sm text-neutral-900 dark:border-neutral-600 dark:bg-neutral-800 dark:text-white"
          />
          <span className="text-sm text-neutral-500 dark:text-neutral-400">to</span>
          <input
            type="date"
            value={customEnd}
            onChange={(e) => {
              setCustomEnd(e.target.value)
              setIsCustom(true)
            }}
            className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-sm text-neutral-900 dark:border-neutral-600 dark:bg-neutral-800 dark:text-white"
          />
          {isCustom && (
            <button
              type="button"
              onClick={handleCustomApply}
              className="rounded-md bg-indigo-600 px-3 py-1 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Apply
            </button>
          )}
        </div>
      )}

      {/* Current selection display */}
      <div className="ml-auto text-sm text-neutral-500 dark:text-neutral-400">
        {currentLabel}
      </div>
    </div>
  )
}

/**
 * SimpleDateRangePicker - Compact dropdown version
 */
export function SimpleDateRangePicker({
  value = { start: subDays(new Date(), 30), end: new Date() },
  onChange,
  className,
}) {
  const presets = [
    { label: 'Last 7 days', days: 7 },
    { label: 'Last 30 days', days: 30 },
    { label: 'Last 90 days', days: 90 },
    { label: 'Last year', days: 365 },
    { label: 'All time', days: 9999 },
  ]

  const handleChange = (days) => {
    onChange?.({
      start: startOfDay(subDays(new Date(), days - 1)),
      end: endOfDay(new Date()),
    })
  }

  // Find current selection
  const daysDiff = Math.ceil((value.end - value.start) / (1000 * 60 * 60 * 24)) + 1
  const currentPreset = presets.find(p => p.days === daysDiff) || presets[1]

  return (
    <select
      value={currentPreset.days}
      onChange={(e) => handleChange(parseInt(e.target.value))}
      className={clsx(
        'rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900',
        'dark:border-neutral-600 dark:bg-neutral-800 dark:text-white',
        className
      )}
    >
      {presets.map((preset) => (
        <option key={preset.days} value={preset.days}>
          {preset.label}
        </option>
      ))}
    </select>
  )
}

export default DateRangePicker

