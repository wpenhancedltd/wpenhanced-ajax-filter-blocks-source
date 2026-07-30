import React, { useEffect, useRef, useState } from 'react';
import { InputFieldset } from '@/common/fieldsets/input-fieldset';
import { ButtonFieldset } from '@/common/fieldsets/button-fieldset';
import { useSettingsForm } from '@/common/helpers/settings-form-context';
import { useTypesenseTestButton } from '../typesense/typesense-hooks';
import {
  cloudIndexSettingsPayload,
  fetchCloudIndexStatus,
  openCloudCheckout,
  openCloudPortal,
  REST_BASE,
  getRestNonce,
  CLOUD_INDEX_TIERS,
  formatSubscriptionStatus,
  setCloudSiteIdShort,
} from './cloud-index-utils';

function StatusBadge({ status }) {
  const label = formatSubscriptionStatus(status);
  const tone =
    status === 'active' || status === 'trialing'
      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
      : status === 'past_due'
        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'
        : 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300';

  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${tone}`}>
      {label}
    </span>
  );
}

export function CloudIndexConnectionTab() {
  const { values, setValue } = useSettingsForm();
  const setValueRef = useRef(setValue);
  setValueRef.current = setValue;
  const testBtn = useTypesenseTestButton();
  const [siteInfo, setSiteInfo] = useState(null);
  const [showManual, setShowManual] = useState(false);
  const [billingBusy, setBillingBusy] = useState('');
  const [billingError, setBillingError] = useState('');
  const [statusLoading, setStatusLoading] = useState(true);

  const status = values?.daf_cloud_index_subscription_status || 'none';
  const tier = values?.daf_cloud_index_tier || 'starter';
  const docCount = Number(values?.daf_cloud_index_document_count || 0);
  const docLimit = Number(values?.daf_cloud_index_document_limit || 0);
  const trialEnds = values?.daf_cloud_index_trial_ends_at || '';
  const trialUsed = !!values?.daf_cloud_index_trial_used;
  const hasActiveSub = status === 'active' || status === 'trialing';
  const usagePct = docLimit > 0 ? Math.min(100, Math.round((docCount / docLimit) * 100)) : 0;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `${REST_BASE}de/v1/catalog/typesense-profile-options?engine=cloud`,
          {
            credentials: 'same-origin',
            headers: { 'X-WP-Nonce': getRestNonce() },
          }
        );
        const data = await res.json();
        if (!cancelled && data?.cloud_site) {
          setSiteInfo(data.cloud_site);
          if (data.cloud_site.site_id_short) {
            setCloudSiteIdShort(data.cloud_site.site_id_short);
          }
        }
      } catch (error) {
        console.error('Cloud site info error:', error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setStatusLoading(true);
    setBillingError('');
    (async () => {
      try {
        const data = await fetchCloudIndexStatus();
        if (cancelled) {
          return;
        }
        if (data?.status) {
          const s = data.status;
          const apply = setValueRef.current;
          apply('daf_cloud_index_subscription_status', s.status || 'none');
          apply('daf_cloud_index_tier', s.tier || 'starter');
          apply('daf_cloud_index_document_limit', s.document_limit ?? 0);
          apply('daf_cloud_index_document_count', s.document_count ?? 0);
          apply('daf_cloud_index_trial_ends_at', s.trial_ends_at || '');
          apply('daf_cloud_index_trial_used', !!s.trial_used);
          if (s.api_key) {
            apply('daf_cloud_index_api_key', s.api_key);
          }
        }
        if (data?.refresh_error) {
          setBillingError(String(data.refresh_error));
        }
      } catch (error) {
        if (!cancelled) {
          setBillingError(error?.message || 'Could not load subscription status.');
        }
      } finally {
        if (!cancelled) {
          setStatusLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const returnUrl = `${window.location.origin}${window.location.pathname}?page=divi-engine#divi-ajax-filter/catalog-index`;

  const handleCheckout = async (checkoutTier, mode) => {
    setBillingBusy(`${mode}-${checkoutTier}`);
    setBillingError('');
    try {
      const url = await openCloudCheckout({ tier: checkoutTier, mode, returnUrl });
      if (url) {
        window.location.href = url;
        return;
      }
      setBillingError('Checkout did not return a redirect URL. Check Cloud Index API settings.');
    } catch (error) {
      setBillingError(error?.message || 'Checkout could not be started.');
    } finally {
      setBillingBusy('');
    }
  };

  const handlePortal = async () => {
    setBillingBusy('portal');
    setBillingError('');
    try {
      const url = await openCloudPortal({ returnUrl });
      if (url) {
        window.location.href = url;
        return;
      }
      setBillingError('Billing portal did not return a redirect URL.');
    } catch (error) {
      setBillingError(error?.message || 'Billing portal could not be opened.');
    } finally {
      setBillingBusy('');
    }
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-neutral-500 dark:text-neutral-400">
        Divi Engine hosts the catalog index for Cloud index. Subscribe here to get a scoped API
        key and document limits for your site. Connection details are managed automatically after
        you subscribe.
      </p>

      {siteInfo?.site_uid && (
        <p className="text-sm text-neutral-600 dark:text-neutral-300">
          <strong>Site ID:</strong>{' '}
          <code className="text-xs">{siteInfo.site_uid}</code>
          {siteInfo.site_id_short ? (
            <>
              {' '}
              (collections use prefix <code className="text-xs">de_{siteInfo.site_id_short}_</code>)
            </>
          ) : null}
        </p>
      )}

      <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900/50">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
              Subscription
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              {statusLoading ? (
                <span className="text-sm text-neutral-500 dark:text-neutral-400">
                  Checking subscription…
                </span>
              ) : (
                <StatusBadge status={status} />
              )}
              {!statusLoading && hasActiveSub && tier ? (
                <span className="text-sm capitalize text-neutral-600 dark:text-neutral-400">
                  {tier} plan
                </span>
              ) : null}
            </div>
          </div>
        </div>

        {docLimit > 0 ? (
          <div className="mt-4">
            <div className="flex justify-between text-sm text-neutral-600 dark:text-neutral-400">
              <span>Indexed documents</span>
              <span>
                {docCount.toLocaleString()} / {docLimit.toLocaleString()}
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700">
              <div
                className={`h-full rounded-full ${usagePct >= 100 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                style={{ width: `${usagePct}%` }}
              />
            </div>
          </div>
        ) : null}

        {status === 'trialing' && trialEnds ? (
          <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
            Trial ends {new Date(trialEnds).toLocaleDateString()}.
          </p>
        ) : null}

        {billingError ? (
          <p className="mt-3 text-sm text-red-600 dark:text-red-400">{billingError}</p>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2">
          {!hasActiveSub && !trialUsed ? (
            <ButtonFieldset
              id="daf_cloud_index_start_trial"
              action={() => handleCheckout('starter', 'trial')}
              disabled={!!billingBusy}
            >
              {billingBusy === 'trial-starter' ? 'Redirecting…' : 'Start 14-day trial'}
            </ButtonFieldset>
          ) : null}
          {!hasActiveSub ? (
            <ButtonFieldset
              id="daf_cloud_index_subscribe"
              action={() => handleCheckout(tier || 'starter', 'subscribe')}
              disabled={!!billingBusy}
            >
              {billingBusy === `subscribe-${tier || 'starter'}` ? 'Redirecting…' : 'Subscribe'}
            </ButtonFieldset>
          ) : null}
          {hasActiveSub || status === 'past_due' || status === 'cancelled' ? (
            <ButtonFieldset
              id="daf_cloud_index_portal"
              action={handlePortal}
              disabled={!!billingBusy}
            >
              {billingBusy === 'portal' ? 'Opening…' : 'Manage billing'}
            </ButtonFieldset>
          ) : null}
        </div>

        {!hasActiveSub ? (
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {CLOUD_INDEX_TIERS.map((plan) => (
              <button
                key={plan.id}
                type="button"
                className={`rounded-md border px-3 py-2 text-left text-sm transition ${
                  tier === plan.id
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                    : 'border-neutral-200 dark:border-neutral-700'
                }`}
                onClick={() => setValue('daf_cloud_index_tier', plan.id)}
              >
                <span className="font-medium">{plan.label}</span>
                <span className="mt-1 block text-neutral-500 dark:text-neutral-400">
                  {plan.price} · {plan.documents}
                </span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="space-y-3">
        <ButtonFieldset
          id="daf_cloud_index_test"
          action={() => testBtn.test(cloudIndexSettingsPayload(values))}
          disabled={testBtn.status === 'loading'}
        >
          {testBtn.status === 'loading'
            ? 'Testing...'
            : testBtn.status === 'success'
              ? testBtn.message
              : testBtn.status === 'error'
                ? testBtn.message
                : 'Test Cloud index connection'}
        </ButtonFieldset>
      </div>

      <div>
        <button
          type="button"
          className="text-sm text-neutral-600 underline dark:text-neutral-400"
          onClick={() => setShowManual((v) => !v)}
        >
          {showManual ? 'Hide manual connection' : 'Manual connection (support)'}
        </button>
        {showManual ? (
          <div className="mt-3">
            <InputFieldset id="daf_cloud_index_api_key" label="API key" type="password" />
            <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
              Only use this if support gave you a key directly. Subscribed sites receive a key
              automatically.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
