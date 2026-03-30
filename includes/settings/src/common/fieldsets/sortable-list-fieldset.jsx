// common/fieldsets/sortable-list-fieldset.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Field, Label, Description } from '@/common/components/fieldset'
import { HelpModal } from '@/common/components/help-modal'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  arrayMove,
  verticalListSortingStrategy,
  rectSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useShowIf } from '@/common/helpers/useShowIf'

/**
 * SortableListFieldset (context-aware)
 *
 * Props:
 * - id?: string                                 // key in form context (recommended)
 * - label?: string
 * - description?: string
 * - options?: Array<string | {label, value}>    // source of items + labels
 * - value?: string[]                             // controlled order (values)
 * - onChange?: (order: string[]) => void         // controlled handler
 * - help?: string
 * - disabled?: boolean
 * - cols?: number (default 1)                    // >1 auto-uses grid sorting strategy
 * - showIf?: rule | (values)=>boolean
 * - resetOnHide?: true | string[]                // true => undefined; array => set that when hidden
 * - mountWhenHidden?: boolean                    // keep mounted but visually hidden/disabled
 * - className?: string
 */
export function SortableListFieldset({
  id,
  label,
  description,
  options,
  value,             // controlled
  onChange,          // controlled
  help,
  disabled,
  cols = 1,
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

  // Build ids + labels from options
  const { optionIds, labelsMap } = useMemo(() => {
    const ids = []
    const map = {}
    if (Array.isArray(options)) {
      options.forEach((opt) => {
        if (typeof opt === 'string') {
          ids.push(opt)
          map[opt] = opt
        } else if (opt && (opt.value ?? opt.label) != null) {
          const v = String(opt.value ?? opt.label)
          ids.push(v)
          map[v] = opt.label ?? String(v)
        }
      })
    }
    return { optionIds: ids, labelsMap: map }
  }, [options])

  // Current order source
  const rawOrder = isControlled ? value : (hasId ? ctxValue : undefined)

  // Local order only when not using context and not controlled
  const [localOrder, setLocalOrder] = useState(() => (optionIds.length ? optionIds : []))

  // Whenever options change, merge with current to retain user order and include new items
  const mergedOrder = useMemo(() => {
    const base = Array.isArray(rawOrder) ? rawOrder : localOrder
    return mergeOrder(base, optionIds)
  }, [rawOrder, localOrder, optionIds])

  // Keep local order in sync with options (uncontrolled, no context)
  useEffect(() => {
    if (!isControlled && !hasId) {
      setLocalOrder(mergedOrder)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [optionIds.join('|')]) // re-run when options set changes

  // Reset when hiding (if requested)
  useEffect(() => {
    if (wasVisible.current && !visible && resetOnHide !== undefined) {
      const next = resetOnHide === true ? undefined : (Array.isArray(resetOnHide) ? resetOnHide : [])
      if (hasId) setValue(id, next)
      else if (!isControlled) setLocalOrder(Array.isArray(next) ? next : [])
    }
    wasVisible.current = visible
  }, [visible, resetOnHide, hasId, id, setValue, isControlled])

  if (!mountWhenHidden && showIf && !visible) return null
  const disabledAll = !!disabled || (!visible && mountWhenHidden)

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  )

  // Choose sorting strategy (grid if cols > 1)
  const strategy = cols > 1 ? rectSortingStrategy : verticalListSortingStrategy

  const currentOrder = mergedOrder // the list we render

  const setCurrentOrder = (nextArr) => {
    // Only keep ids that exist in options
    const filtered = nextArr.filter((id) => optionIds.includes(id))
    if (isControlled) {
      onChange?.(filtered)
    } else if (hasId) {
      setValue(id, filtered)
    } else {
      setLocalOrder(filtered)
      onChange?.(filtered)
    }
  }

  function handleDragEnd(event) {
    if (disabledAll) return
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = currentOrder.indexOf(active.id)
    const newIndex = currentOrder.indexOf(over.id)
    if (oldIndex !== -1 && newIndex !== -1) {
      setCurrentOrder(arrayMove(currentOrder, oldIndex, newIndex))
    }
  }

  return (
    <Field
      className={className}
      hidden={showIf && !visible}
      aria-hidden={showIf && !visible}
      {...props}
    >
      {label && (
        <Label>
          {label}
          <HelpModal label={label} help={help} />
        </Label>
      )}
      {description && <Description>{description}</Description>}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={currentOrder} strategy={strategy}>
          <div
            className="gap-3"
            style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {currentOrder.map((itemId) => (
              <SortableItem
                key={itemId}
                id={itemId}
                label={labelsMap[itemId] || String(itemId)}
                disabled={disabledAll}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="text-xs text-gray-400 dark:text-neutral-400 mt-2">
        Drag &amp; drop to reorder.
      </div>
    </Field>
  )
}

/* ---------- item ---------- */

function SortableItem({ id, label, disabled }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : undefined,
    opacity: isDragging ? 0.7 : 1,
    cursor: disabled ? 'not-allowed' : 'grab',
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="max-w-lg flex border border-gray-200 p-4 rounded-md bg-gray-50 items-center mb-1 dark:border-neutral-700 dark:bg-neutral-900"
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
    >
      <span className="block text-sm font-medium text-gray-900 dark:text-white">
        {label}
      </span>
      <span
        className="ml-auto text-gray-300 dark:text-neutral-500 cursor-move"
        aria-label="Drag handle"
      >
        ☰
      </span>
    </div>
  )
}

/* ---------- helpers ---------- */

/** Merge a stored order with the available option ids:
 *  - keep the relative order of ids present in `order`
 *  - append any new ids from `ids` that aren't in `order`
 *  - drop any ids from `order` that no longer exist in `ids`
 */
function mergeOrder(order, ids) {
  const base = Array.isArray(order) ? order : []
  const setIds = new Set(ids)
  const filtered = base.filter((id) => setIds.has(id))
  const missing = ids.filter((id) => !filtered.includes(id))
  return [...filtered, ...missing]
}