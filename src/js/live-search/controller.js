/**
 * Divi Machine live search: Search Posts module + optional site-wide form enhancement.
 */
/* global jQuery */

function getL10n() {
  return typeof window !== 'undefined' && window.dmach_live_search_object
    ? window.dmach_live_search_object
    : {};
}

/**
 * Opt-in live-search console debug. Enable one of:
 * - URL: ?dmach_ls_debug=1
 * - DevTools: localStorage.setItem('dmach_ls_debug', '1'); location.reload()
 * - PHP: dmach_live_search_object.debug.enabled (Machine debug option)
 *
 * @returns {boolean}
 */
function lsDebugEnabled() {
  try {
    if (typeof window === 'undefined' || !window.location) {
      return false;
    }
    if (/[?&]dmach_ls_debug=1(?:&|$)/.test(String(window.location.search || ''))) {
      return true;
    }
    if (typeof localStorage !== 'undefined' && localStorage.getItem('dmach_ls_debug') === '1') {
      return true;
    }
    const o = window.dmach_live_search_object;
    if (o && o.debug && o.debug.enabled) {
      return true;
    }
  } catch (e) {
    return false;
  }
  return false;
}

/**
 * @param {...unknown} args
 */
function lsDebug() {
  if (!lsDebugEnabled()) {
    return;
  }
  const a = Array.prototype.slice.call(arguments);
  a.unshift('[dmach-live-search]');
  // eslint-disable-next-line no-console
  console.log.apply(console, a);
}

/**
 * Always-on development console (source bundle). Flip to false before shipping a release-only build if desired.
 * Support/debug logging remains on lsDebug / ?dmach_ls_debug=1 / localStorage / PHP debug flag.
 *
 * @param {...unknown} args
 */
var DMACH_LS_DEV_CONSOLE = true;
function lsDevLog() {
  if (!DMACH_LS_DEV_CONSOLE) {
    return;
  }
  const a = Array.prototype.slice.call(arguments);
  a.unshift('[dmach-live-search:dev]');
  try {
    // eslint-disable-next-line no-console
    console.log.apply(console, a);
  } catch (e) {
    /* noop */
  }
}

function uid() {
  return 'dmach-ls-' + Math.random().toString(36).slice(2, 10);
}

