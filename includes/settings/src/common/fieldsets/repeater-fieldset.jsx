import React, { useCallback, useId, useRef } from 'react'
import clsx from 'clsx'
import { Fieldset, Legend } from '@/common/components/fieldset'

/** @param {{ variant?: 'primary' | 'danger'; className?: string; children: React.ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>} props */
function RepeaterActionButton({ variant = 'primary', className, children, ...props }) {
  return (
    <button
      type="button"
      className={clsx(
        'inline-flex cursor-pointer items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition',
        'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        'dark:focus:ring-offset-neutral-900',
        variant === 'danger'
          ? 'border border-red-200 bg-white text-red-700 hover:bg-red-50 dark:border-red-900/50 dark:bg-neutral-900 dark:text-red-400 dark:hover:bg-red-950/40'
          : 'bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

/**
 * Generic repeater: each item is one grouped block with add / remove.
 *
 * @template T
 * @param {{
 *   items: T[];
 *   onChange: (items: T[]) => void;
 *   createItem: () => T;
 *   renderItem: (ctx: {
 *     item: T;
 *     index: number;
 *     update: (patch: Partial<T>) => void;
 *     remove: () => void;
 *   }) => React.ReactNode;
 *   addLabel?: string;
 *   itemLegend?: (ctx: { item: T; index: number }) => string;
 *   removeLabel?: string;
 *   minItems?: number;
 *   className?: string;
 * }} props
 */
export function RepeaterFieldset({
  items,
  onChange,
  createItem,
  renderItem,
  addLabel = 'Add item',
  itemLegend = ({ index }) => `Item ${index + 1}`,
  removeLabel = 'Remove',
  minItems = 0,
  className,
}) {
  const baseId = useId()
  const rowKeysRef = useRef(/** @type {string[]} */ ([]))

  while (rowKeysRef.current.length < items.length) {
    rowKeysRef.current.push(`${baseId}-row-${rowKeysRef.current.length}-${Date.now()}`)
  }
  if (rowKeysRef.current.length > items.length) {
    rowKeysRef.current.splice(items.length)
  }

  const updateAt = useCallback(
    (index, patch) => {
      onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)))
    },
    [items, onChange],
  )

  const removeAt = useCallback(
    (index) => {
      if (items.length <= minItems) return
      rowKeysRef.current.splice(index, 1)
      onChange(items.filter((_, i) => i !== index))
    },
    [items, minItems, onChange],
  )

  const addItem = useCallback(() => {
    rowKeysRef.current.push(`${baseId}-row-${rowKeysRef.current.length}-${Date.now()}`)
    onChange([...items, createItem()])
  }, [baseId, createItem, items, onChange])

  return (
    <div className={className}>
      <div className="space-y-6" role="list">
        {items.map((item, index) => (
          <Fieldset
            key={rowKeysRef.current[index]}
            role="listitem"
            className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm dark:border-neutral-700 dark:bg-neutral-900/40"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 dark:border-neutral-800">
              <Legend className="!text-base font-semibold text-sky-600 dark:text-sky-400">
                {itemLegend({ item, index })}
              </Legend>
              {items.length > minItems && (
                <RepeaterActionButton variant="danger" onClick={() => removeAt(index)}>
                  {removeLabel}
                </RepeaterActionButton>
              )}
            </div>

            <div className="space-y-1 max-w-4xl [&_[data-slot=label]]:font-medium">
              {renderItem({
                item,
                index,
                update: (patch) => updateAt(index, patch),
                remove: () => removeAt(index),
              })}
            </div>
          </Fieldset>
        ))}
      </div>

      <RepeaterActionButton type="button" className="mt-4" onClick={addItem}>
        {addLabel}
      </RepeaterActionButton>
    </div>
  )
}
