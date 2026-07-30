import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@/common/components/button';
import { CheckboxFieldset } from '@/common/fieldsets/checkbox-fieldset';
import { fetchCatalogMetaFieldOptions } from './catalog-options';

function normalizeMetaKey(value) {
  return String(value || '')
    .trim()
    .replace(/\s+/g, '_');
}

function sourceLabel(source) {
  if (source === 'scf') return 'SCF';
  if (source === 'acf') return 'ACF';
  return '';
}

function MetaFieldCheckboxSection({ title, description, fields, selected, onChange }) {
  const keys = useMemo(() => (fields || []).map((row) => row.key).filter(Boolean), [fields]);

  const checkboxOptions = useMemo(
    () =>
      (fields || []).map((row) => {
        const tag = sourceLabel(row.source);
        return {
          value: row.key,
          label: tag ? `${row.label} (${tag})` : row.label,
          description: row.key !== row.label ? row.key : undefined,
        };
      }),
    [fields]
  );

  const selectedInSection = useMemo(
    () => selected.filter((key) => keys.includes(key)),
    [selected, keys]
  );

  const setSectionSelected = (nextSectionValues) => {
    const other = selected.filter((key) => !keys.includes(key));
    onChange([...other, ...nextSectionValues]);
  };

  if (keys.length === 0) {
    return (
      <p className="text-sm text-neutral-500 dark:text-neutral-400">
        No custom fields found for {title.toLowerCase()}.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">{title}</span>
        <Button type="button" plain className="text-xs cursor-pointer" onClick={() => setSectionSelected(keys)}>
          Select all
        </Button>
        <Button type="button" plain className="text-xs cursor-pointer" onClick={() => setSectionSelected([])}>
          Clear all
        </Button>
      </div>
      {description && <p className="text-sm text-neutral-500 dark:text-neutral-400">{description}</p>}
      <div className="max-h-48 overflow-y-auto rounded-lg border border-neutral-200 p-3 dark:border-neutral-700">
        <CheckboxFieldset
          label=""
          options={checkboxOptions}
          value={selectedInSection}
          onChange={setSectionSelected}
          type="list"
          cols={2}
        />
      </div>
    </div>
  );
}

/**
 * Shared meta fields step for catalog wizards (internal index, etc.).
 * Supports one or many post types with per–post-type field groups.
 */
export function CatalogWizardMetaFieldsStep({
  postTypes = [],
  postTypeLabels = {},
  metaKeys,
  onMetaKeysChange,
  indexPurpose = 'the built-in SQL index',
}) {
  const selectedTypes = Array.isArray(postTypes) ? postTypes.filter(Boolean) : [];
  const [optionsByType, setOptionsByType] = useState({});
  const [loading, setLoading] = useState(false);
  const [manualInput, setManualInput] = useState('');

  const selected = Array.isArray(metaKeys) ? metaKeys : [];

  useEffect(() => {
    if (selectedTypes.length === 0) {
      setOptionsByType({});
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    Promise.all(
      selectedTypes.map((pt) =>
        fetchCatalogMetaFieldOptions(pt).then((data) => [pt, data])
      )
    )
      .then((entries) => {
        if (cancelled) return;
        const next = {};
        entries.forEach(([pt, data]) => {
          next[pt] = data || { meta_fields: [], acf_available: false, scf_available: false };
        });
        setOptionsByType(next);
      })
      .catch(() => {
        if (!cancelled) setOptionsByType({});
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedTypes.join(',')]);

  const discoveredKeys = useMemo(() => {
    const keys = new Set();
    Object.values(optionsByType).forEach((data) => {
      (data?.meta_fields || []).forEach((row) => {
        if (row?.key) keys.add(row.key);
      });
    });
    return keys;
  }, [optionsByType]);

  const manualOnlyKeys = useMemo(
    () => selected.filter((key) => !discoveredKeys.has(key)),
    [selected, discoveredKeys]
  );

  const setSelected = (next) => {
    const unique = [...new Set((next || []).map(normalizeMetaKey).filter(Boolean))];
    onMetaKeysChange(unique);
  };

  const addManualKey = () => {
    const key = normalizeMetaKey(manualInput);
    if (!key) return;
    if (!selected.includes(key)) {
      setSelected([...selected, key]);
    }
    setManualInput('');
  };

  const removeManualKey = (key) => {
    setSelected(selected.filter((k) => k !== key));
  };

  const anyFieldApi = selectedTypes.some(
    (pt) => optionsByType[pt]?.acf_available || optionsByType[pt]?.scf_available
  );

  if (selectedTypes.length === 0) {
    return (
      <p className="text-sm text-amber-700 dark:text-amber-200">
        Select post types in step 1 first.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Choose post meta keys to store in {indexPurpose}. When Advanced Custom Fields or Secure Custom
        Fields is active, fields assigned to each post type are listed below. You can also add any
        custom meta key manually.
      </p>

      {loading && (
        <p className="text-sm text-neutral-500">Loading custom fields for selected post types…</p>
      )}

      {!loading && !anyFieldApi && (
        <p className="text-sm text-neutral-500">
          Install Advanced Custom Fields or Secure Custom Fields to pick fields from a list, or add
          meta keys manually.
        </p>
      )}

      {!loading &&
        selectedTypes.map((pt) => {
          const data = optionsByType[pt] || { meta_fields: [] };
          const label = postTypeLabels[pt] || pt;
          const scfOn = data.scf_available;
          const acfOn = data.acf_available;
          const fields = data.meta_fields || [];

          if (!fields.length && !acfOn && !scfOn) {
            return null;
          }

          return (
            <MetaFieldCheckboxSection
              key={pt}
              title={selectedTypes.length > 1 ? `${label} (${pt})` : label}
              description={
                selectedTypes.length > 1
                  ? `Fields from ${scfOn ? 'Secure Custom Fields' : 'ACF'} for ${label}.`
                  : scfOn || acfOn
                  ? `Fields from ${scfOn ? 'Secure Custom Fields' : 'ACF'} assigned to ${label}.`
                  : undefined
              }
              fields={fields}
              selected={selected}
              onChange={setSelected}
            />
          );
        })}

      <div>
        <p className="mb-2 text-sm font-medium text-neutral-800 dark:text-neutral-200">
          Add custom field
        </p>
        <p className="mb-2 text-sm text-neutral-500">Any post meta key not listed above.</p>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            className="min-w-[12rem] flex-1 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-600 dark:bg-neutral-900"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder="venue"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addManualKey();
              }
            }}
          />
          <Button type="button" outline onClick={addManualKey} disabled={!normalizeMetaKey(manualInput)}>
            Add
          </Button>
        </div>
      </div>

      {manualOnlyKeys.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium text-neutral-800 dark:text-neutral-200">Manual keys</p>
          <ul className="flex flex-wrap gap-2">
            {manualOnlyKeys.map((key) => (
              <li
                key={key}
                className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-1 text-xs dark:bg-neutral-800"
              >
                <code>{key}</code>
                <button
                  type="button"
                  className="text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
                  onClick={() => removeManualKey(key)}
                  aria-label={`Remove ${key}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        <strong>{selected.length}</strong> field{selected.length === 1 ? '' : 's'} selected
      </p>
    </div>
  );
}
