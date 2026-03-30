// useShowIf.js
import { useMemo, useRef } from 'react'
import { useSettingsForm } from './settings-form-context'

const getIn = (obj, path) => {
  if (!path || !path.includes('.')) return obj?.[path]
  return path.split('.').reduce((acc, key) => acc?.[key], obj)
}

export function useShowIf(showIf) {
  const { values } = useSettingsForm()

  // We memoize based on the subset of values referenced by the rule
  const deps = useMemo(() => Array.from(extractDeps(showIf)), [showIf])
  const depSnapshot = JSON.stringify(deps.map(d => getIn(values, d)))

  return useMemo(() => evaluate(showIf, values), [showIf, depSnapshot])
}

/** Collect field ids referenced by the rule so we can memoize efficiently */
function extractDeps(rule, set = new Set()) {
  if (!rule) return set
  if (typeof rule === 'function') return set // can't know; assume it uses anything
  if (Array.isArray(rule)) {
    rule.forEach(r => extractDeps(r, set))
    return set
  }
  if (typeof rule === 'object') {
    if (rule.all || rule.any || rule.not) {
      if (rule.all) rule.all.forEach(r => extractDeps(r, set))
      if (rule.any) rule.any.forEach(r => extractDeps(r, set))
      if (rule.not) extractDeps(rule.not, set)
      return set
    }
    if (rule.field) {
      set.add(rule.field)
      return set
    }
    // simple AND object form
    Object.keys(rule).forEach(k => set.add(k))
    return set
  }
  return set
}

/** Evaluate rule recursively */
function evaluate(rule, values) {
  if (!rule) return true
  if (typeof rule === 'function') return !!rule(values)
  if (Array.isArray(rule)) return rule.every(r => evaluate(r, values)) // default AND

  if (typeof rule === 'object') {
    if (rule.all) return rule.all.every(r => evaluate(r, values))
    if (rule.any) return rule.any.some(r => evaluate(r, values))
    if (rule.not) return !evaluate(rule.not, values)

    // Comparison rule
    if (rule.field) {
      const v = getIn(values, rule.field)
      if ('eq' in rule) return v === rule.eq
      if ('ne' in rule) return v !== rule.ne
      if ('gt' in rule) return v > rule.gt
      if ('gte' in rule) return v >= rule.gte
      if ('lt' in rule) return v < rule.lt
      if ('lte' in rule) return v <= rule.lte
      if ('in' in rule) return (rule.in ?? []).includes(v)
      if (rule.truthy) return !!v
      if (rule.falsy) return !v
      if ('contains' in rule) {
        if (Array.isArray(v)) return v.includes(rule.contains)
        if (typeof v === 'string') return v.includes(String(rule.contains))
        return false
      }
      return !!v // default truthy
    }

    // Simple AND object: { fieldId: expected }
    return Object.entries(rule).every(([k, expected]) => {
      const v = getIn(values, k)
      if (Array.isArray(expected)) return expected.includes(v)
      
      // Handle boolean expected values with truthy/falsy comparison
      // This handles cases where DB stores 'on'/'' but showIf uses true/false
      if (expected === true) {
        return v === true || v === 'on' || v === 1 || v === '1'
      }
      if (expected === false) {
        return v === false || v === '' || v === 0 || v === '0' || v === null || v === undefined
      }
      
      return v === expected
    })
  }

  return !!rule
}
