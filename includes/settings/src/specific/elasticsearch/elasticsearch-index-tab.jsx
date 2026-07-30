import React from 'react';
import { ElasticsearchGeneratorTab } from './elasticsearch-generator-tab';

export function ElasticsearchIndexTab({ onSyncComplete, onSaveSettings }) {
  return (
    <ElasticsearchGeneratorTab
      onSyncComplete={onSyncComplete}
      onSaveSettings={onSaveSettings}
    />
  );
}
