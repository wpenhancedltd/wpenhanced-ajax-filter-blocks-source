import MiniSearch, { Options as MiniSearchOptions } from 'minisearch'
import { getRegistry } from '../../registry'

export type SettingDoc = {
  _id: string
  pageKey: string
  sectionKey?: string
  pluginSlug?: string
  label: string
  help?: string
  keywords?: string[]
  fieldId?: string
  /** Optional full hash for navigation (e.g. #plugin/settings/section). When set, search modal uses this instead of #pageKey/sectionKey. */
  navigateHash?: string
}

export type SettingHit = SettingDoc & { score: number; path: string }

function pathToSlug(path: string) {
  const parts = path.split('/')
  const file = parts.pop() || ''
  const maybeDir = parts.pop() || ''
  const isIndex = /^index\.(jsx|tsx)$/i.test(file)
  return isIndex ? maybeDir : file.replace(/\.(jsx|tsx)$/i, '')
}

function isBodycommerceHubSearchDisabled(win: Window & Record<string, unknown>) {
  const obj = win.diviEngineSettingsObject as { bodycommerceHubEnabled?: boolean } | undefined
  return obj?.bodycommerceHubEnabled === false
}

function skipBodycommerceDocsWhenClassic(
  win: Window & Record<string, unknown>,
  payload: { pageKey?: string; pluginSlug?: string },
) {
  if (!isBodycommerceHubSearchDisabled(win)) return false
  if (payload.pageKey === 'divi-bodycommerce' || payload.pageKey === 'divi-bodycommerce-mods') return true
  if (payload.pluginSlug === 'divi-bodycommerce' || payload.pluginSlug === 'divi-bodycommerce-mods') return true
  return false
}

export function collectSettingsDocs(): SettingDoc[] {
  const docs: SettingDoc[] = []
  const seenIds = new Set<string>()
  
  // 1. Collect from bundled pages (via import.meta.glob)
  const pageModules = import.meta.glob('../../specific/pages/**/*.{jsx,tsx}', { eager: true }) as Record<string, any>
  const win = typeof window !== 'undefined' ? (window as Window & Record<string, unknown>) : null
  for (const [path, mod] of Object.entries(pageModules)) {
    const pageKey = pathToSlug(path)
    const arr: any[] | undefined = mod?.settingsIndex || mod?.SETTINGS_INDEX
    if (!Array.isArray(arr)) continue
    for (const item of arr) {
      const _id = `${pageKey}:${item.sectionKey || ''}:${item.fieldId || item.label}`
      if (seenIds.has(_id)) continue
      if (win && skipBodycommerceDocsWhenClassic(win, { pageKey, pluginSlug: item.pluginSlug })) continue
      seenIds.add(_id)
      docs.push({
        _id,
        pageKey,
        sectionKey: item.sectionKey,
        pluginSlug: item.pluginSlug,
        label: item.label,
        help: item.help,
        keywords: item.keywords,
        fieldId: item.fieldId,
        navigateHash: item.navigateHash,
      })
    }
  }
  
  // 2. Collect from registry (external plugins registered at runtime)
  try {
    const organization = 
      (typeof window !== 'undefined' && (window as any).diviEngineSettingsObject?.organization) || 
      'divi-engine'
    const registry = getRegistry(organization)
    const registryIndexes = registry.getAllSettingsIndexes()
    
    for (const item of registryIndexes) {
      const pageKey = item.pluginSlug || 'unknown'
      const _id = `${pageKey}:${item.sectionKey || ''}:${item.fieldId || item.label}`
      if (seenIds.has(_id)) continue
      if (typeof window !== 'undefined' && skipBodycommerceDocsWhenClassic(window as Window & Record<string, unknown>, { pageKey, pluginSlug: item.pluginSlug })) continue
      seenIds.add(_id)
      docs.push({
        _id,
        pageKey,
        sectionKey: item.sectionKey,
        pluginSlug: item.pluginSlug,
        label: item.label,
        help: item.help,
        keywords: item.keywords,
        fieldId: item.fieldId,
        navigateHash: item.navigateHash,
      })
    }
  } catch (e) {
    // Registry not available, skip
  }
  
  return docs
}

export function createSettingsSearcher(initial?: SettingDoc[]) {
  const options: MiniSearchOptions<SettingDoc> = {
    idField: '_id', // important
    fields: ['label', 'help', 'keywords', 'fieldId'],
    storeFields: ['_id', 'pageKey', 'sectionKey', 'pluginSlug', 'label', 'help', 'keywords', 'fieldId', 'navigateHash'],
    searchOptions: { prefix: true, fuzzy: 0.2, boost: { label: 4, fieldId: 3, help: 2, keywords: 1 } },
  }

  const ms = new MiniSearch<SettingDoc>(options)
  const docs = initial ?? collectSettingsDocs()
  if (docs.length) ms.addAll(docs)

  function search(q: string): SettingHit[] {
    if (!q?.trim()) return []
    const matches = ms.search(q) as (SettingDoc & { id: string; score: number })[]
    return matches.map((m) => {
      const path = m.navigateHash ?? `#${m.pageKey}${m.sectionKey ? `/${m.sectionKey}` : ''}`
      return { ...m, score: m.score ?? 0, path, navigateHash: m.navigateHash }
    })
  }

  return { search, count: () => ms.documentCount, docs }
}
