import React, { useMemo } from 'react';
import {
  postTypeSlug,
  postTypesToOptions,
  productTaxonomyGroups,
  taxonomiesForPostType,
  taxonomyRowValue,
} from '../catalog/catalog-options';
import { WizardTaxonomySection } from '../catalog/catalog-wizard-steps';

function mapTaxonomyOptions(taxList) {
  return (taxList || []).map((t) => ({
    label: t.label || t.name || t.value,
    value: taxonomyRowValue(t),
    name: taxonomyRowValue(t),
  }));
}

function ProductTaxonomySections({ options, taxonomies, onTaxonomiesChange }) {
  const productGroups = useMemo(() => productTaxonomyGroups(options), [options]);

  return (
    <div className="space-y-4">
      <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">Products</p>
      <WizardTaxonomySection
        title="Product taxonomies"
        description="Standard product categories and tags (for example product_cat, product_tag)."
        options={mapTaxonomyOptions(productGroups.taxonomies)}
        selected={taxonomies}
        onChange={onTaxonomiesChange}
      />
      <WizardTaxonomySection
        title="Product attributes"
        description="WooCommerce attribute taxonomies (pa_color, pa_size, and other pa_* taxonomies)."
        options={mapTaxonomyOptions(productGroups.attributes)}
        selected={taxonomies}
        onChange={onTaxonomiesChange}
      />
    </div>
  );
}

export function InternalWizardTaxonomiesStep({
  options,
  selectedPostTypes,
  taxonomies,
  onTaxonomiesChange,
}) {
  const postTypeLabels = useMemo(() => {
    const map = new Map();
    postTypesToOptions(options).forEach((row) => map.set(row.value, row.label));
    return map;
  }, [options]);

  const selected = (selectedPostTypes || []).filter(Boolean);

  if (selected.length === 0) {
    return (
      <p className="text-sm text-amber-700 dark:text-amber-200">
        Select post types in step 1 first.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Choose taxonomies to store in the built-in SQL index for category, tag, and attribute filters.
        Only taxonomies for the post types you selected are shown, grouped by post type.
      </p>

      {selected.map((pt) => {
        if (pt === 'product') {
          return (
            <ProductTaxonomySections
              key={pt}
              options={options}
              taxonomies={taxonomies}
              onTaxonomiesChange={onTaxonomiesChange}
            />
          );
        }

        const label = postTypeLabels.get(pt) || pt;
        const taxList = mapTaxonomyOptions(taxonomiesForPostType(options, pt));

        return (
          <WizardTaxonomySection
            key={pt}
            title={label}
            description={`Taxonomies for ${label} (${pt})`}
            options={taxList}
            selected={taxonomies}
            onChange={onTaxonomiesChange}
          />
        );
      })}
    </div>
  );
}
