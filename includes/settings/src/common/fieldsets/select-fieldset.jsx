// common/fieldsets/select-fieldset.jsx
import React, { useId, useRef, useEffect } from 'react'
import { HelpModal } from '@/common/components/help-modal'
import { Field, Label } from '@/common/components/fieldset'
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
  defaultValue,       // Classic `std` when saved value is empty (e.g. position "right")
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
  const optionValues = React.useMemo(
    () => new Set(options.map((opt) => String(opt.value ?? opt.label))),
    [options],
  )

  const rawValue = isControlled ? value : ctxValue
  let currentValue =
    rawValue != null && String(rawValue).trim() !== ''
      ? String(rawValue)
      : defaultValue != null && String(defaultValue).trim() !== ''
        ? String(defaultValue)
        : ''

  if (currentValue && !optionValues.has(currentValue) && defaultValue != null && String(defaultValue).trim() !== '') {
    currentValue = String(defaultValue)
  }

  // Correct legacy bad values (e.g. 0 from absint) so save uses Classic std like "fade".
  useEffect(() => {
    if (!id || isControlled || defaultValue == null || String(defaultValue).trim() === '') {
      return
    }
    const str = rawValue != null ? String(rawValue).trim() : ''
    const fallback = String(defaultValue)
    if (!str || !optionValues.has(str)) {
      setValue(id, fallback)
    }
  }, [id, rawValue, defaultValue, optionValues, isControlled, setValue])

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
            <HelpModal label={label} help={help} description={description} />
          </Label>
        )}
      </div>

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