import { formatSubscriptionStatus } from '../cloud-index/cloud-index-utils';

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isCloudIndexConnected(values) {
  const status = values?.daf_cloud_index_subscription_status || 'none';
  // Prefer an API key when present; subscription alone still unlocks the Index tab
  // because setup/sync read the provisioned key from options on the server.
  if (status === 'active' || status === 'trialing') {
    return true;
  }
  return hasText(values?.daf_cloud_index_api_key);
}

export function isTypesenseConnected(values) {
  return hasText(values?.daf_typesense_host) && hasText(values?.daf_typesense_api_key);
}

export function isElasticsearchConnected(values) {
  return hasText(values?.daf_elasticsearch_host);
}

export function getCloudConnectionLabel(values) {
  const status = values?.daf_cloud_index_subscription_status || 'none';
  if (isCloudIndexConnected(values)) {
    return formatSubscriptionStatus(status);
  }
  return 'Not connected';
}

export function getTypesenseConnectionLabel(values) {
  return isTypesenseConnected(values) ? 'Connected' : 'Not connected';
}

export function getElasticsearchConnectionLabel(values) {
  return isElasticsearchConnected(values) ? 'Connected' : 'Not connected';
}

export function isExternalEngineConnected(engine, values) {
  if (engine === 'cloud') {
    return isCloudIndexConnected(values);
  }
  if (engine === 'typesense') {
    return isTypesenseConnected(values);
  }
  if (engine === 'elasticsearch' || engine === 'elasticpress') {
    return isElasticsearchConnected(values);
  }
  return true;
}

export function getExternalEngineConnectionHint(engine, values) {
  if (engine === 'cloud' && !isCloudIndexConnected(values)) {
    return 'Subscribe or connect Cloud index in the panel below before setting up collections.';
  }
  if (engine === 'typesense' && !isTypesenseConnected(values)) {
    return 'Enter Typesense host and API key in the Connection tab below before setting up collections.';
  }
  if ((engine === 'elasticsearch' || engine === 'elasticpress') && !isElasticsearchConnected(values)) {
    return 'Enter Elasticsearch host in the Connection tab below before setting up indices.';
  }
  return '';
}