function parseConfig(raw) {
  if (!raw || typeof raw !== 'string') {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function normalizeRestUrl(base) {
  if (!base || typeof base !== 'string') {
    return '';
  }
  return base.replace(/\/?$/, '/');
}

/**
 * Match PHP `LiveSearchConfig::sanitize_css_color` (hex, rgb, rgba).
 *
 * @param {unknown} value
 * @returns {string}
 */
function sanitizeCssColor(value) {
  if (value == null || typeof value !== 'string') {
    return '';
  }
  const s = value.trim();
  if (!s) {
    return '';
  }
  if (/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(s)) {
    return s;
  }
  if (/^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i.test(s)) {
    return s;
  }
  if (/^rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(0|1|0?\.\d+)\s*\)$/i.test(s)) {
    return s;
  }
  return '';
}

/** @type {Array<[string, string]>} camelCase config key, CSS custom property on `.dmach-live-search-scope` */
var PANEL_THEME_PROPS = [
  ['panelBackgroundColor', '--dmach-ls-panel-bg'],
  ['panelBorderColor', '--dmach-ls-panel-border'],
  ['headerTextColor', '--dmach-ls-head-fg'],
  ['itemTitleColor', '--dmach-ls-title'],
  ['itemMutedColor', '--dmach-ls-muted'],
  ['footerBackgroundColor', '--dmach-ls-foot-bg'],
  ['optionHoverBackgroundColor', '--dmach-ls-option-hover'],
  ['pageButtonBackgroundColor', '--dmach-ls-btn-bg'],
  ['pageButtonTextColor', '--dmach-ls-btn-fg'],
  ['pageButtonBorderColor', '--dmach-ls-btn-border'],
];

/**
 * Apply design-tab colors to the live search root (invalidates to defaults when empty).
 *
 * @param {HTMLElement} scopeEl
 * @param {object} config
 */
function applyPanelThemeToScope(scopeEl, config) {
  if (!scopeEl || !config || typeof config !== 'object') {
    return;
  }
  for (var i = 0; i < PANEL_THEME_PROPS.length; i++) {
    var key = PANEL_THEME_PROPS[i][0];
    var prop = PANEL_THEME_PROPS[i][1];
    var snake = key.replace(/[A-Z]/g, function (m) {
      return '_' + m.toLowerCase();
    });
    var raw = config[key] != null ? config[key] : config[snake];
    var c = sanitizeCssColor(raw);
    if (c) {
      scopeEl.style.setProperty(prop, c);
    } else {
      scopeEl.style.removeProperty(prop);
    }
  }
  var muted = sanitizeCssColor(config.itemMutedColor != null ? config.itemMutedColor : config.item_muted_color);
  if (muted) {
    scopeEl.style.setProperty('--dmach-ls-price', muted);
  } else {
    scopeEl.style.removeProperty('--dmach-ls-price');
  }
}

function postLiveSearch(body, signal) {
  const l10n = getL10n();
  const url = normalizeRestUrl(l10n.restUrl || '') + 'live-search';
  const headers = {
    'Content-Type': 'application/json',
  };
  if (l10n.nonce) {
    headers['X-WP-Nonce'] = l10n.nonce;
  }
  lsDebug('POST', url, body);
  lsDevLog('REST POST', url, body);
  return fetch(url, {
    method: 'POST',
    headers: headers,
    body: JSON.stringify(body),
    credentials: 'same-origin',
    signal: signal,
  }).then(function (res) {
    if (!res.ok) {
      lsDebug('POST error', res.status, res.statusText);
      return Promise.reject(new Error('live-search HTTP ' + res.status));
    }
    return res.json();
  });
}

/**
 * @param {object} body
 * @param {AbortSignal} signal
 * @returns {Promise<object>}
 */
function postAutosuggest(body, signal) {
  const l10n = getL10n();
  const url = normalizeRestUrl(l10n.restUrl || '') + 'autosuggest';
  const headers = {
    'Content-Type': 'application/json',
  };
  if (l10n.nonce) {
    headers['X-WP-Nonce'] = l10n.nonce;
  }
  lsDebug('POST autosuggest', url, body);
  lsDevLog('REST POST autosuggest', url, body);
  return fetch(url, {
    method: 'POST',
    headers: headers,
    body: JSON.stringify(body),
    credentials: 'same-origin',
    signal: signal,
  }).then(function (res) {
    if (!res.ok) {
      lsDebug('POST autosuggest error', res.status, res.statusText);
      return Promise.reject(new Error('autosuggest HTTP ' + res.status));
    }
    return res.json();
  });
}

var autosuggestBusyCount = 0;

function setAutosuggestArchiveLoadingSuppressed(on) {
  if (typeof document === 'undefined' || !document.body) {
    return;
  }
  if (on) {
    autosuggestBusyCount += 1;
    document.body.classList.add('dmach-ls-autosuggest-busy');
    return;
  }
  autosuggestBusyCount = Math.max(0, autosuggestBusyCount - 1);
  if (autosuggestBusyCount === 0) {
    document.body.classList.remove('dmach-ls-autosuggest-busy');
  }
}

function debounce(fn, ms) {
  let t;
  return function () {
    const ctx = this;
    const args = arguments;
    clearTimeout(t);
    t = setTimeout(function () {
      fn.apply(ctx, args);
    }, ms);
  };
}

/**
 * Wraps the visible field so the suggestions panel can use `position: absolute; top: 100%`
 * (anchored to the field row) without covering the input or growing document flow.
 *
 * @param {HTMLElement|null} fieldWrap
 * @returns {HTMLElement|null}
 */
function ensureDropdownAnchor(fieldWrap) {
  if (!fieldWrap || !fieldWrap.parentNode) {
    return null;
  }
  const p = fieldWrap.parentElement;
  if (p && p.classList && p.classList.contains('dmach-live-search__anchor')) {
    return p;
  }
  const anchor = document.createElement('div');
  anchor.className = 'dmach-live-search__anchor';
  fieldWrap.parentNode.insertBefore(anchor, fieldWrap);
  anchor.appendChild(fieldWrap);
  return anchor;
}

/**
 * Full-width "full results" region: under the field row, and never between the text field
 * and the submit control when the button is on the same flex row.
 *
 * @param {HTMLFormElement} form
 * @param {HTMLElement} inline
 * @param {HTMLElement|null} anchor
 * @param {HTMLElement} panel
 */
function placeDmachLiveSearchInline(form, inline, anchor, panel) {
  if (!form || !inline) {
    return;
  }

  if (form.classList && form.classList.contains('dmach-search-form')) {
    const items = form.querySelector('.dmach-search-items');
    const buttonWrap = form.querySelector('.button_container');
    if (items) {
      if (buttonWrap && items.contains(buttonWrap)) {
        if (inline.previousElementSibling === items) {
          return;
        }
        items.insertAdjacentElement('afterend', inline);
        return;
      }
      if (buttonWrap && !items.contains(buttonWrap)) {
        if (inline.previousElementSibling === buttonWrap) {
          return;
        }
        buttonWrap.insertAdjacentElement('afterend', inline);
        return;
      }
      if (inline.previousElementSibling === items) {
        return;
      }
      items.insertAdjacentElement('afterend', inline);
      return;
    }
  }

  if (!form.classList || !form.classList.contains('dmach-search-form')) {
    if (form.lastElementChild === inline) {
      return;
    }
    form.appendChild(inline);
    return;
  }

  if (anchor) {
    if (inline.previousElementSibling === anchor) {
      return;
    }
    anchor.parentNode.insertBefore(inline, anchor.nextSibling);
  } else if (panel) {
    if (inline.previousElementSibling === panel) {
      return;
    }
    panel.insertAdjacentElement('afterend', inline);
  } else if (!form.contains(inline) || form.lastElementChild !== inline) {
    form.appendChild(inline);
  }
}

function normalizeOutputMode(mode) {
  const m = (mode == null ? '' : String(mode)).toLowerCase();
  if (m === 'full' || m === 'dropdown_inline' || m === 'dropdown_only') {
    return m;
  }
  return 'dropdown_only';
}

/**
 * @param {HTMLInputElement|null} input
 * @returns {object|null}
 */
function parseTsLiveFromInput(input) {
  if (!input || typeof input.getAttribute !== 'function') {
    return null;
  }
  const raw = input.getAttribute('data-dmach-ts-live');
  if (!raw || typeof raw !== 'string') {
    return null;
  }
  try {
    const o = JSON.parse(raw);
    return o && typeof o === 'object' ? o : null;
  } catch (e) {
    return null;
  }
}

/**
 * @param {HTMLFormElement} form
 * @returns {object}
 */
function serializeFormState(form) {
  const out = {};
  if (!form || typeof form !== 'object') {
    return out;
  }
  try {
    const fd = new FormData(form);
    fd.forEach(function (val, key) {
      if (Object.prototype.hasOwnProperty.call(out, key)) {
        if (!Array.isArray(out[key])) {
          out[key] = [out[key]];
        }
        out[key].push(val);
      } else {
        out[key] = val;
      }
    });
  } catch (e) {
    return out;
  }
  return out;
}

/**
 * @param {HTMLElement} el
 * @param {string} name
 * @param {object} detail
 */
function dispatchLiveSearchEvent(el, name, detail) {
  if (!el || typeof el.dispatchEvent !== 'function') {
    return;
  }
  try {
    el.dispatchEvent(new CustomEvent(name, { bubbles: false, cancelable: false, detail: detail || {} }));
  } catch (e) {
    /* IE / very old browsers */
  }
}

function normalizeTemplateStyle(ts) {
  const t = (ts == null ? '' : String(ts)).toLowerCase();
  if (t === 'minimal' || t === '') {
    return 'style_1';
  }
  if (t === 'style_1' || t === 'style_2' || t === 'loop_layout') {
    return t;
  }
  return 'style_1';
}

/**
 * @param {object} cfg
 * @param {string} camel
 * @param {string} snake
 * @param {boolean} defaultOn
 * @returns {boolean}
 */
function readLiveSearchBool(cfg, camel, snake, defaultOn) {
  const v = Object.prototype.hasOwnProperty.call(cfg, camel) ? cfg[camel] : cfg[snake];
  if (v === undefined || v === null) {
    return defaultOn;
  }
  if (typeof v === 'boolean') {
    return v;
  }
  const s = String(v).toLowerCase();
  if (s === 'off' || s === 'false' || s === '0') {
    return false;
  }
  if (s === 'on' || s === 'true' || s === '1') {
    return true;
  }
  return defaultOn;
}

/**
 * @param {object} config
 * @param {string} requestTemplateStyle lowercased `template_style` from the request
 * @returns {object|null} include_fields for POST body, or null to omit
 */
function buildIncludeFieldsForRest(config, requestTemplateStyle) {
  const t = (requestTemplateStyle || '').toLowerCase();
  if (t !== 'style_1' && t !== 'style_2') {
    return null;
  }
  const direct = config.include_fields || config.includeFields;
  if (direct && typeof direct === 'object' && !Array.isArray(direct)) {
    return direct;
  }
  const isRich = t === 'style_2';
  return {
    image: isRich,
    title: true,
    author: readLiveSearchBool(config, 'showMetaAuthor', 'show_meta_author', false),
    date: readLiveSearchBool(config, 'showMetaDate', 'show_meta_date', true),
    categories: readLiveSearchBool(config, 'showMetaCategories', 'show_meta_categories', true),
    tags: readLiveSearchBool(config, 'showMetaTags', 'show_meta_tags', true),
    other_taxonomies: readLiveSearchBool(
      config,
      'showMetaOtherTaxonomies',
      'show_meta_other_taxonomies',
      false
    ),
    link_terms: readLiveSearchBool(config, 'linkTermArchives', 'link_term_archives', false),
  };
}

function metaLineHasContent(meta) {
  if (!meta || typeof meta !== 'object') {
    return false;
  }
  if (meta.author && String(meta.author).trim()) {
    return true;
  }
  if (meta.date && String(meta.date).trim()) {
    return true;
  }
  const terms = meta.terms;
  if (terms && typeof terms === 'object') {
    var k;
    for (k in terms) {
      if (Object.prototype.hasOwnProperty.call(terms, k)) {
        var arr = terms[k];
        if (Array.isArray(arr) && arr.length) {
          return true;
        }
      }
    }
  }
  return false;
}

/**
 * @param {HTMLElement} parent
 * @param {object} meta
 */
function appendMetaLine(parent, meta) {
  if (!parent || !metaLineHasContent(meta)) {
    return;
  }
  var row = document.createElement('div');
  row.className = 'dmach-live-search__row-meta';
  var parts = [];
  var author = (meta.author && String(meta.author).trim()) || '';
  var date = (meta.date && String(meta.date).trim()) || '';
  if (author) {
    var sa = document.createElement('span');
    sa.className = 'dmach-live-search__meta-part dmach-live-search__meta-author';
    sa.textContent = author;
    parts.push(sa);
  }
  if (date) {
    var sd = document.createElement('span');
    sd.className = 'dmach-live-search__meta-part dmach-live-search__meta-date';
    sd.textContent = date;
    parts.push(sd);
  }
  var terms = meta.terms;
  if (terms && typeof terms === 'object') {
    var keys = Object.keys(terms);
    var i;
    for (i = 0; i < keys.length; i++) {
      var arr2 = terms[keys[i]];
      if (!Array.isArray(arr2)) {
        continue;
      }
      var j;
      for (j = 0; j < arr2.length; j++) {
        var term = arr2[j];
        if (term && typeof term === 'object' && term.name) {
          var name = String(term.name);
          var u = (term.url && String(term.url)) || '';
          if (u) {
            var lnk = document.createElement('a');
            lnk.className = 'dmach-live-search__meta-term-link';
            lnk.href = u;
            lnk.textContent = name;
            parts.push(lnk);
          } else {
            var st = document.createElement('span');
            st.className = 'dmach-live-search__meta-part dmach-live-search__meta-term';
            st.textContent = name;
            parts.push(st);
          }
        } else if (typeof term === 'string' && term) {
          var st2 = document.createElement('span');
          st2.className = 'dmach-live-search__meta-part dmach-live-search__meta-term';
          st2.textContent = term;
          parts.push(st2);
        }
      }
    }
  }
  var p;
  for (p = 0; p < parts.length; p++) {
    if (p > 0) {
      row.appendChild(document.createTextNode(' \u00b7 '));
    }
    row.appendChild(parts[p]);
  }
  parent.appendChild(row);
}

function formatShowingRange(pag) {
  if (!pag || !pag.total) {
    return '';
  }
  const per = Math.max(1, parseInt(pag.per_page, 10) || 10);
  const pg = Math.max(1, parseInt(pag.page, 10) || 1);
  const total = parseInt(pag.total, 10) || 0;
  const from = total === 0 ? 0 : (pg - 1) * per + 1;
  const to = Math.min(pg * per, total);
  const tpl =
    (getL10n().strings && getL10n().strings.showingRange) ||
    'Showing {from}–{to} of {total}';
  return tpl
    .replace(/\{from\}/g, String(from))
    .replace(/\{to\}/g, String(to))
    .replace(/\{total\}/g, String(total));
}

function updatePanelHead(headEl, pag, showResultCount) {
  if (!headEl) {
    return;
  }
  if (showResultCount === false) {
    headEl.setAttribute('hidden', '');
    headEl.textContent = '';
    return;
  }
  const text = formatShowingRange(pag);
  if (!text) {
    headEl.setAttribute('hidden', '');
    headEl.textContent = '';
    return;
  }
  headEl.removeAttribute('hidden');
  headEl.textContent = text;
}

/**
 * Page numbers and ellipsis for compact footer pagination (1-based current).
 * @param {number} current
 * @param {number} total
 * @returns {Array<number|'ellipsis'>}
 */
function getLiveSearchPaginationSequence(current, total) {
  if (total < 2) {
    return [];
  }
  if (total <= 7) {
    const out = [];
    for (var i = 1; i <= total; i++) {
      out.push(i);
    }
    return out;
  }
  const W = 2;
  const items = new Set();
  items.add(1);
  items.add(total);
  for (var p = current - W; p <= current + W; p++) {
    if (p >= 1 && p <= total) {
      items.add(p);
    }
  }
  const sorted = Array.from(items).sort(function (a, b) {
    return a - b;
  });
  const out = [];
  for (var j = 0; j < sorted.length; j++) {
    if (j > 0 && sorted[j] - sorted[j - 1] > 1) {
      out.push('ellipsis');
    }
    out.push(sorted[j]);
  }
  return out;
}

function pageLabel(tpl, pageNum) {
  const t = (tpl && String(tpl)) || 'Page {page}';
  return t.replace(/\{page\}/g, String(pageNum));
}

function updatePaginationFooter(footEl, pag, onGoToPage, enablePagination) {
  if (!footEl) {
    return;
  }
  footEl.innerHTML = '';
  if (enablePagination === false) {
    footEl.setAttribute('hidden', '');
    return;
  }
  if (!pag || !pag.total) {
    footEl.setAttribute('hidden', '');
    return;
  }
  const tp = parseInt(pag.total_pages, 10) || 0;
  const p = parseInt(pag.page, 10) || 1;
  if (tp < 2) {
    footEl.setAttribute('hidden', '');
    return;
  }
  footEl.removeAttribute('hidden');
  const s = getL10n().strings || {};
  const seq = getLiveSearchPaginationSequence(p, tp);
  const nav = document.createElement('nav');
  nav.className = 'dmach-live-search__pagination-nav';
  nav.setAttribute(
    'aria-label',
    s.paginationNav != null ? s.paginationNav : 'Pagination'
  );
  const list = document.createElement('div');
  list.className = 'dmach-live-search__page-list';
  for (var k = 0; k < seq.length; k++) {
    if (seq[k] === 'ellipsis') {
      const el = document.createElement('span');
      el.className = 'dmach-live-search__page-ellipsis';
      el.setAttribute('aria-hidden', 'true');
      el.textContent = '\u2026';
      list.appendChild(el);
      continue;
    }
    const n = seq[k];
    const isCurrent = n === p;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dmach-live-search__page-btn dmach-live-search__page-btn--num';
    if (isCurrent) {
      btn.className += ' dmach-live-search__page-btn--active';
    }
    btn.textContent = String(n);
    if (isCurrent) {
      btn.setAttribute(
        'aria-label',
        pageLabel(s.currentPage || 'Page {page}, current', n)
      );
      btn.setAttribute('aria-current', 'page');
      btn.disabled = true;
    } else {
      btn.setAttribute('aria-label', pageLabel(s.goToPage || 'Go to page {page}', n));
      (function (page) {
        btn.addEventListener('click', function (ev) {
          ev.preventDefault();
          onGoToPage(page);
        });
      })(n);
    }
    list.appendChild(btn);
  }
  nav.appendChild(list);
  footEl.appendChild(nav);
}

function setLoopViewActive(ui, isLoop) {
  if (!ui.loopHost) {
    return;
  }
  if (isLoop) {
    ui.list.setAttribute('hidden', '');
    ui.list.removeAttribute('role');
    ui.loopHost.removeAttribute('hidden');
  } else {
    ui.list.removeAttribute('hidden');
    ui.list.setAttribute('role', 'listbox');
    ui.loopHost.setAttribute('hidden', '');
    ui.loopHost.innerHTML = '';
  }
}

function ensureUiShell(scopeEl, form, input) {
  ensureInputLoadingUi(input);
  const fieldWrap = input && input.closest('.dmach-live-search__field');
  const anchor = ensureDropdownAnchor(fieldWrap);

  let live = scopeEl.querySelector('.dmach-live-search__live');
  if (!live) {
    live = document.createElement('div');
    live.className = 'dmach-live-search__live';
  }
  let panel = scopeEl.querySelector('.dmach-live-search__panel');
  if (!panel) {
    panel = document.createElement('div');
    panel.className = 'dmach-live-search__panel';
    panel.setAttribute('hidden', '');
    panel.setAttribute('role', 'region');
  }

  let head = panel.querySelector('.dmach-live-search__head');
  if (!head) {
    head = document.createElement('div');
    head.className = 'dmach-live-search__head';
    head.setAttribute('hidden', '');
  }
  let body = panel.querySelector('.dmach-live-search__body');
  if (!body) {
    body = document.createElement('div');
    body.className = 'dmach-live-search__body';
  }
  let list = body.querySelector('.dmach-live-search__list') || panel.querySelector('.dmach-live-search__list');
  if (!list) {
    list = document.createElement('ul');
    list.className = 'dmach-live-search__list';
    list.setAttribute('role', 'listbox');
  }
  if (list.parentElement !== body) {
    if (list.parentNode) {
      list.parentNode.removeChild(list);
    }
    body.appendChild(list);
  }
  let loopHost = body.querySelector('.dmach-live-search__loop-host');
  if (!loopHost) {
    loopHost = document.createElement('div');
    loopHost.className = 'dmach-live-search__loop-host';
    loopHost.setAttribute('hidden', '');
  }
  if (loopHost.parentElement !== body) {
    if (loopHost.parentNode) {
      loopHost.parentNode.removeChild(loopHost);
    }
    body.appendChild(loopHost);
  }
  let foot = panel.querySelector('.dmach-live-search__foot');
  if (!foot) {
    foot = document.createElement('div');
    foot.className = 'dmach-live-search__foot';
    foot.setAttribute('hidden', '');
  }
  if (head.parentNode) {
    head.parentNode.removeChild(head);
  }
  if (body.parentNode) {
    body.parentNode.removeChild(body);
  }
  if (foot.parentNode) {
    foot.parentNode.removeChild(foot);
  }
  panel.appendChild(head);
  panel.appendChild(body);
  panel.appendChild(foot);

  let inline = scopeEl.querySelector('.dmach-live-search__inline');
  if (!inline) {
    inline = document.createElement('div');
    inline.className = 'dmach-live-search__inline';
  }

  if (anchor) {
    if (live.parentElement !== anchor) {
      anchor.appendChild(live);
    }
    const panelParent = fieldWrap || anchor;
    if (panel.parentElement !== panelParent) {
      panelParent.appendChild(panel);
    }
  } else {
    if (!form.contains(live)) {
      form.appendChild(live);
    }
    if (panel.parentElement !== live) {
      live.insertAdjacentElement('afterend', panel);
    }
  }

  placeDmachLiveSearchInline(form, inline, anchor, panel);
  return {
    live: live,
    panel: panel,
    head: head,
    body: body,
    foot: foot,
    list: list,
    loopHost: loopHost,
    inline: inline,
  };
}

/** Class added to Divi section/row/column while the suggestions panel is open (stacking + hooks). */
var PANEL_ANCESTOR_ELEVATED_CLASS = 'dmach-live-search--panel-open-stack';
var PANEL_ANCESTOR_Z_INDEX = '999';
/** Closest ancestors to raise so the dropdown clears lower Divi modules (their z-index rises down the page). */
var PANEL_ANCESTOR_SELECTORS = ['.et_pb_column', '.et_pb_row', '.et_pb_section'];

/**
 * Raise or restore Divi builder ancestors so the absolutely positioned panel stacks above content below.
 *
 * @param {HTMLElement|null} panel
 * @param {boolean} elevated
 */
function syncPanelAncestorStacking(panel, elevated) {
  if (!panel || typeof panel.closest !== 'function') {
    return;
  }
  var i;
  var el;
  if (elevated) {
    for (i = 0; i < PANEL_ANCESTOR_SELECTORS.length; i++) {
      el = panel.closest(PANEL_ANCESTOR_SELECTORS[i]);
      if (!el) {
        continue;
      }
      if (!el.hasAttribute('data-dmach-ls-prev-zindex')) {
        el.setAttribute('data-dmach-ls-prev-zindex', el.style.zIndex || '');
      }
      el.classList.add(PANEL_ANCESTOR_ELEVATED_CLASS);
      el.style.zIndex = PANEL_ANCESTOR_Z_INDEX;
    }
  } else {
    for (i = 0; i < PANEL_ANCESTOR_SELECTORS.length; i++) {
      el = panel.closest(PANEL_ANCESTOR_SELECTORS[i]);
      if (!el || !el.classList.contains(PANEL_ANCESTOR_ELEVATED_CLASS)) {
        continue;
      }
      el.classList.remove(PANEL_ANCESTOR_ELEVATED_CLASS);
      var prevZ = el.getAttribute('data-dmach-ls-prev-zindex');
      el.removeAttribute('data-dmach-ls-prev-zindex');
      if (prevZ === '' || prevZ == null) {
        el.style.removeProperty('z-index');
      } else {
        el.style.zIndex = prevZ;
      }
    }
  }
}

/**
 * Fill a suggestion title node, highlighting the first case-insensitive match of `query` (if any).
 *
 * @param {HTMLElement} el
 * @param {string} title
 * @param {string} query
 */
function setRowTitleWithOptionalHighlight(el, title, query) {
  if (!el) {
    return;
  }
  el.textContent = '';
  el.classList.remove('dmach-live-search__row-title--has-hit');
  const t = title == null ? '' : String(title);
  const q = query == null ? '' : String(query).trim();
  if (!t) {
    return;
  }
  if (!q) {
    el.textContent = t;
    return;
  }
  const idx = t.toLowerCase().indexOf(q.toLowerCase());
  if (idx < 0) {
    el.textContent = t;
    return;
  }
  el.classList.add('dmach-live-search__row-title--has-hit');
  const before = t.slice(0, idx);
  const match = t.slice(idx, idx + q.length);
  const after = t.slice(idx + q.length);
  if (before) {
    el.appendChild(document.createTextNode(before));
  }
  const span = document.createElement('span');
  span.className = 'dmach-live-search__query-hit';
  span.textContent = match;
  el.appendChild(span);
  if (after) {
    el.appendChild(document.createTextNode(after));
  }
}

function setPanelOpen(ui, open) {
  if (open) {
    ui.panel.removeAttribute('hidden');
    syncPanelAncestorStacking(ui.panel, true);
  } else {
    syncPanelAncestorStacking(ui.panel, false);
    ui.panel.setAttribute('hidden', '');
    ui.list.innerHTML = '';
    ui.list.removeAttribute('hidden');
    ui.list.setAttribute('role', 'listbox');
    if (ui.head) {
      ui.head.setAttribute('hidden', '');
      ui.head.textContent = '';
    }
    if (ui.foot) {
      ui.foot.setAttribute('hidden', '');
      ui.foot.innerHTML = '';
    }
    if (ui.loopHost) {
      ui.loopHost.setAttribute('hidden', '');
      ui.loopHost.innerHTML = '';
    }
  }
}

/**
 * Section label for combined autosuggest + live-search dropdown.
 *
 * @param {'suggestions'|'results'} key
 * @returns {string}
 */
function getCombinedSectionLabel(key) {
  const strings = (getL10n().strings && typeof getL10n().strings === 'object') ? getL10n().strings : {};
  if (key === 'suggestions') {
    return strings.suggestionsSection || 'Suggestions';
  }
  return strings.resultsSection || 'Results';
}

/**
 * Option nodes only (excludes section label LIs).
 *
 * @param {HTMLElement} list
 * @returns {NodeListOf<Element>|HTMLElement[]}
 */
function getDropdownOptionEls(list) {
  if (!list || !list.querySelectorAll) {
    return [];
  }
  return list.querySelectorAll('[role="option"]');
}

/**
 * Normalize REST dropdown_items into listbox item objects.
 *
 * @param {Array<object>} items
 * @param {string} listId
 * @param {string} source autosuggest|live
 * @param {number} startIndex
 * @returns {Array<object>}
 */
function mapRestDropdownItems(items, listId, source, startIndex) {
  const base = Array.isArray(items) ? items : [];
  const start = startIndex || 0;
  return base.map(function (it, i) {
    const idx = start + i;
    return {
      title: it.title,
      url: it.url,
      image_url: it.image_url || '',
      excerpt: it.excerpt || '',
      price_html: it.price_html || '',
      suggestion_type: it.suggestion_type || '',
      meta:
        it.meta && typeof it.meta === 'object'
          ? it.meta
          : { author: '', date: '', terms: {} },
      __source: source,
      __optId: listId + '-opt-' + idx,
    };
  });
}

/**
 * @param {HTMLUListElement|HTMLElement} list
 * @param {Array<object>} items
 * @param {number} activeIndex
 * @param {string} rowStyle
 * @param {string} highlightQuery trimmed query for match styling (may be empty)
 */
function renderDropdownItems(list, items, activeIndex, rowStyle, highlightQuery) {
  list.innerHTML = '';
  const hq = highlightQuery == null ? '' : String(highlightQuery);
  const hasSuggest = items.some(function (it) {
    return it && it.__source === 'autosuggest';
  });
  const hasLive = items.some(function (it) {
    return it && it.__source === 'live';
  });
  const showSections = hasSuggest && hasLive;
  let lastSource = null;

  items.forEach(function (item, idx) {
    if (showSections && item.__source && item.__source !== lastSource) {
      lastSource = item.__source;
      const header = document.createElement('li');
      header.className = 'dmach-live-search__section-label';
      header.setAttribute('role', 'presentation');
      header.textContent =
        item.__source === 'autosuggest'
          ? getCombinedSectionLabel('suggestions')
          : getCombinedSectionLabel('results');
      list.appendChild(header);
    }

    const itemStyle =
      item.__source === 'autosuggest' ? 'style_1' : rowStyle;
    const isRich = itemStyle === 'style_2';
    const li = document.createElement('li');
    li.setAttribute('role', 'option');
    li.setAttribute('id', item.__optId);
    li.setAttribute('aria-selected', idx === activeIndex ? 'true' : 'false');
    li.setAttribute('data-dmach-ls-index', String(idx));
    li.tabIndex = -1;
    if (!isRich) {
      li.className = 'dmach-live-search__option dmach-live-search__option--style1';
      if (item.__source === 'autosuggest') {
        li.className += ' dmach-live-search__option--phrase';
      }
      const inner = document.createElement('div');
      inner.className = 'dmach-live-search__option-inner';
      const t = document.createElement('div');
      t.className = 'dmach-live-search__row-title';
      setRowTitleWithOptionalHighlight(t, item.title || '', hq);
      inner.appendChild(t);
      appendMetaLine(inner, item.meta);
      li.appendChild(inner);
    } else {
      li.className = 'dmach-live-search__option dmach-live-search__option--style2';
      const row = document.createElement('div');
      row.className = 'dmach-live-search__row';
      if (item.image_url) {
        const media = document.createElement('div');
        media.className = 'dmach-live-search__row-media';
        const img = document.createElement('img');
        img.className = 'dmach-live-search__row-img';
        img.src = item.image_url;
        img.alt = '';
        media.appendChild(img);
        row.appendChild(media);
      }
      const rowBody = document.createElement('div');
      rowBody.className = 'dmach-live-search__row-body';
      const t = document.createElement('div');
      t.className = 'dmach-live-search__row-title';
      setRowTitleWithOptionalHighlight(t, item.title || '', hq);
      rowBody.appendChild(t);
      appendMetaLine(rowBody, item.meta);
      if (item.excerpt) {
        const ex = document.createElement('div');
        ex.className = 'dmach-live-search__row-excerpt';
        ex.textContent = item.excerpt;
        rowBody.appendChild(ex);
      }
      if (item.price_html) {
        const pr = document.createElement('div');
        pr.className = 'dmach-live-search__row-price';
        pr.textContent = item.price_html;
        rowBody.appendChild(pr);
      }
      row.appendChild(rowBody);
      li.appendChild(row);
    }
    list.appendChild(li);
  });
}

function announce(liveEl, text) {
  if (!liveEl) {
    return;
  }
  liveEl.textContent = '';
  if (text) {
    liveEl.textContent = text;
  }
}

/**
 * Prefer a visible text/search control. Search Posts may output a hidden `s` input
 * before the Filter Posts Item field; binding only the first `name="s"` misses typing.
 *
 * @param {HTMLFormElement} form
 * @returns {HTMLInputElement|null}
 */
function resolveLiveSearchInput(form) {
  const candidates = form.querySelectorAll('input[name="s"], input[type="search"]');
  let fallback = null;
  for (let i = 0; i < candidates.length; i++) {
    const el = candidates[i];
    const t = (el.getAttribute('type') || 'text').toLowerCase();
    if (t === 'hidden' || el.disabled) {
      continue;
    }
    if (t === 'text' || t === 'search' || t === '') {
      return el;
    }
    fallback = fallback || el;
  }
  return fallback || candidates[0] || null;
}

/**
 * Wraps the search input in a field container and adds a right-side loading indicator.
 *
 * @param {HTMLInputElement} input
 * @returns {{ wrap: HTMLElement, loading: HTMLSpanElement }|null}
 */
function ensureInputLoadingUi(input) {
  if (!input || !input.parentNode) {
    return null;
  }
  let wrap = input.closest('.dmach-live-search__field');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'dmach-live-search__field';
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);
  }
  let loading = wrap.querySelector('.dmach-live-search__loading');
  if (!loading) {
    loading = document.createElement('span');
    loading.className = 'dmach-live-search__loading';
    loading.setAttribute('hidden', '');
    loading.setAttribute('aria-hidden', 'true');
    wrap.appendChild(loading);
  }
  return { wrap: wrap, loading: loading };
}

