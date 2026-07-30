/**
 * Per-loop scope id so multiple archive/filter loops on one page do not share the same
 * `et_pb_df_ajax_filter_*` class namespace (CSS injected into the document head is global).
 *
 * Persisted on `.divi-filter-archive-loop` as `data-daf-loadmore-scope-id`.
 * Filter REST sends `daf_filter_scope_id`; load-more sends `daf_loadmore_scope_id`.
 * Server resolves both via `daf_rest_resolve_loop_class_scope_id()`.
 *
 * @param {JQuery} $loopRoot jQuery collection (typically `.divi-filter-archive-loop.main-loop`).
 * @returns {number} Scope id >= 1
 */
export function dafEnsureLoopScopeId($loopRoot) {
  if (!$loopRoot || !$loopRoot.length) {
    return 1;
  }
  var raw = $loopRoot.attr('data-daf-loadmore-scope-id');
  var n = parseInt(raw, 10);
  if (!isNaN(n) && n >= 1) {
    return n;
  }
  if (typeof window.__dafLoadmoreScopeSeq !== 'number' || window.__dafLoadmoreScopeSeq < 0) {
    window.__dafLoadmoreScopeSeq = 0;
  }
  window.__dafLoadmoreScopeSeq += 1;
  $loopRoot.attr('data-daf-loadmore-scope-id', String(window.__dafLoadmoreScopeSeq));
  return window.__dafLoadmoreScopeSeq;
}
