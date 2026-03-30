import React from 'react'

/**
 * GridSection
 * 
 * Props:
 * - columns: number (default 2)
 * - rows: number (optional)
 * - gap: number (default 6)
 * - className: string (optional)
 * - style: object (optional)
 * - children: ReactNode
 * 
 * Uses inline style for gridTemplateColumns to support dynamic columns.
 */
export function GridSection({ columns = 2, rows, gap = 6, className = '', style, children }) {
  return (
    <div
      className={`grid gap-${gap} ${className}`}
      style={{
        display: 'grid',
        gap: `1.5rem`, // gap-6 = 1.5rem
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        ...(rows ? { gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` } : {}),
        ...style,
      }}
    >
      {children}
    </div>
  )
}
