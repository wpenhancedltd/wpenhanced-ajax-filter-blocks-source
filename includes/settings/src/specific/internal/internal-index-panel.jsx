import React, { useCallback, useMemo, useState } from 'react';
import { Wand2 } from 'lucide-react';
import { Button } from '@/common/components/button';
import { ButtonFieldset } from '@/common/fieldsets/button-fieldset';
import { useSettingsForm } from '@/common/helpers/settings-form-context';
import {
  getSavedInternalProfiles,
  inferSuggestedInternalProfiles,
  internalLegacyFieldsFromProfiles,
  isInternalProfilesConfigured,
  normalizeProfile,
  profileEffectiveWooFields,
  resolveInternalProfiles,
} from './internal-utils';
import { InternalIndexSetupWizard } from './internal-index-setup-wizard';

/**
 * Internal SQL index generator tab (mirrors Typesense collection profiles UX).
 */
export function InternalIndexSetupPanel({
  onSaveSettings,
  onRebuildAfterSave,
  onRebuildProfile,
  rebuildAllStatus,
  rebuildAllMessage,
  rebuildAllLoading,
  indexedItemCount,
}) {
  const { values, setValue } = useSettingsForm();

  const [wizardOpen, setWizardOpen] = useState(false);
  const [editProfile, setEditProfile] = useState(null);
  const [lastRebuildSummary, setLastRebuildSummary] = useState('');

  const profilesConfigured = isInternalProfilesConfigured(values);
  const savedProfiles = useMemo(() => getSavedInternalProfiles(values), [values]);
  const suggestedProfiles = useMemo(
    () => inferSuggestedInternalProfiles(values),
    [values]
  );
  const actionProfiles = useMemo(() => resolveInternalProfiles(values), [values]);

  const commitProfilesChange = useCallback(
    (nextList, options = {}) => {
      const legacy = internalLegacyFieldsFromProfiles(nextList);
      setValue('daf_internal_index_profiles', nextList);
      setValue(
        'daf_internal_index_profiles_configured',
        options.resetConfigured ? false : true
      );
      setValue('daf_catalog_internal_post_types', legacy.daf_catalog_internal_post_types);
      setValue('daf_catalog_internal_taxonomies', legacy.daf_catalog_internal_taxonomies);
      setValue('daf_catalog_internal_meta_keys', legacy.daf_catalog_internal_meta_keys);
    },
    [setValue]
  );

  const persistAndSave = useCallback(
    async (nextList, options = {}) => {
      commitProfilesChange(nextList, options);
      if (onSaveSettings) {
        const legacy = internalLegacyFieldsFromProfiles(nextList);
        const nextValues = {
          ...values,
          daf_internal_index_profiles: nextList,
          daf_internal_index_profiles_configured: options.resetConfigured
            ? false
            : true,
          ...legacy,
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
        const legacy = internalLegacyFieldsFromProfiles(nextList);
        const nextValues = {
          ...values,
          daf_internal_index_profiles: nextList,
          daf_internal_index_profiles_configured: true,
          ...legacy,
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
          `Remove the "${profile.post_type}" index profile from plugin settings?`
        )
      ) {
        return;
      }
      const next = savedProfiles.filter((p) => p.id !== profile.id);
      await persistAndSave(next);
    },
    [savedProfiles, persistAndSave]
  );

  const clearAllProfiles = useCallback(async () => {
    if (
      !window.confirm(
        'Remove all saved index profiles? You can add new ones with the wizard or accept suggestions again.'
      )
    ) {
      return;
    }
    await persistAndSave([], { resetConfigured: true });
  }, [persistAndSave]);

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

  const handleSaveProfile = async (profile) => persistProfile(profile);

  const handleRebuildAfterSave = useCallback(
    async (ctx) => {
      if (onRebuildProfile && ctx?.profile) {
        await onRebuildProfile(ctx.profile);
      } else if (onRebuildAfterSave) {
        await onRebuildAfterSave();
      }
    },
    [onRebuildProfile, onRebuildAfterSave]
  );

  const tableProfiles = profilesConfigured ? savedProfiles : [];

  return (
    <div className="space-y-4">
      <p className="text-sm text-neutral-500 dark:text-neutral-400">
        Define one built-in SQL index profile per post type. Products, blog posts, and custom
        types (e.g. <code>event</code>) each keep their own taxonomies and meta keys.
      </p>

      <div className="rounded-xl border-2 border-indigo-200 bg-indigo-50/90 p-4 shadow-sm dark:border-indigo-800/80 dark:bg-indigo-950/35">
        <p className="text-sm font-semibold text-indigo-950 dark:text-indigo-100">
          Set up internal SQL index
        </p>
        <p className="mt-1 text-sm text-indigo-900/80 dark:text-indigo-200/90">
          Use the wizard to pick a post type, taxonomies, and custom fields for that profile—then
          save or rebuild in one flow.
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
          Index setup wizard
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
            {onRebuildAfterSave && (
              <ButtonFieldset
                id="daf_internal_rebuild_all"
                action={async () => {
                  const result = await onRebuildAfterSave();
                  if (result?.message) {
                    setLastRebuildSummary(result.message);
                  } else if (rebuildAllMessage) {
                    setLastRebuildSummary(rebuildAllMessage);
                  }
                }}
                disabled={rebuildAllLoading || actionProfiles.length === 0}
              >
                {rebuildAllLoading
                  ? rebuildAllMessage || 'Rebuilding...'
                  : rebuildAllStatus === 'success'
                    ? rebuildAllMessage
                    : rebuildAllStatus === 'error'
                      ? rebuildAllMessage
                      : 'Rebuild all profiles'}
              </ButtonFieldset>
            )}
          </div>
        </div>
        {(typeof indexedItemCount === 'number' || lastRebuildSummary) && (
          <p className="mt-2 text-sm font-medium text-neutral-700 dark:text-neutral-200">
            {lastRebuildSummary
              ? lastRebuildSummary
              : `Indexed items: ${Number(indexedItemCount).toLocaleString()}`}
          </p>
        )}
        <p className="mt-3 text-xs text-neutral-600 dark:text-neutral-400">
          Use <strong>Index setup wizard</strong> to add or edit a profile per post type.
          Suggestions below mirror your previous flat post-type list until you save profiles.
        </p>
      </div>

      {!profilesConfigured && suggestedProfiles.length > 0 && (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-3 dark:border-amber-900/50 dark:bg-amber-950/40">
          <p className="text-sm text-amber-900 dark:text-amber-100">
            Quick-start suggestions from your current post types and taxonomies. These are not
            saved until you add them. Use <strong>Index setup wizard</strong> for any public post
            type.
          </p>
          <div className="mt-3 overflow-x-auto rounded border border-amber-200/80 dark:border-amber-900/40">
            <table className="min-w-full divide-y divide-amber-200 text-sm dark:divide-amber-900/40">
              <thead>
                <tr className="text-left text-amber-900 dark:text-amber-100">
                  <th className="px-3 py-2 font-medium">Post type</th>
                  <th className="px-3 py-2 font-medium">Taxonomies</th>
                  <th className="px-3 py-2 font-medium">Meta keys</th>
                  <th className="px-3 py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-amber-200/80 dark:divide-amber-900/40">
                {suggestedProfiles.map((p) => (
                  <tr key={`suggest-${p.id}`}>
                    <td className="px-3 py-2 font-mono text-xs">{p.post_type}</td>
                    <td className="px-3 py-2 text-neutral-600 dark:text-neutral-400">
                      {(p.taxonomies || []).length}
                    </td>
                    <td className="px-3 py-2 text-neutral-600 dark:text-neutral-400">
                      {(p.meta_keys || []).length}
                    </td>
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
            ? 'No index profiles saved. Use Index setup wizard or add suggestions above, then save settings.'
            : 'No saved profiles yet. Add suggestions above or use Index setup wizard.'}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-neutral-200 dark:border-neutral-700">
          <table className="min-w-full divide-y divide-neutral-200 text-sm dark:divide-neutral-700">
            <thead className="bg-neutral-50 dark:bg-neutral-800/50">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Post type</th>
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
                      {onRebuildProfile && (
                        <Button
                          plain
                          className="text-xs"
                          disabled={rebuildAllLoading}
                          onClick={() => onRebuildProfile(p)}
                        >
                          Rebuild
                        </Button>
                      )}
                      <Button
                        plain
                        className="text-xs text-red-600 dark:text-red-400"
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
        Delete removes the profile from settings and saves automatically. Rebuild refreshes SQL
        index rows for that post type only. Use Rebuild all profiles to refresh every enabled
        profile.
      </p>

      <InternalIndexSetupWizard
        open={wizardOpen}
        onClose={() => {
          setWizardOpen(false);
          setEditProfile(null);
        }}
        initialProfile={editProfile}
        existingProfiles={actionProfiles}
        onSave={handleSaveProfile}
        onRebuildAfterSave={handleRebuildAfterSave}
      />
    </div>
  );
}
