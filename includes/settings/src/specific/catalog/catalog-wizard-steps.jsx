import React from 'react';
import { Button } from '@/common/components/button';
import { CheckboxFieldset } from '@/common/fieldsets/checkbox-fieldset';
import { SettingsFormProvider } from '@/common/helpers/settings-form-context';

export function WizardFormBridge({ draft, setDraft, children }) {
  return (
    <SettingsFormProvider initialValues={draft} onChange={setDraft}>
      {children}
    </SettingsFormProvider>
  );
}

export function WizardStepIndicator({ steps, currentStep }) {
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {steps.map((s) => (
        <span
          key={s.id}
          className={`rounded-full px-2 py-0.5 text-xs ${
            s.id === currentStep
              ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200'
              : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
          }`}
        >
          {s.title}
        </span>
      ))}
    </div>
  );
}

function taxonomyValue(row) {
  return row?.name || row?.value || '';
}

export function WizardTaxonomySection({ title, description, options, selected, onChange }) {
  const values = options.map((row) => taxonomyValue(row)).filter(Boolean);
  const selectedInSection = selected.filter((value) => values.includes(value));

  const checkboxOptions = options.map((row) => ({
    label: row.label || taxonomyValue(row),
    value: taxonomyValue(row),
  }));

  const setSectionSelected = (nextSectionValues) => {
    const other = selected.filter((value) => !values.includes(value));
    onChange([...other, ...nextSectionValues]);
  };

  if (options.length === 0) {
    return (
      <p className="text-sm text-neutral-500">
        No {title.toLowerCase()} found.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">{title}</span>
        <Button type="button" plain className="text-xs cursor-pointer" onClick={() => setSectionSelected(values)}>
          Select all
        </Button>
        <Button type="button" plain className="text-xs cursor-pointer" onClick={() => setSectionSelected([])}>
          Clear all
        </Button>
      </div>
      {description && (
        <p className="text-sm text-neutral-500 dark:text-neutral-400">{description}</p>
      )}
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
