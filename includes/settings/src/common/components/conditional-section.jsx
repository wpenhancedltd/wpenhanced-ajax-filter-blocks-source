import React from 'react'
import { useShowIf } from '@/common/helpers/useShowIf'

/**
 * Conditionally renders children based on showIf condition.
 * Use this to wrap section headers and descriptions that should hide
 * along with their associated conditional fields.
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - Content to conditionally render
 * @param {Object|Function|Array} props.showIf - Condition to evaluate (same format as fieldset showIf)
 * @param {string} [props.as='div'] - Wrapper element type, use 'fragment' for no wrapper
 */
export function ConditionalSection({ children, showIf, as = 'div' }) {
  const visible = useShowIf(showIf)
  
  if (!visible) return null
  
  // Use fragment if specified (no wrapper element)
  if (as === 'fragment') {
    return <>{children}</>
  }
  
  const Component = as
  return <Component>{children}</Component>
}

/**
 * Conditionally renders a horizontal divider based on showIf condition.
 * Use this to replace <hr> elements that should hide along with conditional sections.
 * 
 * @param {Object} props
 * @param {Object|Function|Array} props.showIf - Condition to evaluate (same format as fieldset showIf)
 */
export function ConditionalDivider({ showIf }) {
  const visible = useShowIf(showIf)
  
  if (!visible) return null
  
  return <hr className="border-t border-neutral-200 dark:border-neutral-700 my-8" />
}

