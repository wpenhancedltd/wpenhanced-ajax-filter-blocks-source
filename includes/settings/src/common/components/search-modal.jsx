import { Dialog, DialogActions, DialogBody, DialogDescription, DialogTitle } from '@/common/components/dialog'
import { Field, Label } from '@/common/components/fieldset'
import { Input } from '@/common/components/input'
import { Button } from '@/common/components/button'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import Typesense from 'typesense'
import { createSettingsSearcher, collectSettingsDocs } from '@/common/search/settings-mini'
import { getRegistry } from '@/registry'
import { BookOpen, Settings as SettingsIcon, ExternalLink } from 'lucide-react'

/**
 * Get plugin display info (label, color) from registry or fallback
 */
function getPluginBadgeInfo(pluginSlug) {
  if (!pluginSlug) return { label: 'Settings', color: '#7c3aed' }
  
  try {
    const organization = 
      (typeof window !== 'undefined' && window.diviEngineSettingsObject?.organization) || 
      'divi-engine'
    const registry = getRegistry(organization)
    const plugin = registry.getPlugin(pluginSlug)
    
    if (plugin) {
      return { 
        label: plugin.label, 
        color: plugin.color || '#7c3aed' 
      }
    }
  } catch (e) {
    // Fallback
  }
  
  // Fallback: convert slug to title case
  const label = pluginSlug
    .replace(/^divi-/, '')
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
  
  return { label, color: '#7c3aed' }
}

/**
 * Plugin label component - colored text instead of badge
 */
function PluginBadge({ pluginSlug, className = '' }) {
  const { label, color } = getPluginBadgeInfo(pluginSlug)
  
  return (
    <span 
      className={`font-medium ${className}`}
      style={{ color }}
    >
      {label}
    </span>
  )
}

function normalizeBaseUrl(raw) {
  try {
    if (!raw) return ''
    const u = new URL(raw, raw.startsWith('http') ? undefined : window.location.origin)
    // strip hash + query
    u.hash = ''
    u.search = ''
    // normalize trailing slash + index.html
    let p = u.pathname.replace(/\/index\.html?$/i, '/')
    if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1)
    return `${u.protocol}//${u.host}${p}`
  } catch {
    return String(raw).split('#')[0].split('?')[0].replace(/\/index\.html?$/i, '/').replace(/\/$/, '')
  }
}

/** Find the nearest ancestor that wraps the whole setting (label + description + control). */
function findSettingWrapper(el) {
  if (!el?.parentElement) return el
  let wrap = el.parentElement
  while (wrap) {
    if (wrap.querySelector('label, [data-slot="label"]')) return wrap
    wrap = wrap.parentElement
  }
  return el
}

