import { CLOUD_INDEX_PROFILE_COPY } from '../catalog/catalog-profile-copy';
import {
  normalizeProfile as normalizeTypesenseProfile,
  profileEffectiveWooFields,
  REST_BASE,
  getRestNonce,
} from '../typesense/typesense-utils';

export { REST_BASE, getRestNonce, profileEffectiveWooFields };

let cachedCloudSiteIdShort = '';

export function setCloudSiteIdShort(siteIdShort) {
  const short = String(siteIdShort || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  if (short) {
    cachedCloudSiteIdShort = short;
  }
}

export function getCloudSiteIdShort() {
  return cachedCloudSiteIdShort;
}

export async function prefetchCloudSiteIdShort() {
  try {
    const res = await fetch(
      `${REST_BASE}de/v1/catalog/typesense-profile-options?engine=cloud`,
      restFetchOptions()
    );
    const data = await res.json();
    if (data?.cloud_site?.site_id_short) {
      setCloudSiteIdShort(data.cloud_site.site_id_short);
    }
    return getCloudSiteIdShort();
  } catch {
    return '';
  }
}

function restFetchOptions(extra = {}) {
  const { headers: extraHeaders, ...rest } = extra;
  return {
    credentials: 'same-origin',
    ...rest,
    headers: {
      'X-WP-Nonce': getRestNonce(),
      ...extraHeaders,
    },
  };
}

export function cloudDefaultCollectionName(postType) {
  const siteShort = cachedCloudSiteIdShort || 'site0000';
  const slug = String(postType || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (!slug) {
    return `de_${siteShort}_catalog`;
  }
  return `de_${siteShort}_${slug.replace(/-/g, '_')}`;
}

export function isCloudIndexProfilesConfigured(values) {
  if (values?.daf_cloud_index_profiles_configured) {
    return true;
  }
  const stored = values?.daf_cloud_index_profiles;
  return Array.isArray(stored) && stored.length > 0;
}

export function getSavedCloudIndexProfiles(values) {
  const stored = values?.daf_cloud_index_profiles;
  if (!Array.isArray(stored)) {
    return [];
  }
  return stored.map((profile) => normalizeCloudIndexProfile(profile));
}

export function inferSuggestedCloudIndexProfiles(values) {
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
      collection: cloudDefaultCollectionName('product'),
      taxonomies: allTax.filter(
        (t) => t === 'product_cat' || t === 'product_tag' || t.startsWith('pa_')
      ),
      meta_keys: [],
      woo_fields: ['sku', 'price'],
      enabled: true,
    });
  }

  if (postTypes.includes('post')) {
    profiles.push({
      id: 'post',
      post_type: 'post',
      collection: cloudDefaultCollectionName('post'),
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
      collection: cloudDefaultCollectionName(pt),
      taxonomies: [],
      meta_keys: [],
      enabled: true,
    });
  });

  return profiles;
}

export function resolveCloudIndexProfiles(values) {
  if (isCloudIndexProfilesConfigured(values)) {
    return getSavedCloudIndexProfiles(values);
  }
  return inferSuggestedCloudIndexProfiles(values);
}

export function cloudIndexSettingsPayload(values) {
  const payload = {
    catalog_engine: 'cloud',
    daf_catalog_engine: 'cloud',
    daf_cloud_index_profiles: values.daf_cloud_index_profiles || [],
    daf_cloud_index_profiles_configured: !!values.daf_cloud_index_profiles_configured,
    daf_catalog_internal_post_types: values.daf_catalog_internal_post_types,
    daf_catalog_internal_taxonomies: values.daf_catalog_internal_taxonomies,
  };
  // Omit empty keys so PHP keeps the Stripe-provisioned key from options.
  const apiKey = typeof values?.daf_cloud_index_api_key === 'string'
    ? values.daf_cloud_index_api_key.trim()
    : '';
  if (apiKey) {
    payload.daf_cloud_index_api_key = apiKey;
  }
  return payload;
}

export function normalizeCloudIndexProfile(profile) {
  const postType = profile?.post_type || '';
  const normalized = normalizeTypesenseProfile({
    ...profile,
    collection: profile?.collection || cloudDefaultCollectionName(postType),
  });
  if (postType === 'product') {
    normalized.woo_fields = profileEffectiveWooFields(profile);
  }
  return normalized;
}

export const CLOUD_INDEX_TIERS = [
  { id: 'starter', label: 'Starter', price: '£10/mo', documents: '5,000 documents' },
  { id: 'growth', label: 'Growth', price: '£18/mo', documents: '25,000 documents' },
  { id: 'scale', label: 'Scale', price: '£35/mo', documents: '100,000 documents' },
];

const STATUS_LABELS = {
  none: 'Not subscribed',
  trialing: 'Trial',
  active: 'Active',
  past_due: 'Past due',
  cancelled: 'Cancelled',
  expired: 'Expired',
};

export function formatSubscriptionStatus(status) {
  return STATUS_LABELS[status] || status || 'Unknown';
}

async function parseRestJson(res) {
  const data = await res.json();
  if (!res.ok) {
    const message =
      data?.message || data?.data?.message || data?.code || 'Request failed.';
    throw new Error(typeof message === 'string' ? message : 'Request failed.');
  }
  return data;
}

export async function fetchCloudIndexStatus() {
  const res = await fetch(
    `${REST_BASE}de/v1/cloud-index/status`,
    restFetchOptions()
  );
  return parseRestJson(res);
}

export async function openCloudCheckout({ tier = 'starter', mode = 'trial', returnUrl }) {
  const res = await fetch(
    `${REST_BASE}de/v1/cloud-index/checkout`,
    restFetchOptions({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tier, mode, return_url: returnUrl }),
    })
  );
  const data = await parseRestJson(res);
  return data?.url || '';
}

export async function openCloudPortal({ returnUrl }) {
  const res = await fetch(
    `${REST_BASE}de/v1/cloud-index/portal`,
    restFetchOptions({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ return_url: returnUrl }),
    })
  );
  const data = await parseRestJson(res);
  return data?.url || '';
}

export const CLOUD_INDEX_PROFILE_CONFIG = {
  profilesKey: 'daf_cloud_index_profiles',
  configuredKey: 'daf_cloud_index_profiles_configured',
  profileOptionsEngine: 'cloud',
  isProfilesConfigured: isCloudIndexProfilesConfigured,
  getSavedProfiles: getSavedCloudIndexProfiles,
  inferSuggestedProfiles: inferSuggestedCloudIndexProfiles,
  resolveProfiles: resolveCloudIndexProfiles,
  settingsPayload: cloudIndexSettingsPayload,
  normalizeProfile: normalizeCloudIndexProfile,
  profileEffectiveWooFields,
  defaultCollectionName: cloudDefaultCollectionName,
  serverLabel: 'Cloud index',
  copy: CLOUD_INDEX_PROFILE_COPY,
  setupAllId: 'daf_cloud_index_setup_all',
  syncAllId: 'daf_cloud_index_sync_all',
};
