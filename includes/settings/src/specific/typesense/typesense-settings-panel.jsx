import React from 'react';
import { useSettingsForm } from '@/common/helpers/settings-form-context';
import { EngineIndexPanelShell } from '../catalog/engine-index-panel-shell';
import { isTypesenseConnected } from '../catalog/catalog-connection-utils';
import { TypesenseConnectionTab } from './typesense-connection-tab';
import { TypesenseGeneratorTab } from './typesense-generator-tab';

export function TypesenseSettingsPanel({
  catalogEngineActive = true,
  onSyncComplete,
  onSaveSettings,
}) {
  const { values } = useSettingsForm();
  const isConnected = isTypesenseConnected(values);

  return (
    <EngineIndexPanelShell
      title="Typesense"
      description="Separate from Divi Machine search phrase index. Catalog filters resolve post IDs from per–post-type Typesense collections configured below."
      catalogEngineActive={catalogEngineActive}
      isConnected={isConnected}
      setupBlockedMessage="Enter your Typesense host and API key on the Connection tab before setting up collections."
      connectionTab={<TypesenseConnectionTab />}
      setupTab={
        <TypesenseGeneratorTab onSyncComplete={onSyncComplete} onSaveSettings={onSaveSettings} />
      }
    />
  );
}
