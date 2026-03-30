// common/fieldsets/button-fieldset.jsx
import React, { useState } from 'react'
import { Field, Label, Description } from '@/common/components/fieldset'
import { Button } from '@/common/components/button'
import { HelpModal } from '@/common/components/help-modal'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useShowIf } from '@/common/helpers/useShowIf'

/**
 * ButtonFieldset
 *
 * Props:
 * - label?: string
 * - description?: string
 * - help?: string
 * - showIf?: rule | (values)=>boolean
 * - mountWhenHidden?: boolean
 * - url?: string        // if provided (and no action), renders as <a>
 * - target?: string     // target for <a>
 * - action?: ({event, values, setValue}) => (void|Promise<any>) // takes precedence over url
 * - confirm?: string    // optional confirm() message before running action
 * - successMessage?: string
 * - errorMessage?: string
 * - disabled?: boolean
 * - className?: string
 * - children: ReactNode // button label
 * - ...buttonProps      // forwarded to <Button>
 */
export function ButtonFieldset({
  label,
  description,
  help,
  showIf,
  mountWhenHidden = true,
  url,
  target,
  action,
  confirm,
  successMessage,
  errorMessage,
  disabled,
  className,
  children,
  ...buttonProps
}) {
  const { values, setValue } = useSettingsForm()
  const visible = useShowIf(showIf)
  const [loading, setLoading] = useState(false)

  if (!mountWhenHidden && showIf && !visible) return null

  const handleAction = async (e) => {
    if (!action) return
    e.preventDefault()
    if (confirm && !window.confirm(confirm)) return
    try {
      setLoading(true)
      const res = await action({ event: e, values, setValue })
      if (successMessage) alert(successMessage)
      buttonProps.onActionSuccess?.(res)
    } catch (err) {
      console.error(err)
      alert(errorMessage || (err?.message ?? 'Something went wrong'))
      buttonProps.onActionError?.(err)
    } finally {
      setLoading(false)
    }
  }

  const computedDisabled = disabled || loading || (!visible && mountWhenHidden)

  // If there's a URL and no action, render a link
  if (url && !action) {
    return (
      <Field hidden={showIf && !visible} aria-hidden={showIf && !visible}>
        {label && <Label>{label}<HelpModal label={label} help={help} /></Label>}
        {description && <Description>{description}</Description>}
        <Button
          as="a"
          href={url}
          target={target || '_self'}
          className={className || 'bg-indigo-600 !text-white !px-4 !py-2 rounded cursor-pointer'}
          aria-busy={loading || undefined}
          aria-disabled={computedDisabled || undefined}
          {...buttonProps}
        >
          {children}
        </Button>
      </Field>
    )
  }

  // Otherwise, render an actionable button
  return (
    <Field hidden={showIf && !visible} aria-hidden={showIf && !visible}>
      {label && <Label>{label}<HelpModal label={label} help={help} /></Label>}
      {description && <Description>{description}</Description>}
      <Button
        type="button"
        onClick={action ? handleAction : buttonProps.onClick}
        disabled={computedDisabled}
        className={className || 'bg-indigo-600 !text-white !px-4 !py-2 rounded cursor-pointer'}
        aria-busy={loading || undefined}
        {...buttonProps}
      >
        {loading ? (
          <span className="inline-flex items-center gap-2">
            <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin" aria-hidden="true">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" opacity="0.25" />
              <path d="M4 12a8 8 0 0 1 8-8" stroke="currentColor" strokeWidth="4" fill="none" />
            </svg>
            {typeof children === 'string' ? 'Working…' : children}
          </span>
        ) : (
          children
        )}
      </Button>
    </Field>
  )
}