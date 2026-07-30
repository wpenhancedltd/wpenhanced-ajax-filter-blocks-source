import React, { useEffect, useState } from 'react';
import { Tabs } from '@/common/components/tabs';
import { Button } from '@/common/components/button';

const TAB_CONNECTION = 'connection';
const TAB_SETUP = 'setup';

/**
 * Shared Connection | Index setup shell for Cloud, Typesense, and Elasticsearch panels.
 */
export function EngineIndexPanelShell({
  title,
  description,
  catalogEngineActive = true,
  isConnected,
  connectionTab,
  setupTab,
  setupBlockedMessage = 'Connect or subscribe first, then return here to set up your index.',
}) {
  const [activeTab, setActiveTab] = useState(isConnected ? TAB_SETUP : TAB_CONNECTION);

  useEffect(() => {
    setActiveTab(isConnected ? TAB_SETUP : TAB_CONNECTION);
  }, [isConnected]);

  const tabs = [
    { name: 'Connection', value: TAB_CONNECTION, current: activeTab === TAB_CONNECTION },
    { name: 'Index setup', value: TAB_SETUP, current: activeTab === TAB_SETUP },
  ];

  const showSetupBlocked = activeTab === TAB_SETUP && !isConnected;

  return (
    <div className="space-y-4 pt-4 border-t border-neutral-200 dark:border-neutral-700">
      <h3 className="text-base font-semibold dark:text-white">{title}</h3>
      {description ? (
        <p className="text-sm text-neutral-500 dark:text-neutral-400">{description}</p>
      ) : null}
      {!catalogEngineActive ? (
        <div
          className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-3 text-sm text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-100"
          role="status"
        >
          <strong>Catalog engine</strong> is not set to {title} yet. You can still configure
          connection and collections here. Set <strong>Catalog engine</strong> above to{' '}
          <strong>{title}</strong> (and save) when you are ready to use it for filtering.
        </div>
      ) : null}
      <Tabs tabs={tabs} value={activeTab} setValue={setActiveTab} />
      <div className="mt-6">
        {activeTab === TAB_CONNECTION && connectionTab}
        {activeTab === TAB_SETUP &&
          (showSetupBlocked ? (
            <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-5 dark:border-neutral-700 dark:bg-neutral-900/50">
              <p className="text-sm text-neutral-700 dark:text-neutral-300">{setupBlockedMessage}</p>
              <Button
                type="button"
                outline
                className="mt-4"
                onClick={() => setActiveTab(TAB_CONNECTION)}
              >
                Go to Connection
              </Button>
            </div>
          ) : (
            setupTab
          ))}
      </div>
    </div>
  );
}
