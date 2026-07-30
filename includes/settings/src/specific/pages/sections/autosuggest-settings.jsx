import React, { useCallback, useState } from 'react'
import { ToggleFieldset } from '@/common/fieldsets/toggle-fieldset'
import { TextareaFieldset } from '@/common/fieldsets/textarea-fieldset'
import { useSettingsForm } from '@/common/helpers/settings-form-context'
import { Button } from '@/common/components/button'

const REST_BASE =
  (typeof window !== 'undefined' && window.diviEngineApiSettings?.restUrl)
    ? window.diviEngineApiSettings.restUrl.replace(/\/?$/, '/')
    : '/wp-json/'
const REST_NONCE =
  (typeof window !== 'undefined' && window.diviEngineApiSettings?.nonce) || ''

function isToggleOn(value) {
  return value === true || value === 1 || value === '1' || value === 'on'
}

export function AutosuggestSettings() {
  const { values } = useSettingsForm()
  const [rebuildMessage, setRebuildMessage] = useState('')
  const [rebuildBusy, setRebuildBusy] = useState(false)
  const autosuggestOn = isToggleOn(values?.autosuggest_index_enabled)

  const runAutosuggestRebuild = useCallback(async () => {
    setRebuildMessage('')
    setRebuildBusy(true)
    try {
      let offset = 0
      let total = 0
      let safety = 0
      while (safety < 5000) {
        safety += 1
        const response = await fetch(`${REST_BASE}de/v1/settings/divi-ajax-filter/autosuggest/rebuild`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-WP-Nonce': REST_NONCE,
          },
          credentials: 'same-origin',
          body: JSON.stringify({ offset, chunk: 150 }),
        })
        const payload = await response.json().catch(() => ({}))
        if (!response.ok) {
          throw new Error(payload?.message || payload?.code || 'Rebuild failed.')
        }
        total = Number(payload?.total_posts || total) || total
        offset = Number(payload?.next_offset || 0)
        setRebuildMessage(
          `Indexed ${Number(payload?.row_count || 0)} phrases${total ? ` (${Math.min(offset, total)}/${total})` : ''}…`
        )
        if (payload?.done) {
          setRebuildMessage(
            `Done. ${Number(payload?.row_count || 0)} phrases indexed${total ? ` from ${total} posts` : ''}.`
          )
          break
        }
      }
    } catch (err) {
      setRebuildMessage(err?.message || 'Rebuild failed.')
    } finally {
      setRebuildBusy(false)
    }
  }, [])

  return (
    <section className="space-y-6" id="auto-suggest">
      <h2 className="text-lg font-semibold dark:text-white">Auto suggest</h2>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        The search phrase index suggests terms while visitors type—such as product categories, tags, blog
        categories, and phrases you add below. When a catalog search engine is enabled (Elasticsearch, Typesense,
        Cloud, or the built-in index), Auto suggest also searches product and post titles and SKUs from that index.
        Use Divi Machine live search for the rich dropdown with images and prices. Turn phrase indexing on for
        category and curated chips, choose what to include, save settings, then rebuild the phrase index.
      </p>

      <ToggleFieldset
        id="autosuggest_index_enabled"
        label="Enable search phrase indexing"
        help="When on, the site maintains a lightweight phrase index for instant suggestions where Auto suggest is enabled on a Text Search field."
      />

      <ToggleFieldset
        id="autosuggest_index_product_categories"
        label="Include WooCommerce product categories"
        help="Adds published product category names to the phrase index."
        showIf={{ autosuggest_index_enabled: true }}
      />

      <ToggleFieldset
        id="autosuggest_index_product_tags"
        label="Include WooCommerce product tags"
        help="Adds published product tag names to the phrase index."
        showIf={{ autosuggest_index_enabled: true }}
      />

      <ToggleFieldset
        id="autosuggest_index_post_categories"
        label="Include blog categories"
        help="Adds published post category names to the phrase index."
        showIf={{ autosuggest_index_enabled: true }}
      />

      <TextareaFieldset
        id="autosuggest_curated_phrases"
        label="Popular search phrases (one per line)"
        help="Optional phrases visitors might search for. Rebuild the index after editing this list."
        showIf={{ autosuggest_index_enabled: true }}
      />

      {autosuggestOn && (
        <div className="flex flex-col gap-2 pt-2">
          <Button type="button" outline disabled={rebuildBusy} onClick={runAutosuggestRebuild}>
            {rebuildBusy ? 'Rebuilding…' : 'Rebuild search phrase index now'}
          </Button>
          {rebuildMessage ? (
            <p className="text-xs text-neutral-600 dark:text-neutral-400">{rebuildMessage}</p>
          ) : null}
        </div>
      )}
    </section>
  )
}
