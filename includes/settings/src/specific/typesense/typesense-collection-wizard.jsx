import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SelectFieldset } from '@/common/fieldsets/select-fieldset';
import { InputFieldset } from '@/common/fieldsets/input-fieldset';
import { CheckboxFieldset } from '@/common/fieldsets/checkbox-fieldset';
import { CatalogSetupWizardShell } from '../catalog/catalog-setup-wizard-shell';
import { WizardFormBridge } from '../catalog/catalog-wizard-steps';
import {
  fetchCatalogMetaFieldOptions,
  fetchCatalogProfileOptions,
  postTypeSlug,
  taxonomiesForPostType,
} from '../catalog/catalog-options';
import {
  defaultCollectionName,
  normalizeProfile,
  parseMetaKeysText,
  profileEffectiveWooFields,
} from './typesense-utils';
import { TYPESENSE_PROFILE_COPY } from '../catalog/catalog-profile-copy';
import { TypesenseWizardCustomFieldsStep } from './typesense-wizard-custom-fields-step';
import { TypesenseWizardProductFieldsStep } from './typesense-wizard-product-fields-step';

const STEPS = [
  { id: 1, title: 'Post type' },
  { id: 2, title: 'Collection name' },
  { id: 3, title: 'Taxonomies' },
  { id: 4, title: 'Custom fields' },
  { id: 5, title: 'Review' },
];

