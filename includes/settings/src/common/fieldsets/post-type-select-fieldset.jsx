// common/fieldsets/post-type-select-fieldset.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Field, Label } from '@/common/components/fieldset'
import { HelpModal } from '@/common/components/help-modal'
import { Combobox, ComboboxLabel, ComboboxOption } from '@/common/components/combobox'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { useShowIf } from '@/common/helpers/useShowIf'

const PAGE_SIZE = 100

// Shared cache and in-flight promises so multiple fields for the same postType use 1 request
const postCache = new Map()
const pendingByPostType = new Map()

/**
 * PostTypeSelectFieldset (context-aware)
 *
 * Props (compatible with your original):
 * - label?: string
 * - description?: string
 * - postType?: string ('post' | 'page' | 'product' | custom)  [default: 'post']
 * - value?: number|string   // id or slug (controlled)
 * - onChange?: (idOrSlug) => void
 * - help?: string
 * - id?: string             // key for form context (recommended)
 * - showIf?: rule | (values)=>boolean
 * - resetOnHide?: true | number | string  // true => undefined; other => set that value when hidden
 * - mountWhenHidden?: boolean             // keep mounted but hidden/disabled
 */
export function PostTypeSelectFieldset({
  label,
  description,
  postType = 'post',
  value,
  onChange,
  help,
  id,
  showIf,
  resetOnHide,
  mountWhenHidden = true,
  className,
  ...props
}) {
  const { values, setValue } = useSettingsForm()
  const visible = useShowIf(showIf)
  const wasVisible = useRef(visible)

  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Controlled vs uncontrolled
  const ctxValue = id ? values?.[id] : undefined
  const isControlled = value !== undefined
  const current = isControlled ? value : ctxValue

  const selectId = id || `${postType}-select`

  // Build WP site base (strip /wp-admin/...)
  const getWpBase = () => {
    if (typeof window === 'undefined') return ''
    return window.location.origin + window.location.pathname.replace(/\/wp-admin.*/, '')
  }

  // Fetch posts via AJAX only; one request per postType shared across all fields on the page
  useEffect(() => {
    let cancelled = false
    if (!postType) return
    setError(null)

    const fb =
      typeof window !== 'undefined'
        ? window.deSettingsPostListFallback || window.wpeSettingsPostListFallback
        : null
    if (!fb || !fb.url || !fb.action || !fb.nonce) {
      setError('Post list not configured')
      setPosts([])
      return
    }

    const cached = postCache.get(postType)
    if (cached) {
      setPosts(cached)
      return
    }

    async function fetchAllPages() {
      let all = []
      let page = 1
      let totalPages = 1
      const params = new URLSearchParams({
        action: fb.action,
        nonce: fb.nonce,
        post_type: postType,
        per_page: String(PAGE_SIZE),
      })
      do {
        params.set('page', String(page))
        const res = await fetch(`${fb.url}?${params}`, { credentials: 'same-origin' })
        const rawText = await res.text()
        let json = {}
        try {
          json = rawText ? JSON.parse(rawText) : {}
        } catch (_) {}
        const data = Array.isArray(json) ? json : (json.data || [])
        totalPages = parseInt(res.headers.get('X-WP-TotalPages') || '1', 10) || 1
        all = all.concat(data)
        page += 1
      } while (page <= totalPages)

      const seen = new Set()
      const unique = []
      for (const p of all) {
        if (!seen.has(p.id)) {
          unique.push(p)
          seen.add(p.id)
        }
      }
      unique.sort((a, b) =>
        (a?.title?.rendered || '').localeCompare(b?.title?.rendered || '', undefined, { sensitivity: 'base' })
      )
      return unique
    }

    let promise = pendingByPostType.get(postType)
    if (!promise) {
      promise = fetchAllPages()
      pendingByPostType.set(postType, promise)
    }

    setLoading(true)
    promise
      .then((list) => {
        if (cancelled) return
        postCache.set(postType, list)
        pendingByPostType.delete(postType)
        setPosts(list)
      })
      .catch((e) => {
        if (cancelled) return
        pendingByPostType.delete(postType)
        setError(e.message || 'Failed to load posts')
        setPosts([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [postType])

  // Select currently chosen post (match id or slug, tolerate string/number)
  const selectedPost = useMemo(() => {
    if (!current) return null
    return (
      posts.find(
        (p) =>
          p?.id === current ||
          p?.slug === current ||
          p?.id?.toString() === String(current) ||
          p?.slug?.toString() === String(current)
      ) || null
    )
  }, [posts, current])

  // Reset value when hiding (if requested)
  useEffect(() => {
    if (wasVisible.current && !visible && resetOnHide !== undefined && id) {
      setValue(id, resetOnHide === true ? undefined : resetOnHide)
    }
    wasVisible.current = visible
  }, [visible, resetOnHide, id, setValue])

  if (!mountWhenHidden && showIf && !visible) return null
  const disabledAll = !visible && mountWhenHidden

  // Build edit URL for WP admin
  const editUrl = useMemo(() => {
    if (!selectedPost) return null
    const base = getWpBase()
    return `${base}/wp-admin/post.php?post=${selectedPost.id}&action=edit`
  }, [selectedPost])

  const writeValue = (val) => {
    if (!isControlled && id) setValue(id, val)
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
            <HelpModal label={label} help={help} description={description} />
          </Label>
        )}
      </div>

      <div className="flex gap-2 items-center">
        <div className="flex-1">
          <Combobox
            as="div"
            id={selectId}
            name={postType}
            options={posts}
            displayValue={(post) => post?.title?.rendered || ''}
            value={selectedPost}
            onChange={(post) => writeValue(post?.id ?? post?.slug ?? '')}
            placeholder={loading ? 'Loading…' : 'Search…'}
            disabled={disabledAll || loading || posts.length === 0}
          >
            {(post) => (
              <ComboboxOption key={post.id || post.slug} value={post}>
                <ComboboxLabel>{post?.title?.rendered || '(no title)'}</ComboboxLabel>
              </ComboboxOption>
            )}
          </Combobox>
        </div>

        {selectedPost && editUrl && (
          <a
            href={editUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-3 py-1.5 rounded bg-neutral-200 text-neutral-900 text-xs font-semibold hover:bg-indigo-600 hover:text-white transition dark:bg-neutral-800 dark:text-white dark:hover:bg-indigo-700"
            title="Edit post"
            style={{ whiteSpace: 'nowrap' }}
          >
            Edit
          </a>
        )}
      </div>

      {loading && <div className="text-xs text-gray-500 mt-2">Loading…</div>}
      {error && <div className="text-xs text-red-500 mt-2">{error}</div>}
      {!loading && !error && (
        <div className="text-xs text-gray-400 mt-2">{posts.length} posts loaded.</div>
      )}
    </Field>
  )
}
