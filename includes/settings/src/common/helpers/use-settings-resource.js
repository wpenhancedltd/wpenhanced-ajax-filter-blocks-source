import { useEffect, useMemo, useState } from 'react';
import { mergeSettingsWithSchemaDefaults } from './merge-settings-defaults';

const REST_BASE = (typeof window !== 'undefined' && window.diviEngineApiSettings?.restUrl)
  ? window.diviEngineApiSettings.restUrl.replace(/\/?$/, '/')
  : '/wp-json/';
const REST_NONCE = (typeof window !== 'undefined' && window.diviEngineApiSettings?.nonce) || '';

const getRestNamespace = () => {
  const organization = (typeof window !== 'undefined' && window.diviEngineSettingsObject?.organization) || 'divi-engine';
  return organization === 'wp-enhanced' ? 'wpe/v1' : 'de/v1';
};

export function useSettingsResource({ slug, defaults = {} }) {
  const [initialValues, setInitialValues] = useState(defaults);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'

  const REST_NAMESPACE = getRestNamespace();

  // --- I/O ---
  const load = async () => {
    const res = await fetch(`${REST_BASE}${REST_NAMESPACE}/settings/${slug}`, {
      credentials: 'same-origin',
      headers: { 'X-WP-Nonce': REST_NONCE },
    });
    if (!res.ok) throw new Error(`Load failed: ${res.status}`);
    return res.json();
  };

  const save = async (data) => {
    const res = await fetch(`${REST_BASE}${REST_NAMESPACE}/settings/${slug}`, {
      method: 'PUT',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'X-WP-Nonce': REST_NONCE,
      },
      body: JSON.stringify(data), // send RAW object
    });
    if (!res.ok) throw new Error(`Save failed: ${res.status}`);
    return res.json();
  };

  // --- bootstrap once ---
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const server = await load();
        if (!alive) return;
        setInitialValues(mergeSettingsWithSchemaDefaults(defaults, server || {}));
      } catch (e) {
        console.error(e);
        setInitialValues(defaults);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [slug]);

  // expose a small API
  return useMemo(() => ({
    slug,
    loading,
    initialValues,
    defaults,
    saveState,
    async saveWithState(values) {
      try {
        setSaveState('saving');
        await save(values);
        setSaveState('saved');
        setTimeout(() => setSaveState('idle'), 1200);
        return 'success';
      } catch (e) {
        console.error(e);
        setSaveState('error');
        setTimeout(() => setSaveState('idle'), 2000);
        return 'error';
      }
    },
  }), [slug, loading, initialValues, defaults, saveState]);
}
