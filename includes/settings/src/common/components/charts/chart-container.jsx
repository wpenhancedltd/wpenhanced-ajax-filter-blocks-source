/**
 * Chart Container Component
 * 
 * A wrapper component for charts that provides:
 * - Consistent layout and styling
 * - Loading state with skeleton
 * - Empty state handling
 * - Optional title and description
 * - Toolbar slot for actions (refresh, export, etc.)
 */
import React from 'react'
import clsx from 'clsx'

/**
 * ChartContainer - Base wrapper for all charts
 */
export function ChartContainer({
  title,
  description,
  loading = false,
  empty = false,
  emptyMessage = 'No data available',
  emptyIcon,
  height = 300,
  className,
  toolbar,
  children,
}) {
  return (
    <div className={clsx('rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-900', className)}>
      {/* Header */}
      {(title || toolbar) && (
        <div className="mb-4 flex items-start justify-between">
          <div>
            {title && (
              <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                {title}
              </h3>
            )}
            {description && (
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                {description}
              </p>
            )}
          </div>
          {toolbar && <div className="flex items-center gap-2">{toolbar}</div>}
        </div>
      )}

      {/* Chart Area */}
      <div style={{ height }} className="relative overflow-hidden">
        {loading ? (
          <ChartSkeleton />
        ) : empty ? (
          <EmptyState message={emptyMessage} icon={emptyIcon} />
        ) : (
          children
        )}
      </div>
    </div>
  )
}

/**
 * ChartSkeleton - Loading state placeholder
 */
function ChartSkeleton() {
  return (
    <div className="flex h-full w-full items-end justify-around gap-2 p-4">
      {[40, 65, 45, 80, 55, 70, 35, 60].map((h, i) => (
        <div
          key={i}
          className="w-full animate-pulse rounded-t bg-neutral-200 dark:bg-neutral-700"
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
  )
}

/**
 * EmptyState - Shown when there's no data
 */
function EmptyState({ message, icon }) {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      {icon && <div className="mb-2 text-neutral-400 dark:text-neutral-500">{icon}</div>}
      <p className="text-sm text-neutral-500 dark:text-neutral-400">{message}</p>
    </div>
  )
}

/**
 * ChartToolbar - Container for chart action buttons
 */
export function ChartToolbar({ children }) {
  return <div className="flex items-center gap-2">{children}</div>
}

/**
 * ChartToolbarButton - Action button for chart toolbar
 */
export function ChartToolbarButton({
  icon,
  label,
  onClick,
  active = false,
  disabled = false,
  className,
  ...props
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors',
        active
          ? 'bg-blue-600 text-white dark:bg-blue-500 dark:text-white'
          : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700',
        disabled && 'cursor-not-allowed opacity-50',
        className
      )}
      title={label}
      {...props}
    >
      {icon}
      {label && <span className="hidden sm:inline">{label}</span>}
    </button>
  )
}

export default ChartContainer

