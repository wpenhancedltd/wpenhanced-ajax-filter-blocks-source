import React from 'react';
import { useSettingsForm } from '@/common/helpers/settings-form-context';
import { EngineIndexPanelShell } from '../catalog/engine-index-panel-shell';
import { isCloudIndexConnected } from '../catalog/catalog-connection-utils';
import { CloudIndexConnectionTab } from './cloud-index-connection-tab';
import { CloudIndexGeneratorTab } from './cloud-index-generator-tab';

export function CloudIndexSettingsPanel({
  catalogEngineActive = true,
  onSyncComplete,
  onSaveSettings,
}) {
  const { values } = useSettingsForm();
  const isConnected = isCloudIndexConnected(values);

  return (
    <EngineIndexPanelShell
      title="Cloud index"
      description={
        "Use Divi Engine's hosted catalog index for fast filtering. Each WordPress site gets isolated collections using a stable site ID—no server setup required."
      }
      catalogEngineActive={catalogEngineActive}
      isConnected={isConnected}
      setupBlockedMessage="Subscribe to Cloud index or add an API key on the Connection tab before setting up collections."
      connectionTab={<CloudIndexConnectionTab />}
      setupTab={
        <CloudIndexGeneratorTab onSyncComplete={onSyncComplete} onSaveSettings={onSaveSettings} />
      }
    />
  );
}
