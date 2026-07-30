/**
 * Merge saved options with schema defaults.
 * Classic/Titan often store '' for untouched fields — keep meaningful `std` values from defaults.
 *
 * @param {Record<string, unknown>} defaults
 * @param {Record<string, unknown>|null|undefined} saved
 * @param {{ preserveDefaultOnKeys?: Set<string>|string[] }} [options]
 */
export function mergeSettingsWithSchemaDefaults(defaults, saved, options = {}) {
  const merged = { ...defaults }
  if (!saved || typeof saved !== 'object') {
    return merged
  }

  const preserveKeys = options.preserveDefaultOnKeys
    ? new Set(options.preserveDefaultOnKeys)
    : null

  for (const [key, val] of Object.entries(saved)) {
    if (
      (val === '' || val === null || val === undefined)
      && Object.prototype.hasOwnProperty.call(defaults, key)
      && defaults[key] !== ''
      && defaults[key] !== null
      && defaults[key] !== undefined
    ) {
      continue
    }
    if (
      preserveKeys?.has(key)
      && (val === '' || val === null || val === undefined || val === '0' || val === 0 || val === false)
    ) {
      continue
    }
    merged[key] = val
  }

  // PHP esc_* rejects null; coerce any remaining null scalars from legacy DB rows.
  for (const key of Object.keys(merged)) {
    if (merged[key] === null) {
      merged[key] = ''
    }
  }

  return merged
}