/**
 * @param {HTMLSpanElement|null} loading
 * @param {HTMLInputElement} input
 * @param {boolean} on
 */
function setInputLoading(loading, input, on) {
  if (!loading) {
    return;
  }
  const wrap = loading.parentElement;
  if (on) {
    loading.removeAttribute('hidden');
    loading.setAttribute('aria-hidden', 'false');
    if (wrap) {
      wrap.classList.add('dmach-live-search__field--busy');
    }
    input.setAttribute('aria-busy', 'true');
  } else {
    loading.setAttribute('hidden', '');
    loading.setAttribute('aria-hidden', 'true');
    if (wrap) {
      wrap.classList.remove('dmach-live-search__field--busy');
    }
    input.removeAttribute('aria-busy');
  }
}

function syncHiddenSearchInputs(form, value) {
  form.querySelectorAll('input[name="s"][type="hidden"]').forEach(function (h) {
    h.value = value;
  });
}

/**
 * @param {HTMLElement} scopeEl
 * @param {HTMLFormElement} form
 * @param {object} config Module or synthetic config
 * @param {string} scopeId REST scope_id
 */
function bindScope(scopeEl, form, config, scopeId) {
  const input = resolveLiveSearchInput(form);
  if (!input) {
    lsDebug('bindScope: no visible input in form', form);
    lsDevLog('bindScope: abort — no visible input[name=s] / type=search in form', {
      formClass: form && form.className,
      inputsNamedS: form ? form.querySelectorAll('input[name="s"]').length : 0,
    });
    return;
  }

  const ts = parseTsLiveFromInput(input) || {};
  const merged = Object.assign({}, config, ts);
  try {
    const cont = input.closest('.search_filter_cont');
    const dpt = cont && cont.getAttribute('data-post-type');
    if (dpt && String(dpt).trim()) {
      const pt = String(dpt).trim();
      merged.postType = pt;
      merged.post_type = pt;
    }
  } catch (e) {
    /* noop */
  }
  lsDevLog('bindScope: merged config (parent + data-dmach-ts-live)', {
    scopeId: scopeId,
    parentHandler: String(
      merged.parentHandler ||
        merged.parent_handler ||
        (merged.context === 'ajax_filter_module' ? 'ajax_filter' : 'search_posts')
    ).toLowerCase(),
    postType: merged.postType || merged.post_type,
    enableAutocomplete: merged.enableAutocomplete,
    enableAutoSuggest: merged.enableAutoSuggest,
    enableLiveFiltering: merged.enableLiveFiltering,
    minChars: merged.minChars,
    debounceMs: merged.debounceMs,
  });
  lsDebug('bindScope', {
    scopeId: scopeId,
    parentHandler: String(
      merged.parentHandler ||
        merged.parent_handler ||
        (merged.context === 'ajax_filter_module' ? 'ajax_filter' : 'search_posts')
    ).toLowerCase(),
    hasTsLive: !!Object.keys(ts).length,
    enableAutocomplete: merged.enableAutocomplete,
    enableAutoSuggest: merged.enableAutoSuggest,
    enableLiveFiltering: merged.enableLiveFiltering,
  });
  const parentHandler = String(
    merged.parentHandler ||
      merged.parent_handler ||
      (merged.context === 'ajax_filter_module' ? 'ajax_filter' : 'search_posts')
  ).toLowerCase();

  let enableAutocomplete = merged.enableAutocomplete;
  if (enableAutocomplete === undefined && parentHandler === 'search_posts') {
    enableAutocomplete = true;
  }
  enableAutocomplete = enableAutocomplete === true;
  const enableAutoSuggest = merged.enableAutoSuggest === true;
  const showSuggestDropdown = enableAutocomplete || enableAutoSuggest;
  const enableLiveFiltering = merged.enableLiveFiltering === true;

  const minChars = Math.max(1, parseInt(merged.minChars, 10) || 2);
  const debounceMs = Math.max(50, parseInt(merged.debounceMs, 10) || 220);

  if (parentHandler === 'ajax_filter' && !enableAutocomplete && !enableAutoSuggest && enableLiveFiltering) {
    lsDevLog('bindScope: ajax_filter — live filtering only (no suggestion dropdown); delegating keystrokes to divi_find_filters_to_filter');
    const debouncedFilter = debounce(function () {
      syncHiddenSearchInputs(form, input.value);
      dispatchLiveSearchEvent(scopeEl, 'dmach:live-search:filter', { form: form, input: input });
      if (typeof window.divi_find_filters_to_filter === 'function') {
        window.divi_find_filters_to_filter();
      }
    }, debounceMs);
    input.addEventListener('compositionstart', function () {
      /* no-op */
    });
    input.addEventListener('compositionend', function () {
      syncHiddenSearchInputs(form, input.value);
      debouncedFilter();
    });
    input.addEventListener('input', function () {
      syncHiddenSearchInputs(form, input.value);
      debouncedFilter();
    });
    return;
  }

  if (parentHandler === 'ajax_filter' && !enableAutocomplete && !enableAutoSuggest) {
    lsDebug('bindScope: skip (ajax_filter and autocomplete off)', { mergedKeys: Object.keys(merged) });
    lsDevLog(
      'bindScope: skip — ajax_filter requires enableAutocomplete (rich dropdown) or enableAutoSuggest; got neither. Keys:',
      Object.keys(merged)
    );
    return;
  }

  lsDevLog('bindScope: wiring listeners (dropdown path)', { parentHandler: parentHandler, scopeId: scopeId });
  input.setAttribute('autocomplete', 'off');

  applyPanelThemeToScope(scopeEl, config);

  const inputLoadingUi = ensureInputLoadingUi(input);
  if (inputLoadingUi && inputLoadingUi.loading) {
    const c = sanitizeCssColor(config.loadingAnimationColor || config.loading_animation_color);
    if (c) {
      inputLoadingUi.loading.style.color = c;
    } else {
      inputLoadingUi.loading.style.removeProperty('color');
    }
  }

  const ui = ensureUiShell(scopeEl, form, input);
  const outputMode = normalizeOutputMode(merged.output_mode || merged.outputMode);
  const rawTemplateStyle = merged.template_style || merged.templateStyle || 'minimal';
  const requestTemplateStyle = (rawTemplateStyle + '').toLowerCase();
  const displayRowStyle = normalizeTemplateStyle(requestTemplateStyle);
  const loopLayoutId = parseInt(merged.loop_layout_id || merged.loopLayoutId, 10) || 0;
  const postType = merged.postType || merged.post_type || 'post';
  const context = merged.context || 'search_posts_module';
  const perPage = Math.min(
    15,
    Math.max(
      1,
      parseInt(merged.suggestionsLimit, 10) ||
        parseInt(merged.perPage || merged.per_page, 10) ||
        10
    )
  );
  const showResultCount = readLiveSearchBool(merged, 'showResultCount', 'show_result_count', true);
  const enablePagination = readLiveSearchBool(merged, 'enablePagination', 'enable_pagination', true);
  const listRowClass = displayRowStyle === 'style_2' ? 'style_2' : 'style_1';
  const preferAutosuggestRest = enableAutoSuggest && !enableAutocomplete;
  const useCombinedSuggest = enableAutoSuggest && enableAutocomplete;
  if (preferAutosuggestRest && !enableLiveFiltering) {
    scopeEl.setAttribute('data-dmach-autosuggest-only', '1');
  } else {
    scopeEl.removeAttribute('data-dmach-autosuggest-only');
  }
  if (useCombinedSuggest) {
    scopeEl.setAttribute('data-dmach-combined-suggest', '1');
  } else {
    scopeEl.removeAttribute('data-dmach-combined-suggest');
  }
  // Typing delay can be high to protect the archive loop when live filtering runs; indexed autosuggest-only
  // is cheap, so do not wait a full second before hitting /autosuggest when live filtering is off.
  const suggestionRequestDebounceMs =
    preferAutosuggestRest && !enableLiveFiltering
      ? Math.min(debounceMs, 300)
      : debounceMs;
  if (suggestionRequestDebounceMs !== debounceMs) {
    lsDevLog('bindScope: autosuggest-only debounce capped', {
      configuredMs: debounceMs,
      effectiveMs: suggestionRequestDebounceMs,
    });
  }
  const dropdownRowClass = preferAutosuggestRest ? 'style_1' : listRowClass;
  const tplForInclude =
    requestTemplateStyle === 'loop_layout' ? 'style_1' : requestTemplateStyle;
  if (
    merged.showSuggestionImage !== undefined ||
    merged.showSuggestionTitle !== undefined ||
    merged.showSuggestionExcerpt !== undefined
  ) {
    const base =
      merged.suggestionRowToggles && typeof merged.suggestionRowToggles === 'object'
        ? Object.assign({}, merged.suggestionRowToggles)
        : {};
    if (merged.showSuggestionImage !== undefined) {
      base.image = merged.showSuggestionImage === true;
    }
    if (merged.showSuggestionTitle !== undefined) {
      base.title = merged.showSuggestionTitle !== false;
    }
    if (merged.showSuggestionExcerpt !== undefined) {
      base.excerpt = merged.showSuggestionExcerpt === true;
    }
    merged.suggestionRowToggles = base;
  }
  let includeFieldsForRest = buildIncludeFieldsForRest(merged, tplForInclude);
  const rowToggles = merged.suggestionRowToggles;
  if (includeFieldsForRest && rowToggles && typeof rowToggles === 'object') {
    if (rowToggles.image === false) {
      includeFieldsForRest.image = false;
    } else if (rowToggles.image === true) {
      includeFieldsForRest.image = true;
    }
    if (rowToggles.title === false) {
      includeFieldsForRest.title = false;
    } else if (rowToggles.title === true) {
      includeFieldsForRest.title = true;
    }
  }
  const suggestionExcerptLength =
    parseInt(merged.suggestionExcerptLength, 10) ||
    (rowToggles && rowToggles.excerpt ? 140 : 0);
  const suggestionAction = String(
    merged.suggestionAction || merged.suggestion_action || 'go_to_result'
  ).toLowerCase();
  const restOutputMode = parentHandler === 'ajax_filter' ? 'dropdown_only' : outputMode;
  const restTemplateStyle =
    parentHandler === 'ajax_filter' ? 'style_1' : requestTemplateStyle;

  let activeIndex = -1;
  let lastItems = [];
  let lastPagination = null;
  let composing = false;
  let abortCtl = null;
  let reqSeq = 0;

  const listId = uid();
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-controls', listId);
  ui.list.setAttribute('id', listId);

  function closeAll() {
    activeIndex = -1;
    lastPagination = null;
    setPanelOpen(ui, false);
    setLoopViewActive(ui, false);
    input.setAttribute('aria-expanded', 'false');
    announce(ui.live, '');
  }

  var debouncedRun = debounce(function () {
    dispatchLiveSearchEvent(scopeEl, 'dmach:live-search:input', {
      value: input.value,
      form: form,
    });
    runSearch(input.value, 1);
    // Autosuggest typing should show only the inline field spinner; archive refresh runs on
    // suggestion pick (filter action) or the Search button — not on every keystroke.
    if (
      parentHandler === 'ajax_filter' &&
      enableLiveFiltering &&
      !enableAutoSuggest &&
      typeof window.divi_find_filters_to_filter === 'function'
    ) {
      window.divi_find_filters_to_filter();
    }
  }, suggestionRequestDebounceMs);

  function applySuggestion(item) {
    if (!item) {
      return;
    }
    const act = suggestionAction;
    if (act === 'fill_only') {
      input.value = item.title || '';
      syncHiddenSearchInputs(form, input.value);
      closeAll();
      dispatchLiveSearchEvent(scopeEl, 'dmach:live-search:selected', { item: item, action: act });
      return;
    }
    if (act === 'filter') {
      input.value = item.title || '';
      syncHiddenSearchInputs(form, input.value);
      closeAll();
      dispatchLiveSearchEvent(scopeEl, 'dmach:live-search:selected', { item: item, action: act });
      if (parentHandler === 'ajax_filter' && typeof window.divi_find_filters_to_filter === 'function') {
        window.divi_find_filters_to_filter();
      }
      if (parentHandler === 'search_posts') {
        debouncedRun();
      }
      return;
    }
    if (item.url) {
      window.location.href = item.url;
    }
  }

  function goToPageAbsolute(pageNum) {
    if (!enablePagination) {
      return;
    }
    const q = (input.value || '').trim();
    if (q.length < minChars || !lastPagination) {
      return;
    }
    const tp = parseInt(lastPagination.total_pages, 10) || 0;
    const p = parseInt(pageNum, 10) || 1;
    if (p < 1 || (tp > 0 && p > tp)) {
      return;
    }
    runSearch(q, p);
  }

  function runSearch(query, page) {
    if (composing) {
      return;
    }
    let pageNum = page == null || page < 1 ? 1 : page;
    if (!enablePagination) {
      pageNum = 1;
    }
    const q = (query || '').trim();
    if (q.length < minChars) {
      if (abortCtl) {
        abortCtl.abort();
      }
      if (inputLoadingUi) {
        setInputLoading(inputLoadingUi.loading, input, false);
      }
      closeAll();
      if (ui.inline) {
        ui.inline.innerHTML = '';
      }
      return;
    }

    if (abortCtl) {
      abortCtl.abort();
    }
    abortCtl = new AbortController();
    const mySeq = ++reqSeq;
    if (inputLoadingUi) {
      setInputLoading(inputLoadingUi.loading, input, true);
    }
    const suppressArchiveLoading =
      (preferAutosuggestRest || useCombinedSuggest) && !enableLiveFiltering;
    if (suppressArchiveLoading) {
      setAutosuggestArchiveLoadingSuppressed(true);
    }
    const body = {
      s: q,
      context: context,
      output_mode: restOutputMode,
      template_style: restTemplateStyle,
      post_type: postType,
      scope_id: scopeId,
      request_id: uid(),
      page: pageNum,
      per_page: perPage,
    };
    if (loopLayoutId > 0 && parentHandler === 'search_posts') {
      body.loop_layout_id = loopLayoutId;
    }
    if (includeFieldsForRest) {
      body.include_fields = includeFieldsForRest;
    }
    if (suggestionExcerptLength > 0) {
      body.suggestion_excerpt_length = suggestionExcerptLength;
    }
    if (parentHandler === 'search_posts') {
      body.form_state = serializeFormState(form);
    }

    const autosuggestBody = {
      s: q,
      post_type: postType,
      per_page: Math.min(perPage, 5),
    };

    /**
     * @param {object|null} data
     * @param {string} source
     * @param {number} startIndex
     */
    function applySuccessPayload(data, source, startIndex) {
      const raw = data && data.success && Array.isArray(data.dropdown_items) ? data.dropdown_items : [];
      return mapRestDropdownItems(raw, listId, source, startIndex);
    }

    /**
     * @param {Array<object>} items
     * @param {object|null} pag
     * @param {string} rh
     */
    function finishWithItems(items, pag, rh) {
      lastPagination = pag;
      if (rh && ui.inline && (outputMode === 'dropdown_inline' || outputMode === 'full')) {
        ui.inline.innerHTML = rh;
      }

      setLoopViewActive(ui, false);
      lastItems = items;

      if (!showSuggestDropdown) {
        setPanelOpen(ui, false);
        input.setAttribute('aria-expanded', 'false');
        const tot =
          pag && parseInt(pag.total, 10) > 0 ? parseInt(pag.total, 10) : lastItems.length;
        announce(
          ui.live,
          tot ? String(tot) + (tot === 1 ? ' result' : ' results') : ''
        );
        return;
      }

      if (!lastItems.length) {
        const msg =
          (merged.emptyStateMessage && String(merged.emptyStateMessage)) ||
          (getL10n().strings && getL10n().strings.noResults) ||
          'No results found.';
        announce(ui.live, msg);
        setPanelOpen(ui, false);
        input.setAttribute('aria-expanded', 'false');
        if (ui.head) {
          ui.head.setAttribute('hidden', '');
          ui.head.textContent = '';
        }
        if (ui.foot) {
          ui.foot.setAttribute('hidden', '');
          ui.foot.innerHTML = '';
        }
        return;
      }
      updatePanelHead(ui.head, pag, showResultCount);
      updatePaginationFooter(ui.foot, pag, goToPageAbsolute, enablePagination);
      activeIndex = 0;
      renderDropdownItems(ui.list, lastItems, activeIndex, dropdownRowClass, q);
      setPanelOpen(ui, true);
      input.setAttribute('aria-expanded', 'true');
      const n = lastItems.length;
      announce(ui.live, n + (n === 1 ? ' result' : ' results'));
    }

    let fetchPromise;
    if (useCombinedSuggest) {
      lsDevLog('REST POST combined (autosuggest + live-search)', { s: q, page: pageNum });
      fetchPromise = Promise.allSettled([
        postAutosuggest(autosuggestBody, abortCtl.signal),
        postLiveSearch(body, abortCtl.signal),
      ]).then(function (results) {
        const asRes = results[0];
        const lsRes = results[1];
        const asData = asRes.status === 'fulfilled' ? asRes.value : null;
        const lsData = lsRes.status === 'fulfilled' ? lsRes.value : null;
        if (asRes.status === 'rejected' && !(asRes.reason && asRes.reason.name === 'AbortError')) {
          lsDevLog('combined autosuggest failed', asRes.reason && asRes.reason.message);
        }
        if (lsRes.status === 'rejected' && !(lsRes.reason && lsRes.reason.name === 'AbortError')) {
          lsDevLog('combined live-search failed', lsRes.reason && lsRes.reason.message);
        }
        if (asRes.status === 'rejected' && asRes.reason && asRes.reason.name === 'AbortError') {
          throw asRes.reason;
        }
        if (lsRes.status === 'rejected' && lsRes.reason && lsRes.reason.name === 'AbortError') {
          throw lsRes.reason;
        }
        const asOk = asData && asData.success;
        const lsOk = lsData && lsData.success;
        if (!asOk && !lsOk) {
          return { __combinedEmpty: true };
        }
        return {
          __combined: true,
          asData: asOk ? asData : null,
          lsData: lsOk ? lsData : null,
        };
      });
    } else if (preferAutosuggestRest) {
      fetchPromise = postAutosuggest(autosuggestBody, abortCtl.signal);
    } else {
      fetchPromise = postLiveSearch(body, abortCtl.signal);
    }

    fetchPromise
      .then(function (data) {
        if (mySeq !== reqSeq) {
          return;
        }
        if (inputLoadingUi) {
          setInputLoading(inputLoadingUi.loading, input, false);
        }
        if (data && data.__combined) {
          const phraseItems = applySuccessPayload(data.asData, 'autosuggest', 0);
          const postItems = applySuccessPayload(data.lsData, 'live', phraseItems.length);
          const mergedItems = phraseItems.concat(postItems);
          const pag = data.lsData && data.lsData.pagination ? data.lsData.pagination : null;
          const rh = data.lsData ? ((data.lsData.results_html || '') + '').trim() : '';
          lsDebug('combined ok', 'phrases', phraseItems.length, 'posts', postItems.length);
          lsDevLog('REST response: combined ok', {
            phrases: phraseItems.length,
            posts: postItems.length,
            pagination: pag,
          });
          dispatchLiveSearchEvent(scopeEl, 'dmach:live-search:suggestions', {
            data: {
              success: true,
              dropdown_items: mergedItems,
              pagination: pag,
              results_html: rh,
              combined: true,
            },
            query: q,
          });
          finishWithItems(mergedItems, pag, rh);
          return;
        }
        if (data && data.__combinedEmpty) {
          lsDevLog('REST response: combined empty/failed');
          closeAll();
          return;
        }
        if (!data || !data.success) {
          lsDebug('live-search response not success', data);
          lsDevLog('REST response: not success', data);
          closeAll();
          return;
        }
        lsDebug('live-search ok', 'items', (data.dropdown_items && data.dropdown_items.length) || 0);
        lsDevLog('REST response: ok', {
          dropdownItems: (data.dropdown_items && data.dropdown_items.length) || 0,
          pagination: data.pagination || null,
        });
        dispatchLiveSearchEvent(scopeEl, 'dmach:live-search:suggestions', { data: data, query: q });
        const source = preferAutosuggestRest ? 'autosuggest' : 'live';
        const items = applySuccessPayload(data, source, 0);
        const pag = data.pagination || null;
        const rh = ((data.results_html || '') + '').trim();
        finishWithItems(items, pag, rh);
      })
      .catch(function (err) {
        if (err && err.name === 'AbortError') {
          lsDevLog('REST request aborted (newer keystroke)');
          return;
        }
        lsDevLog('REST request error', err && err.message ? err.message : err);
        if (mySeq === reqSeq && inputLoadingUi) {
          setInputLoading(inputLoadingUi.loading, input, false);
        }
        closeAll();
      })
      .finally(function () {
        if (suppressArchiveLoading) {
          setAutosuggestArchiveLoadingSuppressed(false);
        }
      });
  }

  input.addEventListener('compositionstart', function () {
    composing = true;
  });
  input.addEventListener('compositionend', function () {
    composing = false;
    syncHiddenSearchInputs(form, input.value);
    debouncedRun();
  });
  input.addEventListener('input', function () {
    syncHiddenSearchInputs(form, input.value);
    debouncedRun();
  });

  input.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      closeAll();
      return;
    }
    const listOpen = !ui.panel.hasAttribute('hidden') && lastItems.length > 0;
    if (!listOpen) {
      return;
    }
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      activeIndex = Math.min(lastItems.length - 1, activeIndex + 1);
      renderDropdownItems(ui.list, lastItems, activeIndex, dropdownRowClass, (input.value || '').trim());
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      activeIndex = Math.max(0, activeIndex - 1);
      renderDropdownItems(ui.list, lastItems, activeIndex, dropdownRowClass, (input.value || '').trim());
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      activeIndex = 0;
      renderDropdownItems(ui.list, lastItems, activeIndex, dropdownRowClass, (input.value || '').trim());
    } else if (ev.key === 'End') {
      ev.preventDefault();
      activeIndex = lastItems.length - 1;
      renderDropdownItems(ui.list, lastItems, activeIndex, dropdownRowClass, (input.value || '').trim());
    } else if (ev.key === 'Enter' && activeIndex >= 0 && lastItems[activeIndex]) {
      ev.preventDefault();
      applySuggestion(lastItems[activeIndex]);
    }
  });

  ui.list.addEventListener('mousedown', function (ev) {
    if (ev.target && ev.target.closest && ev.target.closest('a.dmach-live-search__meta-term-link')) {
      return;
    }
    const opt = ev.target && ev.target.closest('[role="option"]');
    if (!opt) {
      return;
    }
    let idx = parseInt(opt.getAttribute('data-dmach-ls-index'), 10);
    if (isNaN(idx)) {
      const options = getDropdownOptionEls(ui.list);
      idx = Array.prototype.indexOf.call(options, opt);
    }
    if (idx >= 0 && lastItems[idx]) {
      ev.preventDefault();
      applySuggestion(lastItems[idx]);
    }
  });

  document.addEventListener(
    'click',
    function (ev) {
      if (!scopeEl.contains(ev.target)) {
        closeAll();
      }
    },
    true
  );

  form.addEventListener('submit', function () {
    /* allow normal submit */
    closeAll();
  });
}

