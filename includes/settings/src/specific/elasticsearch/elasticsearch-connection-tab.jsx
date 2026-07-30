import React from 'react';
import { InputFieldset } from '@/common/fieldsets/input-fieldset';
import { SelectFieldset } from '@/common/fieldsets/select-fieldset';
import { ToggleFieldset } from '@/common/fieldsets/toggle-fieldset';
import { ButtonFieldset } from '@/common/fieldsets/button-fieldset';
import { useSettingsForm } from '@/common/helpers/settings-form-context';
import { elasticsearchSettingsPayload } from './elasticsearch-utils';
import { useElasticsearchTestButton } from './elasticsearch-hooks';

export function ElasticsearchConnectionTab() {
  const { values } = useSettingsForm();
  const esBtn = useElasticsearchTestButton();

  return (
    <div className="space-y-4">
      <p className="text-sm text-neutral-500 dark:text-neutral-400">
        Connection settings are used to ping your Elasticsearch cluster and run direct catalog
        search. Save settings after changing host, port, or credentials.
      </p>
      <ToggleFieldset
        id="daf_elasticsearch_enabled"
        label="Use Elasticsearch for catalog queries"
      />
      <ToggleFieldset
        id="daf_elasticsearch_fallback_wp"
        label="Fall back to WordPress when Elasticsearch returns no IDs"
        showIf={{ daf_elasticsearch_enabled: true }}
      />
      <InputFieldset
        id="daf_elasticsearch_host"
        label="Host"
        placeholder="127.0.0.1 or elasticsearch.example.com"
      />
      <InputFieldset id="daf_elasticsearch_port" label="Port" type="number" min={1} />
      <SelectFieldset
        id="daf_elasticsearch_protocol"
        label="Protocol"
        options={[
          { label: 'HTTP', value: 'http' },
          { label: 'HTTPS', value: 'https' },
        ]}
      />
      <InputFieldset id="daf_elasticsearch_username" label="Username (optional)" />
      <InputFieldset id="daf_elasticsearch_password" label="Password (optional)" type="password" />
      <InputFieldset
        id="daf_elasticsearch_index_prefix"
        label="Index prefix"
        help="Prefix for future direct index names (e.g. daf_)."
      />
      <ButtonFieldset
        id="daf_elasticsearch_test"
        action={() => esBtn.test(elasticsearchSettingsPayload(values))}
        disabled={esBtn.status === 'loading'}
      >
        {esBtn.status === 'loading'
          ? 'Testing...'
          : esBtn.status === 'success'
            ? esBtn.message
            : esBtn.status === 'error'
              ? esBtn.message
              : 'Test Elasticsearch connection'}
      </ButtonFieldset>
    </div>
  );
}
