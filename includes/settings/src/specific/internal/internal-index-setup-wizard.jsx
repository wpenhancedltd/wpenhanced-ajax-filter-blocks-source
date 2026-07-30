import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SelectFieldset } from '@/common/fieldsets/select-fieldset';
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
  normalizeProfile,
  profileEffectiveWooFields,
} from './internal-utils';
import { TypesenseWizardCustomFieldsStep } from '../typesense/typesense-wizard-custom-fields-step';
import { TypesenseWizardProductFieldsStep } from '../typesense/typesense-wizard-product-fields-step';

const STEPS = [
  { id: 1, title: 'Post type' },
  { id: 2, title: 'Taxonomies' },
  { id: 3, title: 'Custom fields' },
  { id: 4, title: 'Review' },
];

export function InternalIndexSetupWizard({
  open,
  onClose,
  initialProfile,
  existingProfiles,
  onSave,
  onRebuildAfterSave,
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
      taxonomies: [],
      meta_keys: [],
      woo_fields: [],
    }),
    []
  );

  const [draft, setDraft] = useState(emptyDraft);

  const resetWizard = useCallback(() => {
    setStep(1);
    if (initialProfile) {
      const p = normalizeProfile(initialProfile);
      setDraft({
        post_type: p.post_type,
        taxonomies: p.taxonomies,
        meta_keys: Array.isArray(p.meta_keys) ? p.meta_keys : [],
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
    fetchCatalogProfileOptions()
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
  }, [open]);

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
    return normalizeProfile({
      id,
      post_type: postType,
      taxonomies: Array.isArray(draft.taxonomies) ? draft.taxonomies : [],
      meta_keys: Array.isArray(draft.meta_keys) ? draft.meta_keys : [],
      woo_fields: postType === 'product' ? profileEffectiveWooFields(draft) : undefined,
      enabled: initialProfile?.enabled !== false,
    });
  }, [draft, initialProfile]);

  const handleSave = async (mode = 'save') => {
    const profile = buildProfile();
    if (!profile.post_type) return;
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

      if (mode === 'rebuild' && onRebuildAfterSave) {
        setSavePhase('rebuilding');
        await onRebuildAfterSave(ctx);
      }

      onClose();
    } catch (err) {
      console.error('Internal index profile save error:', err);
      window.alert(
        err?.message || 'Could not save index profile. Check settings and try again.'
      );
    } finally {
      setSavePhase(null);
      setActiveAction(null);
    }
  };

  const reviewProfile = buildProfile();
  const stepTitle =
    step === 2 && draft.post_type === 'product' ? 'Product fields' : STEPS[step - 1]?.title;

  const finalizeActions = [
    {
      id: 'save',
      label: 'Save profile',
      savingLabel: 'Saving...',
      onClick: () => handleSave('save'),
    },
    ...(onRebuildAfterSave
      ? [
          {
            id: 'rebuild',
            label: 'Save & rebuild index',
            primary: true,
            savingLabel: 'Saving...',
            phaseLabels: {
              rebuilding: 'Rebuilding...',
            },
            onClick: () => handleSave('rebuild'),
          },
        ]
      : []),
  ];

  return (
    <CatalogSetupWizardShell
      open={open}
      onClose={onClose}
      title={initialProfile ? 'Edit index profile' : 'Add index profile'}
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
            description="One built-in SQL index profile per post type—same model as Typesense collections."
            options={postTypeSelectOptions}
          />
        )}
        {step === 2 && draft.post_type === 'product' && (
          <TypesenseWizardProductFieldsStep
            options={options}
            taxonomies={draft.taxonomies}
            wooFields={profileEffectiveWooFields(draft)}
            onTaxonomiesChange={(keys) => setDraft((prev) => ({ ...prev, taxonomies: keys }))}
            onWooFieldsChange={(keys) => setDraft((prev) => ({ ...prev, woo_fields: keys }))}
          />
        )}
        {step === 2 && draft.post_type !== 'product' && (
          <CheckboxFieldset
            id="taxonomies"
            label="Taxonomies to index"
            description="Object taxonomies for this post type. Used for category and tag filters."
            options={taxonomyOptionsForType}
            type="list"
            cols={2}
          />
        )}
        {step === 3 && (
          <TypesenseWizardCustomFieldsStep
            postType={draft.post_type}
            metaKeys={draft.meta_keys}
            onMetaKeysChange={(keys) => setDraft((prev) => ({ ...prev, meta_keys: keys }))}
            metaFieldOptions={metaFieldOptions}
            loadingMetaFields={loadingMetaFields}
          />
        )}
        {step === 4 && (
          <div className="space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
            <p>
              <strong>Post type:</strong> {reviewProfile.post_type || '—'}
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