function initModuleScopes() {
  const scopes = document.querySelectorAll('.dmach-live-search-scope[data-dmach-live-search="1"]');
  lsDebug('initModuleScopes: found', scopes.length, 'scope(s)');
  lsDevLog('initModuleScopes: found', scopes.length, 'element(s) matching .dmach-live-search-scope[data-dmach-live-search="1"]');
  scopes.forEach(function (scopeEl) {
    if (scopeEl.getAttribute('data-dmach-live-search-bound') === '1') {
      lsDebug('initModuleScopes: skip (already bound)', scopeEl);
      lsDevLog('initModuleScopes: skip — already bound', scopeEl.className);
      return;
    }
    const form = scopeEl.querySelector('form.dmach-search-form') || scopeEl.querySelector('form');
    if (!form) {
      lsDebug('initModuleScopes: skip (no form in scope)', scopeEl);
      lsDevLog('initModuleScopes: skip — no <form> inside scope', scopeEl.className, scopeEl.id);
      return;
    }
    if (form.getAttribute('data-dmach-live-search') === 'off') {
      lsDebug('initModuleScopes: skip (form opted out)', form);
      lsDevLog('initModuleScopes: skip — form has data-dmach-live-search="off"');
      return;
    }
    // Search Posts puts JSON on <form>; Filter Posts puts it on the wrapper .divi_filter_module.
    let raw = form.getAttribute('data-dmach-live-search-config');
    if (!raw) {
      raw = scopeEl.getAttribute('data-dmach-live-search-config');
    }
    const config = parseConfig(raw);
    if (!config) {
      lsDebug(
        'initModuleScopes: skip (no data-dmach-live-search-config on form or scope)',
        form,
        scopeEl
      );
      lsDevLog(
        'initModuleScopes: skip — missing data-dmach-live-search-config on form and scope (Filter Posts needs a Text Search child with live search / auto suggest / legacy autocomplete / update-while-typing)',
        { scopeClass: scopeEl.className, formClass: form.className }
      );
      return;
    }
    const scopeId =
      form.getAttribute('data-dmach-search-scope-id') ||
      scopeEl.getAttribute('data-dmach-search-scope-id') ||
      scopeEl.getAttribute('data-dmach-live-search-scope-id') ||
      config.scopeId ||
      config.scope_id ||
      '';
    lsDevLog('initModuleScopes: binding', { scopeId: scopeId, context: config.context || config });
    bindScope(scopeEl, form, config, scopeId);
    scopeEl.setAttribute('data-dmach-live-search-bound', '1');
  });
}

