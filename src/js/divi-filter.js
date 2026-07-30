// Import shared filter UI components
import { initAllFilterUI, applyCollapsibleInitialState } from './common/filter-ui.js';
import { dafEnsureLoopScopeId } from './common/loop-scope.js';

console.log('divi-filter.js loaded');

function dafIsGoogleMapsReady() {
  return typeof google !== 'undefined'
    && google.maps
    && google.maps.event
    && typeof google.maps.event.addDomListener === 'function'
    && typeof google.maps.Map === 'function';
}

var reset_filter_clicked = false;
var page_clicked = false;
var order_changed = false;
var is_first_load = true;
var is_filtering = false;
var dafGetCountInFlight = false;
var filter_ajax_request;
var is_count_requesting = false;
var count_ajax_request;
var dafExplicitSearchClickAt = 0;
var DAF_EXPLICIT_SEARCH_CLICK_DEDUPE_MS = 400;
var filter_by_address = false;
var dafSubmitTriggered = false;
var dafSubmitTriggerSource = '';
var dafSubmitTriggeredAt = 0;
var DAF_SUBMIT_TRIGGER_TTL_MS = 1200;

// Initialize debug flag - also check URL parameter directly since window.DE_DAF_DEBUG may not be set yet at parse time
var dafDebug = !!(window.DE_DAF_DEBUG || (typeof localStorage !== 'undefined' && localStorage.getItem('daf_debug') === '1') || (typeof window !== 'undefined' && window.location && window.location.search && window.location.search.indexOf('daf_debug=1') !== -1));

// Re-check window.DE_DAF_DEBUG after DOM is ready (in case inline script sets it after this file loads)
if (typeof jQuery !== 'undefined') {
  jQuery(function() {
    if (window.DE_DAF_DEBUG && !dafDebug) {
      dafDebug = true;
    }
  });
}
var dafDebugBuffer = [];
var dafDebugMaxEntries = 500;
var dafSessionId = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
var dafDebugConfig = {
  levels: ['info', 'state', 'perf', 'ajax', 'ui', 'warn', 'error'],
  enabledLevels: ['state', 'perf', 'ajax', 'warn', 'error']
};

var dafLog = function(level, category) {
  if (!dafDebug || typeof console === 'undefined') return;
  if (dafDebugConfig.enabledLevels.indexOf(level) === -1) return;
  
  var args = Array.prototype.slice.call(arguments, 2);
  var timestamp = new Date().toISOString();
  var entry = {
    timestamp: timestamp,
    level: level,
    category: category,
    message: args
  };
  
  dafDebugBuffer.push(entry);
  if (dafDebugBuffer.length > dafDebugMaxEntries) {
    dafDebugBuffer.shift();
  }
  
  var prefix = '[DAF][' + level + '][' + category + ']';
  args.unshift(prefix);
  console.log.apply(console, args);
};

var dafMarkSubmitTrigger = function(source, event) {
  dafSubmitTriggered = true;
  dafSubmitTriggerSource = source || 'unknown';
  dafSubmitTriggeredAt = Date.now();
  dafLog('state', 'submit-hook', 'Submit trigger armed', {
    source: dafSubmitTriggerSource,
    target_tag: event && event.currentTarget ? event.currentTarget.tagName : '',
    target_id: event && event.currentTarget ? (event.currentTarget.id || '') : '',
    target_class: event && event.currentTarget ? (event.currentTarget.className || '') : ''
  });
  setTimeout(function() {
    if (dafSubmitTriggered && (Date.now() - dafSubmitTriggeredAt) >= DAF_SUBMIT_TRIGGER_TTL_MS) {
      dafSubmitTriggered = false;
      dafSubmitTriggerSource = '';
      dafSubmitTriggeredAt = 0;
      dafLog('state', 'submit-hook', 'Submit trigger expired');
    }
  }, DAF_SUBMIT_TRIGGER_TTL_MS + 50);
};

// Shared runtime asset helpers for AJAX responses.
// Keep these at top-level so every callback scope can access them.
window.dafAppendInlineCss = window.dafAppendInlineCss || function($target, cssPayload) {
  if (!cssPayload || typeof cssPayload !== 'string') {
    return;
  }
  var css = cssPayload.trim();
  if (!css) {
    return;
  }
  css = css
    .replace(/<style\b[^>]*>/gi, '')
    .replace(/<\/style>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim();
  if (!css) {
    return;
  }
  var $style = jQuery('<style type="text/css" class="daf-runtime-inline-style" data-daf-runtime="1"></style>');
  $style.text(css);
  jQuery('head').append($style);
};

window.dafRunInlineJs = window.dafRunInlineJs || function(jsPayload) {
  if (!jsPayload || typeof jsPayload !== 'string') {
    return;
  }
  var scriptBody = jsPayload.trim();
  if (!scriptBody) {
    return;
  }
  try {
    jQuery.globalEval(scriptBody);
  } catch (err) {
    if (window.console && typeof window.console.warn === 'function') {
      console.warn('DAF inline_js execution failed', err);
    }
  }
};

window.dafJqueryFromPostsHtml = window.dafJqueryFromPostsHtml || function(postsHtml, keepScripts) {
  if (typeof jQuery === 'undefined') {
    return null;
  }
  if (postsHtml == null) {
    return jQuery();
  }
  var html = typeof postsHtml === 'string' ? postsHtml : String(postsHtml);
  html = html.replace(/^\uFEFF/, '').trim();
  if (!html) {
    return jQuery();
  }
  var parsed = jQuery.parseHTML(html, document, !!keepScripts);
  if (!parsed || !parsed.length) {
    return jQuery();
  }
  return jQuery(parsed);
};

window.dafEnsureFilterLoopContainer = window.dafEnsureFilterLoopContainer || function($loop) {
  if (!$loop || !$loop.length) {
    return jQuery();
  }

  var $container = $loop.children('.divi-filter-loop-container').first();
  if ($container.length) {
    return $container;
  }

  var desk = $loop.attr('data-columnscount') || '3';
  var tab = $loop.attr('data-columns-tablet') || $loop.attr('data-masonry-columns-tablet') || '2';
  var mob = $loop.attr('data-columns-mobile') || $loop.attr('data-masonry-columns-mobile') || '1';

  $container = jQuery(
    '<div class="divi-filter-loop-container default-layout col-desk-' + desk + ' col-tab-' + tab + ' col-mob-' + mob + '"></div>'
  );
  $loop.append($container);
  return $container;
};

window.dafEnsureSlick = window.dafEnsureSlick || function(callback) {
  var done = (typeof callback === 'function') ? callback : function() {};
  if (typeof jQuery !== 'undefined' && typeof jQuery.fn.slick === 'function') {
    done();
    return;
  }

  var urls = (window.d5_filter_ajax_object && window.d5_filter_ajax_object.slick) ? window.d5_filter_ajax_object.slick : null;
  if ((!urls || !urls.js) && typeof jQuery !== 'undefined') {
    var existingScript = jQuery('script[src*="slick"]').first().attr('src');
    if (existingScript) {
      urls = { js: existingScript, css: '' };
    }
  }

  if (!urls || !urls.js) {
    if (window.console && typeof window.console.warn === 'function') {
      console.warn('[DAF] Slick slider library is not loaded and no asset URL is available.');
    }
    return;
  }

  window.dafEnsureSlick.pending = window.dafEnsureSlick.pending || [];
  window.dafEnsureSlick.pending.push(done);

  if (window.dafEnsureSlick.loading) {
    return;
  }

  window.dafEnsureSlick.loading = true;

  var flushQueue = function(success) {
    window.dafEnsureSlick.loading = false;
    var queue = window.dafEnsureSlick.pending ? window.dafEnsureSlick.pending.slice() : [];
    window.dafEnsureSlick.pending = [];
    if (!success) {
      return;
    }
    queue.forEach(function(fn) {
      try {
        fn();
      } catch (err) {
        if (window.console && typeof window.console.warn === 'function') {
          console.warn('[DAF] Slick callback failed', err);
        }
      }
    });
  };

  var loadJs = function() {
    if (typeof jQuery !== 'undefined' && typeof jQuery.fn.slick === 'function') {
      flushQueue(true);
      return;
    }
    var script = document.createElement('script');
    script.src = urls.js;
    script.onload = function() {
      flushQueue(typeof jQuery !== 'undefined' && typeof jQuery.fn.slick === 'function');
    };
    script.onerror = function() {
      if (window.console && typeof window.console.warn === 'function') {
        console.warn('[DAF] Failed to load Slick slider library.');
      }
      flushQueue(false);
    };
    document.head.appendChild(script);
  };

  if (urls.css && typeof jQuery !== 'undefined' && !jQuery('link[href*="slick"]').length) {
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = urls.css;
    link.onload = loadJs;
    link.onerror = loadJs;
    document.head.appendChild(link);
  } else {
    loadJs();
  }
};

window.dafInitMachGallerySliders = window.dafInitMachGallerySliders || function($scope) {
  if (typeof jQuery === 'undefined' || typeof jQuery.fn.slick !== 'function') {
    return;
  }

  var $root = ($scope && $scope.length) ? $scope : jQuery(document);
  var $galleryVars = $root.find('.gallery_vars').first();
  if (!$galleryVars.length) {
    return;
  }

  var galleryVarsRaw = $galleryVars.attr('data-gallery_vars');
  var galleryType = $galleryVars.attr('data-gallery_type');
  if (!galleryVarsRaw) {
    return;
  }

  galleryVarsRaw = galleryVarsRaw.replace(/,\s*$/, '');
  galleryVarsRaw = galleryVarsRaw.replace(/,/g, ', ');
  galleryVarsRaw = galleryVarsRaw.replace(/'/g, '"');
  galleryVarsRaw = '{' + galleryVarsRaw + '}';

  var galleryVars;
  try {
    galleryVars = JSON.parse(galleryVarsRaw);
  } catch (err) {
    if (window.console && typeof window.console.warn === 'function') {
      console.warn('[DAF] Invalid gallery slider settings', err);
    }
    return;
  }

  $root.find('.et_pb_de_mach_acf_slider_containter').each(function() {
    if (jQuery(this).hasClass('slick-initialized')) {
      jQuery(this).slick('unslick');
    }
    jQuery(this).slick(galleryVars);
  });

  if (galleryType === 'gallery') {
    var galleryNavRaw = $galleryVars.attr('data-gallery_nav');
    if (!galleryNavRaw) {
      return;
    }
    galleryNavRaw = galleryNavRaw.replace(/,\s*$/, '');
    galleryNavRaw = galleryNavRaw.replace(/,/g, ', ');
    galleryNavRaw = galleryNavRaw.replace(/'/g, '"');
    galleryNavRaw = '{' + galleryNavRaw + '}';

    var galleryNavVars;
    try {
      galleryNavVars = JSON.parse(galleryNavRaw);
    } catch (err) {
      return;
    }
    galleryNavVars.asNavFor = '.et_pb_de_mach_acf_slider_containter';
    galleryNavVars.focusOnSelect = true;

    $root.find('.et_pb_de_mach_acf_slider_containter_nav').each(function() {
      if (jQuery(this).hasClass('slick-initialized')) {
        jQuery(this).slick('unslick');
      }
      jQuery(this).slick(galleryNavVars);
    });
  }
};

window.dafNeedsSlickForFilterResponse = window.dafNeedsSlickForFilterResponse || function(data, $mainFilteredPosts) {
  if ($mainFilteredPosts && $mainFilteredPosts.find('.gallery_vars').length > 0) {
    return true;
  }
  if (data && data.inline_js && typeof data.inline_js === 'string') {
    if (data.inline_js.indexOf('de_mach_gallery_slick_init') !== -1 || data.inline_js.indexOf('.slick(') !== -1) {
      return true;
    }
  }
  return false;
};

window.dafRunFilterInlineJs = window.dafRunFilterInlineJs || function(data) {
  if (!data || !data.inline_js || typeof data.inline_js !== 'string') {
    return;
  }
  if (window.dafRunInlineJs && typeof window.dafRunInlineJs === 'function') {
    window.dafRunInlineJs(data.inline_js);
    return;
  }
  try {
    jQuery.globalEval(data.inline_js);
  } catch (err) {
    if (window.console && typeof window.console.warn === 'function') {
      console.warn('DAF inline_js fallback execution failed', err);
    }
  }
};

var dafResolveClusterImagePath = function(rawPath) {
  var normalized = (typeof rawPath === 'string') ? rawPath : '';
  normalized = normalized.replace(/\\/g, '/');

  if (normalized.indexOf('/divi/divi-4/images/markerClusterer/m') !== -1) {
    normalized = normalized.replace('/divi/divi-4/images/markerClusterer/m', '/images/markerClusterer/m');
  }

  if (normalized.indexOf('/divi/divi-4/images/markerClusterer/') !== -1) {
    normalized = normalized.replace('/divi/divi-4/images/markerClusterer/', '/images/markerClusterer/');
  }

  if (!normalized) {
    var scriptSrc = '';
    jQuery('script[src*="divi-filter.min.js"]').each(function() {
      var src = jQuery(this).attr('src') || '';
      if (!scriptSrc && src.indexOf('/js/divi-filter.min.js') !== -1) {
        scriptSrc = src;
      }
    });

    if (scriptSrc) {
      normalized = scriptSrc
        .split('?')[0]
        .replace(/\/js\/divi-filter\.min\.js$/, '/images/markerClusterer/m');
    }
  }

  if (normalized && normalized.indexOf('http') !== 0 && normalized.indexOf('/wp-content/') === 0) {
    normalized = window.location.origin + normalized;
  }

  if (!normalized) {
    normalized = 'https://developers.google.com/maps/documentation/javascript/examples/markerclusterer/m';
  }

  return normalized;
};

var dafRemoveOrphanClusterIconOverlays = function(mapOrContainer) {
  if (typeof jQuery === 'undefined') {
    return;
  }

  var $scopes = jQuery();
  if (mapOrContainer && typeof mapOrContainer.getDiv === 'function') {
    var mapDiv = mapOrContainer.getDiv();
    if (mapDiv) {
      $scopes = $scopes.add(jQuery(mapDiv));
      $scopes = $scopes.add(jQuery(mapDiv).closest('.et_pb_map_container'));
    }
  } else if (mapOrContainer && mapOrContainer.length) {
    $scopes = $scopes.add(mapOrContainer);
    $scopes = $scopes.add(mapOrContainer.closest('.et_pb_map_container'));
  }

  $scopes.each(function() {
    var $scope = jQuery(this);
    $scope.find('.daf-mc-cluster-icon').remove();
    // Legacy cluster icons (before daf-mc-cluster-icon class) — numeric label on absolute DIV with background image.
    $scope.find('div').each(function() {
      var el = this;
      var $el = jQuery(el);
      if ($el.hasClass('daf-mc-cluster-icon') || $el.closest('.et_pb_map_pin').length) {
        return;
      }
      if ($el.children('div, img').length) {
        return;
      }
      var text = ($el.text() || '').trim();
      if (!/^\d+$/.test(text)) {
        return;
      }
      var style = el.style || {};
      if (style.position === 'absolute' && style.backgroundImage && style.backgroundImage !== 'none') {
        $el.remove();
      }
    });
  });
};

var dafGetLiveClusterIconNodes = function(clusterer) {
  var nodes = new Set();
  if (!clusterer) {
    return nodes;
  }
  var clusters = clusterer.clusters_ || [];
  clusters.forEach(function(cluster) {
    if (!cluster || !cluster.clusterIcon_) {
      return;
    }
    var icon = cluster.clusterIcon_;
    var div = icon.div_ || null;
    if (div && div.nodeType === 1) {
      nodes.add(div);
    }
  });
  return nodes;
};

var dafPruneStaleClusterIconOverlays = function(mapOrContainer, clusterer) {
  var liveNodes = dafGetLiveClusterIconNodes(clusterer);
  var $scopes = jQuery();
  if (mapOrContainer && mapOrContainer.getDiv) {
    $scopes = $scopes.add(mapOrContainer.getDiv());
  } else if (mapOrContainer && mapOrContainer.length) {
    $scopes = $scopes.add(mapOrContainer);
    $scopes = $scopes.add(mapOrContainer.closest('.et_pb_map_container'));
  }

  $scopes.each(function() {
    var $scope = jQuery(this);
    $scope.find('.daf-mc-cluster-icon').each(function() {
      if (!liveNodes.has(this)) {
        jQuery(this).remove();
      }
    });

    // Legacy cluster icons (before daf-mc-cluster-icon class) — numeric label on absolute DIV with background image.
    $scope.find('div').each(function() {
      var el = this;
      if (liveNodes.has(el)) {
        return;
      }
      var $el = jQuery(el);
      if ($el.hasClass('daf-mc-cluster-icon') || $el.closest('.et_pb_map_pin').length) {
        return;
      }
      if ($el.children('div, img').length) {
        return;
      }
      var text = ($el.text() || '').trim();
      if (!/^\d+$/.test(text)) {
        return;
      }
      var style = el.style || {};
      if (style.position === 'absolute' && style.backgroundImage && style.backgroundImage !== 'none') {
        $el.remove();
      }
    });
  });
};

var dafClusterBoundsPixelSpan = function(cluster, mapInstance) {
  if (!cluster || !mapInstance || typeof cluster.getBounds !== 'function') {
    return null;
  }
  var bounds = cluster.getBounds();
  if (!bounds || (typeof bounds.isEmpty === 'function' && bounds.isEmpty())) {
    return null;
  }
  var projection = mapInstance.getProjection && mapInstance.getProjection();
  if (!projection || typeof projection.fromLatLngToDivPixel !== 'function') {
    return null;
  }
  var ne = projection.fromLatLngToDivPixel(bounds.getNorthEast());
  var sw = projection.fromLatLngToDivPixel(bounds.getSouthWest());
  if (!ne || !sw) {
    return null;
  }
  return Math.max(Math.abs(ne.x - sw.x), Math.abs(ne.y - sw.y));
};

var dafShouldExplodeCluster = function(cluster, mapInstance, clusterer, zoom) {
  if (!cluster || !mapInstance || !clusterer) {
    return false;
  }

  var maxZoom =
    typeof clusterer.getMaxZoom === 'function' ? clusterer.getMaxZoom() : null;
  if (maxZoom !== null && zoom !== null && zoom >= maxZoom) {
    return true;
  }

  var cMarkers =
    typeof cluster.getMarkers === 'function' ? cluster.getMarkers() : cluster.markers_ || [];
  if (!cMarkers.length) {
    return false;
  }

  var onMap = 0;
  cMarkers.forEach(function(marker) {
    if (marker && marker.getMap && marker.getMap() === mapInstance) {
      onMap++;
    }
  });
  if (onMap === cMarkers.length) {
    return true;
  }

  var gridSize =
    typeof clusterer.getGridSize === 'function' ? clusterer.getGridSize() : 60;
  var span = dafClusterBoundsPixelSpan(cluster, mapInstance);
  if (span === null || zoom === null) {
    return false;
  }

  var minZoomForSpan = 8;
  var spanThreshold = Math.max(gridSize * 2.5, 72);
  return zoom >= minZoomForSpan && span <= spanThreshold && cMarkers.length >= 2;
};

window.dafShouldShowClusterIcon = function(cluster, zoom) {
  if (!cluster) {
    return true;
  }
  var mc = cluster.markerClusterer_;
  var map = cluster.map_;
  if (!mc || !map) {
    return true;
  }
  return !dafShouldExplodeCluster(cluster, map, mc, zoom);
};

var dafExplodeClusterOnMap = function(cluster, mapInstance) {
  if (!cluster || !mapInstance) {
    return;
  }
  var cMarkers =
    typeof cluster.getMarkers === 'function' ? cluster.getMarkers() : cluster.markers_ || [];
  cMarkers.forEach(function(marker) {
    if (marker && typeof marker.setMap === 'function') {
      marker.setMap(mapInstance);
    }
  });
  if (cluster.clusterIcon_ && typeof cluster.clusterIcon_.hide === 'function') {
    cluster.clusterIcon_.hide();
  }
};

var dafSyncClusterVisibility = function(mapInstance, clusterer) {
  if (!mapInstance || !clusterer) {
    return;
  }

  var zoom = typeof mapInstance.getZoom === 'function' ? mapInstance.getZoom() : null;
  if (zoom === null) {
    return;
  }

  var clusters = clusterer.clusters_ || [];
  clusters.forEach(function(cluster) {
    if (!cluster) {
      return;
    }
    if (dafShouldExplodeCluster(cluster, mapInstance, clusterer, zoom)) {
      dafExplodeClusterOnMap(cluster, mapInstance);
    }
  });

  // Keep only currently live cluster icon nodes so stale click/zoom leftovers
  // disappear immediately without removing active clusters.
  dafPruneStaleClusterIconOverlays(mapInstance, clusterer);
};

var dafClusterZoomGuardMapBound = window.dafClusterZoomGuardMapBound || new WeakMap();
window.dafClusterZoomGuardMapBound = dafClusterZoomGuardMapBound;

var dafRepaintClustererWhenReady = function(mapInstance, clusterer) {
  if (
    !mapInstance ||
    !clusterer ||
    typeof google === 'undefined' ||
    !google.maps ||
    !google.maps.event
  ) {
    return;
  }

  var runRepaint = function() {
    var activeClusterer = mapInstance.markerClusterer || window.markerClusterer || clusterer;
    if (!activeClusterer) {
      return;
    }
    if (typeof activeClusterer.repaint === 'function') {
      activeClusterer.repaint();
    }
    (activeClusterer.clusters_ || []).forEach(function(cluster) {
      if (
        cluster &&
        cluster.clusterIcon_ &&
        typeof cluster.clusterIcon_.draw === 'function'
      ) {
        cluster.clusterIcon_.draw();
      }
    });
    dafSyncClusterVisibility(mapInstance, activeClusterer);
  };

  google.maps.event.addListenerOnce(mapInstance, 'idle', runRepaint);
  if (typeof mapInstance.getProjection === 'function' && mapInstance.getProjection()) {
    window.setTimeout(runRepaint, 0);
  }
};

var dafBindClusterZoomGuard = function(mapInstance, clusterer) {
  if (
    !mapInstance ||
    !clusterer ||
    typeof google === 'undefined' ||
    !google.maps ||
    !google.maps.event
  ) {
    return;
  }

  if (dafClusterZoomGuardMapBound.get(mapInstance)) {
    dafRepaintClustererWhenReady(mapInstance, clusterer);
    return;
  }
  dafClusterZoomGuardMapBound.set(mapInstance, true);

  var syncPastMaxZoom = function() {
    var activeClusterer = mapInstance.markerClusterer || window.markerClusterer || clusterer;
    dafSyncClusterVisibility(mapInstance, activeClusterer);
  };

  google.maps.event.addListener(mapInstance, 'zoom_changed', syncPastMaxZoom);
  google.maps.event.addListener(mapInstance, 'idle', syncPastMaxZoom);
  dafRepaintClustererWhenReady(mapInstance, clusterer);
};

window.dafBindClusterZoomGuard = dafBindClusterZoomGuard;
window.dafRepaintClustererWhenReady = dafRepaintClustererWhenReady;
window.dafSyncClusterVisibility = dafSyncClusterVisibility;

var dafDestroyMarkerClusterer = function(clusterer) {
  if (!clusterer) {
    return;
  }

  var mapForCleanup =
    typeof clusterer.getMap === 'function' ? clusterer.getMap() : null;

  var clusters = clusterer.clusters_ || [];
  clusters.forEach(function(cluster) {
    if (!cluster) {
      return;
    }
    if (cluster.clusterIcon_) {
      if (typeof cluster.clusterIcon_.onRemove === 'function') {
        try {
          cluster.clusterIcon_.onRemove();
        } catch (iconErr) { /* ignore */ }
      } else if (typeof cluster.clusterIcon_.hide === 'function') {
        cluster.clusterIcon_.hide();
      }
    }
    if (typeof cluster.remove === 'function') {
      try {
        cluster.remove();
      } catch (clusterErr) { /* ignore */ }
    }
  });
  clusterer.clusters_ = [];

  try {
    if (typeof clusterer.clearMarkers === 'function') {
      clusterer.clearMarkers();
    } else if (typeof clusterer.getMarkers === 'function' && typeof clusterer.removeMarkers === 'function') {
      clusterer.removeMarkers(clusterer.getMarkers() || [], true);
    }
    if (typeof clusterer.setMap === 'function') {
      clusterer.setMap(null);
    }
    if (
      typeof google !== 'undefined' &&
      google.maps &&
      google.maps.event &&
      typeof google.maps.event.clearInstanceListeners === 'function'
    ) {
      google.maps.event.clearInstanceListeners(clusterer);
    }
  } catch (destroyErr) {
    dafLog('warn', 'map-cluster', 'Failed to destroy marker clusterer', {
      error: destroyErr && destroyErr.message ? destroyErr.message : destroyErr
    });
  }

  dafRemoveOrphanClusterIconOverlays(mapForCleanup);
};

var dafResolveMapFromSelector = function(selector) {
  if (!selector || typeof jQuery === 'undefined') {
    return null;
  }

  var $el = jQuery(selector);
  if (!$el.length) {
    return null;
  }

  var mapInstance = $el.data('map');
  var $mapEl = $el;
  if (!mapInstance) {
    $mapEl = $el.find('.et_pb_map').first();
    if ($mapEl.length) {
      mapInstance = $mapEl.data('map');
    }
  }

  if (!mapInstance) {
    return null;
  }

  return { map: mapInstance, $mapEl: $mapEl };
};

var dafClearDiviMapPins = function($container) {
  if (!$container || !$container.length) {
    return;
  }

  var $scope = $container.closest('.et_pb_map_container').length
    ? $container.closest('.et_pb_map_container')
    : $container;
  $scope.find('.et_pb_map_pin').remove();

  var $mapEl = $scope.find('.et_pb_map').length ? $scope.find('.et_pb_map').first() : $scope;
  var mapInstance = $mapEl.data('map');
  if (!mapInstance) {
    return;
  }

  if (Array.isArray(mapInstance.markers)) {
    mapInstance.markers.forEach(function(marker) {
      if (marker && typeof marker.setMap === 'function') {
        marker.setMap(null);
      }
    });
    mapInstance.markers = [];
  }
};

var dafDefaultClusterMaxZoom = 15;

window.dafBuildCustomMarkerIcon = function(url) {
  if (!url) {
    return null;
  }
  if (typeof google === 'undefined' || !google.maps) {
    return { url: url };
  }
  return {
    url: url,
    scaledSize: new google.maps.Size(40, 40),
    origin: new google.maps.Point(0, 0),
    anchor: new google.maps.Point(20, 40)
  };
};

window.dafClusterMarkerOptions = function(imagePath) {
  return {
    imagePath: imagePath,
    maxZoom: dafDefaultClusterMaxZoom
  };
};

window.dafPrepareMapForCluster = function(map_obj, $mapContainer) {
  if (!map_obj) {
    return;
  }

  dafRemoveOrphanClusterIconOverlays(map_obj);

  var $mapEl = $mapContainer;
  if (!$mapEl || !$mapEl.length) {
    if (typeof map_obj.getDiv === 'function') {
      $mapEl = jQuery(map_obj.getDiv());
    }
  }
  if ($mapEl && $mapEl.length) {
    $mapEl.find('.et_pb_map_pin').remove();
    $mapEl.closest('.et_pb_map_container').find('.et_pb_map_pin').remove();
  }

  var markerPool = [];
  if (typeof window.markers !== 'undefined' && Array.isArray(window.markers)) {
    markerPool = markerPool.concat(window.markers);
  }
  if (Array.isArray(map_obj.markers)) {
    markerPool = markerPool.concat(map_obj.markers);
  }
  if (
    typeof window.markerClusterer !== 'undefined' &&
    window.markerClusterer &&
    typeof window.markerClusterer.getMarkers === 'function'
  ) {
    markerPool = markerPool.concat(window.markerClusterer.getMarkers() || []);
  }
  if (
    map_obj.markerClusterer &&
    typeof map_obj.markerClusterer.getMarkers === 'function'
  ) {
    markerPool = markerPool.concat(map_obj.markerClusterer.getMarkers() || []);
  }

  markerPool
    .filter(function(marker, idx, arr) {
      return marker && typeof marker.setMap === 'function' && arr.indexOf(marker) === idx;
    })
    .forEach(function(marker) {
      marker.setMap(null);
    });

  dafDestroyMarkerClusterer(window.markerClusterer);
  dafDestroyMarkerClusterer(map_obj.markerClusterer);
  window.markerClusterer = undefined;
  map_obj.markerClusterer = null;
  map_obj.markers = [];
  window.markers = [];
};

var dafWrapEtPbMapInitForClusterLoops = function() {
  if (window.dafEtPbMapInitWrapped || typeof window.et_pb_map_init !== 'function') {
    return;
  }

  var originalEtPbMapInit = window.et_pb_map_init;
  window.et_pb_map_init = function($container) {
    var $mapContainer = jQuery($container);
    var clusterLoopOnPage =
      jQuery('.main-loop[data-map-cluster="on"]').length > 0 ||
      jQuery('.divi-filter-archive-loop[data-map-cluster="on"]').length > 0;

    if (clusterLoopOnPage && $mapContainer.closest('.et_pb_map_container').length) {
      var result = originalEtPbMapInit.apply(this, arguments);
      dafClearDiviMapPins($mapContainer);
      jQuery(window).trigger('daf_et_pb_map_init_cluster');
      dafLog('state', 'map-cluster', 'Initialized archive map via et_pb_map_init, cleared Divi pins for cluster loop');
      return result;
    }

    return originalEtPbMapInit.apply(this, arguments);
  };
  window.dafEtPbMapInitWrapped = true;
};

window.dafClearDiviMapPins = dafClearDiviMapPins;
window.dafResolveMapFromSelector = dafResolveMapFromSelector;

window.dafMapTooltipCache = window.dafMapTooltipCache || {};
window.dafMapTooltipPending = window.dafMapTooltipPending || {};

window.dafFetchMapMarkerTooltip = window.dafFetchMapMarkerTooltip || function(postId, config, callback) {
  postId = String(postId);
  if (!postId || !config || typeof callback !== 'function') {
    return;
  }

  if (window.dafMapTooltipCache[postId]) {
    callback(window.dafMapTooltipCache[postId], null);
    return;
  }

  if (window.dafMapTooltipPending[postId]) {
    window.dafMapTooltipPending[postId].push(callback);
    return;
  }

  window.dafMapTooltipPending[postId] = [callback];

  jQuery.ajax({
    url: config.url,
    type: 'POST',
    data: {
      action: 'ajax_marker_layout_ajax_handler',
      security: config.security,
      post_id: postId,
      tooltip_layout: config.tooltip_layout,
      tooltip_type: config.tooltip_type,
      post_type: config.post_type
    },
    success: function(data) {
      var content = (data && data.content) ? data.content[postId] : '';
      if (data && data.css_output) {
        if (typeof window.dafAppendInlineCss === 'function') {
          window.dafAppendInlineCss(jQuery('.main-loop'), data.css_output);
        } else {
          jQuery('.main-loop').append(data.css_output);
        }
      }
      if (content) {
        window.dafMapTooltipCache[postId] = content;
      }
      var callbacks = window.dafMapTooltipPending[postId] || [];
      delete window.dafMapTooltipPending[postId];
      callbacks.forEach(function(cb) {
        cb(content || '', data);
      });
    },
    error: function() {
      var callbacks = window.dafMapTooltipPending[postId] || [];
      delete window.dafMapTooltipPending[postId];
      callbacks.forEach(function(cb) {
        cb('', null);
      });
    }
  });
};

window.dafOpenMapMarkerTooltip = window.dafOpenMapMarkerTooltip || function(options) {
  if (!options || !options.infoWindow || !options.map || !options.marker) {
    return;
  }

  var postId = String(options.postId);
  var infoWindow = options.infoWindow;
  var placeholder = options.placeholderContent || '';

  function applyContent(content) {
    if (content) {
      infoWindow.setContent(content);
    }
  }

  infoWindow.open(options.map, options.marker);

  if (window.dafMapTooltipCache[postId]) {
    applyContent(window.dafMapTooltipCache[postId]);
    return;
  }

  applyContent(placeholder);

  if (!options.config || typeof window.dafFetchMapMarkerTooltip !== 'function') {
    return;
  }

  window.dafFetchMapMarkerTooltip(postId, options.config, function(content) {
    if (options.iWindows && typeof options.index === 'number' && content) {
      options.iWindows[options.index] = content;
    }
    if (typeof options.getOpenPostId === 'function' && String(options.getOpenPostId()) === postId && content) {
      applyContent(content);
    }
  });
};

if (typeof jQuery !== 'undefined') {
  jQuery(dafWrapEtPbMapInitForClusterLoops);
} else {
  dafWrapEtPbMapInitForClusterLoops();
}

var dafSuppressNextFilterRun = false;
var dafBypassDateSuppressOnce = false;
var dafActiveDateInput = null;
var dafDateFallbackArmed = false;

var dafNormalizePostTypeQueryJson = function(queryJson) {
  if (!queryJson || typeof queryJson !== 'string') {
    return queryJson;
  }

  try {
    var parsed = JSON.parse(queryJson);
    if (!parsed || typeof parsed !== 'object' || typeof parsed.post_type === 'undefined') {
      return queryJson;
    }

    var postTypes = Array.isArray(parsed.post_type) ? parsed.post_type.slice() : [parsed.post_type];
    var normalized = [];

    postTypes.forEach(function(pt) {
      if (typeof pt !== 'string') return;
      var value = pt.trim();
      if (!value) return;

      if (value === 'autodetect' || value === 'auto_detect' || value === 'auto,detect') {
        value = 'auto-detect';
      }

      normalized.push(value);
    });

    // Recover split artifacts from bad serialization: ['auto','detect'] -> ['auto-detect'].
    if (
      normalized.indexOf('auto') !== -1 &&
      normalized.indexOf('detect') !== -1 &&
      normalized.indexOf('auto-detect') === -1
    ) {
      normalized = normalized.filter(function(v) {
        return v !== 'auto' && v !== 'detect';
      });
      normalized.push('auto-detect');
    }

    // Deduplicate while preserving order.
    normalized = normalized.filter(function(v, i, arr) {
      return arr.indexOf(v) === i;
    });

    if (normalized.length > 0) {
      parsed.post_type = normalized;
      return JSON.stringify(parsed);
    }

    return queryJson;
  } catch (e) {
    return queryJson;
  }
};

window.dafOriginalQueryStore = window.dafOriginalQueryStore || {};
window.dafInitialPostIdsStore = window.dafInitialPostIdsStore || {};

var dafGetLoopQueryStoreKey = function($loopModule) {
  if (!$loopModule || !$loopModule.length) {
    return 'main-loop-default';
  }

  var elementId = $loopModule.attr('id');
  if (elementId) {
    return 'loop-id:' + elementId;
  }

  var dataLoopId = $loopModule.attr('data-loop-id');
  if (dataLoopId) {
    return 'data-loop-id:' + dataLoopId;
  }

  return 'main-loop-index:' + jQuery('.divi-filter-archive-loop.main-loop').index($loopModule);
};

/**
 * Clear per-loop cached baselines so a subsequent `dafGetOriginalQuery()` can re-seed from
 * `data-loop-var` (preferred) instead of a stale filtered `data-filter-var` snapshot.
 *
 * Used after BFCache restores and similar cases where in-memory stores can outlive the
 * intended "first paint" baseline.
 */
var dafClearLoopQueryCaches = function($loops) {
  var $targets = $loops && $loops.length ? $loops : jQuery('.divi-filter-archive-loop.main-loop');
  if (!$targets || !$targets.length) {
    return;
  }

  $targets.each(function () {
    var $loopMod = jQuery(this);
    var storeKey = dafGetLoopQueryStoreKey($loopMod);

    if (window.dafOriginalQueryStore && Object.prototype.hasOwnProperty.call(window.dafOriginalQueryStore, storeKey)) {
      delete window.dafOriginalQueryStore[storeKey];
    }
    if (window.dafInitialPostIdsStore && Object.prototype.hasOwnProperty.call(window.dafInitialPostIdsStore, storeKey)) {
      delete window.dafInitialPostIdsStore[storeKey];
    }

    $loopMod.removeAttr('data-original-filter-var');
  });
};

var dafFilterValueLooksInactive = function(rawVal) {
  if (rawVal === null || typeof rawVal === 'undefined') {
    return true;
  }

  var s = String(rawVal).trim();
  if (!s) {
    return true;
  }

  try {
    s = decodeURIComponent(s);
  } catch (e) {
    // ignore decode errors; fall through to trimmed compare
  }

  var t = String(s).trim().toLowerCase();
  return !t || t === 'all';
};

/**
 * Parse a raw date token into YYYYMMDD using the configured picker format when possible.
 */
var dafParseDateTokenToYmd = function(rawDate, configuredFormat) {
  if (!rawDate && rawDate !== 0) {
    return '';
  }

  var dateValue = String(rawDate).trim();
  if (dateValue === '') {
    return '';
  }

  if (/^\d{8}$/.test(dateValue)) {
    return dateValue;
  }

  if (typeof moment !== 'function') {
    return '';
  }

  var formats = [];
  if (configuredFormat) {
    formats.push(String(configuredFormat));
  }
  formats = formats.concat([
    'MM/DD/YYYY',
    'M/D/YYYY',
    'DD/MM/YYYY',
    'D/M/YYYY',
    'YYYY-MM-DD',
    'YYYYMMDD'
  ]);

  var fi;
  for (fi = 0; fi < formats.length; fi++) {
    var strictParsed = moment(dateValue, formats[fi], true);
    if (strictParsed.isValid()) {
      return strictParsed.format('YYYYMMDD');
    }
  }

  var lenientParsed = moment(dateValue);
  if (lenientParsed.isValid()) {
    return lenientParsed.format('YYYYMMDD');
  }

  return '';
};

/**
 * Collect a normalized YYYYMMDD or YYYYMMDD;YYYYMMDD value from a datepicker input.
 * Falls back to daterangepicker state and semicolon-separated input values when attrs are missing.
 */
var dafCollectDatepickerFilterValue = function($dateInput) {
  if (!$dateInput || !$dateInput.length) {
    return '';
  }

  var dateFormat = ($dateInput.attr('data-date_format') || $dateInput.attr('data-format') || '').toString().trim();
  var dateFieldType = ($dateInput.attr('data-field_type') || '').toString();
  var inputVal = ($dateInput.val() || '').toString().trim();
  var startRaw = ($dateInput.attr('data-start_date') || '').toString().trim();
  var endRaw = ($dateInput.attr('data-end_date') || '').toString().trim();
  var picker = $dateInput.data('daterangepicker');

  if ((!startRaw || !endRaw) && picker && picker.startDate && picker.endDate && typeof picker.startDate.format === 'function') {
    var pickerFormat = dateFormat || 'MM/DD/YYYY';
    startRaw = picker.startDate.format(pickerFormat);
    endRaw = picker.endDate.format(pickerFormat);
    $dateInput.attr('data-start_date', startRaw);
    $dateInput.attr('data-end_date', endRaw);
  }

  if ((!startRaw || !endRaw) && inputVal !== '') {
    if (/^\d{8};\d{8}$/.test(inputVal)) {
      startRaw = inputVal.split(';')[0];
      endRaw = inputVal.split(';')[1];
    } else if (/^\d{8}$/.test(inputVal)) {
      startRaw = inputVal;
      endRaw = inputVal;
    } else if (inputVal.indexOf(';') !== -1) {
      var packedParts = inputVal.split(';');
      startRaw = packedParts[0] || '';
      endRaw = packedParts[1] || '';
    } else if (inputVal.indexOf(' - ') !== -1) {
      var dashParts = inputVal.split(/\s*-\s*/);
      startRaw = dashParts[0] || '';
      endRaw = dashParts[1] || dashParts[0] || '';
    }
  }

  if (inputVal === '' || startRaw === '' || endRaw === '') {
    return '';
  }

  var startYmd = dafParseDateTokenToYmd(startRaw, dateFormat);
  var endYmd = dafParseDateTokenToYmd(endRaw, dateFormat);
  if (!startYmd || !endYmd) {
    return '';
  }

  if (dateFieldType === 'range') {
    if (startYmd === endYmd) {
      return '';
    }
    return startYmd + ';' + endYmd;
  }

  if (startYmd !== endYmd) {
    return startYmd + ';' + endYmd;
  }

  return startYmd;
};

var dafInferDatepickerFieldTypeForName = function(fieldName) {
  if (!fieldName) {
    return '';
  }
  var $field = jQuery('[data-name="' + fieldName + '"].js-datepicker').first();
  if ($field.length) {
    return 'datepicker';
  }
  return '';
};

/**
 * Resolve the archive loop for a pagination click. Prefer the loop inside the same
 * .filtered-posts-cont as the pagination so pages with multiple loops do not update the wrong grid.
 */
var dafResolveArchiveLoopFromPagination = function ($clicked) {
  if (!$clicked || !$clicked.length) {
    return jQuery();
  }

  var $loop = jQuery();
  var $cont = $clicked.closest('.filtered-posts-cont');

  if ($cont.length > 0) {
    $loop = $cont.find('.divi-filter-archive-loop.main-loop');
    if ($loop.length === 0) {
      $loop = $cont.find('.divi-filter-archive-loop');
    }
  }

  if ($loop.length === 0) {
    var $module = $clicked.closest('.et_pb_module');
    $loop = $module.find('.divi-filter-archive-loop.main-loop');
    if ($loop.length === 0) {
      $loop = $module.find('.divi-filter-archive-loop');
    }
  }

  return $loop.first();
};

/**
 * Query key used when updating the URL for pagination (e.g. transactions_page vs page).
 * Prefer data-paginationpage on the pagination wrapper; else the loop's data-custom-page (Archive Loop / REST).
 */
var dafResolvePaginationQueryKey = function ($clicked, $loop) {
  if (!$clicked || !$clicked.length) {
    return 'page';
  }
  var $pagi = $clicked.closest('.divi-filter-pagination');
  var fromPagi = $pagi.length ? $pagi.data('paginationpage') : undefined;
  if (fromPagi !== undefined && fromPagi !== null && String(fromPagi).trim() !== '') {
    return String(fromPagi).trim();
  }
  if ($loop && $loop.length) {
    var fromLoop = $loop.attr('data-custom-page');
    if (fromLoop !== undefined && fromLoop !== null && String(fromLoop).trim() !== '') {
      var key = String(fromLoop).trim();
      if (key !== '' && key !== 'page') {
        return key;
      }
    }
  }
  return 'page';
};

/**
 * Current archive page number from the address bar (page / paged / p_page / custom CPT pagination key).
 */
var dafParseArchiveUrlPageNum = function (loopCustomPage) {
  var urlPageNum = 0;
  try {
    var urlParams = new URLSearchParams(window.location.search);
    var rawPage = null;
    var customPageKey = loopCustomPage && String(loopCustomPage).trim() !== '' ? String(loopCustomPage).trim() : '';
    if (customPageKey && customPageKey !== 'page') {
      var customPageVal = urlParams.get(customPageKey);
      if (customPageVal !== null && customPageVal !== '') {
        rawPage = customPageVal;
      }
    }
    if (rawPage === null || rawPage === '') {
      rawPage = urlParams.get('p_page') || urlParams.get('paged') || urlParams.get('page');
    }
    // Pretty permalinks: /base/page/2/ — page number is often not in the query string.
    if ((rawPage === null || rawPage === '') && typeof window.location.pathname === 'string') {
      var path = window.location.pathname.replace(/\/+$/, '');
      var pathSeg = path.match(/\/(?:page|paged)\/(\d+)\/?$/i);
      if (pathSeg && pathSeg[1]) {
        rawPage = pathSeg[1];
      }
    }
    if (rawPage !== null && rawPage !== '') {
      urlPageNum = parseInt(rawPage, 10);
    }
  } catch (e) {}
  if (isNaN(urlPageNum) || urlPageNum < 1) {
    return 0;
  }
  return urlPageNum;
};

/**
 * True when the URL marks an AJAX filter session (?filter=…).
 * Accepts common variants (true/1/yes/on, any case) so init matches what append_url / bookmarks use.
 */
var dafIsFilterUrlFlagEnabled = function (search) {
  var qs = search;
  if (typeof qs === 'undefined' || qs === null) {
    qs = typeof window !== 'undefined' && window.location ? window.location.search : '';
  }
  if (!qs || typeof qs !== 'string' || qs.length < 2) {
    return false;
  }
  try {
    var params = new URLSearchParams(qs);
    var vals = params.getAll('filter');
    for (var i = 0; i < vals.length; i++) {
      var v = String(vals[i] != null ? vals[i] : '').trim().toLowerCase();
      if (v === 'true' || v === '1' || v === 'yes' || v === 'on') {
        return true;
      }
    }
  } catch (e) {}
  return false;
};

/**
 * When a jQuery set accidentally contains multiple loops, prefer .main-loop and collapse to one element.
 */
var dafNormalizeArchiveLoopTarget = function ($loop) {
  if (!$loop || !$loop.length) {
    return $loop;
  }
  if ($loop.length === 1) {
    return $loop;
  }

  var $main = $loop.filter('.main-loop');
  if ($main.length > 0) {
    if ($main.length > 1 && window.console && typeof window.console.warn === 'function') {
      window.console.warn('[DAF] Multiple .main-loop targets; using the first. Use one main loop per filtered region when possible.');
    }
    return $main.first();
  }

  if (window.console && typeof window.console.warn === 'function') {
    window.console.warn('[DAF] Multiple .divi-filter-archive-loop targets; using the first.');
  }
  return $loop.first();
};

/**
 * True when a classic archive loop (not only D5 loop modules) owns the product grid.
 * Pages can mix D5 category nav loops with a legacy .main-loop archive; counts must still run here.
 */
var dafHasLegacyMainArchiveLoop = function () {
  return !!document.querySelector('.divi-filter-archive-loop.main-loop, .de_ajax_filter_archive_loop.main-loop');
};

/**
 * Response key for /get_count (nondup_ unless duplicate_filter_count is enabled).
 */
var dafResolveFilterCountResponseKey = function (filterName, duplicateFilterCount) {
  if (!filterName) {
    return filterName;
  }
  return duplicateFilterCount ? filterName : ('nondup_' + filterName);
};

/**
 * Resolve a facet option count from either dup or nondup response keys.
 */
var dafGetFilterCountValue = function (data, filterName, duplicateFilterCount, optionVal) {
  if (!data || !optionVal) {
    return undefined;
  }

  var keys = [
    dafResolveFilterCountResponseKey(filterName, duplicateFilterCount),
    filterName
  ];
  var seen = {};

  for (var i = 0; i < keys.length; i++) {
    var key = keys[i];
    if (!key || seen[key]) {
      continue;
    }
    seen[key] = true;
    if (typeof data[key] !== 'undefined' && typeof data[key][optionVal] !== 'undefined') {
      return data[key][optionVal];
    }
  }

  return undefined;
};

var dafIsFilterCountEmptyValue = function (countValue) {
  return countValue === 0 || countValue === '0' || parseInt(countValue, 10) === 0;
};

/**
 * Single product pages with a main archive loop (e.g. related products + filter).
 */
var dafIsSingleProductMainArchiveContext = function () {
  if (!dafHasLegacyMainArchiveLoop()) {
    return false;
  }
  var body = document.body;
  if (!body) {
    return false;
  }
  return body.classList.contains('single-product')
    || body.classList.contains('single')
    || (body.classList.contains('woocommerce') && body.classList.contains('product'));
};

/**
 * Let stylesheet display rules control layout (inline-block in full-width bars).
 * jQuery .show()/.hide() forces display:block/none inline and breaks tick-box alignment.
 */
var dafShowFilterRadioOption = function ($option) {
  if (!$option || !$option.length) {
    return;
  }
  $option.removeClass('empty daf-empty-hidden');
  // Clear important inline hide so stylesheet layout (e.g. inline_checkboxes) can apply again.
  $option.each(function () {
    this.style.removeProperty('display');
  });
};

var dafHideFilterRadioOption = function ($option) {
  if (!$option || !$option.length) {
    return;
  }
  $option.addClass('empty daf-empty-hidden');
  // Beat inline_checkboxes display:inline-block !important so hide-empty-on-load actually hides.
  $option.each(function () {
    this.style.setProperty('display', 'none', 'important');
  });
};

/**
 * True when this category option is an ancestor of a term present in scoped_cat_keys.
 * Parent rows (e.g. Waschmaschinen) are often missing from get_count keys because products
 * are assigned only to leaf categories — they must still be kept for collapsible UI + rollup.
 */
var dafCategoryOptionIsAncestorOfScoped = function ($option, $optionList, scopedCatKeys) {
  if (!$option || !$option.length || !scopedCatKeys || !scopedCatKeys.length) {
    return false;
  }
  var catId = $option.attr('data_cat_id');
  if (!catId) {
    return false;
  }
  var found = false;
  $optionList.find('.et_pb_contact_field_radio[data_parent_cat_id="' + catId + '"]').each(function () {
    var $child = jQuery(this);
    var childVal = $child.find('label.radio-label').attr('data-value');
    if (childVal && scopedCatKeys.indexOf(childVal) !== -1) {
      found = true;
      return false;
    }
    if (dafCategoryOptionIsAncestorOfScoped($child, $optionList, scopedCatKeys)) {
      found = true;
      return false;
    }
  });
  return found;
};

/**
 * Sum child radio-count values into collapsible parent category rows.
 */
var dafRollupCollapsibleCategoryCounts = function ($optionList, originShowCount) {
  if (!$optionList || !$optionList.length) {
    return;
  }
  $optionList.find('.is-collapsible').each(function () {
    var $parent = jQuery(this);
    var parentCatId = $parent.attr('data_cat_id');
    if (!parentCatId) {
      return;
    }
    var subOptionCounts = 0;
    var hasChildCount = false;
    $optionList.find('.et_pb_contact_field_radio[data_parent_cat_id="' + parentCatId + '"]').each(function () {
      if (jQuery(this).attr('data_cat_id') === parentCatId) {
        return;
      }
      var raw = jQuery(this).find('.radio-count').html();
      var c = parseInt(raw, 10);
      if (!isNaN(c)) {
        subOptionCounts += c;
        hasChildCount = true;
      }
    });
    if (!hasChildCount) {
      return;
    }
    if (originShowCount) {
      if ($parent.find('span.radio-count').length > 0) {
        $parent.find('span.radio-count').html(subOptionCounts);
      } else {
        $parent.append('<span class="radio-count">' + subOptionCounts + '</span>');
      }
    }
    if (subOptionCounts > 0) {
      dafShowFilterRadioOption($parent);
    }
  });
};

/**
 * After /get_count on related-product style pages, re-show facet options that belong to the loop pool.
 */
var dafRecoverFacetOptionsAfterCount = function (data, filterName, duplicateFilterCount, $optionList, originShowCount, isInitialLoad) {
  if (!isInitialLoad || !dafIsSingleProductMainArchiveContext() || !$optionList || !$optionList.length) {
    return;
  }

  var allCount = dafGetFilterCountValue(data, filterName, duplicateFilterCount, 'all');
  if (allCount === undefined || dafIsFilterCountEmptyValue(allCount)) {
    return;
  }

  var $module = $optionList.closest('.et_pb_de_mach_search_posts_item');
  if ($module.length && !$module.hasClass('conditional_hide')) {
    $module.show();
  }

  $optionList.find('span.et_pb_contact_field_radio').each(function () {
    var $radio = jQuery(this);
    var dataVal = $radio.find('label.radio-label').attr('data-value');
    if (!dataVal || dataVal === '' || dataVal === 'all') {
      return;
    }

    var countValue = dafGetFilterCountValue(data, filterName, duplicateFilterCount, dataVal);
    if (countValue === undefined || dafIsFilterCountEmptyValue(countValue)) {
      return;
    }

    $radio.removeClass('empty daf-empty-hidden');
    $radio.each(function () {
      this.style.removeProperty('display');
    });
    if (originShowCount) {
      if ($radio.find('span.radio-count').length > 0) {
        $radio.find('span.radio-count').html(countValue);
      } else {
        $radio.append('<span class="radio-count">' + countValue + '</span>');
      }
    }
  });
};

var dafPlaceholderPostTypes = ['auto-detect', 'autodetect', 'auto_detect', 'auto', 'detect', ''];

var dafIsPlaceholderPostType = function (postType) {
  if (postType === null || typeof postType === 'undefined') {
    return true;
  }

  var normalized = String(postType).trim().toLowerCase();
  return !normalized || dafPlaceholderPostTypes.indexOf(normalized) !== -1;
};

/**
 * Collect configured post types from Search Posts / Filter Posts when no archive loop query exists.
 */
var dafCollectSearchPostsPostTypes = function () {
  var collected = [];
  var addType = function (raw) {
    if (dafIsPlaceholderPostType(raw)) {
      return;
    }

    var value = String(raw).trim();
    if (value && collected.indexOf(value) === -1) {
      collected.push(value);
    }
  };

  var $filterRoot = jQuery('#divi_filter');
  if ($filterRoot.length) {
    addType($filterRoot.attr('data-filter-post-type'));
  }

  jQuery('.search_filter_cont[data-post-type]').each(function () {
    addType(jQuery(this).attr('data-post-type'));
  });

  return collected;
};

/**
 * Build a minimal baseline query for /get_count on Search Posts pages without an archive loop.
 */
var dafBuildSearchPostsBaselineCountQuery = function () {
  var postTypes = dafCollectSearchPostsPostTypes();
  if (!postTypes.length) {
    return null;
  }

  return JSON.stringify({
    post_type: postTypes.length === 1 ? postTypes[0] : postTypes
  });
};

/**
 * Defer get_count to divi-loop-filter.js only when there is no legacy main archive and D5 loop meta exists.
 */
var dafShouldDeferFilterCountsToLoopBuilder = function () {
  if (dafHasLegacyMainArchiveLoop()) {
    return false;
  }
  return !!document.getElementById('de-divi-loop-meta') && !!document.querySelector('[data-loop-id][data-post-id]');
};

/**
 * Whether a filter field value represents "no selection" (placeholder, All, etc.).
 */
var dafIsUnselectedFilterValue = function (rawValue) {
  var val = (rawValue === null || typeof rawValue === 'undefined') ? '' : String(rawValue).trim();
  return val === '' || val === '0' || val.toLowerCase() === 'all';
};

/**
 * True when zero-result /get_count left facet modules or options suppressed and need refresh.
 * Used with data-countself="none" so counts can recover after filtering without a full reset.
 */
var dafFilterFacetsNeedCountRecovery = function () {
  var $root = jQuery('#divi_filter');
  if (!$root.length) {
    return false;
  }

  var needsRecovery = false;

  $root.find('.et_pb_de_mach_search_posts_item.hide_module_for_empty').each(function () {
    var $item = jQuery(this);
    if ($item.hasClass('conditional_hide')) {
      return;
    }
    if (!$item.is(':visible') || $item.css('display') === 'none') {
      needsRecovery = true;
      return false;
    }
  });

  if (needsRecovery) {
    return true;
  }

  $root.find('.et_pb_contact_field[data-filter-count="on"] select').each(function () {
    var $select = jQuery(this);
    var $options = $select.find('option').filter(function () {
      var val = jQuery(this).val();
      return val !== '' && val !== 'all';
    });
    if (!$options.length) {
      return;
    }
    var enabledCount = $options.filter(function () {
      return !jQuery(this).prop('disabled') && jQuery(this).css('display') !== 'none';
    }).length;
    if (enabledCount === 0) {
      needsRecovery = true;
      return false;
    }
  });

  if (needsRecovery) {
    return true;
  }

  $root.find('.et_pb_contact_field_options_list[data-filter-count="on"]').each(function () {
    var $list = jQuery(this);
    var $radios = $list.find('span.et_pb_contact_field_radio').filter(function () {
      var val = jQuery(this).find('label.radio-label').attr('data-value');
      return val !== '' && val !== 'all' && typeof val !== 'undefined';
    });
    if (!$radios.length) {
      return;
    }
    if ($radios.filter(':not(.empty):visible').length === 0 && $radios.filter('.empty, .daf-empty-hidden').length > 0) {
      needsRecovery = true;
      return false;
    }
  });

  return needsRecovery;
};

/**
 * Find the primary select control for a filter slug.
 */
var dafGetFilterSelectBySlug = function (slug) {
  var $select = jQuery('.divi-acf[data-name="' + slug + '"]').filter('select').first();
  if (!$select.length) {
    $select = jQuery('.divi-filter-item[data-filter-option="' + slug + '"] select').first();
  }
  return $select;
};

/**
 * Filter Posts Item wrapper for a filter field (Divi 4/5 + Loop Builder markup).
 */
var dafGetFilterPostsItemModule = function ($filterItem) {
  return $filterItem.closest('.et_pb_de_mach_search_posts_item, .et_pb_de_mach_filter_posts, .de_ajax_filter_filter_posts_item');
};

/**
 * Whether "Show Filter Parameters" is enabled for a specific filter item module.
 */
var dafIsFilterParamDisplayEnabledForItem = function ($filterItem) {
  var $parent = dafGetFilterPostsItemModule($filterItem);
  if (!$parent.length) {
    return true;
  }
  return $parent.hasClass('filter_params');
};

/**
 * Whether any matching filter item for this slug should show parameter tags.
 */
var dafIsFilterParamDisplayEnabledForSlug = function (slug) {
  var $items = jQuery('.divi-filter-item[data-filter-option="' + slug + '"]');
  if (!$items.length) {
    $items = jQuery('.divi-filter-item[data-filter-name="' + slug + '"]');
  }
  if (!$items.length) {
    return true;
  }
  var enabled = false;
  $items.each(function () {
    if (dafIsFilterParamDisplayEnabledForItem(jQuery(this))) {
      enabled = true;
      return false;
    }
  });
  return enabled;
};

var DAF_ARCHIVE_LOOP_MODULE_SELECTOR = '.et_pb_db_filter_loop, .et_pb_db_shop_loop, .et_pb_de_mach_archive_loop, .de_ajax_filter_archive_loop';

/**
 * Read the custom filter parameter container selector from #divi_filter or ancestors.
 */
var dafGetFilterParamContainerAttr = function ($filterElement) {
  var customContainer = '';
  $filterElement.parents().each(function () {
    var containerAttr = jQuery(this).attr('data-filter-param-container');
    if (containerAttr && containerAttr.trim() !== '') {
      customContainer = containerAttr;
      return false;
    }
  });
  if (!customContainer || customContainer.trim() === '') {
    customContainer = $filterElement.attr('data-filter-param-container') || '';
  }
  return customContainer.trim();
};

/**
 * Read the filter parameter location mode from #divi_filter.
 */
var dafGetFilterParamLocationAttr = function ($filterElement) {
  var location = $filterElement.attr('data-filter-param-location') || 'auto';
  if (['auto', 'above_loop', 'under_filter', 'custom'].indexOf(location) === -1) {
    location = 'auto';
  }
  return location;
};

/**
 * Find the archive/machine loop filter parameter tags container when present.
 */
var dafFindArchiveLoopFilterParamTags = function () {
  var $archiveModule = jQuery(DAF_ARCHIVE_LOOP_MODULE_SELECTOR).first();
  if ($archiveModule.length > 0) {
    var $archiveTags = $archiveModule.find('.filter-param-tags').first();
    if ($archiveTags.length) {
      return $archiveTags;
    }
  }

  var $archiveTagsOutsideFilter = jQuery('.filter-param-tags').filter(function () {
    var $el = jQuery(this);
    return !$el.closest('#divi_filter').length && $el.closest(DAF_ARCHIVE_LOOP_MODULE_SELECTOR).length > 0;
  }).first();
  if ($archiveTagsOutsideFilter.length) {
    return $archiveTagsOutsideFilter;
  }

  var $filteredPostsCont = jQuery('.filtered-posts-cont').first();
  if ($filteredPostsCont.length > 0 && $filteredPostsCont.find('.divi-filter-archive-loop, .de_ajax_filter_archive_loop').length > 0) {
    var $siblingTags = $filteredPostsCont.siblings('.filter-param-tags').first();
    if ($siblingTags.length) {
      return $siblingTags;
    }
    $siblingTags = $filteredPostsCont.parent().children('.filter-param-tags').first();
    if ($siblingTags.length) {
      return $siblingTags;
    }
  }

  return jQuery();
};

/**
 * Resolve the effective placement mode for filter parameter tags.
 */
var dafResolveFilterParamLocationMode = function ($filterElement) {
  if (!$filterElement || !$filterElement.length) {
    return 'under_filter';
  }

  var location = dafGetFilterParamLocationAttr($filterElement);
  var customContainer = dafGetFilterParamContainerAttr($filterElement);

  if (location === 'auto' && customContainer !== '') {
    return 'custom';
  }

  if (location !== 'auto') {
    return location;
  }

  if (dafShouldDeferFilterCountsToLoopBuilder()) {
    return 'under_filter';
  }

  if (dafFindArchiveLoopFilterParamTags().length > 0) {
    return 'above_loop';
  }

  return 'under_filter';
};

var dafResolveUnderFilterParamTagsContainer = function ($filterElement) {
  var $filterTags = $filterElement.find('.filter-param-tags').first();
  if ($filterTags.length) {
    return $filterTags;
  }
  return jQuery('<div class="filter-param-tags"></div>').appendTo($filterElement);
};

var dafResolveCustomFilterParamTagsContainer = function (customContainer) {
  if (!customContainer || customContainer.trim() === '') {
    return jQuery();
  }
  var $customContainer = jQuery(customContainer.trim());
  if ($customContainer.length === 0) {
    return jQuery();
  }
  var $customTags = $customContainer.find('.filter-param-tags');
  if ($customTags.length === 0) {
    $customTags = jQuery('<div class="filter-param-tags"></div>');
    $customContainer.append($customTags);
  }
  return $customTags.eq(0);
};

/**
 * Resolve the DOM container for filter parameter tags.
 */
var dafResolveFilterParamTagsContainer = function () {
  var $filterElement = jQuery('#divi_filter');
  if (!$filterElement.length) {
    return jQuery();
  }

  var mode = dafResolveFilterParamLocationMode($filterElement);

  if (mode === 'custom') {
    var $customTags = dafResolveCustomFilterParamTagsContainer(dafGetFilterParamContainerAttr($filterElement));
    if ($customTags.length) {
      return $customTags;
    }
    mode = 'under_filter';
  }

  if (mode === 'above_loop') {
    var $archiveTags = dafFindArchiveLoopFilterParamTags();
    if ($archiveTags.length) {
      return $archiveTags;
    }
    return dafResolveUnderFilterParamTagsContainer($filterElement);
  }

  return dafResolveUnderFilterParamTagsContainer($filterElement);
};

/**
 * Find filter item containers for a slug (select/radio use data-filter-option on the item;
 * Divi 5 text search keeps it on the inner .divi-acf input).
 */
var dafFindFilterItemsBySlug = function (slug) {
  var selector = '.divi-filter-item[data-filter-option="' + slug + '"]';
  var $items = jQuery(selector);
  if (!$items.length) {
    $items = jQuery('.divi-filter-item').filter(function () {
      return jQuery(this).find('.divi-acf[data-filter-option="' + slug + '"], .divi-acf[data-name="' + slug + '"]').length > 0;
    });
  }
  if (!$items.length) {
    $items = jQuery('.divi-acf[data-filter-option="' + slug + '"].divi-filter-item');
  }
  return $items;
};

if (typeof window !== 'undefined') {
  window.dafResolveFilterParamTagsContainer = dafResolveFilterParamTagsContainer;
  window.dafResolveFilterParamLocationMode = dafResolveFilterParamLocationMode;
  window.dafGetFilterParamContainerAttr = dafGetFilterParamContainerAttr;
  window.dafFindArchiveLoopFilterParamTags = dafFindArchiveLoopFilterParamTags;
  window.dafFindFilterItemsBySlug = dafFindFilterItemsBySlug;
}

var dafLooksLikeQueryJson = function(queryJson) {
  if (!queryJson || typeof queryJson !== 'string') {
    return false;
  }

  try {
    var parsed = JSON.parse(queryJson);
    if (!parsed || typeof parsed !== 'object') {
      return false;
    }

    return !!(
      parsed.post_type ||
      parsed.tax_query ||
      parsed.meta_query ||
      parsed.category_name ||
      parsed.tag ||
      parsed.taxonomy ||
      parsed.term
    );
  } catch (e) {
    return false;
  }
};

var dafRememberOriginalQuery = function($loopModule, queryJson) {
  if (!queryJson || typeof queryJson !== 'string') {
    return;
  }

  var normalized = dafNormalizePostTypeQueryJson(queryJson);
  var loopKey = dafGetLoopQueryStoreKey($loopModule);
  window.dafOriginalQueryStore[loopKey] = normalized;
  $loopModule.attr('data-original-filter-var', normalized);
};

var dafGetOriginalQuery = function($loopModule) {
  if (!$loopModule || !$loopModule.length) {
    return null;
  }

  var loopKey = dafGetLoopQueryStoreKey($loopModule);
  var fromStore = window.dafOriginalQueryStore[loopKey];
  if (dafLooksLikeQueryJson(fromStore)) {
    $loopModule.attr('data-original-filter-var', fromStore);
    return fromStore;
  }

  var fromAttr = $loopModule.attr('data-original-filter-var');
  if (dafLooksLikeQueryJson(fromAttr)) {
    window.dafOriginalQueryStore[loopKey] = fromAttr;
    return fromAttr;
  }

  var loopVar = $loopModule.attr('data-loop-var');
  if (dafLooksLikeQueryJson(loopVar)) {
    dafRememberOriginalQuery($loopModule, loopVar);
    return $loopModule.attr('data-original-filter-var');
  }

  var filterVar = $loopModule.attr('data-filter-var');
  if (dafLooksLikeQueryJson(filterVar)) {
    dafRememberOriginalQuery($loopModule, filterVar);
    return $loopModule.attr('data-original-filter-var');
  }

  return null;
};

var dafMetaQueryHasStockClause = function(metaQuery) {
  if (!metaQuery || typeof metaQuery !== 'object') {
    return false;
  }
  var stack = [metaQuery];
  while (stack.length) {
    var mq = stack.pop();
    if (!mq || typeof mq !== 'object') {
      continue;
    }
    for (var k in mq) {
      if (!Object.prototype.hasOwnProperty.call(mq, k) || k === 'relation') {
        continue;
      }
      var clause = mq[k];
      if (!clause || typeof clause !== 'object') {
        continue;
      }
      if (clause.key === '_stock_status') {
        return true;
      }
      if (Object.prototype.toString.call(clause) === '[object Object]' && !Array.isArray(clause)) {
        stack.push(clause);
      }
    }
  }
  return false;
};

var dafCloneJsonSafe = function(obj) {
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch (e) {
    return null;
  }
};

var dafAttrTruthy = function(val) {
  if (val === undefined || val === null || val === '') {
    return false;
  }
  var s = String(val).toLowerCase();
  return s === 'on' || s === 'true' || s === '1' || s === 'yes';
};

var dafEnrichLoopVarJson = function(loopVarJson, $loopModule) {
  if (!loopVarJson || typeof loopVarJson !== 'string') {
    return loopVarJson;
  }
  try {
    var loopObj = JSON.parse(loopVarJson);
    if (!loopObj || typeof loopObj !== 'object') {
      return loopVarJson;
    }
    if (!loopObj.on_sale_toggle && $loopModule && $loopModule.length) {
      var attrOnSale = $loopModule.attr('data-on-sale-toggle');
      if (dafAttrTruthy(attrOnSale)) {
        loopObj.on_sale_toggle = 'on';
      }
    }
    return JSON.stringify(loopObj);
  } catch (e) {
    return loopVarJson;
  }
};

/**
 * Divi 5 Archive Loop emits data-loop-var with post_type (template baseline) but omits module
 * constraints that exist on data-filter-var. On reset we prefer data-loop-var for paging/post__in
 * reasons — merge those constraints back in so counts and results match first paint.
 *
 * WooCommerce "In stock" is often encoded as meta_query (_stock_status) rather than stock_status.
 */
var dafMergeResetLoopQueryJson = function(resetLoopJson, baselineJson, $loopModule) {
  if (!resetLoopJson || typeof resetLoopJson !== 'string') {
    return baselineJson || resetLoopJson;
  }

  var baseObj = null;
  try {
    baseObj = baselineJson ? JSON.parse(baselineJson) : null;
  } catch (e) {
    baseObj = null;
  }

  var loopObj = null;
  try {
    loopObj = JSON.parse(resetLoopJson);
  } catch (e) {
    return resetLoopJson;
  }

  if (!loopObj || typeof loopObj !== 'object') {
    return resetLoopJson;
  }

  if (baseObj && typeof baseObj === 'object' && baseObj.stock_status && !loopObj.stock_status) {
    loopObj.stock_status = baseObj.stock_status;
  }

  if (!loopObj.stock_status && $loopModule && $loopModule.length) {
    var attrStock = $loopModule.attr('data-stock_status');
    if (attrStock) {
      loopObj.stock_status = attrStock;
    }
  }

  if (baseObj && typeof baseObj === 'object' && baseObj.on_sale_toggle && !loopObj.on_sale_toggle) {
    loopObj.on_sale_toggle = baseObj.on_sale_toggle;
  }

  if (!loopObj.on_sale_toggle && $loopModule && $loopModule.length) {
    var attrOnSale = $loopModule.attr('data-on-sale-toggle');
    if (dafAttrTruthy(attrOnSale)) {
      loopObj.on_sale_toggle = 'on';
    }
  }

  if (baseObj && typeof baseObj === 'object') {
    var baseHasStockMeta = dafMetaQueryHasStockClause(baseObj.meta_query);
    var loopHasStockMeta = dafMetaQueryHasStockClause(loopObj.meta_query);
    if (baseHasStockMeta && !loopHasStockMeta) {
      if (!loopObj.meta_query || typeof loopObj.meta_query !== 'object') {
        var clonedMq = dafCloneJsonSafe(baseObj.meta_query);
        if (clonedMq) {
          loopObj.meta_query = clonedMq;
        }
      } else {
        var destMq = loopObj.meta_query;
        var baseMq = baseObj.meta_query;
        var nextIdx = 0;
        var dk;
        for (dk in destMq) {
          if (Object.prototype.hasOwnProperty.call(destMq, dk) && /^\d+$/.test(dk)) {
            var num = parseInt(dk, 10);
            if (num >= nextIdx) {
              nextIdx = num + 1;
            }
          }
        }
        for (var bk in baseMq) {
          if (!Object.prototype.hasOwnProperty.call(baseMq, bk) || bk === 'relation') {
            continue;
          }
          var clause = baseMq[bk];
          if (clause && typeof clause === 'object' && clause.key === '_stock_status') {
            var cpy = dafCloneJsonSafe(clause);
            if (cpy) {
              destMq[String(nextIdx)] = cpy;
              nextIdx++;
            }
          }
        }
        if (typeof destMq.relation === 'undefined' && typeof baseMq.relation === 'string') {
          destMq.relation = baseMq.relation;
        }
      }
    }
  }

  return JSON.stringify(loopObj);
};

/**
 * Remove encoded filter constraints from a baseline query before /get_count.
 * URL-synced meta_query (e.g. price range) can remain in client snapshots after reset
 * even though the filter REST handler already cleared constraints server-side.
 * Archive Loop include/exclude tax_query clauses are kept so facet counts stay scoped
 * to the loop baseline (SUP-25964 / SUP-26037).
 */
var dafStripEncodedFilterConstraintsForBaselineCount = function(queryJson) {
  if (!dafLooksLikeQueryJson(queryJson)) {
    return queryJson;
  }

  try {
    var obj = JSON.parse(queryJson);
    if (!obj || typeof obj !== 'object') {
      return queryJson;
    }

    delete obj.meta_query;
    delete obj.product_price;
    delete obj.post__in;
    delete obj.post__not_in;
    delete obj.post_name__in;
    delete obj.s;
    delete obj.search_terms;
    delete obj.search_terms_count;
    delete obj.search_orderby_title;
    delete obj.offset;
    obj.paged = 1;

    if (obj.orderby === 'post__in') {
      delete obj.orderby;
    }

    delete obj.taxonomy;
    delete obj.term;
    delete obj.term_id;
    delete obj.cat;
    delete obj.category_name;
    delete obj.tag;
    delete obj.tag_id;
    delete obj.product_cat;

    return JSON.stringify(obj);
  } catch (e) {
    return queryJson;
  }
};

var dafRememberInitialPostIds = function($loopModule) {
  if (!$loopModule || !$loopModule.length) {
    return '';
  }

  var loopKey = dafGetLoopQueryStoreKey($loopModule);
  if (window.dafInitialPostIdsStore[loopKey]) {
    return window.dafInitialPostIdsStore[loopKey];
  }

  var hiddenCsv = jQuery('.daf_filter_post_ids').val();
  if (hiddenCsv && String(hiddenCsv).trim() !== '') {
    window.dafInitialPostIdsStore[loopKey] = String(hiddenCsv).trim();
    return window.dafInitialPostIdsStore[loopKey];
  }

  var ids = [];
  $loopModule.find('.grid-col.dmach-grid-item[data-id], .dmach-grid-item[data-id], li.product[data-id]').each(function() {
    var rawId = jQuery(this).attr('data-id');
    var num = parseInt(rawId, 10);
    if (!isNaN(num) && num > 0) {
      ids.push(String(num));
    }
  });

  var unique = ids.filter(function(id, idx) {
    return ids.indexOf(id) === idx;
  });

  if (unique.length > 0) {
    window.dafInitialPostIdsStore[loopKey] = unique.join(',');
    return window.dafInitialPostIdsStore[loopKey];
  }

  return '';
};

var dafGetVisiblePostIds = function($loopModule) {
  if (!$loopModule || !$loopModule.length) {
    return [];
  }

  var ids = [];
  $loopModule.find('.grid-col.dmach-grid-item[data-id], .dmach-grid-item[data-id], li.product[data-id]').each(function() {
    var rawId = jQuery(this).attr('data-id');
    var num = parseInt(rawId, 10);
    if (!isNaN(num) && num > 0) {
      ids.push(num);
    }
  });

  return ids;
};
// Expose for loadmore (separate bundle) so first Load More can seed exclude_posts.
window.dafGetVisiblePostIds = dafGetVisiblePostIds;

var dafSummarizeQueryForDebug = function(queryJson) {
  if (!queryJson || typeof queryJson !== 'string') {
    return { has_query: false };
  }

  try {
    var parsed = JSON.parse(queryJson);
    return {
      has_query: true,
      post_type: parsed.post_type || null,
      orderby: parsed.orderby || null,
      order: parsed.order || null,
      paged: parsed.paged || null,
      posts_per_page: parsed.posts_per_page || null,
      post__in_count: Array.isArray(parsed.post__in) ? parsed.post__in.length : null,
      post__in_sample: Array.isArray(parsed.post__in) ? parsed.post__in.slice(0, 10) : null,
      has_tax_query: !!parsed.tax_query,
      has_meta_query: !!parsed.meta_query
    };
  } catch (e) {
    return { has_query: false, parse_error: e.message };
  }
};

var dafLogPerf = function(label, startTime, data) {
  if (!dafDebug) return;
  var duration = performance.now() - startTime;
  var durationSec = (duration / 1000).toFixed(2);
  var durationStr = duration >= 1000 ? durationSec + 's' : duration.toFixed(0) + 'ms';
  // Only include data if it's provided and not empty
  var logData = (data && data !== '') ? data : '';
  dafLog('perf', 'timing', label + ':', durationStr, logData);
};

var dafFormatTime = function(ms) {
  if (!ms || ms === 0) return '0ms';
  if (ms < 1000) return ms.toFixed(0) + 'ms';
  return (ms / 1000).toFixed(2) + 's';
};

var dafLogPerformanceSummary = function(perf, type) {
  if (!dafDebug || !perf) return;
  
  console.log('[DAF][Performance] Server Performance Breakdown:');
  
  if (type === 'filter') {
    if (perf.total_time_ms) {
      console.log('  Filter Total: ' + dafFormatTime(perf.total_time_ms));
    }
    if (perf.wp_query_ms) {
      console.log('  Database Query: ' + dafFormatTime(perf.wp_query_ms));
    }
    if (perf.before_shop_loop_ms) {
      console.log('  Before Shop Loop: ' + dafFormatTime(perf.before_shop_loop_ms));
    }
    if (perf.layout_render_total_ms) {
      console.log('  Loop Template: ' + dafFormatTime(perf.layout_render_total_ms));
      if (perf.layout_render_post_count !== undefined) {
        console.log('    Posts rendered: ' + perf.layout_render_post_count);
        if (perf.layout_render_times_captured !== undefined) {
          console.log('    Per-post timing captured: ' + perf.layout_render_times_captured + ' of ' + perf.layout_render_post_count);
        }
        if (perf.layout_render_avg_ms !== undefined) {
          console.log('    Avg per post: ' + dafFormatTime(perf.layout_render_avg_ms));
        }
        if (perf.layout_render_min_ms !== undefined && perf.layout_render_max_ms !== undefined) {
          console.log('    Range: ' + dafFormatTime(perf.layout_render_min_ms) + ' - ' + dafFormatTime(perf.layout_render_max_ms));
        }
        if (perf.layout_render_sample && perf.layout_render_sample.length > 0) {
          console.log('    Sample times: ' + perf.layout_render_sample.map(function(t) { return dafFormatTime(t); }).join(', '));
        }
        if (perf.layout_render_note) {
          console.log('    Note: ' + perf.layout_render_note);
        }
      }
    }
    if (perf.after_shop_loop_ms) {
      console.log('  After Shop Loop: ' + dafFormatTime(perf.after_shop_loop_ms));
    }
    if (perf.css_generation_ms) {
      console.log('  CSS Generation: ' + dafFormatTime(perf.css_generation_ms));
    }
    if (perf.filters_html_ms) {
      console.log('  Filters HTML: ' + dafFormatTime(perf.filters_html_ms));
    }
    if (perf.response_prep_ms) {
      console.log('  Response Prep Total: ' + dafFormatTime(perf.response_prep_ms));
    }
    if (perf.response_assembly_ms) {
      console.log('  Response Assembly: ' + dafFormatTime(perf.response_assembly_ms));
    }
  } else if (type === 'get_count') {
    if (perf.total_time_ms) {
      console.log('  Get Count Total: ' + dafFormatTime(perf.total_time_ms));
    }
    if (perf.wp_query_ms) {
      console.log('  Database Query: ' + dafFormatTime(perf.wp_query_ms));
    }
    if (perf.cache_check_ms) {
      console.log('  Cache Check: ' + dafFormatTime(perf.cache_check_ms));
    }
    if (perf.parse_input_ms) {
      console.log('  Parse Input: ' + dafFormatTime(perf.parse_input_ms));
    }
  }
};

var dafLogEnv = function() {
  if (!dafDebug) return;
  var env = {
    sessionId: dafSessionId,
    url: window.location.href,
    userAgent: navigator.userAgent,
    timestamp: new Date().toISOString(),
    screenSize: window.innerWidth + 'x' + window.innerHeight,
    dafVersion: typeof filter_ajax_object !== 'undefined' ? filter_ajax_object.version : 'unknown'
  };
  dafLog('info', 'environment', 'Session started:', env);
  return env;
};

if (typeof window !== 'undefined') {
  window.dafDebugOn = function() { 
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('daf_debug', '1'); 
      dafDebug = true;
      // Also set cookie for server-side debug logging
      document.cookie = "daf_debug=true; path=/";
      console.log('DAF debug mode enabled. Reload the page to see debug output.');
      console.log('Server-side debug logging also enabled via cookie.');
      dafLogEnv();
    }
  };
  
  window.dafDebugOff = function() { 
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('daf_debug'); 
      dafDebug = false;
      // Also remove cookie
      document.cookie = "daf_debug=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC";
      console.log('DAF debug mode disabled.');
    }
  };
  
  window.dafDebugSet = function(config) {
    if (config.levels) dafDebugConfig.enabledLevels = config.levels;
    if (config.maxEntries) dafDebugMaxEntries = config.maxEntries;
    console.log('DAF debug config updated:', dafDebugConfig);
  };
  
  window.dafDumpDebug = function() {
    return JSON.stringify({
      session: dafSessionId,
      entries: dafDebugBuffer,
      config: dafDebugConfig
    }, null, 2);
  };
  
  window.dafCopyDebug = function() {
    var dump = window.dafDumpDebug();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(dump).then(function() {
        console.log('Debug log copied to clipboard (' + dafDebugBuffer.length + ' entries)');
      }).catch(function(err) {
        console.error('Failed to copy debug log:', err);
      });
    } else {
      console.log('Clipboard API not available. Use dafDumpDebug() to get the log.');
    }
  };
  
  window.dafDebugMark = function(label) {
    dafLog('info', 'marker', '=== ' + label + ' ===');
  };
  
  window.dafClearDebug = function() {
    dafDebugBuffer = [];
    console.log('Debug buffer cleared');
  };
  
  // True when the filter module updates on each change (sync); false when it uses a submit button.
  window.dafIsDateFilterOnChange = function($el) {
    if (!$el || !$el.length || typeof $el.closest !== 'function') return false;
    var $module = $el.closest('.divi_filter_module');
    return $module.length > 0 && $module.hasClass('sync_filter_item');
  };

  // Force a filter run from datepicker callback, bypassing one-time "show" suppression.
  // Only use for date-driven triggers; for "on submit" the button runs the filter.
  window.dafForceFilterRun = function(reason) {
    dafBypassDateSuppressOnce = true;
    dafSuppressNextFilterRun = false;
    if (typeof divi_find_filters_to_filter === 'function') {
      divi_find_filters_to_filter();
    }
  };
}

if (dafDebug) {
  jQuery(document).ready(function() {
    dafLogEnv();
  });
}

jQuery(document).ready(function ($) {
    const wrappers = document.querySelectorAll('.custom-excerpt-wrapper');
    if (wrappers) {
        wrappers.forEach(wrapper => {
            const excerpt = wrapper.querySelector('.custom-excerpt');
            const toggle = wrapper.querySelector('.custom-excerpt-toggle');
            if (toggle) {
                toggle.addEventListener('click', () => {
                  const test = wrapper.nextElementSibling?.classList.contains('custom-full-excerpt-wrapper') 
                          ? wrapper.nextElementSibling 
                          : null;
                          if (test) {
                              wrapper.style.display = 'none';
                              test.style.display = 'block';
                          }
                });
            }
        });
    }
});


jQuery(document).ready(function ($) {
    // for each .divi-filter-archive-loop.masonry
    // Only initialize Macy if it's available (prevents errors in editor where Macy might not be loaded)
    if (typeof Macy !== 'undefined') {
      jQuery('.grid-layout-masonry').each(function () {
        var masonry_data = jQuery(this).find('.divi-filter-archive-loop.masonry');
        if(masonry_data.length){
        var gutter_row_column = parseInt(masonry_data.attr('data-masonry-row-column'), 10) || 0,
            gutter_row_gap = parseInt(masonry_data.attr('data-masonry-row-gap'), 10) || 0,
            columns_desktop = parseInt(masonry_data.attr('data-masonry-columns-desktop'), 10) || 3,
            columns_tablet = parseInt(masonry_data.attr('data-masonry-columns-tablet'), 10) || 2,
            columns_mobile = parseInt(masonry_data.attr('data-masonry-columns-mobile'), 10) || 1;

        // Use specific DOM element to support multiple masonry modules on same page
        var containerElement = masonry_data.find('.divi-filter-loop-container .grid-posts.loop-grid')[0];
        if (!containerElement) {
          return;
        }

        var macyInstance = Macy({
          container: containerElement,
          trueOrder: false,
          waitForImages: true,
          margin: {
            x: gutter_row_column,
            y: gutter_row_gap
          },
          columns: columns_desktop,
          breakAt: {
            1200: columns_desktop,
            980: columns_tablet,
            767: columns_mobile
          }
        });

        // Store Macy instance on the container element for future access
        jQuery(containerElement).data('macy-instance', macyInstance);

        macyInstance.runOnImageLoad(function () {
          macyInstance.recalculate(true);
        }, true);
        }
      });
    }
    // if click on .divi-engine-grid-list-view-switcher button 
    $(document).on('touchstart click', ".divi-engine-grid-list-view-switcher button", function (event) {
      // prevent default action
      event.preventDefault();
      // get the current view
      var current_view = $(this).attr("data-grid-list-type");
      // get the cookie time data attribute data-cookie-time
      var cookie_time = parseInt($(this).closest('.divi-engine-grid-list-view-switcher').attr("data-cookie-time"));

      // toggle active class and remove from other buttons in .divi-engine-grid-list-view-switcher
      $(this).addClass("active").siblings().removeClass("active");
      // if current view is grid
      if (current_view === "grid") {
          // remove class list-view from closest grid-layout-grid_list
          $(this).closest(".grid-layout-grid_list").removeClass("de-list-view");
          // add class grid-view to body
          $(this).closest(".grid-layout-grid_list").addClass("de-grid-view");

          // if cookie_time = 0 set a session cookie 
          if (cookie_time === 0) {
            document.cookie = 'divi_engine_grid_list_view=grid;path=/'; 
          } else {
            // set cookie
            Cookies.set('divi_engine_grid_list_view', 'grid', { expires: cookie_time });
          }
      }
      // if current view is list
      if (current_view === "list") {
          // remove class grid-view from body
          $(this).closest(".grid-layout-grid_list").removeClass("de-grid-view");
          // add class list-view to body
          $(this).closest(".grid-layout-grid_list").addClass("de-list-view");

          // if cookie_time = 0 set a session cookie 
          if (cookie_time === 0) {
            document.cookie = 'divi_engine_grid_list_view=list;path=/'; 
          } else {
            // set cookie
            Cookies.set('divi_engine_grid_list_view', 'list', { expires: cookie_time });
          }
      }
  });

  // Initialize shared filter UI components (toggle, collapsible, mobile, slide, show more/less, etc.)
  initAllFilterUI({
    onDeselectRadio: function() {
      divi_find_filters_to_filter();
    }
  });

  function dafPatchDatePickerInstance($input) {
    if (!$input || !$input.length) {
      return;
    }
    var picker = $input.data('daterangepicker');
    if (!picker || picker.__dafApplyPatched) {
      return;
    }
    if (typeof picker.clickApply !== 'function') {
      return;
    }

    var originalClickApply = picker.clickApply;
    picker.clickApply = function(event) {
      try {
        return originalClickApply.call(this, event);
      } catch (err) {
        // If third-party apply/change handlers throw, recover and still apply DAF filtering.
        var dateFormat = ($input.attr('data-date_format') || $input.attr('data-format') || 'MM/DD/YYYY').toString();
        var fieldType = ($input.attr('data-field_type') || '').toString();
        var startDate = this.startDate && this.startDate.format ? this.startDate.format(dateFormat) : '';
        var endDate = this.endDate && this.endDate.format ? this.endDate.format(dateFormat) : '';

        if (startDate !== '') {
          $input.attr('data-start_date', startDate);
        }
        if (endDate !== '') {
          $input.attr('data-end_date', endDate);
        }
        if (startDate !== '' && endDate !== '') {
          if (fieldType === 'range') {
            $input.val(startDate + ' - ' + endDate);
          } else {
            $input.val(startDate);
          }
        }

        var shouldForce = false;
        if (fieldType === 'range') {
          shouldForce = (startDate !== '' && endDate !== '' && startDate !== endDate);
        } else {
          shouldForce = (startDate !== '');
        }

        try {
          if (typeof this.hide === 'function') {
            this.hide();
          }
        } catch (hideErr) {
          // no-op
        }

        if (shouldForce && typeof window.dafForceFilterRun === 'function' && typeof window.dafIsDateFilterOnChange === 'function' && window.dafIsDateFilterOnChange($input)) {
          window.dafForceFilterRun('clickApply-error-recovered');
        }
      }
    };

    picker.__dafApplyPatched = true;
  }

  function dafPatchAllDatePickers() {
    jQuery('#divi_filter input.js-datepicker, #dmach-search-form input.js-datepicker').each(function() {
      dafPatchDatePickerInstance(jQuery(this));
    });
  }

  // Patch now and again on next tick to catch late initializations.
  dafPatchAllDatePickers();
  setTimeout(dafPatchAllDatePickers, 0);
  setTimeout(dafPatchAllDatePickers, 300);

  jQuery(document).on(
    'show.daterangepicker.daf apply.daterangepicker.daf hide.daterangepicker.daf cancel.daterangepicker.daf change.daf input.daf',
    '#divi_filter input.js-datepicker, #dmach-search-form input.js-datepicker',
    function(event, picker) {
      var $input = jQuery(this);
      dafPatchDatePickerInstance($input);
      var onChange = typeof window.dafIsDateFilterOnChange === 'function' && window.dafIsDateFilterOnChange($input);
      if (event.type === 'show') {
        // Only suppress/arm when filter is "on change"; for "on submit" we never trigger from date.
        if (onChange) {
          dafSuppressNextFilterRun = true;
          dafActiveDateInput = $input;
          dafDateFallbackArmed = true;
        } else {
          dafActiveDateInput = null;
          dafDateFallbackArmed = false;
        }
      } else if (event.type === 'apply' || event.type === 'hide' || event.type === 'cancel') {
        dafSuppressNextFilterRun = false;
        dafDateFallbackArmed = false;
        if (event.type === 'hide' || event.type === 'cancel') {
          dafActiveDateInput = null;
        }
        if (event.type === 'apply') {
          show_hide_reset();
        }
      }
    }
  );

  // Fallback path when apply/change handlers are broken by third-party JS.
  // We detect completed range selection directly from daterangepicker state.
  jQuery(document).on('click.daf', '.daterangepicker td.available', function() {
    if (!dafDateFallbackArmed || !dafActiveDateInput || !dafActiveDateInput.length) {
      return;
    }

    setTimeout(function() {
      if (!dafDateFallbackArmed || !dafActiveDateInput || !dafActiveDateInput.length) {
        return;
      }

      var $input = dafActiveDateInput;
      var picker = $input.data('daterangepicker');
      if (!picker || !picker.startDate || !picker.endDate) {
        return;
      }

      var fieldType = ($input.attr('data-field_type') || '').toString();
      var startYmd = picker.startDate.format('YYYYMMDD');
      var endYmd = picker.endDate.format('YYYYMMDD');
      var rangeComplete = (fieldType === 'range' && startYmd !== endYmd);
      var singleComplete = (fieldType !== 'range' && startYmd !== '');

      if (rangeComplete || singleComplete) {
        dafDateFallbackArmed = false;
        if (typeof window.dafForceFilterRun === 'function' && typeof window.dafIsDateFilterOnChange === 'function' && window.dafIsDateFilterOnChange($input)) {
          window.dafForceFilterRun('calendar-click-fallback');
        }
      }
    }, 0);
  });

  // Native capture-phase fallback.
  // Runs before third-party bubble handlers that may throw and break the normal apply chain.
  if (!window.__dafDateNativeCaptureBound) {
    document.addEventListener('change', function(event) {
      var target = event.target;
      if (!target || !target.matches) {
        return;
      }
      if (!target.matches('#divi_filter input.js-datepicker, #dmach-search-form input.js-datepicker')) {
        return;
      }

      var $input = jQuery(target);
      var fieldType = ($input.attr('data-field_type') || '').toString();
      var dateFormat = ($input.attr('data-date_format') || $input.attr('data-format') || 'MM/DD/YYYY').toString();
      var startDate = ($input.attr('data-start_date') || '').toString().trim();
      var endDate = ($input.attr('data-end_date') || '').toString().trim();
      var picker = $input.data('daterangepicker');

      // If custom handlers prevented our date attrs from being set, derive them from picker state.
      if ((!startDate || !endDate || startDate === endDate) && picker && picker.startDate && picker.endDate) {
        var pickerStart = picker.startDate.format(dateFormat);
        var pickerEnd = picker.endDate.format(dateFormat);
        $input.attr('data-start_date', pickerStart);
        $input.attr('data-end_date', pickerEnd);
        startDate = pickerStart;
        endDate = pickerEnd;
      }

      var shouldForce = false;
      if (fieldType === 'range') {
        shouldForce = (startDate !== '' && endDate !== '' && startDate !== endDate);
      } else {
        shouldForce = (startDate !== '');
      }

      if (shouldForce && typeof window.dafForceFilterRun === 'function' && typeof window.dafIsDateFilterOnChange === 'function' && window.dafIsDateFilterOnChange($input)) {
        window.dafForceFilterRun('native-change-capture');
      }
    }, true);
    window.__dafDateNativeCaptureBound = true;
  }

  $('.divi-checkboxmulti .option-all').change(function(){
    if ( $(this).is(':checked') ) {
      $(this).closest('.divi-checkboxmulti').find('.et_pb_contact_field_radio input').not($(this)).prop('checked', false);
      // get data-name attribute value
        var filter_name = $(this).attr('data-name');
        // remove all filter-param-item with data-name attribute value
        $('.filter-param-item[data-filter="' + filter_name + '"]').remove();
        // Trigger filter update to show all posts when "all" is selected
        divi_find_filters_to_filter();
    }
  });

  $('.divi-checkboxmulti .et_pb_contact_field_radio input[type="checkbox"]').change(function(){
    // if current element doesn't have option-all class and is checked then uncheck option-all
    if ( ! $(this).hasClass('option-all') && $(this).is(':checked') ) {
        $(this).closest('.divi-checkboxmulti').find('.option-all').prop('checked', false);
    }
  });

  // Explicit Search trigger for "update on button click" mode.
  // This avoids accidental arming from non-submit clicks.
  jQuery(document).on(
    'click',
    '#divi_filter_button, #divi_filter .et_pb_contact_submit, #dmach-search-form .et_pb_contact_submit, #divi_filter button[type="submit"], #dmach-search-form button[type="submit"], #divi_filter input[type="submit"], #dmach-search-form input[type="submit"], #divi_filter a.et_pb_contact_submit, #dmach-search-form a.et_pb_contact_submit, #divi_filter .search_filter_submit, #dmach-search-form .search_filter_submit',
    function (event) {
      var $btn = jQuery(event.currentTarget);
      if ($btn.hasClass('reset-filters')) {
        return;
      }
      var $module = $btn.closest('.et_pb_de_mach_filter_posts, .divi_filter_module');
      var isButtonMode = $module.hasClass('updatetype-update_button') || jQuery('#divi_filter').hasClass('updatetype-update_button');
      if (!isButtonMode) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      dafExplicitSearchClickAt = Date.now();
      dafMarkSubmitTrigger('explicit-search-click', event);
      divi_find_filters_to_filter(null, { forceSubmit: true, triggerElement: event.currentTarget });
    }
  );

  jQuery(document).on('submit', '#divi_filter, #dmach-search-form, #divi_filter form, #dmach-search-form form', function (event) {
    var $form = jQuery(event.currentTarget);
    var $module = $form.closest('.et_pb_de_mach_filter_posts, .divi_filter_module');
    var isButtonMode = $module.hasClass('updatetype-update_button') || jQuery('#divi_filter').hasClass('updatetype-update_button');
    if (!isButtonMode) {
      return;
    }
    if (
      dafExplicitSearchClickAt > 0 &&
      (Date.now() - dafExplicitSearchClickAt) < DAF_EXPLICIT_SEARCH_CLICK_DEDUPE_MS
    ) {
      event.preventDefault();
      event.stopPropagation();
      dafLog('state', 'submit-hook', 'Skipping duplicate form submit after search button click');
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    dafMarkSubmitTrigger('explicit-form-submit', event);
    divi_find_filters_to_filter(null, { forceSubmit: true });
  });

  function align_last_module() {
    $('.align-last-module').each(function () {
      var $this = $(this);
      $this.removeClass('align-single_row align-multiple_rows align-speciality_rows');
  
      if ($this.find(".slick-list").length) {
  
        if ($this.find('.slick-slide:nth-child(1) .et_pb_section .et_pb_row:nth-child(2)').length > 0) { //if looking for direct descendants then do .children('div').length
          $this.addClass('align-multiple_rows');
        } else {
          $this.addClass('align-single_row');
        }
  
      } else {
        // if the loop layout has multiple rows
        if ($this.find('.divi-filter-archive-loop .et_pb_row:nth-child(2)').length > 0) { //if looking for direct descendants then do .children('div').length
          $this.addClass('align-multiple_rows');
        } 
        // else if the loop layout has et_section_specialty
        else if ($this.find('.divi-filter-archive-loop .et_section_specialty').length > 0) {
          // if the loop layout has et_section_specialty and multipple columns in the row
          if ($this.find('.divi-filter-archive-loop .et_section_specialty .et_pb_column:nth-child(2)').length > 0) {
            $this.addClass('align-speciality_rows');
          }
          $this.addClass('align-multiple_rows');
        } else if ($this.find('.bc_product_grid .et_pb_row:nth-child(2)').length > 0) {
          $this.addClass('align-multiple_rows');
        } else {
          $this.addClass('align-single_row');
        }
  
      }
    });
  }

  function initializeSingleImageLightbox() {
    if ( typeof jQuery.fn.magnificPopup === 'undefined' ) {
      return;
    }
    jQuery('.et_pb_lightbox_image').magnificPopup({
        type: 'image',
        removalDelay: 500,
        gallery: {
            enabled: false
        },
        mainClass: 'mfp-fade'
    });
}

  align_last_module();
  initializeSingleImageLightbox();


  jQuery(document).on('divi_filter_completed', function(){
    var $et_post_gallery = jQuery( '.et_post_gallery' );
    $et_post_gallery.each(function() {
      jQuery(this).magnificPopup( {
        delegate: '.et_pb_gallery_image a',
        type: 'image',
        removalDelay: 500,
        gallery: {
          enabled: true,
          navigateByImgClick: true
        },
        mainClass: 'mfp-fade',
        zoom: {
          enabled: ! et_pb_custom.is_builder_plugin_used,
          duration: 500,
          opener: function(element) {
            return element.find('img');
          }
        }
      } );
    });

    // Reinitialize Macy masonry after pagination/filter updates
    if (typeof Macy !== 'undefined') {
      jQuery('.grid-layout-masonry').each(function () {
        var masonry_data = jQuery(this).find('.divi-filter-archive-loop.masonry');
        if(masonry_data.length){
          var containerElement = masonry_data.find('.divi-filter-loop-container .grid-posts.loop-grid')[0];
          if (!containerElement) {
            return;
          }

          // Check if Macy instance already exists on this container
          var existingMacy = jQuery(containerElement).data('macy-instance');
          
          if (existingMacy) {
            // Recalculate existing Macy instance
            existingMacy.recalculate(true);
          } else {
            // Initialize new Macy instance
            var gutter_row_column = parseInt(masonry_data.attr('data-masonry-row-column'), 10) || 0,
                gutter_row_gap = parseInt(masonry_data.attr('data-masonry-row-gap'), 10) || 0,
                columns_desktop = parseInt(masonry_data.attr('data-masonry-columns-desktop'), 10) || 3,
                columns_tablet = parseInt(masonry_data.attr('data-masonry-columns-tablet'), 10) || 2,
                columns_mobile = parseInt(masonry_data.attr('data-masonry-columns-mobile'), 10) || 1;

            var macyInstance = Macy({
              container: containerElement,
              trueOrder: false,
              waitForImages: true,
              margin: {
                x: gutter_row_column,
                y: gutter_row_gap
              },
              columns: columns_desktop,
              breakAt: {
                1200: columns_desktop,
                980: columns_tablet,
                767: columns_mobile
              }
            });

            // Store Macy instance on the container element for future access
            jQuery(containerElement).data('macy-instance', macyInstance);

            macyInstance.runOnImageLoad(function () {
              macyInstance.recalculate(true);
            }, true);
          }
        }
      });
    }

    align_last_module();
    initializeSingleImageLightbox();
  });

  // NOTE: Checkbox select wrapper handlers are now in shared filter-ui.js module

  jQuery(document).on('click', '.show_in_section > .divi-filter-loop-container > .loop-grid > .dmach-grid-item', function(e){
    var $this = jQuery(e.target);
    if ( $this.closest('.dm_content').length === 0 ) {
      e.preventDefault();
      var content_layout = jQuery(this).closest('.show_in_section').attr('data-content_section_layout');
      var content_selector = jQuery(this).closest('.show_in_section').attr('data-content_section_selector');
      var post_id = jQuery(this).attr('data-id');
      var post_type = jQuery(this).attr('data-posttype');

      var modal_layouts = [content_layout];
      var post_ids = [[post_id]];



      if ( $this.closest( '.show_in_section').hasClass('show_in_same_row_mobile') && jQuery(window).width() < 769 ) {
        if ( $this.closest('.grid-item-cont').find(' > *').eq(1).find('.dm_content').length > 0 ) {
          $this.closest('.grid-item-cont').find(' > *').eq(1).find('.dm_content').toggleClass('open');
          return false;
        }
      }

      if ( content_selector !== '' && content_layout !== '' ) {
        if (typeof filter_ajax_object === 'undefined' || !filter_ajax_object.ajax_url || !filter_ajax_object.security) {
          console.warn('filter_ajax_object is not defined. Modal functionality requires the filter script to be properly loaded.');
          return;
        }
        jQuery.ajax({
          url: filter_ajax_object.ajax_url,
          data: {
            'action' : 'divi_filter_get_post_modal_ajax_handler',
            'security': filter_ajax_object.security,
            'post_ids' : JSON.stringify(post_ids),
            'post_type': post_type,
            'modal_layout': JSON.stringify(modal_layouts),
            'modal_postype': post_type
          },
          type: 'POST',
          dataType: 'JSON',
          success: function (data) {
            jQuery(content_selector).html('');
            var content = data['content']['show_modal_' + content_layout + '_' + post_id];
            if (data.css_output) {
              window.dafAppendInlineCss(jQuery(document.body), String(data.css_output));
            }
            if ( data['content']['show_modal_' + content_layout + '_' + post_id] !== '' ) {
              if ( $this.closest( '.show_in_section').hasClass('show_in_same_row_mobile') && jQuery(window).width() < 769 ) {
                $this.closest('.grid-item-cont').find(' > *').eq(1).find('.dm_content').remove();
                $this.closest('.grid-item-cont').find(' > *').eq(1).append('<div class="dm_content open">' + content + '</div>');
              } else {
                $this.closest('.show_in_section').find('.grid-item-cont').removeClass('selected');
                $this.closest('.grid-item-cont').addClass('selected');
                jQuery(content_selector).html( content );
              }
              
              jQuery('.variations_form').each(function() {
                jQuery(this).wc_variation_form();
                jQuery(this).trigger('check_variations');
              });

              jQuery.event.trigger({
                type: "divi_filter_completed"
              });
            }
          }
        });
      }
    }

  });

  // NOTE: Swatch/star-rating deselect, slide filter, collapsible filters, deselect radio, 
  // show more/less, mobile toggle, toggle mode, and checkbox select wrapper
  // are now handled by the shared filter-ui.js module via initAllFilterUI() call above

  $(document).on('change', '#divi_filter select, #divi_filter input[type=radio], #divi_filter input[type=checkbox], #divi_filter input[type=range], #dmach-search-form select, #dmach-search-form input[type=radio], #dmach-search-form input[type=checkbox], #dmach-search-form input[type=range]', function () {
     // Remove 'selected' class from all radio parents first
    $("#divi_filter input[type=radio]").each(function () {
        $(this).parent().removeClass("selected");
    });

    // Add 'selected' class only to checked radios
    $("#divi_filter input[type=radio]:checked").each(function () {
        $(this).parent().addClass("selected");
    });
    if ($(this).closest('.search_filter_cont').hasClass('condition-field')) {
      handle_conditional_fields($(this));
    }
  });

function setWholeGridLinksTargetBlank() {
  $('.link_whole_new_tab .bc-link-whole-grid-card a').each(function() {
    if ($(this).attr('target') !== '_blank') {
      $(this).attr('target', '_blank');
    }
  });
  $('.link_whole_new_tab .dmach-grid-item.product a').each(function() {
    if ($(this).attr('target') !== '_blank') {
      $(this).attr('target', '_blank');
    }
  });
}

// Call on initial load
jQuery(document).ready(function() {
  setWholeGridLinksTargetBlank();
});

// Call after AJAX filter completes
jQuery(document).on('divi_filter_completed', function() {
  setWholeGridLinksTargetBlank();
});

/**
 * FOX/WOOCS Currency Switcher compatibility
 * Updates product prices after AJAX filter using WOOCS REST API
 * 
 * Since WOOCS disables itself for non-WOOCS REST endpoints, we need to
 * call their REST API to get converted prices and update the DOM
 */
function dafUpdateWoocsPrices() {
  // Check if WOOCS is active
  if (typeof window.woocs_current_currency === 'undefined' || !window.woocs_current_currency) {
    return;
  }
  
  // Get currency code (can be string or object)
  var woocs_curr = window.woocs_current_currency;
  var currency_code = '';
  if (typeof woocs_curr === 'object') {
    currency_code = woocs_curr.name || woocs_curr.code || woocs_curr.currency || '';
  } else {
    currency_code = woocs_curr;
  }
  
  // Get default currency
  var default_currency = '';
  if (typeof window.woocs_default_currency !== 'undefined') {
    if (typeof window.woocs_default_currency === 'object') {
      default_currency = window.woocs_default_currency.name || window.woocs_default_currency.code || '';
    } else {
      default_currency = window.woocs_default_currency;
    }
  }
  
  // If same as default, no conversion needed
  if (currency_code === default_currency || !currency_code) {
    return;
  }
  
  // Find all WooCommerce products in filtered results
  var $products = jQuery('.divi-filter-archive-loop .product, .de_ajax_filter_archive_loop .product');
  if ($products.length === 0) {
    $products = jQuery('.product');
  }
  
  if ($products.length === 0) {
    return;
  }
  
  // Extract product IDs
  var product_ids = [];
  $products.each(function() {
    var $el = jQuery(this);
    var product_id = $el.data('product-id') || 
                     $el.data('product_id') || 
                     $el.find('.add_to_cart_button').data('product_id') ||
                     $el.find('[data-product_id]').first().data('product_id');
    
    if (!product_id) {
      var classes = $el.attr('class') || '';
      var match = classes.match(/post-(\d+)/);
      if (match) {
        product_id = parseInt(match[1]);
      }
    }
    
    if (product_id && product_ids.indexOf(product_id) === -1) {
      product_ids.push(product_id);
    }
  });
  
  if (product_ids.length === 0) {
    return;
  }
  
  // Get site URL for REST endpoint
  var rest_url = '';
  if (typeof d5_filter_ajax_object !== 'undefined' && d5_filter_ajax_object.restUrl) {
    rest_url = d5_filter_ajax_object.restUrl.replace(/divi-ajax-filter\/v1\/$/, 'woocs/v3/products-prices');
  } else if (typeof wpApiSettings !== 'undefined' && wpApiSettings.root) {
    rest_url = wpApiSettings.root + 'woocs/v3/products-prices';
  } else {
    var parser = document.createElement('a');
    parser.href = window.location.href;
    rest_url = parser.protocol + '//' + parser.host + '/wp-json/woocs/v3/products-prices';
  }
  
  // Call WOOCS REST API
  jQuery.ajax({
    url: rest_url,
    type: 'POST',
    contentType: 'application/json',
    data: JSON.stringify({
      product_ids: product_ids,
      currency: currency_code,
      format: 'html'
    }),
    success: function(response) {
      if (!response || typeof response !== 'object') {
        return;
      }
      
      // WOOCS returns {currency: 'ARS', products: {...}} structure
      var products_data = response.products || response;
      
      // Update prices in DOM
      jQuery.each(products_data, function(product_id, price_data) {
        if (price_data.error) {
          return;
        }
        
        var $product = $products.filter(function() {
          var $el = jQuery(this);
          var pid = $el.data('product-id') || $el.data('product_id') || 
                    $el.find('.add_to_cart_button').data('product_id') ||
                    $el.find('[data-product_id]').first().data('product_id');
          if (!pid) {
            var classes = $el.attr('class') || '';
            var match = classes.match(/post-(\d+)/);
            if (match) pid = parseInt(match[1]);
          }
          return pid == product_id;
        });
        
        if ($product.length > 0 && price_data.price_html) {
          $product.find('.price').html(price_data.price_html);
        }
      });
    }
  });
}

// Call WOOCS price update after filter completes
jQuery(document).on('divi_filter_completed', function() {
  dafUpdateWoocsPrices();
});

$(document.body).on('click', '.bc-link-whole-grid-card', function (t) {
      var $target = $(t.target);
      var $card = $(this);
      var openInNewTab = $card.closest('.link_whole_new_tab').length > 0
        || $card.data('link-new-tab') === 'on'
        || $card.data('linkNewTab') === 'on';
      var url = $card.data("link-url");

      // If no URL, do nothing
      if (!url) return;

      // Get the closest anchor if any
      var $closestAnchor = $target.closest('a');

      // Skip if clicking on elements that should behave normally (preserve WooCommerce functionality)
      if (
          $target.is('button, input, select, textarea, label') ||
          $target.hasClass('ajax_add_to_cart') ||
          $target.closest('.ajax_add_to_cart').length > 0 ||
          $closestAnchor.hasClass('ajax_add_to_cart') ||
          $closestAnchor.hasClass('add_to_cart_button') ||
          $closestAnchor.hasClass('product_type_variable') ||
          $closestAnchor.hasClass('product_type_grouped') ||
          $closestAnchor.hasClass('added_to_cart')
      ) {
          return; // allow default behavior
      }

      t.preventDefault();

      // Handle Ctrl+click or middle mouse click like native links
      if (t.which === 2 || t.metaKey || t.ctrlKey) {
          window.open(url, '_blank');
          return;
      }

      // Open in new tab or same tab depending on module/card setting
      if (openInNewTab) {
          window.open(url, '_blank');
      } else {
          window.location.href = url;
      }
  });

  // NOTE: Toggle mode, mobile toggle z-index, and subcategory toggle
  // are now handled by the shared filter-ui.js module via initAllFilterUI() call above

  // Only defer get_count when D5 loop builder owns the grid (no legacy .main-loop archive on the page).
  if (!dafShouldDeferFilterCountsToLoopBuilder()) {
    // Match clear-all / BFCache: count from the loop baseline, not encoded taxonomy/term in data-filter-var.
    show_filter_counts(null, { isInitialLoad: true, forceBaselineCounts: true });
  }
  var $loadLoop = jQuery(".divi-filter-archive-loop.main-loop");
  var loadOriginalQuery = dafGetOriginalQuery($loadLoop);
  var loadInitialIds = dafRememberInitialPostIds($loadLoop);
  dafLog('state', 'reset-debug', '[1) First paint] Snapshot before filter AJAX this session', {
    loop_key: dafGetLoopQueryStoreKey($loadLoop),
    visible_ids: dafGetVisiblePostIds($loadLoop),
    initial_post_ids: loadInitialIds,
    query_summary: dafSummarizeQueryForDebug(loadOriginalQuery),
    hint: 'This is the server-rendered grid. It is not "filtered page 1" — do not compare it to page 2 filtered results.'
  });
  window.__dafPaginationDebug = window.__dafPaginationDebug || {};
  window.__dafPaginationDebug.baseline_initial_post_ids_csv = loadInitialIds || '';
  // prev_filter_response_visible_ids is set only after a successful filter AJAX (not first paint),
  // so pagination_overlap.ids_also_on_previous_filter_response is not falsely filled on the first filter run.
  show_hide_reset();

  handle_conditional_fields();


  $('.reset-filters').click(function (event) {
    event.preventDefault();

    reset_filter_clicked = true;

    var current_loop_taxonomy = $('.divi-filter-archive-loop.main-loop').data('current-taxonomy');
    var current_loop_taxterm = $('.divi-filter-archive-loop.main-loop').data('current-taxterm');

    if ($(this).closest('#divi_filter').find(".js-range-slider").length) {

      $(this).closest('#divi_filter').find('.js-range-slider').each(function (i, obj) {
        var $slider = $(this);
        var slider_instance = $slider.data("ionRangeSlider");
        if (typeof slider_instance !== 'undefined') {
          slider_instance.options.to = slider_instance.options.max;
          slider_instance.options.from = slider_instance.options.min;
          slider_instance.reset();
        }
      });
    }

    $(".et_pb_contact_field_radio").removeClass("hidethis");
    $(this).closest('#divi_filter').find("input[type=text], input[type=number], textarea").val("");
    $(this).closest('#divi_filter').find("input.js-datepicker").attr('data-start_date', '');
    $(this).closest('#divi_filter').find("input.js-datepicker").attr('data-end_date', '');
    $(this).closest('#divi_filter').find('.et_pb_contact_select').prop('selectedIndex', 0);
    $(this).closest('#divi_filter').find('.et_pb_contact_select').val("");
    $(this).closest('#divi_filter').find('.et_pb_contact_select').find("option:eq(0)").prop('selected', 'selected');
    $(this).closest('#divi_filter').find('.et_pb_checkbox_select_wrapper').each(function(){
      var label_obj = $(this).find(' > span, > label').first();
      if (label_obj.length > 0) {
        var origin_label = label_obj.attr('origin-label');
        if ( typeof origin_label !== 'undefined' && origin_label !== '' ) {
          label_obj.text(origin_label);
        }
      }
    });

    if ( $(this).closest('#divi_filter').find('.et_pb_contact_select.divi-acf-map-radius').length > 0 ) {
      var map_radius_default = $(this).closest('#divi_filter').find('.et_pb_contact_select.divi-acf-map-radius').attr('data-default-value');
      if ( map_radius_default !== '' ) {
        $(this).closest('#divi_filter').find('.et_pb_contact_select.divi-acf-map-radius').val(map_radius_default);
        $(this).closest('#divi_filter').find('.et_pb_contact_select.divi-acf-map-radius').find("option[value='" + map_radius_default + "']").prop('selected', 'selected');
      }
    }
    $(this).closest('#divi_filter').find('.et_pb_contact_field_radio input').prop('checked', false);
    $(this).closest('#divi_filter').find('.et_pb_contact_field_radio input[value=""]').prop('checked', true);

    if ($(this).closest('#divi_filter').find('.select2-hidden-accessible').length > 0) {
      $(this).closest('#divi_filter').find('.select2-hidden-accessible').select2();
    }

    $(this).closest('#divi_filter').find('.et_pb_contact_field_options_wrapper').each(function (i, obj) {
      var current_tax_exist = false;
      if ((typeof current_loop_taxonomy !== 'undefined') && (typeof current_loop_taxterm !== 'undefined')) {
        if ($(this).find('input').eq(0).data('name') === current_loop_taxonomy) {
          if ($(this).find('input[value="' + current_loop_taxterm + '"]').length > 0) {
            //$(this).find('input[value="' + current_loop_taxterm + '"]').prop('checked', true);
            current_tax_exist = true;
          }
        }
      }
      if ($(this).find('label[data-value="all"]').length > 0 && current_tax_exist === false) {
        $(this).find('label[data-value="all"]').closest('.et_pb_contact_field_radio').find('input').prop('checked', true);
      }
    });

    if ((typeof current_loop_taxonomy !== 'undefined') && (typeof current_loop_taxterm !== 'undefined')) {
      if ($(this).closest('#divi_filter').find('.et_pb_contact_select[data-name="' + current_loop_taxonomy + '"]').length > 0) {
        if ($(this).closest('#divi_filter').find('.et_pb_contact_select[data-name="' + current_loop_taxonomy + '"]').find('option[value="' + current_loop_taxterm + '"]').length > 0) {
          //$(this).closest('#divi_filter').find('.et_pb_contact_select[data-name="' + current_loop_taxonomy + '"]').val(current_loop_taxterm);
        }
      }
    }

    $(this).closest('#divi_filter').find("[data-name]").each(function() {
      set_sync_field( $(this) );
    });

    $('.filter-param-item').remove();


    var oldURL = document.location.href;
    var index = 0;
    var newURL = oldURL;
    index = oldURL.indexOf('?');
    if (index === -1) {
      index = oldURL.indexOf('');
    }
    if (index !== -1) {
      newURL = oldURL.substring(0, index);
    }
    window.history.replaceState(null, null, newURL);

    handle_conditional_fields();

    jQuery('.search_filter_cont[data-conditional-logic]').closest('.et_pb_de_mach_search_posts_item').hide();

    divi_find_filters_to_filter();


  });
  if (jQuery('.divi-filter-archive-loop.main-loop').length > 0 && typeof filter_ajax_object !== 'undefined' && "1" === filter_ajax_object.ajax_pagination) {
    jQuery('.woocommerce-ordering').submit(function () {
      return false;
    });
  }

  if (jQuery('.orderby').length > 0) {
    var sortorder = jQuery('.orderby').val();
    var sortasc = 'desc';

    // Find the loop: first try scoped to the same module, then fall back to global
    // (in Divi 5 the .orderby dropdown may not share a common .et_pb_module ancestor with the loop)
    var $loop = jQuery('.orderby').closest('.et_pb_module').find('.divi-filter-archive-loop.main-loop');
    if ($loop.length === 0) {
      $loop = jQuery('.divi-filter-archive-loop.main-loop');
    }

    if ($loop.length > 0) {
      $loop.attr("data-orderbyvalue", jQuery('.orderby').val());

      if (typeof (post_var) !== 'undefined') {
        var dataObj = JSON.parse(post_var);
        sortorder = dataObj.orderby;
        sortasc = dataObj.order;
        $loop.attr("data-orderbyvalue", sortorder);
      }

      if (sortorder === 'price') {
        sortasc = 'asc';
      }

      var split_sort = sortorder.split('-');

      if (Array.isArray(split_sort) && split_sort.length > 1) {

        sortorder = split_sort[0];
        sortasc = split_sort[1];
      }

      $loop.attr("data-sortorder", sortorder);
      $loop.attr("data-sortasc", sortasc);
    }
  }
});

jQuery(document).on('click', 'a.page-numbers', function (e) {
  const $clicked = jQuery(this);
  // Ellipsis / non-link page markers are spans; ignore accidental anchors with dots class.
  if ($clicked.hasClass('dots') || $clicked.hasClass('current')) {
    e.preventDefault();
    return;
  }
  const $loop = dafResolveArchiveLoopFromPagination($clicked);

if (($loop.length > 0 && typeof filter_ajax_object !== 'undefined' && (filter_ajax_object.ajax_pagination === "1" || filter_ajax_object.ajax_pagination === true))) {
    e.preventDefault();
    e.stopPropagation();
    const custompage = dafResolvePaginationQueryKey($clicked, $loop);
    page_clicked = true;

    const current_page = parseInt($clicked.closest('ul').find('.current').text().replace(/,/g, ''), 10);
    let new_page = current_page;

    if ($clicked.hasClass('next')) {
      new_page = current_page + 1;
    } else if ($clicked.hasClass('prev')) {
      new_page = current_page - 1;
    } else {
      new_page = parseInt($clicked.text().replace(/,/g, ''), 10);
    }

    if (isNaN(new_page) || new_page < 1) {
      return;
    }

    divi_append_url(custompage, new_page);

    $loop.attr('data-current-page', new_page);
    $loop.attr('data-pagechanged', 'true');

    divi_find_filters_to_filter($loop);
  } else {
    if ($loop.length > 0) {
      e.preventDefault();
      e.stopPropagation();
      var custompage = dafResolvePaginationQueryKey($clicked, $loop);
      var current_page = parseInt($clicked.closest('ul').find('.current').text().replace(/,/g, ''), 10);
      var new_page = current_page;
      if (jQuery(this).hasClass('next')) {
        new_page = current_page + 1;
      } else if (jQuery(this).hasClass('prev')) {
        new_page = current_page - 1;
      } else {
        new_page = parseInt(jQuery(this).text().replace(/,/g, ''), 10);
      }

      if (isNaN(new_page) || new_page < 1) {
        return;
      }

      divi_append_url(custompage, new_page);
      window.location.reload();
    }
  }
});

/*jQuery(document).ready(function () {
  setTimeout(function () {
    if (jQuery('.divi-filter-archive-loop.main-loop').length > 0 && "1" != filter_ajax_object.ajax_pagination) {

      var pagi_scrollto = jQuery('.divi-filter-archive-loop.main-loop').attr('data-pagi_scrollto');
      var pagi_scrollto_fine = jQuery('.divi-filter-archive-loop.main-loop').attr('data-pagi_scrollto_fine');
      var loadmore_scrollto = jQuery('.divi-filter-archive-loop.main-loop').attr('data-loadmore');


      var $scrolltosection, scrollto_fine_tune, scrollto_fine_tune_dis;
      if (pagi_scrollto == 'on') {
        $scrolltosection = jQuery('.divi-filter-archive-loop.main-loop'),
          scrollto_fine_tune = pagi_scrollto_fine.replace('px', '');

        if (scrollto_fine_tune.match("^-")) {
          scrollto_fine_tune = scrollto_fine_tune.replace('-', '');
          scrollto_fine_tune_dis = parseInt(scrollto_fine_tune);
          jQuery('html, body').animate({
            scrollTop: $scrolltosection.offset().top - scrollto_fine_tune_dis
          }, 500);
        } else {
          scrollto_fine_tune_dis = parseInt(scrollto_fine_tune);
          jQuery('html, body').animate({
            scrollTop: $scrolltosection.offset().top + scrollto_fine_tune_dis
          }, 500);
        }
      }
    }
  }, 1000)
});*/

jQuery(document).on('change', '.orderby', function (e) {
  dafLog('state', 'orderby-change', 'Orderby change event triggered', { value: jQuery(this).val() });
  
  var loopExists = jQuery('.divi-filter-archive-loop.main-loop').length > 0;
  var filterAjaxObjectExists = typeof filter_ajax_object !== 'undefined';
  var ajaxPaginationEnabled = filterAjaxObjectExists && "1" === filter_ajax_object.ajax_pagination;
  
  dafLog('state', 'orderby-change', 'Conditions check', {
    loopExists: loopExists,
    filterAjaxObjectExists: filterAjaxObjectExists,
    ajaxPaginationEnabled: ajaxPaginationEnabled,
    filter_ajax_object_ajax_pagination: filterAjaxObjectExists ? filter_ajax_object.ajax_pagination : 'N/A'
  });
  
  if (loopExists && filterAjaxObjectExists && ajaxPaginationEnabled) {
    e.preventDefault();
    e.stopPropagation();
    var $loop = jQuery('.divi-filter-archive-loop.main-loop');
    var sortorder = jQuery(this).val();
    var sortasc = 'desc';

    dafLog('state', 'orderby-change', 'Found loop element', { 
      loopCount: $loop.length,
      initialSortorder: sortorder 
    });

    if (sortorder === 'price') {
      sortasc = 'asc';
    }

    var split_sort = sortorder.split('-');

    if (Array.isArray(split_sort) && split_sort.length > 1) {
      sortorder = split_sort[0];
      sortasc = split_sort[1];
    }

    dafLog('state', 'orderby-change', 'Parsed sort values', { 
      sortorder: sortorder,
      sortasc: sortasc,
      orderbyValue: jQuery(this).val()
    });

    order_changed = true;
    divi_append_url('orderby', jQuery(this).val());

    // Use $loop directly instead of searching within closest .et_pb_module
    // The .orderby dropdown (WooCommerce) is typically outside the Archive Loop module
    var loadmore = $loop.attr("data-loadmore");

    dafLog('state', 'orderby-change', 'Before setting attributes', {
      currentSortorder: $loop.attr("data-sortorder"),
      currentSortasc: $loop.attr("data-sortasc"),
      currentOrderbyvalue: $loop.attr("data-orderbyvalue"),
      loadmore: loadmore
    });

    $loop.attr("data-sortorder", sortorder);
    $loop.attr("data-sortasc", sortasc);
    $loop.attr("data-orderbyvalue", jQuery(this).val());
    $loop.attr("data-pagechanged", 'true');
    $loop.attr("data-sortchanged", 'true');

    if (loadmore !== 'pagination') {
      // When using Load More and changing sort, preserve the total number of loaded posts
      // Calculate total posts: postnumber * current_page
      var currentPage = parseInt($loop.attr("data-current-page")) || 1;
      var postnumber = parseInt($loop.attr("data-postnumber")) || 3;
      
      if (currentPage > 1) {
        // Store the total posts to preserve when re-sorting
        var totalPostsToPreserve = postnumber * currentPage;
        $loop.attr("data-sort-preserve-count", totalPostsToPreserve);
        dafLog('state', 'orderby-change', 'Preserving loaded posts count for sort change', {
          currentPage: currentPage,
          postnumber: postnumber,
          totalPostsToPreserve: totalPostsToPreserve
        });
      }
      
      $loop.attr("data-current-page", '1');
    }

    dafLog('state', 'orderby-change', 'After setting attributes', {
      newSortorder: $loop.attr("data-sortorder"),
      newSortasc: $loop.attr("data-sortasc"),
      newOrderbyvalue: $loop.attr("data-orderbyvalue"),
      newSortchanged: $loop.attr("data-sortchanged")
    });

    dafLog('state', 'orderby-change', 'Calling divi_find_filters_to_filter');
    divi_find_filters_to_filter($loop);
  } else {
    dafLog('state', 'orderby-change', 'Conditions not met, submitting form');
    jQuery(this).closest('form').submit();
  }
});

jQuery(".radio-label").click(function () {
  jQuery(this).closest(".et_pb_contact_field_options_list").find('input[type="radio"]').prop("checked", false);
});

function set_sync_field( obj ) {
  var filter_name = obj.attr('data-name');
  if ( obj.is('select') || obj.is( 'input[type="radio"]' ) ) {
      var selected_val = '';
      if ( obj.is('select' ) ) {
          selected_val = obj.val();
      } else {
          selected_val = obj.closest('.et_pb_contact_field_options_list').find('input[type="radio"]:checked').val();
      }

      if ( selected_val !== '' ) {
          // Get all fields with same name
          var sync_radio_check_fields = jQuery('.et_pb_contact_field_options_list').find('input[data-name="' + filter_name + '"]');
          sync_radio_check_fields.each(function(){
              if ( jQuery(this).val() === selected_val ) {
                  jQuery(this).prop('checked', true);
              } else {
                  jQuery(this).prop('checked', false);
              }
          });

          var sync_select_fields = jQuery('.search_filter_cont').find('select[data-name="' + filter_name + '"]');
          sync_select_fields.each(function(){
              // Only sync if the target select has the option (prevents clearing parent in conditional category filters)
              if (jQuery(this).find('option[value="' + selected_val + '"]').length > 0) {
                  jQuery(this).val(selected_val);
                  jQuery(this).find('option[value="' + selected_val + '"]').prop('selected', true);
              }
          });
      }
  } else if ( obj.is( 'input[type="checkbox"]' ) ) {
      var selected_options = obj.closest('.et_pb_contact_field_options_list').find('input[type="checkbox"]:checked');
      if ( selected_options.length > 0 ) {
          var selected_val = [];
          selected_options.each(function(){
              selected_val.push( jQuery(this).val() );
          });

          // Get all fields with same name
          var sync_checkbox_fields = jQuery('.et_pb_contact_field_options_list').find('input[data-name="' + filter_name + '"]');
          sync_checkbox_fields.each(function(){
              if ( selected_val.indexOf( jQuery(this).val() ) > -1 ) {
                  jQuery(this).prop('checked', true);
              } else {
                  jQuery(this).prop('checked', false);
              }
          });

          var sync_select_fields = jQuery('.search_filter_cont').find('select[data-name="' + filter_name + '"]');
          sync_select_fields.each(function(){
              // Only sync if the target select has the option (prevents clearing parent in conditional category filters)
              if (jQuery(this).find('option[value="' + selected_val + '"]').length > 0) {
                  jQuery(this).val(selected_val);
                  jQuery(this).find('option[value="' + selected_val + '"]').prop('selected', true);
              }
          });
      }
  }
}

function divi_append_url(filter_item_name, filter_item_val) {
  var url = document.location.href;

  var name = typeof filter_item_name === 'string' ? filter_item_name : '';
  
  if (!name) {
    if (filter_item_val === '') {
      var pageParams = ['page', 'paged', 'post_page', 'product_page'];
      pageParams.forEach(function(param) {
        var regex = new RegExp("([?&])" + param + "=([^#&]*)", "g");
        url = url.replace(regex, function(match, prefix) {
          return prefix === '?' ? '?' : '';
        });
      });
      url = url.replace(/([?&])(\w+_page)=([^#&]*)/g, function(match, prefix) {
        return prefix === '?' ? '?' : '';
      });
      url = url.replace(/\?&/, '?').replace(/&&/g, '&').replace(/[?&]$/, '');
      window.history.replaceState(null, null, url);
    }
    return;
  }

  var pageParams = ['page', 'paged', 'post_page', 'product_page'];
  var isPageParam = name && (pageParams.indexOf(name) > -1 || /_page$/.test(name));
  
  if (isPageParam) {
    // Only drop core WP pagination keys that conflict; keep other Archive Loops' *_page params.
    ['page', 'paged'].forEach(function(param) {
      var regex = new RegExp("([?&])" + param + "=([^#&]*)", "g");
      url = url.replace(regex, function(match, prefix) {
        return prefix === '?' ? '?' : '';
      });
    });
    url = url.replace(/\?&/, '?').replace(/&&/g, '&').replace(/[?&]$/, '');
  }

  if (filter_item_val !== '' && filter_item_val !== null && filter_item_val !== undefined) {
    filter_item_val = encodeURIComponent(String(filter_item_val));
  }
  if (url.indexOf('?') === -1) {
    // if no parameters set
    if (filter_item_val !== '') {
      window.history.replaceState(null, null, url + "?filter=true&" + name + "=" + filter_item_val);
    }
  } else {

    if (url.indexOf('?filter') === -1) {
      newurl = url.replace('?', '?filter=true&');
      url = newurl;
      window.history.replaceState(null, null, newurl);
    }
    // set paramater
    if (url.indexOf('&' + name + '=') > -1 || url.indexOf('?' + name + '=') > -1) {
      // if already set

      var stringToGoIntoTheRegex = name;
      var regex = new RegExp("([?&]" + stringToGoIntoTheRegex + ")=([^#&]*)", "g");

      var newurl = '';

      if (filter_item_val !== '') {
        newurl = url.replace(regex, '$1=' + filter_item_val);
        window.history.replaceState(null, null, newurl);
      } else {
        // Remove the parameter from URL
        newurl = url.replace(regex, '');
        // Clean up artifacts like ?&, &&, trailing ? or &
        newurl = newurl.replace(/\?&/, '?').replace(/&&/g, '&').replace(/[?&]$/, '');
        window.history.replaceState(null, null, newurl);
      }

    } else {

      if (filter_item_val !== '') {
        window.history.replaceState(null, null, url + "&" + name + "=" + filter_item_val);
      }
    }
  }
};

function divi_filter_params(type, slug, value, name, filter_param_type, iris_to, irs_from) {
  if (!dafIsFilterParamDisplayEnabledForSlug(slug)) {
    jQuery('.param-' + slug).remove();
    return;
  }

  if (type === 'select') {
    var $slugSelect = dafGetFilterSelectBySlug(slug);
    if ($slugSelect.length && dafIsUnselectedFilterValue($slugSelect.val())) {
      jQuery('.param-' + slug).remove();
      return;
    }
  }

  var find_filter_param_tags = function(filterSlug) {
    return jQuery('.param-' + filterSlug);
  };

  var filter_param_tag_matches_value = function($tag, tagValue) {
    return ($tag.attr('data-value') || '').trim() === (tagValue || '').trim();
  };

  var remove_filter_param_tag_by_value = function(filterSlug, tagValue) {
    find_filter_param_tags(filterSlug).filter(function () {
      return filter_param_tag_matches_value(jQuery(this), tagValue);
    }).remove();
  };

  var has_filter_param_tag_by_value = function(filterSlug, tagValue) {
    return find_filter_param_tags(filterSlug).filter(function () {
      return filter_param_tag_matches_value(jQuery(this), tagValue);
    }).length > 0;
  };

  var normalize_filter_match_value = function(rawValue) {
    return String(rawValue || '').replace(/\s+/g, ' ').trim().toLowerCase();
  };

  if ( (typeof value !== 'undefined') && ( typeof value !== 'object' ) ) {
    var addTag = false;

    dafFindFilterItemsBySlug(slug).each(function () {
      var $filterItem = jQuery(this);
      var itemName = $filterItem.closest('.search_filter_cont').find('.et_pb_contact_field_options_title').text();
      var canProcessItem = (itemName === name) || (itemName || '').trim() === (name || '').trim() || $filterItem.find('.divi-acf[data-name="' + slug + '"]').length > 0;
      if (canProcessItem) {
        if ($filterItem.find('.divi-acf').eq(0).is("select")) {
          var $select = $filterItem.find('.divi-acf').eq(0);
          var selectedVal = ($select.val() || '').toString().trim();
          if (dafIsUnselectedFilterValue(selectedVal)) {
            jQuery('.param-' + slug).remove();
            addTag = false;
            return false;
          }
          if (($filterItem.find('.divi-acf option:selected').text().trim() === value) || ($filterItem.find('.divi-acf option:selected').val() === "" && value === "")) {
            $filterItem.find('.divi-acf').eq(0).find('option').each(function () {
              if (!jQuery(this).is(":selected")) {
                remove_filter_param_tag_by_value(slug, jQuery(this).text().trim());
              } else if (!dafIsUnselectedFilterValue(jQuery(this).val())) {
                addTag = true;
              }
            });
          }
        } else {
          if ($filterItem.hasClass('divi-checkboxmulti')) {
            var valueMatch = normalize_filter_match_value(value);
            var $matchingLabels = $filterItem.find('.radio-label').filter(function () {
              var $label = jQuery(this);
              var titleMatch = normalize_filter_match_value($label.attr('title'));
              var dataValueMatch = normalize_filter_match_value($label.attr('data-value'));
              return (titleMatch !== '' && titleMatch === valueMatch) || (dataValueMatch !== '' && dataValueMatch === valueMatch);
            });

            if ($matchingLabels.length > 0) {
              if (has_filter_param_tag_by_value(slug, value)) {
                remove_filter_param_tag_by_value(slug, value);
              }
              if ($matchingLabels.closest('.et_pb_contact_field_radio').find('input:checked').length > 0) {
                addTag = true;
              }
            }
          } else {
            var $singleMatchingLabels = $filterItem.find('.radio-label').filter(function () {
              var $label = jQuery(this);
              var titleMatch = normalize_filter_match_value($label.attr('title'));
              var dataValueMatch = normalize_filter_match_value($label.attr('data-value'));
              var valueMatch = normalize_filter_match_value(value);
              return (titleMatch !== '' && titleMatch === valueMatch) || (dataValueMatch !== '' && dataValueMatch === valueMatch);
            });

            if ($singleMatchingLabels.length > 0) {
              jQuery('.param-' + slug).remove();
            }

            /* if (jQuery('.param-' + slug + '[data-value="' + value.replace(/\"/g, '\\"') + '"]').length == 0) {
              addTag = true;
            } */
            $singleMatchingLabels.closest('.et_pb_contact_field_radio').find('input').each(function () {
                if (jQuery(this).is(':checked')) { 
                  addTag = true; 
                } 
              });
          }

          if (!addTag) {
            var $textInput = $filterItem.find('.divi-acf[data-filtertype="textsearch"], .divi-acf[type="text"]:not(.js-range-slider):not(.divi-acf-map):not(.js-datepicker)').first();
            if ($textInput.length && value !== '') {
              var inputVal = normalize_filter_match_value($textInput.val());
              var valueMatch = normalize_filter_match_value(value);
              if (inputVal === valueMatch || inputVal === '') {
                addTag = true;
              }
            }
          }
        }
      }
    });


    if (addTag === true && value !== "") {
      if (value !== "All") {
        if (type === "range") {
          jQuery('.param-' + slug).remove();
          value = irs_from + ' - ' + iris_to;
        }

        // Remove existing tag with same filter and value to prevent duplicates
        remove_filter_param_tag_by_value(slug, value);

        // determine filter param icon placement and template from #divi_filter data and hidden template
        var $diviFilter = jQuery('#divi_filter');
        var paramIconPlacement = $diviFilter.attr('data-filter-param-icon-placement') || '';
       
        if (filter_param_type === "title") {
          if (paramIconPlacement === 'left' ) {
              var tag = '<p class="filter-param-item param-' + slug + '" data-filter="' + slug + '" data-type="' + type + '" data-value="' + value.replace(/\"/g, '\\"') + '"><span class="remove-filter"></span>' + name + ': ' + value + '</p>';
          }  else {
              var tag = '<p class="filter-param-item param-' + slug + '" data-filter="' + slug + '" data-type="' + type + '" data-value="' + value.replace(/\"/g, '\\"') + '">' + name + ': ' + value + '<span class="remove-filter"></span></p>';
          }
        } else {
          if (paramIconPlacement === 'left' ) {
             var tag = '<p class="filter-param-item param-' + slug + '" data-filter="' + slug + '" data-type="' + type + '" data-value="' + value.replace(/\"/g, '\\"') + '"><span class="remove-filter"></span>' + value + '</p>';
          }  else {
             var tag = '<p class="filter-param-item param-' + slug + '" data-filter="' + slug + '" data-type="' + type + '" data-value="' + value.replace(/\"/g, '\\"') + '">' + value + '<span class="remove-filter"></span></p>';
          }
        }

          var $filterElement = jQuery('#divi_filter');
          var locationMode = dafResolveFilterParamLocationMode($filterElement);
          var customContainer = dafGetFilterParamContainerAttr($filterElement);
          
          if (locationMode === 'custom' && customContainer !== '') {
            // Search entire document for the custom container (can be outside Filter Posts module)
            var $customContainer = jQuery(customContainer.trim());
            if ($customContainer.length > 0) {
              // Ensure filter-param-tags wrapper exists
              var $filterParamTags = $customContainer.find('.filter-param-tags');
              
              if ($filterParamTags.length === 0) {
                $filterParamTags = jQuery('<div class="filter-param-tags"></div>');
                $customContainer.append($filterParamTags);
              }
              $filterParamTags.eq(0).append(tag);
            } else {
              // Custom container selector not found - try with retry mechanism
              // This handles cases where container might be rendered later (e.g., in Loop Builder)
              var tryAppendToCustomContainer = function(retries) {
                retries = retries || 3;
                var $customContainer = jQuery(customContainer.trim());
                if ($customContainer.length > 0) {
                  var $filterParamTags = $customContainer.find('.filter-param-tags');
                  if ($filterParamTags.length === 0) {
                    $filterParamTags = jQuery('<div class="filter-param-tags"></div>');
                    $customContainer.append($filterParamTags);
                  }
                  $filterParamTags.eq(0).append(tag);
                } else if (retries > 0) {
                  // Retry after a short delay
                  setTimeout(function() {
                    tryAppendToCustomContainer(retries - 1);
                  }, 200);
                } else {
                  // Fall through to default after retries exhausted
                }
              };
              tryAppendToCustomContainer();
            }
          } else {
            var $defaultTags = dafResolveFilterParamTagsContainer();
            if ($defaultTags && $defaultTags.length > 0) {
              $defaultTags.append(tag);
            } else if ($filterElement.length > 0) {
              var $filterParamTags = $filterElement.find('.filter-param-tags');
              if ($filterParamTags.length === 0) {
                $filterParamTags = jQuery('<div class="filter-param-tags"></div>');
                $filterElement.append($filterParamTags);
              }
              $filterParamTags.eq(0).append(tag);
            }
          }
      }
    }
  }
}

/*function divi_filter_params_array(type_arr, slug_arr, value_arr, name_arr, filter_param_type_arr, iris_to_arr, irs_from_arr) {

  var len = type_arr.length;
  var data = []
  for (var x = 0; x < len; x++) {
    var element = {
      "type_arr": type_arr[x],
      "slug_arr": slug_arr[x],
      "value_arr": value_arr[x],
      "name_arr": name_arr[x],
      "filter_param_type_arr": filter_param_type_arr[x],
      "iris_to_arr": iris_to_arr[x],
      "irs_from_arr": irs_from_arr[x]
    };
    data.push(element);
  }

}*/

function divi_filter_params_array(type_arr, slug_arr, value_arr, name_arr, filter_param_type_arr, iris_to_arr, irs_from_arr) {

  var len = type_arr.length;
  var data = []
  for (var x = 0; x < len; x++) {
    var element = {
      "type_arr": type_arr[x],
      "slug_arr": slug_arr[x],
      "value_arr": value_arr[x],
      "name_arr": name_arr[x],
      "filter_param_type_arr": filter_param_type_arr[x],
      "iris_to_arr": iris_to_arr[x],
      "irs_from_arr": irs_from_arr[x]
    };
    data.push(element);
  }

  jQuery.each(data, function (i, item) {
    var type = item.type_arr,
        slug = item.slug_arr,
        value = item.value_arr,
        name = item.name_arr,
        filter_param_type = item.filter_param_type_arr,
        iris_to = item.iris_to_arr,
        irs_from = item.irs_from_arr;

    divi_filter_params(type, slug, value, name, filter_param_type, iris_to, irs_from)

  });

}

jQuery(document).on('click', '.remove-filter', function () {

  var filter = jQuery(this).closest(".filter-param-item").attr("data-filter"),
      type = jQuery(this).closest(".filter-param-item").attr("data-type"),
      value = jQuery(this).closest(".filter-param-item").attr("data-value"),
      current_taxonomy = jQuery('.divi-filter-archive-loop.main-loop').attr("data-current-taxonomy"),
      current_taxonomy_term = jQuery('.divi-filter-archive-loop.main-loop').attr("data-current-taxterm");

  var _clicked = jQuery(this);

  // get .divi-filter-item name="filter" and then check if it has select, checkbox, radio, range, text as a child and then change the type to be that if it is different (data-field_type)
  var $filterItems = dafFindFilterItemsBySlug(filter);
  var check_type = $filterItems.find('.divi-acf').eq(0).data('field_type');
  var check_filtertype = $filterItems.find('.divi-acf').eq(0).data('filtertype');

  // if check_type is not undefined, then change the type to be that
  if (typeof check_type !== 'undefined') {
    type = check_type;
  } else if (check_filtertype === 'textsearch') {
    type = 'textsearch';
  }

  $filterItems.each(function () {
    var filter_found = false;

    if (type === "radio" || type === "checkbox") {
      if (jQuery(this).find('.radio-label[title="' + value.replace(/\"/g, '\\"') + '"]').length > 0) {
        filter_found = true;
        if (jQuery(this).hasClass('divi-checkboxmulti')) {
          jQuery(this).find('.radio-label[title="' + value.replace(/\"/g, '\\"') + '"]').parent().find('input').prop('checked', false).trigger('change');
          if ( jQuery(this).find('.et_pb_contact_field_radio input[data-name="' + filter + '"]:checked').length === 0 ) {
            jQuery(this).find('.et_pb_contact_field_radio input[data-name="' + filter + '"][value=""]').prop('checked', true);
          }
        } else {
          jQuery(this).find('.et_pb_contact_field_radio input[data-name="' + filter + '"]').prop('checked', false);
          jQuery(this).find('.et_pb_contact_field_radio input[data-name="' + filter + '"][value=""]').prop('checked', true).trigger('change');
          jQuery('.param-' + filter).remove();
        }

        if (filter === current_taxonomy && current_taxonomy_term === jQuery(this).find('.radio-label[title="' + value.replace(/\"/g, '\\"') + '"]').attr('data-value')) {
          jQuery('.divi-filter-archive-loop.main-loop').attr("data-current-taxterm", '');
        }
      }
    } else if (type === "range") {
      var $slider = jQuery('.js-range-slider[data-name="' + filter + '"]');
      var slider_instance = $slider.data("ionRangeSlider");
      slider_instance.options.from = slider_instance.options.min;
      slider_instance.options.to = slider_instance.options.max;
      slider_instance.reset();
      filter_found = true;
    } else if (type === "select") {
      // Reset the select for this filter when its param tag is removed. Do not require
      // option text to match data-value — WPML/translations can make the tag label differ
      // from the selected option's visible text while the URL/filter state still matches.
      var $targetSelects = jQuery('.et_pb_contact_select[data-name="' + filter + '"]');
      if (!$targetSelects.length) {
        $targetSelects = jQuery(this).find('select[data-name="' + filter + '"]');
      }
      if ($targetSelects.length) {
        var selectedVal = String($targetSelects.first().val() || '');
        if (filter === current_taxonomy && current_taxonomy_term === selectedVal) {
          jQuery('.divi-filter-archive-loop.main-loop').attr("data-current-taxterm", '');
        }
        filter_found = true;
        $targetSelects.prop('selectedIndex', 0).trigger('change');
      }
    } else if (type === "text" || type === "input" || type === "textsearch") {
      var $text = jQuery('input[data-name="' + filter + '"]');
      $text.val('').trigger('change');
      filter_found = true;
      jQuery('.param-' + filter).remove();
    }

    if (filter_found === true) {
      _clicked.closest(".filter-param-item").remove();
      divi_find_filters_to_filter();
    }

  });
});

function divi_find_filters_to_filter($loop=null, options={}) {
  function divi_is_taxonomy_filter($filterContainer, filterName) {
    var dataType = ($filterContainer && $filterContainer.attr('data-type')) ? String($filterContainer.attr('data-type')) : '';
    if (dataType === 'taxonomy' || dataType === 'category') {
      return true;
    }

    if (!filterName) {
      return false;
    }

    return (
      filterName === 'category' ||
      filterName === 'post_tag' ||
      filterName === 'product_cat' ||
      filterName === 'product_tag' ||
      filterName.indexOf('pa_') === 0
    );
  }

  function daf_normalize_native_multiselect_val(rawValue) {
    if (rawValue === null || typeof rawValue === 'undefined') {
      return '';
    }

    if (Array.isArray(rawValue)) {
      return rawValue
        .filter(function(value) {
          return value !== null && String(value).trim() !== '';
        })
        .join(',');
    }

    return rawValue;
  }

  function divi_normalize_taxonomy_filter_val(rawValue) {
    if (rawValue === null || typeof rawValue === 'undefined') {
      return '';
    }

    var normalized = String(rawValue).trim();
    if (normalized === '') {
      return '';
    }

    var delimiter = '';
    if (normalized.indexOf('|') > -1) {
      delimiter = '|';
    } else if (normalized.indexOf(',') > -1) {
      delimiter = ',';
    }

    var normalizeToken = function(token) {
      return String(token).trim().toLowerCase().replace(/\s+/g, '-');
    };

    if (!delimiter) {
      return normalizeToken(normalized);
    }

    return normalized
      .split(delimiter)
      .map(normalizeToken)
      .filter(function(token) { return token !== ''; })
      .join(delimiter);
  }

  function divi_normalize_date_filter_val(rawValue) {
    if (rawValue === null || typeof rawValue === 'undefined') {
      return '';
    }

    var normalized = String(rawValue).trim();
    if (normalized === '') {
      return '';
    }

    var isLikelyDateToken = function(token) {
      var value = String(token || '').trim();
      if (value === '') {
        return false;
      }

      // YYYYMMDD
      if (/^\d{8}$/.test(value)) {
        return true;
      }

      // YYYY-MM-DD
      if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(value)) {
        return true;
      }

      // MM/DD/YYYY or DD/MM/YYYY
      if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(value)) {
        return true;
      }

      // malformed duplicated year value (e.g. 03/04/262026) that we fix below
      if (/^\d{1,2}\/\d{1,2}\/\d{6}$/.test(value)) {
        return true;
      }

      return false;
    };

    var normalizeDateToken = function(token) {
      var candidate = String(token).trim();
      var malformedUsDate = candidate.match(/^(\d{1,2})\/(\d{1,2})\/(\d{6})$/);

      // Fix malformed dates like 03/04/262026 -> 03/04/2026.
      if (malformedUsDate) {
        var month = malformedUsDate[1].padStart(2, '0');
        var day = malformedUsDate[2].padStart(2, '0');
        var year = malformedUsDate[3].slice(-4);
        return month + '/' + day + '/' + year;
      }

      return candidate;
    };

    if (/^\s*[^;]+;\s*[^;]+\s*$/.test(normalized)) {
      var semicolonParts = normalized.split(';').map(normalizeDateToken);
      if (isLikelyDateToken(semicolonParts[0]) && isLikelyDateToken(semicolonParts[1])) {
        return semicolonParts[0] + ';' + semicolonParts[1];
      }
      return normalized;
    }

    if (/^\s*[^-]+-\s*[^-]+\s*$/.test(normalized)) {
      var dashParts = normalized.split(/\s*-\s*/).map(normalizeDateToken);
      if (isLikelyDateToken(dashParts[0]) && isLikelyDateToken(dashParts[1])) {
        return dashParts[0] + ' - ' + dashParts[1];
      }
      return normalized;
    }

    if (isLikelyDateToken(normalized)) {
      return normalizeDateToken(normalized);
    }

    return normalized;
  }

  if (dafSuppressNextFilterRun) {
    if (dafBypassDateSuppressOnce) {
      dafBypassDateSuppressOnce = false;
      dafSuppressNextFilterRun = false;
    } else {
      var hasCompletedDateSelection = false;
      jQuery('#divi_filter input.js-datepicker, #dmach-search-form input.js-datepicker').each(function() {
        var $dateInput = jQuery(this);
        var fieldType = ($dateInput.attr('data-field_type') || '').toString();
        var inputVal = ($dateInput.val() || '').toString().trim();
        var startDate = ($dateInput.attr('data-start_date') || '').toString().trim();
        var endDate = ($dateInput.attr('data-end_date') || '').toString().trim();
        if (fieldType === 'range') {
          if (inputVal !== '' && startDate !== '' && endDate !== '' && startDate !== endDate) {
            hasCompletedDateSelection = true;
            return false;
          }
        } else if (inputVal !== '' && startDate !== '') {
          hasCompletedDateSelection = true;
          return false;
        }
        return true;
      });

      if (!hasCompletedDateSelection) {
        dafSuppressNextFilterRun = false;
        return;
      }

      dafSuppressNextFilterRun = false;
    }
  }

  var filter_item_name_arr = [];
  var filter_item_id_arr = [];
  var filter_item_val_arr = [];
  var filter_input_type_arr = [];
  var filter_value_exist = false;
  var all_filter_names = []; // Track all filter names, including those with empty values

  var current_url = document.location.href;

  var filter_posts_count = jQuery('.et_pb_de_mach_filter_posts, .divi_filter_module').length;
  jQuery('.et_pb_de_mach_filter_posts, .divi_filter_module').each(function () {
    if (filter_posts_count === 1 || (filter_posts_count > 1 && jQuery(this).width() > 0)) {
      jQuery(this).find('.search_filter_cont').each(function () {
        /*if (jQuery(this).closest('.et_pb_de_mach_search_posts_item').css('display') == 'none' || jQuery(this).closest('.et_pb_de_mach_search_posts_item').css('opacity') != 1) {
          return true;
        }*/
        var filter_condition = jQuery(this).data('filter-condition');
        var filter_checked = false;
        var filter_input_type = jQuery(this).find('.et_pb_contact_field').data('type');
        var current_filter_type = (jQuery(this).find('.divi-acf').eq(0).data('filtertype') || '').toString();
        if (current_filter_type === 'divi-checkboxsingle') {
          if (!jQuery(this).find('.divi-acf').eq(0).is("select")) {
            var checked = jQuery(this).find('input:checked');

            if (checked.length > 0) {
              var filter_item_name = checked.data("name"),
                  filter_item_id = checked.attr("id"),
                  filter_item_val = checked.val(),
                  filter_checked = (filter_item_val !== '' && filter_item_val !== null ) ? true : false;
              if ( filter_item_val === null ) filter_item_val = '';
            } else {
              var filter_item_name = jQuery(this).find("input").eq(0).data("name"),
                  filter_item_id = '',
                  filter_item_val = '',
                  filter_checked = false;
            }
          } else {
            var filter_item_name = jQuery(this).find('.divi-acf').eq(0).data("name"),
                filter_item_id = jQuery(this).find('.divi-acf').eq(0).attr("id"),
                filter_item_val = jQuery(this).find('.divi-acf').eq(0).val(),
                filter_checked = (filter_item_val !== '' && filter_item_val !== null ) ? true : false;
            if ( filter_item_val === null ) filter_item_val = '';
          }
        } else if (current_filter_type === 'divi-checkboxmulti') {
          var checked = jQuery(this).find('input:checked');
          var checked_arr = [];
          checked.each(function () {
            if (jQuery(this).val() !== '') {
              checked_arr.push(jQuery(this).val());
            }
          });

          var filter_item_name = jQuery(this).find('.divi-acf').eq(0).data("name"),
              filter_item_id = jQuery(this).find('.divi-acf').eq(0).attr("id"),
              filter_item_val = (filter_condition === 'and') ? checked_arr.join('|') : checked_arr.join(','),
              filter_checked = (filter_item_val !== '' && filter_item_val !== null ) ? true : false;
          if ( filter_item_val === null ) filter_item_val = '';
        } else if (current_filter_type === 'address') {
          var filter_item_name = jQuery(this).find('.divi-acf').eq(0).data("name"),
              filter_item_id = jQuery(this).find('.divi-acf').eq(0).attr("id"),
              filter_item_val = jQuery(this).find('.divi-acf').eq(0).val(),
              filter_checked = (filter_item_val !== '' && filter_item_val !== null ) ? true : false;
          if ( filter_item_val === null ) filter_item_val = '';
          if (filter_checked) {
            divi_append_url(filter_item_name, filter_item_val);
            var map_radius = jQuery(this).find('.divi-acf-map-radius').val();
            divi_append_url('map_radius', map_radius);
            var map_radius_unit = jQuery(this).find('.divi-acf-map-radius').data('radius-type');
            divi_append_url('map_radius_unit', map_radius_unit);
          }
        } else if (current_filter_type === 'datepicker' || current_filter_type === 'date_picker') {
          var $dateInput = jQuery(this).find('.divi-acf').eq(0),
              filter_item_name = $dateInput.data("name"),
              filter_item_id = $dateInput.attr("id"),
              filter_item_val = dafCollectDatepickerFilterValue($dateInput),
              filter_checked = (filter_item_val !== '');

          if ( filter_checked ) {
            divi_append_url( filter_item_name, filter_item_val );
          }
        } else {
          var $fallbackField = jQuery(this).find('.divi-acf').eq(0);
          var filter_item_name = $fallbackField.data("name"),
              filter_item_id = $fallbackField.attr("id"),
              filter_item_val = $fallbackField.val(),
              filter_checked = ( filter_item_val !== null && filter_item_val !== '') ? true : false;

          if ( filter_item_val === null ) filter_item_val = '';

          // Unchecked checkbox/radio .val() still returns the option value attribute.
          // Never treat that as an active filter selection.
          if ( $fallbackField.is('input[type="checkbox"], input[type="radio"]') ) {
            var fallbackChecked = jQuery(this).find('input:checked').filter(function () {
              return jQuery(this).val() !== '';
            });
            if ( fallbackChecked.length > 0 ) {
              var fallbackVals = [];
              fallbackChecked.each(function () {
                fallbackVals.push(jQuery(this).val());
              });
              filter_item_val = fallbackVals.join(',');
              filter_checked = true;
            } else {
              filter_item_val = '';
              filter_checked = false;
            }
          }

          if ( $fallbackField.is('select') && $fallbackField.prop('multiple') ) {
            filter_item_val = daf_normalize_native_multiselect_val(filter_item_val);
            filter_checked = ( filter_item_val !== '' );
          }

          if ($fallbackField.attr('data-filtertype') === 'rangeslider') {


            var $slider = jQuery(this).find('.divi-acf').eq(0);
            var slider_instance = $slider.data("ionRangeSlider");
            if (typeof slider_instance !== 'undefined') {
              var range_val_array = filter_item_val.split(";");
              if (range_val_array.length > 1) {
                if (typeof jQuery(this).find('.divi-acf').attr('data-current_max') !== 'undefined' && parseFloat(range_val_array[1]) === parseFloat(jQuery(this).find('.divi-acf').attr('data-current_max'))) {
                  range_val_array[1] = jQuery(this).find('.divi-acf').attr('data-origin_max');
                }
                if ( parseFloat(range_val_array[1]) === parseFloat(slider_instance.options.max) && parseFloat(range_val_array[0]) === parseFloat(slider_instance.options.min) ) {
                  filter_item_val = '';
                  filter_checked = false;
                } else {                
                  filter_item_val = range_val_array.join(';');
                }
              }
            }
            
            if ( reset_filter_clicked === true ) {
              filter_item_val = '';
              filter_checked = false;
            }
          }
        }

        if (filter_checked && divi_is_taxonomy_filter(jQuery(this), filter_item_name)) {
          filter_item_val = divi_normalize_taxonomy_filter_val(filter_item_val);
          filter_checked = (filter_item_val !== '');
        }

        if (filter_checked) {
          filter_item_val = divi_normalize_date_filter_val(filter_item_val);
          filter_checked = (filter_item_val !== '');
        }

        if ( !is_filtering &&  jQuery(this).closest('.et_pb_de_mach_search_posts_item').css('display') === 'none' ) {
          filter_item_val = "";
          filter_checked = false;
        }

        // Track all filter names (including those with empty values)
        if (filter_item_name && all_filter_names.indexOf(filter_item_name) === -1) {
          all_filter_names.push(filter_item_name);
        }

        if (filter_checked) {
          var filter_index = filter_item_name_arr.indexOf(filter_item_name);
          var url_value = encodeURIComponent(filter_item_val);
          if (filter_index === -1) {
            filter_item_name_arr.push(filter_item_name);
            filter_item_id_arr.push(filter_item_id);
            filter_item_val_arr.push(url_value);
            filter_input_type_arr.push(filter_input_type);
          } else {
            if ( filter_item_val_arr[filter_index] !== '' && filter_item_val_arr[filter_index] !== url_value ) {
              // Merge values from multiple filter modules with same data-name, deduplicating terms
              var existing_terms = decodeURIComponent(filter_item_val_arr[filter_index]).split('|');
              var new_terms = decodeURIComponent(url_value).split('|');
              var all_terms = existing_terms.concat(new_terms);
              // Remove duplicates while preserving order
              var unique_terms = all_terms.filter(function(term, index) {
                return term !== '' && all_terms.indexOf(term) === index;
              });
              filter_item_val_arr[filter_index] = url_value = encodeURIComponent(unique_terms.join('|'));
            } else {
                filter_item_val_arr[filter_index] = url_value;
            }
          }

          filter_value_exist = true;
        }
        // Note: Empty filter values are NOT added to the value arrays,
        // but the filter name is tracked in all_filter_names.
        // This prevents count mismatch between filter_item_name_arr and filter_item_val_arr
        // when OR filter values (comma-separated) are parsed by PHP with explode(',', ...)
      });
    }
  });

  if (window.location.search.indexOf("?filter") > -1 && (window.location.search.indexOf("&page") > -1 || window.location.search.indexOf("&orderby") > -1)) {
    filter_value_exist = true;
  }

  // If reset is clicked, force-clear URL params and request payload values.
  // This avoids stale mirrored controls re-adding old terms back into URL/query.
  if (reset_filter_clicked === true) {
    jQuery.each(all_filter_names, function (ind, filter_name) {
      divi_append_url(filter_name, '');
    });
    filter_item_name_arr = [];
    filter_item_id_arr = [];
    filter_item_val_arr = [];
    filter_input_type_arr = [];
    filter_value_exist = false;
  } else {
    // Update URL for all filters, including those with empty values
    jQuery.each(all_filter_names, function (ind, filter_name) {
      var filter_index = filter_item_name_arr.indexOf(filter_name);
      if (filter_index > -1) {
        var urlVal = filter_item_val_arr[filter_index];
        try {
          urlVal = decodeURIComponent(urlVal);
        } catch (eDecode) {
          urlVal = filter_item_val_arr[filter_index];
        }
        divi_append_url(filter_name, urlVal);
      } else {
        // Filter has no value (e.g., "All" selected), remove it from URL
        divi_append_url(filter_name, '');
      }
    });
  }

  if (filter_value_exist === false) {
    var url = document.location.href;
    var preservedDiag = {};
    try {
      var _presUrl = new URL(url);
      if (_presUrl.searchParams.get('daf_debug')) {
        preservedDiag.daf_debug = _presUrl.searchParams.get('daf_debug');
      }
      if (_presUrl.searchParams.get('debug')) {
        preservedDiag.debug = _presUrl.searchParams.get('debug');
      }
    } catch (ePres) {
      preservedDiag = {};
    }
    // Remove ?filter=true& or &filter=true or just ?filter=true
    var newurl = url
      .replace('?filter=true&', '?')   // case: ?filter=true&other=val
      .replace('&filter=true', '')     // case: ?other=val&filter=true
      .replace('?filter=true', '');    // case: only filter=true

    // Clean up trailing ? or & if left alone
    if (newurl.endsWith('?') || newurl.endsWith('&')) {
      newurl = newurl.slice(0, -1);
    }

    if (preservedDiag.daf_debug || preservedDiag.debug) {
      try {
        var _clean = new URL(newurl);
        if (preservedDiag.daf_debug) {
          _clean.searchParams.set('daf_debug', preservedDiag.daf_debug);
        }
        if (preservedDiag.debug) {
          _clean.searchParams.set('debug', preservedDiag.debug);
        }
        newurl = _clean.toString();
      } catch (eMerge) {
        // keep newurl as-is
      }
    }

    window.history.replaceState(null, null, newurl);
  }

  show_hide_reset();

  var changed_url = document.location.href;

  if (typeof $loop !== 'undefined' && $loop instanceof jQuery && $loop.length > 0) {
    // $loop is defined, is a jQuery object, and has at least one element
    var order_changed = dafNormalizeArchiveLoopTarget($loop).attr("data-sortchanged");
  } else {
    // Fallback or handle the case where $loop is not available
    var $main_filtered_posts = jQuery(".divi-filter-archive-loop.main-loop");
  }

  // Multiple Filter Posts modules can use different update methods. Only defer AJAX when
  // the interaction came from a button-mode module (not from an on-change module).
  var force_submit = !!(options && options.forceSubmit);
  var $triggerEl = (options && options.triggerElement)
    ? jQuery(options.triggerElement)
    : jQuery(document.activeElement || []);
  var $triggerFilterModule = $triggerEl.closest('.divi_filter_module');
  var triggeredByOnChangeModule =
    $triggerFilterModule.length > 0 && $triggerFilterModule.hasClass('updatetype-update_field');
  var update_via_button;
  if (triggeredByOnChangeModule) {
    update_via_button = false;
  } else if ($triggerFilterModule.length > 0) {
    update_via_button = $triggerFilterModule.hasClass('updatetype-update_button');
  } else {
    update_via_button = jQuery('#divi_filter').hasClass('updatetype-update_button');
  }
  var $activeElement = jQuery(document.activeElement || []);
  var active_element_submit_trigger =
    $activeElement.length > 0 &&
    $activeElement.closest('#divi_filter, #dmach-search-form').length > 0 &&
    (
      $activeElement.is('button[type="submit"], input[type="submit"]') ||
      $activeElement.hasClass('et_pb_contact_submit') ||
      $activeElement.hasClass('search_filter_submit')
    );
  var submitTriggerFresh = (dafSubmitTriggered === true && dafSubmitTriggeredAt > 0 && (Date.now() - dafSubmitTriggeredAt) <= DAF_SUBMIT_TRIGGER_TTL_MS);
  var explicit_submit_trigger = (force_submit || submitTriggerFresh || active_element_submit_trigger);
  if (explicit_submit_trigger && dafSubmitTriggered !== true && active_element_submit_trigger) {
    dafSubmitTriggerSource = 'active-element-fallback';
  }

  if (
    update_via_button &&
    !explicit_submit_trigger &&
    !is_first_load &&
    reset_filter_clicked !== true &&
    page_clicked !== true &&
    order_changed !== 'true' &&
    !filter_by_address
  ) {
    dafLog('state', 'submit-hook', 'Button mode defer: waiting for Search submit', {
      source: dafSubmitTriggerSource || 'none',
      current_url: current_url,
      changed_url: changed_url
    });
    return;
  }
  if (update_via_button) {
    dafLog('state', 'submit-hook', 'Button mode execute filter', {
      explicit_submit_trigger: explicit_submit_trigger,
      source: dafSubmitTriggerSource || 'none'
    });
  }
  if (explicit_submit_trigger) {
    dafSubmitTriggered = false;
    dafSubmitTriggerSource = '';
  }

  if ( current_url !== changed_url || is_first_load || reset_filter_clicked === true || page_clicked === true || order_changed === 'true' || explicit_submit_trigger || filter_by_address ) {
    if (dafShouldDeferFilterCountsToLoopBuilder()) {
      dafLog('state', 'loop-builder', 'Skipping legacy divi_filter_posts — Divi 5 Loop Builder handles grid updates', {
        filter_count: filter_item_name_arr.length,
        url_changed: current_url !== changed_url
      });
    } else {
      divi_filter_posts(filter_item_name_arr, filter_item_id_arr, filter_item_val_arr, filter_input_type_arr, $loop, {
        forceSubmit: explicit_submit_trigger
      });
    }
  }
}

function dafAbortInFlightGetCount(reason) {
  if (typeof count_ajax_request !== 'undefined' && count_ajax_request && typeof count_ajax_request.abort === 'function') {
    count_ajax_request.abort();
  }
  is_count_requesting = false;
  if (reason) {
    dafLog('state', 'get_count', reason);
  }
}

function divi_filter_posts(filter_item_name_arr, filter_item_id_arr, filter_item_val_arr, filter_input_type_arr, $loop=null, filterOptions={}) {
      //var $main_filtered_posts = $loop ?? jQuery(".divi-filter-archive-loop.main-loop");
      var $main_filtered_posts = (typeof $loop !== 'undefined' && $loop !== null) ? $loop : jQuery(".divi-filter-archive-loop.main-loop");
      $main_filtered_posts = dafNormalizeArchiveLoopTarget($main_filtered_posts);

      var paginationJustClicked = (page_clicked === true);
      var hasIncomingFieldFilters = false;
      var incomingFilterIndex;
      for (incomingFilterIndex = 0; incomingFilterIndex < filter_item_val_arr.length; incomingFilterIndex++) {
        if (!dafFilterValueLooksInactive(filter_item_val_arr[incomingFilterIndex])) {
          hasIncomingFieldFilters = true;
          break;
        }
      }
      var shouldAbortInFlightFilter = !!(
        filterOptions &&
        (filterOptions.forceSubmit === true || hasIncomingFieldFilters)
      );
      if (is_filtering && !paginationJustClicked) {
        if (
          shouldAbortInFlightFilter &&
          typeof filter_ajax_request !== 'undefined' &&
          filter_ajax_request &&
          typeof filter_ajax_request.abort === 'function'
        ) {
          dafLog('state', 'filter', 'Aborting in-flight filter request for newer user filter');
          filter_ajax_request.abort();
          is_filtering = false;
        } else {
          dafLog('state', 'filter', 'Skipping duplicate filter request (already in flight)');
          return;
        }
      }
      page_clicked = false;
      dafAbortInFlightGetCount('Aborting in-flight get_count before filter REST');

      // Try to get layout ID from multiple sources to ensure we use the correct one
      // This ensures we use the same layout that was used to render the original items
      var layoutid = null;
      
      // First, try to get from loop_var JSON (contains module settings)
      var loopVar = $main_filtered_posts.attr("data-loop-var");
      if (loopVar) {
        try {
          var loopVarParsed = JSON.parse(loopVar);
          // Check if loop_var contains loop_layout (module settings, not WP_Query)
          if (loopVarParsed.loop_layout && loopVarParsed.loop_layout !== 'none') {
            layoutid = loopVarParsed.loop_layout;
          }
        } catch (e) {
          // JSON parse error, continue to other methods
        }
      }
      
      // Second, try to get from original items (if they have it stored)
      if (!layoutid) {
        var $firstOriginalItem = $main_filtered_posts.find('.grid-col, .dmach-grid-item, .grid-item').first();
        if ($firstOriginalItem.length > 0) {
          // Check if original item has layout ID stored in data attribute
          var itemLayoutId = $firstOriginalItem.attr('data-layout-id') || $firstOriginalItem.attr('data-layoutid') || $firstOriginalItem.closest('.grid-col, .dmach-grid-item, .grid-item').attr('data-layout-id');
          if (itemLayoutId) {
            layoutid = itemLayoutId;
          }
        }
      }
      
      // Finally, fall back to container's data-layoutid
      if (!layoutid) {
        layoutid = $main_filtered_posts.attr("data-layoutid");
      }
      
      var noresults = $main_filtered_posts.attr("data-noresults"),
      no_results_text = $main_filtered_posts.attr("data-no_results_text"),
      sortorder = $main_filtered_posts.attr("data-sortorder"),
      orderby_value = $main_filtered_posts.attr("data-orderbyvalue"),
      sorttype = $main_filtered_posts.attr("data-sorttype"),
      sortasc = $main_filtered_posts.attr("data-sortasc"),
      gridstyle = $main_filtered_posts.attr("data-gridstyle"),
      columnscount = $main_filtered_posts.attr("data-columnscount"),
      postnumber = $main_filtered_posts.attr("data-postnumber"),
      sortPreserveCount = $main_filtered_posts.attr("data-sort-preserve-count"),
      loadmore = $main_filtered_posts.attr("data-loadmore"),
      loadmoretext = $main_filtered_posts.attr("data-btntext"),
      loadmoretextloading = $main_filtered_posts.attr("data-btntext_loading"),
      resultcount = $main_filtered_posts.attr("data-resultcount"),
      result_count_single_text = $main_filtered_posts.attr("data-result-count-single-text"),
      result_count_all_text = $main_filtered_posts.attr("data-result-count-all-text"),
      result_count_pagination_text = $main_filtered_posts.attr("data-result-count-pagination-text"),
      countposition = $main_filtered_posts.attr("data-countposition"),
      pagination_position = $main_filtered_posts.attr("data-pagination_position"),
      shortcode_name = $main_filtered_posts.attr("data-shortcode_name"),
      search = $main_filtered_posts.attr("data-search"),
      sortchanged = $main_filtered_posts.attr("data-sortchanged"),
      include_cats = $main_filtered_posts.attr("data-include_category"),
      include_tags = $main_filtered_posts.attr("data-include_tag"),
      include_taxomony = $main_filtered_posts.attr("data-include_taxomony"),
      include_term = $main_filtered_posts.attr("data-include_term"),
      exclude_cats = $main_filtered_posts.attr("data-exclude_category"),
      exclude_tags = $main_filtered_posts.attr("data-exclude_tags"),
      exclude_posts = $main_filtered_posts.attr("data-post_exclude"),
      hide_non_purchasable = $main_filtered_posts.attr("data-hide_non_purchasable"),
      show_hidden_prod = $main_filtered_posts.attr("data-show_hidden_prod"),
      pagechanged = $main_filtered_posts.attr("data-pagechanged"),
      category_currently_in = $main_filtered_posts.attr("data-current_category"),
      current_custom_category = $main_filtered_posts.attr("data-current_custom_category"),
      current_custom_category_terms = $main_filtered_posts.attr("data-current_custom_category_terms"),
      current_author = $main_filtered_posts.attr("data-current_author"),
      has_map = $main_filtered_posts.attr("data-has-map"),
      map_center_post = $main_filtered_posts.attr("data-map-center-post"),
      hide_marker_label = $main_filtered_posts.attr("data-hide-marker-label"),
      map_selector = $main_filtered_posts.attr("data-map-selector"),
      map_cluster = $main_filtered_posts.attr("data-map-cluster"),
      marker_layout = $main_filtered_posts.attr("data-map-marker-layout"),
      map_all_posts = $main_filtered_posts.attr("data-map-all-posts"),
      loop_current_page = $main_filtered_posts.attr("data-current-page"),
      loop_custom_page = $main_filtered_posts.attr("data-custom-page"),
      loop_base_url = $main_filtered_posts.attr("data-base-url"),
      loadmore_icon = $main_filtered_posts.find(".dmach-loadmore, .divi-loadmore").first().attr("data-icon"),
      link_wholegrid = $main_filtered_posts.attr("data-link_wholegrid"),
      link_wholegrid_external = $main_filtered_posts.attr("data-wholegrid-external"),
      link_wholegrid_external_acf = $main_filtered_posts.attr("data-wholegrid-external_acf"),
      onload_cats = $main_filtered_posts.attr('data-onload_cats'),
      onload_tags = $main_filtered_posts.attr('data-onload_tags'),
      onload_taxonomy = $main_filtered_posts.attr('data-onload_tax'),
      onload_terms = $main_filtered_posts.attr('data-onload_terms');

  var $stockVisibilityModule = $main_filtered_posts.closest('.et_pb_row').find('#divi_filter.divi_filter_module').first();
  if (!$stockVisibilityModule.length) {
    $stockVisibilityModule = $main_filtered_posts.closest('.et_pb_section').find('#divi_filter.divi_filter_module').first();
  }
  if (!$stockVisibilityModule.length) {
    $stockVisibilityModule = jQuery('#divi_filter.divi_filter_module').first();
  }
  var stock_visibility_mode = $stockVisibilityModule.attr('data-stock-visibility-mode') || 'inherit';
  
  // Fallback: If sortorder is empty but orderby_value is set, parse orderby_value
  // This handles cases where data attributes weren't set on initial page load
  if ((!sortorder || sortorder === '') && orderby_value && orderby_value !== '') {
    var split_orderby = orderby_value.split('-');
    if (Array.isArray(split_orderby) && split_orderby.length > 1) {
      sortorder = split_orderby[0];
      sortasc = split_orderby[1];
    } else if (orderby_value === 'price') {
      sortorder = 'price';
      sortasc = 'asc';
    } else {
      sortorder = orderby_value;
      sortasc = 'desc';
    }
  }
  
  var data_fields = [];
  var filter_has_current_tax_term = false;

  var ul_classes = '';

  var current_loop_taxonomy = $main_filtered_posts.data('current-taxonomy');
  var current_loop_taxterm = $main_filtered_posts.data('current-taxterm');
  // here appen custom table and columns name value to ajax
  let acfCustomDatabase = [];
  if (jQuery("input[name='acf_custom_database[][table_map]']").length > 0 && jQuery("input[name='acf_custom_database[][column_map]']").length > 0) {
    jQuery("input[name='acf_custom_database[][table_map]']").each(function (index) {
      let tableMap = jQuery(this).val();
      let columnMap = jQuery("input[name='acf_custom_database[][column_map]']").eq(index).val();

      acfCustomDatabase.push({
          table_map: tableMap,
          column_map: columnMap
      });
    });
  }
  jQuery('.et_pb_checkbox_select_wrapper').removeClass('checkbox_select_expanded');

  if ($main_filtered_posts.find('.divi-filter-loop-container').length > 0) {
    if ($main_filtered_posts.find('.no-results-layout').length > 0) {
      ul_classes = $main_filtered_posts.find('.no-results-layout').data('classes');
    } else {
      ul_classes = $main_filtered_posts.find('.divi-filter-loop-container > ul').attr('class');
    }
  }

  if ($main_filtered_posts.hasClass('is_search_page')) {
    divi_append_url('is_search', true);
  }

  // GET FILTER VALUES
  var added_filter_items = [];
  jQuery('.et_pb_de_mach_filter_posts .divi-acf, .divi_filter_module .divi-acf').each(function (i, obj) {

    if (jQuery(this).closest('.et_pb_de_mach_search_posts_item').hasClass("conditional_hide")) {
      return true;
    }

    var filter_item_name = jQuery(this).data("name"),
        filter_item_val = jQuery(this).val(),
        input_type = jQuery(this).attr('data-filtertype'),
        acf_type = jQuery(this).closest('.et_pb_contact').find('.et_pb_contact_field').data('type');

    if ( filter_item_val === null ) filter_item_val = '';
    var val_type = jQuery(this).closest('.search_filter_cont').data('value-type');

    //////////////// CHECKBOX
    if (input_type === "divi-checkboxsingle" || input_type === "divi-checkboxmulti" || input_type === "customcategory" || input_type === "customtag") {

      if (jQuery(this).is('select')) {
        if (jQuery(this).prop('multiple')) {
          filter_item_val = daf_normalize_native_multiselect_val(filter_item_val);
        }
        if (!jQuery(this).closest('.search_filter_cont').hasClass('condition-field') || jQuery(this).find('option:selected').data('type') !== 'has-child') {
          if (filter_item_val !== "") {
            data_fields.push({
              fieldList: [{
                name: filter_item_name,
                val: filter_item_val,
                type: "radio",
                acf_type: acf_type,
                val_type: val_type
              }]
            });
          }
        } else {
          filter_item_val = '';
        }

        if (filter_item_name === current_loop_taxonomy) {
          jQuery(this).find('option').each(function () {
            if (jQuery(this).attr('value') === current_loop_taxterm) {
              filter_has_current_tax_term = true;
            }
          });
        }
      } else {
        var parent = jQuery(this).closest(".et_pb_contact_field_options_list");
        var checked = parent.find("input:checked");
        var checked_arr = [];
        checked.each(function () {
          if (!jQuery(this).closest('.search_filter_cont').hasClass('condition-field') || !( jQuery(this).parent().hasClass('is-collapsible') && jQuery(this).parent().data('prevent_collapse') === 'on' && jQuery(this).data('type') === 'has-child' ) ) {
            if (jQuery(this).val() !== '') {
              checked_arr.push(jQuery(this).val());
            }
          }
        });

        filter_item_val = checked_arr.join(",");

        if (added_filter_items.indexOf(filter_item_name) === -1 && filter_item_val !== '') {
          data_fields.push({
            fieldList: [{
              name: filter_item_name,
              val: filter_item_val,
              type: "radio",
              acf_type: acf_type,
              val_type: val_type
            }]
          });
        }

        if (filter_item_name === current_loop_taxonomy) {
          parent.find('input').each(function () {
            if (jQuery(this).val() === current_loop_taxterm) {
              filter_has_current_tax_term = true;
            }
          });
        }
      }
    } else if (input_type === "rangeslider") {

      // check if item is empty first
      if (filter_item_val !== "") {
        var range_val_array = filter_item_val.split(";");
        if (range_val_array.length > 1) {
          if (typeof jQuery(this).attr('data-current_max') !== 'undefined' && range_val_array[1] === jQuery(this).attr('data-current_max')) {
            range_val_array[1] = jQuery(this).attr('data-origin_max');
          }
          filter_item_val = range_val_array.join(';');
        }
        if ( reset_filter_clicked === true ) {
          filter_item_val = '';
        } else {
          data_fields.push({
            fieldList: [{
              name: filter_item_name,
              val: filter_item_val,
              type: "range",
              acf_type: acf_type,
              val_type: val_type
            }]
          });
        }
      }
    } else if (input_type === "customtaxonomy") {
      if (jQuery(this).is('select') && jQuery(this).prop('multiple')) {
        filter_item_val = daf_normalize_native_multiselect_val(filter_item_val);
      }
      if (filter_item_val !== "") {
        data_fields.push({
          fieldList: [{
            name: filter_item_name,
            val: filter_item_val,
            type: "customtaxonomy",
            acf_type: acf_type,
            val_type: val_type
          }]
        });
      }
    } else if (input_type === "acfselectmulitple") {
      if (filter_item_val !== "") {
        data_fields.push({
          fieldList: [{
            name: filter_item_name,
            val: filter_item_val,
            type: "acfselectmulitple",
            acf_type: acf_type,
            val_type: val_type
          }]
        });
      }
    } else if (input_type === "address") {
      if (filter_item_val !== "") {
        data_fields.push({
          fieldList: [{
            name: filter_item_name,
            val: filter_item_val,
            type: "map_address",
            acf_type: acf_type,
            val_type: val_type
          }]
        });
      }
    } else if (input_type === "radius") {
      if (filter_item_val !== "" && jQuery('.divi-acf.divi-acf-map').val() !== "" ) {
        data_fields.push({
          fieldList: [{
            name: filter_item_name,
            val: filter_item_val,
            type: "map_radius",
            acf_type: acf_type,
            val_type: val_type
          }]
        });
      }
    } else if (input_type === "datepicker" || input_type === "date_picker") {
      var $dateInput = jQuery(this);
      filter_item_val = dafCollectDatepickerFilterValue($dateInput);
      if (filter_item_val !== "" ) {
        data_fields.push({
          fieldList: [{
            name: filter_item_name,
            val: filter_item_val,
            type: "datepicker",
            acf_type: acf_type,
            val_type: val_type
          }]
        });
      }
    } else {

      // check if item is empty first
      if (filter_item_val !== "") {
        data_fields.push({
          fieldList: [{
            name: filter_item_name,
            val: filter_item_val,
            type: "other",
            acf_type: acf_type,
            val_type: val_type
          }]
        });
      }
    }

    if (added_filter_items.indexOf(filter_item_name) === -1 && filter_item_val !== '') {
      added_filter_items.push(filter_item_name);
    }
  });

  if (typeof search !== 'undefined' && search !== '' && reset_filter_clicked !== true) {
    data_fields.push({
      fieldList: [{
        name: 's',
        val: search,
        type: "search"
      }]
    });
  }

  if (reset_filter_clicked === true) {
    // Reset should send no active field filters.
    data_fields = [];
  }

  jQuery.each(data_fields, function (inx, obj) {
    var name_index = filter_item_name_arr.indexOf(obj['fieldList'][0]['name']);
    if (name_index !== -1) {
      data_fields[inx]['fieldList'][0]['val'] = filter_item_val_arr[name_index];
    }
  });

  // Guard against stale mirrored/hidden controls:
  // only keep field entries that are still active in the deduplicated filter arrays.
  // Keep search entries regardless, because they are not part of filter_item_name_arr.
  var activeFieldNames = {};
  jQuery.each(filter_item_name_arr, function(_, fieldName) {
    if (fieldName) {
      activeFieldNames[fieldName] = true;
    }
  });
  var dataFieldsBeforePrune = data_fields.length;
  data_fields = data_fields.filter(function(fieldGroup) {
    if (!fieldGroup || !fieldGroup.fieldList || !fieldGroup.fieldList.length) {
      return false;
    }
    var field = fieldGroup.fieldList[0];
    if (!field || !field.name) {
      return false;
    }
    if (field.type === 'search' || field.name === 's') {
      return true;
    }
    if (
      (field.type === 'datepicker' || field.type === 'date_picker' || field.type === 'range' || field.type === 'rangeslider') &&
      field.val &&
      String(field.val).trim() !== ''
    ) {
      return true;
    }
    return !!activeFieldNames[field.name];
  });

  // Keep AJAX in sync with the address bar when filters live only in the URL (e.g. search submit + pagination).
  var dfHasQuery = typeof window.location.search === 'string' && window.location.search.length > 1;
  if (dfHasQuery && reset_filter_clicked !== true) {
    try {
      var dfUrlParams = new URLSearchParams(window.location.search);
      var dfSkipParams = {
        filter: 1,
        page: 1,
        p_page: 1,
        paged: 1,
        orderby: 1,
        is_search: 1,
        post_type: 1,
        security: 1,
        action: 1,
        // Non-filter/system params that must never become meta filters.
        page_id: 1,
        p: 1,
        preview: 1,
        preview_id: 1,
        preview_nonce: 1,
        daf_debug: 1,
        lang: 1,
        // FOX/WOOCS and WPML currency switchers use ?currency= in the URL; not a product filter.
        currency: 1,
        woocs_currency: 1,
        // Map radius UI params (handled via map_address / map_radius types and server radius logic).
        map_radius: 1,
        map_radius_unit: 1,
        map_address_lat: 1,
        map_address_lng: 1,
        acf_map_lat: 1,
        acf_map_lng: 1,
        acf_map_field: 1,
        acf_map_radius: 1,
        acf_map_radius_type: 1,
        indirizzo: 1
      };
      dfUrlParams.forEach(function (dfVal, dfKey) {
        if (dfSkipParams[dfKey]) return;
        // CPT/archive pagination uses {post_type}_page in the URL; never treat as a filter (e.g. transactions_page).
        if (/_page$/i.test(dfKey)) return;
        if (dfKey.indexOf('utm_') === 0 || dfKey === 'gclid' || dfKey === 'fbclid') return;
        if (dfVal === '' || dfVal === null) return;
        var dfFound = false;
        jQuery.each(data_fields, function (dfI, dfO) {
          if (!dfO.fieldList || !dfO.fieldList[0] || dfO.fieldList[0].name !== dfKey) return;
          dfFound = true;
          if (!dfO.fieldList[0].val || String(dfO.fieldList[0].val).trim() === '') dfO.fieldList[0].val = dfVal;
        });
        if (!dfFound) {
          var dfFieldType = dafInferDatepickerFieldTypeForName(dfKey);
          if (!dfFieldType && /^\d{8}(;\d{8})?$/.test(String(dfVal))) {
            dfFieldType = 'datepicker';
          }
          if (!dfFieldType) {
            dfFieldType = 'other';
          }
          data_fields.push({ fieldList: [{ name: dfKey, val: dfVal, type: dfFieldType, acf_type: '', val_type: '' }] });
        }
        var dfIdx = filter_item_name_arr.indexOf(dfKey);
        if (dfIdx === -1) {
          filter_item_name_arr.push(dfKey);
          filter_item_id_arr.push('');
          filter_item_val_arr.push(encodeURIComponent(dfVal));
          filter_input_type_arr.push('');
        } else if (!filter_item_val_arr[dfIdx] || filter_item_val_arr[dfIdx] === '') filter_item_val_arr[dfIdx] = encodeURIComponent(dfVal);
      });
    } catch (dfE) {}
  }

  var filter_item_name_arr_string = filter_item_name_arr.join(", ");
  var filter_item_id_arr_string = filter_item_id_arr.join(", ");
  var filter_item_val_arr_string = filter_item_val_arr.join(", ");
  var filter_input_type_arr_string = filter_input_type_arr.join(", ");

  var current_page = 1;

  if (loadmore === 'on') {
    // Use loop's current page so each Load More request fetches the next page (fixes D4 duplicate posts)
    current_page = parseInt(loop_current_page, 10) || 1;

    // Align with the URL when the server HTML still has page 1 (e.g. ?filter=true&page=2 on first paint).
    var urlPageForLoadmore = dafParseArchiveUrlPageNum(loop_custom_page);
    if (urlPageForLoadmore > 1 && current_page === 1) {
      current_page = urlPageForLoadmore;
      $main_filtered_posts.attr('data-current-page', String(urlPageForLoadmore));
    }

    // Sort changes after Load More must always restart from page 1.
    // Also preserve the total loaded count so we can re-fetch all loaded items in sorted order.
    var isSortChangeAction = (sortchanged === 'true' || order_changed === true || order_changed === 'true');
    if (isSortChangeAction && current_page > 1) {
      var sortPostNumber = parseInt(postnumber, 10) || 1;
      if (!sortPreserveCount) {
        sortPreserveCount = sortPostNumber * current_page;
        $main_filtered_posts.attr("data-sort-preserve-count", sortPreserveCount);
      }

      dafLog('state', 'sort-page-reset', 'Resetting sort request to page 1 after load more', {
        previousPage: current_page,
        sortchanged: sortchanged,
        order_changed: order_changed,
        sortPreserveCount: sortPreserveCount,
        postnumber: sortPostNumber
      });

      current_page = 1;
      $main_filtered_posts.attr("data-current-page", '1');
      $main_filtered_posts.removeAttr("data-post_exclude");
      $main_filtered_posts.removeData("dafExcludeIds");
    }

    // If a real filter action runs after Load More, force page back to 1 so we don't
    // request a deep page of a newly filtered set (which can return too few/no posts).
    // Keep sort/pagination actions untouched because they manage their own page flow.
    var isPassiveLoadmoreAction = (pagechanged === 'true' || order_changed === 'true' || order_changed === true || paginationJustClicked === true);
    if (pagechanged === 'true') {
      $main_filtered_posts.removeAttr('data-pagechanged');
    }
    if (current_page > 1 && !reset_filter_clicked && !isPassiveLoadmoreAction) {
      dafLog('state', 'filter-page-reset', 'Resetting filter request to page 1 after load more', {
        previousPage: current_page,
        pagechanged: pagechanged,
        sortchanged: sortchanged,
        order_changed: order_changed,
        filterNamesCount: filter_item_name_arr.length,
        filterValuesCount: filter_item_val_arr.length
      });
      current_page = 1;
      $main_filtered_posts.attr("data-current-page", '1');
      $main_filtered_posts.removeAttr("data-post_exclude");
      $main_filtered_posts.removeData("dafExcludeIds");
    }
  } else {
    if (pagechanged === 'true') {
      current_page = parseInt(loop_current_page, 10) || 1;
      $main_filtered_posts.removeAttr("data-pagechanged");
    } else {
      var urlPageNum = dafParseArchiveUrlPageNum(loop_custom_page);
      if (!isNaN(urlPageNum) && urlPageNum > 1) {
        current_page = urlPageNum;
        $main_filtered_posts.attr('data-current-page', String(urlPageNum));
      } else {
        divi_append_url(loop_custom_page, '');
      }

      // Parity with load-more: a real filter change must not keep a deep URL page
      // (e.g. product_page=2) or page-2 results empty when the result set shrinks.
      var isPassiveStandardPaginationAction = (
        order_changed === 'true' ||
        order_changed === true ||
        paginationJustClicked === true ||
        sortchanged === 'true'
      );
      if (
        !is_first_load &&
        current_page > 1 &&
        !reset_filter_clicked &&
        !isPassiveStandardPaginationAction
      ) {
        dafLog('state', 'filter-page-reset-standard', 'Resetting filter request to page 1 after filter change (standard pagination)', {
          previousPage: current_page,
          sortchanged: sortchanged,
          order_changed: order_changed,
          paginationJustClicked: paginationJustClicked
        });
        current_page = 1;
        $main_filtered_posts.attr('data-current-page', '1');
        $main_filtered_posts.removeAttr("data-post_exclude");
        $main_filtered_posts.removeData("dafExcludeIds");
        divi_append_url(loop_custom_page, '');
      }
    }
  }
  // Reset must always restart paging from page 1.
  if (reset_filter_clicked === true) {
    current_page = 1;
    $main_filtered_posts.attr("data-current-page", '1');
    $main_filtered_posts.removeAttr("data-post_exclude");
    $main_filtered_posts.removeData("dafExcludeIds");
  }

  $main_filtered_posts.removeAttr("data-sortchanged");

  // Keep query/original-query resolution aligned with the normalized loop target (single .main-loop).
  var $loop_module = $main_filtered_posts;

  // Always use the original query snapshot for filtering, not the latest filtered query.
  // The snapshot is persisted outside loop updates via a global store keyed by loop.
  var post_var = dafGetOriginalQuery($loop_module);
  if (reset_filter_clicked === true) {
    var resetLoopVar = $loop_module.attr("data-loop-var");
    var baselineBeforeLoopVar = post_var;
    // On reset, prefer the stable loop baseline query when available.
    // This prevents a narrowed runtime query (e.g. transient post__in subset)
    // from collapsing max pages and hiding Load More.
    if (dafLooksLikeQueryJson(resetLoopVar)) {
      post_var = dafMergeResetLoopQueryJson(resetLoopVar, baselineBeforeLoopVar, $loop_module);
      dafRememberOriginalQuery($loop_module, post_var);
    }
  }
  
  if (!post_var) {
    // First time: prefer data-loop-var as it contains the base loop query
    // data-filter-var might already have URL filter params applied when page loaded with ?filter=true
    // BUT: When using Loop Templates mode, data-loop-var contains template settings, not WP_Query args
    // So we need to check if data-loop-var contains valid query (has post_type)
    var loopVar = $loop_module.attr("data-loop-var");
    var filterVar = $loop_module.attr("data-filter-var");
    
    if (loopVar) {
      try {
        var loopVarParsed = JSON.parse(loopVar);
        // Check if it's a valid WP_Query (has post_type) or just template settings
        if (loopVarParsed.post_type) {
          // data-loop-var has post_type, so it's a valid base query
          post_var = loopVar;
        } else if (reset_filter_clicked === true) {
          // When resetting, always prefer loopVar even if it's template settings
          // This ensures we don't use data-filter-var which may contain filtered query from URL params
          post_var = loopVar;
        } else if (filterVar) {
          // data-loop-var is template settings (Loop Templates mode), use data-filter-var instead
          // Only when NOT resetting (to avoid using filtered query on reset)
          post_var = filterVar;
        } else {
          // No valid query found, use loopVar anyway (will likely fail but better than nothing)
          post_var = loopVar;
        }
      } catch (e) {
        // JSON parse error, use loopVar as-is
        post_var = loopVar;
      }
    } else if (filterVar) {
      // Fallback to data-filter-var if data-loop-var doesn't exist
      // When resetting, we prefer loopVar, but if it doesn't exist, use filterVar as last resort
      // This prevents unnecessary page reloads
      post_var = filterVar;
    }
    if (post_var) {
      dafRememberOriginalQuery($loop_module, post_var);
    }
  }

  post_var = dafNormalizePostTypeQueryJson(post_var);

  // When reset is clicked, strip encoded filter constraints from the query param so the server
  // does not carry over stale URL-synced tax/meta from data-filter-var (SUP-24819).
  if (reset_filter_clicked === true && post_var) {
    post_var = dafStripEncodedFilterConstraintsForBaselineCount(post_var);
  }

  // Snapshot query JSON may still contain paged:1 from the last full page load; pagination is driven by
  // `current_page` on the request. Drop paged so it cannot disagree with the URL / pagination control.
  if (post_var && reset_filter_clicked !== true) {
    try {
      var pvPaged = JSON.parse(post_var);
      if (pvPaged && typeof pvPaged === 'object') {
        if (Object.prototype.hasOwnProperty.call(pvPaged, 'paged')) {
          delete pvPaged.paged;
          post_var = JSON.stringify(pvPaged);
        }
      }
    } catch (eStrip) {
      // leave post_var as-is
    }
  }
  
  // data-posttype is often a hyphen-joined token for multi post-type loops (e.g. events-location).
  // It is not a real CPT slug; the JSON query param already has post_type as an array — do not send the token.
  var data_posttype = $loop_module.attr("data-posttype");
  try {
    if (post_var) {
      var postVarForPt = JSON.parse(post_var);
      if (postVarForPt && Array.isArray(postVarForPt.post_type)) {
        var ptSlugs = postVarForPt.post_type.filter(function (t) {
          return t && String(t).trim();
        });
        if (ptSlugs.length > 1) {
          data_posttype = '';
        }
      }
    }
  } catch (e) {
    // Keep data_posttype from the attribute when JSON is invalid
  }
  
  var $filtered_posts_cont = $loop_module.closest('.filtered-posts-cont');
  var is_initial_no_results = $filtered_posts_cont.attr('data-initial-no-results') === '1';
  var original_post_ids = dafRememberInitialPostIds($loop_module);
  
  // Only reload page on reset if we truly have no query to work with AND it's an initial no results scenario
  // Otherwise, proceed with AJAX reset even if post_var might be imperfect
  if (reset_filter_clicked === true && is_initial_no_results && (!post_var || post_var === undefined || post_var === 'undefined')) {
    var baseUrl = window.location.href.split('?')[0];
    var urlParams = new URLSearchParams(window.location.search);
    var preservedParams = new URLSearchParams();
    
    ['page_id', 'p', 'post_type', 'preview_id', 'preview_nonce', 'preview'].forEach(function(param) {
      if (urlParams.has(param)) {
        preservedParams.set(param, urlParams.get(param));
      }
    });
    
    var finalUrl = baseUrl;
    if (preservedParams.toString()) {
      finalUrl += '?' + preservedParams.toString();
    }
    
    window.location.href = finalUrl;
    is_filtering = false;
    return;
  }

  if (jQuery('.main-loop').closest('.et_pb_de_mach_archive_loop').hasClass('wishlist_loop')) {
    var looptype = 'wishlist';
    var get_saved_types = jQuery('#wishlist_types').attr('data-types');
  } else {
    var looptype = 'normal';
    var get_saved_types = '';
  }

    // get data-disable-sticky-posts
    var disable_sticky_posts = $loop_module.attr("data-disable-sticky-posts");
    // get include-sticky-posts
    var include_sticky_posts = $loop_module.attr("data-include-sticky-posts");
    var stickypostsbehavior = $loop_module.attr("data-sticky-posts-behavior");
    // get data-include-sticky-posts-only
    var include_sticky_posts_only = $loop_module.attr("data-include-sticky-posts-only");
    
    // get data-filter-initial-only from #divi_filter filter
    var filter_initial_only = jQuery("#divi_filter").attr("data-filter-initial-only");
    var initial_post_ids = jQuery(".daf_filter_post_ids").val();
    if ((!initial_post_ids || String(initial_post_ids).trim() === '') && original_post_ids) {
      initial_post_ids = original_post_ids;
    }

    // get data-loop-var json
    // var loop_var = $loop_module.attr("data-loop-var");
    // if $loop_module.attr("data-loop-var") exsists
    var loop_var = '';
    if ( $loop_module.attr("data-loop-var") ) {
        try {
            loop_var = JSON.stringify(JSON.parse($loop_module.attr("data-loop-var")));
            loop_var = dafEnrichLoopVarJson(loop_var, $loop_module);
        } catch (e) {
            // If JSON parsing fails, use the raw value
            loop_var = $loop_module.attr("data-loop-var");
        }
    }

    // if module .divi-filter-pagination exists
    var $pagination_type;
    if ( jQuery('.divi-filter-pagination').length > 0 ) {
      $pagination_type = "divi-machine";
    } else {
      $pagination_type = "woocommerce";
    }

    var product_id = '';
    // On single product pages, pass the parent product ID so related/constrained
    // loops can re-apply product-page query constraints on filter AJAX.
    if (jQuery('body').hasClass('single-product')) {
      if (jQuery('.product_id').length > 0) {
        product_id = jQuery('.product_id').val();
      }
      if (!product_id) {
        var $body = jQuery('body');
        var bodyClass = $body.attr('class') || '';
        var postIdMatch = bodyClass.match(/(?:^|\s)postid-(\d+)(?:\s|$)/);
        var productIdMatch = bodyClass.match(/(?:^|\s)product-id-(\d+)(?:\s|$)/);
        if (postIdMatch && postIdMatch[1]) {
          product_id = postIdMatch[1];
        } else if (productIdMatch && productIdMatch[1]) {
          product_id = productIdMatch[1];
        } else {
          var $productEl = jQuery('.product[id^="product-"]').first();
          if ($productEl.length) {
            var elIdMatch = ($productEl.attr('id') || '').match(/^product-(\d+)$/);
            if (elIdMatch && elIdMatch[1]) {
              product_id = elIdMatch[1];
            }
          }
        }
      }
    }

    var wpml_current_language = jQuery('html').attr('lang');
    var language_code = wpml_current_language.split('-')[0]

  if (typeof filter_ajax_object === 'undefined' || !filter_ajax_object.security) {
    console.warn('filter_ajax_object is not defined. Filter functionality requires the filter script to be properly loaded.');
    is_filtering = false;
    return;
  }

  // When changing sort order with Load More, preserve the total loaded posts count
  // by temporarily using the sortPreserveCount as posts_per_page
  var postnumberToSend = postnumber;
  if (sortPreserveCount && loadmore === 'on') {
    postnumberToSend = sortPreserveCount;
    dafLog('state', 'filter-sort-preserve', 'Using preserved post count for sort change', {
      originalPostnumber: postnumber,
      sortPreserveCount: sortPreserveCount,
      loadmore: loadmore
    });
    // Clear the preserve count after using it (will be cleared after request)
    $main_filtered_posts.removeAttr("data-sort-preserve-count");
  }

  var hasActiveFieldFilters = false;
  for (var dafFi = 0; dafFi < filter_item_val_arr.length; dafFi++) {
    if (!dafFilterValueLooksInactive(filter_item_val_arr[dafFi])) {
      hasActiveFieldFilters = true;
      break;
    }
  }
  hasActiveFieldFilters = hasActiveFieldFilters || data_fields.length > 0;
  var hasActiveSearch = (typeof search !== 'undefined' && search !== '');
  var hasAnyActiveFilters = hasActiveFieldFilters || hasActiveSearch;
  var isPassiveStateChange = (pagechanged === 'true' || paginationJustClicked === true || order_changed === 'true' || sortchanged === 'true');
  var isClearAllSelection = (!reset_filter_clicked && !is_first_load && !hasAnyActiveFilters && !isPassiveStateChange);
  var isResetLikeRequest = (reset_filter_clicked === true);

  // Stable per-loop scope for server-side CSS/HTML rewrites (multi-loop pages; parity with load-more).
  var dafLoopClassScopeId = dafEnsureLoopScopeId($loop_module);

  var data = {
    'security': filter_ajax_object.security,
    'layoutid': layoutid,
    'looptype': looptype,
    'get_saved_types': get_saved_types,
    'noresults': noresults,
    'no_results_text': no_results_text,
    'filter_item_name': filter_item_name_arr_string,
    'filter_item_id': filter_item_id_arr_string,
    'filter_item_val': filter_item_val_arr_string,
    'filter_input_type': filter_input_type_arr_string,
    'orderby_param': orderby_value,
    'sortorder': sortorder,
    'sortasc': sortasc,
    'sorttype': sorttype,
    'sortchanged': sortchanged,
    'gridstyle': gridstyle,
    'columnscount': columnscount,
    'postnumber': postnumberToSend,
    'loadmore': loadmore,
    'loadmoretext': loadmoretext,
    'include_cats': include_cats,
    'include_tags': include_tags,
    'include_taxomony': include_taxomony,
    'include_term': include_term,
    'exclude_cats': exclude_cats,
    'exclude_tags': exclude_tags,
    'resultcount': resultcount,
    'result_count_single_text':result_count_single_text,
    'result_count_all_text':result_count_all_text,
    'result_count_pagination_text':result_count_pagination_text,
    'countposition': countposition,
    'pagination_position': pagination_position,
    'shortcode_name': shortcode_name,
    'loop_var': loop_var,
    'posttype': data_posttype || '',
    'loadmoretextloading': loadmoretextloading,
    'has_map': has_map,
    'map_all_posts': map_all_posts,
    'map_selector': map_selector,
    'map_center_post': map_center_post,
    'marker_layout': marker_layout,
    'current_page': current_page,
    'loop_custom_page': ( typeof loop_custom_page !== 'undefined' && loop_custom_page ) ? loop_custom_page : '',
    'loop_base_url': loop_base_url,
    'query': post_var,
    'daf_filter_scope_id': dafLoopClassScopeId,
    'daf_loadmore_scope_id': dafLoopClassScopeId,
    'is_reset': isResetLikeRequest ? '1' : '0',
    'is_clear_all_selection': isClearAllSelection ? '1' : '0',
    'loadmore_icon': loadmore_icon,
    'link_wholegrid': link_wholegrid,
    'link_wholegrid_external': link_wholegrid_external,
    'link_wholegrid_external_acf': link_wholegrid_external_acf,
    'hide_non_purchasable': hide_non_purchasable,
    'show_hidden_prod': show_hidden_prod,
    'stock_visibility_mode': stock_visibility_mode,
    'ul_classes': ul_classes,
    'filter_has_current_tax_term': filter_has_current_tax_term,
    'disable_sticky_posts': disable_sticky_posts,
    'include_sticky_posts': include_sticky_posts,
    'data-include-sticky-posts-only': include_sticky_posts_only,
    'pagination_type': $pagination_type,
    'product_id': product_id,
    'filter_initial_only': filter_initial_only,
    'initial_post_ids': initial_post_ids,
    'original_post_ids': original_post_ids,
    "sticky_posts_behavior":stickypostsbehavior,
    'lang' : language_code,
    'filter_url_query': (typeof window.location.search === 'string' && window.location.search.length > 1) ? window.location.search : '',
    'acfCustomDatabase': acfCustomDatabase,
    data_fields
  };

  // DEBUG: Log sorting values being sent to REST API
  dafLog('state', 'filter-sorting', 'Sorting values in AJAX request', {
    sortorder: sortorder,
    sortasc: sortasc,
    orderby_value: orderby_value,
    sorttype: sorttype,
    sortchanged: sortchanged,
    data_sortorder_attr: $main_filtered_posts.attr("data-sortorder"),
    data_sortasc_attr: $main_filtered_posts.attr("data-sortasc"),
    data_orderbyvalue_attr: $main_filtered_posts.attr("data-orderbyvalue")
  });

  if (typeof $main_filtered_posts.attr('data-groupping-taxonomy') !== 'undefined') {
    data.groupping_taxonomy = $main_filtered_posts.attr('data-groupping-taxonomy');
  }

  if (typeof current_loop_taxonomy !== 'undefined') {
    data.current_loop_taxonomy = current_loop_taxonomy;
  }

  if (typeof exclude_posts !== 'undefined' ) {
    data.exclude_posts = exclude_posts;
  }

  if (typeof current_loop_taxterm !== 'undefined') {
    data.current_loop_taxterm = current_loop_taxterm;
  }

  if (sortorder === 'acf_date_picker') {
    data.acf_order_field = $main_filtered_posts.attr("data-acf-order-field");
    data.acf_order_method = $main_filtered_posts.attr("data-acf-order-method");
    data.acf_order_end_field = $main_filtered_posts.attr("data-acf-order-end-field");
  }
  if (sortorder === 'acf_field') {
    data.acf_sort_field = $main_filtered_posts.attr("data-acf-sort-field");
  }
  if (jQuery('.divi-acf-map').length > 0) {
    var $mapAddressInput = jQuery('.divi-acf-map').first();
    var mapCoords = dafMapAddressFieldGetCoords($mapAddressInput);
    data.acf_map_field = $mapAddressInput.attr('name');
    data.acf_map_lat = mapCoords.lat;
    data.acf_map_lng = mapCoords.lng;
    var $mapRadiusControl = $mapAddressInput.closest('.search_filter_cont').find('.divi-acf-map-radius').first();
    if (!$mapRadiusControl.length) {
      $mapRadiusControl = jQuery('.divi-acf-map-radius').first();
    }
    data.acf_map_radius = $mapRadiusControl.val();
    data.acf_map_radius_type = $mapRadiusControl.data('radius-type');
  }

  var hasResetDefaults =
    (typeof onload_cats !== 'undefined' && onload_cats !== "") ||
    (typeof onload_tags !== 'undefined' && onload_tags !== "") ||
    (
      typeof onload_taxonomy !== 'undefined' &&
      onload_taxonomy !== "" &&
      typeof onload_terms !== 'undefined' &&
      onload_terms !== ""
    );

  if ( ( paginationJustClicked && is_first_load ) || ( reset_filter_clicked === true && hasResetDefaults ) ) {
    if (onload_cats !== "") {
      data.onload_cats = onload_cats;
    }

    if (onload_tags !== "") {
      data.onload_tags = onload_tags;
    }

    if (onload_taxonomy !== "" && onload_terms !== "") {
      data.onload_taxonomy = onload_taxonomy;
      data.onload_terms = onload_terms;
    }
  }

  if (layoutid === 'none') {
    data.show_rating = $main_filtered_posts.attr('data-show_rating');
    data.show_price = $main_filtered_posts.attr('data-show_price');
    data.show_title = $main_filtered_posts.attr('data-show_title');
    data.show_excerpt = $main_filtered_posts.attr('data-show_excerpt');
    data.show_add_to_cart = $main_filtered_posts.attr('data-show_add_to_cart');
  }

  data.show_sort = $main_filtered_posts.attr('data-show_sort');

  // FOX/WOOCS Currency Switcher - send currency with request for native support
  // When FOX adds 'divi-ajax-filter' to their $allow array, this enables instant conversion
  if (typeof window.woocs_current_currency !== 'undefined' && window.woocs_current_currency) {
    var woocs_curr = window.woocs_current_currency;
    if (typeof woocs_curr === 'object') {
      data.woocs_currency = woocs_curr.name || woocs_curr.code || woocs_curr.currency || '';
    } else {
      data.woocs_currency = woocs_curr;
    }
  }

  if (typeof d5_filter_ajax_object !== 'undefined' && d5_filter_ajax_object.wholesale_role) {
    data.wholesale_role = d5_filter_ajax_object.wholesale_role;
  }

  const restFilterUrl = d5_filter_ajax_object.restUrl + 'filter';
  
  // Add debug parameter if debug mode is enabled.
  // Include module-level dafDebug so reset/cleanup that strips ?daf_debug=1 from the URL
  // does not drop server debug on the next filter request (get_count already uses dafDebug).
  if (window.location.search && window.location.search.indexOf('daf_debug=1') !== -1) {
    dafDebug = true;
  }
  const isDebugEnabled = !!(dafDebug ||
    window.DE_DAF_DEBUG ||
    (typeof localStorage !== 'undefined' && localStorage.getItem('daf_debug') === '1') ||
    (window.location.search && window.location.search.indexOf('daf_debug=1') !== -1));
  if (isDebugEnabled) {
    data.debug = '1';
    dafLog('state', 'request', 'Debug mode enabled, adding debug=1 to request');
    
    // Debug: Log what's being sent in the request
    var request_debug = {
      query_param: post_var ? (post_var.substring(0, 300) + (post_var.length > 300 ? '...' : '')) : 'NOT SET',
      query_param_length: post_var ? post_var.length : 0,
      loop_var: loop_var || 'NOT SET',
      initial_post_ids: initial_post_ids || 'NOT SET',
      original_post_ids_snapshot: original_post_ids || 'NOT SET',
      sortorder: sortorder || 'NOT SET',
      sortasc: sortasc || 'NOT SET',
      orderby_value: orderby_value || 'NOT SET',
      pagination_compare_hint: 'First-paint snapshot [1) First paint] is not filtered page 1. To verify pagination, compare two responses: filtered current_page 1 vs 2 (same filters). ids_also_on_previous_filter_response must be empty after 1→2.'
    };
    
    // Try to extract post_type from query
    if (post_var) {
      try {
        var query_parsed = JSON.parse(post_var);
        request_debug.query_post_type = query_parsed.post_type || 'NOT SET IN QUERY';
        request_debug.query_orderby = query_parsed.orderby || 'NOT SET IN QUERY';
      } catch (e) {
        request_debug.query_parse_error = e.message;
      }
    }
    
    dafLog('state', 'request-data', 'Data being sent to REST API:', request_debug);
  }
  
  // Generate CID if not already defined in outer scope
  var filter_cid = (typeof cid !== 'undefined') ? cid : (Date.now() + '-' + Math.random().toString(36).slice(2, 8));
  var isResetRequest = isResetLikeRequest;
  dafLog('state', 'reset-debug', isResetRequest ? '[3) ON RESET] Request payload snapshot' : '[2) AFTER FILTER] Request payload snapshot', {
    cid: filter_cid,
    is_reset: isResetRequest,
    is_clear_all_selection: isClearAllSelection,
    data_fields_count: data_fields.length,
    url: window.location.href,
    filter_item_name: filter_item_name_arr,
    filter_item_val: filter_item_val_arr,
    original_post_ids: original_post_ids || '',
    query_summary: dafSummarizeQueryForDebug(post_var),
    loop_data_current_page: $main_filtered_posts.attr('data-current-page'),
    loop_data_postnumber: $main_filtered_posts.attr('data-postnumber'),
    loop_data_loadmore: $main_filtered_posts.attr('data-loadmore'),
    request_current_page: typeof data.current_page !== 'undefined' ? data.current_page : 'NOT SET',
    pagination_compare_hint: 'First paint [1) First paint] is not filtered page 1. For pagination, compare filtered page 1 vs 2; watch ids_also_on_previous_filter_response in Response applied.'
  });
  var filterRequestStartTime = performance.now();
  dafLog('perf', 'filter', 'Starting filter request', 'CID: ' + filter_cid);

  // Always restore filter UI state after filter request.
  // Count refresh callbacks should not be responsible for unlocking UI.
  function dafResetFilterUiState($targetLoop) {
    jQuery('.divi-acf').removeProp('disabled');
    jQuery('.divi-acf').removeAttr('disabled');
    jQuery('#divi_filter').css('pointer-events', 'all');
    jQuery('.et_pb_de_mach_search_posts_item,.et_pb_de_mach_orderby,.divi-filter-result-count').animate({ "opacity": 1 }, 250);
    if ($targetLoop && $targetLoop.length) {
      $targetLoop.closest('.filtered-posts-cont').find('.ajax-loading').remove();
    }
  }

  filter_ajax_request = jQuery.ajax({
    url: restFilterUrl,
    data: JSON.stringify(data),
    type: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    contentType: 'application/json',
    timeout: 30000,
    beforeSend: function (xhr) {
      var restNonce = '';
      if (window.d5_filter_ajax_object && window.d5_filter_ajax_object.nonce) {
        restNonce = window.d5_filter_ajax_object.nonce;
      } else if (window.loadmore_ajax_object && window.loadmore_ajax_object.rest_nonce) {
        restNonce = window.loadmore_ajax_object.rest_nonce;
      } else if (window.filter_ajax_object && window.filter_ajax_object.rest_nonce) {
        restNonce = window.filter_ajax_object.rest_nonce;
      }
      if (restNonce) {
        xhr.setRequestHeader('X-WP-Nonce', restNonce);
      }
      jQuery.event.trigger({
        type: "divi_filter_before"
      });
      is_filtering = true;
      // $main_filtered_posts.prepend('<div class="ajax-loading"><div class="spinner donut-cont"></div></div>');
      $main_filtered_posts.closest('.filtered-posts-cont').find('.filtered-posts-loading').prepend('<div class="ajax-loading"><div class="lines"><div class="line"></div><div class="line"></div><div class="line"></div></div><div class="spinner donut-cont"><div class="donut"></div></div><div class="spinner donutmulti-cont"><div class="donut multi"></div></div><div class="spinner ripple-cont"><div class="ripple"></div></div></div>');
      jQuery('#divi_filter').css('pointer-events', 'none');
      jQuery('.divi-acf').attr('disabled', 'disabled');
      jQuery('.divi-acf.js-range-slider').each(function () {
        var irs_data = jQuery(this).data("ionRangeSlider");
        if (typeof irs_data !== 'undefined') {
          irs_data.update({ from_fixed: true, to_fixed: true });
        }
      });
      jQuery('.et_pb_de_mach_search_posts_item,.et_pb_de_mach_orderby,.divi-filter-result-count').animate({ "opacity": .5 }, 250);
    },
    success: function (data) {
      // Initialize $scrolltosection to prevent ReferenceError when used in scrollToPos/scrollToNeg functions
      var $scrolltosection = null;
      var scrollto_fine_tune_dis = 0;
      
      var requestEndTime = performance.now();
      var requestDuration = requestEndTime - filterRequestStartTime;
      dafLogPerf('Filter Request (Network)', filterRequestStartTime, 'CID: ' + filter_cid);
      
      // Output debug info if present in response
      if (data && data.debug) {
        dafLog('state', 'server-debug', '=== SERVER-SIDE DEBUG INFO ===');
        
        // Show debug param received info first
        if (data.debug.debug_param_received) {
          dafLog('state', 'server-debug', 'Debug parameter check:', data.debug.debug_param_received);
        }
        
        // Show all debug keys for troubleshooting
        var debugKeys = Object.keys(data.debug);
        dafLog('state', 'server-debug', 'Available debug keys:', debugKeys);
        
        // Taxonomy filter processing
        if (data.debug.taxonomy_filter_processing && data.debug.taxonomy_filter_processing.length > 0) {
          dafLog('state', 'server-debug', 'Taxonomy filters processed:', data.debug.taxonomy_filter_processing);
          data.debug.taxonomy_filter_processing.forEach(function(filter, idx) {
            dafLog('state', 'server-debug', 'Taxonomy filter [' + idx + ']:', {
              name: filter.filter_name,
              value: filter.filter_value,
              type: filter.filter_type,
              is_in_post_taxonomies: filter.is_in_post_taxonomies,
              tax_query_added: filter.tax_query_added || 'NOT ADDED',
              tax_query_item: filter.tax_query_item || 'N/A'
            });
          });
        }
        
        // Non-taxonomy filter processing
        if (data.debug.non_taxonomy_filter_processing && data.debug.non_taxonomy_filter_processing.length > 0) {
          dafLog('warn', 'server-debug', '⚠️ Filters NOT recognized as taxonomies:', data.debug.non_taxonomy_filter_processing);
          data.debug.non_taxonomy_filter_processing.forEach(function(filter, idx) {
            dafLog('warn', 'server-debug', 'Non-taxonomy filter [' + idx + ']:', {
              name: filter.filter_name,
              value: filter.filter_value,
              type: filter.filter_type,
              is_in_post_taxonomies: filter.is_in_post_taxonomies,
              post_taxonomies: filter.post_taxonomies,
              post_type: filter.post_type
            });
          });
        }
        
        // Final query args
        if (data.debug.args_before_wp_query) {
          dafLog('state', 'server-debug', 'Final query args before WP_Query:', {
            tax_query: data.debug.args_before_wp_query.tax_query_exact,
            taxonomy_related_args: data.debug.args_before_wp_query.taxonomy_related_args
          });
        }
        
        // Query results
        if (data.debug.after_query) {
          dafLog('state', 'server-debug', 'Query results:', {
            found_posts: data.debug.after_query.found_posts,
            post_count: data.debug.after_query.post_count,
            sample_post_ids: data.debug.after_query.sample_post_ids
          });
        }
        
        // Other debug info
        if (data.debug['2_decoded_args']) {
          dafLog('state', 'server-debug', 'Decoded args:', data.debug['2_decoded_args']);
        }
        if (data.debug['3_final_args_before_query']) {
          dafLog('state', 'server-debug', 'Final args before query:', data.debug['3_final_args_before_query']);
        }
        
        // If no specific debug info found, show the full debug object (truncated)
        if (!data.debug.taxonomy_filter_processing && 
            !data.debug.non_taxonomy_filter_processing && 
            !data.debug.args_before_wp_query && 
            !data.debug.after_query) {
          dafLog('warn', 'server-debug', '⚠️ No detailed debug info found. Full debug object:', JSON.stringify(data.debug, null, 2).substring(0, 1000));
        }
      } else if (data && !data.debug) {
        dafLog('warn', 'server-debug', '⚠️ No debug object in response. Response keys:', Object.keys(data));
      }
      
      // Log server-side performance if available
      if (data && data.performance) {
        dafLogPerformanceSummary(data.performance, 'filter');
      }
      
      var domUpdateStartTime = performance.now();
      var $filteredPostsContBeforeUpdate = $main_filtered_posts.closest('.filtered-posts-cont');
      var hadNoResultsBeforeUpdate = $filteredPostsContBeforeUpdate.hasClass('no-results') ||
        $main_filtered_posts.find('.no-results-layout').length > 0 ||
        $filteredPostsContBeforeUpdate.attr('data-initial-no-results') === '1';
      var facetsNeedCountRecovery = dafFilterFacetsNeedCountRecovery();
      
      if (data) {
        if (!(paginationJustClicked && is_first_load)) {
          is_first_load = false;
        }

        // var newurl_correct = data.newurl.replace('%5B0%5D','')
        // window.history.pushState("", "", newurl_correct);
        jQuery('.divi-acf.js-range-slider').each(function () {
          var irs_data = jQuery(this).data("ionRangeSlider");
          if (typeof irs_data !== 'undefined') {
            irs_data.update({ from_fixed: false, to_fixed: false });
          }
        });

        if (data.posts && typeof window.dafEnsureFilterLoopContainer === 'function') {
          window.dafEnsureFilterLoopContainer($main_filtered_posts);
        }

        if (
          ($main_filtered_posts.find(' > .loop-grid').length > 0 || $main_filtered_posts.find(' > .no-results-layout').length > 0) ||
          ($main_filtered_posts.find(' > .divi-filter-loop-container > .loop-grid').length > 0 || $main_filtered_posts.find(' > .divi-filter-loop-container > .no-results-layout').length > 0)
        ) {
          var result_parent;
          if ($main_filtered_posts.find(' > .divi-filter-loop-container').length > 0) {
            if ($main_filtered_posts.find(' > .divi-filter-loop-container > .no-results-layout').length > 0) {
              result_parent = $main_filtered_posts.find(' > .divi-filter-loop-container > .no-results-layout').parent();
            } else {
              result_parent = $main_filtered_posts.find(' > .divi-filter-loop-container > .loop-grid').parent();
            }
          } else {
            if ($main_filtered_posts.find(' > .no-results-layout').length > 0) {
              result_parent = $main_filtered_posts.find(' > .no-results-layout').parent();
            } else {
              result_parent = $main_filtered_posts.find(' > .loop-grid').parent();
            }
          }
          $main_filtered_posts.find('.loop-grid').remove();
          $main_filtered_posts.find('.no-results-layout').remove();
          var $filteredPostsMarkup = window.dafJqueryFromPostsHtml
            ? window.dafJqueryFromPostsHtml(data.posts, false)
            : data.posts;
          result_parent.append($filteredPostsMarkup);
        } else if ($main_filtered_posts.find('ul').length > 0) {
          var result_parent;
          result_parent = $main_filtered_posts.find('ul').parent();
          $main_filtered_posts.find('ul').remove();
          var $filteredPostsListMarkup = window.dafJqueryFromPostsHtml
            ? window.dafJqueryFromPostsHtml(data.posts, false)
            : data.posts;
          result_parent.prepend($filteredPostsListMarkup);
        } else if (data.posts && typeof window.dafEnsureFilterLoopContainer === 'function') {
          var $emptyLoopContainer = window.dafEnsureFilterLoopContainer($main_filtered_posts);
          var $emptyLoopMarkup = window.dafJqueryFromPostsHtml
            ? window.dafJqueryFromPostsHtml(data.posts, false)
            : data.posts;
          $emptyLoopContainer.append($emptyLoopMarkup);
        }
        $main_filtered_posts.find('.df-inner-styles').remove();
        $main_filtered_posts.find('.df-loadmore-inner-styles').remove();
        jQuery('head style.daf-runtime-inline-style[data-daf-runtime="1"]').remove();
        if (window.dafAppendInlineCss && typeof window.dafAppendInlineCss === 'function') {
          window.dafAppendInlineCss($main_filtered_posts, data.css_output);
        } else if (data.css_output && typeof data.css_output === 'string') {
          // Safety fallback: keep CSS application working even if helper scope/order changes.
          var fallbackCss = data.css_output.trim().replace(/<style\b[^>]*>/gi, '').replace(/<\/style>/gi, '').replace(/<[^>]+>/g, '').trim();
          if (fallbackCss) {
            var $fallbackStyle = jQuery('<style type="text/css" class="daf-runtime-inline-style" data-daf-runtime="1"></style>');
            $fallbackStyle.text(fallbackCss);
            jQuery('head').append($fallbackStyle);
          }
        }

        $main_filtered_posts.attr('data-current-page', data.loadmore_param.current_page);

        if (data.loadmore_param.current_page === 1) {
          $main_filtered_posts.attr('data-max-page', data.loadmore_param.max_num_pages);
        }

        if (data.returned_post_ids && Array.isArray(data.returned_post_ids) && data.returned_post_ids.length > 0) {
          $main_filtered_posts.data('dafExcludeIds', data.returned_post_ids.map(function(id) { return parseInt(id, 10); }));
        }

        $main_filtered_posts.removeClass('has-result').removeClass('no-results-layout').addClass(data.filter_result);

        var $filtered_posts_cont = $main_filtered_posts.closest('.filtered-posts-cont');
        var has_no_results = $main_filtered_posts.find('.no-results-layout').length > 0;
        var $grid_list_switcher = $filtered_posts_cont.find('.divi-engine-grid-list-view-switcher');

        if (has_no_results) {
          $filtered_posts_cont.addClass('no-results');
          if ($grid_list_switcher.length > 0) {
            $grid_list_switcher.hide();
          }
          // Ensure pointer-events are re-enabled if no results
          jQuery('#divi_filter').css('pointer-events', 'all');
        } else {
          $filtered_posts_cont.removeClass('no-results');
          $filtered_posts_cont.removeAttr('data-initial-no-results');
          if ($grid_list_switcher.length > 0) {
            $grid_list_switcher.show();
          }
        }

        if (data.before_shop_loop) {
          // module + parsed HTML
          const $module = $main_filtered_posts.closest('.et_pb_module');
          const $ctx    = $module.find('.et_pb_module_inner');
          const $before = jQuery(data.before_shop_loop);

          // 1) clean existing widgets anywhere in the module
          $ctx.find('.woocommerce-result-count, .divi-filter-result-count, .woocommerce-ordering').remove();

          // 2) remove EVERYTHING before the tags (no whitelist)
          $module.find('.filter-param-tags').prevAll().remove();

          // 3a) if server sent two result counts in $before, keep only the first
          const $beforeCounts = $before.find('.woocommerce-result-count');
          if ($beforeCounts.length > 1) {
            $beforeCounts.slice(1).remove();
          }

          // insert fresh markup
          $module.find('.filter-param-tags').before($before);

          // 3b) belt-and-braces: if anything still resulted in two counts in the DOM, prune them now
          const $allCounts = $module.find('.woocommerce-result-count');
          if ($allCounts.length > 1) {
            $allCounts.slice(1).remove();
          }
        }


        if (typeof data.after_shop_loop !== 'undefined') {
          $main_filtered_posts.closest('.filtered-posts-cont').nextAll().remove();
          $main_filtered_posts.closest('.filtered-posts-cont').after(data.after_shop_loop);
        }
        if (data.inline_js && typeof data.inline_js === 'string') {
          dafLog('state', 'inline-js', 'Queued inline_js from response', {
            cid: filter_cid,
            length: data.inline_js.length,
            has_markerclusterer: data.inline_js.indexOf('MarkerClusterer') !== -1,
            has_setinterval: data.inline_js.indexOf('setInterval') !== -1,
            has_google_marker: data.inline_js.indexOf('new google.maps.Marker') !== -1,
            preview: data.inline_js.substring(0, 220)
          });
        }

        if (data.loadmore_param.current_page === 1) {
          $main_filtered_posts.attr('data-max-page', data.loadmore_param.max_num_pages);
        }

        var nextFilterVar = data.loadmore_param.post_var;
        if (isResetRequest && nextFilterVar) {
          var resetLoopVarForStore = $main_filtered_posts.attr('data-loop-var');
          if (dafLooksLikeQueryJson(resetLoopVarForStore)) {
            nextFilterVar = dafMergeResetLoopQueryJson(resetLoopVarForStore, nextFilterVar, $main_filtered_posts);
          }
          dafRememberOriginalQuery($main_filtered_posts, nextFilterVar);
        }
        $main_filtered_posts.attr('data-filter-var', nextFilterVar);
        var responseQuerySummary = dafSummarizeQueryForDebug(
          data && data.loadmore_param ? data.loadmore_param.post_var : ''
        );
        var _dafVisAfter = dafGetVisiblePostIds($main_filtered_posts);
        var _dafDbg = window.__dafPaginationDebug = window.__dafPaginationDebug || {};
        var _dafPrev = _dafDbg.prev_filter_response_visible_ids || [];
        var _dafHadPriorFilterResponse = _dafPrev.length > 0;
        var _dafOverlapPrev = _dafHadPriorFilterResponse
          ? _dafVisAfter.filter(function (id) {
            return _dafPrev.indexOf(id) !== -1;
          })
          : [];
        var _dafBaseCsv = _dafDbg.baseline_initial_post_ids_csv || '';
        var _dafBaseIds = _dafBaseCsv
          ? _dafBaseCsv.split(',').map(function (s) {
            return parseInt(s, 10);
          }).filter(function (n) {
            return n > 0;
          })
          : [];
        var _dafOverlapBaseline = _dafVisAfter.filter(function (id) {
          return _dafBaseIds.indexOf(id) !== -1;
        });
        var _dafRespPage = data && data.loadmore_param && data.loadmore_param.current_page !== undefined
          ? parseInt(data.loadmore_param.current_page, 10)
          : NaN;
        _dafDbg.prev_filter_response_visible_ids = _dafVisAfter.slice();
        dafLog(
          'state',
          'reset-debug',
          isResetRequest ? '[3) ON RESET] Response applied' : '[2) AFTER FILTER] Response applied',
          {
            cid: filter_cid,
            is_reset: isResetRequest,
            visible_ids: _dafVisAfter,
            response_query_summary: responseQuerySummary,
            pagination_overlap: {
              had_prior_filter_response: _dafHadPriorFilterResponse,
              ids_also_on_previous_filter_response: _dafHadPriorFilterResponse ? _dafOverlapPrev : null,
              ids_also_in_first_paint_baseline: !isNaN(_dafRespPage) && _dafRespPage > 1 ? null : _dafOverlapBaseline,
              pagination_note:
                !isNaN(_dafRespPage) && _dafRespPage > 1
                  ? 'Baseline overlap hidden on page 2+ (not a valid duplicate check). ids_also_on_previous_filter_response is null until a prior filter AJAX ran this session; then page 1 → page 2 must leave it empty.'
                  : 'ids_also_on_previous_filter_response is null on the first filter this session. After that, moving filtered page 1 → page 2 should keep it empty (no repeated posts).'
            },
            loadmore_param_page: data && data.loadmore_param ? data.loadmore_param.current_page : 'NOT SET'
          }
        );

        if ("undefined" !== typeof wc_add_to_cart_variation_params) {
          jQuery(".variations_form").each(function () {
            jQuery(this).wc_variation_form();
          })
        }

        jQuery(".single_add_to_cart_button").addClass("ajax_add_to_cart");

        if ("undefined" !== typeof ajax_disabled_products_class) {
          $("." + ajax_disabled_products_class + " .single_add_to_cart_button").removeClass("ajax_add_to_cart");
        }

        //resizeAllGridItems();
        //show_filter_counts();
        // same_height_cards();

        var shouldSkipEtPbMapInit = (has_map === 'on' && typeof map_selector !== 'undefined' && map_selector && jQuery(map_selector).length > 0);
        if (shouldSkipEtPbMapInit) {
          dafLog('state', 'map-update', 'Skipping et_pb_map_init during DAF map update to prevent duplicate base pins', {
            selector: map_selector
          });
        } else if ( $main_filtered_posts.find('.et_pb_map_container').length > 0 ) {
          $main_filtered_posts.find('.et_pb_map_container').each(function(){
            if (typeof et_pb_map_init === "function" && dafIsGoogleMapsReady()) {
              et_pb_map_init(jQuery(this));
            }
          });
        }

        // Debug: Log map update conditions
        dafLog('state', 'map-update', 'Map update check:', {
          has_map: has_map,
          map_all_posts: map_all_posts,
          map_selector: map_selector,
          map_selector_found: jQuery(map_selector).length,
          has_map_data: !!data.map_data,
          map_data_count: data.map_data ? data.map_data.length : 0
        });

        // Update map on filter when has_map is enabled.
        // If map_all_posts is on and this is a reset, restore the initial full marker set.
        if (has_map === 'on' && data.map_data && jQuery(map_selector).length > 0) {
          dafLog('state', 'map-update', 'Map update conditions met, updating markers');
          jQuery(map_selector).each(function () {

            var _this = jQuery(this);
            var map_obj = jQuery(this).data('map');
            dafLog('state', 'map-update', 'Map object:', { found: !!map_obj, selector: map_selector });
            if (
              map_obj &&
              typeof google !== 'undefined' &&
              google.maps
            ) {
              dafRemoveOrphanClusterIconOverlays(map_obj);
              dafDestroyMarkerClusterer(map_obj.markerClusterer);
              if (
                typeof window.markerClusterer !== 'undefined' &&
                window.markerClusterer &&
                (!window.markerClusterer.getMap || window.markerClusterer.getMap() === map_obj)
              ) {
                dafDestroyMarkerClusterer(window.markerClusterer);
                window.markerClusterer = undefined;
              }
              map_obj.markerClusterer = null;
            }
            var mapCacheKey = map_selector + '::' + jQuery(this).index();
            window.dafInitialMapData = window.dafInitialMapData || {};
            var hasCachedMapData = Array.isArray(window.dafInitialMapData[mapCacheKey]) && window.dafInitialMapData[mapCacheKey].length > 0;

            // Capture initial full marker set once, before we overwrite global marker arrays.
            // Read legacy PHP/inlined globals from window (strict modules do not create implicit globals).
            if (!hasCachedMapData && map_all_posts === 'on' && typeof window.locations !== 'undefined' && Array.isArray(window.locations) && window.locations.length > 0) {
              var initialLabels = (typeof window.labels !== 'undefined' && Array.isArray(window.labels)) ? window.labels : [];
              var initialInfoWindows = (typeof window.i_windows !== 'undefined' && Array.isArray(window.i_windows)) ? window.i_windows : [];
              window.dafInitialMapData[mapCacheKey] = window.locations.map(function(location, idx) {
                return {
                  lat: parseFloat(location.lat),
                  lng: parseFloat(location.lng),
                  infoview: typeof initialInfoWindows[idx] !== 'undefined' ? initialInfoWindows[idx] : '',
                  title: typeof initialLabels[idx] !== 'undefined' ? String(initialLabels[idx]) : ''
                };
              }).filter(function(item) {
                return !isNaN(item.lat) && !isNaN(item.lng);
              });
              hasCachedMapData = Array.isArray(window.dafInitialMapData[mapCacheKey]) && window.dafInitialMapData[mapCacheKey].length > 0;
            }

            var mapDataToRender = data.map_data;
            if (isResetRequest && map_all_posts === 'on' && hasCachedMapData) {
              mapDataToRender = window.dafInitialMapData[mapCacheKey];
              dafLog('state', 'map-update', 'Reset detected with map_all_posts=on, restoring cached full marker set', {
                selector: map_selector,
                cached_count: mapDataToRender.length
              });
            }
            var custom_marker_icon;
            if ( typeof $main_filtered_posts.attr('data-map_icon') !== 'undefined')  {
              custom_marker_icon = (typeof window.dafBuildCustomMarkerIcon === 'function')
                ? window.dafBuildCustomMarkerIcon($main_filtered_posts.attr('data-map_icon'))
                : { url: $main_filtered_posts.attr('data-map_icon') };
            }
            var markerPool = [];
            if (typeof window.markers !== "undefined" && Array.isArray(window.markers)) {
              markerPool = markerPool.concat(window.markers);
            }
            if (map_obj && Array.isArray(map_obj.markers)) {
              markerPool = markerPool.concat(map_obj.markers);
            }
            if (typeof window.markerClusterer !== "undefined" && window.markerClusterer && typeof window.markerClusterer.getMarkers === 'function') {
              markerPool = markerPool.concat(window.markerClusterer.getMarkers() || []);
            }
            if (map_obj && map_obj.markerClusterer && typeof map_obj.markerClusterer.getMarkers === 'function') {
              markerPool = markerPool.concat(map_obj.markerClusterer.getMarkers() || []);
            }

            var existingMarkers = markerPool.filter(function(marker, idx, arr) {
              return marker && typeof marker.setMap === 'function' && arr.indexOf(marker) === idx;
            });

            dafLog('state', 'map-update', 'Clearing existing markers before render', {
              selector: map_selector,
              marker_count: existingMarkers.length
            });

            existingMarkers.forEach(function(marker) {
              if (marker && typeof marker.setMap === 'function') {
                marker.setMap(null);
              }
            });

            dafDestroyMarkerClusterer(window.markerClusterer);
            if (
              map_obj &&
              map_obj.markerClusterer &&
              map_obj.markerClusterer !== window.markerClusterer
            ) {
              dafDestroyMarkerClusterer(map_obj.markerClusterer);
            }
            map_obj.markerClusterer = null;
            if (
              typeof window.markerClusterer !== 'undefined' &&
              window.markerClusterer &&
              (!window.markerClusterer.getMap || !map_obj || window.markerClusterer.getMap() === map_obj)
            ) {
              window.markerClusterer = undefined;
            }
            var markers = [];
            var locations = [];
            var labels = [];
            var i_windows = [];
            var markerClusterer;
            if (map_obj) {
              map_obj.markers = [];
            }
            if (map_cluster !== 'on') {
              jQuery.each(mapDataToRender, function (ind, map) {
                locations.push({ lat: parseFloat(map.lat), lng: parseFloat(map.lng) });
                if ( typeof hide_marker_label !== "undefined" && hide_marker_label === "off" ) {
                  labels.push((map.title || '').toString().charAt(0));
                } else {
                  labels.push("");
                }

                i_windows.push(map.infoview);
              });

              if (typeof map_obj !== 'undefined') {
                markers = locations.map((location, i) => {
                  var marker;
                  if ( typeof custom_marker_icon !== 'undefined' ) {
                    marker = new google.maps.Marker({
                      position: location,
                      label: labels[i],
                      icon: custom_marker_icon,
                      map: map_obj
                    });
                  } else {
                    marker = new google.maps.Marker({
                      position: location,
                      label: labels[i],
                      map: map_obj
                    });
                  }

                  if ( i === 0 && map_center_post === 'on' ) {
                    map_obj.setCenter(location);
                  }

                  var i_window = new google.maps.InfoWindow({
                    content: i_windows[i]
                  });

                  google.maps.event.addListener(map_obj, "click", (function () {
                        i_window.close()
                      }
                  ));

                  google.maps.event.addListener(marker, "click", (function () {
                        i_window.open(map_obj, marker);
                      }
                  ));

                  return marker;
                });
                map_obj.markers = markers;
              }
            } else {
              /* Marker Clusterer */
              jQuery.each(mapDataToRender, function (ind, map) {
                locations.push({ lat: parseFloat(map.lat), lng: parseFloat(map.lng) });
                if ( typeof hide_marker_label !== "undefined" && hide_marker_label === "off" ) {
                  labels.push((map.title || '').toString().charAt(0));
                } else {
                  labels.push("");
                }
                i_windows.push(map.infoview);
              });

              if (typeof map_obj !== 'undefined') {
                markers = locations.map((location, i) => {
                  var marker;
                  if ( typeof custom_marker_icon !== 'undefined' ) {
                    marker = new google.maps.Marker({
                      position: location,
                      icon: custom_marker_icon,
                      label: labels[i],
                    });
                  } else {
                    marker = new google.maps.Marker({
                      position: location,
                      label: labels[i],
                    });
                  }

                  if ( i === 0 && map_center_post === 'on' ) {
                    map_obj.setCenter(location);
                  }

                  var i_window = new google.maps.InfoWindow({
                    content: i_windows[i]
                  });

                  google.maps.event.addListener(map_obj, "click", (function () {
                        i_window.close()
                      }
                  ));

                  google.maps.event.addListener(marker, "click", (function () {
                        i_window.open(map_obj, marker);
                      }
                  ));

                  return marker;
                });

                var resolvedClusterImagePath = dafResolveClusterImagePath(
                  (typeof clusterer_obj !== 'undefined' && clusterer_obj) ? clusterer_obj.imgPath : ''
                );
                dafLog('state', 'map-update', 'Cluster imagePath resolved', {
                  selector: map_selector,
                  imagePath: resolvedClusterImagePath
                });

                dafPrepareMapForCluster(map_obj, _this);
                markers.forEach(function(marker) {
                  if (marker && typeof marker.setMap === 'function') {
                    marker.setMap(null);
                  }
                });
                markerClusterer = new MarkerClusterer(
                  map_obj,
                  markers,
                  dafClusterMarkerOptions(resolvedClusterImagePath)
                );
                map_obj.markers = markers;
                map_obj.markerClusterer = markerClusterer;
                dafBindClusterZoomGuard(map_obj, markerClusterer);
              }
            }
            // Keep window.* in sync for legacy map inline scripts (PHP) that read these globals.
            window.markers = markers;
            window.locations = locations;
            window.labels = labels;
            window.i_windows = i_windows;
            if (map_cluster === 'on' && typeof markerClusterer !== 'undefined') {
              window.markerClusterer = markerClusterer;
            }
            dafLog('state', 'map-update', 'Marker render complete', {
              selector: map_selector,
              rendered_count: Array.isArray(markers) ? markers.length : 0,
              source_count: Array.isArray(mapDataToRender) ? mapDataToRender.length : 0,
              is_reset: !!isResetRequest
            });

            if (
              !!(dafDebug ||
                window.DE_DAF_DEBUG ||
                (typeof localStorage !== 'undefined' && localStorage.getItem('daf_debug') === '1') ||
                (window.location.search && window.location.search.indexOf('daf_debug=1') !== -1))
            ) {
              [100, 500, 1500].forEach(function(delay) {
                setTimeout(function() {
                  var globalClusterCount =
                    (typeof markerClusterer !== 'undefined' &&
                      markerClusterer &&
                      typeof markerClusterer.getMarkers === 'function')
                      ? markerClusterer.getMarkers().length
                      : -1;
                  var mapClusterCount =
                    (map_obj &&
                      map_obj.markerClusterer &&
                      typeof map_obj.markerClusterer.getMarkers === 'function')
                      ? map_obj.markerClusterer.getMarkers().length
                      : -1;

                  dafLog('state', 'map-update', 'Post-render marker snapshot', {
                    selector: map_selector,
                    delay_ms: delay,
                    global_markers_len: (typeof markers !== 'undefined' && Array.isArray(markers)) ? markers.length : -1,
                    map_obj_markers_len: (map_obj && Array.isArray(map_obj.markers)) ? map_obj.markers.length : -1,
                    locations_len: (typeof locations !== 'undefined' && Array.isArray(locations)) ? locations.length : -1,
                    global_cluster_markers_len: globalClusterCount,
                    map_cluster_markers_len: mapClusterCount
                  });
                }, delay);
              });
            }
          });
        } else {
          // Log why map update was skipped
          if (has_map !== 'on') {
            dafLog('warn', 'map-update', 'Map update skipped: has_map is not "on"', { value: has_map });
          }
          if (!data.map_data) {
            dafLog('warn', 'map-update', 'Map update skipped: no map_data in response');
          }
          if (map_selector && jQuery(map_selector).length === 0) {
            dafLog('warn', 'map-update', 'Map update skipped: map_selector element not found', { selector: map_selector });
          }
        }

        if (jQuery.fn.fitVids) {
          jQuery('#main-content').fitVids({
            customSelector: "iframe[src^='http://www.hulu.com'], iframe[src^='http://www.dailymotion.com'], iframe[src^='http://www.funnyordie.com'], iframe[src^='https://embed-ssl.ted.com'], iframe[src^='http://embed.revision3.com'], iframe[src^='https://flickr.com'], iframe[src^='http://blip.tv'], iframe[src^='http://www.collegehumor.com']"
          });
        }
      } else {
        $main_filtered_posts.html('No posts found.');
      }

      if (typeof get_post_popup === 'function') {
        get_post_popup();
      }

      var is_searching = false;
      var hasNoResultsAfterUpdate = data
        ? ($main_filtered_posts.find('.no-results-layout').length > 0)
        : true;
      var forceCountRefresh = facetsNeedCountRecovery || (hadNoResultsBeforeUpdate && !hasNoResultsAfterUpdate);
      show_filter_counts($loop, {
        isInitialLoad: false,
        forceBaselineCounts: isClearAllSelection || isResetLikeRequest,
        forceCountRefresh: forceCountRefresh
      });
      


      if (jQuery(window).width() < 980) {
        if (jQuery(".de_ajax_filter_filter_posts").hasClass("auto_close_filter_mobile")) {
          jQuery('body').removeClass('mobile-filter-open');
          jQuery('#divi_filter').each(function () {
            if (jQuery(this).css('display') === 'block') {
              jQuery(this).slideToggle();

              if (jQuery(this).prev().is("a") && jQuery(this).prev().hasClass('mobile_toggle_trigger')) {
                var toggle_text = jQuery(this).prev().attr('data-toggle_text');
                jQuery(this).prev().attr('data-toggle_text', jQuery(this).prev().text());
                jQuery(this).prev().text(toggle_text);
              }
            }
          });
        }
      }

      var filter_settings = jQuery('#divi_filter').attr('data-settings');

      if (typeof filter_settings !== 'undefined') {
        var dataObj = JSON.parse(filter_settings);

        var scrollto = dataObj.scrollto,
            scrollto_where = dataObj.scrollto_where,
            scrollto_section = dataObj.scrollto_section,
            scrollto_fine_tune = dataObj.scrollto_fine_tune;

      } else {

        var scrollto = "",
            scrollto_where = "",
            scrollto_section = "",
            scrollto_fine_tune = "";

      }
      var pagi_scrollto = $loop_module.attr('data-pagi_scrollto');
      var pagi_scrollto_fine = $loop_module.attr('data-pagi_scrollto_fine');
      var loadmore_scrollto = $loop_module.attr('data-loadmore');
      var masonry_ajax_buffer = $loop_module.attr('data-masonry_ajax_buffer');

      var breakpoint, min_breakpoint;
      if (scrollto_where === 'all') {
        breakpoint = '5000';
        min_breakpoint = '0';
      } else if (scrollto_where === 'desktop') {
        breakpoint = '5000';
        min_breakpoint = '981';
      } else if (scrollto_where === 'tab_mob') {
        breakpoint = '980';
        min_breakpoint = '0';
      } else {
        breakpoint = '767';
        min_breakpoint = '0';
      }

      /**
       * Scroll to position with fine tune offset (positive direction)
       * 
       * FIX: Added safety checks to prevent "Cannot read properties of undefined (reading 'top')" error
       * This error occurred when $scrolltosection was undefined or empty, causing offset() to return undefined
       * 
       * @since [Date] - Added null/undefined checks to prevent TypeError
       */
      const scrollToPos = () => {
        // Safety check: Ensure $scrolltosection exists, has elements, and has a valid offset
        // This prevents the error: "Cannot read properties of undefined (reading 'top')"
        if (!$scrolltosection || !$scrolltosection.length || !$scrolltosection.offset()) {
          return;
        }
        jQuery('html, body').animate({
            scrollTop: $scrolltosection.offset().top + scrollto_fine_tune_dis
        }, 500);
      };

      /**
       * Scroll to position with fine tune offset (negative direction)
       * 
       * FIX: Added safety checks to prevent "Cannot read properties of undefined (reading 'top')" error
       * This error occurred when $scrolltosection was undefined or empty, causing offset() to return undefined
       * 
       * @since [Date] - Added null/undefined checks to prevent TypeError
       */
      const scrollToNeg = () => {
        // Safety check: Ensure $scrolltosection exists, has elements, and has a valid offset
        // This prevents the error: "Cannot read properties of undefined (reading 'top')"
        if (!$scrolltosection || !$scrolltosection.length || !$scrolltosection.offset()) {
          return;
        }
        jQuery('html, body').animate({
            scrollTop: $scrolltosection.offset().top - scrollto_fine_tune_dis
        }, 500);
      };

      if (paginationJustClicked === true) {
        if (pagi_scrollto === 'on') {
          $scrolltosection = $loop,
              scrollto_fine_tune = pagi_scrollto_fine ? pagi_scrollto_fine.replace('px', '') : 0;
              

          if (String(scrollto_fine_tune).match(/^-/)) {
            scrollto_fine_tune = scrollto_fine_tune.replace('-', '');
            scrollto_fine_tune_dis = parseInt(scrollto_fine_tune);
            if (jQuery(".et_pb_de_mach_filter_posts, .divi_filter_module").hasClass("auto_close_filter_mobile")) {
              setTimeout(scrollToNeg, 500);
            } else {
              scrollToNeg();
            }
          } else {
            scrollto_fine_tune_dis = parseInt(scrollto_fine_tune);
            if (jQuery(".et_pb_de_mach_filter_posts, .divi_filter_module").hasClass("auto_close_filter_mobile")) {
              setTimeout(scrollToPos, 500);
            } else {
              scrollToPos();
            }
          }
        }
      } else {
        if (scrollto === 'on') {
          if (jQuery(window).width() > min_breakpoint && jQuery(window).width() <= breakpoint) {

            if (jQuery('.' + scrollto_section).length > 0) {
              $scrolltosection = jQuery('.' + scrollto_section);
            } else {
              $scrolltosection = jQuery('.divi-filter-archive-loop');
            }


            scrollto_fine_tune = scrollto_fine_tune.replace('px', '');
            if (scrollto_fine_tune.match("^-")) {
              scrollto_fine_tune = scrollto_fine_tune.replace('-', '');
              scrollto_fine_tune_dis = parseInt(scrollto_fine_tune);
              if (jQuery(".et_pb_de_mach_filter_posts, .divi_filter_module").hasClass("auto_close_filter_mobile")) {
                setTimeout(scrollToNeg, 500);
              } else {
                scrollToNeg();
              }
            } else {
              scrollto_fine_tune_dis = parseInt(scrollto_fine_tune);
              if (jQuery(".et_pb_de_mach_filter_posts, .divi_filter_module").hasClass("auto_close_filter_mobile")) {
                setTimeout(scrollToPos, 500);
              } else {
                scrollToPos();
              }
            }

          }
        }
      }
      // for each .divi-filter-archive-loop.masonry
      // Only initialize Macy if it's available (prevents errors in editor where Macy might not be loaded)
      if (typeof Macy !== 'undefined') {
        jQuery('.grid-layout-masonry').each(function () {
          var masonry_data = jQuery(this).find('.divi-filter-archive-loop.masonry');
          
          var gutter_row_column = parseInt(masonry_data.attr('data-masonry-row-column'), 10) || 0,
              gutter_row_gap = parseInt(masonry_data.attr('data-masonry-row-gap'), 10) || 0,
              columns_desktop = parseInt(masonry_data.attr('data-masonry-columns-desktop'), 10) || 3,
              columns_tablet = parseInt(masonry_data.attr('data-masonry-columns-tablet'), 10) || 2,
              columns_mobile = parseInt(masonry_data.attr('data-masonry-columns-mobile'), 10) || 1;

          // Use specific DOM element to support multiple masonry modules on same page
          var containerElement = masonry_data.find('.divi-filter-loop-container .grid-posts.loop-grid')[0];
          if (!containerElement) {
            return;
          }

          var macyInstance = Macy({
            container: containerElement,
            trueOrder: false,
            waitForImages: true,
            margin: {
              x: gutter_row_column,
              y: gutter_row_gap
            },
            columns: columns_desktop,
            breakAt: {
              1200: columns_desktop,
              980: columns_tablet,
              767: columns_mobile
            }
          });

          macyInstance.runOnImageLoad(function () {
            macyInstance.recalculate(true);
          }, true);

          // Ensure recalculation when new items are loaded via AJAX
          jQuery(document).off('ajaxComplete').on('ajaxComplete', function () {
            macyInstance.recalculate(true);
          });
        });
      }


      var dafFinalizeFilterScripts = function() {
        if (window.dafRunFilterInlineJs) {
          window.dafRunFilterInlineJs(data);
        }
        if (window.dafInitMachGallerySliders) {
          window.dafInitMachGallerySliders($main_filtered_posts);
        }
      };

      if (window.dafNeedsSlickForFilterResponse && window.dafNeedsSlickForFilterResponse(data, $main_filtered_posts)) {
        window.dafEnsureSlick(dafFinalizeFilterScripts);
      } else {
        dafFinalizeFilterScripts();
      }

      jQuery('#divi_filter').css('pointer-events', 'all');

      if (typeof window.et_pb_init_modules === 'function') {
        //window.et_pb_init_modules();
      }

      // animate elements after ajax
        jQuery('.et-waypoint').each(function(){
            var $this = jQuery(this);
            var offset = $this.data('offset') || '100%';
            var handler = function(){
                $this.addClass('et-animated');
            };
            var waypoint = new Waypoint({
                element: $this[0],
                handler: handler,
                offset: offset
            });
        });
              
        jQuery('.variations_form').each(function() {
          jQuery(this).wc_variation_form();
          jQuery(this).trigger('check_variations');
        });
        

      var domUpdateEndTime = performance.now();
      var domUpdateDuration = domUpdateEndTime - domUpdateStartTime;
      dafLogPerf('DOM Update', domUpdateStartTime, 'CID: ' + filter_cid);
      
      var totalFilterTime = domUpdateEndTime - filterRequestStartTime;
      console.log('[DAF][Performance] Filter Complete:');
      console.log('  Total: ' + dafFormatTime(totalFilterTime));
      console.log('  Network: ' + dafFormatTime(requestDuration));
      console.log('  DOM Update: ' + dafFormatTime(domUpdateDuration));
      
      jQuery.event.trigger({
        type: "divi_filter_completed"
      });

      // Ensure loading/disabled state is reset even when count updates are skipped.
      dafResetFilterUiState($main_filtered_posts);
      
      is_filtering = false;
      reset_filter_clicked = false;
      page_clicked = false;
      order_changed = false;
      filter_by_address = false;

    },
    error: function(xhr, status, error) {
      if (status !== 'abort') {
          console.log('Error:', error);
      }
      dafResetFilterUiState($main_filtered_posts);
      is_filtering = false;
    }
  });

  return false;
}

function divi_remove_filters() {
  jQuery(".et_pb_contact_field_radio").removeClass("hidethis");

  jQuery('.refine-filters > span').each(function () {

    var filter_item_name = jQuery(this).attr("data-filter-name"),
        filter_item_val = jQuery(this).attr("data-filter-val");
    var filter_item_val_array = filter_item_val.split(",");

    var counts = {};

    jQuery.each(filter_item_val_array, function (key, value) {
      if (!counts.hasOwnProperty(value)) {
        counts[value] = 1;
      } else {
        counts[value]++;
      }
    });


    jQuery('input[data-name="' + filter_item_name + '"]').each(function () {

      if (filter_item_val_array.indexOf(jQuery(this).val()) > -1) {
      } else {
        jQuery(this).closest(".et_pb_contact_field_radio").addClass("hidethis");
      }
    });

  });
}

function show_hide_reset() {
  jQuery('.divi-filter-container').each(function(){
    var is_filter_selected = false;
    jQuery(this).find('.search_filter_cont').each(function () {
      var $field = jQuery(this).find('.et_pb_contact_field');
      var dataType = ($field.attr('data-filtertype') || $field.attr('data-type') || '').toString();
      switch (dataType) {
        case 'select':
          if (jQuery(this).find('.et_pb_contact_field select').eq(0).val() !== '')
            is_filter_selected = true;
          break;
        case 'checkbox':
        case 'divi-checkboxmulti':
          jQuery(this).find('.et_pb_contact_field_options_list').find('input').each(function () {
            if (jQuery(this).val() !== '' && jQuery(this).is(':checked')) {
              is_filter_selected = true;
            }
          });
          break;
        case 'radio':
        case 'divi-checkboxsingle':
          jQuery(this).find('.et_pb_contact_field_options_list').find('input').each(function () {
            if (jQuery(this).val() !== '' && jQuery(this).is(':checked')) {
              is_filter_selected = true;
            }
          });
          break;
        case 'range':
          var rangeData = jQuery(this).find(".js-range-slider").data("ionRangeSlider");
          if (typeof (rangeData) !== 'undefined') {
            if (rangeData.options.min !== rangeData.result.from || rangeData.options.max !== rangeData.result.to) {
              is_filter_selected = true;
            }
          }
          break;
        case 'input':
          jQuery(this).find('.et_pb_contact_field').find('input').each(function () {
            if (jQuery(this).val() !== '') {
              is_filter_selected = true;
            }
          });
          break;
        case 'datepicker':
        case 'date_picker':
          jQuery(this).find('.divi-acf').each(function () {
            var $dateInput = jQuery(this);
            var startDate = ($dateInput.attr('data-start_date') || '').toString().trim();
            var endDate = ($dateInput.attr('data-end_date') || '').toString().trim();
            var dateFieldType = ($dateInput.attr('data-field_type') || '').toString();
            var inputVal = ($dateInput.val() || '').toString().trim();

            if (inputVal === '' || startDate === '' || endDate === '') {
              return;
            }

            if (dateFieldType === 'range') {
              if (startDate !== endDate) {
                is_filter_selected = true;
              }
            } else {
              is_filter_selected = true;
            }
          });
          break;
      }
    });

    // Check if reset should always be shown (show_reset_on_update = off)
    // Check outer module first (where hide_reset_btn class is), then fallback to inner module
    var $outerModule = jQuery(this).closest('.et_pb_de_mach_filter_posts, .de_ajax_filter_filter_posts');
    var $innerModule = jQuery(this).closest('.divi_filter_module');
    
    // Check classes on both containers - prioritize outer module
    var hasHideResetBtn = $outerModule.hasClass('hide_reset_btn') || $innerModule.hasClass('hide_reset_btn');
    var hasShowResetAlways = $outerModule.hasClass('show_reset_always') || $innerModule.hasClass('show_reset_always');
    var hasShowResetAfterFilter = $outerModule.hasClass('show_reset_after_filter') || $innerModule.hasClass('show_reset_after_filter');
    var $filterModuleRoot = $outerModule.length > 0 ? $outerModule : $innerModule;
    if (!$filterModuleRoot.length) {
      $filterModuleRoot = jQuery(this).closest('.divi_filter_module, .et_pb_de_mach_filter_posts, .de_ajax_filter_filter_posts');
    }
    var $resetButtons = $filterModuleRoot.find('.reset-filters');
    
    // If hide_reset_btn is present WITH show_reset_after_filter, show button only when filter is selected
    // This handles the case: "Hide Reset Button" = ON + "Show Reset Button Only After Filter Change" = ON
    if (hasHideResetBtn && hasShowResetAfterFilter) {
      if (is_filter_selected) {
        $resetButtons.each(function () {
          this.style.setProperty('display', 'inline-block', 'important');
        });
      } else {
        $resetButtons.each(function () {
          this.style.setProperty('display', 'none', 'important');
        });
      }
      return;
    }
    
    // If only hide_reset_btn class is present (without show_reset_after_filter), let CSS handle it
    if (hasHideResetBtn) {
      // Remove any inline display styles to let CSS take over
      $resetButtons.each(function () {
        this.style.removeProperty('display');
      });
      return; // Skip the rest of the logic
    }
    
    if (hasShowResetAlways) {
      // Always show reset button when show_reset_on_update is off
      $resetButtons.each(function () {
        this.style.setProperty('display', 'inline-block', 'important');
      });
    } else if (hasShowResetAfterFilter) {
      // Only show reset button when filters are selected (show_reset_on_update is on)
      if (is_filter_selected) {
        $resetButtons.each(function () {
          this.style.setProperty('display', 'inline-block', 'important');
        });
      } else {
        $resetButtons.each(function () {
          this.style.setProperty('display', 'none', 'important');
        });
      }
    } else {
      // Fallback: hide if no filters selected
      if (!is_filter_selected) {
        $resetButtons.each(function () {
          this.style.setProperty('display', 'none', 'important');
        });
      }
    }
  });
}

// Loop Builder applies filters via divi-loop-filter.js and fires divi_filter_completed;
// legacy archive loops call show_hide_reset inside divi_find_filters_to_filter.
// These hooks keep reset visibility in sync when only divi-filter.min.js is updated.
jQuery(document).on('divi_filter_completed', function () {
  show_hide_reset();
});
jQuery(document).on('change input', '#divi_filter .divi-acf, .divi_filter_module .divi-acf', function () {
  show_hide_reset();
});

var get_sub_cat_ajax;

/**
 * Archive loop tax_query IN clauses restrict the loop query, not the filter UI.
 * Select filters keep PHP/URL-selected values; init_filters_from_url handles ?filter= params.
 */
function daf_skip_tax_query_sync_for_select(element) {
  return jQuery(element).is('select');
}

function init_filter_params() {
  // look for filter_var and check enable this option in the filter
  var post_var = jQuery('.divi-filter-archive-loop.main-loop').attr("data-filter-var");

  if (typeof (post_var) !== 'undefined') {
    var dataObj = JSON.parse(post_var);
    if (typeof (dataObj.meta_query) !== 'undefined') {
      jQuery.each(dataObj.meta_query, function (index, val) {

        if (val.key === '_weight') {
          val.key = 'product_weight';
        } else if (val.key === '_wc_average_rating') {
          val.key = 'product_rating';
        }
        
        if ( !jQuery('[data-name="' + val.key + '"]').closest(".et_pb_de_mach_search_posts_item").hasClass("uncheck_init_terms") ) {
          if (jQuery('[data-name="' + val.key + '"]').closest(".et_pb_de_mach_search_posts_item").hasClass("filter_params")) {
            if (jQuery('[data-name="' + val.key + '"]').closest(".et_pb_de_mach_search_posts_item").hasClass("filter_params_yes_title")) {
              var filter_param_type = "title";
            } else {
              var filter_param_type = "no-title";
            }
  
            var type = jQuery('[data-name="' + val.key + '"]').attr("data-field_type"),
                slug = jQuery('[data-name="' + val.key + '"]').data("name"),
                name = jQuery('[data-name="' + val.key + '"]').closest(".et_pb_de_mach_search_posts_item").find(".et_pb_contact_field_options_title ").html(),
                iris_to = jQuery('[data-name="' + val.key + '"]').closest(".et_pb_de_mach_search_posts_item").find(".irs-to").text(),
                irs_from = jQuery('[data-name="' + val.key + '"]').closest(".et_pb_de_mach_search_posts_item").find(".irs-from").text();
  
            if (type === "select") {
              if ( jQuery('[data-name="' + val.key + '"]').find('option:selected').val() !== '' ) {
                var value = jQuery('[data-name="' + val.key + '"]').find('option:selected').text();
                divi_filter_params(type, slug, value, name, filter_param_type, iris_to, irs_from);  
              }
            } else if (type === "radio" || type === "checkbox") {
              jQuery('[data-name="' + val.key + '"]:checked').each(function () {
                var value = jQuery(this).parent().find('.radio-label').attr('title');
                divi_filter_params(type, slug, value, name, filter_param_type, iris_to, irs_from);
              });
            } else {
              var value = jQuery('[data-name="' + val.key + '"]').val();
              divi_filter_params(type, slug, value, name, filter_param_type, iris_to, irs_from);
            }
          }
        }
      });
    }

    if (typeof (dataObj.tax_query) !== 'undefined') {
      jQuery.each(dataObj.tax_query, function (index, val) {

        if (typeof val === 'object' && typeof val.relation !== 'undefined') {

          jQuery.each(val, function (sub_index, sub_val) {
            // Skip excluded terms (NOT IN operator) - these should not be pre-selected in filters
            if (typeof sub_val === 'object' && sub_val.operator === 'NOT IN') {
              return true; // continue to next iteration
            }
            if (typeof sub_val === 'object' && typeof sub_val.taxonomy !== 'undefined') {
              if (Array.isArray(sub_val.terms)) {
                jQuery.each(sub_val.terms, function (term_index, term_val) {
                  if (jQuery('[data-name="' + sub_val.taxonomy + '"]').length > 0) {
                    jQuery('[data-name="' + sub_val.taxonomy + '"]').each(function () {
                      if (daf_skip_tax_query_sync_for_select(this)) {
                        return true;
                      }
                      if ( !jQuery(this).closest(".et_pb_de_mach_search_posts_item").hasClass("uncheck_init_terms") ) {
                        if (jQuery(this).closest('.search_filter_cont').find('input[value="' + term_val + '"]').length > 0) {
                          //jQuery(this).closest('.search_filter_cont').find('input[value="' + term_val + '"]').attr('checked', 'checked');
                          if (jQuery(this).closest(".et_pb_de_mach_search_posts_item").hasClass("filter_params")) {
                            if (jQuery(this).closest(".et_pb_de_mach_search_posts_item").hasClass("filter_params_yes_title")) {
                              var filter_param_type = "title";
                            } else {
                              var filter_param_type = "no-title";
                            }
                            var type = jQuery(this).attr("data-field_type"),
                                name = jQuery(this).closest(".et_pb_de_mach_search_posts_item").find(".et_pb_contact_field_options_title ").html(),
                                iris_to = jQuery(this).closest(".et_pb_de_mach_search_posts_item").find(".irs-to").text(),
                                irs_from = jQuery(this).closest(".et_pb_de_mach_search_posts_item").find(".irs-from").text();
                            var value = jQuery(this).closest('.search_filter_cont').find('input[value="' + term_val + '"]').parent().find('.radio-label').attr('title');
                            divi_filter_params(type, sub_val.taxonomy, value, name, filter_param_type, iris_to, irs_from);
                            return false;
                          }
                        }
                      }
                    });
                  }
                });
                // Get all values of elements that having data-name attribute as sub_val.taxonomy
                var element_values = [];
                if (jQuery('[data-name="' + sub_val.taxonomy + '"]').length > 0) {
                  jQuery('[data-name="' + sub_val.taxonomy + '"]').each(function () {
                    if (jQuery(this).is('input[type="radio"]') || jQuery(this).is('input[type="checkbox"]')) {
                      var val = jQuery(this).val();
                      if ( val !== '' ) {
                        element_values.push(val);
                      }                      
                    }
                  });

                  if ( sub_val.terms.length === element_values.length ) {
                    sub_val.terms.sort();
                    element_values.sort();
                    var is_same = sub_val.terms.every(function(element, index) {
                      return element === element_values[index]; 
                    });
                    
                    if ( is_same ) {
                      if ( jQuery('.option-all[data-name="' + sub_val.taxonomy + '"]').length > 0 ) {
                        // uncheck all other options and check option_all only
                        jQuery('[data-name="' + sub_val.taxonomy + '"]').removeAttr('checked');
                        jQuery('[data-name="' + sub_val.taxonomy + '"]').removeProp('checked');
                        jQuery('.option-all[data-name="' + sub_val.taxonomy + '"]').attr('checked', 'checked');
                        jQuery('.option-all[data-name="' + sub_val.taxonomy + '"]').prop('checked', 'checked');
                      }
                    }
                  }
                }
              } else {
                var term_val = sub_val.terms;
                jQuery('[data-name="' + sub_val.taxonomy + '"]').each(function () {
                  if (daf_skip_tax_query_sync_for_select(this)) {
                    return true;
                  }
                  if ( !jQuery(this).closest(".et_pb_de_mach_search_posts_item").hasClass("uncheck_init_terms") ) {
                    if (jQuery(this).closest('.search_filter_cont').find('input[value="' + term_val + '"]').length > 0) {
                      //jQuery(this).closest('.search_filter_cont').find('input[value="' + term_val + '"]').attr('checked', 'checked');
                      if (jQuery(this).closest(".et_pb_de_mach_search_posts_item").hasClass("filter_params")) {
                        if (jQuery(this).closest(".et_pb_de_mach_search_posts_item").hasClass("filter_params_yes_title")) {
                          var filter_param_type = "title";
                        } else {
                          var filter_param_type = "no-title";
                        }
                        var type = jQuery(this).attr("data-field_type"),
                            name = jQuery(this).closest(".et_pb_de_mach_search_posts_item").find(".et_pb_contact_field_options_title ").html(),
                            iris_to = jQuery(this).closest(".et_pb_de_mach_search_posts_item").find(".irs-to").text(),
                            irs_from = jQuery(this).closest(".et_pb_de_mach_search_posts_item").find(".irs-from").text();
                        var value = jQuery(this).closest('.search_filter_cont').find('input[value="' + term_val + '"]').parent().find('.radio-label').attr('title');
                        divi_filter_params(type, sub_val.taxonomy, value, name, filter_param_type, iris_to, irs_from);
                        return false;
                      }
                    }
                  }
                });
              }


            }
          });
        } else if (typeof val === 'object' && typeof val.taxonomy !== 'undefined') {
          // Skip excluded terms (NOT IN operator) - these should not be pre-selected in filters
          if (val.operator === 'NOT IN') {
            return true; // continue to next iteration
          }
          if (Array.isArray(val.terms)) {
            jQuery.each(val.terms, function (term_index, term_val) {
              if (jQuery('[data-name="' + val.taxonomy + '"]').length > 0) {
                jQuery('[data-name="' + val.taxonomy + '"]').each(function () {
                  if (daf_skip_tax_query_sync_for_select(this)) {
                    return true;
                  }
                  if ( !jQuery(this).closest(".et_pb_de_mach_search_posts_item").hasClass("uncheck_init_terms") ) {
                    if (jQuery(this).closest('.search_filter_cont').find('input[value="' + term_val + '"]').length > 0) {
                      //jQuery(this).closest('.search_filter_cont').find('input[value="' + term_val + '"]').attr('checked', 'checked');
                      if (jQuery(this).closest(".et_pb_de_mach_search_posts_item").hasClass("filter_params")) {
                        if (jQuery(this).closest(".et_pb_de_mach_search_posts_item").hasClass("filter_params_yes_title")) {
                          var filter_param_type = "title";
                        } else {
                          var filter_param_type = "no-title";
                        }
                        var type = jQuery(this).attr("data-field_type"),
                            name = jQuery(this).closest(".et_pb_de_mach_search_posts_item").find(".et_pb_contact_field_options_title ").html(),
                            iris_to = jQuery(this).closest(".et_pb_de_mach_search_posts_item").find(".irs-to").text(),
                            irs_from = jQuery(this).closest(".et_pb_de_mach_search_posts_item").find(".irs-from").text();
                        var value = jQuery(this).closest('.search_filter_cont').find('input[value="' + term_val + '"]').parent().find('.radio-label').attr('title');
                        divi_filter_params(type, val.taxonomy, value, name, filter_param_type, iris_to, irs_from);
                        return false;
                      }
                    }
                  }
                });
              }
            });
          } else {
            if (jQuery('[data-name="' + val.taxonomy + '"]').length > 0) {
              jQuery('[data-name="' + val.taxonomy + '"]').each(function () {
                if (daf_skip_tax_query_sync_for_select(this)) {
                  return true;
                }
                if ( !jQuery(this).closest(".et_pb_de_mach_search_posts_item").hasClass("uncheck_init_terms") ) {
                  if (jQuery(this).closest('.search_filter_cont').find('input[value="' + val.terms + '"]').length > 0) {
                    jQuery(this).closest('.search_filter_cont').find('input[value="' + val.terms + '"]').attr('checked', 'checked');
                    if (jQuery(this).closest(".et_pb_de_mach_search_posts_item").hasClass("filter_params")) {
                      if (jQuery(this).closest(".et_pb_de_mach_search_posts_item").hasClass("filter_params_yes_title")) {
                        var filter_param_type = "title";
                      } else {
                        var filter_param_type = "no-title";
                      }
                      var type = jQuery(this).attr("data-field_type"),
                          name = jQuery(this).closest(".et_pb_de_mach_search_posts_item").find(".et_pb_contact_field_options_title ").html(),
                          iris_to = jQuery(this).closest(".et_pb_de_mach_search_posts_item").find(".irs-to").text(),
                          irs_from = jQuery(this).closest(".et_pb_de_mach_search_posts_item").find(".irs-from").text();
                      var value = jQuery(this).closest('.search_filter_cont').find('input[value="' + val.terms + '"]').parent().find('.radio-label').attr('title');
                      divi_filter_params(type, val.taxonomy, value, name, filter_param_type, iris_to, irs_from);
                      return false;
                    }
                  }
                }
              });
            }
          }
        }
      });

    }

    if (typeof dataObj.s !== 'undefined' && dataObj.s !== '') {
      jQuery('[data-name="s"]').each(function () {
        if (jQuery(this).closest(".et_pb_de_mach_search_posts_item").hasClass("uncheck_init_terms")) {
          return;
        }
        if (!jQuery(this).closest(".et_pb_de_mach_search_posts_item").hasClass("filter_params")) {
          return;
        }
        if (jQuery(this).closest(".et_pb_de_mach_search_posts_item").hasClass("filter_params_yes_title")) {
          var search_filter_param_type = "title";
        } else {
          var search_filter_param_type = "no-title";
        }
        var search_type = jQuery(this).attr("data-filtertype") || "textsearch";
        var search_name = jQuery(this).closest(".et_pb_de_mach_search_posts_item").find(".et_pb_contact_field_options_title").html();
        divi_filter_params(search_type, "s", dataObj.s, search_name, search_filter_param_type, '', '');
      });
    }
  }
}

function removeChildFields(obj) {
  var current_filter_id = obj.closest('.search_filter_cont').attr('id');
  if (obj.closest('.search_filter_cont').data('type') === 'category') {

    jQuery('.search_filter_cont[data-conditional-logic]').each(function () {
      var _this = jQuery(this);
      var logic_rule = _this.data('conditional-logic');
      //var logic_rule_set = JSON.parse( logic_rule );
      var logic_relation = _this.data('conditional-relation');
      // Check this is conditional category
      if (_this.data('type') === 'category') {
        var top_category_is_not_empty = false;
        var top_category_is_not = false;
        var top_category;
        jQuery.each(logic_rule, function (ind, rule) {
          var condition_field = jQuery('#' + rule[0]);
          if (current_filter_id === rule[0]) {
            top_category = condition_field;
            if (rule[1] === 'is not') {
              top_category_is_not = true;
            }
            if (rule[1] === 'is not empty') {
              top_category_is_not_empty = true;
            }
          }
        });

        // This is conditional subcategory
        if (logic_relation === 'all' && top_category_is_not === true && top_category_is_not_empty === true) {
          _this.find('.divi-filter-item').html("");
          _this.find('.et_pb_contact_field_options_list').html("");
          _this.closest('.et_pb_de_mach_search_posts_item').hide();

          if (_this.hasClass('condition-field')) {
            removeChildFields(_this.find('.divi-filter-item'));
          }
        }
      }
    });
  }
}

function handle_conditional_fields(obj = null) {
  if (obj !== null) {
    removeChildFields(obj);
  }
  var load_conditional_ajax = false;
  jQuery('.search_filter_cont[data-conditional-logic]').each(function () {
    
    var _this = jQuery(this);
    var logic_rule = _this.data('conditional-logic');
    //var logic_rule_set = JSON.parse( logic_rule );
    var logic_relation = _this.data('conditional-relation');
    var is_condition = false;
    var rule_conditions = [];
    var is_category_show = false;
    var is_category_condition = false;
    var can_check = false;
    if (obj !== null) {
      jQuery.each(logic_rule, function (ind, rule) {
        if (rule[0] === obj.closest('.search_filter_cont').attr('id')) {
          can_check = true;
        }
      });
    } else {
      can_check = true;
    }

    if (can_check === true) {
      // Check this is conditional category
      if (_this.data('type') === 'category' || _this.data('type') === 'taxonomy') {
        var top_category_is_not_empty = false;
        var top_category_is_not = false;
        var top_category;

        var changed_cat_id = '';
        if (obj !== null && ( obj.closest('.search_filter_cont').data('type') === 'category' || obj.closest('.search_filter_cont').data('type') === 'taxonomy' ) ) {
          changed_cat_id = obj.closest('.search_filter_cont').attr('id');
        }
        jQuery.each(logic_rule, function (ind, rule) {
          var condition_field = jQuery('#' + rule[0]);
          condition_field.addClass('condition-field');
          if ((changed_cat_id !== '' && rule[0] === changed_cat_id) || (obj === null && ( condition_field.data('type') === 'category' || condition_field.data('type') === 'taxonomy') ) ) {
            top_category = condition_field;
            if (rule[1] === 'is not') {
              top_category_is_not = true;
            }
            if (rule[1] === 'is not empty') {
              top_category_is_not_empty = true;
            }
          }
        });

        // This is conditional subcategory
        if (logic_relation === 'all' && top_category_is_not === true && top_category_is_not_empty === true) {
          var parent_val = null;
          var field_type = top_category.find('.et_pb_contact_field').data('type')
          var parent_has_child = '';
          switch (field_type) {
            case 'select':
              parent_val = top_category.find('.et_pb_contact_field select option:selected').eq(0).val();
              parent_has_child = top_category.find('.et_pb_contact_field select option:selected').eq(0).data('type');
              break;
            case 'checkbox':
            case 'radio':
              parent_val = top_category.find('input:checked').eq(0).val();
              parent_has_child = top_category.find('input:checked').eq(0).data('type');
              break;
          }

          is_category_condition = true;

          if (typeof parent_val !== 'undefined' && parent_val !== '' && parent_has_child === 'has-child') {

            _this.find('.divi-filter-item').html("");
            _this.find('.et_pb_contact_field_options_list').html("");
            _this.closest('.et_pb_de_mach_search_posts_item').hide();
            _this.closest('.et_pb_de_mach_search_posts_item').addClass('conditional_hide');

            is_category_show = true;
            var filter_count = 'off';
            var query = '';
            var taxonomy_name = '';
            if ( field_type === 'radio' || field_type === 'checkbox' ) {
              taxonomy_name = top_category.find('.et_pb_contact_field_options_list').data('filter-name');
            } else if ( field_type === 'select' ) {
              taxonomy_name = top_category.find('.et_pb_contact_field').data('filter-name');
            }
            if (_this.data('field-type') === 'radio') {
              filter_count = _this.find('.et_pb_contact_field_options_list').data('filter-count');
              if (filter_count === 'on') {
                query = jQuery('.divi-filter-archive-loop.main-loop').attr('data-filter-var');
              }
            }

            if (typeof get_sub_cat_ajax !== 'undefined') {
              get_sub_cat_ajax.abort();
            }

            if (typeof filter_ajax_object === 'undefined' || !filter_ajax_object.security) {
              console.warn('filter_ajax_object is not defined. Sub-category loading requires the filter script to be properly loaded.');
              return;
            }

            var data = {
              'security': filter_ajax_object.security,
              'top_category': parent_val,
              'tax_key': taxonomy_name,
              'field_type': _this.data('field-type'),
              'child_mode': _this.data('child-mode'),
              'hide_empty': _this.data('hide-empty'),
              'post_type': _this.data('post-type'),
              'select_placeholder': _this.data('select-placeholder'),
              'sub_prefix': _this.data('sub-prefix'),
              'show_available': _this.data('show-available'),
              'radio_all_hide': _this.data('radio-all-hide'),
              'radio_select': _this.data('radio-select'),
              'radio_style': _this.data('radio-style'),
              'radio_all_text': _this.data('radio-all-text'),
              'filter_count': filter_count,
              'query': query
            }

            if (typeof d5_filter_ajax_object !== 'undefined' && d5_filter_ajax_object.wholesale_role) {
              data.wholesale_role = d5_filter_ajax_object.wholesale_role;
            }

            load_conditional_ajax = true;

            // Determine AJAX approach: REST API (Divi 5) or admin-ajax (Divi 4)
            var useRestApi = typeof d5_filter_ajax_object !== 'undefined' && d5_filter_ajax_object.restUrl;
            var ajaxConfig;

            if (useRestApi) {
              // Divi 5: Use REST API - endpoint returns HTML, not JSON
              ajaxConfig = {
                url: d5_filter_ajax_object.restUrl + 'sub_category',
                data: JSON.stringify(data),
                type: 'POST',
                dataType: 'html',
                contentType: 'application/json'
              };
            } else {
              // Divi 4: Use admin-ajax.php
              data.action = 'divi_filter_get_sub_category_handler';
              ajaxConfig = {
                url: filter_ajax_object.ajax_url,
                data: data,
                type: 'POST',
                dataType: 'html'
              };
            }

            ajaxConfig.beforeSend = function (xhr) {
              jQuery('.divi-acf').attr('disabled', 'disabled');
              jQuery('.et_pb_de_mach_search_posts_item,.et_pb_de_mach_orderby,.divi-filter-result-count').animate({ "opacity": .5 }, 250);
              jQuery('.divi-acf.js-range-slider').each(function () {
                var irs_data = jQuery(this).data("ionRangeSlider");
                if (typeof irs_data !== 'undefined') {
                  irs_data.update({ from_fixed: true, to_fixed: true });
                }
              });
            };

            ajaxConfig.success = function (data) {
              if (_this.data('field-type') === 'select') {
                _this.find('.divi-filter-item').html(data);
              } else {
                _this.find('.et_pb_contact_field_options_list').html(data);
              }
              if (data === '') {
                _this.closest('.et_pb_de_mach_search_posts_item').hide();
                _this.closest('.et_pb_de_mach_search_posts_item').addClass('conditional_hide');
              } else {
                _this.closest('.et_pb_de_mach_search_posts_item').show();
                _this.closest('.et_pb_de_mach_search_posts_item').removeClass('conditional_hide');
              }
              jQuery('.divi-acf').removeAttr('disabled');
              jQuery('.divi-acf').removeProp('disabled');
              jQuery('.et_pb_de_mach_search_posts_item,.et_pb_de_mach_orderby,.divi-filter-result-count').animate({ "opacity": 1 }, 250);
              jQuery('.divi-acf.js-range-slider').each(function () {
                var irs_data = jQuery(this).data("ionRangeSlider");
                if (typeof irs_data !== 'undefined') {
                  irs_data.update({ from_fixed: false, to_fixed: false });
                }
              });
              if ( is_first_load ) {
                init_filter_params();
                is_first_load = false;
              }
            };

            ajaxConfig.error = function(xhr, status, error) {
              console.error('[DAF] Sub-category AJAX error:', status, error);
              jQuery('.divi-acf').removeAttr('disabled');
              jQuery('.divi-acf').removeProp('disabled');
              jQuery('.et_pb_de_mach_search_posts_item,.et_pb_de_mach_orderby,.divi-filter-result-count').animate({ "opacity": 1 }, 250);
            };

            get_sub_cat_ajax = jQuery.ajax(ajaxConfig);
          } else {
            _this.find('.divi-filter-item').html("");
            _this.find('.et_pb_contact_field_options_list').html("");
            _this.closest('.et_pb_de_mach_search_posts_item').hide();
            _this.closest('.et_pb_de_mach_search_posts_item').addClass('conditional_hide');
          }
        } else {
          /* if (typeof top_category != 'undefined') {
            _this.find('.divi-filter-item').html("");
            _this.find('.et_pb_contact_field_options_list').html("");
          } */
          _this.closest('.et_pb_de_mach_search_posts_item').hide();
          _this.closest('.et_pb_de_mach_search_posts_item').addClass('conditional_hide');
        }
      }

      if (is_category_condition !== true) {
        jQuery.each(logic_rule, function (ind, rule) {
          var rule_condition = false;
          var condition_field = jQuery("#" + rule[0]);
          condition_field.addClass('condition-field');
          var field_type = condition_field.find('.et_pb_contact_field').data('filtertype');
          var field_val = '';
          var condition_val = rule[2];
          switch (field_type) {
            case 'select':
              field_val = condition_field.find('.et_pb_contact_field select').val();
              break;
            case 'checkbox':
            case 'radio':
              field_val = [];
              condition_field.find('input:checked').each(function () {
                field_val.push(jQuery(this).val());
              });
              break;
            case 'range':
              var rangeData = condition_field.find(".js-range-slider").data("ionRangeSlider");
              if (typeof (rangeData) !== 'undefined') {
                field_val = [rangeData.result.from, rangeData.result.to];
              }
              break;
            case 'input':
              field_val = condition_field.find("input").val();
              break;
          }

          if ( !field_val ) {
            field_val = '';
          }

          switch (rule[1]) {
            case 'is':
              if (Array.isArray(field_val)) {
                rule_condition = field_val.includes(condition_val);
              } else {
                rule_condition = (field_val === condition_val);
              }
              break;
            case 'is not':
              if (Array.isArray(field_val)) {
                rule_condition = !field_val.includes(condition_val);
              } else {
                rule_condition = (field_val !== condition_val);
              }
              break;
            case 'is greater':
              if (!jQuery.isNumeric(condition_val)) {
                rule_condition = false;
              } else {
                if (Array.isArray(field_val)) {
                  for (i = 0; i < field_val.size; i++) {
                    if (jQuery.isNumeric(field_val[i]) && field_val[i] > condition_val) {
                      rule_condition = true;
                    }
                  }
                } else {
                  rule_condition = jQuery.isNumeric(field_val) && (field_val > condition_val);
                }
              }
              break;
            case 'is less':
              if (!jQuery.isNumeric(condition_val)) {
                rule_condition = false;
              } else {
                if (Array.isArray(field_val)) {
                  for (i = 0; i < field_val.size; i++) {
                    if (jQuery.isNumeric(field_val[i]) && field_val[i] < condition_val) {
                      rule_condition = true;
                    }
                  }
                } else {
                  rule_condition = jQuery.isNumeric(field_val) && (field_val < condition_val);
                }
              }
              break;
            case 'contains':
              if (Array.isArray(field_val)) {
                for (i = 0; i < field_val.size; i++) {
                  if (field_val[i].indexOf(condition_val) !== -1) {
                    rule_condition = true;
                  }
                }
              } else {
                rule_condition = (field_val.indexOf(condition_val) !== -1);
              }
              break;
            case 'does not contain':
              if (Array.isArray(field_val)) {
                for (i = 0; i < field_val.length; i++) {
                  if (field_val[i].indexOf(condition_val) === -1) {
                    rule_condition = true;
                  }
                }
              } else {
                rule_condition = (field_val.indexOf(condition_val) === -1);
              }
              break;
            case 'is empty':
              if (Array.isArray(field_val)) {
                if (field_val.length === 0) {
                  rule_condition = true;
                } else {
                  rule_condition = false;
                }
              } else {
                rule_condition = (field_val === '');
              }
              break;
            case 'is not empty':
              if (Array.isArray(field_val)) {
                if (field_val.length === 0) {
                  rule_condition = false;
                } else {
                  jQuery.each( field_val, function(t, val) {
                    if ( val !== '' ) {
                  rule_condition = true;
                }
                  });                  
                }
              } else {
                rule_condition = (field_val !== '');
              }
              break;
          }

          rule_conditions.push(rule_condition);

        });

        if (logic_relation === 'any') {
          if (rule_conditions.includes(true)) {
            is_condition = true;
          }
        } else {
          if (!rule_conditions.includes(false)) {
            is_condition = true;
          }
        }

        if (is_condition === true) {
          if (is_category_condition === false) {
            _this.closest('.et_pb_de_mach_search_posts_item').show();
            _this.closest('.et_pb_de_mach_search_posts_item').removeClass('conditional_hide');
          }
        } else {
          _this.closest('.et_pb_de_mach_search_posts_item').hide();
          _this.closest('.et_pb_de_mach_search_posts_item').addClass('conditional_hide');
        }
      }
    }

  });
  if (load_conditional_ajax === false && is_first_load && reset_filter_clicked === false ) {
    init_filter_params();
    //is_first_load = false;
  }
}

function show_filter_counts($loop=null, options) {
  options = options || {};
  var count_self_attr = jQuery('#divi_filter').attr('data-countself');
  var count_self = (typeof count_self_attr !== 'undefined' && count_self_attr !== '') ? count_self_attr : 'on';
  var forceBaselineCounts = options.forceBaselineCounts === true;
  var forceCountRefresh = options.forceCountRefresh === true;
  // When count_self is 'none': keep initial load counts, but after user filter interactions do NOT refresh.
  // Still refresh after reset/clear-all, or when zero-result counts suppressed facets that must recover.
  if (count_self === 'none' && options.isInitialLoad === false && !forceBaselineCounts && !forceCountRefresh) {
    return;
  }
  //Append custom table and coumns name to query param
  let acfCustomDatabase = [];
  if (jQuery("input[name='acf_custom_database[][table_map]']").length > 0 && jQuery("input[name='acf_custom_database[][column_map]']").length > 0) {
    jQuery("input[name='acf_custom_database[][table_map]']").each(function (index) {
      let tableMap = jQuery(this).val();
      let columnMap = jQuery("input[name='acf_custom_database[][column_map]']").eq(index).val();

      acfCustomDatabase.push({
          table_map: tableMap,
          column_map: columnMap
      });
    });
  }

  const params = new URLSearchParams(window.location.search);
  let queryParams = {};

  for (let [key, value] of params.entries()) {
      queryParams[key] = value;
  }
  var $loop = (typeof $loop !== 'undefined' && $loop !== null) ? $loop : jQuery(".divi-filter-archive-loop.main-loop");
  var filter_count_options = [];
  var filter_types = [];
  var filter_parents = [];

  var filter_has_current_tax_term = false;
  var $module_featured_posts = (typeof $loop !== 'undefined' && $loop !== null) ? $loop : jQuery(".divi-filter-archive-loop.main-loop");

  // During reset, always count from the original baseline query.
  // After "clear all" / BFCache restore, counts must rebuild from the unscoped loop query
  // (prefer `data-loop-var`) — using only `data-filter-var` can keep a narrowed post set
  // and hide facet options incorrectly.
  if (forceBaselineCounts && $module_featured_posts && $module_featured_posts.length) {
    // Drop cached baselines so `dafGetOriginalQuery()` does not keep serving a pre-filter snapshot
    // after the server has already written the unscoped query onto `data-filter-var` (clear-all / BFCache).
    dafClearLoopQueryCaches($module_featured_posts);
    var filterVarBaseline = $module_featured_posts.attr('data-filter-var');
    var loopVarBaseline = $module_featured_posts.attr('data-loop-var');
    var baselineToSeed = null;

    // After reset, data-filter-var was just updated from the server-cleared query — prefer it over
    // data-loop-var which may still carry URL-synced meta_query from first paint.
    if (reset_filter_clicked === true && dafLooksLikeQueryJson(filterVarBaseline)) {
      baselineToSeed = filterVarBaseline;
    } else if (dafLooksLikeQueryJson(loopVarBaseline)) {
      try {
        var loopVarParsed = JSON.parse(loopVarBaseline);
        if (loopVarParsed && loopVarParsed.post_type) {
          baselineToSeed = loopVarBaseline;
        }
      } catch (e) {
        // ignore parse errors
      }
    }

    if (!baselineToSeed && dafLooksLikeQueryJson(filterVarBaseline)) {
      baselineToSeed = filterVarBaseline;
    }

    if (baselineToSeed) {
      if (dafLooksLikeQueryJson(loopVarBaseline) && baselineToSeed !== loopVarBaseline) {
        baselineToSeed = dafMergeResetLoopQueryJson(loopVarBaseline, baselineToSeed, $module_featured_posts);
      }
      dafRememberOriginalQuery($module_featured_posts, baselineToSeed);
    }
  }

  var hasArchiveLoop = dafHasLegacyMainArchiveLoop();
  var useOriginalQueryForCount = (reset_filter_clicked === true) || forceBaselineCounts;
  var post_var = useOriginalQueryForCount
    ? dafGetOriginalQuery($module_featured_posts)
    : $module_featured_posts.attr("data-filter-var");

  if (!post_var) {
    post_var = dafGetOriginalQuery($module_featured_posts);
  } else if (!useOriginalQueryForCount) {
    // Ensure we always snapshot a known good original query for robust reset behavior.
    dafGetOriginalQuery($module_featured_posts);
  }

  if (!dafLooksLikeQueryJson(post_var)) {
    var searchBaselineQuery = dafBuildSearchPostsBaselineCountQuery();
    if (dafLooksLikeQueryJson(searchBaselineQuery)) {
      post_var = searchBaselineQuery;
    }
  }

  post_var = dafNormalizePostTypeQueryJson(post_var);

  if (useOriginalQueryForCount && post_var) {
    post_var = dafStripEncodedFilterConstraintsForBaselineCount(post_var);
  }

  if (useOriginalQueryForCount) {
    queryParams = {};
  }

  if (!dafLooksLikeQueryJson(post_var) && !hasArchiveLoop) {
    dafLog('state', 'get_count', 'Skipping get_count: no archive loop and no baseline query');
    return;
  }

  var current_loop_taxonomy = $module_featured_posts.data('current-taxonomy');
  var current_loop_taxterm = $module_featured_posts.data('current-taxterm');
  var has_default_tax = false;
  if (typeof current_loop_taxonomy !== "undefined" && current_loop_taxonomy !== ""
      && typeof current_loop_taxterm !== "undefined" && current_loop_taxterm !== "") {
    has_default_tax = true;
  }

  var is_onload = (jQuery('#divi_filter').attr('data-onload') !== 'undefined' && jQuery('#divi_filter').attr('data-onload') === 'true')?true:false;
  var count_self_attr = jQuery('#divi_filter').attr('data-countself');

  var count_self = ( typeof count_self_attr !== 'undefined' )?count_self_attr:'on';

  // Get included / excluded terms from loop data attributes to scope count results
  var include_cats = $module_featured_posts.attr("data-include_category") || '';
  var exclude_cats = $module_featured_posts.attr("data-exclude_category") || '';
  var exclude_tags = $module_featured_posts.attr("data-exclude_tags") || '';

  var filter_taxonomy_categorizing = {};

  jQuery('.search_filter_cont').each(function () {
    var filterType = jQuery(this).find('.et_pb_contact_field').attr('data-filtertype');
    var filter_option = '';
    if (filterType === 'radio') {
      var $option_list = jQuery(this).find('.et_pb_contact_field_options_list');
      if ($option_list.attr('data-filter-count') === 'on') {
        filter_option = $option_list.attr('data-filter-name');
        filter_count_options.push($option_list.attr('data-filter-name'));
        var data_cat_parent = $option_list.attr('data-parent-cat');

        if (typeof data_cat_parent !== typeof undefined && data_cat_parent !== false) {
          filter_parents.push(data_cat_parent);
        } else {
          filter_parents.push('');
        }
        if ($option_list.hasClass('divi-checkboxmulti')) {
          filter_types.push('multi');
        } else {
          filter_types.push('single');
        }
      }
    } else if (filterType === 'select') {
      if (jQuery(this).find('.et_pb_contact_field').attr('data-filter-count') === 'on') {
        filter_option = jQuery(this).find('.et_pb_contact_field').attr('data-filter-name');
        filter_count_options.push(jQuery(this).find('.et_pb_contact_field').attr('data-filter-name'));
        filter_parents.push('');
        filter_types.push('single');
      }
    }

    if ( ( typeof jQuery(this).data('categorizing-taxonomy') !== 'undefined' ) && ( jQuery(this).data('categorizing-taxonomy') !== '' ) ) {
      filter_taxonomy_categorizing[filter_option] = jQuery(this).data('categorizing-taxonomy');
    }

    jQuery(this).find('.divi-acf').each(function (i, obj) {
      var filter_item_name = jQuery(this).data("name"),
          input_type = jQuery(this).attr('data-filtertype');

      //////////////// CHECKBOX
      if (input_type === "divi-checkboxsingle" || input_type === "divi-checkboxmulti" || input_type === "customcategory") {

        if (jQuery(this).is('select')) {
          if (filter_item_name === current_loop_taxonomy) {
            jQuery(this).find('option').each(function () {
              if (jQuery(this).attr('value') === current_loop_taxterm) {
                filter_has_current_tax_term = true;
              }
            });
          }
        } else {
          var parent = jQuery(this).closest(".et_pb_contact_field_options_list");
          if (filter_item_name === current_loop_taxonomy) {
            parent.find('input').each(function () {
              if (jQuery(this).val() === current_loop_taxterm) {
                filter_has_current_tax_term = true;
              }
            });
          }
        }
      }
    });
  });

  if (filter_count_options.length > 0) {
    if (dafShouldDeferFilterCountsToLoopBuilder()) {
      return;
    }
    
    if (typeof filter_ajax_object === 'undefined' || !filter_ajax_object.security) {
      console.warn('filter_ajax_object is not defined. Filter count functionality requires the filter script to be properly loaded.');
      return;
    }
    var cid = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    var countNonce =
      (typeof d5_filter_ajax_object !== 'undefined' && d5_filter_ajax_object.nonce)
        ? d5_filter_ajax_object.nonce
        : filter_ajax_object.security;
    var countPostType = '';
    if (post_var) {
      try {
        var parsedCountPostType = JSON.parse(post_var);
        if (parsedCountPostType && parsedCountPostType.post_type) {
          countPostType = Array.isArray(parsedCountPostType.post_type)
            ? parsedCountPostType.post_type.join(',')
            : parsedCountPostType.post_type;
        }
      } catch (e) {
        // leave countPostType empty
      }
    }
    if (!countPostType) {
      var searchPostTypes = dafCollectSearchPostsPostTypes();
      if (searchPostTypes.length) {
        countPostType = searchPostTypes.join(',');
      }
    }

    var data = {
      'security': filter_ajax_object.security,
      'nonce': countNonce,
      'get_count_nonce': countNonce,
      'query': post_var,
      'posttype': countPostType,
      'filters': filter_count_options.join(','),
      'filter_types': filter_types.join(','),
      'filter_parents': filter_parents.join(','),
      'filter_has_current_tax_term': filter_has_current_tax_term,
      'filter_taxonomy_categorizing': filter_taxonomy_categorizing,
      'has_default_tax': has_default_tax,
      'current_loop_taxonomy': current_loop_taxonomy,
      'current_loop_taxterm': current_loop_taxterm,
      'count_self' : count_self,
      'acfCustomDatabase': acfCustomDatabase,
      'queryParams': queryParams,
      'include_cats': include_cats,
      'exclude_cats': exclude_cats,
      'exclude_tags': exclude_tags,
      'cid': cid,
      'debug': dafDebug ? 1 : 0,
      'daf_debug': dafDebug ? 1 : 0
    };

    if (typeof d5_filter_ajax_object !== 'undefined' && d5_filter_ajax_object.wholesale_role) {
      data.wholesale_role = d5_filter_ajax_object.wholesale_role;
    }

    const restCountUrl = d5_filter_ajax_object.restUrl + 'get_count';
    var requestStartTime = performance.now();

    dafLog('ajax', 'get_count', 'CID:', cid, '| Trigger:', is_first_load ? 'INITIAL_LOAD' : 'FILTER_CLICK', '| URL:', window.location.href);
    dafLog('state', 'get_count', 'CID:', cid, '| Query source:', useOriginalQueryForCount ? (forceBaselineCounts ? 'original_query(baseline_counts)' : 'original_query(reset)') : 'current_filtered_query');
    dafLog('state', 'get_count', 'CID:', cid, '| Container ID:', $module_featured_posts.attr('id'), '| Post Type:', (function() {
      try {
        var query = JSON.parse(post_var);
        return query.post_type || 'unknown';
      } catch(e) {
        return 'parse-error';
      }
    })());
    dafLog('state', 'get_count', 'CID:', cid, '| Current Taxonomy:', current_loop_taxonomy, '| Current Term:', current_loop_taxterm);
    dafLog('state', 'get_count', 'CID:', cid, '| Has Default Tax:', has_default_tax, '| Filter Has Current Tax Term:', filter_has_current_tax_term);
    dafLog('state', 'get_count', 'CID:', cid, '| Filter Options:', filter_count_options);
    dafLog('state', 'get_count', 'CID:', cid, '| Filter Types:', filter_types);
    dafLog('state', 'get_count', 'CID:', cid, '| Query Params:', queryParams);
    dafLog('ajax', 'get_count', 'CID:', cid, '| REST URL:', restCountUrl);
    dafLog('ajax', 'get_count', 'CID:', cid, '| Full Payload:', data);

    if (dafGetCountInFlight) {
      if (options.isInitialLoad === true) {
        dafLog('state', 'get_count', 'CID:', cid, '| Skipping duplicate get_count (already in flight)');
        return;
      }
      dafLog('state', 'get_count', 'CID:', cid, '| Superseding in-flight get_count after filter');
      dafAbortInFlightGetCount();
    }
    dafGetCountInFlight = true;
    is_count_requesting = true;
    if (typeof count_ajax_request !== 'undefined' && count_ajax_request && typeof count_ajax_request.abort === 'function') {
      count_ajax_request.abort();
    }

    count_ajax_request = jQuery.ajax({
      url: restCountUrl,
      data: JSON.stringify(data),
      type: 'POST',
      dataType: 'JSON',
      headers: {
        'Content-Type': 'application/json'
      },
      beforeSend: function (xhr) {
        jQuery('.divi-acf').attr('disabled', 'disabled');
        jQuery('.et_pb_de_mach_search_posts_item:not(.conditional_hide),.et_pb_de_mach_orderby,.divi-filter-result-count').animate({ "opacity": .5 }, 250);
        jQuery('.divi-acf.js-range-slider').each(function () {
          var irs_data = jQuery(this).data("ionRangeSlider");
          if (typeof irs_data !== 'undefined') {
            irs_data.update({ from_fixed: true, to_fixed: true });
          }
        });
      },
      success: function (data) {
        var requestEndTime = performance.now();
        var requestDuration = requestEndTime - requestStartTime;
        
        dafLogPerf('Get Count Request', requestStartTime, 'CID: ' + cid);
        
        if (data._debug && data._debug.performance) {
          dafLogPerformanceSummary(data._debug.performance, 'get_count');
          if (data._debug.cache_hit) {
            console.log('[DAF][Performance] Cache Hit: Yes');
          }
        }
        
        dafLog('ajax', 'get_count', 'CID:', cid, '| Response keys:', Object.keys(data).filter(function(k) { return k !== '_debug'; }));
        dafLog('ajax', 'get_count', 'CID:', cid, '| Sample counts:', (function() {
          var sample = {};
          var keys = Object.keys(data).filter(function(k) { return k !== '_debug'; });
          for (var i = 0; i < Math.min(3, keys.length); i++) {
            var key = keys[i];
            if (typeof data[key] === 'object') {
              var subKeys = Object.keys(data[key]);
              sample[key] = {};
              for (var j = 0; j < Math.min(3, subKeys.length); j++) {
                sample[key][subKeys[j]] = data[key][subKeys[j]];
              }
            }
          }
          return sample;
        })());
        
        jQuery('.divi-acf').removeProp('disabled');
        jQuery('.divi-acf').removeAttr('disabled');
        jQuery('#divi_filter').css('pointer-events', 'all');
        jQuery('.et_pb_de_mach_search_posts_item:not(.conditional_hide),.et_pb_de_mach_orderby,.divi-filter-result-count').animate({ "opacity": 1 }, 250);
        $loop.closest('.filtered-posts-cont').find('.ajax-loading').remove();
        jQuery('.divi-acf.js-range-slider').each(function () {
          var irs_data = jQuery(this).data("ionRangeSlider");
          if (typeof irs_data !== 'undefined') {
            irs_data.update({ from_fixed: false, to_fixed: false });
          }
        });
        
        // Parse included / excluded terms into arrays for filtering filter options
        var included_cats_arr = include_cats ? include_cats.split(',').map(function(s) { return s.trim(); }).filter(function(s) { return s !== ''; }) : [];
        var excluded_cats_arr = exclude_cats ? exclude_cats.split(',').map(function(s) { return s.trim(); }) : [];
        var excluded_tags_arr = exclude_tags ? exclude_tags.split(',').map(function(s) { return s.trim(); }) : [];
        // Search Posts pages without an archive loop have no loop baseline — do not hide options/modules from counts.
        var suppressCountHiding = !dafHasLegacyMainArchiveLoop();
        
        jQuery('.search_filter_cont').each(function () {
          var $module = jQuery(this).closest('.et_pb_de_mach_search_posts_item');
          var hide_module_for_empty = !suppressCountHiding && $module.hasClass('hide_module_for_empty');
          var hide_empty_onload = $module.hasClass('hide_empty_on_load');
          var origin_show_count = !$module.hasClass( 'hide_show_count' );
          var duplicate_filter_count = $module.hasClass('duplication_filter_count');
          var duplication_filter_count_parent = $module.hasClass('duplication_filter_count_parent');
          if ( !$module.hasClass('conditional_hide') ) {
            $module.show();
          }     
          if (jQuery(this).find('.et_pb_contact_field[data-filtertype="radio"]').length > 0) {
            var $option_list = jQuery(this).find('.et_pb_contact_field_options_list');
            
            if ( ( hide_empty_onload && is_first_load ) || $option_list.attr('data-filter-count') === 'on' ) {
              var filter_name = $option_list.attr('data-filter-name');
              var filter_option = dafResolveFilterCountResponseKey(filter_name, duplicate_filter_count);
              // Check both class and attribute for show_empty setting
              // 'on' means show empty options, 'off' means hide empty options
              var show_empty_attr = $option_list.attr('data-show-empty');
              // show_empty is true if: attribute is 'on' OR class 'show-empty' exists
              // show_empty is false if: attribute is 'off' OR (attribute is undefined/null AND no class)
              var show_empty = show_empty_attr === 'on' || $option_list.hasClass('show-empty');

              //var hide_empty_onload = ($option_list.attr('data-hide-empty-onload') == 'on');
              
              // Determine which excluded terms apply; when include_cats is set, category
              // options absent from the (include-scoped) count payload — or with count 0 —
              // are pruned so unrelated siblings stay hidden while terms with posts remain.
              var is_tag_filter = (filter_name === 'post_tag' || filter_name.indexOf('_tag') === filter_name.length - 4);
              var is_cat_filter = (filter_name === 'category' || filter_name === 'product_cat' || filter_name.indexOf('_category') === filter_name.length - 9 || filter_name.indexOf('_cat') === filter_name.length - 4);
              var applicable_exclusions = [];
              var scoped_cat_keys = [];
              var force_hide_empty_for_include = is_cat_filter && included_cats_arr.length > 0;
              if (force_hide_empty_for_include) {
                var countBucket = data[filter_option];
                if (countBucket && typeof countBucket === 'object') {
                  scoped_cat_keys = Object.keys(countBucket).filter(function(key) {
                    if (key === 'all' || (typeof key === 'string' && key.indexOf('all_') === 0)) {
                      return false;
                    }
                    return !dafIsFilterCountEmptyValue(countBucket[key]);
                  });
                }
              }
              if (is_tag_filter && excluded_tags_arr.length > 0) {
                applicable_exclusions = excluded_tags_arr;
              } else if (is_cat_filter && excluded_cats_arr.length > 0) {
                applicable_exclusions = excluded_cats_arr;
              }
              
              $option_list.find('span.et_pb_contact_field_radio').each(function () {
                var data_val = jQuery(this).find('label.radio-label').attr('data-value');
                
                // Remove excluded terms from filter on first load
                if (is_first_load && applicable_exclusions.length > 0 && applicable_exclusions.indexOf(data_val) !== -1) {
                  jQuery(this).remove();
                  return; // continue to next option
                }

                // Hide category options outside Archive Loop include terms on first load.
                // Keep parent/ancestor rows of scoped leaf terms — get_count often omits parents
                // because products are assigned only to child categories.
                if (is_first_load && is_cat_filter && included_cats_arr.length > 0 && data_val && data_val !== '' && data_val !== 'all') {
                  if (scoped_cat_keys.length > 0 && scoped_cat_keys.indexOf(data_val) === -1) {
                    if (!dafCategoryOptionIsAncestorOfScoped(jQuery(this), $option_list, scoped_cat_keys)) {
                      jQuery(this).remove();
                      return;
                    }
                  }
                }
                
                if (typeof data_val !== 'undefined' && data_val !== '' && data_val !== 'all') {
                var count_value = dafGetFilterCountValue(data, filter_name, duplicate_filter_count, data_val);
                if (count_value !== undefined) {
                  var is_empty = dafIsFilterCountEmptyValue(count_value);
                  if (is_empty) {
                    if (!suppressCountHiding && (force_hide_empty_for_include || (is_first_load && hide_empty_onload))) {
                      // Do not remove nodes: a later baseline / clear-all get_count can widen counts again
                      // (e.g. after back/forward). Removing here made options disappear permanently.
                      dafHideFilterRadioOption(jQuery(this));
                    } else if (!suppressCountHiding && (show_empty === false || show_empty_attr === 'off')) {
                      // Hide empty options when hide empty is enabled
                      jQuery(this).addClass('empty').removeClass('daf-empty-hidden');
                      jQuery(this).each(function () {
                        this.style.setProperty('display', 'none', 'important');
                      });
                    } else {
                      // Show empty options when show empty is enabled or counts cannot scope a loop baseline
                      dafShowFilterRadioOption(jQuery(this));
                    }
                  } else {
                    dafShowFilterRadioOption(jQuery(this));
                  }
                  if ( origin_show_count ) {
                    if (jQuery(this).find('span.radio-count').length > 0) {
                      jQuery(this).find('span.radio-count').html(count_value);
                    } else {
                      jQuery(this).append('<span class="radio-count">' + count_value + '</span>');
                    }
                  }
                  } else {
                    if (dafIsSingleProductMainArchiveContext() && is_first_load) {
                      dafShowFilterRadioOption(jQuery(this));
                    } else if (!suppressCountHiding && (force_hide_empty_for_include || (is_first_load && hide_empty_onload))) {
                      dafHideFilterRadioOption(jQuery(this));
                    } else if (!suppressCountHiding && (show_empty === false || show_empty_attr === 'off')) {
                      jQuery(this).addClass('empty').removeClass('daf-empty-hidden');
                      jQuery(this).each(function () {
                        this.style.setProperty('display', 'none', 'important');
                      });
                    } else {
                      dafShowFilterRadioOption(jQuery(this));
                    }
                  }
                }
              });

              dafRecoverFacetOptionsAfterCount(
                data,
                filter_name,
                duplicate_filter_count,
                $option_list,
                origin_show_count,
                is_first_load
              );

              if ( $option_list.find('.post_obj_sub_cat').length > 0 ) {
                $option_list.find('.post_obj_sub_cat').each(function(){
                    var sub_option_counts = 0;
                    jQuery(this).find('.et_pb_contact_field_radio').each(function(){
                        if ( !jQuery(this).find('input').hasClass('post-object-taxonomy') ) {
                            sub_option_counts = sub_option_counts + parseInt( jQuery(this).find('.radio-count').html() );
                        }
                    });
    
                    jQuery(this).find('.post-object-taxonomy').parent().find('.radio-count').html( sub_option_counts );
                });
              } else {
                // Always roll child counts into collapsible parents (live category hierarchy UI).
                dafRollupCollapsibleCategoryCounts($option_list, origin_show_count);

                // TODO: Remove if not required
                // if ( $option_list.find('.is-collapse').length == 0 && duplicate_filter_count ) {
                //     var sub_option_counts = 0;
                //     $option_list.find('.et_pb_contact_field_radio').each(function(){
                //         if ( !jQuery(this).find('input').hasClass('option-all') ) {
                //             sub_option_counts = sub_option_counts + parseInt( jQuery(this).find('.radio-count').html() );
                //         }
                //     });  
                //     $option_list.find('.et_pb_contact_field_radio .option-all').closest('.et_pb_contact_field_radio').find('.radio-count').html( sub_option_counts );                  
                // }
              }
              

              if ($option_list.find('span.et_pb_contact_field_radio:not(.empty)').length === 0) {
                if ( hide_module_for_empty ) {
                  var $module_item = jQuery(this).closest('.et_pb_de_mach_search_posts_item');
                  $module_item.hide();
                  // Remove visible class if in toggle mode to prevent conflict
                  if ($module_item.closest('.divi-filer-toggle, .divi-filer-toggle-mob').length) {
                    $module_item.removeClass('visible');
                  }
                }                
              } else {
                if ( !jQuery(this).closest('.et_pb_de_mach_search_posts_item').hasClass( 'conditional_hide' ) ) {
                  jQuery(this).closest('.et_pb_de_mach_search_posts_item').show();  
                }
                if ( $option_list.find('span.et_pb_contact_field_radio:not(.empty)').length === 1 && $option_list.find('span.et_pb_contact_field_radio:not(.empty)').eq(0).find('label').attr('data-value') === 'all' ) {
                  if ( hide_module_for_empty ) {
                    var $module_item = jQuery(this).closest('.et_pb_de_mach_search_posts_item');
                    $module_item.hide();
                    // Remove visible class if in toggle mode to prevent conflict
                    if ($module_item.closest('.divi-filer-toggle, .divi-filer-toggle-mob').length) {
                      $module_item.removeClass('visible');
                    }
                  }
                }                
              }
            }
          } else if (jQuery(this).find('.et_pb_contact_field[data-filtertype="select"]').length > 0) {
            var filter_name_select = jQuery(this).find('.et_pb_contact_field').attr('data-filter-name');
            var show_empty = jQuery(this).find('.et_pb_contact_field').attr('data-show-empty');
            var select2_enabled = jQuery(this).find('select').hasClass('select2-hidden-accessible');
            var is_cat_filter_select = (filter_name_select === 'category' || filter_name_select === 'product_cat' || (filter_name_select && (filter_name_select.indexOf('_category') === filter_name_select.length - 9 || filter_name_select.indexOf('_cat') === filter_name_select.length - 4)));
            var force_hide_empty_for_include_select = is_cat_filter_select && included_cats_arr.length > 0;
            //var hide_empty_onload = (jQuery(this).find('.et_pb_contact_field').attr('data-hide-empty-onload') == 'on');
            if (jQuery(this).find('.et_pb_contact_field').attr('data-filter-count') === 'on') {
              jQuery(this).find('select option').each(function () {
                var option_val = jQuery(this).val();
                if ( option_val !== '' && option_val !== 'all' ) {
                var count_value = dafGetFilterCountValue(data, filter_name_select, duplicate_filter_count, option_val);
                if (count_value !== undefined) {
                    if (dafIsFilterCountEmptyValue(count_value)) {
                      if (!suppressCountHiding && (force_hide_empty_for_include_select || (is_first_load && hide_empty_onload))) {
                        jQuery(this).hide();
                      } else if (!suppressCountHiding && 'on' !== show_empty) {
                      if (select2_enabled) {
                        jQuery(this).prop('disabled', 'disabled');
                      } else {
                        jQuery(this).hide();
                      }
                    }
                  } else {
                    jQuery(this).show();
                    jQuery(this).removeProp('disabled');
                    jQuery(this).removeAttr('disabled');
                  }
                } else if (dafIsSingleProductMainArchiveContext() && is_first_load) {
                    jQuery(this).show();
                    jQuery(this).removeProp('disabled');
                    jQuery(this).removeAttr('disabled');
                } else {
                    if (!suppressCountHiding && (force_hide_empty_for_include_select || (is_first_load && hide_empty_onload))) {
                      jQuery(this).hide();
                    } else if (!suppressCountHiding && 'on' !== show_empty) {
                    if (select2_enabled) {
                      jQuery(this).prop('disabled', 'disabled');
                    } else {
                      jQuery(this).hide();
                    }
                  }
                }
                }
              });
              if (select2_enabled) {
                jQuery(this).find('select').select2('destroy').select2({ width: '100%' });
              }
              
              if ( hide_module_for_empty ) {
                var non_empty_exists = false;
                jQuery(this).find('select option').each(function(){
                  if ( jQuery(this).val() !== '' && jQuery(this).val() !== 'all' ){
                    if ( jQuery(this).css('display') !== 'none' ) {
                      non_empty_exists = true;
                    }  
                  }                  
                });

                if ( !non_empty_exists ) {
                  $module.hide();
                  // Remove visible class if in toggle mode to prevent conflict
                  if ($module.closest('.divi-filer-toggle, .divi-filer-toggle-mob').length) {
                    $module.removeClass('visible');
                  }
                } else if ( !$module.hasClass('conditional_hide') ) {
                  $module.show();
                }
              }
            }
          } else if (jQuery(this).find('.et_pb_contact_field[data-filtertype="range"]').length > 0 || 
                     jQuery(this).find('.js-range-slider').length > 0) {
            // Handle range filters - they should not be hidden by hide_module_for_empty
            // Range filters don't have discrete options to count, so they should always be shown
            // Do not show if module is conditionally hidden (e.g. "show only when Metros/PSI selected")
            if (hide_module_for_empty && !$module.hasClass('conditional_hide')) {
              // Ensure range filters are always visible even if hide_module_for_empty is enabled
              $module.show();
              // Add visible class if in toggle mode
              if ($module.closest('.divi-filer-toggle, .divi-filer-toggle-mob').length) {
                var $toggleWrap = $module.closest('.divi-filer-toggle, .divi-filer-toggle-mob');
                var $diviFilter = $toggleWrap.find('#divi_filter').length ? $toggleWrap.find('#divi_filter') : jQuery('#divi_filter');
                var state = $diviFilter.attr('data-toggle-start-state') || ($diviFilter.attr('data-toggle-start-closed') === 'on' ? 'all_closed' : 'first_open');
                if (state !== 'all_closed' && $module.siblings('.et_pb_de_mach_search_posts_item.visible').length === 0) {
                  $module.addClass('visible');
                }
              }
            }
          }
        });

        // Re-initialize visible class for toggle mode after hide/show: data-toggle-start-state (first_open | all_closed | all_open)
        jQuery('.divi-filer-toggle, .divi-filer-toggle-mob').each(function() {
          var $toggleContainer = jQuery(this);
          var $diviFilter = $toggleContainer.find('#divi_filter').length ? $toggleContainer.find('#divi_filter') : jQuery('#divi_filter');
          var state = $diviFilter.attr('data-toggle-start-state') || ($diviFilter.attr('data-toggle-start-closed') === 'on' ? 'all_closed' : 'first_open');
          if (state === 'all_closed') return;
          var $items = $toggleContainer.find('.et_pb_de_mach_search_posts_item');
          if (state === 'all_open') {
            $items.filter(':visible').addClass('visible');
            return;
          }
          var $firstVisible = $items.filter(':visible').first();
          if ($firstVisible.length && !$firstVisible.hasClass('visible')) {
            $items.removeClass('visible');
            $firstVisible.addClass('visible');
          }
        });

        applyCollapsibleInitialState('#divi_filter');

        jQuery('#divi_filter').removeAttr('data-onload');
        is_count_requesting = false;
        //is_first_load = false;
      },
      error: function(xhr, status, error) {
        dafLog('error', 'get_count', 'CID:', cid, '| AJAX Error:', status, error);
        dafLog('error', 'get_count', 'CID:', cid, '| Status:', xhr.status, '| Response:', xhr.responseText ? xhr.responseText.substring(0, 200) : 'empty');
        
        jQuery('.divi-acf').removeProp('disabled');
        jQuery('.divi-acf').removeAttr('disabled');
        jQuery('#divi_filter').css('pointer-events', 'all');
        jQuery('.et_pb_de_mach_search_posts_item:not(.conditional_hide),.et_pb_de_mach_orderby,.divi-filter-result-count').animate({ "opacity": 1 }, 250);
        $loop.closest('.filtered-posts-cont').find('.ajax-loading').remove();
        is_count_requesting = false;
      },
      complete: function () {
        dafGetCountInFlight = false;
      }
    });
  } else {
    jQuery('.divi-acf').removeAttr('disabled');
    jQuery('.divi-acf').removeProp('disabled');
    jQuery('.et_pb_de_mach_search_posts_item,.et_pb_de_mach_orderby,.divi-filter-result-count').animate({ "opacity": 1 }, 250);
    $loop.closest('.filtered-posts-cont').find('.ajax-loading').remove();
  }
}



// function colcade_itmes() {
//  jQuery('.filtered-posts').masonry({
//  columnWidth : '.grid-sizer',
//   itemSelector: '.grid-item',
//     gutter : 15,
//     percentPosition : 'true',
//     fitWidth: true
// });
//  // jQuery('.filtered-posts').masonry('layout');
// }


var placeSearch;

/**
 * Map address field wrapper — hidden lat/lng live in .et_pb_contact_field_p, not as input siblings.
 */
function dafMapAddressFieldWrap($input) {
  var $wrap = $input.closest('.et_pb_contact_field_p');
  return $wrap.length ? $wrap.first() : $input.parent();
}

function dafMapAddressFieldSetCoords($input, lat, lng) {
  dafMapAddressFieldWrap($input).find('.map_address_lat').first().val(lat);
  dafMapAddressFieldWrap($input).find('.map_address_lng').first().val(lng);
}

function dafMapAddressFieldGetCoords($input) {
  var $wrap = dafMapAddressFieldWrap($input);
  return {
    lat: $wrap.find('.map_address_lat').first().val(),
    lng: $wrap.find('.map_address_lng').first().val()
  };
}

function dafMapAddressPlaceLabel(place) {
  if (!place) {
    return '';
  }
  var label = (place.formatted_address || place.name || '').toString().trim();
  if (label === '' && place.address_components && place.address_components.length) {
    label = place.address_components.map(function (c) { return c.long_name; }).join(', ');
  }
  return label;
}

function dafMapAddressPlaceIsComplete(place) {
  return !!(place && (place.geometry || place.formatted_address || place.name));
}

function dafMapAddressGeocodeTextAndApply($mapInput, addressText) {
  var text = (addressText || '').toString().trim();
  if (!text || !$mapInput || !$mapInput.length) {
    return;
  }
  if (typeof google === 'undefined' || !google.maps || !google.maps.Geocoder) {
    $mapInput.val(text);
    dafMapAddressApplySearch($mapInput);
    return;
  }

  var geocoder = new google.maps.Geocoder();
  geocoder.geocode({ address: text }, function (results, status) {
    if (status !== 'OK' || !results || !results[0]) {
      dafLog('state', 'map-address', 'Geocode fallback: using typed text only', {
        text: text,
        status: status
      });
      $mapInput.val(text);
      dafMapAddressApplySearch($mapInput);
      return;
    }

    var result = results[0];
    var loc = result.geometry.location;
    var formatted = (result.formatted_address || text).toString().trim();

    $mapInput.data('daf-applying-place', 1);
    $mapInput.val(formatted);
    $mapInput.removeData('daf-applying-place');
    $mapInput.data('daf-place-selected', 1);
    dafMapAddressFieldSetCoords($mapInput, loc.lat(), loc.lng());
    dafLog('state', 'map-address', 'Geocode fallback applied', { address: formatted });
    dafMapAddressApplySearch($mapInput);
  });
}

function dafMapAddressPacItemMainText(item) {
  var $item = jQuery(item);
  var query = $item.find('.pac-item-query').first().text();
  if (query) {
    return query.trim();
  }
  var full = ($item.text() || '').replace(/\s+/g, ' ').trim();
  if (!full) {
    return '';
  }
  return full.split(',')[0].trim();
}

function dafMapAddressIsUpdateFieldMode() {
  var $filterRoot = jQuery('#divi_filter');
  if ($filterRoot.length && $filterRoot.hasClass('updatetype-update_field')) {
    return true;
  }
  return jQuery('.divi_filter_module.updatetype-update_field').length > 0;
}

function dafMapAddressHasFilterModule() {
  return jQuery('#divi_filter').length > 0 || jQuery('.divi_filter_module').length > 0;
}

function dafMapAddressSyncUrl($mapInput) {
  var val = ($mapInput.val() || '').toString().trim();
  var fieldName = ($mapInput.attr('data-name') || $mapInput.attr('name') || '').toString();
  if (fieldName && typeof divi_append_url === 'function') {
    divi_append_url(fieldName, val);
  }
  var $radius = $mapInput.closest('.search_filter_cont').find('.divi-acf-map-radius').first();
  if (!$radius.length) {
    $radius = jQuery('#divi_filter').find('.divi-acf-map-radius').first();
  }
  if (!$radius.length) {
    $radius = jQuery('.divi-acf-map-radius').first();
  }
  if ($radius.length && typeof divi_append_url === 'function') {
    divi_append_url('map_radius', $radius.val());
    divi_append_url('map_radius_unit', $radius.data('radius-type') || '');
  }
}

function dafMapAddressRunFilter($mapInput) {
  if (!dafMapAddressHasFilterModule()) {
    dafLog('state', 'map-address', 'Skip filter: no filter module on page');
    return;
  }
  if (typeof filter_ajax_request !== 'undefined' && filter_ajax_request && typeof filter_ajax_request.abort === 'function') {
    filter_ajax_request.abort();
  }
  filter_by_address = true;
  dafLog('state', 'map-address', 'Run map radius filter', {
    address: ($mapInput.val() || '').toString().trim(),
    update_field_mode: dafMapAddressIsUpdateFieldMode()
  });
  divi_find_filters_to_filter();
}

function dafMapAddressApplySearch($mapInput) {
  var val = ($mapInput.val() || '').toString().trim();
  if (val === '') {
    return;
  }
  $mapInput.data('daf-map-filter-applied-at', Date.now());
  dafMapAddressSyncUrl($mapInput);
  dafLog('state', 'map-address', 'Apply map search', { value: val });

  // Divi 4 "On change" modules expose handleFilterInput in inline FilterPosts script.
  if (dafMapAddressIsUpdateFieldMode()) {
    $mapInput.trigger('daf-map-place-applied');
    return;
  }
  dafMapAddressRunFilter($mapInput);
}

function dafMapAddressApplyPlaceFromAutocomplete($mapInput, autocomplete, attempt, pacFallbackText) {
  if (!$mapInput || !$mapInput.length || !autocomplete) {
    return;
  }

  attempt = attempt || 0;
  var place = autocomplete.getPlace();

  if (!dafMapAddressPlaceIsComplete(place)) {
    if (attempt < 6) {
      var delayMs = attempt === 0 ? 50 : (attempt < 3 ? 100 : 200);
      dafLog('state', 'map-address', 'place_changed: waiting for place details', {
        attempt: attempt,
        input_value: ($mapInput.val() || '').toString().trim()
      });
      setTimeout(function () {
        dafMapAddressApplyPlaceFromAutocomplete($mapInput, autocomplete, attempt + 1, pacFallbackText);
      }, delayMs);
      return;
    }

    var fallbackText = (pacFallbackText || ($mapInput.val() || '')).toString().trim();
    if (fallbackText) {
      dafLog('state', 'map-address', 'place_changed: using pac-item / input text fallback', {
        text: fallbackText
      });
      dafMapAddressGeocodeTextAndApply($mapInput, fallbackText);
    }
    return;
  }

  var formattedAddress = dafMapAddressPlaceLabel(place);
  if (!formattedAddress) {
    return;
  }

  $mapInput.data('daf-applying-place', 1);
  $mapInput.val(formattedAddress);
  $mapInput.removeData('daf-applying-place');
  $mapInput.removeData('daf-pac-selecting');
  $mapInput.data('daf-place-selected', 1);

  if (place.geometry && place.geometry.location) {
    var lat = place.geometry.location.lat();
    var lng = place.geometry.location.lng();
    dafMapAddressFieldSetCoords($mapInput, lat, lng);
  }

  dafLog('state', 'map-address', 'place_changed', { address: formattedAddress });
  dafMapAddressApplySearch($mapInput);
}

function dafMapAddressBindPacItemSelectFallbackOnce() {
  if (window.dafMapPacItemClickBound) {
    return;
  }
  window.dafMapPacItemClickBound = true;

  jQuery(document).on('mousedown', '.pac-container .pac-item', function () {
    var $active = window.dafActiveMapInput;
    if (!$active || !$active.length) {
      return;
    }
    $active.data('daf-pac-selecting', 1);
    $active.data('daf-pac-item-text', dafMapAddressPacItemMainText(this));
  });

  jQuery(document).on('click', '.pac-container .pac-item', function () {
    var $active = window.dafActiveMapInput;
    if (!$active || !$active.length) {
      return;
    }
    var ac = $active.data('daf-autocomplete-instance');
    if (!ac) {
      return;
    }
    var pacText = $active.data('daf-pac-item-text') || dafMapAddressPacItemMainText(this);
    setTimeout(function () {
      dafMapAddressApplyPlaceFromAutocomplete($active, ac, 0, pacText);
    }, 200);
  });
}

function dafMapAddressBindPacContainerMousedownOnce() {
  if (window.dafMapPacMousedownBound) {
    return;
  }
  window.dafMapPacMousedownBound = true;
  // Keep focus on the input so blur does not fire before place_changed (standard Places pattern).
  jQuery(document).on('mousedown', '.pac-container', function (e) {
    e.preventDefault();
  });
}

function initAutocomplete() {
  dafMapAddressBindPacContainerMousedownOnce();
  dafMapAddressBindPacItemSelectFallbackOnce();

  jQuery('.divi-acf-map').each(function(){
    var $mapInput = jQuery(this);
    if ($mapInput.data('daf-autocomplete-bound')) {
      return;
    }
    $mapInput.data('daf-autocomplete-bound', 1);

    var autocomplete = new google.maps.places.Autocomplete(
      this,
      { types: ['(regions)'] }
    );
    $mapInput.data('daf-autocomplete-instance', autocomplete);

    // Only use browser geolocation when the field is empty (not after picking a suggestion).
    $mapInput.on('focus', function () {
      window.dafActiveMapInput = $mapInput;
      if ($mapInput.data('daf-place-selected')) {
        return;
      }
      var currentVal = ($mapInput.val() || '').toString().trim();
      if (currentVal !== '') {
        return;
      }
      geolocate(this);
    });

    $mapInput.on('input', function () {
      if ($mapInput.data('daf-applying-place') || $mapInput.data('daf-pac-selecting')) {
        return;
      }
      $mapInput.removeData('daf-place-selected');
    });

    $mapInput.on('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
      }
    });

    var mapBlurTimer = null;
    $mapInput.on('blur', function () {
      clearTimeout(mapBlurTimer);
      mapBlurTimer = setTimeout(function () {
        var appliedAt = $mapInput.data('daf-map-filter-applied-at') || 0;
        if (Date.now() - appliedAt < 400) {
          return;
        }
        if ($mapInput.data('daf-applying-place')) {
          return;
        }
        if ($mapInput.data('daf-pac-selecting')) {
          return;
        }
        if ($mapInput.data('daf-place-selected')) {
          $mapInput.removeData('daf-place-selected');
          return;
        }
        var val = ($mapInput.val() || '').toString().trim();
        if (val === '') {
          return;
        }
        dafMapAddressApplySearch($mapInput);
      }, 300);
    });

    autocomplete.addListener('place_changed', function () {
      clearTimeout(mapBlurTimer);
      dafMapAddressApplyPlaceFromAutocomplete($mapInput, autocomplete);
    });
  });
}

// Bias the autocomplete object to the user's geographical location,
// as supplied by the browser's 'navigator.geolocation' object.
function geolocate(obj) {
  var _this = jQuery(obj);
  if (_this.data('daf-place-selected')) {
    return;
  }
  var currentVal = (_this.val() || '').toString().trim();
  if (currentVal !== '') {
    return;
  }
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(function (position) {
      if (_this.data('daf-place-selected')) {
        return;
      }
      if (_this.data('daf-pac-selecting')) {
        return;
      }
      var currentVal = (_this.val() || '').toString().trim();
      if (currentVal !== '') {
        return;
      }
      var geolocation = {
        lat: position.coords.latitude,
        lng: position.coords.longitude
      };
      getLocation(geolocation.lat, geolocation.lng, _this);
      var circle = new google.maps.Circle({
        center: geolocation,
        radius: position.coords.accuracy
      });
      //autocomplete.setBounds(circle.getBounds());
    });
  }
}

function getLocation( lat, lng, obj ) {
  var $input = jQuery(obj);
  if ($input.data('daf-place-selected')) {
    return;
  }
  if ($input.data('daf-pac-selecting')) {
    return;
  }
  var currentVal = ($input.val() || '').toString().trim();
  if (currentVal !== '') {
    return;
  }
  var geocoder = new google.maps.Geocoder;
  var addressComponents = {};
  geocoder.geocode({
      'location': {
          lat:lat,
          lng: lng
      }
  }, function (results, status){
      if(status === google.maps.GeocoderStatus.OK){
          if (results[0]) {
              var result = results[0].address_components;

              for (var i = 0; i < result.length; i++) {
                  if (result[i].types[0] === "route") {
                      addressComponents.route = result[i].long_name
                  }
                  if (result[i].types[0] === "street_number") {
                      addressComponents.street_number = result[i].long_name
                  }
                  if (result[i].types[0] === "locality") {
                      addressComponents.locality = result[i].long_name
                  }
                  if (result[i].types[0] === "postal_code") {
                      addressComponents.postal_code = result[i].long_name
                  }
              }
              $input.val( results[0].formatted_address );
              dafMapAddressFieldSetCoords($input, lat, lng);
          } else {
              alert('No information found.');
          }

      }
  });
}
window.divi_find_filters_to_filter = divi_find_filters_to_filter;
window.show_hide_reset = show_hide_reset;
/**
 * Initialize filters from URL parameters on page load
 * This function reads URL parameters like ?filter=true&product_cat=lighting
 * and applies them to the Archive Loop filters
 * 
 * IMPORTANT: This function should NOT trigger an AJAX filter request because
 * the server has already filtered the results when the page loaded with URL params.
 * We only need to sync the UI state (check boxes, show filter tags).
 */
function init_filters_from_url() {
  dafLog('state', 'init_filters_from_url', 'Checking for URL parameters');
  
  try {
    const params = new URLSearchParams(window.location.search);
    const hasFilterParam = dafIsFilterUrlFlagEnabled(window.location.search);
    
    dafLog('state', 'init_filters_from_url', 'URL params:', {
      hasFilterParam: hasFilterParam,
      filter_raw: params.get('filter'),
      allParams: Array.from(params.entries())
    });
    
    if (!hasFilterParam) {
      dafLog('state', 'init_filters_from_url', 'No enabled filter URL flag (?filter=), skipping URL initialization');
      return;
    }
    
    const archiveLoop = document.querySelector('.divi-filter-archive-loop.main-loop');
    if (!archiveLoop) {
      dafLog('warn', 'init_filters_from_url', 'Archive loop container not found');
      return;
    }

    // On search results pages the server has already rendered correct results; do not run
    // the filter via AJAX or we overwrite them and the URL gets changed (e.g. s= removed).
    const isSearchResultsPage = params.get('is_search') === 'true' ||
      jQuery(archiveLoop).hasClass('is_search_page');
    if (isSearchResultsPage) {
      dafLog('state', 'init_filters_from_url', 'Search results page: syncing UI only, no AJAX filter');
    }
    
    dafLog('state', 'init_filters_from_url', 'Archive loop found, processing URL parameters');
    
    let filtersApplied = false;
    
    // Handle orderby URL parameter as a special case.
    // The .orderby dropdown does not have a data-name attribute, so it cannot be found
    // by the generic filter element search below. We handle it explicitly by setting
    // the dropdown value and updating the loop data attributes for subsequent AJAX calls.
    const orderbyValue = params.get('orderby');
    if (orderbyValue) {
      dafLog('state', 'init_filters_from_url', 'Handling orderby parameter:', { value: orderbyValue });
      
      const $orderbySelect = jQuery('.orderby');
      const $loop = jQuery(archiveLoop);
      
      if ($orderbySelect.length > 0) {
        // Set the dropdown value (WooCommerce may already pre-select it, but ensure it's correct)
        $orderbySelect.val(orderbyValue);
        dafLog('state', 'init_filters_from_url', 'Set .orderby dropdown to:', orderbyValue);
      }
      
      // Parse sort order values and update loop data attributes
      if ($loop.length > 0) {
        let sortorder = orderbyValue;
        let sortasc = 'desc';
        
        if (sortorder === 'price') {
          sortasc = 'asc';
        }
        
        const splitSort = sortorder.split('-');
        if (Array.isArray(splitSort) && splitSort.length > 1) {
          sortorder = splitSort[0];
          sortasc = splitSort[1];
        }
        
        $loop.attr('data-sortorder', sortorder);
        $loop.attr('data-sortasc', sortasc);
        $loop.attr('data-orderbyvalue', orderbyValue);
        dafLog('state', 'init_filters_from_url', 'Updated loop sort attributes:', { sortorder: sortorder, sortasc: sortasc, orderbyValue: orderbyValue });
      }
    }
    
    for (let [key, value] of params.entries()) {
      // Skip non-filter params: filter flag, debug, orderby (handled above), and pagination params
      if (key === 'filter' || key === 'daf_debug' || key === 'orderby' || key === 'currency' || key === 'woocs_currency') {
        continue;
      }
      
      dafLog('state', 'init_filters_from_url', 'Processing parameter:', { key: key, value: value });
      
      const filterElements = document.querySelectorAll('[data-name="' + key + '"]');
      
      if (filterElements.length === 0) {
        dafLog('warn', 'init_filters_from_url', 'No filter elements found for:', key);
        continue;
      }
      
      dafLog('state', 'init_filters_from_url', 'Found filter elements:', filterElements.length);
      
      filterElements.forEach(function(element) {
        if (element.tagName === 'SELECT') {
          // Handle select dropdowns
          const option = element.querySelector('option[value="' + value + '"]');
          if (option) {
            element.value = value;
            filtersApplied = true;
            dafLog('state', 'init_filters_from_url', 'Applied to select:', { key: key, value: value });
            
            // Trigger change only when not on search results page (avoid AJAX filter overwriting server results)
            if (!isSearchResultsPage) {
              jQuery(element).trigger('change');
            }
            
            // Show filter param tag for select
            const $cont = jQuery(element).closest('.search_filter_cont');
            if ($cont.length && $cont.closest('.et_pb_de_mach_search_posts_item').hasClass('filter_params')) {
              const filterTitle = $cont.find('.et_pb_contact_field_options_title').text() || key;
              const displayValue = option.textContent || value;
              const paramType = $cont.closest('.et_pb_de_mach_search_posts_item').hasClass('filter_params_yes_title') ? 'title' : 'no-title';
              divi_filter_params('select', key, displayValue, filterTitle, paramType === 'title' ? 'title' : 'no-title', '', '');
            }
          }
        } else if (element.type === 'checkbox' || element.type === 'radio') {
          // Handle checkboxes and radio buttons
          // Check both element.value and data-value on the label (for radio buttons with custom labels)
          const $element = jQuery(element);
          const $label = $element.closest('label').find('.radio-label');
          const labelDataValue = $label.length ? $label.attr('data-value') : null;
          const elementValue = element.value;
          
          if (elementValue === value || labelDataValue === value) {
            element.checked = true;
            filtersApplied = true;
            dafLog('state', 'init_filters_from_url', 'Applied to checkbox/radio:', { key: key, value: value });
            
            // Trigger change only when not on search results page (avoid AJAX filter overwriting server results)
            if (!isSearchResultsPage) {
              jQuery(element).trigger('change');
            }
            
            // Show filter param tag for checkbox/radio
            const $cont = jQuery(element).closest('.search_filter_cont');
            if ($cont.length && $cont.closest('.et_pb_de_mach_search_posts_item').hasClass('filter_params')) {
              const filterTitle = $cont.find('.et_pb_contact_field_options_title').text() || key;
              const displayValue = $label.length ? ($label.attr('title') || $label.text()) : value;
              const paramType = $cont.closest('.et_pb_de_mach_search_posts_item').hasClass('filter_params_yes_title') ? 'title' : 'no-title';
              const filterType = element.type === 'checkbox' ? 'checkbox' : 'radio';
              divi_filter_params(filterType, key, displayValue, filterTitle, paramType === 'title' ? 'title' : 'no-title', '', '');
            }
          }
        } else if (element.tagName === 'INPUT') {
          var $input = jQuery(element);
          if ($input.hasClass('js-datepicker')) {
            var packedDateVal = (value || '').toString().trim();
            var displayDateVal = packedDateVal;
            var startAttr = '';
            var endAttr = '';
            var configuredFormat = ($input.attr('data-date_format') || $input.attr('data-format') || 'MM/DD/YYYY').toString();

            if (/^\d{8};\d{8}$/.test(packedDateVal) && typeof moment === 'function') {
              var packedParts = packedDateVal.split(';');
              var startMoment = moment(packedParts[0], 'YYYYMMDD', true);
              var endMoment = moment(packedParts[1], 'YYYYMMDD', true);
              if (startMoment.isValid() && endMoment.isValid()) {
                startAttr = startMoment.format(configuredFormat);
                endAttr = endMoment.format(configuredFormat);
                displayDateVal = (startAttr === endAttr) ? startAttr : (startAttr + ' - ' + endAttr);
              }
            } else if (/^\d{8}$/.test(packedDateVal) && typeof moment === 'function') {
              var singleMoment = moment(packedDateVal, 'YYYYMMDD', true);
              if (singleMoment.isValid()) {
                startAttr = endAttr = singleMoment.format(configuredFormat);
                displayDateVal = startAttr;
              }
            }

            element.value = displayDateVal;
            if (startAttr !== '') {
              $input.attr('data-start_date', startAttr);
            }
            if (endAttr !== '') {
              $input.attr('data-end_date', endAttr);
            }
          } else {
            element.value = value;
          }
          filtersApplied = true;
          dafLog('state', 'init_filters_from_url', 'Applied to input:', { key: key, value: value });
          
          // Trigger change only when not on search results page (avoid AJAX filter overwriting server results)
          if (!isSearchResultsPage) {
            jQuery(element).trigger('change');
          }

          const $cont = jQuery(element).closest('.search_filter_cont');
          if ($cont.length && $cont.closest('.et_pb_de_mach_search_posts_item').hasClass('filter_params')) {
            const filterTitle = $cont.find('.et_pb_contact_field_options_title').text() || key;
            const paramType = $cont.closest('.et_pb_de_mach_search_posts_item').hasClass('filter_params_yes_title') ? 'title' : 'no-title';
            const filterType = element.getAttribute('data-filtertype') || 'textsearch';
            divi_filter_params(filterType, key, value, filterTitle, paramType === 'title' ? 'title' : 'no-title', '', '');
          }
        }
      });
    }
    
    if (filtersApplied) {
      dafLog('state', 'init_filters_from_url', 'Filters applied from URL, syncing fields and triggering filter');
      
      // Sync any duplicate filter fields (mobile/desktop variants)
      jQuery('[data-name]').each(function() {
        set_sync_field(jQuery(this));
      });
      
      // Show/hide reset button if needed
      show_hide_reset();
      
      // On search results page do not run AJAX filter: server already rendered correct results.
      if (isSearchResultsPage) {
        dafLog('state', 'init_filters_from_url', 'Search results page: skipping AJAX filter request');
        return;
      }
      
      // Trigger the filter to ensure correct results are shown
      // The server might not have correctly applied all filters on initial page load
      // (e.g., Archive Loop default filters like sales-group might be missing)
      // We use divi_find_filters_to_filter() which collects values from DOM and calls divi_filter_posts()
      setTimeout(function() {
        dafLog('state', 'init_filters_from_url', 'Triggering filter after URL sync');
        if (typeof divi_find_filters_to_filter === 'function') {
          divi_find_filters_to_filter();
        } else {
          dafLog('warn', 'init_filters_from_url', 'divi_find_filters_to_filter not available, change events should handle it');
        }
      }, 150); // Small delay to ensure DOM is ready and change events have processed
    } else {
      dafLog('warn', 'init_filters_from_url', 'No filters were applied from URL parameters');
    }
    
  } catch (error) {
    dafLog('error', 'init_filters_from_url', 'Error processing URL parameters:', error.message);
  }
}

jQuery(document).ready(function() {
  dafLog('state', 'document-ready', 'Document ready, checking for URL filters');
  
  const params = new URLSearchParams(window.location.search);
  if (dafIsFilterUrlFlagEnabled(window.location.search)) {
    dafLog('state', 'document-ready', 'Filter URL flag detected, initializing from URL', { filter_raw: params.get('filter') });
    init_filters_from_url();
  } else {
    dafLog('state', 'document-ready', 'No filter URL flag, normal initialization', { filter_raw: params.get('filter') });
  }
});

// BFCache (back/forward) can restore a filtered DOM while dropping `?filter=true` from the URL.
// Clear cached baselines and refresh counts from the true loop baseline so facet lists recover.
window.addEventListener('pageshow', function (event) {
  try {
    if (!event || !event.persisted) {
      return;
    }

    dafLog('state', 'pageshow', 'BFCache restore detected; clearing loop query caches and refreshing counts');

    dafClearLoopQueryCaches(jQuery('.divi-filter-archive-loop.main-loop'));

    var hasNewLoopBuilder = document.querySelector('[data-loop-id][data-post-id]') && document.getElementById('de-divi-loop-meta');
    if (!hasNewLoopBuilder && typeof show_filter_counts === 'function') {
      show_filter_counts(null, { isInitialLoad: true, forceBaselineCounts: true });
    }
  } catch (e) {
    if (window.console && typeof window.console.warn === 'function') {
      console.warn('[DAF] pageshow(bfcache) handler failed', e);
    }
  }
});

window.divi_append_url = divi_append_url;
window.divi_filter_posts = divi_filter_posts;
window.divi_remove_filters = divi_remove_filters;
window.divi_filter_params = divi_filter_params;
window.divi_filter_params_array = divi_filter_params_array;
window.dafIsUnselectedFilterValue = dafIsUnselectedFilterValue;
window.dafGetFilterSelectBySlug = dafGetFilterSelectBySlug;
window.dafGetFilterPostsItemModule = dafGetFilterPostsItemModule;
window.dafIsFilterParamDisplayEnabledForItem = dafIsFilterParamDisplayEnabledForItem;
window.dafIsFilterParamDisplayEnabledForSlug = dafIsFilterParamDisplayEnabledForSlug;
window.set_sync_field = set_sync_field;
window.handle_conditional_fields = handle_conditional_fields;
window.geolocate = geolocate;
window.initAutocomplete = initAutocomplete;
window.init_filters_from_url = init_filters_from_url;

function dafTryInitAcfMapAutocomplete() {
  if (!document.querySelector('.divi-acf-map')) {
    return true;
  }
  if (typeof initAutocomplete !== 'function') {
    return false;
  }
  if (typeof google === 'undefined' || !google.maps || !google.maps.places) {
    return false;
  }
  initAutocomplete();
  return true;
}

(function dafScheduleAcfMapAutocompleteWhenUsingDiviApi() {
  if (typeof window === 'undefined') {
    return;
  }
  jQuery(function () {
    dafTryInitAcfMapAutocomplete();
  });
  if (!window.dafUseDiviGoogleMapsApi) {
    return;
  }
  if (dafTryInitAcfMapAutocomplete()) {
    return;
  }
  var attempts = 0;
  var timer = setInterval(function () {
    if (dafTryInitAcfMapAutocomplete() || ++attempts > 100) {
      clearInterval(timer);
    }
  }, 100);
  jQuery(window).on('et_pb_init_modules load', dafTryInitAcfMapAutocomplete);
})();
