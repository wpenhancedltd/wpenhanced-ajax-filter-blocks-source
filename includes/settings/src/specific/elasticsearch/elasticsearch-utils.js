export const REST_BASE =
  typeof window !== 'undefined' && window.diviEngineApiSettings?.restUrl
    ? window.diviEngineApiSettings.restUrl.replace(/\/?$/, '/')
    : '/wp-json/';

export const REST_NONCE =
  typeof window !== 'undefined' && window.diviEngineApiSettings?.nonce
    ? window.diviEngineApiSettings.nonce
    : '';

export function defaultIndexName(postType) {
  const slug = String(postType || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
  return slug ? `daf_${slug.replace(/-/g, '_')}` : 'daf_catalog';
}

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

export function isElasticsearchProfilesConfigured(values) {
  if (values?.daf_elasticsearch_profiles_configured) {
    return true;
  }
  const stored = values?.daf_elasticsearch_profiles;
  return Array.isArray(stored) && stored.length > 0;
}

export function getSavedElasticsearchProfiles(values) {
  const stored = values?.daf_elasticsearch_profiles;
  if (!Array.isArray(stored)) {
    return [];
  }
  return stored.map((p) => normalizeEnabled(p));
}

export function inferSuggestedElasticsearchProfiles(values) {
  const postTypes = Array.isArray(values?.daf_catalog_internal_post_types)
    ? values.daf_catalog_internal_post_types
    : ['product', 'post'];
  const allTax = Array.isArray(values?.daf_catalog_internal_taxonomies)
    ? values.daf_catalog_internal_taxonomies
    : ['product_cat', 'product_tag', 'category', 'post_tag'];
  const profiles = [];

  if (postTypes.includes('product')) {
    profiles.push({
      id: 'product',
      post_type: 'product',
      index: 'daf_products',
      taxonomies: allTax.filter(
        (t) => t === 'product_cat' || t === 'product_tag' || t.startsWith('pa_')
      ),
      meta_keys: [],
      woo_fields: [...DEFAULT_PRODUCT_WOO_FIELDS],
      enabled: true,
    });
  }

  if (postTypes.includes('post')) {
    profiles.push({
      id: 'post',
      post_type: 'post',
      index: 'daf_posts',
      taxonomies: allTax.filter((t) => t === 'category' || t === 'post_tag'),
      meta_keys: [],
      enabled: true,
    });
  }

  postTypes.forEach((pt) => {
    if (pt === 'product' || pt === 'post') return;
    profiles.push({
      id: pt,
      post_type: pt,
      index: defaultIndexName(pt),
      taxonomies: [],
      meta_keys: [],
      enabled: true,
    });
  });

  return profiles;
}

export function resolveElasticsearchProfiles(values) {
  if (isElasticsearchProfilesConfigured(values)) {
    return getSavedElasticsearchProfiles(values);
  }
  return inferSuggestedElasticsearchProfiles(values);
}

export function elasticsearchSettingsPayload(values) {
  return {
    daf_elasticsearch_host: values.daf_elasticsearch_host,
    daf_elasticsearch_port: values.daf_elasticsearch_port,
    daf_elasticsearch_protocol: values.daf_elasticsearch_protocol,
    daf_elasticsearch_username: values.daf_elasticsearch_username,
    daf_elasticsearch_password: values.daf_elasticsearch_password,
    daf_elasticsearch_index_prefix: values.daf_elasticsearch_index_prefix,
    daf_elasticsearch_enabled: values.daf_elasticsearch_enabled,
    daf_elasticsearch_fallback_wp: values.daf_elasticsearch_fallback_wp,
    daf_elasticsearch_profiles: values.daf_elasticsearch_profiles || [],
    daf_elasticsearch_profiles_configured: !!values.daf_elasticsearch_profiles_configured,
    daf_catalog_internal_post_types: values.daf_catalog_internal_post_types,
    daf_catalog_internal_taxonomies: values.daf_catalog_internal_taxonomies,
  };
}

export function normalizeProfile(profile) {
  const postType = profile?.post_type || '';
  const index =
    profile?.index ||
    profile?.collection ||
    defaultIndexName(postType);
  const normalized = {
    id: profile?.id || postType,
    post_type: postType,
    index,
    taxonomies: Array.isArray(profile?.taxonomies) ? profile.taxonomies : [],
    meta_keys: Array.isArray(profile?.meta_keys) ? profile.meta_keys : [],
    enabled: profile?.enabled !== false && profile?.enabled !== 'off',
  };
  if (postType === 'product') {
    normalized.woo_fields = profileEffectiveWooFields(profile);
  }
  return normalized;
}

export function parseMetaKeysText(text) {
  if (!text || typeof text !== 'string') return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}