function formMatchesExclude(form, selectors) {
  if (!selectors || !selectors.length) {
    return false;
  }
  for (let i = 0; i < selectors.length; i++) {
    try {
      const sel = selectors[i];
      if (form.matches(sel)) {
        return true;
      }
      if (form.closest(sel)) {
        return true;
      }
    } catch (e) {
      /* ignore invalid selector */
    }
  }
  return false;
}

function collectSiteForms(site) {
  const seen = new Set();
  const out = [];

  function add(form) {
    if (!form || seen.has(form)) {
      return;
    }
    if (form.getAttribute('data-dmach-live-search') === 'off') {
      return;
    }
    if (form.classList.contains('dmach-search-form')) {
      return;
    }
    seen.add(form);
    out.push(form);
  }

  const include = site.includeSelectors || [];
  if (include.length) {
    include.forEach(function (sel) {
      try {
        document.querySelectorAll(sel).forEach(function (el) {
          if (el.matches && el.matches('form')) {
            add(el);
          } else if (el.querySelectorAll) {
            el.querySelectorAll('form').forEach(add);
          }
        });
      } catch (e) {
        /* ignore */
      }
    });
  } else {
    document.querySelectorAll('form[role="search"]').forEach(add);
    document.querySelectorAll('form.search-form').forEach(add);
    const sf = document.getElementById('searchform');
    if (sf && sf.tagName === 'FORM') {
      add(sf);
    }
  }

  if (site.includeLegacyForms) {
    document.querySelectorAll('.et_pb_search form, form.et-search-form').forEach(add);
  }

  const filtered = out.filter(function (form) {
    return !formMatchesExclude(form, site.excludeSelectors || []);
  });

  const max = Math.max(1, parseInt(site.maxMatches, 10) || 3);
  return filtered.slice(0, max);
}

