import React, { useCallback, useMemo, useState } from 'react';
import { Wand2 } from 'lucide-react';
import { Button } from '@/common/components/button';
import { ButtonFieldset } from '@/common/fieldsets/button-fieldset';
import { useSettingsForm } from '@/common/helpers/settings-form-context';
import {
  getSavedElasticsearchProfiles,
  inferSuggestedElasticsearchProfiles,
  isElasticsearchProfilesConfigured,
  resolveElasticsearchProfiles,
  elasticsearchSettingsPayload,
  normalizeProfile,
  profileEffectiveWooFields,
} from './elasticsearch-utils';
import {
  useElasticsearchDeleteIndexButton,
  useElasticsearchSetupButton,
  useElasticsearchSyncButton,
} from './elasticsearch-hooks';
import { ElasticsearchIndexWizard } from './elasticsearch-index-wizard';

export function ElasticsearchGeneratorTab({ onSyncComplete, onSaveSettings }) {
  const { values, setValue } = useSettingsForm();
  const setupBtn = useElasticsearchSetupButton();
  const syncBtn = useElasticsearchSyncButton();
  const deleteIndexBtn = useElasticsearchDeleteIndexButton();

  const [wizardOpen, setWizardOpen] = useState(false);
  const [editProfile, setEditProfile] = useState(null);
  const [lastSyncSummary, setLastSyncSummary] = useState('');

  const profilesConfigured = isElasticsearchProfilesConfigured(values);
  const savedProfiles = useMemo(() => getSavedElasticsearchProfiles(values), [values]);
  const suggestedProfiles = useMemo(
    () => inferSuggestedElasticsearchProfiles(values),
    [values]
  );
  const actionProfiles = useMemo(() => resolveElasticsearchProfiles(values), [values]);

  const payload = useCallback(
    () => elasticsearchSettingsPayload(values),
    [values]
  );

  const commitProfilesChange = useCallback(
    (nextList, options = {}) => {
      setValue('daf_elasticsearch_profiles', nextList);
      setValue(
        'daf_elasticsearch_profiles_configured',
        options.resetConfigured ? false : true
      );
    },
    [setValue]
  );

  const persistAndSave = useCallback(
    async (nextList, options = {}) => {
      commitProfilesChange(nextList, options);
      if (onSaveSettings) {
        const nextValues = {
          ...values,
          daf_elasticsearch_profiles: nextList,
          daf_elasticsearch_profiles_configured: options.resetConfigured
            ? false
            : true,
        };
        await onSaveSettings(nextValues);
      }
    },
    [commitProfilesChange, onSaveSettings, values]
  );

  const buildNextProfilesList = useCallback(
    (profile) => {
      const normalized = normalizeProfile(profile);
      const base = profilesConfigured ? savedProfiles : [];
      const idx = base.findIndex(
        (p) => p.id === normalized.id || p.post_type === normalized.post_type
      );
      return idx >= 0
        ? base.map((p, i) => (i === idx ? normalized : p))
        : [...base, normalized];
    },
    [profilesConfigured, savedProfiles]
  );

  const persistProfile = useCallback(
    async (profile) => {
      const nextList = buildNextProfilesList(profile);
      const saved = normalizeProfile(profile);
      commitProfilesChange(nextList);
      if (onSaveSettings) {
        const nextValues = {
          ...values,
          daf_elasticsearch_profiles: nextList,
          daf_elasticsearch_profiles_configured: true,
        };
        const saveResult = await onSaveSettings(nextValues);
        if (saveResult === 'error') {
          throw new Error('Could not save index profile to WordPress settings.');
        }
      }
      return {
        profile: saved,
        nextList,
      };
    },
    [buildNextProfilesList, onSaveSettings, values, commitProfilesChange]
  );

  const buildProfileActionPayload = useCallback(
    ({ profile: saved, nextList }) => ({
      ...elasticsearchSettingsPayload({
        ...values,
        daf_elasticsearch_profiles: nextList,
        daf_elasticsearch_profiles_configured: true,
      }),
      profile_id: saved.id,
      post_type: saved.post_type,
    }),
    [values]
  );

  const addSuggestedProfile = useCallback(
    (profile) => {
      const normalized = normalizeProfile(profile);
      const base = profilesConfigured ? savedProfiles : [];
      const exists = base.some(
        (p) => p.id === normalized.id || p.post_type === normalized.post_type
      );
      if (exists) return;
      commitProfilesChange([...base, normalized]);
    },
    [profilesConfigured, savedProfiles, commitProfilesChange]
  );

  const addAllSuggestions = useCallback(() => {
    commitProfilesChange(suggestedProfiles.map((p) => normalizeProfile(p)));
  }, [suggestedProfiles, commitProfilesChange]);

  const deleteProfile = useCallback(
    async (profile) => {
      if (
        !window.confirm(
          `Remove the "${profile.post_type}" profile (${profile.index}) from plugin settings?`
        )
      ) {
        return;
      }

      const deleteFromServer = window.confirm(
        `Also delete the Elasticsearch index "${profile.index}" from your cluster?\n\nThis permanently removes indexed documents for that index.`
      );

      const next = savedProfiles.filter((p) => p.id !== profile.id);

      if (deleteFromServer) {
        await deleteIndexBtn.deleteIndex({
          ...payload(),
          index: profile.index,
        });
      }

      await persistAndSave(next);
    },
    [savedProfiles, deleteIndexBtn, payload, persistAndSave]
  );

  const clearAllProfiles = useCallback(async () => {
    if (
      !window.confirm(
        'Remove all saved index profiles? You can add new ones with the wizard or accept suggestions again.'
      )
    ) {
      return;
    }

    const indices = savedProfiles.map((p) => p.index).filter(Boolean);
    let deleteFromServer = false;
    if (indices.length > 0) {
      deleteFromServer = window.confirm(
        `Also delete ${indices.length} Elasticsearch index(es) from your cluster?\n\n${indices.join(', ')}\n\nThis cannot be undone.`
      );
    }

    if (deleteFromServer) {
      for (const index of indices) {
        await deleteIndexBtn.deleteIndex({
          ...payload(),
          index,
        });
      }
    }

    await persistAndSave([], { resetConfigured: true });
  }, [savedProfiles, deleteIndexBtn, payload, persistAndSave]);

  const toggleEnabled = useCallback(
    (profileId) => {
      commitProfilesChange(
        savedProfiles.map((p) =>
          p.id === profileId ? { ...p, enabled: !p.enabled } : p
        )
      );
    },
    [savedProfiles, commitProfilesChange]
  );

  const runSetup = useCallback(
    async (extra = {}) => {
      return setupBtn.setup({ ...payload(), ...extra });
    },
    [setupBtn, payload]
  );

  const runSync = useCallback(
    async (extra = {}) => {
      const profiles =
        extra.profile_id || extra.post_type
          ? null
          : actionProfiles.filter((p) => p && p.enabled !== false);
      const data = await syncBtn.sync(
        { limit: 500, ...payload(), ...extra },
        profiles && profiles.length ? { profiles } : {}
      );
      if (data?.message) {
        setLastSyncSummary(data.message);
      } else if (data && typeof data.synced === 'number') {
        const total = Number(data.total_posts) || 0;
        setLastSyncSummary(
          total > 0
            ? `Last sync: ${data.synced} of ${total} indexed`
            : `Last sync: ${data.synced} indexed`
        );
      }
      if (data && onSyncComplete) onSyncComplete();
      return data;
    },
    [syncBtn, payload, onSyncComplete, actionProfiles]
  );

  const handleSaveProfile = async (profile) => persistProfile(profile);

  const handleSetupAfterSave = useCallback(
    async (ctx) => {
      await runSetup(buildProfileActionPayload(ctx));
    },
    [runSetup, buildProfileActionPayload]
  );

  const handleSyncAfterSave = useCallback(
    async (ctx) => {
      await runSync(buildProfileActionPayload(ctx));
    },
    [runSync, buildProfileActionPayload]
  );

  const tableProfiles = profilesConfigured ? savedProfiles : [];

  return (
    <div className="space-y-4">
      <p className="text-sm text-neutral-500 dark:text-neutral-400">
        Define one Elasticsearch index per post type. Blog posts (<code>post</code>) and
        other custom types (e.g. <code>event</code>) stay in separate indices—not a
        single bucket for all non-products.
      </p>

      <div className="rounded-xl border-2 border-indigo-200 bg-indigo-50/90 p-4 shadow-sm dark:border-indigo-800/80 dark:bg-indigo-950/35">
        <p className="text-sm font-semibold text-indigo-950 dark:text-indigo-100">
          Add an Elasticsearch index
        </p>
        <p className="mt-1 text-sm text-indigo-900/80 dark:text-indigo-200/90">
          Use the wizard to pick any public post type (products, posts, events, and more), then
          choose taxonomies and custom fields for that index.
        </p>
        <Button
          type="button"
          color="indigo"
          className="mt-4 w-full min-h-[44px] cursor-pointer text-base sm:w-auto sm:min-h-0 sm:text-sm/6"
          onClick={() => {
            setEditProfile(null);
            setWizardOpen(true);
          }}
        >
          <Wand2 data-slot="icon" className="size-5 shrink-0" aria-hidden="true" />
          Add index wizard
        </Button>
      </div>

      <div className="rounded-lg border border-neutral-200 bg-neutral-50/80 p-4 dark:border-neutral-700 dark:bg-neutral-800/40">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            {profilesConfigured && savedProfiles.length > 0 && (
              <Button plain className="text-red-600 dark:text-red-400" onClick={clearAllProfiles}>
                Clear all profiles
              </Button>
            )}
            <ButtonFieldset
              id="daf_elasticsearch_setup_all"
              action={() => runSetup()}
              disabled={setupBtn.status === 'loading' || actionProfiles.length === 0}
            >
              {setupBtn.status === 'loading'
                ? 'Setting up...'
                : setupBtn.status === 'success'
                  ? setupBtn.message
                  : setupBtn.status === 'error'
                    ? setupBtn.message
                    : 'Setup all indices'}
            </ButtonFieldset>
            <ButtonFieldset
              id="daf_elasticsearch_sync_all"
              action={() => runSync()}
              disabled={syncBtn.status === 'loading' || actionProfiles.length === 0}
            >
              {syncBtn.status === 'loading'
                ? syncBtn.message || 'Syncing...'
                : syncBtn.status === 'success'
                  ? syncBtn.message
                  : syncBtn.status === 'error'
                    ? syncBtn.message
                    : 'Sync all profiles'}
            </ButtonFieldset>
          </div>
        </div>
        {lastSyncSummary ? (
          <p className="mt-2 text-sm font-medium text-neutral-700 dark:text-neutral-200">
            {lastSyncSummary}
          </p>
        ) : null}
        <p className="mt-3 text-xs text-neutral-600 dark:text-neutral-400">
          Sync indexes every published item in batches of 500 (safe for PHP timeouts). Large
          catalogs may take several minutes — keep this tab open until it finishes. Use{' '}
          <strong>Add index wizard</strong> to pick any public post type, taxonomies,
          and custom fields. Suggested profiles below only mirror{' '}
          <strong>Internal SQL index → Post types to index</strong> (default{' '}
          <code>product</code> and <code>post</code>).
        </p>
      </div>

      {!profilesConfigured && suggestedProfiles.length > 0 && (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-3 dark:border-amber-900/50 dark:bg-amber-950/40">
          <p className="text-sm text-amber-900 dark:text-amber-100">
            Quick-start suggestions from <strong>Post types to index</strong> on the Internal
            SQL index block (not every public type). These are not saved until you add them.
            For other types (e.g. <code>event</code>), use <strong>Add index wizard</strong>{' '}
            above.
          </p>
          <div className="mt-3 overflow-x-auto rounded border border-amber-200/80 dark:border-amber-900/40">
            <table className="min-w-full divide-y divide-amber-200 text-sm dark:divide-amber-900/40">
              <thead>
                <tr className="text-left text-amber-900 dark:text-amber-100">
                  <th className="px-3 py-2 font-medium">Post type</th>
                  <th className="px-3 py-2 font-medium">Index</th>
                  <th className="px-3 py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-200/80 dark:divide-amber-900/40">
                {suggestedProfiles.map((p) => (
                  <tr key={`suggest-${p.id}`}>
                    <td className="px-3 py-2 font-mono text-xs">{p.post_type}</td>
                    <td className="px-3 py-2 font-mono text-xs">{p.index}</td>
                    <td className="px-3 py-2 text-right">
                      <Button
                        plain
                        className="text-xs"
                        onClick={() => addSuggestedProfile(p)}
                      >
                        Add
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button plain className="text-xs" onClick={addAllSuggestions}>
              Add all suggestions
            </Button>
          </div>
        </div>
      )}

      {tableProfiles.length === 0 ? (
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          {profilesConfigured
            ? 'No index profiles saved. Use Add index wizard or add suggestions above, then save settings.'
            : 'No saved profiles yet. Add suggestions above or use Add index wizard.'}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-neutral-200 dark:border-neutral-700">
          <table className="min-w-full divide-y divide-neutral-200 text-sm dark:divide-neutral-700">
            <thead className="bg-neutral-50 dark:bg-neutral-800/50">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Post type</th>
                <th className="px-3 py-2 text-left font-medium">Index</th>
                <th className="px-3 py-2 text-left font-medium">Taxonomies</th>
                <th className="px-3 py-2 text-left font-medium">Meta keys</th>
                <th className="px-3 py-2 text-left font-medium">Woo data</th>
                <th className="px-3 py-2 text-left font-medium">On</th>
                <th className="px-3 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-700">
              {tableProfiles.map((p) => (
                <tr key={p.id}>
                  <td className="px-3 py-2 font-mono text-xs">{p.post_type}</td>
                  <td className="px-3 py-2 font-mono text-xs">{p.index}</td>
                  <td className="px-3 py-2 text-neutral-600 dark:text-neutral-400">
                    {(p.taxonomies || []).length}
                  </td>
                  <td className="px-3 py-2 text-neutral-600 dark:text-neutral-400">
                    {(p.meta_keys || []).length}
                  </td>
                  <td className="px-3 py-2 text-neutral-600 dark:text-neutral-400">
                    {p.post_type === 'product'
                      ? profileEffectiveWooFields(p).length
                      : '—'}
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={p.enabled !== false}
                      onChange={() => toggleEnabled(p.id)}
                      aria-label={`Enable ${p.post_type}`}
                    />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="flex flex-wrap justify-end gap-1">
                      <Button
                        plain
                        className="text-xs"
                        onClick={() => {
                          setEditProfile(p);
                          setWizardOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        plain
                        className="text-xs"
                        disabled={setupBtn.status === 'loading'}
                        onClick={() =>
                          runSetup({ profile_id: p.id, post_type: p.post_type })
                        }
                      >
                        Setup
                      </Button>
                      <Button
                        plain
                        className="text-xs"
                        disabled={syncBtn.status === 'loading'}
                        onClick={() =>
                          runSync({ profile_id: p.id, post_type: p.post_type })
                        }
                      >
                        Sync
                      </Button>
                      <Button
                        plain
                        className="text-xs text-red-600 dark:text-red-400"
                        disabled={deleteIndexBtn.status === 'loading'}
                        onClick={() => deleteProfile(p)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-sm text-neutral-500 dark:text-neutral-400">
        Delete removes the profile from plugin settings and saves automatically. You can
        optionally remove the matching index from Elasticsearch. Setup and sync use saved
        profiles when present, otherwise the suggestions above.
      </p>

      <ElasticsearchIndexWizard
        open={wizardOpen}
        onClose={() => {
          setWizardOpen(false);
          setEditProfile(null);
        }}
        initialProfile={editProfile}
        existingProfiles={actionProfiles}
        onSave={handleSaveProfile}
        onSetupAfterSave={handleSetupAfterSave}
        onSyncAfterSave={handleSyncAfterSave}
      />
    </div>
  );
}
