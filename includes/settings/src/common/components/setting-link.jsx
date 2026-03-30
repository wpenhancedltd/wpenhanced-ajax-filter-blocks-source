import React from 'react'

/**
 * SettingLink - A component that creates a clickable link to scroll to another setting
 * 
 * Used to create cross-references between settings, allowing users to quickly
 * navigate to related settings when one setting references another.
 * 
 * Supports navigating to settings in hidden tabs - it will automatically switch
 * to the correct tab before scrolling.
 * 
 * @param {string} settingId - The ID of the setting to scroll to (e.g., 'my_setting_name')
 * @param {React.ReactNode} children - The text to display for the link
 * @param {string} className - Additional CSS classes
 * 
 * @example
 * // Link to a specific setting
 * <SettingLink settingId="somdn_include_archive_items">
 *   Allow Download on Shop Pages
 * </SettingLink>
 * 
 * @example
 * // Link to a section
 * <SettingLink settingId="newsletter">Newsletter page</SettingLink>
 */
export function SettingLink({ settingId, children, className = '' }) {
  const handleClick = (e) => {
    e.preventDefault()
    
    // Try to find the element by ID (the form control)
    const element = document.getElementById(settingId)
    
    if (element) {
      // Check if the element is in a hidden tab
      const tabPanel = element.closest('[data-tab]')
      if (tabPanel && tabPanel.classList.contains('hidden')) {
        // Get the tab value
        const tabValue = tabPanel.getAttribute('data-tab')
        
        // Find and click the corresponding tab button
        // Tabs component uses buttons with text matching the tab name
        const tabButtons = document.querySelectorAll('button[type="button"][aria-current]')
        
        // Also check for tabs without aria-current (inactive tabs)
        const allTabButtons = document.querySelectorAll('nav[aria-label="Tabs"] button')
        
        for (const btn of allTabButtons) {
          // Check if this button's text matches the tab value (case-insensitive)
          if (btn.textContent.toLowerCase() === tabValue.toLowerCase()) {
            btn.click()
            break
          }
        }
        
        // Wait for React to re-render, then scroll
        setTimeout(() => {
          scrollToElement(element)
        }, 50)
      } else {
        // Element is visible, scroll directly
        scrollToElement(element)
      }
    } else {
      // If no element found by ID, try to find a section with matching ID (for page navigation like 'newsletter')
      const section = document.querySelector(`section#${settingId}`)
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }
  
  const scrollToElement = (element) => {
    // Find the parent fieldset wrapper (the container with the label/description)
    let scrollTarget = element
    
    // Look for the closest fieldset-like wrapper (usually has the label)
    let parent = element.parentElement
    while (parent) {
      // Stop at section boundaries or tab panels
      if (parent.tagName === 'SECTION' || parent.hasAttribute('data-tab')) break
      
      // Look for a container that's likely a fieldset (has multiple children like label, description, input)
      if (parent.children.length >= 2) {
        scrollTarget = parent
      }
      
      parent = parent.parentElement
    }
    
    // Scroll to the fieldset wrapper
    scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'center' })
    
    // Add a highlight effect to the entire fieldset area
    scrollTarget.classList.add('ring-2', 'ring-blue-500', 'ring-offset-4', 'rounded-lg')
    scrollTarget.style.transition = 'box-shadow 0.3s ease-in-out'
    
    // Remove highlight after animation
    setTimeout(() => {
      scrollTarget.classList.remove('ring-2', 'ring-blue-500', 'ring-offset-4', 'rounded-lg')
    }, 2500)
  }
  
  return (
    <button
      type="button"
      onClick={handleClick}
      className={`text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 underline underline-offset-2 cursor-pointer ${className}`}
    >
      {children}
    </button>
  )
}
