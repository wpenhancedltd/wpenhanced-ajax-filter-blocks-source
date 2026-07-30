import { REST_BASE, REST_NONCE } from '../typesense/typesense-utils';

export { REST_BASE, REST_NONCE };

export function postTypeSlug(row) {
  return row?.name || row?.value || '';
}

export function taxonomyRowValue(row) {
  return row?.name || row?.value || '';
}

/**
 * Product taxonomy + attribute groups from catalog profile REST (matches Typesense product step).
 */
export function productTaxonomyGroups(options) {
  const found = (options?.post_types || []).find((row) => postTypeSlug(row) === 'product');
  if (found?.product_groups) {
    return found.product_groups;
  }
  const all = options?.taxonomies_by_type?.product || found?.taxonomies || [];
  const taxonomiesList = [];
  const attributesList = [];
  all.forEach((row) => {
    const value = taxonomyRowValue(row);
    const isAttribute = row.is_attribute || (value && value.startsWith('pa_'));
    if (isAttribute) {
      attributesList.push(row);
    } else {
      taxonomiesList.push(row);
    }
  });
  return {
    taxonomies: taxonomiesList,
    attributes: attributesList,
  };
}

export function taxonomiesForPostType(options, postType) {
  if (!postType || !options) return [];
  const types = options.post_types || [];
  const found = types.find((t) => postTypeSlug(t) === postType);
  if (Array.isArray(found?.taxonomies) && found.taxonomies.length > 0) {
    return found.taxonomies;
  }
  const byType = options.taxonomies_by_type || {};
  return Array.isArray(byType[postType]) ? byType[postType] : [];
}

export function postTypesToOptions(options) {
  return (options?.post_types || [])
    .map((t) => {
      const value = postTypeSlug(t);
      if (!value) return null;
      return {
        label: t.label || value,
        value,
      };
    })
    .filter(Boolean);
}

export async function fetchCatalogProfileOptions({ engine } = {}) {
  const params = engine ? new URLSearchParams({ engine }) : null;
  const url = params
    ? `${REST_BASE}de/v1/catalog/typesense-profile-options?${params.toString()}`
    : `${REST_BASE}de/v1/catalog/typesense-profile-options`;
  const res = await fetch(url, {
    headers: { 'X-WP-Nonce': REST_NONCE },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || 'Could not load catalog options.');
  }
  return data;
}

export async function fetchCatalogMetaFieldOptions(postType) {
  if (!postType) {
    return { meta_fields: [], acf_available: false, scf_available: false };
  }
  const params = new URLSearchParams({ post_type: postType });
  const res = await fetch(
    `${REST_BASE}de/v1/catalog/typesense-meta-field-options?${params.toString()}`,
    { headers: { 'X-WP-Nonce': REST_NONCE } }
  );
  const data = await res.json();
  if (!res.ok || !data?.success) {
    return { meta_fields: [], acf_available: false, scf_available: false };
  }
  return data;
}

export function parseMetaKeysText(text) {
  if (!text || typeof text !== 'string') return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function metaKeysToText(keys) {
  if (!Array.isArray(keys)) return '';
  return keys.filter(Boolean).join('\n');
}
