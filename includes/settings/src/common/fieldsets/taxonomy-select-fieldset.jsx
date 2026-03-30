// common/fieldsets/taxonomy-select-fieldset.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Field, Label, Description } from '@/common/components/fieldset'
import { HelpModal } from '@/common/components/help-modal'
import { Combobox, ComboboxLabel, ComboboxOption } from '@/common/components/combobox'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useShowIf } from '@/common/helpers/useShowIf'

const PAGE_SIZE = 100

// cache terms per taxonomy for this session
const taxonomyCache = new Map()

/**
 * TaxonomySelectFieldset (context-aware)
 *
 * Props:
 * - id?: string                     // key for form context (recommended)
 * - label?: string
 * - description?: string
 * - taxonomy?: string               // e.g. 'category', 'product_cat'
 * - terms?: Array<{ id, name, slug }>
 * - value?: number|string           // id or slug (controlled)
 * - onChange?: (idOrSlug) => void   // controlled
 * - help?: string
 * - showIf?: rule | (values)=>boolean
 * - resetOnHide?: true | number | string // true => undefined; other => set when hidden
 * - mountWhenHidden?: boolean
 */
export function TaxonomySelectFieldset({
  id,
  label,
  description,
  taxonomy,
  terms,
  value,
  onChange,
  help,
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
  const current = isControlled ? value : ctxValue

  const [fetchedTerms, setFetchedTerms] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const options = useMemo(() => {
    if (Array.isArray(terms)) return terms
    return fetchedTerms
  }, [terms, fetchedTerms])

  const selectId = id || `${taxonomy || 'taxonomy'}-select`

  // WP base (handles subdirectory installs)
  const getWpBase = () => {
    if (typeof window === 'undefined') return ''
    return window.location.origin + window.location.pathname.replace(/\/wp-admin.*/, '')
  }

  // Fetch taxonomy terms if `terms` not provided
  useEffect(() => {
    let abort = new AbortController()

    async function run() {
      if (Array.isArray(terms)) {
        setFetchedTerms(terms)
        return
      }
      if (!taxonomy) return

      setError(null)

      // try cache
      const cached = taxonomyCache.get(taxonomy)
      if (cached) {
        setFetchedTerms(cached)
        return
      }

      setLoading(true)
      try {
        const base = getWpBase()
        // Categories use `/categories`, other taxonomies map directly (e.g., product_cat)
        const taxPath = taxonomy === 'category' ? 'categories' : encodeURIComponent(taxonomy)
        const endpoint = `${base}/wp-json/wp/v2/${taxPath}?per_page=${PAGE_SIZE}&hide_empty=false`

        let all = []
        let page = 1
        let totalPages = 1

        while (true) {
          const url = `${endpoint}&page=${page}`
          const res = await fetch(url, { signal: abort.signal })
          if (!res.ok) throw new Error(`Failed to fetch taxonomy terms from ${url}`)
          const tp = parseInt(res.headers.get('X-WP-TotalPages') || '1', 10)
          totalPages = Number.isFinite(tp) ? tp : 1
          const data = await res.json()
          all = all.concat(data)

          if (page >= totalPages) break
          page += 1
        }

        // dedupe + sort by name
        const seen = new Set()
        const unique = []
        for (const t of all) {
          if (!seen.has(t.id)) {
            seen.add(t.id)
            unique.push(t)
          }
        }
        unique.sort((a, b) => (a?.name || '').localeCompare(b?.name || '', undefined, { sensitivity: 'base' }))

        taxonomyCache.set(taxonomy, unique)
        setFetchedTerms(unique)
      } catch (e) {
        if (e.name !== 'AbortError') {
          setError(e.message || 'Failed to load terms')
          setFetchedTerms([])
        }
      } finally {
        setLoading(false)
      }
    }

    run()
    return () => abort.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taxonomy, terms])

  // Selected term (match id or slug; tolerate string/number)
  const selectedTerm = useMemo(() => {
    if (!current) return null
    return (
      options.find(
        (t) =>
          t?.id === current ||
          t?.slug === current ||
          t?.id?.toString() === String(current) ||
          t?.slug?.toString() === String(current)
      ) || null
    )
  }, [options, current])

  // Edit URL in wp-admin
  const editUrl = useMemo(() => {
    if (!selectedTerm || !taxonomy) return null
    const base = getWpBase()
    return `${base}/wp-admin/term.php?taxonomy=${encodeURIComponent(taxonomy)}&tag_ID=${selectedTerm.id}`
  }, [selectedTerm, taxonomy])

  // Reset when hidden (if requested)
  useEffect(() => {
    if (wasVisible.current && !visible && resetOnHide !== undefined) {
      const next = resetOnHide === true ? undefined : resetOnHide
      if (hasId) setValue(id, next)
      else if (!isControlled) onChange?.(next)
    }
    wasVisible.current = visible
  }, [visible, resetOnHide, hasId, id, setValue, isControlled, onChange])

  if (!mountWhenHidden && showIf && !visible) return null
  const disabledAll = !visible && mountWhenHidden

  const writeValue = (val) => {
    if (!isControlled && hasId) setValue(id, val)
    onChange?.(val)
  }

  return (
    <Field
      hidden={showIf && !visible}
      aria-hidden={showIf && !visible}
      className={className}
      {...props}
    >
      <div className="flex items-center gap-2 mb-2">
        {label && (
          <Label htmlFor={selectId}>
            {label}
            <HelpModal label={label} help={help} />
          </Label>
        )}
      </div>

      {description && <Description>{description}</Description>}

      <div className="flex gap-2 items-center">
        <div className="flex-1">
          <Combobox
            as="div"
            id={selectId}
            name={taxonomy}
            options={options}
            displayValue={(term) => term?.name || ''}
            value={selectedTerm}
            onChange={(term) => writeValue(term?.id ?? term?.slug ?? '')}
            placeholder={loading ? 'Loading…' : 'Search…'}
            disabled={disabledAll || loading || options.length === 0}
          >
            {(term) => (
              <ComboboxOption key={term.id || term.slug} value={term}>
                <ComboboxLabel>{term?.name || '(no name)'}</ComboboxLabel>
              </ComboboxOption>
            )}
          </Combobox>
        </div>

        {selectedTerm && editUrl && (
          <a
            href={editUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-3 py-1.5 rounded bg-neutral-200 text-neutral-900 text-xs font-semibold hover:bg-indigo-600 hover:text-white transition dark:bg-neutral-800 dark:text-white dark:hover:bg-indigo-700"
            title="Edit term"
            style={{ whiteSpace: 'nowrap' }}
          >
            Edit
          </a>
        )}
      </div>

      {loading && <div className="text-xs text-gray-500 mt-2">Loading…</div>}
      {error && <div className="text-xs text-red-500 mt-2">{error}</div>}
      {!loading && !error && (
        <div className="text-xs text-gray-400 mt-2">{options.length} terms loaded.</div>
      )}
    </Field>
  )
}