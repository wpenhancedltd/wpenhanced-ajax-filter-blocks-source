// ============================================================================
// DIVI LOOP BUILDER - AJAX FILTER INTEGRATION
// Debug System for Loop Builder filtering with Divi 5
// ============================================================================

// Import shared filter UI components
import { initAllFilterUI, applyCollapsibleInitialState } from './common/filter-ui.js';

// Initialize debug buffer for Loop Builder if not exists
if (typeof window.dafLoopDebugBuffer === 'undefined') {
  window.dafLoopDebugBuffer = [];
}

// Debug logging helper that integrates with the main DAF debug system
// This allows Loop Builder filtering to be visible in dafDumpDebug() output
var loopLog = (function() {
  // Check if the main DAF debug system exists
  var hasDafDebug = function() {
    return typeof window !== 'undefined' && 
           typeof window.dafDebugBuffer !== 'undefined' && 
           Array.isArray(window.dafDebugBuffer);
  };
  
  var isDebugEnabled = function() {
    return !!(window.DE_DAF_DEBUG || 
              (typeof localStorage !== 'undefined' && localStorage.getItem('divi_ajax_filter_debug') === '1') ||
              (typeof window.dafDebug !== 'undefined' && window.dafDebug) ||
              (typeof window.location !== 'undefined' && window.location.search && window.location.search.indexOf('divi_ajax_filter_debug=1') !== -1));
  };
  
  return function(level, category, ...args) {
    if (!isDebugEnabled()) return;
    
    var timestamp = new Date().toISOString();
    var prefix = '[DAF][' + level + '][loop-' + category + ']';
    var message = [prefix].concat(args);
    
    // Log to console
    if (typeof console !== 'undefined' && console.log) {
      console.log.apply(console, message);
    }
    
    // Also push to the main DAF debug buffer if available
    if (hasDafDebug()) {
      window.dafDebugBuffer.push({
        timestamp: timestamp,
        level: level,
        category: 'loop-' + category,
        message: message
      });
      // Trim buffer if too large
      if (window.dafDebugBuffer.length > 500) {
        window.dafDebugBuffer.shift();
      }
    }
    
    // Also store in loop-specific buffer
    window.dafLoopDebugBuffer.push({
      timestamp: timestamp,
      level: level,
      category: 'loop-' + category,
      message: args
    });
    if (window.dafLoopDebugBuffer.length > 500) {
      window.dafLoopDebugBuffer.shift();
    }
  };
})();

/**
 * Classic Ajax Filter archive module marks the main grid with these classes (see divi-filter.js).
 * When present, Loop Builder filter integration must not run — divi-filter.js owns `.main-loop` updates.
 */
function shouldSkipLoopBuilderFilterForLegacyMainArchive() {
  if (typeof document === 'undefined') {
    return false;
  }
  return !!document.querySelector(
    '.divi-filter-archive-loop.main-loop, .de_ajax_filter_archive_loop.main-loop'
  );
}

/** True when this page's product grid is driven by Divi 5 Loop Builder (not legacy Archive Loop). */
function isLoopBuilderFilterOwner() {
  if (typeof document === 'undefined') {
    return false;
  }
  if (shouldSkipLoopBuilderFilterForLegacyMainArchive()) {
    return false;
  }
  return !!document.getElementById('de-divi-loop-meta') &&
    !!document.querySelector('[data-loop-id][data-post-id]');
}

// ============================================================================
// DEBUG HELPER FUNCTIONS - Available in browser console
// ============================================================================
if (typeof window !== 'undefined') {
  // Diagnose Loop Builder setup - call this in console to see current state
  window.dafLoopDiagnose = function() {
    console.log('\n========================================');
    console.log('DAF LOOP BUILDER DIAGNOSTIC');
    console.log('========================================\n');
    
    // 1. Check for loops on page
    const loops = document.querySelectorAll('[data-loop-id][data-post-id]');
    const uniqueLoopIds = new Set();
    loops.forEach(el => uniqueLoopIds.add(el.getAttribute('data-loop-id')));
    
    console.log('📦 LOOPS FOUND:', loops.length, 'items across', uniqueLoopIds.size, 'unique loop(s)');
    if (uniqueLoopIds.size > 1) {
      console.warn('⚠️ WARNING: Multiple loops detected! DAF Loop Filter currently supports 1 loop per page.');
    }
    uniqueLoopIds.forEach(id => {
      const count = document.querySelectorAll(`[data-loop-id="${id}"]`).length;
      console.log('   Loop ID:', id, '| Items:', count);
    });
    
    // 2. Check for meta payload
    const metaEl = document.getElementById('de-divi-loop-meta');
    console.log('\n📄 LOOP META PAYLOAD:', metaEl ? 'Found' : '❌ NOT FOUND');
    if (metaEl) {
      try {
        const loops = JSON.parse(atob(metaEl.dataset.diviLoops || '')) || [];
        console.log('   Loops in meta:', loops.length);
        loops.forEach((loop, i) => {
          console.log(`   [${i}] loop_id: ${loop.loop_id || 'N/A'}`);
          console.log('       post_type:', loop.query_args?.post_type || 'N/A');
          console.log('       posts_per_page:', loop.query_args?.posts_per_page || 'N/A');
        });
      } catch (e) {
        console.error('   ❌ Failed to parse meta:', e.message);
      }
    }
    
    // 3. Check for filter module
    const filterRoot = document.querySelector('.divi_filter_module');
    console.log('\n🔍 FILTER MODULE:', filterRoot ? 'Found' : '❌ NOT FOUND');
    if (filterRoot) {
      console.log('   ID:', filterRoot.id || 'none');
      console.log('   Classes:', filterRoot.className);
      console.log('   Button mode:', filterRoot.classList.contains('updatetype-update_button'));
      console.log('   Sync enabled:', filterRoot.classList.contains('sync_filter_item'));
    }
    
    // 4. Check for filter items
    const filterItems = document.querySelectorAll('.divi-acf');
    console.log('\n🎛️ FILTER ITEMS:', filterItems.length);
    filterItems.forEach((el, i) => {
      const name = el.dataset.name || 'unnamed';
      const type = el.dataset.filtertype || el.dataset.field_type || el.tagName;
      const cont = el.closest('.search_filter_cont');
      const dataType = cont?.dataset?.type || 'unknown';
      console.log(`   [${i}] name: "${name}" | type: ${type} | dataType: ${dataType}`);
    });
    
    // 5. Check API configuration
    console.log('\n🌐 API CONFIGURATION:');
    console.log('   DE_DAF object:', typeof window.DE_DAF !== 'undefined' ? 'Found' : '❌ NOT FOUND');
    if (window.DE_DAF) {
      console.log('   apiRoot:', window.DE_DAF.apiRoot || 'N/A');
      console.log('   nonce:', window.DE_DAF.nonce ? '✓ Present' : '❌ Missing');
    }
    
    // 6. Check debug state
    console.log('\n🐛 DEBUG STATE:');
    console.log('   localStorage divi_ajax_filter_debug:', localStorage.getItem('divi_ajax_filter_debug'));
    console.log('   window.DE_DAF_DEBUG:', window.DE_DAF_DEBUG);
    console.log('   URL has divi_ajax_filter_debug:', window.location.search.indexOf('divi_ajax_filter_debug=1') !== -1);
    
    console.log('\n========================================');
    console.log('To enable debugging: dafDebugOn()');
    console.log('To view debug log: dafLoopDumpDebug()');
    console.log('========================================\n');
    
    return {
      loops: {
        total: loops.length,
        uniqueIds: Array.from(uniqueLoopIds),
        multipleLoops: uniqueLoopIds.size > 1
      },
      meta: !!metaEl,
      filterModule: !!filterRoot,
      filterItems: filterItems.length,
      api: {
        configured: typeof window.DE_DAF !== 'undefined',
        hasNonce: !!(window.DE_DAF && window.DE_DAF.nonce)
      }
    };
  };
  
  // Dump loop-specific debug buffer
  window.dafLoopDumpDebug = function() {
    return JSON.stringify({
      type: 'DAF Loop Builder Debug Log',
      timestamp: new Date().toISOString(),
      url: window.location.href,
      entries: window.dafLoopDebugBuffer
    }, null, 2);
  };
  
  // Copy loop debug to clipboard
  window.dafLoopCopyDebug = function() {
    var dump = window.dafLoopDumpDebug();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(dump).then(function() {
        console.log('Loop debug log copied to clipboard (' + window.dafLoopDebugBuffer.length + ' entries)');
      }).catch(function(err) {
        console.error('Failed to copy:', err);
      });
    } else {
      console.log('Clipboard API not available. Use dafLoopDumpDebug() instead.');
    }
  };
  
  // Quick test API connectivity
  window.dafLoopTestAPI = async function() {
    const apiRoot = (window.DE_DAF && window.DE_DAF.apiRoot) || 
                    (window.wpApiSettings && window.wpApiSettings.root) || '/wp-json/';
    const url = apiRoot + 'de-daf/v1/loop-items?loop_id=test&per_page=1&filters=[]';
    
    console.log('Testing API endpoint:', url);
    try {
      const res = await fetch(url, {
        credentials: 'same-origin',
        headers: { 'X-WP-Nonce': (window.DE_DAF && window.DE_DAF.nonce) || '' }
      });
      console.log('Response status:', res.status, res.statusText);
      const json = await res.json();
      console.log('Response:', json);
      return { success: res.ok, status: res.status, data: json };
    } catch (e) {
      console.error('API test failed:', e);
      return { success: false, error: e.message };
    }
  };
  
  // Debug toggle filter mode
  window.dafDebugToggle = function() {
    const $ = window.jQuery;
    console.log('\n========================================');
    console.log('DAF TOGGLE FILTER DEBUG');
    console.log('========================================\n');
    
    // 1. Check for toggle classes anywhere in document
    const toggleElements = document.querySelectorAll('.divi-filer-toggle, .divi-filer-toggle-mob');
    console.log('1. TOGGLE CONTAINERS FOUND:', toggleElements.length);
    toggleElements.forEach((el, i) => {
      console.log(`   [${i}] Classes: ${el.className}`);
      console.log(`       Tag: ${el.tagName}`);
      console.log(`       ID: ${el.id || 'none'}`);
      console.log(`       Has divi-filer-toggle: ${el.classList.contains('divi-filer-toggle')}`);
      console.log(`       Has divi-filer-toggle-mob: ${el.classList.contains('divi-filer-toggle-mob')}`);
    });
    
    // 2. Check for filter module
    const filterModule = document.querySelector('.divi_filter_module');
    console.log('\n2. FILTER MODULE (.divi_filter_module):', filterModule ? 'Found' : '❌ NOT FOUND');
    if (filterModule) {
      console.log('   ID:', filterModule.id || 'none');
      console.log('   Classes:', filterModule.className);
      
      // Check relationship to toggle container
      const closestToggle = filterModule.closest('.divi-filer-toggle, .divi-filer-toggle-mob');
      console.log('   Closest toggle ancestor:', closestToggle ? 'FOUND ✓' : '❌ NOT FOUND');
      if (closestToggle) {
        console.log('       Toggle classes:', closestToggle.className);
      }
      
      // Check if toggle is inside filter module (wrong structure)
      const toggleInside = filterModule.querySelector('.divi-filer-toggle, .divi-filer-toggle-mob');
      console.log('   Toggle INSIDE filter module:', toggleInside ? '⚠️ YES (unexpected)' : 'No (expected)');
    }
    
    // 3. Check for filter titles
    const titles = document.querySelectorAll('.et_pb_contact_field_options_title');
    console.log('\n3. FILTER TITLES (.et_pb_contact_field_options_title):', titles.length);
    titles.forEach((el, i) => {
      const parentItem = el.closest('.et_pb_de_mach_search_posts_item');
      const inToggle = el.closest('.divi-filer-toggle, .divi-filer-toggle-mob');
      console.log(`   [${i}] Text: "${el.textContent.trim().substring(0, 30)}..."`);
      console.log(`       Parent item: ${parentItem ? 'Found' : '❌ NOT FOUND'}`);
      console.log(`       Inside toggle container: ${inToggle ? 'Yes ✓' : '❌ No'}`);
      console.log(`       Has visible class: ${parentItem?.classList.contains('visible') || false}`);
      
      // Check for click handlers
      if ($) {
        const events = $._data(el, 'events');
        console.log(`       jQuery click handlers: ${events?.click ? events.click.length : 0}`);
        if (events?.click) {
          events.click.forEach((h, j) => {
            console.log(`         [${j}] namespace: ${h.namespace || 'none'}`);
          });
        }
      }
    });
    
    // 4. Check for filter items
    const filterItems = document.querySelectorAll('.et_pb_de_mach_search_posts_item');
    console.log('\n4. FILTER ITEMS (.et_pb_de_mach_search_posts_item):', filterItems.length);
    filterItems.forEach((el, i) => {
      const hasVisible = el.classList.contains('visible');
      const inToggle = el.closest('.divi-filer-toggle, .divi-filer-toggle-mob');
      console.log(`   [${i}] visible: ${hasVisible}, in toggle: ${!!inToggle}`);
    });
    
    // 5. Manual test - try to add click handler
    console.log('\n5. ATTEMPTING MANUAL CLICK HANDLER TEST...');
    if ($ && toggleElements.length > 0) {
      const $toggle = $(toggleElements[0]);
      const $titles = $toggle.find('.et_pb_contact_field_options_title');
      console.log('   Titles found via jQuery .find():', $titles.length);
      
      if ($titles.length > 0) {
        console.log('   ✓ jQuery can find titles inside toggle container');
        console.log('   Adding test click handler...');
        $titles.first().off('click.testDebug').on('click.testDebug', function() {
          console.log('🎯 TEST CLICK HANDLER FIRED!');
          const $item = $(this).closest('.et_pb_de_mach_search_posts_item');
          $item.toggleClass('visible');
          console.log('   Toggled visible class. Has visible:', $item.hasClass('visible'));
        });
        console.log('   ✓ Test handler added. Try clicking the first filter title.');
      }
    }
    
    console.log('\n========================================');
    console.log('END DEBUG');
    console.log('========================================\n');
    
    return {
      toggleContainers: toggleElements.length,
      filterModule: !!filterModule,
      filterTitles: titles.length,
      filterItems: filterItems.length
    };
  };
}

// Wait until the footer payload and a loop item exist (robust against load order)
function waitForEl(selector, cb, timeoutMs = 4000) {
  const start = performance.now();
  (function poll() {
    const el = document.querySelector(selector);
    if (el) return cb(el);
    if (performance.now() - start > timeoutMs) {
      console.warn('DE-DAF: element not found:', selector);
      loopLog('warn', 'init', 'Timeout waiting for element:', selector);
      return;
    }
    requestAnimationFrame(poll);
  })();
}

// ============================================================================
// INITIALIZATION - Page Load Detection
// ============================================================================
/**
 * Format a YYYYMMDD - YYYYMMDD date range string for display (e.g. "18 Feb 2026 - 25 Feb 2026").
 * Returns the original string if it doesn't match the expected format.
 * @param {string} val - Value like "20260218 - 20260225"
 * @returns {string} Human-readable date range or original value
 */
function formatDateRangeDisplay(val) {
  if (!val || typeof val !== 'string') return val;
  const parts = val.split(/\s*-\s*/).map(function (s) { return s.trim(); });
  if (parts.length !== 2) return val;
  const d1 = parseYmd(parts[0]);
  const d2 = parseYmd(parts[1]);
  if (!d1 || !d2) return val;
  try {
    const opts = { day: 'numeric', month: 'short', year: 'numeric' };
    return d1.toLocaleDateString(undefined, opts) + ' – ' + d2.toLocaleDateString(undefined, opts);
  } catch (e) {
    return val;
  }
}

function parseYmd(str) {
  if (!str || str.length !== 8) return null;
  const y = parseInt(str.substring(0, 4), 10);
  const m = parseInt(str.substring(4, 6), 10) - 1;
  const d = parseInt(str.substring(6, 8), 10);
  if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
  const date = new Date(y, m, d);
  if (date.getFullYear() !== y || date.getMonth() !== m || date.getDate() !== d) return null;
  return date;
}

/**
 * Sync all date range display overlays from their input values.
 * Call after reset (to clear the overlay) or when the datepicker may have updated the value programmatically.
 * @param {Element} filterRoot - Container to search (e.g. .divi_filter_module)
 */
function syncDateRangeDisplays(filterRoot) {
  const root = filterRoot || document;
  const wraps = root.querySelectorAll ? root.querySelectorAll('.daf-date-range-input-wrap') : [];
  wraps.forEach(function (wrap) {
    const field = wrap.querySelector('.divi-acf, input');
    const display = wrap.querySelector('.daf-date-range-display');
    if (!field || !display) return;
    var v = field.value || '';
    if (/^\d{8}\s*-\s*\d{8}$/.test(v.trim())) {
      display.textContent = formatDateRangeDisplay(v);
    } else {
      display.textContent = v || '';
    }
  });
}

/**
 * Apply human-readable display formatting to date range inputs (YYYYMMDD - YYYYMMDD).
 * Shows formatted text in an overlay while keeping the raw value in the input for the filter request.
 */
function applyDateRangeDisplayFormatting(filterRoot) {
  const root = filterRoot || document;
  const containers = root.querySelectorAll ? root.querySelectorAll('.search_filter_cont') : [];
  containers.forEach(function (cont) {
    const field = cont.querySelector('.divi-acf');
    const filterType = cont.querySelector('.et_pb_contact_field')?.getAttribute('data-filtertype');
    if (!field) return;
    // Already wrapped: just ensure display is in sync (e.g. after datepicker or URL init)
    var existingWrap = field.closest('.daf-date-range-input-wrap');
    if (existingWrap) {
      syncDateRangeDisplays(root);
      return;
    }
    var val = (field.value || '').trim();
    var isDateRangeValue = /^\d{8}\s*-\s*\d{8}$/.test(val);
    var isDateRangeField = (field.dataset && (field.dataset.field_type === 'date' || field.classList.contains('flatpickr-input')));
    // Wrap if value already looks like date range, or if this is a date range field (wrap empty so overlay syncs when datepicker sets value)
    if (!isDateRangeValue && !isDateRangeField) return;
    if (field.getAttribute('data-daf-date-formatted') === '1') return;

    const wrap = document.createElement('div');
    wrap.className = 'daf-date-range-input-wrap';
    wrap.style.cssText = 'position:relative;';
    field.parentNode.insertBefore(wrap, field);
    wrap.appendChild(field);

    const display = document.createElement('span');
    display.className = 'daf-date-range-display';
    display.setAttribute('aria-hidden', 'true');
    display.textContent = val ? formatDateRangeDisplay(field.value) : '';
    var inpStyle = window.getComputedStyle(field);
    display.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;padding:' + (inpStyle.paddingTop || '0') + ' ' + (inpStyle.paddingRight || '0.5em') + ' ' + (inpStyle.paddingBottom || '0') + ' ' + (inpStyle.paddingLeft || '0.5em') + ';pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:inherit;font-size:inherit;line-height:inherit;';
    wrap.appendChild(display);

    field.setAttribute('data-daf-date-formatted', '1');
    field.style.color = 'transparent';
    field.style.caretColor = 'transparent';

    function updateDisplay() {
      var v = field.value || '';
      if (/^\d{8}\s*-\s*\d{8}$/.test(v.trim())) {
        display.textContent = formatDateRangeDisplay(v);
      } else {
        display.textContent = v || '';
      }
    }

    field.addEventListener('change', updateDisplay);
    field.addEventListener('input', updateDisplay);
  });
}

// Immediately show range filters as soon as filter module is found
// This prevents the initial hide delay
function showRangeFiltersImmediately() {
  const filterRoot = document.querySelector('.divi_filter_module');
  if (!filterRoot) return;
  
  filterRoot.querySelectorAll('.search_filter_cont').forEach((cont) => {
    const filterType = cont.querySelector('.et_pb_contact_field')?.getAttribute('data-filtertype');
    const hasRangeSlider = !!cont.querySelector('.js-range-slider');
    const parentItem = cont.closest('.et_pb_de_mach_search_posts_item');
    
    if ((filterType === 'range' || hasRangeSlider) && parentItem) {
      // Make visible immediately with !important to override any CSS
      parentItem.style.setProperty('display', 'block', 'important');
      parentItem.classList.remove('hide_this');
      parentItem.style.setProperty('visibility', 'visible', 'important');
      parentItem.style.setProperty('opacity', '1', 'important');
    }
  });
  applyDateRangeDisplayFormatting(filterRoot);
}

// Defer until DOM is parsed so we can detect classic main archive grid and skip entirely (divi-filter.js path).
function bootLoopBuilderFilterIntegration() {
  if (shouldSkipLoopBuilderFilterForLegacyMainArchive()) {
    return;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showRangeFiltersImmediately);
  } else {
    showRangeFiltersImmediately();
  }

  let filterObserverTimer = null;
  const filterObserver = new MutationObserver(() => {
    if (filterObserverTimer) clearTimeout(filterObserverTimer);
    filterObserverTimer = setTimeout(function () {
      filterObserverTimer = null;
      showRangeFiltersImmediately();
    }, 150);
  });
  filterObserver.observe(document.body, { childList: true, subtree: true });

  waitForEl('#de-divi-loop-meta', () => {
    loopLog('state', 'init', 'Found #de-divi-loop-meta, waiting for loop items');
    waitForEl('[data-loop-id][data-post-id]', initDiviAjaxFilter);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootLoopBuilderFilterIntegration);
} else {
  bootLoopBuilderFilterIntegration();
}

/**
 * Parse #de-divi-loop-meta payload (base64 JSON array of loop metadata).
 * @returns {Array}
 */
function parseDiviLoopsMetaPayload() {
  const metaEl = document.getElementById('de-divi-loop-meta');
  if (!metaEl) return [];
  try {
    return JSON.parse(atob(metaEl.dataset.diviLoops || '')) || [];
  } catch (e) {
    return [];
  }
}

function normalizeQueryPostTypes(postType) {
  if (postType === null || postType === undefined || postType === '') return [];
  if (Array.isArray(postType)) return postType.map(String).filter(Boolean);
  if (typeof postType === 'string') {
    if (postType.indexOf(',') !== -1) {
      return postType.split(',').map(s => s.trim()).filter(Boolean);
    }
    return postType ? [postType] : [];
  }
  return [String(postType)];
}

function loopMetaPostTypes(loopMeta) {
  const qa = loopMeta && loopMeta.query_args ? loopMeta.query_args : {};
  return normalizeQueryPostTypes(qa.post_type);
}

/**
 * Section ID from Filter Posts “scroll to” settings (`#divi_filter` data-settings JSON).
 * When set and the element exists, loop items inside it win over earlier loops (e.g. header menu builder).
 */
