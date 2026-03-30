/**
 * Stat Cards Components
 * 
 * Components for displaying key performance indicators (KPIs) and metrics.
 * Includes trend indicators, comparisons, and grid layouts.
 */
import React from 'react'
import clsx from 'clsx'

/**
 * StatCard - Single metric display with optional trend
 * 
 * @param {Object} props
 * @param {string} props.title - Card title/label
 * @param {string|number} props.value - The main value to display
 * @param {React.ReactNode} props.icon - Optional icon
 * @param {string} props.iconColor - Icon background color class
 * @param {number} props.trend - Trend percentage (positive or negative)
 * @param {string} props.trendLabel - Label for trend (e.g., "vs last month")
 * @param {boolean} props.trendInverted - Whether a negative trend is good (e.g., for errors)
 * @param {string} props.description - Additional description text
 * @param {boolean} props.loading - Show loading skeleton
 * @param {string} props.className - Additional CSS classes
 */
export function StatCard({
  title,
  value,
  icon,
  iconColor = 'bg-indigo-500',
  trend,
  trendLabel = 'vs last period',
  trendInverted = false,
  description,
  loading = false,
  className,
}) {
  const trendIsPositive = trendInverted ? trend < 0 : trend > 0
  const trendIsNegative = trendInverted ? trend > 0 : trend < 0

  if (loading) {
    return (
      <div className={clsx('rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-900', className)}>
        <div className="animate-pulse">
          <div className="mb-2 h-4 w-24 rounded bg-neutral-200 dark:bg-neutral-700" />
          <div className="h-8 w-32 rounded bg-neutral-200 dark:bg-neutral-700" />
        </div>
      </div>
    )
  }

  return (
    <div className={clsx('rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-900', className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
            {title}
          </p>
          <p className="mt-1 text-2xl font-bold text-neutral-900 dark:text-white">
            {value}
          </p>
          
          {/* Trend indicator */}
          {typeof trend === 'number' && (
            <div className="mt-2 flex items-center gap-1">
              <span
                className={clsx(
                  'inline-flex items-center text-sm font-medium',
                  trendIsPositive && 'text-green-600 dark:text-green-400',
                  trendIsNegative && 'text-red-600 dark:text-red-400',
                  !trendIsPositive && !trendIsNegative && 'text-neutral-500 dark:text-neutral-400'
                )}
              >
                {trend > 0 ? (
                  <TrendUpIcon className="mr-0.5 h-4 w-4" />
                ) : trend < 0 ? (
                  <TrendDownIcon className="mr-0.5 h-4 w-4" />
                ) : null}
                {Math.abs(trend)}%
              </span>
              <span className="text-sm text-neutral-500 dark:text-neutral-400">
                {trendLabel}
              </span>
            </div>
          )}
          
          {description && (
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {description}
            </p>
          )}
        </div>
        
        {icon && (
          <div className={clsx('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white', iconColor)}>
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * StatCardGrid - Grid layout for multiple stat cards
 */
export function StatCardGrid({ children, columns = 4, className }) {
  return (
    <div
      className={clsx(
        'grid gap-4',
        columns === 2 && 'grid-cols-1 sm:grid-cols-2',
        columns === 3 && 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
        columns === 4 && 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
        className
      )}
    >
      {children}
    </div>
  )
}

/**
 * ComparisonCard - Card showing before/after or comparison values
 */
export function ComparisonCard({
  title,
  currentValue,
  currentLabel = 'Current',
  previousValue,
  previousLabel = 'Previous',
  icon,
  iconColor = 'bg-indigo-500',
  className,
}) {
  const diff = currentValue - previousValue
  const percentChange = previousValue !== 0 
    ? ((diff / previousValue) * 100).toFixed(1) 
    : 0

  return (
    <div className={clsx('rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-900', className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
            {title}
          </p>
          <div className="mt-2 flex items-baseline gap-4">
            <div>
              <p className="text-2xl font-bold text-neutral-900 dark:text-white">
                {currentValue}
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {currentLabel}
              </p>
            </div>
            <div className="text-neutral-300 dark:text-neutral-600">→</div>
            <div>
              <p className="text-lg font-medium text-neutral-500 dark:text-neutral-400">
                {previousValue}
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {previousLabel}
              </p>
            </div>
          </div>
          <p className={clsx(
            'mt-2 text-sm font-medium',
            diff > 0 && 'text-green-600 dark:text-green-400',
            diff < 0 && 'text-red-600 dark:text-red-400',
            diff === 0 && 'text-neutral-500 dark:text-neutral-400'
          )}>
            {diff > 0 ? '+' : ''}{diff} ({percentChange}%)
          </p>
        </div>
        
        {icon && (
          <div className={clsx('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white', iconColor)}>
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}

// Simple trend icons
function TrendUpIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  )
}

function TrendDownIcon({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
    </svg>
  )
}

export default StatCard