export function TypesenseCollectionWizard({
  open,
  onClose,
  initialProfile,
  existingProfiles,
  onSave,
  onSetupAfterSave,
  onSyncAfterSave,
  profileOptionsEngine = 'typesense',
  defaultCollectionNameFn = defaultCollectionName,
  normalizeProfileFn = normalizeProfile,
  profileCopy = TYPESENSE_PROFILE_COPY,
}) {
  const [step, setStep] = useState(1);
  const [formKey, setFormKey] = useState(0);
  const [options, setOptions] = useState(null);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [metaFieldOptions, setMetaFieldOptions] = useState(null);
  const [loadingMetaFields, setLoadingMetaFields] = useState(false);
  const [savePhase, setSavePhase] = useState(null);
  const [activeAction, setActiveAction] = useState(null);

  const isBusy = savePhase !== null;

  const emptyDraft = useMemo(
    () => ({
      post_type: '',
      collection: '',
      taxonomies: [],
      meta_keys: [],
      meta_keys_text: '',
      woo_fields: [],
    }),
    []
  );

  const [draft, setDraft] = useState(emptyDraft);

  const resetWizard = useCallback(() => {
    setStep(1);
    if (initialProfile) {
      const p = normalizeProfileFn(initialProfile);
      setDraft({
        post_type: p.post_type,
        collection: p.collection,
        taxonomies: p.taxonomies,
        meta_keys: Array.isArray(p.meta_keys) ? p.meta_keys : [],
        meta_keys_text: (p.meta_keys || []).join('\n'),
        woo_fields: profileEffectiveWooFields(p),
      });
    } else {
      setDraft(emptyDraft);
    }
    setFormKey((k) => k + 1);
  }, [initialProfile, emptyDraft]);

  useEffect(() => {
    if (!open) return;
    resetWizard();
  }, [open, resetWizard]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoadingOptions(true);
    fetchCatalogProfileOptions({ engine: profileOptionsEngine })
      .then((data) => {
        if (!cancelled) setOptions(data);
      })
      .catch(() => {
        if (!cancelled) setOptions({ post_types: [] });
      })
      .finally(() => {
        if (!cancelled) setLoadingOptions(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, profileOptionsEngine]);

  useEffect(() => {
    if (!open || !draft.post_type) {
      setMetaFieldOptions(null);
      setLoadingMetaFields(false);
      return;
    }

    let cancelled = false;
    setLoadingMetaFields(true);
    fetchCatalogMetaFieldOptions(draft.post_type)
      .then((data) => {
        if (!cancelled) setMetaFieldOptions(data);
      })
      .catch(() => {
        if (!cancelled) {
          setMetaFieldOptions({ meta_fields: [], acf_available: false, scf_available: false });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingMetaFields(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, draft.post_type]);

  const postTypeOptions = useMemo(() => {
    const types = options?.post_types || [];
    return types
      .map((t) => {
        const value = postTypeSlug(t);
        if (!value) return null;
        return {
          label: t.label || value,
          value,
        };
      })
      .filter(Boolean);
  }, [options]);

  const postTypeSelectOptions = useMemo(
    () => [{ label: 'Select a post type…', value: '' }, ...postTypeOptions],
    [postTypeOptions]
  );

  const taxonomyOptionsForType = useMemo(() => {
    const pt = draft.post_type;
    if (!pt) return [];
    return taxonomiesForPostType(options, pt).map((t) => ({
      label: t.label || t.name || t.value,
      value: t.name || t.value,
    }));
  }, [draft.post_type, options]);

  useEffect(() => {
    if (!draft.post_type || !options?.post_types?.length || initialProfile) return;
    const found = options.post_types.find((t) => postTypeSlug(t) === draft.post_type);
    if (found?.suggested_collection && !draft.collection) {
      setDraft((prev) => ({
        ...prev,
        collection: found.suggested_collection,
      }));
    }
  }, [draft.post_type, draft.collection, options, initialProfile]);

  useEffect(() => {
    if (draft.post_type !== 'product' || initialProfile) return;
    setDraft((prev) => {
      if (Array.isArray(prev.woo_fields) && prev.woo_fields.length > 0) {
        return prev;
      }
      return {
        ...prev,
        woo_fields: profileEffectiveWooFields({ post_type: 'product' }),
      };
    });
  }, [draft.post_type, initialProfile]);

  const buildProfile = useCallback(() => {
    const postType = draft.post_type;
    const id = initialProfile?.id || postType;
    return normalizeProfileFn({
      id,
      post_type: postType,
      collection: draft.collection || defaultCollectionNameFn(postType),
      taxonomies: Array.isArray(draft.taxonomies) ? draft.taxonomies : [],
      meta_keys: Array.isArray(draft.meta_keys)
        ? draft.meta_keys
        : parseMetaKeysText(draft.meta_keys_text),
      woo_fields: postType === 'product' ? profileEffectiveWooFields(draft) : undefined,
      enabled: initialProfile?.enabled !== false,
    });
  }, [draft, initialProfile, normalizeProfileFn, defaultCollectionNameFn]);

  const handleSave = async (mode = 'save') => {
    const profile = buildProfile();
    if (!profile.post_type || !profile.collection) return;
    const used = (existingProfiles || []).some(
      (p) => p.post_type === profile.post_type && p.id !== profile.id
    );
    if (used) {
      window.alert('Another profile already uses this post type.');
      return;
    }

    setActiveAction(mode);
    setSavePhase('saving');
    try {
      const ctx = await onSave(profile);

      if (mode === 'setup' && onSetupAfterSave) {
        setSavePhase('setup');
        await onSetupAfterSave(ctx);
      } else if (mode === 'sync') {
        if (onSetupAfterSave) {
          setSavePhase('setup');
          await onSetupAfterSave(ctx);
        }
        if (onSyncAfterSave) {
          setSavePhase('syncing');
          await onSyncAfterSave(ctx);
        }
      }

      onClose();
    } catch (err) {
      console.error('Typesense profile save error:', err);
      window.alert(
        err?.message || 'Could not save collection profile. Check settings and try again.'
      );
    } finally {
      setSavePhase(null);
      setActiveAction(null);
    }
  };

  const reviewProfile = buildProfile();
  const stepTitle =
    step === 3 && draft.post_type === 'product' ? 'Product fields' : STEPS[step - 1]?.title;

  const finalizeActions = [
    {
      id: 'save',
      label: 'Save profile',
      savingLabel: 'Saving...',
      onClick: () => handleSave('save'),
    },
    ...(onSetupAfterSave
      ? [
          {
            id: 'setup',
            label: 'Save & setup collection',
            savingLabel: 'Saving...',
            phaseLabels: { setup: 'Setting up...' },
            onClick: () => handleSave('setup'),
          },
        ]
      : []),
    ...(onSyncAfterSave
      ? [
          {
            id: 'sync',
            label: 'Save & sync',
            primary: true,
            savingLabel: 'Saving...',
            phaseLabels: {
              setup: 'Setting up...',
              syncing: 'Syncing...',
            },
            onClick: () => handleSave('sync'),
          },
        ]
      : []),
  ];

  return (
    <CatalogSetupWizardShell
      open={open}
      onClose={onClose}
      title={initialProfile ? 'Edit collection profile' : 'Add collection profile'}
      description={stepTitle}
      steps={STEPS}
      step={step}
      onStepBack={() => setStep((s) => s - 1)}
      onStepNext={() => setStep((s) => s + 1)}
      nextDisabled={step === 1 && !draft.post_type}
      isBusy={isBusy}
      savePhase={savePhase}
      activeAction={activeAction}
      finalizeActions={finalizeActions}
      loadingOptions={loadingOptions}
      loadingMessage="Loading post types…"
      emptyOptionsMessage={
        !loadingOptions && postTypeOptions.length === 0
          ? 'No public post types were returned. Check that custom post types are public, then reload this page and try again.'
          : null
      }
    >
      <WizardFormBridge key={formKey} draft={draft} setDraft={setDraft}>
        {step === 1 && (
          <SelectFieldset
            id="post_type"
            label="Post type"
            description="Lists every public WordPress post type—not limited to product and post suggestions."
            options={postTypeSelectOptions}
          />
        )}
        {step === 2 && (
          <InputFieldset
            id="collection"
            label="Collection name"
            description={profileCopy.collectionNameHelp}
            placeholder={defaultCollectionNameFn(draft.post_type)}
          />
        )}
        {step === 3 && draft.post_type === 'product' && (
          <TypesenseWizardProductFieldsStep
            options={options}
            taxonomies={draft.taxonomies}
            wooFields={profileEffectiveWooFields(draft)}
            onTaxonomiesChange={(keys) => setDraft((prev) => ({ ...prev, taxonomies: keys }))}
            onWooFieldsChange={(keys) => setDraft((prev) => ({ ...prev, woo_fields: keys }))}
            wooFieldsIntro={profileCopy.wooFieldsIntro}
          />
        )}
        {step === 3 && draft.post_type !== 'product' && (
          <CheckboxFieldset
            id="taxonomies"
            label="Taxonomies to index"
            description="Object taxonomies for this post type. Used for category/tag filters."
            options={taxonomyOptionsForType}
            type="list"
            cols={2}
          />
        )}
        {step === 4 && (
          <TypesenseWizardCustomFieldsStep
            postType={draft.post_type}
            metaKeys={draft.meta_keys}
            onMetaKeysChange={(keys) => setDraft((prev) => ({ ...prev, meta_keys: keys }))}
            metaFieldOptions={metaFieldOptions}
            loadingMetaFields={loadingMetaFields}
            metaFieldsIntro={profileCopy.metaFieldsIntro}
          />
        )}
        {step === 5 && (
          <div className="space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
            <p>
              <strong>Post type:</strong> {reviewProfile.post_type || '—'}
            </p>
            <p>
              <strong>Collection:</strong> {reviewProfile.collection || '—'}
            </p>
            <p>
              <strong>Taxonomies:</strong>{' '}
              {reviewProfile.taxonomies?.length
                ? reviewProfile.taxonomies.join(', ')
                : 'None'}
            </p>
            {reviewProfile.post_type === 'product' && (
              <p>
                <strong>WooCommerce data:</strong>{' '}
                {reviewProfile.woo_fields?.length
                  ? reviewProfile.woo_fields.join(', ')
                  : 'None'}
              </p>
            )}
            <p>
              <strong>Meta keys:</strong>{' '}
              {reviewProfile.meta_keys?.length
                ? reviewProfile.meta_keys.join(', ')
                : 'None'}
            </p>
          </div>
        )}
      </WizardFormBridge>
    </CatalogSetupWizardShell>
  );
}
