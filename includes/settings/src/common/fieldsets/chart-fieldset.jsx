/**
 * Chart Fieldset Components
 * 
 * Fieldset wrappers for integrating charts into settings forms.
 * Provides consistent layout and data fetching patterns.
 */
import React from 'react'
import clsx from 'clsx'

/**
 * ChartFieldset - Container for charts in settings forms
 * 
 * Provides consistent spacing and styling for charts within settings pages.
 * Unlike other fieldsets, this doesn't manage form state - it's for display only.
 * 
 * @param {Object} props
 * @param {string} props.label - Section label/title
 * @param {string} props.description - Section description
 * @param {React.ReactNode} props.children - Chart component(s)
 * @param {string} props.className - Additional CSS classes
 */
export function ChartFieldset({
  label,
  description,
  children,
  className,
}) {
  return (
    <div className={clsx('space-y-4', className)}>
      {(label || description) && (
        <div>
          {label && (
            <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
              {label}
            </h3>
          )}
          {description && (
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {description}
            </p>
          )}
        </div>
      )}
      {children}
    </div>
  )
}

/**
 * ReportSection - Full-width section for reports/charts
 * 
 * Use this for dashboard-style layouts with multiple charts.
 */
export function ReportSection({
  title,
  description,
  actions,
  children,
  className,
}) {
  return (
    <section className={clsx('space-y-6', className)}>
      {(title || description || actions) && (
        <div className="flex items-start justify-between">
          <div>
            {title && (
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                {description}
              </p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  )
}

/**
 * ChartGrid - Grid layout for multiple charts
 */
export function ChartGrid({ children, columns = 2, className }) {
  return (
    <div
      className={clsx(
        'grid gap-6',
        columns === 1 && 'grid-cols-1',
        columns === 2 && 'grid-cols-1 lg:grid-cols-2',
        columns === 3 && 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
        className
      )}
    >
      {children}
    </div>
  )
}

export default ChartFieldset