function resolveScrollToSectionElement(filterRoot) {
  if (!filterRoot) return null;
  const raw = filterRoot.getAttribute('data-settings');
  if (!raw || !String(raw).trim()) return null;
  try {
    const settings = JSON.parse(raw);
    const id = settings && settings.scrollto_section;
    if (id === undefined || id === null) return null;
    let cleanId = String(id).trim();
    if (!cleanId) return null;
    if (cleanId.charAt(0) === '#') {
      cleanId = cleanId.slice(1);
    }
    const el = document.getElementById(cleanId);
    return el || null;
  } catch (e) {
    return null;
  }
}

/** Loop IDs whose server meta says `query_type` is `menus` (nav menu loops — never use as Woo/product filter target when other loops exist). */
function getMenuQueryLoopIdsFromMeta() {
  const loops = parseDiviLoopsMetaPayload();
  const ids = new Set();
  for (let i = 0; i < loops.length; i++) {
    const L = loops[i];
    const qa = L.query_args || {};
    const qt = String(qa.query_type || L.query_type || '').toLowerCase();
    if (qt === 'menus' && L.loop_id) {
      ids.add(String(L.loop_id));
    }
  }
  return ids;
}

/**
 * True when a loop item sits under Divi Theme Builder global header/footer chrome (classes like *_tb_header / *_tb_footer).
 * Body content uses *_tb_body — we do not treat that as chrome so the main template loop still matches.
 */
function isLoopInDiviTbHeaderOrFooter(el) {
  if (!el) return false;
  let n = el;
  while (n && n !== document.documentElement) {
    if (n.classList && n.classList.length) {
      for (let i = 0; i < n.classList.length; i++) {
        const c = n.classList[i];
        if (c.indexOf('_tb_header') !== -1 || c.indexOf('_tb_footer') !== -1) {
          return true;
        }
      }
    }
    n = n.parentElement;
  }
  return false;
}

/** Prefer loops in the main page content column (Divi / WP typical wrappers). */
function isLoopInPrimaryContentRegion(el) {
  if (!el) return false;
  return !!el.closest(
    '#et-main-area, #main[role="main"], main#main, #primary, .et_main_content_container, .et-l--body'
  );
}

/**
 * Pick which Archive Loop / loop item this filter module drives when several exist.
 * Order: explicit selector → scroll-to section ID → Archive Loop markers → single main-loop → post-type match → first non-menu loop → first in DOM.
 * @param {Element|null} filterRoot - `.divi_filter_module` / `#divi_filter`
 * @returns {{ firstItem: Element|null, loopId: string, resolution: string }}
 */
/** First loop item inside scope, or scope itself when it is a loop item. */
function findLoopItemInScope(scope) {
  if (!scope || !scope.nodeType) {
    return null;
  }
  if (scope.matches && scope.matches('[data-loop-id][data-post-id]')) {
    return scope;
  }
  return scope.querySelector('[data-loop-id][data-post-id]');
}

function resolveTargetLoopContext(filterRoot) {
  const items = Array.prototype.slice.call(
    document.querySelectorAll('[data-loop-id][data-post-id]')
  );

  if (filterRoot) {
    const targetSel = filterRoot.getAttribute('data-target-loop-selector');
    if (targetSel && String(targetSel).trim()) {
      try {
        const scope = document.querySelector(String(targetSel).trim());
        if (scope) {
          const inside = findLoopItemInScope(scope);
          if (inside) {
            const lid = inside.getAttribute('data-loop-id') || '';
            return { firstItem: inside, loopId: lid, resolution: 'explicit-selector' };
          }
          loopLog('warn', 'init', 'Target loop selector matched an element but no loop items found inside:', targetSel);
        } else {
          loopLog('warn', 'init', 'Target loop selector did not match any element:', targetSel);
        }
      } catch (eSel) {
        loopLog('warn', 'init', 'Invalid data-target-loop-selector', eSel);
      }
    }

    const scrollScope = resolveScrollToSectionElement(filterRoot);
    if (scrollScope) {
      const insideScroll = findLoopItemInScope(scrollScope);
      if (insideScroll) {
        const lid = insideScroll.getAttribute('data-loop-id') || '';
        return { firstItem: insideScroll, loopId: lid, resolution: 'scroll-to-section' };
      }
    }
  }

  // Prefer the grid class emitted by Archive Loop (matches divi-filter.js). D4 layouts may only have the module wrapper.
  const isInsideArchiveLoopRegion = (el) =>
    el.closest('.divi-filter-archive-loop') || el.closest('.et_pb_de_mach_archive_loop');
  const archiveItems = items.filter(isInsideArchiveLoopRegion);
  if (archiveItems.length > 0) {
    const archiveIds = new Set(archiveItems.map(el => el.getAttribute('data-loop-id') || ''));
    archiveIds.delete('');
    if (archiveIds.size === 1) {
      const rep = archiveItems[0];
      const lid = rep.getAttribute('data-loop-id') || '';
      return { firstItem: rep, loopId: lid, resolution: 'archive-loop-module' };
    }
    const archiveMain = archiveItems.filter(el => el.closest('.main-loop'));
    if (archiveMain.length > 0) {
      const amIds = new Set(archiveMain.map(el => el.getAttribute('data-loop-id') || ''));
      amIds.delete('');
      if (amIds.size === 1) {
        const rep = archiveMain[0];
        const lid = rep.getAttribute('data-loop-id') || '';
        return { firstItem: rep, loopId: lid, resolution: 'archive-loop-main-loop' };
      }
    }
    const firstArc = archiveItems[0];
    return {
      firstItem: firstArc,
      loopId: firstArc.getAttribute('data-loop-id') || '',
      resolution: 'archive-loop-first'
    };
  }

  const mainLoopItems = items.filter(el => el.closest('.main-loop'));
  if (mainLoopItems.length > 0) {
    const mainIds = new Set(mainLoopItems.map(el => el.getAttribute('data-loop-id') || ''));
    mainIds.delete('');
    if (mainIds.size === 1) {
      const rep = mainLoopItems[0];
      const lid = rep.getAttribute('data-loop-id') || '';
      return { firstItem: rep, loopId: lid, resolution: 'main-loop' };
    }
  }

  if (filterRoot) {
    const filterPt = filterRoot.getAttribute('data-filter-post-type');
    if (filterPt && String(filterPt).trim()) {
      const wanted = String(filterPt).trim();
      const loops = parseDiviLoopsMetaPayload();
      const matchingIds = [];
      for (let j = 0; j < loops.length; j++) {
        const L = loops[j];
        const pts = loopMetaPostTypes(L);
        if (pts.indexOf(wanted) !== -1) {
          matchingIds.push(L.loop_id || '');
        }
      }
      const uniq = [...new Set(matchingIds.filter(Boolean))];
      if (uniq.length === 1) {
        const idMeta = uniq[0];
        for (let k = 0; k < items.length; k++) {
          if (items[k].getAttribute('data-loop-id') === idMeta) {
            return { firstItem: items[k], loopId: idMeta, resolution: 'post-type-match' };
          }
        }
      }
    }
  }

  if (items.length > 0) {
    const menuLoopIds = getMenuQueryLoopIdsFromMeta();
    if (menuLoopIds.size > 0) {
      const nonMenu = items.filter((it) => {
        const lid = it.getAttribute('data-loop-id') || '';
        return lid && !menuLoopIds.has(lid);
      });
      if (nonMenu.length > 0) {
        const nonTb = nonMenu.filter((it) => !isLoopInDiviTbHeaderOrFooter(it));
        if (nonTb.length > 0) {
          const pick = nonTb[0];
          const lid = pick.getAttribute('data-loop-id') || '';
          return {
            firstItem: pick,
            loopId: lid,
            resolution: nonTb.length < nonMenu.length ? 'first-non-menu-outside-tb' : 'first-non-menu-loop'
          };
        }
        const primaryPick = nonMenu.find((it) => isLoopInPrimaryContentRegion(it));
        if (primaryPick) {
          return {
            firstItem: primaryPick,
            loopId: primaryPick.getAttribute('data-loop-id') || '',
            resolution: 'first-non-menu-primary'
          };
        }
        const pick = nonMenu[0];
        return {
          firstItem: pick,
          loopId: pick.getAttribute('data-loop-id') || '',
          resolution: 'first-non-menu-loop'
        };
      }
    }
    const first = items[0];
    return {
      firstItem: first,
      loopId: first.getAttribute('data-loop-id') || '',
      resolution: 'first-in-dom'
    };
  }
  return { firstItem: null, loopId: '', resolution: 'none' };
}

/**
 * Hide or show a filter item (and its wrapper) for "hide when empty" behavior.
 * @param {Element} parentItem - .et_pb_de_mach_search_posts_item element
 * @param {boolean} hidden - true to hide, false to show
 */
function setFilterItemHidden(parentItem, hidden) {
  if (!parentItem) return;
  if (hidden) {
    parentItem.style.setProperty('display', 'none', 'important');
    parentItem.style.setProperty('visibility', 'hidden', 'important');
    parentItem.classList.add('hide_this');
    // Hide ancestor wrapper if present (Divi 5 TB can wrap in .de_ajax_filter_filter_posts_item_*_tb_body)
    const wrapper = parentItem.closest('[class*="de_ajax_filter_filter_posts_item"]');
    if (wrapper && wrapper !== parentItem) {
      wrapper.style.setProperty('display', 'none', 'important');
      wrapper.style.setProperty('visibility', 'hidden', 'important');
    }
  } else {
    parentItem.style.removeProperty('display');
    parentItem.style.removeProperty('visibility');
    parentItem.classList.remove('hide_this');
    const wrapper = parentItem.closest('[class*="de_ajax_filter_filter_posts_item"]');
    if (wrapper && wrapper !== parentItem) {
      wrapper.style.removeProperty('display');
      wrapper.style.removeProperty('visibility');
    }
  }
}

let loopGetCountInFlight = false;
let loopLastApplyTotalCount = null;

function isFilterCountEmpty(countValue) {
  return countValue === 0 || countValue === '0' || parseInt(countValue, 10) === 0;
}

function loopFilterFacetsNeedCountRecovery() {
  if (typeof window.dafFilterFacetsNeedCountRecovery === 'function') {
    return window.dafFilterFacetsNeedCountRecovery();
  }

  const filterRoot = document.querySelector('#divi_filter');
  if (!filterRoot) {
    return false;
  }

  const hiddenModules = filterRoot.querySelectorAll('.et_pb_de_mach_search_posts_item.hide_module_for_empty');
  for (const item of hiddenModules) {
    if (item.classList.contains('conditional_hide')) {
      continue;
    }
    if (item.offsetParent === null || window.getComputedStyle(item).display === 'none') {
      return true;
    }
  }

  const selects = filterRoot.querySelectorAll('.et_pb_contact_field[data-filter-count="on"] select');
  for (const select of selects) {
    const options = Array.from(select.querySelectorAll('option')).filter((opt) => {
      const val = opt.value;
      return val !== '' && val !== 'all';
    });
    if (!options.length) {
      continue;
    }
    const enabledCount = options.filter((opt) => !opt.disabled && opt.style.display !== 'none').length;
    if (enabledCount === 0) {
      return true;
    }
  }

  const optionLists = filterRoot.querySelectorAll('.et_pb_contact_field_options_list[data-filter-count="on"]');
  for (const list of optionLists) {
    const radios = Array.from(list.querySelectorAll('span.et_pb_contact_field_radio')).filter((radio) => {
      const val = radio.querySelector('label.radio-label')?.getAttribute('data-value');
      return val !== '' && val !== 'all' && typeof val !== 'undefined';
    });
    if (!radios.length) {
      continue;
    }
    const visibleNonEmpty = radios.filter((radio) => !radio.classList.contains('empty') && radio.style.display !== 'none').length;
    if (visibleNonEmpty === 0 && radios.some((radio) => radio.classList.contains('empty') || radio.classList.contains('daf-empty-hidden'))) {
      return true;
    }
  }

  return false;
}

function buildFilterCountQueryParamsFromUrl(options = {}) {
  if (options.isInitialLoad === true || options.forceBaselineCounts === true) {
    return {};
  }

  const queryParams = {};
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of params.entries()) {
    queryParams[key] = value;
  }
  return queryParams;
}

function resolveFilterCountResponseKey(filterName, parentItem) {
  if (!filterName) {
    return filterName;
  }
  const useDuplicateCount = parentItem?.classList.contains('duplication_filter_count');
  return useDuplicateCount ? filterName : ('nondup_' + filterName);
}

function applyEmptyFilterOptionState(element, isEmpty, showEmpty, isInitialLoad, hideEmptyOnLoad, applyHide) {
  if (!element) {
    return;
  }

  if (isEmpty) {
    if (isInitialLoad && hideEmptyOnLoad) {
      element.classList.add('empty');
      if (applyHide) {
        element.classList.add('daf-empty-hidden');
        // Beat inline_checkboxes display:inline-block !important.
        element.style.setProperty('display', 'none', 'important');
      }
      return;
    }

    if (showEmpty !== 'on') {
      element.classList.add('empty');
      element.classList.remove('daf-empty-hidden');
      if (applyHide) {
        element.style.setProperty('display', 'none', 'important');
      }
    } else {
      element.style.removeProperty('display');
      element.classList.remove('empty', 'daf-empty-hidden');
    }
    return;
  }

  element.style.removeProperty('display');
  element.classList.remove('empty', 'daf-empty-hidden');
}

async function show_filter_counts(options = {}) {
  if (shouldSkipLoopBuilderFilterForLegacyMainArchive()) {
    return;
  }
  const filterRoot = document.querySelector('.divi_filter_module');
  if (!filterRoot) {
    return;
  }

  const countself = filterRoot.getAttribute('data-countself') || 'on';
  const forceBaselineCounts = options.forceBaselineCounts === true;
  const forceCountRefresh = options.forceCountRefresh === true;
  if (countself === 'none' && options.isInitialLoad === false && !forceBaselineCounts && !forceCountRefresh) {
    return;
  }

  const metaEl = document.getElementById('de-divi-loop-meta');
  if (!metaEl) {
    return;
  }

  const loopContext = resolveTargetLoopContext(filterRoot);
  const firstItem = loopContext.firstItem;
  if (!firstItem) {
    return;
  }
  const loopId = loopContext.loopId || firstItem.getAttribute('data-loop-id');

  let loopMeta;
  try {
    const loops = JSON.parse(atob(metaEl.dataset.diviLoops || '')) || [];
    loopMeta = loops.find(l => (l.loop_id || '') === loopId) || loops[0] || {};
  } catch (e) {
    console.error('DE-DAF: failed to parse loop metadata for filter counts', e);
    return;
  }

  const queryArgs = loopMeta.query_args || {};

  // Strip pagination parameters to get counts for ALL matching posts, not just current page
  // This ensures filter options show all available terms across all pages
  const queryArgsForCounts = { ...queryArgs };
  delete queryArgsForCounts.offset;
  delete queryArgsForCounts.paged;
  delete queryArgsForCounts.page;

  const filter_count_options = [];
  const filter_types = [];
  const filter_parents = [];
  const filter_taxonomy_categorizing = {};

  filterRoot.querySelectorAll('.search_filter_cont').forEach((cont, index) => {
    const filterType = cont.querySelector('.et_pb_contact_field')?.getAttribute('data-filtertype');
    const hasRangeSlider = !!cont.querySelector('.js-range-slider');
    let filter_option = '';

    if (filterType === 'radio') {
      const optionList = cont.querySelector('.et_pb_contact_field_options_list');
      if (optionList?.getAttribute('data-filter-count') === 'on') {
        filter_option = optionList.getAttribute('data-filter-name');
        filter_count_options.push(filter_option);

        const data_cat_parent = optionList.getAttribute('data-parent-cat');
        filter_parents.push(data_cat_parent || '');

        filter_types.push(optionList.classList.contains('divi-checkboxmulti') ? 'multi' : 'single');
      }
    } else if (filterType === 'select') {
      const etPbField = cont.querySelector('.et_pb_contact_field');
      if (etPbField?.getAttribute('data-filter-count') === 'on') {
        filter_option = etPbField.getAttribute('data-filter-name');
        filter_count_options.push(filter_option);
        filter_parents.push('');
        filter_types.push('single');
      }
    }

    if (cont.hasAttribute('data-categorizing-taxonomy') && cont.getAttribute('data-categorizing-taxonomy') !== '') {
      filter_taxonomy_categorizing[filter_option] = cont.getAttribute('data-categorizing-taxonomy');
    }
  });

  if (filter_count_options.length === 0) {
    return;
  }

  // Ensure query parameter is always included - if queryArgsForCounts is empty, use a default query
  // This prevents API calls without query parameter which would return incorrect counts
  if (!queryArgsForCounts || Object.keys(queryArgsForCounts).length === 0) {
    console.warn('DE-DAF: queryArgsForCounts is empty, skipping filter count request to prevent incorrect results');
    return;
  }

  if (loopGetCountInFlight) {
    return;
  }
  loopGetCountInFlight = true;

  const dafDebugForCount = !!(
    window.DE_DAF_DEBUG ||
    (typeof localStorage !== 'undefined' && localStorage.getItem('daf_debug') === '1') ||
    (typeof window.location !== 'undefined' && window.location.search && window.location.search.indexOf('daf_debug=1') !== -1)
  );

  const queryParams = buildFilterCountQueryParamsFromUrl(options);
  const isInitialLoad = options.isInitialLoad === true;
  const countNonce =
    (window.DE_DAF && DE_DAF.nonce) ||
    (typeof d5_filter_ajax_object !== 'undefined' && d5_filter_ajax_object.nonce) ||
    (typeof filter_ajax_object !== 'undefined' && filter_ajax_object.security) ||
    '';

  const payload = {
    query: JSON.stringify(queryArgsForCounts),
    filters: filter_count_options.join(','),
    filter_types: filter_types.join(','),
    filter_parents: filter_parents.join(','),
    filter_taxonomy_categorizing: filter_taxonomy_categorizing,
    debug: dafDebugForCount ? 1 : 0,
    daf_debug: dafDebugForCount ? 1 : 0,
    count_self: countself,
    queryParams: queryParams
  };

  if (countNonce) {
    payload.nonce = countNonce;
    payload.get_count_nonce = countNonce;
  }
  if (typeof filter_ajax_object !== 'undefined' && filter_ajax_object.security) {
    payload.security = filter_ajax_object.security;
  }
  if (typeof d5_filter_ajax_object !== 'undefined' && d5_filter_ajax_object.wholesale_role) {
    payload.wholesale_role = d5_filter_ajax_object.wholesale_role;
  }

  const apiRoot = (window.DE_DAF && DE_DAF.apiRoot) ||
                  (window.wpApiSettings && wpApiSettings.root) || '/wp-json/';
  const restCountUrl = apiRoot + 'divi-ajax-filter/v1/get_count';

  try {
    const response = await fetch(restCountUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-WP-Nonce': countNonce
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      console.error('DE-DAF: REST response not OK:', response.status, response.statusText);
    }

    const data = await response.json();

    filterRoot.querySelectorAll('.search_filter_cont').forEach((searchFilter, index) => {
      const parentItem = searchFilter.closest('.et_pb_de_mach_search_posts_item');
      const hideModuleForEmpty = parentItem?.classList.contains('hide_module_for_empty');
      const hideEmptyOnLoad = parentItem?.classList.contains('hide_empty_on_load');
      const originShowCount = !parentItem?.classList.contains('hide_show_count');
      const filterType = searchFilter.querySelector('.et_pb_contact_field')?.getAttribute('data-filtertype');
      const hasRangeSlider = !!searchFilter.querySelector('.js-range-slider');

      if (searchFilter.querySelector('.et_pb_contact_field[data-filtertype="radio"]')) {
        const optionList = searchFilter.querySelector('.et_pb_contact_field_options_list');
        if (optionList?.getAttribute('data-filter-count') === 'on') {
          const filterName = optionList.getAttribute('data-filter-name');
          const filterOption = resolveFilterCountResponseKey(filterName, parentItem);
          const showEmpty = optionList.getAttribute('data-show-empty');

          optionList.querySelectorAll('span.et_pb_contact_field_radio').forEach(radio => {
            const label = radio.querySelector('label');
            const optionVal = label?.getAttribute('data-value');

            if (optionVal && optionVal !== '' && optionVal !== 'all') {
              if (data[filterOption] && typeof data[filterOption][optionVal] !== 'undefined') {
                const countValue = data[filterOption][optionVal];
                applyEmptyFilterOptionState(
                  radio,
                  isFilterCountEmpty(countValue),
                  showEmpty,
                  isInitialLoad,
                  hideEmptyOnLoad,
                  true
                );

                if (originShowCount) {
                  const countEl = radio.querySelector('span.radio-count');
                  if (countEl) {
                    countEl.textContent = countValue;
                  } else {
                    radio.insertAdjacentHTML('beforeend', '<span class="radio-count">' + countValue + '</span>');
                  }
                }
              } else {
                applyEmptyFilterOptionState(
                  radio,
                  true,
                  showEmpty,
                  isInitialLoad,
                  hideEmptyOnLoad,
                  true
                );
              }
            }
          });

          if (hideModuleForEmpty) {
            const nonEmpty = optionList.querySelectorAll('span.et_pb_contact_field_radio:not(.empty)');
            const onlyAllLeft = nonEmpty.length === 1 && nonEmpty[0].querySelector('label')?.getAttribute('data-value') === 'all';
            const noOptionsLeft = nonEmpty.length === 0;
            if (noOptionsLeft || onlyAllLeft) {
              setFilterItemHidden(parentItem, true);
            } else {
              setFilterItemHidden(parentItem, false);
            }
          }
        }
      }

      else if (searchFilter.querySelector('.et_pb_contact_field[data-filtertype="select"]')) {
        const filterName = searchFilter.querySelector('.et_pb_contact_field')?.getAttribute('data-filter-name');
        const filterOption = resolveFilterCountResponseKey(filterName, parentItem);
        const showEmpty = searchFilter.querySelector('.et_pb_contact_field')?.getAttribute('data-show-empty');
        const selectElement = searchFilter.querySelector('select');
        const select2Enabled = selectElement?.classList.contains('select2-hidden-accessible');

        if (searchFilter.querySelector('.et_pb_contact_field')?.getAttribute('data-filter-count') === 'on') {
          selectElement?.querySelectorAll('option').forEach(option => {
            const optionVal = option.value;

            if (optionVal !== '') {
              if (data[filterOption] && typeof data[filterOption][optionVal] !== 'undefined') {
                const countValue = data[filterOption][optionVal];
                if (isFilterCountEmpty(countValue)) {
                  if (showEmpty !== 'on') {
                    if (select2Enabled) {
                      option.disabled = true;
                    } else {
                      option.style.display = 'none';
                    }
                  }
                } else {
                  option.style.display = '';
                  option.disabled = false;
                }
              } else if (showEmpty !== 'on') {
                if (select2Enabled) {
                  option.disabled = true;
                } else {
                  option.style.display = 'none';
                }
              }
            }
          });

          if (select2Enabled && window.jQuery) {
            window.jQuery(selectElement).select2('destroy').select2({ width: '100%' });
          }

          if (hideModuleForEmpty) {
            let nonEmptyExists = false;
            selectElement?.querySelectorAll('option').forEach(opt => {
              if (opt.value !== '' && opt.value !== 'all' && opt.style.display !== 'none' && !opt.disabled) {
                nonEmptyExists = true;
              }
            });

            if (parentItem) {
              setFilterItemHidden(parentItem, !nonEmptyExists);
            }
          }
        }
      }

      // Handle range filters - they should not be hidden by hide_module_for_empty
      // Range filters don't have discrete options to count, so they should always be shown
      else if (searchFilter.querySelector('.et_pb_contact_field[data-filtertype="range"]') || 
               searchFilter.querySelector('.js-range-slider')) {
        // Range filters should always be visible - they don't have discrete options to count
        // Ensure the filter module is visible even if hide_module_for_empty is enabled
        const parentItem = searchFilter.closest('.et_pb_de_mach_search_posts_item');
        if (parentItem) {
          parentItem.style.removeProperty('display');
          parentItem.classList.remove('hide_this');
        } else {
          loopLog('warn', 'filter-counts', `Range filter parent item not found!`);
        }
      }
    });

    if (window.jQuery) {
      applyCollapsibleInitialState(filterRoot);
    }

  } catch (error) {
    console.error('DE-DAF: filter count error', error);
  } finally {
    loopGetCountInFlight = false;
  }
}


