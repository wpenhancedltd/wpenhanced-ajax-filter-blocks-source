// settings-form-context.js
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

const SettingsFormContext = createContext(null)

export function SettingsFormProvider({ initialValues = {}, onChange, children, resetKey = 0 }) {
  const [values, setValues] = useState(initialValues)

  // Re-hydrate when parent loads saved data (e.g. checkout field edit screen).
  useEffect(() => {
    setValues(initialValues)
  }, [resetKey]) // eslint-disable-line react-hooks/exhaustive-deps -- initialValues intentionally tied to resetKey

  const setValue = (id, next) => {
    setValues(prev => {
      const v = typeof next === 'function' ? next(prev[id]) : next
      const out = setIn(prev, id, v) // supports dot-paths
      onChange?.(out)
      return out
    })
  }

  const api = useMemo(() => ({ values, setValue }), [values])
  return <SettingsFormContext.Provider value={api}>{children}</SettingsFormContext.Provider>
}

export function useSettingsForm() {
  const ctx = useContext(SettingsFormContext)
  if (!ctx) return { values: {}, setValue: () => {} }
  return ctx
}

/** helpers for nested paths like "cache.redis.host" */
function setIn(obj, path, value) {
  if (!path || !path.includes('.')) return { ...obj, [path]: value }
  const parts = path.split('.')
  const clone = { ...obj }
  let cur = clone
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i]
    cur[key] = { ...(cur[key] ?? {}) }
    cur = cur[key]
  }
  cur[parts[parts.length - 1]] = value
  return clone
}
