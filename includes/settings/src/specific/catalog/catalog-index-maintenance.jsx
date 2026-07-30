import React from 'react';
import { ToggleFieldset } from '@/common/fieldsets/toggle-fieldset';
import { SelectFieldset } from '@/common/fieldsets/select-fieldset';
import { InputFieldset } from '@/common/fieldsets/input-fieldset';

/**
 * Advanced, schedule, and rate-limit settings for catalog index engines.
 */
export function CatalogIndexMaintenance() {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-base font-semibold dark:text-white">Advanced</h3>
        <ToggleFieldset
          id="daf_catalog_hybrid_fallback"
          label="Hybrid fallback to WordPress"
          help="When the active engine cannot satisfy a filter state, use the legacy query path instead of returning no results."
        />
        <InputFieldset
          id="daf_catalog_max_ids"
          label="Maximum post IDs per request"
          type="number"
          min={100}
          max={50000}
          help="Caps how many IDs catalog engines may return before the main query runs."
        />
        <ToggleFieldset
          id="daf_catalog_flush_cache_on_rebuild"
          label="Flush transient cache when rebuilding internal index"
        />
      </div>

      <div className="space-y-4 pt-4 border-t border-neutral-200 dark:border-neutral-700">
        <h3 className="text-base font-semibold dark:text-white">Indexing schedule</h3>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Choose when catalog data is refreshed automatically. Save settings after changing the
          schedule.
        </p>
        <ToggleFieldset
          id="daf_catalog_incremental_on_save"
          label="Update index when content is saved"
          help="Keeps the search index in sync when you publish or update posts and products."
        />
        <SelectFieldset
          id="daf_catalog_internal_rebuild_schedule"
          label="Scheduled full rebuild"
          help="Manual means you rebuild from this screen or your workflow. Daily uses WordPress cron for a full rebuild."
          options={[
            { label: 'Manual only', value: 'manual' },
            { label: 'Daily (WordPress cron)', value: 'daily' },
          ]}
        />
        <ToggleFieldset
          id="daf_catalog_cron_sync_external"
          label="Also sync Typesense / Elasticsearch on daily schedule"
          help="When a daily rebuild runs, also batch-sync external search profiles in chunks."
          showIf={{ daf_catalog_internal_rebuild_schedule: 'daily' }}
        />
      </div>

      <div className="space-y-4 pt-4 border-t border-neutral-200 dark:border-neutral-700">
        <h3 className="text-base font-semibold dark:text-white">Rate limiting</h3>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Limits how many filter requests each visitor can make per minute on the public site.
        </p>
        <ToggleFieldset
          id="daf_catalog_rate_limit_enabled"
          label="Enable rate limiting"
          help="Applies to public filter requests that use the catalog index."
        />
        <InputFieldset
          id="daf_catalog_rate_limit_per_minute"
          label="Requests per minute"
          type="number"
          min={1}
          max={10000}
          help="Maximum catalog-related filter requests allowed per IP address each minute."
          showIf={{ daf_catalog_rate_limit_enabled: true }}
        />
      </div>
    </div>
  );
}