function initDiviAjaxFilter() {
  if (shouldSkipLoopBuilderFilterForLegacyMainArchive()) {
    return;
  }

  loopLog('state', 'init', '=== initDiviAjaxFilter START ===');

  // -------------------------------------------------------------------------
  // STEP 1: Find filter module
  // -------------------------------------------------------------------------
  const filterRoot = document.querySelector('.divi_filter_module');
  if (!filterRoot) {
    loopLog('error', 'init', '❌ No .divi_filter_module found on page');
    loopLog('state', 'init', 'Possible causes:');
    loopLog('state', 'init', '  - Filter module not added to page');
    loopLog('state', 'init', '  - Filter module hidden or not rendered');
    loopLog('state', 'init', '  - Filter using different container class');
    return;
  }
  
  loopLog('state', 'init', '✓ Filter module found:', {
    id: filterRoot.id || 'none',
    classes: filterRoot.className,
    buttonMode: filterRoot.classList.contains('updatetype-update_button'),
    syncEnabled: filterRoot.classList.contains('sync_filter_item'),
    slideMode: filterRoot.classList.contains('divi-filter-slide')
  });
  
  // Log filter module settings if available
  if (filterRoot.dataset.settings) {
    try {
      const settings = JSON.parse(filterRoot.dataset.settings);
      loopLog('state', 'init', 'Filter settings:', settings);
    } catch (e) {
      loopLog('warn', 'init', 'Could not parse filter settings');
    }
  }

  // Hide empty filter items immediately (don't wait for async get_count)
  // Items with hide_module_for_empty and zero options in DOM should be hidden on load
  filterRoot.querySelectorAll('.search_filter_cont').forEach((cont) => {
    const parentItem = cont.closest('.et_pb_de_mach_search_posts_item');
    if (!parentItem || !parentItem.classList.contains('hide_module_for_empty')) return;

    const filterType = cont.querySelector('.et_pb_contact_field')?.getAttribute('data-filtertype');
    const hasRangeSlider = !!cont.querySelector('.js-range-slider');
    if (filterType === 'range' || hasRangeSlider) return; // range filters stay visible

    if (filterType === 'radio') {
      const optionList = cont.querySelector('.et_pb_contact_field_options_list');
      if (!optionList) return;
      const options = optionList.querySelectorAll('span.et_pb_contact_field_radio');
      const hasAnyOption = options.length > 0;
      if (!hasAnyOption) {
        setFilterItemHidden(parentItem, true);
      }
    } else if (filterType === 'select') {
      const selectEl = cont.querySelector('select');
      if (!selectEl) return;
      const hasVisibleOption = Array.from(selectEl.querySelectorAll('option')).some(opt =>
        opt.value !== '' && opt.value !== 'all' && opt.style.display !== 'none' && !opt.disabled
      );
      if (!hasVisibleOption) {
        setFilterItemHidden(parentItem, true);
      }
    }
  });

  // Ensure range filters are visible immediately (don't wait for async show_filter_counts)
  // Run this synchronously before any async operations
  filterRoot.querySelectorAll('.search_filter_cont').forEach((cont) => {
    const filterType = cont.querySelector('.et_pb_contact_field')?.getAttribute('data-filtertype');
    const hasRangeSlider = !!cont.querySelector('.js-range-slider');
    const parentItem = cont.closest('.et_pb_de_mach_search_posts_item');
    
    if (filterType === 'range' || hasRangeSlider) {
      // Make range filters visible immediately - they don't need to wait for count API
      // Use !important via setProperty to override any CSS
      if (parentItem) {
        parentItem.style.setProperty('display', 'block', 'important');
        parentItem.classList.remove('hide_this');
        // Also ensure visibility is set
        parentItem.style.setProperty('visibility', 'visible', 'important');
        parentItem.style.setProperty('opacity', '1', 'important');
      }
    }
  });

  show_filter_counts({ isInitialLoad: true });

  const resetBtn  = filterRoot.querySelector('.reset-filters');
  loopLog('state', 'init', 'Reset button:', resetBtn ? 'Found' : 'Not found');

  // Apply human-readable display for date range inputs (YYYYMMDD - YYYYMMDD)
  applyDateRangeDisplayFormatting(filterRoot);

  // -------------------------------------------------------------------------
  // STEP 2: Find loop items and validate single loop
  // -------------------------------------------------------------------------
  const allLoopItems = document.querySelectorAll('[data-loop-id][data-post-id]');
  const uniqueLoopIds = new Set();
  allLoopItems.forEach(el => uniqueLoopIds.add(el.getAttribute('data-loop-id')));
  
  loopLog('state', 'init', 'Loop items scan:', {
    totalItems: allLoopItems.length,
    uniqueLoops: uniqueLoopIds.size,
    loopIds: Array.from(uniqueLoopIds)
  });
  
  const loopContext = resolveTargetLoopContext(filterRoot);
  const firstItem = loopContext.firstItem;
  if (!firstItem) {
    loopLog('error', 'init', '❌ No loop item found with [data-loop-id][data-post-id]');
    return;
  }
  const loopId    = loopContext.loopId || firstItem.getAttribute('data-loop-id');
  const container = firstItem.parentElement;

  if (uniqueLoopIds.size > 1) {
    const resolvedExplicitly = loopContext.resolution === 'explicit-selector'
      || loopContext.resolution === 'scroll-to-section'
      || loopContext.resolution === 'post-type-match';
    if (resolvedExplicitly) {
      loopLog('state', 'init', 'Multiple loops on page; target resolved via ' + loopContext.resolution + ':', loopId);
    } else {
      loopLog('warn', 'init', 'Multiple loops detected (' + uniqueLoopIds.size + '); using ' + loopContext.resolution + ' → ' + loopId);
      loopLog('warn', 'init', 'Loop IDs on page:', Array.from(uniqueLoopIds));
      loopLog('warn', 'init', 'Set Target loop container on Filter Posts (e.g. #mainfilter) to aim at a specific loop');
    }
  }
  
  loopLog('state', 'init', '✓ Loop initialized:', { 
    loopId,
    resolution: loopContext.resolution,
    targetLoopSelector: filterRoot.getAttribute('data-target-loop-selector') || null,
    containerTag: container?.tagName, 
    containerClass: container?.className,
    itemsInLoop: document.querySelectorAll(`[data-loop-id="${loopId}"]`).length
  });

  // -------------------------------------------------------------------------
  // STEP 3: Check API configuration
  // -------------------------------------------------------------------------
  const apiRoot = (window.DE_DAF && DE_DAF.apiRoot) ||
                  (window.wpApiSettings && wpApiSettings.root) || '/wp-json/';
                  
  loopLog('state', 'init', 'API configuration:', {
    apiRoot: apiRoot,
    hasNonce: !!(window.DE_DAF && DE_DAF.nonce),
    DE_DAF_exists: typeof window.DE_DAF !== 'undefined',
    wpApiSettings_exists: typeof window.wpApiSettings !== 'undefined'
  });
  
  // -------------------------------------------------------------------------
  // STEP 4: Log all filter items found
  // -------------------------------------------------------------------------
  const allFilterItems = filterRoot.querySelectorAll('.divi-acf');
  loopLog('state', 'init', 'Filter items found:', allFilterItems.length);
  allFilterItems.forEach((el, i) => {
    const cont = el.closest('.search_filter_cont');
    loopLog('state', 'init', `  [${i}] ${el.dataset.name || 'unnamed'}:`, {
      tagName: el.tagName,
      type: el.type || 'N/A',
      filtertype: el.dataset.filtertype || 'N/A',
      field_type: el.dataset.field_type || 'N/A',
      dataType: cont?.dataset?.type || 'unknown',
      isTaxonomy: cont?.dataset?.type === 'taxonomy',
      currentValue: el.value || ''
    });
  });

  // Base config (posts_per_page etc.) from footer payload
  function getBaseConfig(loopId) {
    const metaEl = document.getElementById('de-divi-loop-meta');
    if (!metaEl) return { baseB64: '', perPage: 12 };

    try {
      const loops = JSON.parse(atob(metaEl.dataset.diviLoops || '')) || [];
      const meta  = loops.find(l => (l.loop_id || '') === loopId) || loops[0] || {};
      const args  = meta.query_args || {};
      const per   = parseInt(args.posts_per_page || args.postsPerPage || 12, 10);
      return {
        baseB64: btoa(JSON.stringify(args)),
        perPage: Number.isFinite(per) ? per : 12
      };
    } catch (e) {
      console.warn('DE-DAF: failed to parse base config', e);
      return { baseB64: '', perPage: 12 };
    }
  }
  const BASE = getBaseConfig(loopId);

  /** Active Order By selection for Loop Builder (Machine OrderBy module). */
  let loopSortState = {
    sortorder: '',
    sortasc: '',
    sorttype: '',
  };

  /** Ignore delegated change events while syncing the select from the URL. */
  let loopOrderBySuppressChange = false;

  /** Fingerprint of the in-flight / last-completed applyFromUI request (filters + sort). */
  let loopApplyInFlightFingerprint = '';
  let loopApplyLastFingerprint = '';
  let loopApplyLastCompletedAt = 0;

  function getLoopOrderBySelect() {
    if (!window.jQuery) {
      return window.jQuery?.();
    }
    const $ = window.jQuery;
    const targetSel = filterRoot.getAttribute('data-target-loop-selector');
    if (targetSel && String(targetSel).trim()) {
      try {
        const scope = document.querySelector(String(targetSel).trim());
        if (scope) {
          const $inScope = $(scope).find('.dmach-orderby-select').first();
          if ($inScope.length) {
            return $inScope;
          }
          const $sectionScope = $(scope).closest('.et_pb_section').find('.dmach-orderby-select').first();
          if ($sectionScope.length) {
            return $sectionScope;
          }
        }
      } catch (eOrderByScope) {
        loopLog('warn', 'orderby', 'Invalid target loop selector for OrderBy scope', eOrderByScope);
      }
    }
    const $inFilterSection = $(filterRoot).closest('.et_pb_section').find('.dmach-orderby-select').first();
    if ($inFilterSection.length) {
      return $inFilterSection;
    }
    return $('.dmach-orderby-select').first();
  }

  function readOrderBySelectValue($select) {
    if (!$select || !$select.length) {
      return null;
    }
    const $opt = $select.find(':selected');
    return {
      sortorder: String($select.val() || '').trim(),
      sortasc: String($opt.attr('data-ascdec') || '').trim(),
      sorttype: String($opt.attr('data-order-type') || '').trim(),
    };
  }

  function getLoopSortParams() {
    // Always read the live select first — Machine OrderBy can trigger applyFromUI before
    // loopSortState is updated (stale ASC while dropdown already shows DESC).
    if (window.jQuery) {
      const $select = getLoopOrderBySelect();
      const parsed = readOrderBySelectValue($select);
      if (parsed && parsed.sortorder) {
        loopSortState = { ...parsed };
        return parsed;
      }
    }
    if (loopSortState.sortorder) {
      return { ...loopSortState };
    }
    return { sortorder: '', sortasc: '', sorttype: '' };
  }

  function syncLoopSortStateFromOrderBySelect() {
    if (!window.jQuery) {
      return;
    }
    const $select = getLoopOrderBySelect();
    const parsed = readOrderBySelectValue($select);
    if (parsed && parsed.sortorder) {
      loopSortState = { ...parsed };
    }
  }

  function parseOrderByUrlValue(orderbyParam, sortascParam) {
    let sortorder = String(orderbyParam || '').trim();
    let sortasc = String(sortascParam || '').trim().toUpperCase();

    // Match normal Ajax Filter URLs: orderby=field-desc
    const composite = sortorder.match(/^(.+)-(asc|desc)$/i);
    if (composite) {
      sortorder = composite[1];
      sortasc = composite[2].toUpperCase();
    }

    return { sortorder, sortasc };
  }

  function applyLoopSortToUrl(url, sortParams) {
    if (!url || !sortParams || !sortParams.sortorder) {
      if (url) {
        url.searchParams.delete('orderby');
        url.searchParams.delete('sortasc');
        url.searchParams.delete('sorttype');
      }
      return;
    }

    // Normal filter only exposes orderby in the URL (e.g. tour_display_name-desc).
    // sorttype is module config, not user state — keep it in the AJAX request only.
    const orderbyValue = sortParams.sortasc
      ? `${sortParams.sortorder}-${String(sortParams.sortasc).toLowerCase()}`
      : sortParams.sortorder;
    url.searchParams.set('orderby', orderbyValue);
    url.searchParams.delete('sortasc');
    url.searchParams.delete('sorttype');
    if (!url.searchParams.has('filter')) {
      url.searchParams.set('filter', 'true');
    }
  }

  function initOrderByFromUrl(params) {
    if (!params || !window.jQuery) {
      return false;
    }

    const orderbyFromUrl = params.get('orderby');
    if (!orderbyFromUrl) {
      return false;
    }

    const parsed = parseOrderByUrlValue(orderbyFromUrl, params.get('sortasc'));
    const sortorderFromUrl = parsed.sortorder;
    const sortascFromUrl = parsed.sortasc;
    const $select = getLoopOrderBySelect();
    if (!$select.length) {
      return false;
    }

    let $bestMatch = null;
    $select.find('option').each(function () {
      const $opt = window.jQuery(this);
      if (String($opt.val() || '').trim() !== sortorderFromUrl) {
        return;
      }
      const optAsc = String($opt.attr('data-ascdec') || '').trim().toUpperCase();
      if (sortascFromUrl && optAsc !== sortascFromUrl) {
        return;
      }
      $bestMatch = $opt;
      if (sortascFromUrl) {
        return false;
      }
    });

    if (!$bestMatch || !$bestMatch.length) {
      return false;
    }

    loopOrderBySuppressChange = true;
    try {
      $select.val($bestMatch.val());
      syncLoopSortStateFromOrderBySelect();
    } finally {
      window.setTimeout(function () {
        loopOrderBySuppressChange = false;
      }, 0);
    }
    return true;
  }

  function setupLoopBuilderOrderBy() {
    if (!window.jQuery) {
      return;
    }
    const $ = window.jQuery;

    // Delegated handler: Machine OrderBy inline script calls $select.off('change') which
    // removes direct bindings; document delegation survives that.
    $(document)
      .off('change.dafLoopOrderBy', '.dmach-orderby-select')
      .on('change.dafLoopOrderBy', '.dmach-orderby-select', function () {
        if (loopOrderBySuppressChange) {
          return;
        }
        const parsed = readOrderBySelectValue($(this));
        if (!parsed || !parsed.sortorder) {
          return;
        }
        loopSortState = { ...parsed };
        loopLog('state', 'orderby', 'OrderBy changed', loopSortState);
        // Machine OrderBy inline script calls divi_find_filters_to_filter on change.
      });

    syncLoopSortStateFromOrderBySelect();

    // OrderBy module inline script may run after loop-filter init; re-sync default sort once.
    window.setTimeout(function () {
      syncLoopSortStateFromOrderBySelect();
    }, 0);
    window.setTimeout(function () {
      syncLoopSortStateFromOrderBySelect();
    }, 600);
  }

  /** Pending manual interaction bind; cleared on each render to avoid double-binding after fast refilters. */
  let dafLoopInteractionTimeoutId = null;

  /**
   * Divi 5 loop ScriptData sometimes includes duplicate interaction rows. Binding each row
   * attaches duplicate listeners so toggleVisibility runs twice and hover appears broken.
   */
  function dedupeLoopInteractions(interactions) {
    if (!Array.isArray(interactions) || interactions.length === 0) {
      return interactions || [];
    }
    if (interactions.length === 1) {
      return interactions;
    }
    const seen = new Set();
    const out = [];
    interactions.forEach((interaction) => {
      if (!interaction || typeof interaction !== 'object') {
        return;
      }
      const id = interaction.id != null ? String(interaction.id) : '';
      const trg = interaction.trigger != null ? String(interaction.trigger) : '';
      const eff = interaction.effect != null ? String(interaction.effect) : '';
      const tClass = interaction.triggerClass != null ? String(interaction.triggerClass) : '';
      const tgtClass = interaction.target && interaction.target.targetClass != null
        ? String(interaction.target.targetClass)
        : '';
      const key = id + '|' + trg + '|' + eff + '|' + tClass + '|' + tgtClass;
      if (seen.has(key)) {
        return;
      }
      seen.add(key);
      out.push(interaction);
    });
    return out;
  }

  function setLoading(on) {
    if (on) {
      container.classList.add('daf-loading');
      if (window.jQuery) {
        // Disable all filter modules (for synced filters)
        window.jQuery('.divi_filter_module').css('pointer-events', 'none');
        window.jQuery('.divi-acf').attr('disabled', 'disabled');
        window.jQuery('.et_pb_de_mach_search_posts_item:not(.conditional_hide),.et_pb_de_mach_orderby,.divi-filter-result-count').animate({ "opacity": .5 }, 250);
        window.jQuery('.divi-acf.js-range-slider').each(function () {
          var irs_data = window.jQuery(this).data("ionRangeSlider");
          if (irs_data) {
            irs_data.update({ disable: true });
          }
        });
      }
    } else {
      container.classList.remove('daf-loading');
      if (window.jQuery) {
        window.jQuery('.divi-acf').removeProp('disabled');
        window.jQuery('.divi-acf').removeAttr('disabled');
        // Re-enable all filter modules (for synced filters)
        window.jQuery('.divi_filter_module').css('pointer-events', '');
        // Ensure buttons are always clickable after loading
        window.jQuery('#divi_filter_button, .divi_filter_module button[type="button"].et_pb_button').css({
          'pointer-events': 'auto',
          'cursor': 'pointer'
        });
        window.jQuery('.et_pb_de_mach_search_posts_item:not(.conditional_hide),.et_pb_de_mach_orderby,.divi-filter-result-count').animate({ "opacity": 1 }, 250);
        window.jQuery('.divi-acf.js-range-slider').each(function () {
          var irs_data = window.jQuery(this).data("ionRangeSlider");
          if (irs_data) {
            irs_data.update({ disable: false });
          }
        });
      }
    }
  }

  /**
   * Build a normalized filters array from the UI.
   * Matches what your PHP expects in /loop-items:
   *  - taxonomy / select / radio / checkbox => { name, type, val }
   *  - range slider (ionRangeSlider)        => { name, type:'range', val:'min;max' }
   *  - text / meta                          => { name, type:'text'|'meta', val }
   */
  function getActiveFilters() {
    const filters = [];
    // Index by filter name so multiple Filter Items sharing the same taxonomy/ACF
    // field (e.g. Type of Travel + Suppliers both on vimeo-tag) can be merged.
    const filterIndexByName = new Map();
    // Process each checkbox/radio options list once (not every input inside it).
    const processedOptionLists = new WeakSet();
    const processedSelects = new WeakSet();

    /**
     * Upsert a filter value. Same-name groups from separate Filter Items are
     * merged with "|" (AND across groups), matching classic DAF behaviour.
     * Within a group, "," = OR and "|" = AND (from data-filter-condition).
     */
    function upsertFilter(name, type, val) {
      if (!name || val === '' || val == null) {
        return;
      }
      const nextVal = String(val);
      if (filterIndexByName.has(name)) {
        const idx = filterIndexByName.get(name);
        const existing = filters[idx];
        const existingParts = String(existing.val).split('|').filter(Boolean);
        const newParts = nextVal.split('|').filter(Boolean);
        const merged = [];
        existingParts.concat(newParts).forEach((part) => {
          if (part && merged.indexOf(part) === -1) {
            merged.push(part);
          }
        });
        existing.val = merged.join('|');
        // Prefer taxonomy/meta when merging mixed control types for the same name.
        if (type === 'taxonomy' || type === 'meta') {
          existing.type = type;
        }
        loopLog('state', 'filters', `  ✓ Merged filter: ${name}=${existing.val} (type: ${existing.type})`);
        return;
      }
      filters.push({ name, type, val: nextVal });
      filterIndexByName.set(name, filters.length - 1);
      loopLog('state', 'filters', `  ✓ Added filter: ${name}=${nextVal} (type: ${type})`);
    }

    function getFilterCondition(cont) {
      if (!cont) {
        return 'or';
      }
      return (cont.dataset.filterCondition || cont.getAttribute('data-filter-condition') || 'or').toLowerCase();
    }

    function joinMultiValues(vals, cont) {
      const joinChar = getFilterCondition(cont) === 'and' ? '|' : ',';
      return vals.join(joinChar);
    }

    loopLog('state', 'filters', '=== getActiveFilters START ===');
    
    // Get ALL filter modules on the page, not just the first one
    // This ensures filters work regardless of which module is used
    const allFilterModules = document.querySelectorAll('.divi_filter_module');
    loopLog('state', 'filters', `Found ${allFilterModules.length} filter module(s) on page`);
    
    // Process all filter modules
    allFilterModules.forEach((currentFilterRoot, moduleIndex) => {
      const allInputs = currentFilterRoot.querySelectorAll('.divi-acf');
      loopLog('state', 'filters', `Module [${moduleIndex}]: Scanning ${allInputs.length} filter inputs`);
      
      // Also check for any elements with data-name that might not have .divi-acf class
      const allNamedElements = currentFilterRoot.querySelectorAll('[data-name]');
      if (allNamedElements.length !== allInputs.length) {
        loopLog('warn', 'filters', `Module [${moduleIndex}]: Found ${allNamedElements.length} elements with data-name, but only ${allInputs.length} with .divi-acf class`);
        // Log elements with data-name that don't have .divi-acf
        allNamedElements.forEach((el, idx) => {
          if (!el.classList.contains('divi-acf')) {
            loopLog('warn', 'filters', `Element [${idx}] has data-name="${el.dataset.name}" but missing .divi-acf class:`, {
              tagName: el.tagName,
              classes: el.className,
              dataName: el.dataset.name
            });
          }
        });
      }

    currentFilterRoot.querySelectorAll('.divi-acf').forEach((el, index) => {
      const name  = el.dataset.name;
      if (!name) {
        loopLog('warn', 'filters', `[${index}] Skipped - no data-name attribute`);
        return;
      }
      
      // Special logging for customer-related filters
      if (name.toLowerCase().includes('customer')) {
        loopLog('state', 'filters', `[CUSTOMER FILTER DETECTED] "${name}":`, {
          element: el,
          tagName: el.tagName,
          value: el.value || 'N/A',
          checked: el.checked !== undefined ? el.checked : 'N/A',
          classes: el.className,
          parentClasses: el.parentElement ? el.parentElement.className : 'N/A'
        });
      }

      const fieldType  = el.dataset.field_type || ''; // text/select/range
      const filterType = el.dataset.filtertype || ''; // rangeslider/customcategory/divi-checkboxmulti/textsearch...
      const cont       = el.closest('.search_filter_cont');
      const dataType   = cont ? (cont.dataset.type || '') : ''; // taxonomy/acf/productprice/etc
      const isTax      = dataType === 'taxonomy';
      const isACF      = dataType === 'acf';
      
      loopLog('state', 'filters', `[${index}] Processing "${name}":`, {
        fieldType,
        filterType,
        tagName: el.tagName,
        inputType: el.type || 'N/A',
        dataType: dataType,
        isTaxonomy: isTax,
        isACF: isACF,
        currentValue: el.value || ''
      });

      // CHECKBOX MULTI — collect per options list, then merge same-name lists with AND
      if (filterType === 'divi-checkboxmulti') {
        const list = el.closest('.et_pb_contact_field_options_list');
        if (!list || processedOptionLists.has(list)) {
          return;
        }
        processedOptionLists.add(list);
        const checked = list.querySelectorAll('input[type=checkbox]:checked');
        const vals = Array.from(checked).map(i => i.value).filter(v => v !== '');
        loopLog('state', 'filters', `  → Checkbox multi: ${checked.length} checked, values:`, vals, `condition: ${getFilterCondition(cont)}`);
        if (vals.length) {
          // ACF fields use 'meta' type, taxonomy uses 'taxonomy', others use 'checkbox'
          const filterTypeForCheckbox = isACF ? 'meta' : (isTax ? 'taxonomy' : 'checkbox');
          upsertFilter(name, filterTypeForCheckbox, joinMultiValues(vals, cont));
        }
        return;
      }

      // RADIO / SELECT (single or multi)
      if (filterType === 'divi-checkboxsingle' || el.tagName === 'SELECT') {
        let value = '';
        if (el.tagName === 'SELECT') {
          if (processedSelects.has(el)) {
            return;
          }
          processedSelects.add(el);
          if (el.multiple) {
            const selected = Array.from(el.selectedOptions || [])
              .map((opt) => opt.value)
              .filter((v) => v !== '' && String(v).toLowerCase() !== 'all' && v !== '0');
            value = selected.length ? joinMultiValues(selected, cont) : '';
          } else {
            value = el.value || '';
          }
          loopLog('state', 'filters', `  → Select: value="${value}"`);
        } else {
          const list = el.closest('.et_pb_contact_field_options_list');
          if (list && processedOptionLists.has(list)) {
            return;
          }
          if (list) {
            processedOptionLists.add(list);
          }
          const r    = list ? list.querySelector('input[type=radio]:checked') : null;
          value = r ? r.value : '';
          loopLog('state', 'filters', `  → Radio: checked=${!!r}, value="${value}"`);
        }
        // Skip if value is empty, "all", or "0" (default/unselected state)
        if (value !== '' && value.toLowerCase() !== 'all' && value !== '0') {
          // ACF fields use 'meta' type, taxonomy uses 'taxonomy', others use 'select'
          const filterTypeForSelect = isACF ? 'meta' : (isTax ? 'taxonomy' : 'select');
          upsertFilter(name, filterTypeForSelect, value);
        } else {
          loopLog('state', 'filters', `  → Select/Radio at default/unselected, skipping`);
        }
        return;
      }

      // RANGE SLIDER (ionRangeSlider writes "min;max" to the hidden input value)
      if (filterType === 'rangeslider' || fieldType === 'range' || el.classList.contains('js-range-slider')) {
        const v = el.value || '';
        loopLog('state', 'filters', `  → Range slider: value="${v}"`);
        if (v) {
          // Check if range slider is at default values (min equals max, or equals slider's min/max range)
          const $slider = jQuery(el);
          const sliderInstance = $slider.data('ionRangeSlider');
          if (typeof sliderInstance !== 'undefined') {
            const rangeValArray = v.split(';');
            if (rangeValArray.length > 1) {
              const from = parseFloat(rangeValArray[0]);
              const to = parseFloat(rangeValArray[1]);
              const sliderMin = parseFloat(sliderInstance.options.min);
              const sliderMax = parseFloat(sliderInstance.options.max);
              
              // Skip if range is at default (min equals max, or equals slider's full range)
              if (from === to || (from === sliderMin && to === sliderMax)) {
                loopLog('state', 'filters', `  → Range slider at default, skipping`);
                return;
              }
            }
          }
          upsertFilter(name, 'range', v);
        }
        return;
      }

      if (fieldType === 'date' || el.classList.contains('flatpickr-input')) {
        const v = el.value || '';
        loopLog('state', 'filters', `  → Date: value="${v}"`);
        if (v) {
          // ACF date fields should use 'meta' type, others use 'date'
          const filterTypeForDate = isACF ? 'meta' : 'date';
          upsertFilter(name, filterTypeForDate, v);
        }
        return;
      }

      if (filterType === 'textsearch' && el.type === 'text') {
        const v = el.value || '';
        loopLog('state', 'filters', `  → Text search: value="${v}"`);
        if (v) {
          if (name === 's') {
            upsertFilter(name, 'textsearch', v);
          } else {
            const filterTypeForText = isACF ? 'meta' : 'text';
            upsertFilter(name, filterTypeForText, v);
          }
        }
        return;
      }

      if (fieldType === 'text' || el.type === 'text') {
        const v = el.value || '';
        loopLog('state', 'filters', `  → Text input: value="${v}"`);
        if (v) {
          // ACF text fields should use 'meta' type, others use 'text'
          const filterTypeForText = isACF ? 'meta' : 'text';
          upsertFilter(name, filterTypeForText, v);
        }
        return;
      }
      
      // Fallback: Try to get value from common input types
      if (el.value !== undefined && el.value !== null && el.value !== '') {
        const v = String(el.value);
        // Skip default/empty values
        if (v !== '' && v.toLowerCase() !== 'all' && v !== '0') {
          // Try to determine type from context
          let fallbackType = 'text';
          if (isACF) {
            // ACF fields should use 'meta' type
            fallbackType = 'meta';
          } else if (isTax) {
            fallbackType = 'taxonomy';
          } else if (el.tagName === 'SELECT') {
            fallbackType = 'select';
          } else if (el.type === 'checkbox' || el.type === 'radio') {
            fallbackType = el.checked ? (isTax ? 'taxonomy' : 'select') : null;
            if (!fallbackType) return; // Unchecked checkbox/radio
          }
          
          loopLog('warn', 'filters', `  ⚠ No specific handler matched for "${name}", using fallback handler`);
          loopLog('state', 'filters', `  → Fallback: detected type="${fallbackType}", value="${v}"`);
          upsertFilter(name, fallbackType, v);
        } else {
          loopLog('state', 'filters', `  → Fallback: value is empty/default, skipping`);
        }
        return;
      }
      
      loopLog('warn', 'filters', `  ⚠ No handler matched for "${name}" and no value found`, {
        element: el,
        tagName: el.tagName,
        type: el.type || 'N/A',
        value: el.value !== undefined ? el.value : 'undefined',
        checked: el.checked !== undefined ? el.checked : 'N/A',
        fieldType,
        filterType,
        classes: el.className
      });
    });
    }); // End of allFilterModules.forEach

    loopLog('state', 'filters', '=== getActiveFilters RESULT ===');
    loopLog('state', 'filters', 'Total active filters:', filters.length);
    if (filters.length > 0) {
      loopLog('state', 'filters', 'Filters:', JSON.stringify(filters, null, 2));
    }
    return filters;
  }

    async function fetchItems(filters, stripOffset = false) {
        const fetchStart = performance.now();
        loopLog('ajax', 'fetch', '=== fetchItems START ===');
        loopLog('ajax', 'fetch', 'Filters:', JSON.stringify(filters, null, 2));
        loopLog('ajax', 'fetch', 'stripOffset:', stripOffset);
        
        const url = new URL('de-daf/v1/loop-items', apiRoot);
        url.searchParams.set('loop_id', loopId);
        
        let baseB64 = BASE.baseB64;
        if (baseB64) {
          // Log decoded base args for debugging
          try {
            const decoded = JSON.parse(atob(baseB64));
            loopLog('ajax', 'fetch', 'Base query args:', decoded);
          } catch (e) {
            loopLog('warn', 'fetch', 'Could not decode base args for logging');
          }
        }
        
        if (stripOffset && baseB64) {
          try {
            const decoded = atob(baseB64);
            const baseArgs = JSON.parse(decoded);
            delete baseArgs.offset;
            baseB64 = btoa(JSON.stringify(baseArgs));
            loopLog('ajax', 'fetch', 'Stripped offset from base args');
          } catch (e) {
            loopLog('warn', 'fetch', 'Failed to strip offset from base args:', e.message);
          }
        }
        
        if (baseB64) url.searchParams.set('base', baseB64);
        url.searchParams.set('per_page', String(BASE.perPage));
        url.searchParams.set('filters', JSON.stringify(filters || []));

        const sortParams = getLoopSortParams();
        if (sortParams.sortorder) {
          url.searchParams.set('sortorder', sortParams.sortorder);
        }
        if (sortParams.sortasc) {
          url.searchParams.set('sortasc', sortParams.sortasc);
        }
        if (sortParams.sorttype) {
          url.searchParams.set('sorttype', sortParams.sorttype);
        }
        
        // Add debug param to URL if debugging is enabled
        const isDebugEnabled = !!(window.DE_DAF_DEBUG || 
          (typeof localStorage !== 'undefined' && localStorage.getItem('divi_ajax_filter_debug') === '1') ||
          (window.location.search && window.location.search.indexOf('divi_ajax_filter_debug=1') !== -1));
        if (isDebugEnabled) {
          url.searchParams.set('debug', '1');
        }

        // Debug: log only when filter name literally contains "customer" (e.g. WooCommerce customer filters)
        const customerFilters = filters?.filter(f => f.name && f.name.toLowerCase().includes('customer')) || [];
        if (customerFilters.length > 0) {
          loopLog('state', 'fetch', '🎯 Filters with "customer" in name:', JSON.stringify(customerFilters, null, 2));
        }
        
        loopLog('ajax', 'fetch', 'Full request URL:', url.toString());
        loopLog('ajax', 'fetch', 'Request params:', {
          loop_id: loopId,
          per_page: BASE.perPage,
          filters_count: filters?.length || 0,
          customer_filters_count: customerFilters.length,
          has_base: !!baseB64,
          has_nonce: !!(window.DE_DAF && DE_DAF.nonce)
        });

        try {
          const res = await fetch(url.toString(), {
              credentials: 'same-origin',
              headers: { 'X-WP-Nonce': (window.DE_DAF && DE_DAF.nonce) || '' }
          });
          
          const fetchDuration = (performance.now() - fetchStart).toFixed(2);
          loopLog('ajax', 'fetch', 'Response received in', fetchDuration + 'ms');
          loopLog('ajax', 'fetch', 'Response status:', res.status, res.statusText);
          loopLog('ajax', 'fetch', 'Response OK:', res.ok);
          
          if (!res.ok) {
            loopLog('error', 'fetch', '❌ HTTP Error:', res.status, res.statusText);
            throw new Error(`HTTP ${res.status}`);
          }

          // Get raw text first to handle PHP warnings/errors that break JSON
          const rawText = await res.text();
          
          // Try to parse as JSON
          let json;
          try {
            json = JSON.parse(rawText);
          } catch (parseError) {
            // JSON parse failed - likely PHP warning/error in output
            loopLog('error', 'fetch', '❌ JSON Parse Error - Raw response (first 1000 chars):');
            loopLog('error', 'fetch', rawText.substring(0, 1000));
            
            // Try to extract JSON from after PHP warnings
            const jsonMatch = rawText.match(/\{[\s\S]*\}$/);
            if (jsonMatch) {
              loopLog('warn', 'fetch', 'Attempting to extract JSON after PHP output...');
              try {
                json = JSON.parse(jsonMatch[0]);
                loopLog('warn', 'fetch', '✓ Extracted valid JSON after PHP warnings');
                loopLog('warn', 'fetch', 'PHP output before JSON:', rawText.substring(0, rawText.indexOf(jsonMatch[0])));
              } catch (e2) {
                loopLog('error', 'fetch', '❌ Could not extract valid JSON');
                throw parseError;
              }
            } else {
              throw parseError;
            }
          }
          
          loopLog('ajax', 'fetch', '✓ Response parsed successfully');
          loopLog('ajax', 'fetch', 'Response summary:', { 
            itemCount: json?.data?.items?.length || 0, 
            totalCount: json?.data?.total_count || 0,
            count: json?.data?.count || 0,
            hasStyles: !!(json?.data?.styles),
            hasTemplate: !!(json?.data?.template),
            queryArgs: json?.data?.args || 'N/A'
          });
          
          // Log debug info from server if present
          if (json?.data?._debug) {
            loopLog('ajax', 'fetch', '=== SERVER DEBUG INFO ===');
            loopLog('ajax', 'fetch', 'Query args:', json.data._debug['4_final_query_args']);
            loopLog('ajax', 'fetch', 'Query results:', json.data._debug['6_query_results']);
            loopLog('ajax', 'fetch', 'Render summary:', json.data._debug['7_render_summary']);
            if (json.data._debug['10_first_item_variables']) {
              loopLog('ajax', 'fetch', 'First item variables:', json.data._debug['10_first_item_variables']);
            }
            if (json.data._debug['10_template_after_replace']) {
              loopLog('ajax', 'fetch', 'Template token status after replace:', json.data._debug['10_template_after_replace']);
            }
            if (json.data._debug['11_first_item_unresolved_tokens']) {
              loopLog('warn', 'fetch', 'Unresolved tokens after render:', json.data._debug['11_first_item_unresolved_tokens']);
            }
            if (Array.isArray(json.data._debug['12_render_debug'])) {
              const dynamicEntries = json.data._debug['12_render_debug']
                .filter(
                  entry =>
                    entry &&
                    (
                      entry.step === 'filter_dynamic_data_resolved_value' ||
                      entry.step === 'process_manual_custom_field_tokens_in_blocks_resolved' ||
                      entry.step === 'process_manual_custom_field_tokens_meta_found'
                    )
                )
                .slice(0, 40)
                .map(entry => ({
                  step: entry.step,
                  name: entry.name,
                  type: entry.type,
                  meta_type: entry.meta_type,
                  post_id: entry.post_id,
                  actual_meta_key: entry.actual_meta_key || entry.original_key,
                  resolved_value_empty: entry.resolved_value_empty,
                  resolved_value_effectively_empty: entry.resolved_value_effectively_empty,
                  select_loop_meta_key: entry.select_loop_meta_key,
                  found_key: entry.found_key
                }));
              if (dynamicEntries.length > 0) {
                loopLog('ajax', 'fetch', 'Dynamic value resolution sample:', dynamicEntries);
              }
            }
            if (json.data._debug['7_render_summary']?.render_errors?.length > 0) {
              loopLog('error', 'fetch', '⚠️ RENDER ERRORS (' + json.data._debug['7_render_summary'].render_errors.length + '):');
              json.data._debug['7_render_summary'].render_errors.forEach((err, idx) => {
                loopLog('error', 'fetch', `  [${idx}] Post ${err.post_id} (iteration ${err.iteration}):`, {
                  error: err.error,
                  file: err.file,
                  line: err.line,
                  query_results_count: err.query_results_count,
                  trace: err.trace?.substring(0, 500) || 'N/A'
                });
              });
            }
            // Log individual item HTML lengths to identify which items are missing HTML
            if (json?.data?.items) {
              const itemSummary = json.data.items.map((item, idx) => ({
                idx: idx,
                id: item.id,
                title: item.title?.substring(0, 30) || 'N/A',
                hasHtml: !!item.html,
                htmlLength: item.html?.length || 0
              }));
              loopLog('ajax', 'fetch', 'Items HTML status:', itemSummary);
            }
          }

          loopLog('ajax', 'fetch', '=== fetchItems END ===');
          return json;
          
        } catch (e) {
          loopLog('error', 'fetch', '❌ Fetch failed:', e.message);
          loopLog('error', 'fetch', 'Stack:', e.stack);
          throw e;
        }
    }

  // Keep a template for rebuilding cards
  const template = firstItem.cloneNode(true);
  template.removeAttribute('id');

  // Store original structure and classes from the first render
  // This ensures we can restore the original structure even after filtering returns no results
  let originalStructure = null;
  const captureOriginalStructure = () => {
    if (originalStructure !== null) return; // Already captured
    
    const firstItem = container.querySelector(`[data-loop-id="${loopId}"][data-post-id]`);
    if (firstItem) {
      originalStructure = {
        // Capture all classes from the original item
        classes: Array.from(firstItem.classList),
        // Capture flex column classes specifically
        flexColumnClasses: Array.from(firstItem.classList).filter(className => 
          className.match(/^et_flex_column_\d+_\d+(_phone|_tablet)?$/)
        ),
        // Capture the base class pattern (e.g., et_pb_column_2, et_pb_column_3)
        baseClassPattern: firstItem.className.match(/(et_pb_column_\d+)/)?.[1] || null,
        // Capture module class patterns (e.g., et_pb_image_0, et_pb_text_0)
        moduleClassPatterns: {}
      };
      
      // Capture module class patterns from child elements
      firstItem.querySelectorAll('[class*="et_pb_"]').forEach(el => {
        const classList = Array.from(el.classList);
        classList.forEach(className => {
          // Match patterns like et_pb_image_0, et_pb_text_0, etc.
          const match = className.match(/^(et_pb_\w+)_\d+$/);
          if (match) {
            const basePattern = match[1];
            if (!originalStructure.moduleClassPatterns[basePattern]) {
              originalStructure.moduleClassPatterns[basePattern] = [];
            }
            // Store the full class name pattern
            if (!originalStructure.moduleClassPatterns[basePattern].includes(className)) {
              originalStructure.moduleClassPatterns[basePattern].push(className);
            }
          }
        });
      });
      
      loopLog('state', 'render', 'Captured original structure:', {
        classes: originalStructure.classes.length,
        flexColumnClasses: originalStructure.flexColumnClasses,
        baseClassPattern: originalStructure.baseClassPattern,
        modulePatterns: Object.keys(originalStructure.moduleClassPatterns).length
      });
    }
  };
  
  // Capture original structure on initialization
  captureOriginalStructure();

  function buildCard(item, index) {
    const node = template.cloneNode(true);
    node.setAttribute('data-loop-id', loopId);      // keep so we can clear cleanly later
    node.setAttribute('data-post-id', String(item.id));
    node.setAttribute('data-loop-index', String(index));

    // image
    const img = node.querySelector('img');
    if (img && item.image) {
      img.src = item.image;
      img.removeAttribute('srcset');
      img.loading = 'lazy';
    }

    // title
    const titleEl = node.querySelector('.et_pb_text .et_pb_text_inner, .et_pb_text');
    if (titleEl && item.title) titleEl.textContent = item.title;

    // links
    if (item.permalink) node.querySelectorAll('a[href]').forEach(a => a.href = item.permalink);

    // price (products)
    const priceEl = node.querySelector('.product .price, .wc-price, .daf-price');
    if (priceEl && item.price_html) priceEl.innerHTML = item.price_html;

    return node;
  }

  function render(items, stylesStr, linkData, interactionsData, animationData) {
    loopLog('ui', 'render', 'render called with', items?.length || 0, 'items, linkData:', linkData?.length || 0, 'animationData:', animationData?.length || 0, 'interactionsData keys:', Object.keys(interactionsData || {}).length);
    
    // Try to capture original structure if not already captured
    captureOriginalStructure();
    
    // Find the very first EXISTING loop node (the anchor position)
    const anchor = container.querySelector(`[data-loop-id="${loopId}"]`);
    loopLog('ui', 'render', 'Anchor found:', !!anchor);
    
    // Use original structure if available, otherwise try to capture from existing items
    let columnClassesToPreserve = [];
    if (originalStructure && originalStructure.flexColumnClasses.length > 0) {
      columnClassesToPreserve = originalStructure.flexColumnClasses;
      loopLog('ui', 'render', 'Using original flex column classes:', columnClassesToPreserve);
    } else {
      // Fallback: try to capture from existing items before removing them
      const firstExistingItem = container.querySelector(`[data-loop-id="${loopId}"][data-post-id]`);
      if (firstExistingItem) {
        const existingClasses = Array.from(firstExistingItem.classList);
        const desktopClass = existingClasses.find(className => className.match(/^et_flex_column_\d+_\d+$/));
        const mobileClass = existingClasses.find(className => className.match(/^et_flex_column_\d+_\d+_phone$/));
        const tabletClass = existingClasses.find(className => className.match(/^et_flex_column_\d+_\d+_tablet$/));
        
        if (desktopClass) columnClassesToPreserve.push(desktopClass);
        if (mobileClass) columnClassesToPreserve.push(mobileClass);
        if (tabletClass) columnClassesToPreserve.push(tabletClass);
        
        if (columnClassesToPreserve.length > 0) {
          loopLog('ui', 'render', 'Found column classes to preserve from existing items:', columnClassesToPreserve);
        }
      }
    }
    
    // If nothing yet, we'll fall back to appending at the end
    const marker = document.createComment('daf-loop-anchor');
    if (anchor) container.insertBefore(marker, anchor);

    // Remove all previous items for this loop
    const existingItems = container.querySelectorAll(`[data-loop-id="${loopId}"][data-post-id]`);
    loopLog('ui', 'render', 'Removing', existingItems.length, 'existing items');
    existingItems.forEach(el => el.remove());

    // Build new batch
    const frag = document.createDocumentFragment();
    let skippedCount = 0;
    items.slice(0, BASE.perPage).forEach((it, i) => {
      if (!it.html) {
        skippedCount++;
        loopLog('warn', 'render', `Item [${i}] skipped - missing HTML content:`, {
          id: it.id || 'N/A',
          title: it.title || 'N/A',
          hasHtml: !!it.html,
          keys: Object.keys(it || {})
        });
        return;
      }
      const temp = document.createElement('div');
      temp.innerHTML = it.html.trim();
      
      if (temp.children.length === 0) {
        skippedCount++;
        // Check if this is a render error comment
        const isRenderError = it.html.includes('Render error');
        loopLog(isRenderError ? 'error' : 'warn', 'render', `Item [${i}] skipped - ${isRenderError ? '⚠️ PHP RENDER ERROR' : 'HTML produced no DOM children'}:`, {
          id: it.id || 'N/A',
          title: it.title || 'N/A',
          htmlLength: it.html.length,
          // Show full HTML for render errors (usually short), otherwise truncate
          html: isRenderError ? it.html : it.html.substring(0, 200)
        });
        return;
      }
      
      Array.from(temp.children).forEach((node) => {
        const postIdStr = String(it.id || 0);
        node.setAttribute('data-loop-id', loopId);
        node.setAttribute('data-loop-index', String(i));
        node.setAttribute('data-post-id', postIdStr);
        // Divi 5 FE interactions (`et_setup_interaction`) scope targets by `data-loop-item`, not DAF's data-post-id alone.
        if (!node.getAttribute('data-loop-item')) {
          node.setAttribute('data-loop-item', `${loopId}__${postIdStr}`);
        }
        frag.appendChild(node);
      });
    });
    
    if (skippedCount > 0) {
      loopLog('error', 'render', `⚠️ ${skippedCount} of ${items.length} items skipped due to missing HTML - this indicates a backend rendering issue`);
    }
    loopLog('ui', 'render', `Built fragment with ${frag.childNodes.length} nodes from ${items.length} items (${skippedCount} skipped)`);

    // Apply / update CSS for this loop
    if (stylesStr) {
      const styleId = `daf-loop-styles-${loopId}`;
      let styleEl = document.getElementById(styleId);
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = styleId;
        styleEl.className = 'daf-loop-styles';
        document.head.appendChild(styleEl);
      }
      styleEl.textContent = stylesStr;
    }
    
    // Handle Divi 5 dynamic link data
    // Divi uses JS-based click handlers instead of <a> tags for module links
    if (linkData && linkData.length > 0) {
      // Merge with existing diviElementLinkData array
      if (!window.diviElementLinkData) {
        window.diviElementLinkData = [];
      }
      
      // Add new link data (avoid duplicates by class)
      linkData.forEach(item => {
        if (!item.class || !item.url) {
          return;
        }
        
        // Remove any existing entry for this class to avoid duplicates
        const existingIndex = window.diviElementLinkData.findIndex(
          existing => existing.class === item.class
        );
        if (existingIndex > -1) {
          window.diviElementLinkData.splice(existingIndex, 1);
        }
        
        window.diviElementLinkData.push(item);
      });
      
      // Re-initialize Divi's link click handlers if available
      if (typeof window.et_pb_init_link === 'function') {
        window.et_pb_init_link();
      } else {
        // Manually bind click handlers for link data
        setTimeout(() => {
          linkData.forEach(item => {
            if (!item.class || !item.url) return;
            
            const elements = container.querySelectorAll(`.${item.class}`);
            
            elements.forEach(el => {
              // Check if already has link handler
              if (el._dafLinkHandler) return;
              
              el.style.cursor = 'pointer';
              el._dafLinkHandler = (e) => {
                e.preventDefault();
                const target = item.target || '_self';
                if (target === '_blank') {
                  window.open(item.url, '_blank');
                } else {
                  window.location.href = item.url;
                }
              };
              el.addEventListener('click', el._dafLinkHandler);
            });
          });
        }, 100);
      }
    } else {
      // Fallback: Check for et_clickable elements in container
      setTimeout(() => {
        const clickableElements = container.querySelectorAll('.et_clickable');
        if (clickableElements.length > 0) {
          if (typeof window.et_pb_init_link === 'function') {
            window.et_pb_init_link();
          }
        }
      }, 200);
    }

    // Handle Divi 5 animation data (entrance animations - removes et_animated class)
    // This is separate from interactions and handles entrance animations
    if (animationData && animationData.length > 0) {
      // Initialize or get existing animation data array
      if (!window.diviElementAnimationData) {
        window.diviElementAnimationData = [];
      }
      
      // Merge animation data
      animationData.forEach(animItem => {
        window.diviElementAnimationData.push(animItem);
      });
      
      // Re-initialize Divi's animation handlers if available
      if (typeof window.et_pb_init_animations === 'function') {
        window.et_pb_init_animations();
      } else if (typeof window.DiviAnimation !== 'undefined' && typeof window.DiviAnimation.init === 'function') {
        window.DiviAnimation.init();
      } else if (typeof window.et_pb_init === 'function') {
        window.et_pb_init();
      }
      
      // Manually trigger animations after elements are in DOM
      // The animation data contains a 'class' property that matches the element's class
      setTimeout(() => {
        animationData.forEach(animItem => {
          // Animation data has 'class' property, not 'selector'
          const className = animItem.class;
          if (!className) {
            return;
          }
          
          // Find element with this class
          const selector = `.${className}`;
          try {
            const elements = container.querySelectorAll(selector);
            
            elements.forEach(el => {
              // Remove et_animated class to make element visible
              if (el.classList.contains('et_animated')) {
                el.classList.remove('et_animated');
                
                // Add animation class based on style
                const animStyle = animItem.style || 'fadeIn';
                const animDuration = animItem.duration || '1000ms';
                const animDelay = animItem.delay || '0ms';
                const animCurve = animItem.speed_curve || 'ease-in-out';
                const animRepeat = animItem.repeat || 'once';
                
                // Apply CSS animation
                el.style.animation = `et_pb_${animStyle} ${animDuration} ${animCurve} ${animDelay} ${animRepeat === 'loop' ? 'infinite' : '1'} both`;
              }
            });
          } catch (e) {
            console.error('[DAF] Error with selector', selector, e);
          }
        });
        
        // Also check for any remaining et_animated elements in the container
        const stillAnimated = container.querySelectorAll('.et_animated');
        if (stillAnimated.length > 0) {
          stillAnimated.forEach(el => {
            el.classList.remove('et_animated');
            // Apply a default fade-in animation
            el.style.animation = 'et_pb_fadeIn 500ms ease-in-out both';
          });
        }
      }, 100);
      
      // Final check and cleanup after animations should have started
      setTimeout(() => {
        const stillAnimated = container.querySelectorAll('.et_animated');
        
        if (stillAnimated.length > 0) {
          stillAnimated.forEach(el => {
            el.classList.remove('et_animated');
            // Apply a default fade-in animation if not already animated
            if (!el.style.animation) {
              el.style.animation = 'et_pb_fadeIn 500ms ease-in-out both';
            }
          });
        }
      }, 500);
    } else {
      // No animation data received - check if there are still hidden elements
      const hiddenAnimated = container.querySelectorAll('.et_animated');
      if (hiddenAnimated.length > 0) {
        hiddenAnimated.forEach(el => {
          el.classList.remove('et_animated');
        });
      }
    }

    // Handle Divi 5 interactions data (hover effects, mouse movements, visibility, etc.)
    // Divi uses JS-based interactions system for these effects.
    //
    // IMPORTANT: The actual Divi interaction APIs must be invoked AFTER the newly
    // rendered fragment is inserted into the DOM. Divi internally uses
    // `document.querySelectorAll(...)` to find triggers/targets; if we run the
    // reinit while new items still live inside the in-memory DocumentFragment,
    // targets are not found and `setup-interaction` bails out with
    // `targetElement = null` — which is the well-known "hover broken after
    // filter / toggleVisibility not applying `display: flex !important` on new
    // items" bug.
    //
    // So here we only BUILD the closure (`__dafReinitInteractions`); the code
    // below calls it after fragment insertion + class fix-up is complete.
    const __dafReinitInteractions = () => {
    if (interactionsData && Object.keys(interactionsData).length > 0) {
      if (dafLoopInteractionTimeoutId) {
        clearTimeout(dafLoopInteractionTimeoutId);
        dafLoopInteractionTimeoutId = null;
      }

      const interactionsForBind = {};
      Object.keys(interactionsData).forEach((moduleId) => {
        const list = interactionsData[moduleId];
        if (Array.isArray(list) && list.length > 0) {
          interactionsForBind[moduleId] = dedupeLoopInteractions(list);
        }
      });

      // Initialize or get existing interactions data object
      if (!window.diviElementInteractionsData) {
        window.diviElementInteractionsData = {};
      }

      // Replace entries for this response (do not append — duplicates stack in globals and confuse toggles)
      Object.keys(interactionsForBind).forEach((moduleId) => {
        window.diviElementInteractionsData[moduleId] = interactionsForBind[moduleId];
      });

      // Check for Divi interaction init functions.
      //
      // Divi 5 renders only `data-interaction-trigger="ID"` / `data-interaction-target="ID"`
      // attributes in PHP. The matching `.et-interaction-trigger-ID` / `.et-interaction-target-ID`
      // classes are added at runtime by Divi's `addAllTriggerClasses` / `addAllTargetClasses`
      // (called from `initializeInteractions`). `setup-interaction` then looks up targets via
      // `document.querySelectorAll('.' + targetClass)`, so those classes MUST exist on the
      // newly injected DOM or hover/mouse effects silently do nothing.
      //
      // Prefer Divi 5's public APIs (which add those classes for us):
      //   1. `et_update_interactions(data)` — cleanup + full reinit (idempotent classList.add).
      //   2. `et_initialize_interactions(data)` — full init (adds classes + setup), no cleanup.
      //   3. Legacy helpers (`et_pb_init_interactions`, `DiviInteractions.init`).
      //   4. Manual `et_setup_interaction` loop — we pre-apply the trigger/target classes so
      //      the internal target lookup by `.class` can succeed.
      //   5. Final Divi 4-era manual event binding fallback (further below).
      let interactionsHandled = false;

      if (typeof window.et_update_interactions === 'function') {
        try {
          window.et_update_interactions(window.diviElementInteractionsData);
          interactionsHandled = true;
        } catch (err) {
          loopLog('error', 'interactions', 'et_update_interactions failed', err);
        }
      } else if (typeof window.et_initialize_interactions === 'function') {
        try {
          window.et_initialize_interactions(window.diviElementInteractionsData);
          interactionsHandled = true;
        } catch (err) {
          loopLog('error', 'interactions', 'et_initialize_interactions failed', err);
        }
      } else if (typeof window.et_pb_init_interactions === 'function') {
        window.et_pb_init_interactions();
        interactionsHandled = true;
      } else if (typeof window.DiviInteractions !== 'undefined' && typeof window.DiviInteractions.init === 'function') {
        window.DiviInteractions.init();
        interactionsHandled = true;
      } else if (typeof window.et_setup_interaction === 'function') {
        interactionsHandled = true;
        dafLoopInteractionTimeoutId = setTimeout(() => {
          dafLoopInteractionTimeoutId = null;

          // Apply the `.et-interaction-trigger-*` / `.et-interaction-target-*` classes manually
          // so `et_setup_interaction`'s internal target lookup by class can find elements.
          const applyInteractionClass = (rootEl, attrName, classPrefix) => {
            if (!rootEl || typeof rootEl.querySelectorAll !== 'function') return;
            const els = rootEl.querySelectorAll('[' + attrName + ']');
            els.forEach((el) => {
              const id = el.getAttribute(attrName);
              if (id) {
                el.classList.add(classPrefix + id);
              }
            });
          };
          // Triggers often live OUTSIDE the loop container (e.g. a parent column
          // with `data-interaction-trigger` wrapping the loop). Apply classes at
          // document scope so the fix-up reaches them too.
          applyInteractionClass(document, 'data-interaction-trigger', 'et-interaction-trigger-');
          applyInteractionClass(document, 'data-interaction-target', 'et-interaction-target-');

          Object.keys(interactionsForBind).forEach((moduleId) => {
            const interactions = interactionsForBind[moduleId];
            if (!Array.isArray(interactions)) return;
            interactions.forEach((interaction) => {
              if (!interaction || interaction.enabled === false || !interaction.triggerClass) {
                return;
              }
              const triggerIdMatch = String(interaction.triggerClass).match(/et-interaction-trigger-([a-zA-Z0-9]+)/);
              const triggerId = triggerIdMatch ? triggerIdMatch[1] : null;
              let triggerElements;
              if (triggerId) {
                // Look at document scope: the trigger element might be a parent
                // of the loop container (e.g. an outer column), not inside it.
                triggerElements = document.querySelectorAll(`[data-interaction-trigger="${triggerId}"]`);
              } else {
                try {
                  triggerElements = document.querySelectorAll(`.${interaction.triggerClass}`);
                } catch (err) {
                  triggerElements = [];
                }
              }
              if (!triggerElements || triggerElements.length === 0) {
                return;
              }
              triggerElements.forEach((triggerEl) => {
                try {
                  window.et_setup_interaction(interaction, triggerEl);
                } catch (err) {
                  loopLog('error', 'interactions', 'et_setup_interaction failed', err);
                }
              });
            });
          });
        }, 150);
      }

      if (!interactionsHandled) {
        // Manually bind interaction handlers after DOM is ready
        // NOTE: Divi uses data attributes, NOT classes:
        // - data-interaction-trigger="ID" (from triggerClass "et-interaction-trigger-ID")
        // - data-interaction-target="ID" (from targetClass "et-interaction-target-ID")
        dafLoopInteractionTimeoutId = setTimeout(() => {
          dafLoopInteractionTimeoutId = null;
          // Helper function for mirrorMouseMovement effects (rotate, translate, scale, tilt, opacity)
          const setupMirrorMouseMovement = (triggerEl, targetEl, sensitivity, mouseMovementType) => {
            const normalizedSensitivity = Math.max(0, Math.min(100, sensitivity)) / 100;
            const originalTransform = window.getComputedStyle(targetEl).transform;
            const baseTransform = originalTransform === 'none' ? '' : originalTransform;
            
            let centerX = 0;
            let centerY = 0;
            
            const applyTransform = (offsetX, offsetY) => {
              const moveX = offsetX * normalizedSensitivity;
              const moveY = offsetY * normalizedSensitivity;
              
              targetEl.style.transition = 'none';
              
              let transformValue = '';
              
              switch (mouseMovementType) {
                case 'translate':
                  transformValue = `translate(${moveX}px, ${moveY}px)`;
                  break;
                case 'scale': {
                  const scaleDistance = Math.sqrt(moveX * moveX + moveY * moveY);
                  const scaleDivisor = 100 / Math.max(0.1, normalizedSensitivity);
                  const scale = 1 + scaleDistance / scaleDivisor;
                  transformValue = `scale(${Math.max(0.1, scale)})`;
                  break;
                }
                case 'opacity': {
                  const distance = Math.sqrt(moveX * moveX + moveY * moveY);
                  const opacityDivisor = 200 / Math.max(0.1, normalizedSensitivity);
                  const opacity = Math.max(0.1, Math.min(1, 1 - distance / opacityDivisor));
                  targetEl.style.opacity = opacity.toString();
                  return; // No transform for opacity
                }
                case 'tilt': {
                  const tiltDivisor = 5 / Math.max(0.1, normalizedSensitivity);
                  const tiltX = moveY / tiltDivisor;
                  const tiltY = -moveX / tiltDivisor;
                  transformValue = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
                  break;
                }
                case 'rotate': {
                  const rotationMultiplier = normalizedSensitivity * 2;
                  const angle = Math.atan2(moveY, moveX) * (180 / Math.PI) * rotationMultiplier;
                  transformValue = `rotate(${angle}deg)`;
                  break;
                }
                default:
                  transformValue = `translate(${moveX}px, ${moveY}px)`;
              }
              
              if (transformValue) {
                targetEl.style.transform = `${baseTransform} ${transformValue}`;
              }
            };
            
            const resetTransform = () => {
              targetEl.style.transition = 'transform 0.3s ease-out, opacity 0.3s ease-out';
              targetEl.style.transform = baseTransform || '';
              if (mouseMovementType === 'opacity') {
                targetEl.style.opacity = '';
              }
            };
            
            const mouseEnterHandler = (e) => {
              centerX = e.clientX;
              centerY = e.clientY;
            };
            
            const mouseMoveHandler = (e) => {
              const offsetX = e.clientX - centerX;
              const offsetY = e.clientY - centerY;
              applyTransform(offsetX, offsetY);
            };
            
            const mouseLeaveHandler = () => {
              resetTransform();
            };
            
            triggerEl.addEventListener('mouseenter', mouseEnterHandler);
            triggerEl.addEventListener('mousemove', mouseMoveHandler);
            triggerEl.addEventListener('mouseleave', mouseLeaveHandler);
            
            // Store handlers for potential cleanup
            if (!triggerEl._dafMouseMovementHandlers) {
              triggerEl._dafMouseMovementHandlers = [];
            }
            triggerEl._dafMouseMovementHandlers.push({
              mouseEnter: mouseEnterHandler,
              mouseMove: mouseMoveHandler,
              mouseLeave: mouseLeaveHandler
            });
          };
          
          Object.keys(interactionsForBind).forEach(moduleId => {
            const interactions = interactionsForBind[moduleId];
            if (!Array.isArray(interactions)) return;
            
            interactions.forEach((interaction) => {
              const { triggerClass, trigger, effect, target, attributeName, attributeValue } = interaction;
              
              if (!triggerClass) return;
              
              // Extract the ID from triggerClass (e.g., "et-interaction-trigger-qkw5dbsolx" → "qkw5dbsolx")
              const triggerIdMatch = triggerClass.match(/et-interaction-trigger-([a-zA-Z0-9]+)/);
              const triggerId = triggerIdMatch ? triggerIdMatch[1] : null;
              
              // Extract the ID from targetClass (e.g., "et-interaction-target-ubnzy82k7n" → "ubnzy82k7n")
              const targetIdMatch = target?.targetClass?.match(/et-interaction-target-([a-zA-Z0-9]+)/);
              const targetId = targetIdMatch ? targetIdMatch[1] : null;
              
              // Find trigger elements by data attribute
              let triggerElements;
              if (triggerId) {
                triggerElements = container.querySelectorAll(`[data-interaction-trigger="${triggerId}"]`);
              } else {
                // Fallback: try by class
                triggerElements = container.querySelectorAll(`.${triggerClass}`);
              }
              
              if (triggerElements.length === 0) return;
              
              triggerElements.forEach((triggerEl) => {
                // Prefer the loop item root (this loop + post) so targets stay inside the correct card
                const loopItemContainer = triggerEl.closest(`[data-loop-id="${loopId}"][data-post-id]`)
                  || triggerEl.closest('.et_pb_group, .et_pb_module_inner, [class*="et_pb_df_ajax_filter_group"], [data-loop-id]');
                
                // Find target element for this trigger
                // IMPORTANT: Search within the same loop item container, not the whole document!
                let targetElForSetup = triggerEl;
                if (targetId) {
                  if (loopItemContainer) {
                    targetElForSetup = loopItemContainer.querySelector(`[data-interaction-target="${targetId}"]`);
                  }
                  if (!targetElForSetup && triggerEl.getAttribute('data-interaction-target') === targetId) {
                    targetElForSetup = triggerEl;
                  }
                  if (!targetElForSetup) {
                    targetElForSetup = container.querySelector(`[data-interaction-target="${targetId}"]`)
                      || document.querySelector(`[data-interaction-target="${targetId}"]`)
                      || triggerEl;
                  }
                } else if (target?.targetClass) {
                  if (loopItemContainer) {
                    targetElForSetup = loopItemContainer.querySelector(`.${target.targetClass}`);
                  }
                  if (!targetElForSetup) {
                    targetElForSetup = container.querySelector(`.${target.targetClass}`)
                      || document.querySelector(`.${target.targetClass}`)
                      || triggerEl;
                  }
                }
                
                // Get mirrorMouseMovement properties
                const mouseMovementType = interaction.mouseMovementType;
                const sensitivity = interaction.sensitivity || 50;
                
                // Map Divi trigger names to DOM events
                const eventMap = {
                  'mouseEnter': 'mouseenter',
                  'mouseLeave': 'mouseleave',
                  'mouseExit': 'mouseleave',
                  'click': 'click',
                  'hover': 'mouseenter',
                  'viewportEnter': 'daf-viewport-enter',
                  'viewportExit': 'daf-viewport-exit'
                };
                
                const eventName = eventMap[trigger] || trigger;
                
                // Create event handler for regular interactions
                const handler = () => {
                  // Use pre-found target element (found outside handler for proper scoping)
                  const targetEl = targetElForSetup;
                  
                  // Parse effect to extract base and action (e.g., 'toggleVisibility' -> ['Visibility', 'toggle'])
                  let effectBase = effect;
                  let action = 'toggle';
                  if (effect.startsWith('toggle')) {
                    effectBase = effect.replace('toggle', '');
                    action = 'toggle';
                  } else if (effect.startsWith('add')) {
                    effectBase = effect.replace('add', '');
                    action = 'add';
                  } else if (effect.startsWith('remove')) {
                    effectBase = effect.replace('remove', '');
                    action = 'remove';
                  }
                  
                  switch (effectBase) {
                    case 'Visibility':
                      // Handle visibility toggle/add/remove
                      if (action === 'toggle') {
                        const isHidden = targetEl.style.display === 'none' || targetEl.classList.contains('et_pb_hidden');
                        if (isHidden) {
                          targetEl.style.display = '';
                          targetEl.classList.remove('et_pb_hidden');
                        } else {
                          targetEl.style.display = 'none';
                          targetEl.classList.add('et_pb_hidden');
                        }
                      } else if (action === 'add') {
                        targetEl.style.display = '';
                        targetEl.classList.remove('et_pb_hidden');
                      } else if (action === 'remove') {
                        targetEl.style.display = 'none';
                        targetEl.classList.add('et_pb_hidden');
                      }
                      break;
                      
                    case 'Attribute':
                      // Handle attribute toggle/add/remove (includes class manipulation)
                      if (attributeName === 'class' && attributeValue) {
                        if (action === 'toggle') {
                          targetEl.classList.toggle(attributeValue);
                        } else if (action === 'add') {
                          targetEl.classList.add(attributeValue);
                        } else if (action === 'remove') {
                          targetEl.classList.remove(attributeValue);
                        }
                      } else if (attributeName) {
                        if (action === 'toggle') {
                          if (targetEl.hasAttribute(attributeName)) {
                            targetEl.removeAttribute(attributeName);
                          } else {
                            targetEl.setAttribute(attributeName, attributeValue || '');
                          }
                        } else if (action === 'add') {
                          targetEl.setAttribute(attributeName, attributeValue || '');
                        } else if (action === 'remove') {
                          targetEl.removeAttribute(attributeName);
                        }
                      }
                      break;
                      
                    case 'Preset':
                      // Presets require Divi's preset system - not supported in manual binding
                      break;
                      
                    case 'Cookie':
                      // Cookie operations are handled by Divi's cookie handler - not supported in manual binding
                      break;
                      
                    case 'scrollToElement':
                      targetEl.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                        inline: 'nearest'
                      });
                      break;
                      
                    default:
                      // Unknown effect type - skip silently
                      break;
                  }
                };
                
                // Check if this is a mirrorMouseMovement effect
                // These need continuous mouse tracking, not one-time event binding
                if (effect === 'mirrorMouseMovement' && mouseMovementType) {
                  setupMirrorMouseMovement(triggerEl, targetElForSetup || triggerEl, sensitivity, mouseMovementType);
                } else {
                  // Regular event-based interaction
                  triggerEl.addEventListener(eventName, handler);
                  
                  // Store handler reference for potential cleanup
                  if (!triggerEl._dafInteractionHandlers) {
                    triggerEl._dafInteractionHandlers = [];
                  }
                  triggerEl._dafInteractionHandlers.push({ event: eventName, handler });
                }
              });
            });
          });
        }, 150);
      }
    }
    }; // end of __dafReinitInteractions closure

    // Insert at marker (original position) or append if no anchor existed
    if (anchor) {
      container.insertBefore(frag, marker);
      container.removeChild(marker);
    } else {
      container.appendChild(frag);
    }
    
    // Get all rendered items for processing
    const renderedItems = Array.from(container.querySelectorAll(`[data-loop-id="${loopId}"][data-post-id]`));
    const lastItemIndex = renderedItems.length - 1;
    
    // Process all loop items after insertion
    // IMPORTANT: We no longer remove et_pb_df_ajax_filter_* classes because the PHP generates
    // corresponding CSS selectors that target these unique classes. Removing them breaks styling.
    renderedItems.forEach((node, nodeIndex) => {
      // Fix nested rows: Divi adds et_pb_row_nested class during normal page load when a row
      // is inside a column/group, but this context is lost during AJAX rendering.
      // We need to detect and add this class for proper styling.
      node.querySelectorAll('.et_pb_row').forEach(row => {
        // Check if this row is inside a column or group (making it a nested row)
        const parentColumn = row.closest('.et_pb_column, .et_pb_group');
        if (parentColumn && !row.classList.contains('et_pb_row_nested')) {
          row.classList.add('et_pb_row_nested');
          loopLog('ui', 'render', 'Added et_pb_row_nested class to nested row');
        }
      });
      
      // Always remove et-last-child class first
      node.classList.remove('et-last-child');
      
      // Add et-last-child to the last item
      if (nodeIndex === lastItemIndex) {
        node.classList.add('et-last-child');
        loopLog('ui', 'render', 'Added et-last-child to last item');
      }
      
      // Check if parent row is a grid row - if so, don't add column classes
      const parentRow = node.closest('.et_pb_row, .et_pb_row_inner');
      const isGridRow = parentRow && parentRow.classList.contains('et_grid_row');
      
      // If we have column classes to preserve and parent is NOT a grid row, apply them
      // Only add flex column classes if they're missing (don't remove existing ones)
      if (columnClassesToPreserve.length > 0 && !isGridRow) {
        // Check if node already has flex column classes
        const currentClasses = Array.from(node.classList);
        const hasFlexColumnClass = currentClasses.some(className => 
          className.match(/^et_flex_column_\d+_\d+(_phone|_tablet)?$/)
        );
        
        // Only add preserved column classes if node doesn't have any
        if (!hasFlexColumnClass) {
          columnClassesToPreserve.forEach(className => {
            node.classList.add(className);
          });
          loopLog('ui', 'render', 'Applied flex column classes to item:', columnClassesToPreserve);
        }
      }
      
      // Only remove flex column classes if parent row is actually a grid row
      if (isGridRow) {
        // Remove classes like et_flex_column_12_24, et_flex_column_1_2, etc.
        const classList = Array.from(node.classList);
        classList.forEach(className => {
          if (className.match(/^et_flex_column_\d+_\d+(_phone|_tablet)?$/)) {
            node.classList.remove(className);
          }
        });
      }
      
      // Handle accordion/toggle items - all filters start closed on page load (SUP-23144)
      if (node.classList.contains('et_pb_accordion_item') || node.classList.contains('et_pb_toggle')) {
        const toggleContent = node.querySelector('.et_pb_toggle_content');
        const loopIndex = parseInt(node.getAttribute('data-loop-index') || '0', 10);
        node.classList.remove('et_pb_toggle_open');
        node.classList.add('et_pb_toggle_close');
        if (toggleContent) {
          toggleContent.style.display = 'none';
        }
        loopLog('ui', 'render', `Accordion item [${loopIndex}] set to closed state`);
      }
    });

    // Divi 5 interaction re-init — MUST run AFTER the new fragment is inserted
    // and after post-insertion class fix-up, otherwise `document.querySelectorAll`
    // used by `setup-interaction` cannot find the new targets and hover /
    // toggleVisibility effects silently do nothing on filtered items.
    try {
      __dafReinitInteractions();
    } catch (err) {
      loopLog('error', 'interactions', '__dafReinitInteractions threw', err);
    }
  }


  let cachedPaginationModule = null;
  
  function findPaginationModule() {
    if (cachedPaginationModule && document.contains(cachedPaginationModule)) {
      return cachedPaginationModule;
    }
    
    const selector1 = `[class*="et_pb_post_nav"][class*="${loopId}"]`;
    let modules = document.querySelectorAll(selector1);
    if (modules.length > 0) {
      cachedPaginationModule = modules[0];
      return cachedPaginationModule;
    }
    
    const selector2 = '.et_pb_posts_nav';
    const allPagination = document.querySelectorAll(selector2);
    for (const pag of allPagination) {
      const links = pag.querySelectorAll('a[href]');
      for (const link of links) {
        if (link.href.includes(`${loopId}=`) || link.href.includes(`${loopId}&`)) {
          cachedPaginationModule = pag;
          return cachedPaginationModule;
        }
      }
    }
    
    const selector3 = '[class*="et_pb_post_nav"]';
    const allPagination3 = document.querySelectorAll(selector3);
    for (const pag of allPagination3) {
      const links = pag.querySelectorAll('a[href]');
      for (const link of links) {
        if (link.href.includes(`${loopId}=`) || link.href.includes(`${loopId}&`)) {
          cachedPaginationModule = pag;
          return cachedPaginationModule;
        }
      }
    }
    
    if (allPagination.length === 1) {
      cachedPaginationModule = allPagination[0];
      return cachedPaginationModule;
    }
    if (allPagination3.length === 1) {
      cachedPaginationModule = allPagination3[0];
      return cachedPaginationModule;
    }
    
    return null;
  }

  function updatePaginationVisibility(totalCount) {
    const paginationModule = findPaginationModule();
    
    if (!paginationModule) {
      // No pagination module is common - only log in debug mode
      loopLog('state', 'pagination', 'No pagination module found for loop (this is normal if pagination is not used):', loopId);
      return;
    }
    
    if (totalCount <= BASE.perPage) {
      paginationModule.style.display = 'none';
    } else {
      paginationModule.style.display = '';
    }
  }

  function updatePaginationLinks(totalCount) {
    const paginationModule = findPaginationModule();
    
    if (!paginationModule) {
      loopLog('state', 'pagination', 'No pagination module found for loop (this is normal if pagination is not used):', loopId);
      return;
    }
    
    const filters = getActiveFilters();
    
    const currentUrl = new URL(window.location.href);
    const currentPage = parseInt(currentUrl.searchParams.get(loopId) || '1', 10);
    const totalPages = Math.ceil((totalCount || 0) / BASE.perPage);
    
    const links = paginationModule.querySelectorAll('a[href]');
    
    links.forEach((link, linkIndex) => {
      const originalHref = link.href;
      const linkUrl = new URL(link.href, window.location.origin);
      
      const currentPageNum = linkUrl.searchParams.get(loopId);
      const targetPage = parseInt(currentPageNum || '1', 10);
      
      if (filters.length > 0) {
        linkUrl.searchParams.set('filter', 'true');
        filters.forEach(f => {
          linkUrl.searchParams.set(f.name, f.val);
        });
        
        if (currentPageNum) {
          linkUrl.searchParams.set(loopId, currentPageNum);
        }
      } else {
        linkUrl.searchParams.delete('filter');
        const allParams = Array.from(linkUrl.searchParams.keys());
        allParams.forEach(key => {
          if (key !== 'page_id' && key !== 'p' && key !== 'post_type' && key !== loopId && key !== 'divi_ajax_filter_debug') {
            linkUrl.searchParams.delete(key);
          }
        });
      }

      applyLoopSortToUrl(linkUrl, getLoopSortParams());
      
      link.href = linkUrl.toString();
      
      const linkParent = link.closest('.nav-previous, .nav-next');
      if (linkParent) {
        if (targetPage > totalPages || targetPage < 1) {
          linkParent.style.display = 'none';
        } else {
          linkParent.style.display = '';
        }
      }
    });
  }

  function resetPaginationToPageOne() {
    const url = new URL(window.location.href);
    
    if (url.searchParams.has(loopId)) {
      url.searchParams.delete(loopId);
      window.history.replaceState(null, '', url.toString());
    }
  }

    let isApplying = false;
    let pendingApplyFromUI = false;
    let pendingApplyResetPagination = true;

    function getLoopApplyFingerprint(filters) {
      const activeFilters = Array.isArray(filters) ? filters : getActiveFilters();
      const sort = getLoopSortParams();
      return JSON.stringify({
        filters: activeFilters.map((f) => ({ name: f.name, val: f.val })),
        sortorder: sort.sortorder || '',
        sortasc: sort.sortasc || '',
        sorttype: sort.sorttype || '',
      });
    }

    async function applyFromUI(resetPagination = true) {
      loopLog('state', 'apply', 'applyFromUI called, isApplying:', isApplying, 'resetPagination:', resetPagination);

      const applyFingerprint = getLoopApplyFingerprint();
      const facetsNeedCountRecovery = loopFilterFacetsNeedCountRecovery();
      const hadNoResultsBefore = loopLastApplyTotalCount === 0;

      if (isApplying) {
        if (applyFingerprint === loopApplyInFlightFingerprint) {
          loopLog('warn', 'apply', 'applyFromUI skipped - same request already in flight');
          return;
        }
        pendingApplyFromUI = true;
        pendingApplyResetPagination = resetPagination;
        loopLog('warn', 'apply', 'applyFromUI queued - will re-run after current request');
        return;
      }

      loopApplyInFlightFingerprint = applyFingerprint;
      // Sync date range display overlays from current input values (e.g. after datepicker set value without firing change)
      syncDateRangeDisplays(filterRoot);
      if (typeof window.show_hide_reset === 'function') {
        window.show_hide_reset();
      }
      isApplying = true;
      setLoading(true);
      try {
        const filters = getActiveFilters();
        loopLog('state', 'apply', 'Got', filters.length, 'active filters');
        
        if (resetPagination) {
          resetPaginationToPageOne();
        }
        
        const url = new URL(window.location.href);
        
        // Always remove filter-related params first
        url.searchParams.delete('filter');
        
        // Get all filter names that might be in the URL from previous filters
        // This ensures we remove them even if they're not in the current filters array
        // Check ALL filter modules on the page (important for synced filter modules)
        const allFilterNames = new Set();
        document.querySelectorAll('.divi_filter_module .divi-acf[data-name]').forEach(el => {
          const name = el.dataset.name;
          if (name) allFilterNames.add(name);
        });
        
        // Remove all filter parameter names from URL
        allFilterNames.forEach(filterName => {
          url.searchParams.delete(filterName);
        });
        
        // Remove any other non-essential params (except page_id, p, post_type, loopId, divi_ajax_filter_debug)
        const allParams = Array.from(url.searchParams.keys());
        allParams.forEach(key => {
          if (key !== 'page_id' && key !== 'p' && key !== 'post_type' && key !== loopId && key !== 'divi_ajax_filter_debug') {
            url.searchParams.delete(key);
          }
        });
        
        // Only add filter params if we have active filters
        if (filters.length > 0) {
          url.searchParams.set('filter', 'true');
          filters.forEach(f => {
            url.searchParams.set(f.name, f.val);
          });
        }

        applyLoopSortToUrl(url, getLoopSortParams());
        
        window.history.replaceState(null, '', url.toString());
        loopLog('state', 'apply', 'URL updated to:', url.toString());
        
        const resp    = await fetchItems(filters, resetPagination);
        const items   = resp?.data?.items || [];
        const count   = resp?.data?.count || 0;
        const totalCount = resp?.data?.total_count || count;
        loopLastApplyTotalCount = totalCount;
        const styles  = resp?.data?.styles || '';
        const linkData = resp?.data?.link_data || [];
        const interactionsData = resp?.data?.interactions_data || {};
        const animationData = resp?.data?.animation_data || [];
        
        // ========== DAF ANIMATION DEBUG START ==========
        var _debugEnabled = !!(window.DE_DAF_DEBUG || 
          (typeof localStorage !== 'undefined' && localStorage.getItem('divi_ajax_filter_debug') === '1') ||
          (typeof window.dafDebug !== 'undefined' && window.dafDebug) ||
          (typeof window.location !== 'undefined' && window.location.search && window.location.search.indexOf('divi_ajax_filter_debug=1') !== -1));
        
        if (_debugEnabled) {
          const debugInfo = {
            timestamp: new Date().toISOString(),
            response: {
              itemCount: items.length,
              count,
              totalCount,
              hasStyles: !!styles,
              linkDataCount: linkData.length,
              animationDataCount: animationData.length,
              interactionsDataKeys: Object.keys(interactionsData).length,
              animationData: animationData,
              interactionsData: interactionsData,
              rawResponseKeys: Object.keys(resp?.data || {})
            },
            diviGlobals: {
              diviElementAnimationData: window.diviElementAnimationData ? window.diviElementAnimationData.length : 'undefined',
              diviElementInteractionsData: window.diviElementInteractionsData ? Object.keys(window.diviElementInteractionsData).length : 'undefined',
              diviElementLinkData: window.diviElementLinkData ? window.diviElementLinkData.length : 'undefined'
            },
            availableFunctions: {
              et_pb_init_animations: typeof window.et_pb_init_animations,
              et_pb_init_interactions: typeof window.et_pb_init_interactions,
              et_pb_init: typeof window.et_pb_init,
              et_pb_init_link: typeof window.et_pb_init_link,
              DiviAnimation: typeof window.DiviAnimation,
              DiviInteractions: typeof window.DiviInteractions,
              et_setup_interaction: typeof window.et_setup_interaction,
              et_initialize_interactions: typeof window.et_initialize_interactions
            }
          };
          
          console.group('%c[DAF] Animation Debug - Response Received', 'background: #ff6600; color: white; padding: 2px 5px;');
          console.log('Full Debug Info:', JSON.stringify(debugInfo, null, 2));
          console.log('Animation Data:', animationData);
          console.log('Interactions Data:', interactionsData);
          console.groupEnd();
        }
        // ========== DAF ANIMATION DEBUG END ==========
        
        loopLog('state', 'apply', 'Received response:', { 
          itemCount: items.length, 
          count, 
          totalCount, 
          hasStyles: !!styles, 
          linkDataCount: linkData.length, 
          animationDataCount: animationData.length,
          interactionsDataKeys: Object.keys(interactionsData).length 
        });
        
        render(items, styles, linkData, interactionsData, animationData);
        loopLog('state', 'apply', 'Render complete');
        
        // Loop Builder: filter UI change handler already added param tags before this AJAX.
        // Re-running populateFilterParamTags clears the container and radio/swatch rebuild often fails.
        const deferToLoopBuilder = typeof window.dafShouldDeferFilterCountsToLoopBuilder === 'function' &&
          window.dafShouldDeferFilterCountsToLoopBuilder();
        const activeFilterCount = deferToLoopBuilder ? getActiveFilters().length : 0;
        const tagCount = deferToLoopBuilder
          ? document.querySelectorAll('#divi_filter .filter-param-item').length
          : 0;

        if (deferToLoopBuilder) {
          if (activeFilterCount === 0) {
            if (window.jQuery) {
              const $ = window.jQuery;
              const $filterModule = $('#divi_filter');
              if ($filterModule.length) {
                resolveFilterParamTagsContainer($, $filterModule).empty();
              }
            }
          } else if (tagCount === 0) {
            populateFilterParamTags({ skipClear: true });
          }
        } else {
          populateFilterParamTags();
        }
        
        updatePaginationVisibility(totalCount);
        updatePaginationLinks(totalCount);
        
        // Trigger divi_filter_completed event for compatibility with other scripts
        if (window.jQuery) {
          window.jQuery.event.trigger({
            type: "divi_filter_completed"
          });
          loopLog('state', 'apply', 'Triggered divi_filter_completed event');
        }
      } catch (e) {
        loopLog('error', 'apply', 'applyFromUI error:', e.message, e.stack);
        console.error('DE-DAF apply error', e);
      } finally {
        if (typeof window.show_hide_reset === 'function') {
          window.show_hide_reset();
        }
        setLoading(false);
        isApplying = false;
        loopApplyLastFingerprint = loopApplyInFlightFingerprint;
        loopApplyLastCompletedAt = Date.now();
        loopApplyInFlightFingerprint = '';
        loopLog('state', 'apply', 'applyFromUI complete, isApplying reset to false');
        if (pendingApplyFromUI) {
          pendingApplyFromUI = false;
          const rerunResetPagination = pendingApplyResetPagination;
          const queuedFingerprint = getLoopApplyFingerprint();
          if (queuedFingerprint !== loopApplyLastFingerprint) {
            loopLog('state', 'apply', 'Running queued applyFromUI');
            applyFromUI(rerunResetPagination);
          } else {
            loopLog('state', 'apply', 'Skipped queued applyFromUI - same filters and sort');
          }
        }
      }
      
      try {
        await show_filter_counts({
          isInitialLoad: false,
          forceBaselineCounts: getActiveFilters().length === 0,
          forceCountRefresh: facetsNeedCountRecovery || (hadNoResultsBefore && loopLastApplyTotalCount > 0)
        });
      } catch (e) {
        loopLog('error', 'apply', 'filter count error:', e.message);
        console.error('DE-DAF: filter count error', e);
      }
      
      handleScrollToSection();
    }

  function handleScrollToSection() {
    const settings = filterRoot.dataset.settings;
    if (!settings) return;
    
    try {
      const config = JSON.parse(settings);
      if (config.scrollto !== 'on') return;
      
      let scrollTarget = null;
      const scrollSection = config.scrollto_section || 'main-archive-loop';
      const scrollDevice = config.scrollto_where || 'all';
      const fineTune = parseInt((config.scrollto_fine_tune || '0px').replace('px', ''), 10) || 0;
      
      if (scrollSection === 'main-filters') {
        scrollTarget = filterRoot;
      } else {
        scrollTarget = container;
      }
      
      if (scrollTarget && shouldScrollOnDevice(scrollDevice)) {
        const targetTop = scrollTarget.getBoundingClientRect().top + window.pageYOffset;
        const scrollTo = fineTune >= 0 ? targetTop + fineTune : targetTop - Math.abs(fineTune);
        
        window.scrollTo({
          top: scrollTo,
          behavior: 'smooth'
        });
      }
    } catch (e) {
    }
  }

  function shouldScrollOnDevice(scrollDevice) {
    if (scrollDevice === 'all') return true;
    
    const width = window.innerWidth;
    switch (scrollDevice) {
      case 'desktop': return width >= 981;
      case 'tablet': return width >= 768 && width <= 980;
      case 'phone': return width <= 767;
      default: return true;
    }
  }

  function setSyncField(target) {
    if (!window.jQuery) return;
    const $ = window.jQuery;
    
    if (!target) return;
    
    if (target.jquery) {
      target = target[0];
    }
    
    if (!target || !target.dataset) return;
    
    const filterName = target.dataset.name;
    if (!filterName) return;

    if (target.tagName === 'SELECT' || target.type === 'radio') {
      let selectedVal = '';
      if (target.tagName === 'SELECT') {
        selectedVal = target.value;
      } else {
        const list = target.closest('.et_pb_contact_field_options_list');
        const checked = list ? list.querySelector('input[type="radio"]:checked') : null;
        selectedVal = checked ? checked.value : '';
      }

      if (selectedVal !== '') {
        const syncRadioFields = $('.et_pb_contact_field_options_list').find(`input[data-name="${filterName}"]`);
        syncRadioFields.each(function() {
          if ($(this).val() === selectedVal) {
            $(this).prop('checked', true);
          } else {
            $(this).prop('checked', false);
          }
        });

        const syncSelectFields = $('.search_filter_cont').find(`select[data-name="${filterName}"]`);
        syncSelectFields.each(function() {
          $(this).val(selectedVal);
          $(this).find(`option[value="${selectedVal}"]`).prop('selected', true);
        });
      } else {
        // Handle "All" option - need to sync empty value to uncheck all other options
        // Find the "All" option (empty value or value="all" or data-value="all")
        const syncRadioFields = $('.et_pb_contact_field_options_list').find(`input[data-name="${filterName}"]`);
        let allOptionFound = false;
        
        syncRadioFields.each(function() {
          const radioEl = this; // Get native DOM element
          const val = $(this).val();
          const radioContainer = radioEl.closest('.et_pb_contact_field_radio');
          const label = radioContainer ? radioContainer.querySelector('label') : null;
          const labelDataValue = label ? label.getAttribute('data-value') || '' : '';
          const isAllOption = val === '' || val.toLowerCase() === 'all' || val === '0' || 
                             labelDataValue.toLowerCase() === 'all';
          
          if (isAllOption) {
            $(this).prop('checked', true);
            allOptionFound = true;
          } else {
            $(this).prop('checked', false);
          }
        });
        
        // Also sync select fields to empty
        const syncSelectFields = $('.search_filter_cont').find(`select[data-name="${filterName}"]`);
        syncSelectFields.each(function() {
          $(this).val('');
          $(this).find('option[value=""]').prop('selected', true);
        });
      }
    } else if (target.type === 'checkbox') {
      const list = target.closest('.et_pb_contact_field_options_list');
      const checkedOptions = list ? list.querySelectorAll('input[type="checkbox"]:checked') : [];
      if (checkedOptions.length > 0) {
        const selectedVals = Array.from(checkedOptions).map(cb => cb.value);
        const syncCheckboxFields = $('.et_pb_contact_field_options_list').find(`input[data-name="${filterName}"]`);
        syncCheckboxFields.each(function() {
          if (selectedVals.includes($(this).val())) {
            $(this).prop('checked', true);
          } else {
            $(this).prop('checked', false);
          }
        });
      }
    }
  }

  const isButtonMode = filterRoot.classList.contains('updatetype-update_button');
  // Check if ANY filter module has sync enabled (not just the first one)
  const allFilterModulesForSync = document.querySelectorAll('.divi_filter_module');
  const isSyncEnabled = Array.from(allFilterModulesForSync).some(module => module.classList.contains('sync_filter_item'));

  function divi_append_url(filter_item_name, filter_item_val) {
    if (!filter_item_name) return;
    
    const url = new URL(window.location.href);
    
    // Check if this is a page parameter
    const pageParams = ['page', 'paged', 'post_page', 'product_page'];
    const isPageParam = pageParams.includes(filter_item_name) || /_page$/.test(filter_item_name);
    
    // Remove page parameters when applying any non-page filter (reset to page 1 when filtering)
    if (!isPageParam && filter_item_val && filter_item_val !== '') {
      pageParams.forEach(param => {
        url.searchParams.delete(param);
      });
      // Also remove any other _page parameters
      for (const [key] of url.searchParams.entries()) {
        if (/_page$/.test(key)) {
          url.searchParams.delete(key);
        }
      }
    }
    
    if (filter_item_val && filter_item_val !== '') {
      url.searchParams.set(filter_item_name, filter_item_val);
      if (!url.searchParams.has('filter')) {
        url.searchParams.set('filter', 'true');
      }
    } else {
      url.searchParams.delete(filter_item_name);
    }
    
    window.history.replaceState(null, '', url.toString());
  }
  
  if (typeof window.divi_append_url === 'undefined') {
    window.divi_append_url = divi_append_url;
  }

  if (typeof window.set_sync_field === 'undefined') {
    window.set_sync_field = setSyncField;
  }

  const previousFindFilters = window.divi_find_filters_to_filter;
  window.divi_find_filters_to_filter = function ($loop, options) {
    const deferToLoopBuilder = isLoopBuilderFilterOwner() || (
      typeof window.dafShouldDeferFilterCountsToLoopBuilder === 'function' &&
      window.dafShouldDeferFilterCountsToLoopBuilder()
    );

    if (deferToLoopBuilder) {
      syncLoopSortStateFromOrderBySelect();
      const fingerprint = getLoopApplyFingerprint();
      if (isApplying && fingerprint === loopApplyInFlightFingerprint) {
        loopLog('state', 'orderby', 'Skipped duplicate divi_find_filters_to_filter - same request in flight');
        return;
      }
      if (
        fingerprint === loopApplyLastFingerprint &&
        loopApplyLastCompletedAt &&
        (Date.now() - loopApplyLastCompletedAt) < 1500
      ) {
        loopLog('state', 'orderby', 'Skipped duplicate divi_find_filters_to_filter - same request just completed');
        return;
      }
      loopLog('state', 'orderby', 'Routing divi_find_filters_to_filter to Loop Builder applyFromUI', getLoopSortParams());
      if (typeof window.show_hide_reset === 'function') {
        window.show_hide_reset();
      }
      applyFromUI();
      return;
    }

    if (typeof previousFindFilters === 'function') {
      return previousFindFilters.apply(this, arguments);
    }

    applyFromUI();
  };

  function resolveFilterParamTagsContainer($, $filterModule) {
    if (typeof window.dafResolveFilterParamTagsContainer === 'function') {
      const $shared = window.dafResolveFilterParamTagsContainer();
      if ($shared && $shared.length) {
        return $shared;
      }
    }

    const $moduleTags = $filterModule.find('.filter-param-tags').first();
    if ($moduleTags.length) {
      return $moduleTags;
    }

    return $('<div class="filter-param-tags"></div>').appendTo($filterModule);
  }

  function findFilterItemsBySlug($, slug) {
    if (typeof window.dafFindFilterItemsBySlug === 'function') {
      return window.dafFindFilterItemsBySlug(slug);
    }
    let $items = $('.divi-filter-item[data-filter-option="' + slug + '"]');
    if (!$items.length) {
      $items = $('.divi-filter-item').filter(function() {
        return $(this).find('.divi-acf[data-filter-option="' + slug + '"], .divi-acf[data-name="' + slug + '"]').length > 0;
      });
    }
    if (!$items.length) {
      $items = $('.divi-acf[data-filter-option="' + slug + '"].divi-filter-item');
    }
    return $items;
  }

  function findFilterItemForSlug($, $filterModule, slug) {
    let $filterItem = $filterModule.find('.divi-filter-item[data-filter-option="' + slug + '"]').first();
    if (!$filterItem.length) {
      $filterItem = $filterModule.find('.divi-filter-item').filter(function() {
        return $(this).find('.divi-acf[data-filter-option="' + slug + '"], .divi-acf[data-name="' + slug + '"]').length > 0;
      }).first();
    }
    if (!$filterItem.length) {
      $filterItem = $filterModule.find('.divi-filter-item[data-filter-name="' + slug + '"]').first();
    }
    if (!$filterItem.length) {
      $filterItem = $filterModule.find('.divi-acf[data-name="' + slug + '"]').closest('.divi-filter-item').first();
    }
    return $filterItem;
  }

  function getRadioFilterParamDisplayValue($, inputEl) {
    const $input = $(inputEl);
    const title = ($input.closest('.et_pb_contact_field_radio').find('.radio-label').attr('title') || '').trim();
    if (title && title.toLowerCase() !== 'all') {
      return title;
    }
    const $label = resolveRadioLabelForInput($, $input);
    return resolveRadioLabelDisplay($label) || ($input.val() || '').trim();
  }

  function buildFilterParamTagHtml(type, slug, displayValue, filterTitle, paramType, $filterModule) {
    const paramIconPlacement = ($filterModule.attr('data-filter-param-icon-placement') || '').trim();
    const safeValue = String(displayValue || '').replace(/"/g, '\\"');
    const safeSlug = String(slug || '').replace(/"/g, '\\"');
    const safeType = String(type || 'select').replace(/"/g, '\\"');

    if (paramType === 'title') {
      if (paramIconPlacement === 'left') {
        return '<p class="filter-param-item param-' + safeSlug + '" data-filter="' + safeSlug + '" data-type="' + safeType + '" data-value="' + safeValue + '"><span class="remove-filter"></span>' + filterTitle + ': ' + displayValue + '</p>';
      }
      return '<p class="filter-param-item param-' + safeSlug + '" data-filter="' + safeSlug + '" data-type="' + safeType + '" data-value="' + safeValue + '">' + filterTitle + ': ' + displayValue + '<span class="remove-filter"></span></p>';
    }

    if (paramIconPlacement === 'left') {
      return '<p class="filter-param-item param-' + safeSlug + '" data-filter="' + safeSlug + '" data-type="' + safeType + '" data-value="' + safeValue + '"><span class="remove-filter"></span>' + displayValue + '</p>';
    }
    return '<p class="filter-param-item param-' + safeSlug + '" data-filter="' + safeSlug + '" data-type="' + safeType + '" data-value="' + safeValue + '">' + displayValue + '<span class="remove-filter"></span></p>';
  }

  function appendFilterParamTagHtml($, $tagsContainer, html, slug, displayValue) {
    if (!$tagsContainer || !$tagsContainer.length || !html) {
      return false;
    }
    if (slug && displayValue) {
      const safeValue = String(displayValue).replace(/"/g, '\\"');
      if ($tagsContainer.find('.param-' + slug + '[data-value="' + safeValue + '"]').length > 0) {
        return false;
      }
    }
    $tagsContainer.append(html);
    return true;
  }

  function resolveFilterPostsItemModule($filterItem) {
    if (typeof window.dafGetFilterPostsItemModule === 'function') {
      return window.dafGetFilterPostsItemModule($filterItem);
    }
    return $filterItem.closest('.et_pb_de_mach_search_posts_item, .et_pb_de_mach_filter_posts, .de_ajax_filter_filter_posts_item');
  }

  function isFilterParamDisplayEnabled($filterItem) {
    if (typeof window.dafIsFilterParamDisplayEnabledForItem === 'function') {
      return window.dafIsFilterParamDisplayEnabledForItem($filterItem);
    }
    const $parent = resolveFilterPostsItemModule($filterItem);
    if (!$parent.length) {
      return true;
    }
    return $parent.hasClass('filter_params');
  }

  function resolveFilterParamType($filterItem) {
    const $parent = resolveFilterPostsItemModule($filterItem);
    return $parent.hasClass('filter_params_yes_title') ? 'title' : 'no-title';
  }

  function resolveRadioLabelDisplay($label) {
    if (!$label || !$label.length) return '';
    const title = ($label.attr('title') || '').trim();
    if (title) return title;
    const hiddenText = ($label.find('.visually-hidden').text() || '').trim();
    if (hiddenText) return hiddenText;
    return ($label.text() || '').replace(/\s+/g, ' ').trim();
  }

  function resolveRadioLabelForInput($, $input) {
    if (!$input || !$input.length) return $();
    const $field = $input.closest('.et_pb_contact_field_radio');
    if ($field.length) {
      const $label = $field.find('.radio-label').first();
      if ($label.length) return $label;
    }
    const $parentLabel = $input.closest('label.radio-label');
    if ($parentLabel.length) return $parentLabel;
    return $input.siblings('.radio-label').first();
  }

  function callDiviFilterParams(type, slug, value, name, filterParamType, irisTo, irsFrom) {
    if (typeof window.divi_filter_params === 'function') {
      window.divi_filter_params(type, slug, value, name, filterParamType, irisTo, irsFrom);
    } else {
      loopDiviFilterParams(type, slug, value, name, filterParamType, irisTo, irsFrom);
    }
  }

  function loopDiviFilterParams(type, slug, value, name, filter_param_type, iris_to, irs_from) {
    if (!window.jQuery) return;
    const $ = window.jQuery;

    if (typeof window.dafIsFilterParamDisplayEnabledForSlug === 'function') {
      if (!window.dafIsFilterParamDisplayEnabledForSlug(slug)) {
        $('.param-' + slug).remove();
        return;
      }
    } else if (!isFilterParamDisplayEnabled(findFilterItemForSlug($, $('#divi_filter'), slug))) {
      $('.param-' + slug).remove();
      return;
    }

    if (type === 'select') {
      const $slugSelect = typeof window.dafGetFilterSelectBySlug === 'function'
        ? window.dafGetFilterSelectBySlug(slug)
        : $('.divi-acf[data-name="' + slug + '"]').filter('select').first();
      const isUnselected = typeof window.dafIsUnselectedFilterValue === 'function'
        ? window.dafIsUnselectedFilterValue($slugSelect.val())
        : !String($slugSelect.val() || '').trim();
      if ($slugSelect.length && isUnselected) {
        $('.param-' + slug).remove();
        return;
      }
    }
    
    if ((typeof value !== 'undefined') && (typeof value !== 'object')) {
      let addTag = false;
      
      const normalizeFilterMatchValue = (rawValue) => String(rawValue || '').replace(/\s+/g, ' ').trim().toLowerCase();
      const valueMatch = normalizeFilterMatchValue(value);
      const itemNameMatches = (itemName, incomingName) =>
        (itemName === incomingName) ||
        (itemName || '').trim() === (incomingName || '').trim();

      findFilterItemsBySlug($, slug).each(function() {
        const $filterItem = $(this);
        const itemName = $filterItem.closest('.search_filter_cont').find('.et_pb_contact_field_options_title').text();
        const canProcessItem =
          itemNameMatches(itemName, name) ||
          $filterItem.find('.divi-acf[data-name="' + slug + '"]').length > 0;

        if (!canProcessItem) {
          return;
        }

        if ($filterItem.find('.divi-acf').eq(0).is('select')) {
          const $select = $filterItem.find('.divi-acf').eq(0);
          const selectedVal = ($select.val() || '').toString().trim();
          const isUnselected = typeof window.dafIsUnselectedFilterValue === 'function'
            ? window.dafIsUnselectedFilterValue(selectedVal)
            : (selectedVal === '' || selectedVal === '0' || selectedVal.toLowerCase() === 'all');
          if (isUnselected) {
            $('.param-' + slug).remove();
            return false;
          }
          if (($filterItem.find('.divi-acf option:selected').text().trim() === value) ||
              ($filterItem.find('.divi-acf option:selected').val() === '' && value === '')) {
            $filterItem.find('.divi-acf').eq(0).find('option').each(function() {
              if (!$(this).is(':selected')) {
                $('.param-' + slug + '[data-value="' + $(this).text().trim() + '"]').remove();
              } else if (!isUnselected) {
                addTag = true;
              }
            });
          }
        } else if ($filterItem.hasClass('divi-checkboxmulti')) {
          const $matchingLabels = $filterItem.find('.radio-label').filter(function() {
            const $label = $(this);
            const titleMatch = normalizeFilterMatchValue($label.attr('title'));
            const dataValueMatch = normalizeFilterMatchValue($label.attr('data-value'));
            return (titleMatch !== '' && titleMatch === valueMatch) ||
              (dataValueMatch !== '' && dataValueMatch === valueMatch);
          });

          if ($matchingLabels.length > 0) {
            if ($('.param-' + slug + '[data-value="' + value.replace(/\"/g, '\\"') + '"]').length) {
              $('.param-' + slug + '[data-value="' + value.replace(/\"/g, '\\"') + '"]').remove();
            }
            if ($matchingLabels.closest('.et_pb_contact_field_radio').find('input:checked').length > 0) {
              addTag = true;
            }
          }
        } else {
          const $matchingLabels = $filterItem.find('.radio-label').filter(function() {
            const $label = $(this);
            const titleMatch = normalizeFilterMatchValue($label.attr('title'));
            const dataValueMatch = normalizeFilterMatchValue($label.attr('data-value'));
            return (titleMatch !== '' && titleMatch === valueMatch) ||
              (dataValueMatch !== '' && dataValueMatch === valueMatch);
          });

          if ($matchingLabels.length > 0) {
            $('.param-' + slug).remove();
            $matchingLabels.closest('.et_pb_contact_field_radio').find('input').each(function() {
              if ($(this).is(':checked')) {
                addTag = true;
              }
            });
          }

          if (!addTag) {
            const $textInput = $filterItem.find('.divi-acf[data-filtertype="textsearch"], .divi-acf[type="text"]:not(.js-range-slider):not(.divi-acf-map):not(.js-datepicker)').first();
            if ($textInput.length && value !== '') {
              const inputVal = normalizeFilterMatchValue($textInput.val());
              if (inputVal === valueMatch || inputVal === '') {
                addTag = true;
              }
            }
          }
        }
      });

      if (addTag === true && value !== "") {
        if (value !== "All") {
          if (type === "range") {
            $('.param-' + slug).remove();
            value = irs_from + ' - ' + iris_to;
          }

          // Remove existing tag with same filter and value to prevent duplicates
          $('.param-' + slug + '[data-value="' + value.replace(/\"/g, '\\"') + '"]').remove();
          
          let tag;
          if (filter_param_type === "title") {
            tag = '<p class="filter-param-item param-' + slug + '" data-filter="' + slug + '" data-type="' + type + '" data-value="' + value.replace(/\"/g, '\\"') + '">' + name + ': ' + value + '<span class="remove-filter"></span></p>';
          } else {
            tag = '<p class="filter-param-item param-' + slug + '" data-filter="' + slug + '" data-type="' + type + '" data-value="' + value.replace(/\"/g, '\\"') + '">' + value + '<span class="remove-filter"></span></p>';
          }

          const $filterModule = $('#divi_filter');
          const locationMode = typeof window.dafResolveFilterParamLocationMode === 'function'
            ? window.dafResolveFilterParamLocationMode($filterModule)
            : 'auto';
          let customContainer = '';
          if (typeof window.dafGetFilterParamContainerAttr === 'function') {
            customContainer = window.dafGetFilterParamContainerAttr($filterModule);
          } else {
            $filterModule.parents().each(function() {
              const containerAttr = $(this).attr('data-filter-param-container');
              if (containerAttr && containerAttr.trim() !== '') {
                customContainer = containerAttr;
                return false;
              }
            });
            if (!customContainer) {
              customContainer = $filterModule.attr('data-filter-param-container') || '';
            }
          }
          
          if (locationMode === 'custom' && customContainer.trim() !== '') {
            // Search entire document for the custom container (can be outside Filter Posts module)
            const $customContainer = $(customContainer.trim());
            if ($customContainer.length > 0) {
              // Ensure filter-param-tags wrapper exists
              let $filterParamTags = $customContainer.find('.filter-param-tags');
              if ($filterParamTags.length === 0) {
                $filterParamTags = $('<div class="filter-param-tags"></div>');
                $customContainer.append($filterParamTags);
              }
              $filterParamTags.eq(0).append(tag);
            } else {
              // Custom container selector not found - try with retry mechanism
              // This handles cases where container might be rendered later (e.g., in Loop Builder)
              const tryAppendToCustomContainer = (retries = 3) => {
                const $customContainer = $(customContainer.trim());
                if ($customContainer.length > 0) {
                  let $filterParamTags = $customContainer.find('.filter-param-tags');
                  if ($filterParamTags.length === 0) {
                    $filterParamTags = $('<div class="filter-param-tags"></div>');
                    $customContainer.append($filterParamTags);
                  }
                  $filterParamTags.eq(0).append(tag);
                } else if (retries > 0) {
                  // Retry after a short delay
                  setTimeout(() => tryAppendToCustomContainer(retries - 1), 200);
                } else {
                  // Fall through to default after retries exhausted
                }
              };
              tryAppendToCustomContainer();
            }
          } else {
            const $defaultTags = typeof window.dafResolveFilterParamTagsContainer === 'function'
              ? window.dafResolveFilterParamTagsContainer()
              : resolveFilterParamTagsContainer($, $filterModule);
            if ($defaultTags && $defaultTags.length > 0) {
              $defaultTags.append(tag);
            } else if ($filterModule.length > 0) {
              let $filterParamTags = $filterModule.find('.filter-param-tags');
              if ($filterParamTags.length === 0) {
                $filterParamTags = $('<div class="filter-param-tags"></div>');
                $filterModule.append($filterParamTags);
              }
              $filterParamTags.eq(0).append(tag);
            }
          }
        }
      }
    }
  }

  if (typeof window.divi_filter_params === 'undefined') {
    window.divi_filter_params = loopDiviFilterParams;
  }

  if (typeof window.divi_filter_params_array === 'undefined') {
    window.divi_filter_params_array = function(type_arr, slug_arr, value_arr, name_arr, filter_param_type_arr, iris_to_arr, irs_from_arr) {
      if (!window.jQuery) return;
      const $ = window.jQuery;
      
      const len = type_arr.length;
      const data = [];
      for (let x = 0; x < len; x++) {
        data.push({
          type_arr: type_arr[x],
          slug_arr: slug_arr[x],
          value_arr: value_arr[x],
          name_arr: name_arr[x],
          filter_param_type_arr: filter_param_type_arr[x],
          iris_to_arr: iris_to_arr[x],
          irs_from_arr: irs_from_arr[x]
        });
      }

      $.each(data, function(i, item) {
        callDiviFilterParams(
          item.type_arr,
          item.slug_arr,
          item.value_arr,
          item.name_arr,
          item.filter_param_type_arr,
          item.iris_to_arr,
          item.irs_from_arr
        );
      });
    };
  }

  if (window.jQuery) {
    const $ = window.jQuery;
    $(document).on('click', '.remove-filter', function() {
      const $item = $(this).closest(".filter-param-item");
      const filter = $item.attr("data-filter");
      let type = $item.attr("data-type");
      const value = $item.attr("data-value");
      const current_taxonomy = $('.divi-filter-archive-loop.main-loop').attr("data-current-taxonomy");
      const current_taxonomy_term = $('.divi-filter-archive-loop.main-loop').attr("data-current-taxterm");

      const $filterItems = findFilterItemsBySlug($, filter);
      let check_type = $filterItems.find('.divi-acf').eq(0).data('field_type');
      const check_filtertype = $filterItems.find('.divi-acf').eq(0).data('filtertype');
      if (typeof check_type !== 'undefined') {
        type = check_type;
      } else if (check_filtertype === 'textsearch') {
        type = 'textsearch';
      }

      let filterFound = false;

      $filterItems.each(function() {
        if (type === "radio" || type === "checkbox") {
          if ($(this).find('.radio-label[title="' + value.replace(/\"/g, '\\"') + '"]').length > 0) {
            if ($(this).hasClass('divi-checkboxmulti')) {
              $(this).find('.radio-label[title="' + value.replace(/\"/g, '\\"') + '"]').parent().find('input').prop('checked', false).trigger('change');
              if ($(this).find('.et_pb_contact_field_radio input[data-name="' + filter + '"]:checked').length === 0) {
                $(this).find('.et_pb_contact_field_radio input[data-name="' + filter + '"][value=""]').prop('checked', true);
              }
            } else {
              $(this).find('.et_pb_contact_field_radio input[data-name="' + filter + '"]').prop('checked', false);
              $(this).find('.et_pb_contact_field_radio input[data-name="' + filter + '"][value=""]').prop('checked', true).trigger('change');
              $('.param-' + filter).remove();
            }
            filterFound = true;
          }
        } else if (type === "range") {
          const $slider = $('.js-range-slider[data-name="' + filter + '"]');
          const sliderInstance = $slider.data("ionRangeSlider");
          if (sliderInstance) {
            sliderInstance.options.from = sliderInstance.options.min;
            sliderInstance.options.to = sliderInstance.options.max;
            sliderInstance.reset();
            filterFound = true;
          }
        } else if (type === "select") {
          // Reset the select for this filter when its param tag is removed. Do not require
          // option text to match data-value — WPML/translations can make the tag label differ
          // from the selected option's visible text while the URL/filter state still matches.
          var $targetSelects = $('.et_pb_contact_select[data-name="' + filter + '"]');
          if (!$targetSelects.length) {
            $targetSelects = $(this).find('select[data-name="' + filter + '"]');
          }
          if ($targetSelects.length) {
            var selectedVal = String($targetSelects.first().val() || '');
            if (filter === current_taxonomy && current_taxonomy_term === selectedVal) {
              $('.divi-filter-archive-loop.main-loop').attr("data-current-taxterm", '');
            }
            filterFound = true;
            $targetSelects.prop('selectedIndex', 0).trigger('change');
          }
        } else if (type === "text" || type === "input" || type === "textsearch") {
          const $text = $('input[data-name="' + filter + '"]');
          $text.val('').trigger('change');
          $('.param-' + filter).remove();
          filterFound = true;
        }

        if (filterFound) {
          $item.remove();
          applyFromUI();
        }
      });
    });
  }

  /**
   * Populate filter parameter tags from active filters
   * Called after AJAX filtering to show active filter tags
   */
  function populateFilterParamTags(options = {}) {
    if (!window.jQuery) return;
    const $ = window.jQuery;
    const skipClear = options.skipClear === true;
    const $filterModule = $('#divi_filter');
    if (!$filterModule.length) return;

    const $tagsContainer = resolveFilterParamTagsContainer($, $filterModule);

    if (!skipClear) {
      $tagsContainer.empty();
    }

    const filters = getActiveFilters();

    filters.forEach(filter => {
      const name = filter.name;
      const val = filter.val;
      const type = filter.type;

      if (!name || !val) {
        return;
      }

      const $filterItem = findFilterItemForSlug($, $filterModule, name);
      if (!$filterItem.length) {
        return;
      }

      if (!isFilterParamDisplayEnabled($filterItem)) {
        return;
      }

      const $filterCont = $filterItem.closest('.search_filter_cont');
      const filterTitle = ($filterCont.find('.et_pb_contact_field_options_title').text() || name).trim();
      const fieldType = ($filterItem.find('.divi-acf[data-name="' + name + '"]').first().data('field_type') ||
        $filterItem.find('.divi-acf').first().data('field_type') || '').toString();
      const filterType = ($filterItem.data('filtertype') ||
        $filterItem.find('[data-filtertype]').first().data('filtertype') || '').toString();
      const paramType = resolveFilterParamType($filterItem);
      const isRadioSingle = !$filterItem.hasClass('divi-checkboxmulti') &&
        (fieldType === 'radio' || filterType === 'divi-checkboxsingle' || $filterItem.find('input[type="radio"]').length > 0);

      if (type === 'range' || filterType === 'rangeslider' || fieldType === 'range') {
        const [from, to] = val.split(';').map(Number);
        if (!isNaN(from) && !isNaN(to) && from !== to) {
          const $slider = $filterItem.find('.js-range-slider, .divi-acf').first();
          const sliderInstance = $slider.data('ionRangeSlider');
          let shouldAdd = true;
          if (typeof sliderInstance !== 'undefined') {
            const sliderMin = parseFloat(sliderInstance.options.min);
            const sliderMax = parseFloat(sliderInstance.options.max);
            if (from === sliderMin && to === sliderMax) {
              shouldAdd = false;
            }
          }
          if (shouldAdd) {
            callDiviFilterParams('range', name, '', filterTitle, paramType, to, from);
          }
        }
        return;
      }

      if (type === 'checkbox' || filterType === 'divi-checkboxmulti') {
        // "|" = AND across groups, "," = OR within a group — show a tag per term.
        val.split(/[|,]/).forEach(value => {
          if (!value.trim()) return;
          // Search the whole filter module so terms from other Filter Items
          // that share this taxonomy name (e.g. Suppliers + Type of Travel) are found.
          const $input = $filterModule.find('.divi-acf[data-name="' + name + '"][value="' + value.replace(/"/g, '\\"') + '"]').filter(':checked');
          if ($input.length > 0) {
            const $checked = $input.first();
            const $label = resolveRadioLabelForInput($, $checked);
            const displayValue = resolveRadioLabelDisplay($label) || value;
            appendFilterParamTagHtml($, $tagsContainer, buildFilterParamTagHtml('checkbox', name, displayValue, filterTitle, paramType, $filterModule), name, displayValue);
          }
        });
        return;
      }

      if (isRadioSingle) {
        if (!val || val.toLowerCase() === 'all' || val === '0' || val.trim() === '') {
          return;
        }

        const checkedRadio = $filterItem[0].querySelector('input[type="radio"]:checked');

        if (!checkedRadio || !checkedRadio.checked) {
          return;
        }

        const checkedValue = String(checkedRadio.value || '').trim();
        if (!checkedValue || checkedValue === '0' || checkedValue.toLowerCase() === 'all') {
          return;
        }

        const displayValue = getRadioFilterParamDisplayValue($, checkedRadio);
        const tagType = fieldType === 'radio' ? 'radio' : 'select';
        const tagHtml = buildFilterParamTagHtml(tagType, name, displayValue, filterTitle, paramType, $filterModule);

        appendFilterParamTagHtml($, $tagsContainer, tagHtml, name, displayValue);
        return;
      }

      if (type === 'select' || filterType === 'divi-checkboxsingle' || $filterItem.find('select').length > 0) {
        if (!val || val.toLowerCase() === 'all' || val === '0' || val.trim() === '') {
          return;
        }

        const $select = $filterItem.find('select').first();
        if ($select.length > 0) {
          const selectedVal = String($select.val() || '').trim();
          const isUnselected = typeof window.dafIsUnselectedFilterValue === 'function'
            ? window.dafIsUnselectedFilterValue(selectedVal)
            : (selectedVal === '' || selectedVal === '0' || selectedVal.toLowerCase() === 'all');
          if (isUnselected) {
            return;
          }
          const $option = $select.find('option[value="' + val.replace(/\"/g, '\\"') + '"]');
          if ($option.length > 0 && $option.is(':selected')) {
            const displayValue = $option.text().trim() || val;
            appendFilterParamTagHtml($, $tagsContainer, buildFilterParamTagHtml('select', name, displayValue, filterTitle, paramType, $filterModule), name, displayValue);
          }
        }
        return;
      }

      if (type === 'text' || type === 'meta') {
        const $textInput = $filterItem.find('input[type="text"], input[type="search"]').first();
        if ($textInput.length > 0 && $textInput.val() === val) {
          appendFilterParamTagHtml($, $tagsContainer, buildFilterParamTagHtml(type, name, val, filterTitle, paramType, $filterModule), name, val);
        }
      }
    });
  }
  
  loopLog('state', 'init', 'Setting up event listeners, isButtonMode:', isButtonMode);
  
  // Set up event listeners on ALL filter modules (important for synced filters)
  const allFilterModules = document.querySelectorAll('.divi_filter_module');
  loopLog('state', 'init', `Setting up event listeners on ${allFilterModules.length} filter module(s)`);
  
  const handleChange = (e) => {
    const target = e.target;
    if (isSyncEnabled && target) {
      setSyncField(target);
    }
    if (!isButtonMode) {
      applyFromUI();
    }
  };
  
  const handleInput = (e) => {
    if (e.target && e.target.classList && e.target.classList.contains('js-range-slider')) {
      loopLog('ui', 'event', 'Input event on range slider:', e.target?.dataset?.name);
      applyFromUI();
    }
  };
  
  if (!isButtonMode) {
    // Add listeners to ALL filter modules
    allFilterModules.forEach((module, idx) => {
      const moduleId = module.id || 'no-id';
      loopLog('state', 'init', `  Adding change/input listeners to module [${idx}]: id="${moduleId}"`);
      module.addEventListener('change', (e) => {
        loopLog('ui', 'event', 'Change event fired on filterRoot, target:', e.target?.tagName, e.target?.dataset?.name || e.target?.name);
        handleChange(e);
      });
      module.addEventListener('input', handleInput);
    });
  } else {
    // Button mode - add listeners to all modules
    allFilterModules.forEach((module, idx) => {
      const moduleId = module.id || 'no-id';
      loopLog('state', 'init', `  Adding change listener (button mode) to module [${idx}]: id="${moduleId}"`);
      module.addEventListener('change', (e) => {
        loopLog('ui', 'event', 'Change event (button mode) on filterRoot, target:', e.target?.tagName, e.target?.dataset?.name);
        const target = e.target;
        if (target && target.dataset && target.dataset.name) {
          if (isSyncEnabled) {
            setSyncField(target);
          }
          const filterItemName = target.dataset.name;
          const filterItemVal = target.value || '';
          if (typeof divi_append_url === 'function') {
            divi_append_url(filterItemName, filterItemVal);
          }
        }
      });
    });
  }
  
  loopLog('state', 'init', 'Event listeners setup complete');

  setupLoopBuilderOrderBy();

    // Debounce helper
  function debounce(fn, wait) {
    let t; return function(...args){ clearTimeout(t); t = setTimeout(() => fn.apply(this,args), wait); };
  }
  const debouncedApply = debounce(applyFromUI, 120);

  // Robustly watch IonRangeSlider hidden inputs
  function watchRangeInputs() {
    if (isButtonMode) return;
    
    const sliders = filterRoot.querySelectorAll('.js-range-slider');
    sliders.forEach(input => {
      // Normal events
      input.addEventListener('change', debouncedApply);
      input.addEventListener('input', debouncedApply);
      if (window.jQuery) {
        window.jQuery(input).on('change', debouncedApply);
      }

      // MutationObserver (only if it's actually a Node)
      try {
        // More robust validation: check if input is a valid Node and not detached
        if (input && 
            input.nodeType === 1 && // Element node
            input.isConnected !== false && // Node is connected to the document
            input.ownerDocument === document) { // Node belongs to current document
          const obs = new MutationObserver(muts => {
            for (const m of muts) {
              if (m.type === 'attributes' && m.attributeName === 'value') {
                debouncedApply();
                break;
              }
            }
          });
          obs.observe(input, { attributes: true, attributeFilter: ['value'] });
        } else {
          loopLog('warn', 'range-slider', 'Skipping MutationObserver for invalid node:', {
            hasInput: !!input,
            nodeType: input ? input.nodeType : 'N/A',
            isConnected: input ? input.isConnected : 'N/A',
            ownerDocument: input ? (input.ownerDocument === document) : 'N/A'
          });
        }
      } catch (e) {
        // If a plugin replaces the input, it can briefly not be a Node; safe to ignore
        loopLog('warn', 'range-slider', 'MutationObserver error (safe to ignore):', e.message);
      }
    });
  }

  // Call this once after binding the generic change handlers:
  watchRangeInputs();

  function dmachLiveSearchOwnsTyping(input) {
    if (!input) {
      return false;
    }
    if (input.getAttribute('data-dmach-delegate-filter-to-live') === '1') {
      return true;
    }
    if (input.getAttribute('data-dmach-ts-live')) {
      return true;
    }
    if (
      input.closest('.dmach-live-search-scope[data-dmach-live-search="1"]') &&
      input.getAttribute('data-dmach-ts-live')
    ) {
      return true;
    }
    return false;
  }

  function watchSearchInputs() {
    const searchInputs = filterRoot.querySelectorAll('input[data-filtertype="textsearch"]');
    searchInputs.forEach(input => {
      if (dmachLiveSearchOwnsTyping(input)) {
        loopLog('state', 'init', 'Skipping legacy search keyup — live search owns this input');
        return;
      }
      const searchDelay = parseInt(input.dataset.searchdelay || '2000', 10);
      const debouncedSearch = debounce(applyFromUI, searchDelay);

      if (isButtonMode) {
        input.addEventListener('keydown', (e) => {
          if (e.keyCode === 13) {
            e.preventDefault();
            e.stopPropagation();
            applyFromUI();
          }
        });
      } else {
        input.addEventListener('keyup', (e) => {
          if (e.keyCode !== 13 && e.keyCode !== 9) {
            debouncedSearch();
          }
        });

        input.addEventListener('keydown', (e) => {
          if (e.keyCode === 13) {
            e.preventDefault();
            e.stopPropagation();
            applyFromUI();
          }
        });

        input.addEventListener('blur', () => {
          applyFromUI();
        });
      }
    });
  }

  watchSearchInputs();
  
  if (isButtonMode) {
    // Handle ALL filter buttons across ALL filter modules (for synchronized filters)
    const allFilterButtons = document.querySelectorAll('#divi_filter_button, .divi_filter_module button[type="button"].et_pb_button');
    loopLog('state', 'init', `Found ${allFilterButtons.length} filter button(s) in button mode`);
    
    allFilterButtons.forEach((filterButton, idx) => {
      // Ensure button has proper pointer-events (fixes Divi 5 CSS issues)
      filterButton.style.pointerEvents = 'auto';
      filterButton.style.cursor = 'pointer';
      
      filterButton.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        loopLog('ui', 'event', `Filter button [${idx}] clicked`);
        applyFromUI();
      });
      
      loopLog('state', 'init', `  Added click listener to filter button [${idx}]`);
    });
  }

  // Initialize shared filter UI components (toggle, collapsible, mobile, slide, show more/less, etc.)
  // Using the shared module from common/filter-ui.js
  initAllFilterUI({
    filterRoot: filterRoot,
    onDeselectRadio: function() {
      applyFromUI();
    }
  });

  initializeConditionalFields();

  function initializeConditionalFields() {
    const conditionalFields = filterRoot.querySelectorAll('.search_filter_cont[data-conditional-logic]');
    if (conditionalFields.length === 0) return;

    function handleConditionalField(changedElement) {
      conditionalFields.forEach(field => {
        try {
          const logicRules = field.dataset.conditionalLogic;
          const logicRelation = field.dataset.conditionalRelation || 'AND';
          
          if (!logicRules) return;
          
          const rules = JSON.parse(logicRules);
          let shouldShow = logicRelation === 'OR' ? false : true;
          
          rules.forEach(rule => {
            const [fieldId, operator, value] = rule;
            const targetField = document.getElementById(fieldId);
            
            if (targetField) {
              const fieldValue = getFieldValue(targetField);
              const conditionMet = checkCondition(fieldValue, operator, value);
              
              if (logicRelation === 'OR') {
                shouldShow = shouldShow || conditionMet;
              } else {
                shouldShow = shouldShow && conditionMet;
              }
            }
          });
          
          const parentItem = field.closest('.et_pb_de_mach_search_posts_item');
          if (parentItem) {
            if (shouldShow) {
              parentItem.style.display = '';
              parentItem.classList.remove('conditional_hide');
            } else {
              parentItem.style.display = 'none';
              parentItem.classList.add('conditional_hide');
            }
          }
        } catch (e) {
        }
      });
    }

    function getFieldValue(field) {
      const container = field.closest('.search_filter_cont');
      if (!container) return '';
      
      const select = container.querySelector('select');
      if (select) return select.value;
      
      const checkedRadio = container.querySelector('input[type="radio"]:checked');
      if (checkedRadio) return checkedRadio.value;
      
      const checkedBoxes = container.querySelectorAll('input[type="checkbox"]:checked');
      if (checkedBoxes.length > 0) {
        return Array.from(checkedBoxes).map(cb => cb.value).join(',');
      }
      
      const textInput = container.querySelector('input[type="text"]');
      if (textInput) return textInput.value;
      
      return '';
    }

    function checkCondition(fieldValue, operator, expectedValue) {
      switch (operator) {
        case '==': return fieldValue === expectedValue;
        case '!=': return fieldValue !== expectedValue;
        case 'contains': return fieldValue.includes(expectedValue);
        case 'not_contains': return !fieldValue.includes(expectedValue);
        case 'empty': return !fieldValue || fieldValue === '';
        case 'not_empty': return fieldValue && fieldValue !== '';
        default: return false;
      }
    }

    filterRoot.addEventListener('change', (e) => {
      if (e.target.closest('.search_filter_cont[data-conditional-logic]') || 
          document.querySelector('.search_filter_cont[data-conditional-logic]')) {
        handleConditionalField(e.target);
      }
    });

    handleConditionalField(null);
  }

  /**
   * Reset an ionRangeSlider-backed input to the full min–max range.
   * Mirrors archive reset in divi-filter.js: set options.from/to then reset/update.
   */
  const resetIonRangeSliderInput = (el) => {
    const $ = window.jQuery;
    if ($) {
      const inst = $(el).data('ionRangeSlider');
      if (inst && inst.options) {
        inst.options.from = inst.options.min;
        inst.options.to = inst.options.max;
        if (typeof inst.reset === 'function') {
          inst.reset();
          return;
        }
        if (typeof inst.update === 'function') {
          inst.update({ from: inst.options.min, to: inst.options.max });
          return;
        }
      }
    }
    const min = parseFloat(el.getAttribute('data-min'));
    const max = parseFloat(el.getAttribute('data-max'));
    if (!Number.isNaN(min) && !Number.isNaN(max)) {
      el.value = `${min};${max}`;
    } else {
      el.value = '';
    }
  };

  const isRangeFilterInput = (el) => {
    if (el.classList.contains('js-range-slider')) return true;
    const ft = el.dataset.filtertype || '';
    const field = el.dataset.field_type || '';
    return ft === 'rangeslider' || field === 'range';
  };

  // Reset -> clear UI + re-apply base (no filters)
  const clearUI = () => {
    filterRoot.querySelectorAll('.divi-acf').forEach(el => {
      if (isRangeFilterInput(el)) {
        resetIonRangeSliderInput(el);
        return;
      }
      if (el.tagName === 'SELECT') el.value = '';
      if (el.type === 'text') el.value = '';
      if (el.type === 'radio' || el.type === 'checkbox') {
        const list = el.closest('.et_pb_contact_field_options_list');
        if (list) {
          list.querySelectorAll('input').forEach(i => i.checked = false);
          const any = list.querySelector('input[value=""]');
          if (any) any.checked = true;
        }
      }
    });
    // Sync date range display overlays so they show empty after reset (they don't get input/change when we clear programmatically)
    syncDateRangeDisplays(filterRoot);
  };

  if (resetBtn) resetBtn.addEventListener('click', (e) => {
    e.preventDefault();
    clearUI();
    
    // Remove all filter parameter tags (visible buttons) from everywhere on the page
    // This includes default containers and any custom containers
    document.querySelectorAll('.filter-param-item').forEach(el => el.remove());
    
    // Also check for custom filter param container and clear it
    const customContainer = filterRoot.getAttribute('data-filter-param-container');
    if (customContainer && customContainer.trim() !== '') {
      const customContainerEl = document.querySelector(customContainer.trim());
      if (customContainerEl) {
        // Clear any filter-param-tags inside the custom container
        const paramTags = customContainerEl.querySelector('.filter-param-tags');
        if (paramTags) {
          paramTags.innerHTML = '';
        }
        // Also remove any direct filter-param-item children
        customContainerEl.querySelectorAll('.filter-param-item').forEach(el => el.remove());
      }
    }
    
    const currentUrl = new URL(window.location.href);
    if (currentUrl.searchParams.has(loopId)) {
      currentUrl.searchParams.delete(loopId);
      currentUrl.searchParams.delete('filter');
      const allParams = Array.from(currentUrl.searchParams.keys());
      allParams.forEach(key => {
        if (key !== 'page_id' && key !== 'p' && key !== 'post_type' && key !== 'divi_ajax_filter_debug') {
          currentUrl.searchParams.delete(key);
        }
      });
      window.location.href = currentUrl.toString();
    } else {
      applyFromUI();
    }
  });

  // Optional: if URL has ?filter=true&product_price=2;8 or orderby=... etc, initialize controls then apply
  try {
    const params = new URLSearchParams(window.location.search);
    const hasFilterParams = params.get('filter') === 'true';
    const hasOrderByParams = !!params.get('orderby');
    const urlInitSkipKeys = new Set(['filter', 'orderby', 'sortasc', 'sorttype', 'daf_debug', 'page_id', 'p', 'post_type', loopId]);
    const hasRealFilterParams = Array.from(params.keys()).some((key) => {
      if (urlInitSkipKeys.has(key)) {
        return false;
      }
      const value = String(params.get(key) || '').trim();
      return value !== '' && value !== '0' && value.toLowerCase() !== 'all';
    });
    initOrderByFromUrl(params);

    if (hasFilterParams && hasRealFilterParams) {
      filterRoot.querySelectorAll('.divi-acf').forEach(el => {
        const name = el.dataset.name;
        if (!name) return;
        const qv = params.get(name);
        if (!qv) return;
        
        // Skip default/unselected values
        if (qv === '0' || qv.toLowerCase() === 'all' || qv.trim() === '') {
          return;
        }
        
        const cont = el.closest('.search_filter_cont');
        const filterTitle = cont ? cont.querySelector('.et_pb_contact_field_options_title')?.textContent || name : name;
        const fieldType = el.dataset.field_type || '';
        const filterType = el.dataset.filtertype || '';
        
        if (el.tagName === 'SELECT' || el.type === 'text') {
          if (el.tagName === 'SELECT' && el.multiple) {
            const values = qv.split(/[|,]/).map((v) => v.trim()).filter(Boolean);
            Array.from(el.options).forEach((opt) => {
              opt.selected = values.indexOf(opt.value) !== -1;
            });
            if (window.jQuery && window.jQuery(el).data('select2')) {
              window.jQuery(el).val(values).trigger('change.select2');
            }
          } else {
            el.value = qv;
          }
          
          if (el.tagName === 'SELECT') {
            const selectedOption = el.querySelector(`option[value="${qv}"]`) || el.querySelector('option:checked');
            const displayValue = selectedOption ? selectedOption.textContent : qv;
            if (typeof divi_filter_params === 'function') {
              divi_filter_params('select', name, displayValue, filterTitle, 'yes_title', '', '');
            }
          } else {
            if (typeof divi_filter_params === 'function') {
              divi_filter_params('text', name, qv, filterTitle, 'yes_title', '', '');
            }
          }
        } else if (el.classList.contains('js-range-slider')) {
          const inst = window.jQuery && window.jQuery(el).data('ionRangeSlider');
          if (inst && qv.includes(';')) {
            const [from, to] = qv.split(';').map(Number);
            // Skip if range is at default (min equals max, or equals slider's full range)
            const sliderMin = parseFloat(inst.options.min);
            const sliderMax = parseFloat(inst.options.max);
            if (from !== to && !(from === sliderMin && to === sliderMax)) {
              inst.update({ from, to });
              if (typeof divi_filter_params === 'function') {
                divi_filter_params('range', name, '', filterTitle, 'yes_title', to, from);
              }
            }
          } else {
            el.value = qv;
          }
        } else if (filterType === 'divi-checkboxmulti' || filterType === 'divi-checkboxsingle') {
          const list = el.closest('.et_pb_contact_field_options_list');
          if (list) {
            // "|" = AND across groups, "," = OR within a group (classic DAF)
            const values = qv.split(/[|,]/).map((v) => v.trim()).filter(Boolean);
            values.forEach(val => {
              const input = list.querySelector(`input[value="${CSS.escape ? CSS.escape(val) : val}"]`);
              if (input) {
                input.checked = true;
                const label = input.closest('label')?.querySelector('.radio-label');
                const displayValue = label ? label.textContent : val;
                if (typeof divi_filter_params === 'function') {
                  divi_filter_params(filterType === 'divi-checkboxmulti' ? 'checkbox' : 'radio', name, displayValue, filterTitle, 'yes_title', '', '');
                }
              }
            });
          }
        }
      });
      
      applyFromUI(false);
    } else if (hasOrderByParams || hasFilterParams) {
      applyFromUI(false);
    }
  } catch(_){}
}