function detectContext(form) {
  if (form.closest && form.closest('.et_pb_module')) {
    return 'native_search';
  }
  return 'wp_default';
}

function wrapFormForShell(form) {
  if (form.parentElement && form.parentElement.classList.contains('dmach-live-search-scope')) {
    return form.parentElement;
  }
  const shell = document.createElement('div');
  shell.className = 'dmach-live-search-scope dmach-live-search__shell';
  shell.setAttribute('data-dmach-live-search', '1');
  shell.setAttribute('data-dmach-live-search-mode', 'dropdown-only');
  form.parentNode.insertBefore(shell, form);
  shell.appendChild(form);
  return shell;
}

function initSiteForms() {
  const l10n = getL10n();
  const site = l10n.siteForms;
  if (!site || !site.enabled) {
    return;
  }

  const forms = collectSiteForms(site);
  forms.forEach(function (form, idx) {
    if (form.getAttribute('data-dmach-live-search-bound') === '1') {
      return;
    }
    const scopeEl = wrapFormForShell(form);
    const ptInput = form.querySelector('input[name="post_type"]');
    const postType = (ptInput && ptInput.value) || 'post';
    const scopeId = form.id ? 'site-' + form.id : 'site-form-' + idx;
    const synthetic = {
      minChars: Math.max(1, parseInt(site.minChars, 10) || 2),
      debounceMs: Math.max(50, parseInt(site.debounceMs, 10) || 220),
      output_mode: 'dropdown_only',
      outputMode: 'dropdown_only',
      template_style: 'minimal',
      templateStyle: 'minimal',
      loop_layout_id: 0,
      loopLayoutId: 0,
      postType: postType,
      context: detectContext(form),
    };
    bindScope(scopeEl, form, synthetic, scopeId);
    form.setAttribute('data-dmach-live-search-bound', '1');
  });
}

