import React, { useMemo } from 'react'
import { ChevronDown } from 'lucide-react'

function classNames(...classes) {
  return classes.filter(Boolean).join(' ')
}

/**
 * Tabs component
 * @param {Object[]} tabs - Array of tab objects: { name, href, current }
 * @param {function} onTabChange - Optional callback when tab changes (tabName, tabObj)
 * @param {string} value - Optional controlled value (tab name or value)
 * @param {function} setValue - Optional controlled setter for value
 */
export function Tabs({ tabs, onTabChange, value, setValue }) {
  // Support controlled or uncontrolled state
  const currentTab = useMemo(
    () =>
      value
        ? tabs.find(tab => tab.value === value || tab.name === value) || tabs[0]
        : tabs.find(tab => tab.current) || tabs[0],
    [tabs, value]
  )

  function handleSelect(e) {
    const selectedName = e.target.value
    const selectedTab = tabs.find(tab => tab.name === selectedName || tab.value === selectedName)
    if (setValue) setValue(selectedTab?.value || selectedTab?.name)
    if (onTabChange) onTabChange(selectedName, selectedTab)
    else if (selectedTab && selectedTab.href) window.location.href = selectedTab.href
  }

  function handleClick(tab) {
    if (setValue) setValue(tab.value || tab.name)
    if (onTabChange) onTabChange(tab.name, tab)
    else if (tab.href) window.location.href = tab.href
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:hidden">
        <select
          value={currentTab.value || currentTab.name}
          aria-label="Select a tab"
          className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white py-2 pl-3 pr-8 text-base text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600"
          onChange={handleSelect}
        >
          {tabs.map(tab => (
            <option key={tab.value || tab.name} value={tab.value || tab.name}>
              {tab.name}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end fill-gray-500"
        />
      </div>
      <div className="hidden sm:block">
        <nav aria-label="Tabs" className="flex space-x-8 border-b border-neutral-200 dark:border-neutral-700">
          {tabs.map(tab => {
            const isActive = (value
              ? (tab.value || tab.name) === (currentTab.value || currentTab.name)
              : tab.current)
            const Icon = tab.icon
            return (
              <button
                key={tab.value || tab.name}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                className={classNames(
                  isActive
                    ? 'border-indigo-500 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                    : 'border-transparent text-neutral-500 hover:border-neutral-300 hover:text-neutral-700 dark:text-neutral-400 dark:hover:border-neutral-600 dark:hover:text-neutral-200',
                  '-mb-px border-b-2 px-1 py-4 text-sm font-medium transition-colors inline-flex items-center gap-2'
                )}
                onClick={() => handleClick(tab)}
              >
                {Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />}
                {tab.name}
              </button>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
