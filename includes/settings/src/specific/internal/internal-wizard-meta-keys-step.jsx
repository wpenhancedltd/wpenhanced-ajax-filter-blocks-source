import React, { useMemo } from 'react';
import { CatalogWizardMetaFieldsStep } from '../catalog/catalog-wizard-meta-fields-step';
import { postTypesToOptions } from '../catalog/catalog-options';

/**
 * Meta keys step for internal index wizard (supports one or many post types).
 */
export function InternalWizardMetaKeysStep({
  options,
  postTypes = [],
  metaKeys,
  onMetaKeysChange,
}) {
  const postTypeLabels = useMemo(() => {
    const map = {};
    postTypesToOptions(options).forEach((row) => {
      map[row.value] = row.label;
    });
    return map;
  }, [options]);

  return (
    <CatalogWizardMetaFieldsStep
      postTypes={postTypes}
      postTypeLabels={postTypeLabels}
      metaKeys={metaKeys}
      onMetaKeysChange={onMetaKeysChange}
      indexPurpose="the built-in SQL index"
    />
  );
}
