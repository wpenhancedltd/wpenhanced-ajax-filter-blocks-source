import React, { useMemo } from 'react';
import { Button } from '@/common/components/button';
import { CheckboxFieldset } from '@/common/fieldsets/checkbox-fieldset';

function taxonomyValue(row) {
  return row?.name || row?.value || '';
}

function TaxonomySection({ title, description, options, selected, onChange }) {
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
        No {title.toLowerCase()} found for this post type.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">{title}</span>
        <Button type="button" plain className="text-xs" onClick={() => setSectionSelected(values)}>
          Select all
        </Button>
        <Button type="button" plain className="text-xs" onClick={() => setSectionSelected([])}>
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

export function TypesenseWizardProductFieldsStep({
  options,
  taxonomies,
  wooFields,
  onTaxonomiesChange,
  onWooFieldsChange,
  wooFieldsIntro = 'Built-in product fields synced into Typesense when selected.',
}) {
  const productGroups = useMemo(() => {
    const found = (options?.post_types || []).find((row) => (row?.name || row?.value) === 'product');
    if (found?.product_groups) {
      return found.product_groups;
    }
    const all = options?.taxonomies_by_type?.product || found?.taxonomies || [];
    const taxonomiesList = [];
    const attributesList = [];
    all.forEach((row) => {
      const value = taxonomyValue(row);
      const isAttribute = row.is_attribute || (value && value.startsWith('pa_'));
      if (isAttribute) {
        attributesList.push(row);
      } else {
        taxonomiesList.push(row);
      }
    });
    return {
      taxonomies: taxonomiesList,
      attributes: attributesList,
      builtin_fields: options?.product_builtin_fields || [
        { key: 'sku', label: 'SKU' },
        { key: 'price', label: 'Price' },
      ],
    };
  }, [options]);

  const selectedTaxonomies = Array.isArray(taxonomies) ? taxonomies : [];
  const selectedWooFields = Array.isArray(wooFields) ? wooFields : [];

  const wooCheckboxOptions = (productGroups.builtin_fields || []).map((field) => ({
    label: field.label || field.key,
    value: field.key,
    description: field.synced ? 'Indexed when enabled and collection is synced.' : undefined,
  }));

  const wooValues = wooCheckboxOptions.map((row) => row.value);

  return (
    <div className="space-y-6">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Choose product categories, attribute filters, and built-in WooCommerce data for this
        collection. Categories and attributes are stored together for indexing; this step only
        separates them in the UI.
      </p>

      <TaxonomySection
        title="Product taxonomies"
        description="Standard product categories and tags (for example product_cat, product_tag)."
        options={productGroups.taxonomies || []}
        selected={selectedTaxonomies}
        onChange={onTaxonomiesChange}
      />

      <TaxonomySection
        title="Product attributes"
        description="WooCommerce attribute taxonomies (pa_color, pa_size, and other pa_* taxonomies)."
        options={productGroups.attributes || []}
        selected={selectedTaxonomies}
        onChange={onTaxonomiesChange}
      />

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
            WooCommerce data
          </span>
          <Button
            type="button"
            plain
            className="text-xs"
            onClick={() => onWooFieldsChange(wooValues)}
          >
            Select all
          </Button>
          <Button type="button" plain className="text-xs" onClick={() => onWooFieldsChange([])}>
            Clear all
          </Button>
        </div>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          {wooFieldsIntro}
        </p>
        <div className="rounded-lg border border-neutral-200 p-3 dark:border-neutral-700">
          <CheckboxFieldset
            label=""
            options={wooCheckboxOptions}
            value={selectedWooFields.filter((key) => wooValues.includes(key))}
            onChange={onWooFieldsChange}
            type="list"
            cols={2}
          />
        </div>
      </div>
    </div>
  );
}
