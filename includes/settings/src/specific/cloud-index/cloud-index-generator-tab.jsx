import React from 'react';
import { TypesenseGeneratorTab } from '../typesense/typesense-generator-tab';
import { CLOUD_INDEX_PROFILE_CONFIG } from './cloud-index-utils';

export function CloudIndexGeneratorTab(props) {
  return <TypesenseGeneratorTab {...props} profileConfig={CLOUD_INDEX_PROFILE_CONFIG} />;
}
