import React, { useMemo, useState } from 'react';
import { Button } from '@/common/components/button';
import { CheckboxFieldset } from '@/common/fieldsets/checkbox-fieldset';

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

export function TypesenseWizardCustomFieldsStep({
  postType,
  metaKeys,
  onMetaKeysChange,
  metaFieldOptions,
  loadingMetaFields,
  metaFieldsIntro = 'Choose post meta keys to store in Typesense as optional meta_* string fields.',
}) {
  const [manualInput, setManualInput] = useState('');

  const selected = Array.isArray(metaKeys) ? metaKeys : [];
  const discovered = metaFieldOptions?.meta_fields || [];
  const discoveredKeys = useMemo(
    () => discovered.map((row) => row.key).filter(Boolean),
    [discovered]
  );

  const checkboxOptions = useMemo(
    () =>
      discovered.map((row) => {
        const tag = sourceLabel(row.source);
        return {
          value: row.key,
          label: tag ? `${row.label} (${tag})` : row.label,
          description: row.key !== row.label ? row.key : undefined,
        };
      }),
    [discovered]
  );

  const manualOnlyKeys = useMemo(
    () => selected.filter((key) => !discoveredKeys.includes(key)),
    [selected, discoveredKeys]
  );

  const discoveredSelected = useMemo(
    () => selected.filter((key) => discoveredKeys.includes(key)),
    [selected, discoveredKeys]
  );

  const setSelected = (next) => {
    const unique = [...new Set((next || []).map(normalizeMetaKey).filter(Boolean))];
    onMetaKeysChange(unique);
  };

  const toggleDiscovered = (keys) => {
    setSelected([...manualOnlyKeys, ...keys]);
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

  const acfOn = metaFieldOptions?.acf_available;
  const scfOn = metaFieldOptions?.scf_available;
  const hasFieldApi = acfOn || scfOn;

  return (
    <div className="space-y-4">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        {metaFieldsIntro}{' '}
        When Advanced Custom Fields or Secure Custom
        Fields is active, fields assigned to <strong>{postType || 'this post type'}</strong> are listed below.
        You can also add any custom meta key manually.
      </p>

      {loadingMetaFields && (
        <p className="text-sm text-neutral-500">Loading custom fields for {postType}…</p>
      )}

      {!loadingMetaFields && hasFieldApi && discovered.length === 0 && (
        <p className="text-sm text-amber-700 dark:text-amber-200">
          No {scfOn ? 'Secure Custom Fields' : 'ACF'} field groups are assigned to this post type. Add fields
          manually below, or assign field groups in {scfOn ? 'SCF' : 'ACF'} first.
        </p>
      )}

      {!loadingMetaFields && !hasFieldApi && (
        <p className="text-sm text-neutral-500">
          Install Advanced Custom Fields or Secure Custom Fields to pick fields from a list, or add meta keys
          manually.
        </p>
      )}

      {!loadingMetaFields && discovered.length > 0 && (
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
              Fields from {scfOn ? 'Secure Custom Fields' : 'ACF'}
            </span>
            <Button
              type="button"
              plain
              className="text-xs"
              onClick={() => setSelected([...manualOnlyKeys, ...discoveredKeys])}
            >
              Select all
            </Button>
            <Button type="button" plain className="text-xs" onClick={() => setSelected(manualOnlyKeys)}>
              Clear all
            </Button>
          </div>
          <div className="max-h-64 overflow-y-auto rounded-lg border border-neutral-200 p-3 dark:border-neutral-700">
            <CheckboxFieldset
              label=""
              options={checkboxOptions}
              value={discoveredSelected}
              onChange={toggleDiscovered}
              type="list"
              cols={2}
            />
          </div>
        </div>
      )}

      <div>
        <p className="mb-2 text-sm font-medium text-neutral-800 dark:text-neutral-200">Add custom field</p>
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
