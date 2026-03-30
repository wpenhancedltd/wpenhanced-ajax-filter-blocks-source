// common/fieldsets/select-fieldset.jsx
import React, { useId, useRef, useEffect } from 'react'
import { HelpModal } from '@/common/components/help-modal'
import { Field, Label, Description } from '@/common/components/fieldset'
import { Select } from '@/common/components/select'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useShowIf } from '@/common/helpers/useShowIf'

export function SelectFieldset({
  label,
  description,
  options,
  value,              // optional controlled value
  onChange,           // optional controlled handler
  help,
  name,
  id,
  showIf,             // optional: rule object/function
  resetOnHide,        // optional: true => undefined, or concrete default (e.g., "none")
  mountWhenHidden = true,    // optional: keep mounted but hidden/disabled
  className,
  ...props
}) {
  const autoId = useId()
  const selectId =
    id ||
    `${name || (label ? label.replace(/\s+/g, '-').toLowerCase() : 'select')}-select-${autoId}`

  const visible = useShowIf(showIf)
  const wasVisible = useRef(visible)

  const { values, setValue } = useSettingsForm()

  // Determine current value:
  // - Prefer controlled `value` prop
  // - Else use form context value at `id`
  // - Else empty string
  const ctxValue = id ? values?.[id] : undefined
  const isControlled = value !== undefined
  const currentValue = isControlled ? value : (ctxValue ?? '')

  // When visibility flips from true -> false, optionally reset value
  useEffect(() => {
    if (wasVisible.current && !visible && resetOnHide !== undefined && id) {
      setValue(id, resetOnHide === true ? undefined : resetOnHide)
    }
    wasVisible.current = visible
  }, [visible, resetOnHide, id, setValue])

  if (!mountWhenHidden && !visible) return null

  const handleChange = (e) => {
    const next = e.target.value
    // Only write to context if we're not in a controlled mode and we have an id
    if (!isControlled && id) setValue(id, next)
    onChange?.(next)
  }

  return (
    <Field hidden={!visible} aria-hidden={!visible}>
      <div className="flex items-center gap-2">
        {label && (
          <Label htmlFor={selectId}>
            {label}
            <HelpModal label={label} help={help} />
          </Label>
        )}
      </div>

      {description && <Description>{description}</Description>}

      <Select
        id={selectId}
        name={name}
        value={currentValue}
        onChange={handleChange}
        disabled={!visible && mountWhenHidden}
        className={className}
        {...props}
      >
        {options?.map((opt) => (
          <option
            key={(opt.value ?? opt.label).toString()}
            value={opt.value ?? opt.label}
            disabled={opt.disabled}
          >
            {opt.label}
          </option>
        ))}
      </Select>
    </Field>
  )
}