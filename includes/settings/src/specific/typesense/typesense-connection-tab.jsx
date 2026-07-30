import React from 'react';
import { InputFieldset } from '@/common/fieldsets/input-fieldset';
import { SelectFieldset } from '@/common/fieldsets/select-fieldset';
import { ButtonFieldset } from '@/common/fieldsets/button-fieldset';
import { useSettingsForm } from '@/common/helpers/settings-form-context';
import { typesenseSettingsPayload } from './typesense-utils';
import { useTypesenseTestButton } from './typesense-hooks';

export function TypesenseConnectionTab() {
  const { values } = useSettingsForm();
  const typesenseBtn = useTypesenseTestButton();

  return (
    <div className="space-y-4">
      <p className="text-sm text-neutral-500 dark:text-neutral-400">
        Connection settings apply to all catalog collections. Save settings after changing host, port, or keys.
      </p>
      <InputFieldset
        id="daf_typesense_host"
        label="Host"
        placeholder="localhost or typesense.example.com"
      />
      <InputFieldset id="daf_typesense_port" label="Port" type="number" min={1} />
      <SelectFieldset
        id="daf_typesense_protocol"
        label="Protocol"
        options={[
          { label: 'HTTPS', value: 'https' },
          { label: 'HTTP', value: 'http' },
        ]}
      />
      <InputFieldset id="daf_typesense_api_key" label="Admin API key" type="password" />
      <InputFieldset
        id="daf_typesense_search_only_key"
        label="Search-only API key (optional)"
        type="password"
      />
      <ButtonFieldset
        id="daf_typesense_test"
        action={() => typesenseBtn.test(typesenseSettingsPayload(values))}
        disabled={typesenseBtn.status === 'loading'}
      >
        {typesenseBtn.status === 'loading'
          ? 'Testing...'
          : typesenseBtn.status === 'success'
            ? typesenseBtn.message
            : typesenseBtn.status === 'error'
              ? typesenseBtn.message
              : 'Test Typesense connection'}
      </ButtonFieldset>
    </div>
  );
}
