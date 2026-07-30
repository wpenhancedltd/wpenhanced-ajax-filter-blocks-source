export const REST_BASE =

  typeof window !== 'undefined' && window.diviEngineApiSettings?.restUrl

    ? window.diviEngineApiSettings.restUrl.replace(/\/?$/, '/')

    : '/wp-json/';



export function getRestNonce() {
  return typeof window !== 'undefined' && window.diviEngineApiSettings?.nonce
    ? window.diviEngineApiSettings.nonce
    : '';
}

export const REST_NONCE = getRestNonce();



export function defaultCollectionName(postType) {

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



/**

 * Whether the site has explicitly saved Typesense profiles (including an empty list).

 */

export function isTypesenseProfilesConfigured(values) {

  if (values?.daf_typesense_profiles_configured) {

    return true;

  }

  const stored = values?.daf_typesense_profiles;

  return Array.isArray(stored) && stored.length > 0;

}



/**

 * Saved profiles only (may be empty when configured).

 */

export function getSavedTypesenseProfiles(values) {

  const stored = values?.daf_typesense_profiles;

  if (!Array.isArray(stored)) {

    return [];

  }

  return stored.map((p) => normalizeEnabled(p));

}



/**

 * Suggested defaults from internal index post types (not saved until user adds or saves).

 */

export function inferSuggestedTypesenseProfiles(values) {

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

      collection: 'daf_products',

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

      collection: 'daf_posts',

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

      collection: defaultCollectionName(pt),

      taxonomies: [],

      meta_keys: [],

      enabled: true,

    });

  });



  return profiles;

}



/**

 * Profiles used for setup/sync: saved when configured, otherwise suggestions.

 */

export function resolveTypesenseProfiles(values) {

  if (isTypesenseProfilesConfigured(values)) {

    return getSavedTypesenseProfiles(values);

  }

  return inferSuggestedTypesenseProfiles(values);

}



export function typesenseSettingsPayload(values) {

  return {

    daf_typesense_host: values.daf_typesense_host,

    daf_typesense_port: values.daf_typesense_port,

    daf_typesense_protocol: values.daf_typesense_protocol,

    daf_typesense_api_key: values.daf_typesense_api_key,

    daf_typesense_search_only_key: values.daf_typesense_search_only_key,

    daf_typesense_profiles: values.daf_typesense_profiles || [],

    daf_typesense_profiles_configured: !!values.daf_typesense_profiles_configured,

    daf_catalog_internal_post_types: values.daf_catalog_internal_post_types,

    daf_catalog_internal_taxonomies: values.daf_catalog_internal_taxonomies,

  };

}



export function normalizeProfile(profile) {

  const postType = profile?.post_type || '';

  const normalized = {

    id: profile?.id || postType,

    post_type: postType,

    collection: profile?.collection || defaultCollectionName(postType),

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



import { TYPESENSE_PROFILE_COPY } from '../catalog/catalog-profile-copy';

export const TYPESENSE_PROFILE_CONFIG = {
  profilesKey: 'daf_typesense_profiles',
  configuredKey: 'daf_typesense_profiles_configured',
  profileOptionsEngine: 'typesense',
  isProfilesConfigured: isTypesenseProfilesConfigured,
  getSavedProfiles: getSavedTypesenseProfiles,
  inferSuggestedProfiles: inferSuggestedTypesenseProfiles,
  resolveProfiles: resolveTypesenseProfiles,
  settingsPayload: typesenseSettingsPayload,
  normalizeProfile,
  profileEffectiveWooFields,
  defaultCollectionName,
  serverLabel: 'Typesense',
  copy: TYPESENSE_PROFILE_COPY,
  setupAllId: 'daf_typesense_setup_all',
  syncAllId: 'daf_typesense_sync_all',
};


