import React from 'react';
import { useSettingsForm } from '@/common/helpers/settings-form-context';
import { EngineIndexPanelShell } from '../catalog/engine-index-panel-shell';
import { isElasticsearchConnected } from '../catalog/catalog-connection-utils';
import { ElasticsearchConnectionTab } from './elasticsearch-connection-tab';
import { ElasticsearchIndexTab } from './elasticsearch-index-tab';

export function ElasticsearchSettingsPanel({
  catalogEngineActive = false,
  onSyncComplete,
  onSaveSettings,
}) {
  const { values } = useSettingsForm();
  const isConnected = isElasticsearchConnected(values);

  return (
    <EngineIndexPanelShell
      title="Elasticsearch"
      description="Connect to an Elasticsearch cluster and define per–post-type indices for catalog filtering. Run setup and sync on the Index setup tab after saving connection settings."
      catalogEngineActive={catalogEngineActive}
      isConnected={isConnected}
      setupBlockedMessage="Enter your Elasticsearch host on the Connection tab before setting up indices."
      connectionTab={<ElasticsearchConnectionTab />}
      setupTab={
        <ElasticsearchIndexTab onSyncComplete={onSyncComplete} onSaveSettings={onSaveSettings} />
      }
    />
  );
}
