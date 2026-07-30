import { useState } from 'react';
import { REST_BASE, REST_NONCE } from './elasticsearch-utils';

function useButtonStatus() {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const setLoading = (msg = '') => {
    setStatus('loading');
    setMessage(msg || '');
  };
  const setProgress = (msg) => {
    setStatus('loading');
    setMessage(msg || '');
  };
  const setSuccess = (msg) => {
    setStatus('success');
    setMessage(msg);
    setTimeout(() => setStatus('idle'), 4000);
  };
  const setError = (msg) => {
    setStatus('error');
    setMessage(msg);
    setTimeout(() => setStatus('idle'), 3500);
  };
  return { status, message, setLoading, setProgress, setSuccess, setError };
}

export function useElasticsearchTestButton() {
  const { status, message, setLoading, setSuccess, setError } = useButtonStatus();
  const test = async (payload) => {
    setLoading();
    try {
      const res = await fetch(`${REST_BASE}de/v1/catalog/elasticsearch-test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': REST_NONCE,
        },
        body: JSON.stringify(payload || {}),
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.message || 'Connection failed');
      }
      setSuccess(data.message || 'Connection successful.');
    } catch (error) {
      console.error('Elasticsearch test error:', error);
      setError(error.message || 'Connection failed.');
    }
  };
  return { test, status, message };
}

export function useElasticsearchSetupButton() {
  const { status, message, setLoading, setSuccess, setError } = useButtonStatus();
  const setup = async (payload) => {
    setLoading();
    try {
      const res = await fetch(`${REST_BASE}de/v1/catalog/elasticsearch-setup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': REST_NONCE,
        },
        body: JSON.stringify(payload || {}),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || data.code || 'Setup failed');
      }
      if (!data.success) {
        const parts = [data.message || 'Setup failed'];
        const firstErr = Array.isArray(data.errors) && data.errors.length ? data.errors[0] : null;
        if (firstErr?.message) {
          parts.push(firstErr.message);
        }
        throw new Error(parts.filter(Boolean).join(' '));
      }
      const msg = data.message || 'Elasticsearch indices are ready.';
      if (data.partial && Array.isArray(data.errors) && data.errors.length) {
        const firstErr = data.errors[0];
        const detail = [msg];
        if (firstErr?.message) {
          detail.push(firstErr.message);
        }
        setError(detail.filter(Boolean).join(' '));
        return data;
      }
      setSuccess(msg);
      return data;
    } catch (error) {
      console.error('Elasticsearch setup error:', error);
      setError(error.message || 'Setup failed.');
      return null;
    }
  };
  return { setup, status, message };
}

export function useElasticsearchSyncButton() {
  const { status, message, setLoading, setProgress, setSuccess, setError } = useButtonStatus();

  const syncChunk = async (payload) => {
    const res = await fetch(`${REST_BASE}de/v1/catalog/elasticsearch-sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-WP-Nonce': REST_NONCE,
      },
      body: JSON.stringify(payload || { limit: 500, post_offset: 0 }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Sync failed');
    }
    return data;
  };

  /**
   * Sync one or more profiles in 500-item chunks until the catalog is fully indexed.
   * Pass profile_id / post_type for a single profile, or omit both to sync every enabled profile.
   */
  const sync = async (payload = {}, options = {}) => {
    const { onProgress } = options;
    setLoading('Syncing…');
    try {
      const base = { limit: 500, ...(payload || {}) };
      const profiles = Array.isArray(options.profiles) ? options.profiles : null;

      let totalSynced = 0;
      let totalFailed = 0;
      let grandTotal = 0;
      let lastData = null;

      const syncProfileFully = async (extra = {}) => {
        let offset = 0;
        let profileTotal = 0;
        for (let i = 0; i < 10000; i++) {
          const data = await syncChunk({ ...base, ...extra, post_offset: offset });
          lastData = data;
          totalSynced += Number(data.synced) || 0;
          totalFailed += Number(data.failed) || 0;
          const chunkTotal = Number(data.total_posts) || 0;
          if (chunkTotal > 0) {
            profileTotal = chunkTotal;
          }
          const done = Math.min(
            Number(data.next_offset) || totalSynced + totalFailed,
            profileTotal || Number(data.next_offset) || totalSynced + totalFailed
          );
          const totalLabel = profileTotal > 0 ? profileTotal : null;
          const progressMsg = totalLabel
            ? `Syncing ${done}/${totalLabel}…`
            : `Syncing ${done}…`;
          setProgress(progressMsg);
          if (typeof onProgress === 'function') {
            onProgress({
              synced: totalSynced,
              failed: totalFailed,
              offset,
              next_offset: data.next_offset,
              has_more: !!data.has_more,
              total_posts: profileTotal,
              message: progressMsg,
              profile: extra,
            });
          }
          if (!data.has_more) {
            grandTotal += profileTotal || done;
            break;
          }
          const next = Number(data.next_offset);
          if (!Number.isFinite(next) || next <= offset) {
            grandTotal += profileTotal || done;
            break;
          }
          offset = next;
        }
      };

      if (profiles && profiles.length > 0) {
        for (const profile of profiles) {
          await syncProfileFully({
            profile_id: profile.id,
            post_type: profile.post_type,
          });
        }
      } else if (base.profile_id || base.post_type) {
        await syncProfileFully({
          profile_id: base.profile_id,
          post_type: base.post_type,
        });
      } else {
        await syncProfileFully();
      }

      const totalPart = grandTotal > 0 ? ` of ${grandTotal}` : '';
      const msg = `Synced ${totalSynced}${totalPart} posts (${totalFailed} failed).`;
      setSuccess(msg);
      return {
        ...(lastData || {}),
        success: true,
        message: msg,
        synced: totalSynced,
        failed: totalFailed,
        total_posts: grandTotal,
        has_more: false,
      };
    } catch (error) {
      console.error('Elasticsearch sync error:', error);
      setError(error.message || 'Sync failed.');
      return null;
    }
  };

  return { sync, status, message };
}

export function useElasticsearchDeleteIndexButton() {
  const { status, message, setLoading, setSuccess, setError } = useButtonStatus();
  const deleteIndex = async (payload) => {
    setLoading();
    try {
      const res = await fetch(`${REST_BASE}de/v1/catalog/elasticsearch-delete-index`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-WP-Nonce': REST_NONCE,
        },
        body: JSON.stringify(payload || {}),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Delete failed');
      }
      setSuccess(data.message || 'Index deleted.');
      return data;
    } catch (error) {
      console.error('Elasticsearch delete index error:', error);
      setError(error.message || 'Delete failed.');
      return null;
    }
  };
  return { deleteIndex, status, message };
}