export function SearchModal({ open, onClose }) {
  const inputRef = useRef(null)
  const [q, setQ] = useState('')
  const [results, setResults] = useState([])   // merged: settings + docs
  const [loading, setLoading] = useState(false)
  const [active, setActive] = useState(0)

  // Build settings MiniSearch - rebuild when modal opens to pick up newly registered plugins
  const settingsSearcher = useMemo(() => {
    // Re-collect docs each time modal opens to include runtime-registered plugins
    return createSettingsSearcher(collectSettingsDocs())
  }, [open])

  // Build Typesense clients for all configured collections
  const tsClients = useMemo(() => {
    const configs = typeof window !== 'undefined' ? window.diviEngineSettingsObject?.typesenseConfigs : null
    if (!Array.isArray(configs) || configs.length === 0) return []
    
    return configs.map(cfg => {
      if (!cfg?.searchOnlyApiKey || !cfg?.nodes?.length || !cfg?.collection) return null
      const client = new Typesense.Client({
        nodes: cfg.nodes,
        apiKey: cfg.searchOnlyApiKey,
        connectionTimeoutSeconds: 5,
      })
      return { client, collection: cfg.collection, filterBy: cfg.filterBy || null }
    }).filter(Boolean)
  }, [])

  // Focus & reset on open/close
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 30)
    } else {
      setQ('')
      setResults([])
      setActive(0)
    }
  }, [open])

  // Debounced unified search
  useEffect(() => {
    if (!open) return
    const t = setTimeout(async () => {
      if (!q.trim()) { setResults([]); return }
      setLoading(true)
      try {
        // 1) settings (local)
        const settings = settingsSearcher.search(q).slice(0, 6).map(r => ({ ...r, source: 'settings' }))

        // 2) docs (typesense) — search all collections in parallel and dedupe by page URL
        let docs = []
        if (tsClients.length > 0) {
          try {
            const searchPromises = tsClients.map(async (ts) => {
              try {
                const params = {
                  q,
                  query_by: 'hierarchy.lvl1,hierarchy.lvl2,hierarchy.lvl3,content',
                  per_page: 32,
                  highlight_full_fields: 'content,hierarchy.lvl1,hierarchy.lvl2,hierarchy.lvl3',
                  num_typos: 2,
                  typo_tokens_threshold: 1,
                  exhaustive_search: false,
                }
                if (ts.filterBy) params.filter_by = ts.filterBy

                const res = await ts.client.collections(ts.collection).documents().search(params)
                // Include collection name with each hit for plugin badge
                const hits = Array.isArray(res?.hits) ? res.hits : []
                return hits.map(hit => ({ ...hit, _collection: ts.collection }))
              } catch (err) {
                return []
              }
            })

            const allResults = await Promise.all(searchPromises)
            const rawHits = allResults.flat()

            // Map hits -> UI shape
            const mapped = rawHits.map(hit => {
              const doc = hit.document || {}
              const highs = hit.highlights || hit.highlight || []
              const hierarchy = doc.hierarchy || {}

              // title from highlighted hierarchy or fallback
              let titleHL = ''
              if (Array.isArray(highs)) {
                const hTitle = highs.find(hh => String(hh.field || '').startsWith('hierarchy.lvl'))
                titleHL = hTitle?.snippet || ''
              } else if (highs && typeof highs === 'object') {
                const k = Object.keys(highs).find(k => k.startsWith('hierarchy.lvl'))
                titleHL = k ? highs[k]?.snippet || '' : ''
              }
              const title = titleHL || hierarchy.lvl1 || hierarchy.lvl2 || hierarchy.lvl0 || doc.url

              // snippet from highlighted content
              let snippet = ''
              if (Array.isArray(highs)) {
                const hSnippet = highs.find(hh => hh.field === 'content')
                snippet = hSnippet?.snippet || ''
              } else if (highs && typeof highs === 'object') {
                snippet = highs.content?.snippet || ''
              }

              const baseUrl = normalizeBaseUrl(doc.url || doc.url_without_anchor || '')
              return {
                source: 'docs',
                title,
                url: doc.url,
                section: hierarchy.lvl0 || '',
                snippet,
                score: hit.text_match || 0,
                _id: baseUrl,
                _baseUrl: baseUrl,
                pluginSlug: hit._collection || '', // For plugin badge
              }
            })

            // Dedupe: keep highest score per page
            const bestByUrl = new Map()
            for (const m of mapped) {
              if (!m._baseUrl) continue
              const prev = bestByUrl.get(m._baseUrl)
              if (!prev || (m.score || 0) > (prev.score || 0)) bestByUrl.set(m._baseUrl, m)
            }
            docs = Array.from(bestByUrl.values())
              .sort((a, b) => (b.score || 0) - (a.score || 0))
              .slice(0, 8)
          } catch (err) {
            // console.warn('Typesense search failed', err)
          }
        }

        // Merge (settings first, then docs)
        setResults([...settings, ...docs])
        setActive(0)
      } finally {
        setLoading(false)
      }
    }, 160)
    return () => clearTimeout(t)
  }, [q, open, settingsSearcher, tsClients])

  // Keyboard nav
  useEffect(() => {
    if (!open) return
    function onKey(e) {
      if (e.key === 'Escape') return onClose()
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActive(a => Math.min(a + 1, Math.max(results.length - 1, 0)))
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActive(a => Math.max(a - 1, 0))
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        const item = results[active]
        if (item) handleGo(item)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, results, active, onClose])

  function handleGo(item, evt) {
    // Support middle-click / Ctrl/Cmd+Click for new tab
    const wantsNewTab = evt?.button === 1 || evt?.ctrlKey || evt?.metaKey

    if (item.source === 'docs') {
      if (item?.url) {
        window.open(item.url, '_blank', 'noopener,noreferrer')
        inputRef.current?.focus?.() // keep modal open and focused
      }
      return
    }

    // settings: navigate and scroll (modal will close). Use navigateHash when provided (e.g. #plugin/settings/section).
    const hash = item.navigateHash ?? `#${item.pageKey}${item.sectionKey ? `/${item.sectionKey}` : ''}`
    window.location.hash = hash
    onClose()
    setTimeout(() => {
      try {
        if (!item.fieldId) return
        const id = String(item.fieldId)
        const esc = window.CSS && CSS.escape ? CSS.escape(id) : id.replace(/["\\.#\[\]:]/g, '\\$&')
        const el = document.getElementById(id) || document.querySelector(`[id="${esc}"]`)
        if (!el) return
        // Prefer the wrapper that contains both label and control (whole setting), not just the input/select
        const wrap = findSettingWrapper(el)
        if (wrap?.scrollIntoView) wrap.scrollIntoView({ behavior: 'smooth', block: 'center' })
        el?.focus?.()
        // Temporary blue border highlight around whole setting (class removed after animation)
        if (wrap?.classList) {
          wrap.classList.add('settings-search-highlight')
          const t = setTimeout(() => {
            wrap.classList.remove('settings-search-highlight')
          }, 2200)
          if (wrap._searchHighlightTimeout) clearTimeout(wrap._searchHighlightTimeout)
          wrap._searchHighlightTimeout = t
        }
      } catch (_) {}
    }, 80)
  }

  return (
    <Dialog open={open} onClose={onClose} className="p-4">
      <DialogTitle>Search</DialogTitle>
      <DialogDescription>
        Search settings and documentation. Press <kbd>Esc</kbd> to close.
      </DialogDescription>

      <DialogBody>
        <Field>
          <Label htmlFor="search-input">Search</Label>
          <Input
            id="search-input"
            ref={inputRef}
            placeholder="Search settings or docs…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoFocus
          />
        </Field>

        {/* Results */}
        <div className="mt-3 -mx-2 max-h-80 overflow-auto">
          {loading && <div className="px-2 py-2 text-sm text-neutral-500">Searching…</div>}

          {!loading && q.trim() && results.length === 0 && (
            <div className="px-2 py-2 text-sm text-neutral-500">No results.</div>
          )}

          {!loading && results.length > 0 && (
            <ul role="listbox" aria-label="Search results" className="space-y-1 px-1">
              {results.map((r, i) => {
                const isActive = i === active
                const isDocs = r.source === 'docs'
                return (
                  <li
                    key={r._id || r.url}
                    role="option"
                    aria-selected={isActive}
                    onMouseEnter={() => setActive(i)}
                    onMouseDown={(e) => { if (r.source === 'docs') handleGo(r, e) }} // supports middle-click
                    onClick={(e) => handleGo(r, e)}
                    className={`cursor-pointer rounded-md px-2 py-2 ${isActive ? 'bg-neutral-100 dark:bg-neutral-800' : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/60'}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">
                        {isDocs ? <BookOpen className="size-4" /> : <SettingsIcon className="size-4" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        {isDocs ? (
                          <>
                            <div className="truncate text-sm font-medium dark:text-neutral-100" dangerouslySetInnerHTML={{ __html: r.title }} />
                            <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                              <PluginBadge pluginSlug={r.pluginSlug} />
                              <span>•</span>
                              <span className="truncate">Docs{r.section ? ` • ${r.section}` : ''}</span>
                            </div>
                            {!!r.snippet && (
                              <div className="mt-1 line-clamp-2 text-xs text-neutral-600 dark:text-neutral-400" dangerouslySetInnerHTML={{ __html: r.snippet }} />
                            )}
                          </>
                        ) : (
                          <>
                            <div className="truncate text-sm font-medium dark:text-neutral-100">{r.label}</div>
                            <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                              <PluginBadge pluginSlug={r.pluginSlug || r.pageKey} />
                              <span>•</span>
                              <span className="truncate">
                                {r.sectionKey || 'Settings'}{r.fieldId ? ` • #${r.fieldId}` : ''}
                              </span>
                            </div>
                            {!!r.help && (
                              <div className="mt-1 line-clamp-2 text-xs text-neutral-600 dark:text-neutral-400">{r.help}</div>
                            )}
                          </>
                        )}
                      </div>
                      {isDocs && (
                        <div className="shrink-0 self-center text-neutral-400 dark:text-neutral-500">
                          <ExternalLink className="size-3.5" />
                        </div>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </DialogBody>

      <DialogActions>
        <div className="text-xs text-neutral-500 mr-auto">
          <kbd className="rounded border px-1">↑</kbd>/<kbd className="rounded border px-1">↓</kbd> to navigate ·{' '}
          <kbd className="rounded border px-1">Enter</kbd> to open
        </div>
        <Button className="cursor-pointer" plain onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  )
}