/**
 * @param {Element|null} el
 * @returns {object|null}
 */
function describeElForDebug(el) {
  if (!el || !el.getBoundingClientRect) {
    return null;
  }
  const rect = el.getBoundingClientRect();
  let position = '';
  try {
    position = window.getComputedStyle(el).position;
  } catch (e) {
    position = '';
  }
  return {
    tag: el.tagName,
    className: el.className,
    id: el.id,
    hidden: el.hasAttribute('hidden'),
    position: position,
    rect: {
      top: Math.round(rect.top),
      left: Math.round(rect.left),
      bottom: Math.round(rect.bottom),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    },
  };
}

/**
 * DOM + config snapshot for support (enable ?dmach_ls_debug=1 first for filter trace).
 *
 * @returns {object}
 */
function inspectLiveSearchDom() {
  const scopes = document.querySelectorAll('.dmach-live-search-scope[data-dmach-live-search="1"]');
  const l10n = getL10n();
  const report = {
    debugEnabled: lsDebugEnabled(),
    pluginVersion: l10n.pluginVersion || null,
    assetMtime: l10n.debug && l10n.debug.assetMtime ? l10n.debug.assetMtime : null,
    scriptSrc: (function () {
      const s = document.querySelector('script[src*="dmach-live-search"]');
      return s ? s.getAttribute('src') : null;
    })(),
    stylesheetHref: (function () {
      const links = document.querySelectorAll('link[rel="stylesheet"]');
      for (let i = 0; i < links.length; i++) {
        const href = links[i].getAttribute('href') || '';
        if (href.indexOf('dmach-live-search') !== -1) {
          return href;
        }
      }
      return null;
    })(),
    diviMachineActive: !!(l10n.debug && l10n.debug.diviMachineActive),
    scopes: [],
  };

  scopes.forEach(function (scopeEl) {
    const form = scopeEl.querySelector('form');
    const input = form ? resolveLiveSearchInput(form) : null;
    const fieldWrap = input && input.closest('.dmach-live-search__field');
    const anchor = input && input.closest('.dmach-live-search__anchor');
    const panel = scopeEl.querySelector('.dmach-live-search__panel');
    const panelParent = panel && panel.parentElement;
    const anchorEl = anchor;
    const inputRect = input && input.getBoundingClientRect();
    const panelRect = panel && panel.getBoundingClientRect();
    const anchorRect = anchorEl && anchorEl.getBoundingClientRect();
    const fieldRect = fieldWrap && fieldWrap.getBoundingClientRect();
    let tsLive = null;
    if (input) {
      tsLive = parseTsLiveFromInput(input);
    }
    let gapPx = null;
    if (inputRect && panelRect && !panel.hasAttribute('hidden')) {
      gapPx = Math.round(panelRect.top - inputRect.bottom);
    }

    report.scopes.push({
      bound: scopeEl.getAttribute('data-dmach-live-search-bound'),
      scopeClass: scopeEl.className,
      hasScopeConfig: !!scopeEl.getAttribute('data-dmach-live-search-config'),
      hasFormConfig: !!(form && form.getAttribute('data-dmach-live-search-config')),
      input: describeElForDebug(input),
      tsLive: tsLive,
      hasFieldWrap: !!fieldWrap,
      hasAnchor: !!anchor,
      panelInAnchor: !!(anchor && panel && anchor.contains(panel)),
      panelInField: !!(fieldWrap && panel && fieldWrap.contains(panel)),
      panelParentClass: panelParent ? panelParent.className : null,
      panelHidden: panel ? panel.hasAttribute('hidden') : null,
      gapInputToPanelPx: gapPx,
      anchorTallerThanInputPx:
        anchorRect && inputRect ? Math.round(anchorRect.bottom - inputRect.bottom) : null,
      anchor: describeElForDebug(anchorEl),
      fieldWrap: describeElForDebug(fieldWrap),
      legacyAjaxLoadingCount: scopeEl.querySelectorAll('.ajax-loading, .filtered-posts-loading').length,
      inlineSpinnerVisible: !!(
        fieldWrap &&
        fieldWrap.querySelector('.dmach-live-search__loading:not([hidden])')
      ),
      panelComputedPosition: panel && typeof window.getComputedStyle === 'function'
        ? window.getComputedStyle(panel).position
        : null,
      autosuggestOnly: scopeEl.getAttribute('data-dmach-autosuggest-only') === '1',
    });
  });

  return report;
}

