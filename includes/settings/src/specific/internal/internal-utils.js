const DEFAULT_PRODUCT_WOO_FIELDS = ['sku', 'price'];

export function profileEffectiveWooFields(profile) {
  if (profile?.post_type !== 'product') {
    return [];
  }
  if (Array.isArray(profile?.woo_fields)) {
    return profile.woo_fields.filter((key) => key === 'sku' || key === 'price');
  }
  return [...DEFAULT_PRODUCT_WOO_FIELDS];
}

function normalizeEnabled(profile) {
  return {
    ...profile,
    enabled: profile.enabled !== false && profile.enabled !== 'off' && profile.enabled !== 0,
  };
}

/**
 * Whether the site has explicitly saved internal index profiles (including an empty list).
 */
export function isInternalProfilesConfigured(values) {
  if (values?.daf_internal_index_profiles_configured) {
    return true;
  }
  const stored = values?.daf_internal_index_profiles;
  return Array.isArray(stored) && stored.length > 0;
}

/**
 * Saved profiles only (may be empty when configured).
 */
export function getSavedInternalProfiles(values) {
  const stored = values?.daf_internal_index_profiles;
  if (!Array.isArray(stored)) {
    return [];
  }
  return stored.map((p) => normalizeEnabled(p));
}

/**
 * Build profile rows from legacy flat internal index settings.
 */
export function migrateLegacyInternalProfiles(values) {
  const postTypes = Array.isArray(values?.daf_catalog_internal_post_types)
    ? values.daf_catalog_internal_post_types
    : ['product', 'post'];
  const allTax = Array.isArray(values?.daf_catalog_internal_taxonomies)
    ? values.daf_catalog_internal_taxonomies
    : ['product_cat', 'product_tag', 'category', 'post_tag'];
  const metaText = values?.daf_catalog_internal_meta_keys || '';
  const metaKeys =
    typeof metaText === 'string'
      ? metaText
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean)
      : Array.isArray(metaText)
        ? metaText
        : [];

  const profiles = [];

  if (postTypes.includes('product')) {
    profiles.push({
      id: 'product',
      post_type: 'product',
      taxonomies: allTax.filter(
        (t) => t === 'product_cat' || t === 'product_tag' || t.startsWith('pa_')
      ),
      meta_keys: metaKeys,
      woo_fields: [...DEFAULT_PRODUCT_WOO_FIELDS],
      enabled: true,
    });
  }

  if (postTypes.includes('post')) {
    profiles.push({
      id: 'post',
      post_type: 'post',
      taxonomies: allTax.filter((t) => t === 'category' || t === 'post_tag'),
      meta_keys: metaKeys,
      enabled: true,
    });
  }

  postTypes.forEach((pt) => {
    if (pt === 'product' || pt === 'post') return;
    profiles.push({
      id: pt,
      post_type: pt,
      taxonomies: [],
      meta_keys: metaKeys,
      enabled: true,
    });
  });

  return profiles;
}

/**
 * Normalize profiles from settings (migrate legacy flat arrays when not configured).
 */
export function normalizeInternalProfiles(values) {
  if (isInternalProfilesConfigured(values)) {
    const stored = values?.daf_internal_index_profiles;
    if (!Array.isArray(stored)) {
      return [];
    }
    return stored.map((p) => normalizeProfile(p));
  }
  return migrateLegacyInternalProfiles(values).map((p) => normalizeProfile(p));
}

/**
 * Suggested defaults from legacy flat fields (not saved until user adds or saves).
 */
export function inferSuggestedInternalProfiles(values) {
  return migrateLegacyInternalProfiles(values).map((p) => normalizeProfile(p));
}

/**
 * Profiles used for rebuild scope: saved when configured, otherwise suggestions.
 */
export function resolveInternalProfiles(values) {
  if (isInternalProfilesConfigured(values)) {
    return getSavedInternalProfiles(values);
  }
  return inferSuggestedInternalProfiles(values);
}

export function normalizeProfile(profile) {
  const postType = profile?.post_type || '';
  const normalized = {
    id: profile?.id || postType,
    post_type: postType,
    taxonomies: Array.isArray(profile?.taxonomies) ? profile.taxonomies : [],
    meta_keys: Array.isArray(profile?.meta_keys) ? profile.meta_keys : [],
    enabled: profile?.enabled !== false && profile?.enabled !== 'off',
  };
  if (postType === 'product') {
    normalized.woo_fields = profileEffectiveWooFields(profile);
  }
  return normalized;
}

/**
 * Flat legacy fields derived from profiles (for PHP indexer backward compat on save).
 */
export function internalLegacyFieldsFromProfiles(profiles) {
  const enabled = (profiles || []).filter((p) => p.enabled !== false);
  const postTypes = enabled.map((p) => p.post_type).filter(Boolean);
  const taxonomies = [];
  const metaKeys = [];
  enabled.forEach((p) => {
    if (Array.isArray(p.taxonomies)) {
      taxonomies.push(...p.taxonomies);
    }
    if (Array.isArray(p.meta_keys)) {
      metaKeys.push(...p.meta_keys);
    }
  });
  return {
    daf_catalog_internal_post_types: [...new Set(postTypes)],
    daf_catalog_internal_taxonomies: [...new Set(taxonomies)],
    daf_catalog_internal_meta_keys: [...new Set(metaKeys)].join('\n'),
  };
}

export { parseMetaKeysText, metaKeysToText } from '../catalog/catalog-options';