function installLiveSearchDebugHooks() {
  if (typeof window === 'undefined') {
    return;
  }
  window.dmachLiveSearchDebug = {
    inspect: inspectLiveSearchDom,
    enabled: lsDebugEnabled,
  };

  if (!lsDebugEnabled() || window.__dmachLsFilterTraceInstalled) {
    return;
  }
  window.__dmachLsFilterTraceInstalled = true;

  if (typeof window.divi_find_filters_to_filter === 'function') {
    const orig = window.divi_find_filters_to_filter;
    window.divi_find_filters_to_filter = function () {
      lsDebug('divi_find_filters_to_filter called (archive AJAX loading may show)');
      // eslint-disable-next-line no-console
      console.trace('[dmach-live-search] divi_find_filters_to_filter stack');
      return orig.apply(this, arguments);
    };
  }
}

export function bootLiveSearch() {
  const l10n = getL10n();
  if (!l10n.restUrl) {
    lsDebug('bootLiveSearch: abort (dmach_live_search_object.restUrl missing)');
    lsDevLog('bootLiveSearch: abort — window.dmach_live_search_object.restUrl missing; live search will not run');
    return;
  }
  lsDebug('bootLiveSearch: restUrl', l10n.restUrl);
  lsDevLog('bootLiveSearch: starting', {
    restUrl: l10n.restUrl,
    hasNonce: !!l10n.nonce,
    pluginVersion: l10n.pluginVersion,
    assetMtime: l10n.debug && l10n.debug.assetMtime,
  });
  installLiveSearchDebugHooks();
  initModuleScopes();
  initSiteForms();
  lsDevLog('bootLiveSearch: init complete (module scopes + site forms)');
  lsDebug('Debug: run dmachLiveSearchDebug.inspect() after typing to dump DOM layout');
}

export function bootLiveSearchJquery($) {
  $(function () {
    bootLiveSearch();
  });
}
