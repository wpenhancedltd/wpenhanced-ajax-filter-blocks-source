import { dafEnsureLoopScopeId } from './common/loop-scope.js';

jQuery(function ($) { // use jQuery code inside this to avoid "$ is not defined" error

	var infinite_loadmore_started = false;
	var infinite_page_end = false;
	
	// Initialize debug flag - check URL parameter, localStorage, or window variable
	var dafDebug = !!(window.DE_DAF_DEBUG || (typeof localStorage !== 'undefined' && localStorage.getItem('divi_ajax_filter_debug') === '1') || (typeof window !== 'undefined' && window.location && window.location.search && window.location.search.indexOf('divi_ajax_filter_debug=1') !== -1));
	
	// Re-check window.DE_DAF_DEBUG after DOM is ready
	if (typeof jQuery !== 'undefined') {
		jQuery(function() {
			if (window.DE_DAF_DEBUG && !dafDebug) {
				dafDebug = true;
			}
		});
	}
	
	var dafLog = function(level, category) {
		if (!dafDebug || typeof console === 'undefined') return;
		var args = Array.prototype.slice.call(arguments, 2);
		var prefix = '[DAF][loadmore][' + level + '][' + category + ']';
		args.unshift(prefix);
		console.log.apply(console, args);
	};

	function dafAppendInlineCss($target, cssPayload) {
		if (!cssPayload || typeof cssPayload !== 'string') return;
		var css = cssPayload.trim();
		if (!css) return;
		css = css
			.replace(/<style\b[^>]*>/gi, '')
			.replace(/<\/style>/gi, '')
			.replace(/<[^>]+>/g, '')
			.trim();
		if (!css) return;
		var $style = $('<style type="text/css" class="daf-runtime-inline-style" data-daf-runtime="1"></style>');
		$style.text(css);
		$('head').append($style);
	}

	function dafRunInlineJs(jsPayload) {
		if (!jsPayload || typeof jsPayload !== 'string') return;
		var scriptBody = jsPayload.trim();
		if (!scriptBody) return;
		try {
			jQuery.globalEval(scriptBody);
		} catch (err) {
			if (window.console && typeof window.console.warn === 'function') {
				window.console.warn('DAF loadmore inline_js execution failed', err);
			}
		}
	}

	/**
	 * Build a jQuery collection from server HTML without using $(htmlString).
	 * $(longHtml) relies on jQuery's HTML-vs-selector heuristic; some third-party
	 * scripts (duplicate jQuery, BOM-prefixed payloads) make Sizzle treat the
	 * whole string as a selector and throw "unrecognized expression".
	 */
	function dafJqueryFromPostsHtml(postsHtml) {
		if (postsHtml == null) {
			return $();
		}
		var s = typeof postsHtml === 'string' ? postsHtml : String(postsHtml);
		s = s.replace(/^\uFEFF/, '').trim();
		if (!s) {
			return $();
		}
		var parsed = $.parseHTML(s, document, false);
		if (!parsed || !parsed.length) {
			return $();
		}
		return $(parsed);
	}

	function dafResolveClusterImagePath(rawPath) {
		let normalized = (typeof rawPath === 'string') ? rawPath : '';
		normalized = normalized.replace(/\\/g, '/');

		if (normalized.indexOf('/divi/divi-4/images/markerClusterer/m') !== -1) {
			normalized = normalized.replace('/divi/divi-4/images/markerClusterer/m', '/images/markerClusterer/m');
		}

		if (normalized.indexOf('/divi/divi-4/images/markerClusterer/') !== -1) {
			normalized = normalized.replace('/divi/divi-4/images/markerClusterer/', '/images/markerClusterer/');
		}

		if (!normalized) {
			let scriptSrc = '';
			jQuery('script[src*="divi-filter-loadmore.min.js"]').each(function() {
				const src = jQuery(this).attr('src') || '';
				if (!scriptSrc && src.indexOf('/js/divi-filter-loadmore.min.js') !== -1) {
					scriptSrc = src;
				}
			});

			if (scriptSrc) {
				normalized = scriptSrc
					.split('?')[0]
					.replace(/\/js\/divi-filter-loadmore\.min\.js$/, '/images/markerClusterer/m');
			}
		}

		if (normalized && normalized.indexOf('http') !== 0 && normalized.indexOf('/wp-content/') === 0) {
			normalized = window.location.origin + normalized;
		}

		if (!normalized) {
			normalized = 'https://developers.google.com/maps/documentation/javascript/examples/markerclusterer/m';
		}

		return normalized;
	}

	/**
	 * Collect post IDs currently shown in a loop.
	 * Uses descendant .find() (not only direct children) so wrappers like
	 * .bc-link-whole-grid-card around .dmach-grid-item still yield IDs.
	 * Without these IDs, loadmore falls back to OFFSET pagination — which
	 * duplicates posts when orderby is RAND().
	 */
	function dafCollectDisplayedPostIds($root) {
		var ids = [];
		if (!$root || !$root.length) {
			return ids;
		}

		var pushId = function (num) {
			if (!isNaN(num) && num > 0 && ids.indexOf(num) === -1) {
				ids.push(num);
			}
		};

		var parseCandidate = function (raw) {
			if (!raw) {
				return;
			}
			pushId(parseInt(String(raw).replace(/^(post-|product-)/i, ''), 10));
		};

		// Same selectors as dafGetVisiblePostIds in divi-filter.js.
		$root.find('.grid-col.dmach-grid-item[data-id], .dmach-grid-item[data-id], li.product[data-id]').each(function () {
			parseCandidate($(this).attr('data-id'));
		});

		if (ids.length) {
			return ids;
		}

		// Broader attribute / class scan for custom templates.
		$root.find('[data-id], [data-product_id], [data-post-id]').each(function () {
			var $el = $(this);
			parseCandidate($el.attr('data-id'));
			parseCandidate($el.attr('data-product_id'));
			parseCandidate($el.attr('data-post-id'));
		});

		if (ids.length) {
			return ids;
		}

		$root.find('[class*="post_id_"], [class*="post-"], [class*="product-"]').each(function () {
			var classMatches = ($(this).attr('class') || '').match(/\b(?:post|product)(?:-|_id_)(\d+)\b/g);
			if (!classMatches || !classMatches.length) {
				return;
			}
			for (var i = 0; i < classMatches.length; i++) {
				pushId(parseInt(classMatches[i].replace(/[^\d]/g, ''), 10));
			}
		});

		return ids;
	}
	
	function post_load_more(e, $loop=null, callback=null) {
		var loopNextPage = null;

		if($loop){
			const currentPage = parseInt($loop.attr('data-current-page'));
	    	loopNextPage = currentPage + 1;
	    	const maxPage = parseInt($loop.attr('data-max-page'));	
		}
	
		e.preventDefault();
		var button;
		var is_loadmore = 'on';
		if ($(e.target).hasClass('dmach-loadmore')) {
			button = $(e.target);
		} else {
			button = $loop.closest('.filtered-posts-cont');
			is_loadmore = 'off';
		}
		// Resolve the loop module robustly for both click Load More and Infinite Scroll.
		// Some Divi 4 archive loops use `.main-archive-loop` (or no `main-loop` class),
		// so selecting only `.divi-filter-archive-loop.main-loop` can return an empty jQuery object.
		// When that happens, posttype/query attrs are missing and server falls back to `post`.
		var $module_featured_posts = $(),
			$loopCandidate = ($loop && $loop.length) ? $loop.first() : $();

		if ($loopCandidate.length && $loopCandidate.hasClass('divi-filter-archive-loop')) {
			$module_featured_posts = $loopCandidate;
		}
		if (!$module_featured_posts.length) {
			$module_featured_posts = button.closest('.filtered-posts-cont').find('.divi-filter-archive-loop').first();
		}
		if (!$module_featured_posts.length) {
			$module_featured_posts = button.parent().find('.divi-filter-archive-loop').first();
		}
		if (!$module_featured_posts.length) {
			$module_featured_posts = button.closest('.divi-filter-archive-loop');
		}

		var
			layoutid = $module_featured_posts.attr("data-layoutid"),
			posttype = $module_featured_posts.attr("data-posttype"),
			noresults = $module_featured_posts.attr("data-noresults"),
			sortorder = $module_featured_posts.attr("data-sortorder"),
			sortasc = $module_featured_posts.attr("data-sortasc"),
			gridstyle = $module_featured_posts.attr("data-gridstyle"),
			columnscount = $module_featured_posts.attr("data-columnscount"),
			postnumber = $module_featured_posts.attr("data-postnumber"),
			loadmoretext = $module_featured_posts.attr("data-btntext"),
			loadmoretextloading = $module_featured_posts.attr("data-btntext_loading"),
			resultcount = $module_featured_posts.attr("data-resultcount"),
			countposition = $module_featured_posts.attr("data-countposition"),
			shortcode_name = $module_featured_posts.attr("data-shortcode_name"),
			module_current_page = parseInt($module_featured_posts.attr("data-current-page"), 10),
			module_max_page = parseInt($module_featured_posts.attr("data-max-page"), 10),
			post_var = $module_featured_posts.attr("data-filter-var"),
			loadmore_icon = $module_featured_posts.find(".dmach-loadmore, .divi-loadmore").first().attr("data-icon"),
			has_map = $module_featured_posts.attr("data-has-map"),
			hide_marker_label = $module_featured_posts.attr("data-hide-marker-label"),
			map_selector = $module_featured_posts.attr("data-map-selector"),
			marker_layout = $module_featured_posts.attr("data-map-marker-layout"),
			map_all_posts = $module_featured_posts.attr("data-map-all-posts"),
			map_cluster = $module_featured_posts.attr("data-map-cluster"),
			map_icon = $module_featured_posts.attr("data-map_icon"),
			link_wholegrid = $module_featured_posts.attr("data-link_wholegrid"),
			link_wholegrid_external = $module_featured_posts.attr("data-wholegrid-external"),
			link_wholegrid_external_acf = $module_featured_posts.attr("data-wholegrid-external_acf"),
            result_count_single_text = $module_featured_posts.attr("data-result-count-single-text"),
            result_count_all_text = $module_featured_posts.attr("data-result-count-all-text"),
            result_count_pagination_text = $module_featured_posts.attr("data-result-count-pagination-text");
        
        if ( $module_featured_posts.attr("data-loop-var") ) {
            var loop_var = JSON.stringify(JSON.parse($module_featured_posts.attr("data-loop-var")));
        }

		// Ensure we always send a valid page (0-based index of page to load). First Load More = page 1 (second page).
		if (isNaN(module_current_page) || module_current_page < 1) {
			module_current_page = 1;
		}

		// Resolve the active posts container for this loop.
		// Different layouts use different wrappers and button placement, so avoid relying on button.parent() only.
		var findLoopContainer = function ($root) {
			if (!$root || !$root.length) {
				return $();
			}

			var $found = $root.find('.loop-grid').first();
			if ($found.length) {
				return $found;
			}

			$found = $root.find('ul.products').first();
			if ($found.length) {
				return $found;
			}

			$found = $root.find('.grid-posts').first();
			if ($found.length) {
				return $found;
			}

			$found = $root.find('.filtered-posts').first();
			return $found.length ? $found : $();
		};

		// Collect IDs of posts already displayed so server can return the NEXT batch.
		// We maintain a persistent exclude list on the module element so IDs accumulate
		// across loadmore clicks -- even when appended HTML doesn't expose post IDs in
		// standard attributes/classes.
		var excludePosts = [];
		var storedExclude = $module_featured_posts.data('dafExcludeIds');
		var isFirstLoadmore = !Array.isArray(storedExclude) || !storedExclude.length || module_current_page <= 1;

		if (!isFirstLoadmore) {
			excludePosts = storedExclude.slice();
		}

		var dafLoadmoreScopeId = dafEnsureLoopScopeId($module_featured_posts);

		var $container = findLoopContainer($module_featured_posts);
		if (!$container.length) {
			$container = findLoopContainer(button.closest('.filtered-posts-cont'));
		}
		if (!$container.length && $loop && $loop.length) {
			$container = findLoopContainer($loop);
		}

		// On the first loadmore after page load or filter reset, scan the DOM to seed
		// the list. Subsequent clicks reuse the persistent list (grown via returned_post_ids).
		if (isFirstLoadmore) {
			excludePosts = [];
			var $scanRoot = $container.length ? $container : $module_featured_posts;
			excludePosts = dafCollectDisplayedPostIds($scanRoot);

			// Module-level scan if the grid container had no identifiable items
			// (e.g. Link Whole Grid wraps cards so children lack data-id).
			if (excludePosts.length === 0 && $module_featured_posts.length) {
				excludePosts = dafCollectDisplayedPostIds($module_featured_posts);
			}

			// Shared helper from divi-filter.js when both scripts are loaded.
			if (excludePosts.length === 0 && typeof window.dafGetVisiblePostIds === 'function') {
				excludePosts = window.dafGetVisiblePostIds($module_featured_posts) || [];
			}

			// When the DOM scan finds no IDs (e.g. custom templates without post-NNN
			// classes or data-id attributes), fall back to IDs seeded by the filter
			// response. Without this, the first loadmore uses pagination mode but the
			// second switches to exclude mode with an incomplete list, causing duplicates.
			if (excludePosts.length === 0 && Array.isArray(storedExclude) && storedExclude.length > 0) {
				excludePosts = storedExclude.slice();
			}

			$module_featured_posts.data('dafExcludeIds', excludePosts.slice());

			if (dafDebug) {
				dafLog('state', 'exclude-list', 'First loadmore exclude seed:', {
					excludeCount: excludePosts.length,
					excludeSample: excludePosts.slice(0, 12),
					sortorder: sortorder,
					usedContainer: !!$container.length
				});
			}
		}

		var data = {
			
			'security': loadmore_ajax_object.security,
			'query': post_var,
			'daf_loadmore_scope_id': dafLoadmoreScopeId,
			'page': module_current_page,
			'exclude_posts': excludePosts.length ? excludePosts.join(',') : '',
			'layoutid': layoutid,
			'posttype': posttype,
			'noresults': noresults,
			'sortorder': sortorder,
			'sortasc': sortasc,
			'debug': dafDebug ? '1' : '0',
			'gridstyle': gridstyle,
			'columnscount': columnscount,
			'resultcount': resultcount,
			'countposition': countposition,
			'shortcode_name': shortcode_name,
			'postnumber': postnumber,
			'loadmoretext': loadmoretext,
			'loadmore_icon': loadmore_icon,
			'link_wholegrid': link_wholegrid,
			'link_wholegrid_external': link_wholegrid_external,
			'link_wholegrid_external_acf': link_wholegrid_external_acf,
			'is_loadmore': is_loadmore,
			'has_map': has_map,
			'map_all_posts': map_all_posts,
			'map_selector': map_selector,
			'marker_layout': marker_layout,
            'result_count_single_text':result_count_single_text,
            'result_count_all_text':result_count_all_text,
            'result_count_pagination_text':result_count_pagination_text,
            'loop_var': loop_var
		};

		// WPML/Polylang - send language with request to ensure correct language filtering
		var wpml_current_language = jQuery('html').attr('lang');
		if (wpml_current_language) {
			var language_code = wpml_current_language.split('-')[0];
			data.lang = language_code;
		}

		// FOX/WOOCS Currency Switcher - send currency with request for native support
		if (typeof window.woocs_current_currency !== 'undefined' && window.woocs_current_currency) {
			var woocs_curr = window.woocs_current_currency;
			if (typeof woocs_curr === 'object') {
				data.woocs_currency = woocs_curr.name || woocs_curr.code || woocs_curr.currency || '';
			} else {
				data.woocs_currency = woocs_curr;
			}
		}

		if (typeof loadmore_ajax_object !== 'undefined' && loadmore_ajax_object.wholesale_role) {
			data.wholesale_role = loadmore_ajax_object.wholesale_role;
		}
        
        if ( $module_featured_posts.attr('data-groupping-taxonomy') ) {
            data.groupping_taxonomy = $module_featured_posts.attr('data-groupping-taxonomy');
            // Scope to THIS loop only, and coerce to number so the server can reliably compare term IDs.
            var lastGroupIdRaw = $module_featured_posts.find('.groupping-term-title').last().attr('data-term_id');
            data.last_grouping_term_id = parseInt(lastGroupIdRaw, 10) || 0;
        }

		if (layoutid === 'none') {
			data.show_rating = $module_featured_posts.attr('data-show_rating');
			data.show_price = $module_featured_posts.attr('data-show_price');
			data.show_excerpt = $module_featured_posts.attr('data-show_excerpt');
			data.show_add_to_cart = $module_featured_posts.attr('data-show_add_to_cart');
		}

		const restLoadmoreUrl = loadmore_ajax_object.restUrl + 'loadmore';

		if (dafDebug) {
			dafLog('ajax', 'request', 'Loadmore request:', {
				url: restLoadmoreUrl,
				data: data,
				sortorder: sortorder,
				sortasc: sortasc,
				page: module_current_page
			});
			dafLog('state', 'pagination', 'Loadmore pre-request state:', {
				moduleCurrentPage: module_current_page,
				moduleMaxPage: module_max_page,
				modulePostNumber: parseInt(postnumber, 10),
				buttonPresent: button.hasClass('dmach-loadmore'),
				buttonHiddenClass: button.hasClass('daf-loadmore-hidden'),
				buttonDisplay: button.css('display')
			});
		}

		$.ajax({ // you can also use $.post here
			url: restLoadmoreUrl, // AJAX handler
			data: JSON.stringify(data),
			type: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
    		contentType: 'application/json',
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
                $module_featured_posts.closest('.filtered-posts-cont').addClass('infinite-loading');
				if (is_loadmore === 'on') {
					button.text(loadmoretextloading); // change the button text, you can also add a preloader image	
				} else {
					var anim_chosen = jQuery('.filtered-posts-cont').attr('data-ajaxload-anim');
					button.parent().append('<div class="loadmore-ajax-loading ' + anim_chosen + '"><div class="lines"><div class="line"></div><div class="line"></div><div class="line"></div></div><div class="spinner donut-cont"><div class="donut"></div></div><div class="spinner donutmulti-cont"><div class="donut multi"></div></div><div class="spinner ripple-cont"><div class="ripple"></div></div></div>');
				}

				$module_featured_posts.closest('.filtered-posts-cont').find('.filtered-posts-loading').prepend('<div class="ajax-loading"><div class="lines"><div class="line"></div><div class="line"></div><div class="line"></div></div><div class="spinner donut-cont"><div class="donut"></div></div><div class="spinner donutmulti-cont"><div class="donut multi"></div></div><div class="spinner ripple-cont"><div class="ripple"></div></div></div>');
			},
			success: function (data) {
				if (dafDebug) {
					dafLog('ajax', 'response', 'Loadmore response received:', {
						has_posts: !!(data && data.posts),
						posts_length: data && data.posts ? data.posts.length : 0,
						has_debug: !!(data && data.debug),
						debug: data && data.debug ? data.debug : null,
						loadmore_metrics: data && data.loadmore_metrics ? data.loadmore_metrics : null
					});
					
					if (data && data.debug) {
						dafLog('debug', 'server', 'Server debug info:', data.debug);
					}
				}

                $module_featured_posts.closest('.filtered-posts-cont').removeClass('infinite-loading');
				infinite_loadmore_started = false;
			if (data) {
				var new_posts = dafJqueryFromPostsHtml(data.posts);
				
				// LOADMORE: Extract children if wrapper exists (merged code compatibility)
				// Filter returns full wrapper, but loadmore should only append items
				// This handles both legacy code (ul wrapper) and merged code (div wrapper)
				
				// Method 1: Check if new_posts contains a wrapper as direct child
				var $wrapper = new_posts.find('> ul.products, > ul.loop-grid, > div.loop-grid, > div.grid-posts').first();
				if ($wrapper.length > 0) {
					// Extract only the children (li or div items), not the wrapper
					new_posts = $wrapper.children();
				}
				// Method 2: Check if new_posts itself is a single wrapper element
				else if (new_posts.length === 1) {
					var $first = new_posts.first();
					if ($first.is('ul') && ($first.hasClass('products') || $first.hasClass('loop-grid') || $first.hasClass('grid-posts'))) {
						new_posts = $first.children();
					} else if ($first.is('div') && ($first.hasClass('loop-grid') || $first.hasClass('grid-posts'))) {
						new_posts = $first.children();
					}
				}

				// If grouping is enabled, prevent duplicate group headings when the next page continues
				// the same term as the previous page. Run this AFTER wrapper extraction so we see the real first item.
				if ( $module_featured_posts.attr('data-groupping-taxonomy') ) {
					var existingLastGroupIdRaw = $module_featured_posts.find('.groupping-term-title').last().attr('data-term_id');
					var existingLastGroupId = parseInt(existingLastGroupIdRaw, 10) || 0;

					var $firstNewEl = new_posts.first();
					if ( existingLastGroupId && $firstNewEl.length && $firstNewEl.hasClass('groupping-term-title') ) {
						var firstNewGroupId = parseInt($firstNewEl.attr('data-term_id'), 10) || 0;
						if ( firstNewGroupId && firstNewGroupId === existingLastGroupId ) {
							new_posts = new_posts.not($firstNewEl);
						}
					}
				}
				
				if (button.hasClass('dmach-loadmore')) {
					button.text(loadmoretext.replace(/\\/g, ''));
				} else {
					button.parent().find('.loading').remove();
					button.parent().find('.loadmore-ajax-loading').remove();
				}

				var $appendContainer = $container.length ? $container : findLoopContainer(button.closest('.filtered-posts-cont'));
				if ($appendContainer.length) {
					try {
						$appendContainer.eq(0).append(new_posts);
					} catch (appendErr) {
						if (window.console && typeof window.console.warn === 'function') {
							window.console.warn('DAF loadmore: append failed (invalid inline script inside loop HTML is a common cause)', appendErr);
						}
					}
				}
				// Always clear the loading overlay: jQuery may run inline <script> during append();
				// a syntax error there would otherwise skip the rest of success() and leave the grid greyed out.
				$module_featured_posts.closest('.filtered-posts-cont').find('.filtered-posts-loading').find('.ajax-loading').remove();

				// Merge server-returned post IDs into the persistent exclude list so
				// the next loadmore request excludes ALL previously loaded posts.
				var currentExclude = $module_featured_posts.data('dafExcludeIds') || [];
				if (data.returned_post_ids && Array.isArray(data.returned_post_ids)) {
					for (var ri = 0; ri < data.returned_post_ids.length; ri++) {
						var rid = parseInt(data.returned_post_ids[ri], 10);
						if (!isNaN(rid) && rid > 0 && currentExclude.indexOf(rid) === -1) {
							currentExclude.push(rid);
						}
					}
				}
				// Re-scan the live grid so nested wrappers / missing returned_post_ids
				// still accumulate every visible ID for the next request.
				var visibleAfter = dafCollectDisplayedPostIds(
					$appendContainer && $appendContainer.length ? $appendContainer : $module_featured_posts
				);
				for (var vi = 0; vi < visibleAfter.length; vi++) {
					if (currentExclude.indexOf(visibleAfter[vi]) === -1) {
						currentExclude.push(visibleAfter[vi]);
					}
				}
				$module_featured_posts.data('dafExcludeIds', currentExclude);
				if (dafDebug) {
					dafLog('state', 'exclude-list', 'Updated persistent exclude list:', {
						newIds: data.returned_post_ids && Array.isArray(data.returned_post_ids) ? data.returned_post_ids.length : 0,
						visibleAfter: visibleAfter.length,
						totalExcluded: currentExclude.length
					});
				}

					// Append new CSS for loaded posts (don't remove existing styles - loadmore appends posts, so styles must accumulate)
					if (typeof dafAppendInlineCss === 'function') {
						dafAppendInlineCss(button.parent().find('.divi-filter-archive-loop'), data.css_output);
					} else if (data.css_output && typeof data.css_output === 'string') {
						var fallbackCss = data.css_output.trim().replace(/<style\b[^>]*>/gi, '').replace(/<\/style>/gi, '').replace(/<[^>]+>/g, '').trim();
						if (fallbackCss) {
							var $fallbackStyle = $('<style type="text/css" class="daf-runtime-inline-style" data-daf-runtime="1"></style>');
							$fallbackStyle.text(fallbackCss);
							$('head').append($fallbackStyle);
						}
					}

					var filter_post_container = button.parent();

					// Result count often lives as a *sibling* of .filtered-posts-cont (e.g. top count before the
					// grid, load-more button after). button.parent().find() only sees descendants, so it missed
					// .woocommerce-result-count / .divi-filter-result-count and the label never updated after load more.
					if (data.bc_result_count) {
						var $resultCountTargets = $();
						var $fpcForCount = $module_featured_posts.closest('.filtered-posts-cont');
						if ($fpcForCount.length) {
							$resultCountTargets = $resultCountTargets.add(
								$fpcForCount.siblings('.divi-filter-result-count, .woocommerce-result-count')
							);
							if (!$resultCountTargets.length && $fpcForCount.parent().length) {
								$resultCountTargets = $fpcForCount.parent().children('.divi-filter-result-count, .woocommerce-result-count');
							}
						}
						if (!$resultCountTargets.length) {
							$resultCountTargets = filter_post_container.find('.divi-filter-result-count, .woocommerce-result-count');
						}
						if ($resultCountTargets.length) {
							if ($resultCountTargets.filter('.woocommerce-result-count').length > 0 && filter_post_container.find('.divi-filter-result-count').length > 0) {
								filter_post_container.find('.divi-filter-result-count').remove();
							}
							$resultCountTargets.each(function () {
								var $el = $(this);
								if ($el.hasClass('woocommerce-result-count')) {
									$el.html(data.bc_result_count);
								} else {
									$el.text(data.bc_result_count);
								}
							});
						}
					}

					//button.parent().find('.divi-filter-archive-loop').append(data.after_post);

					if (data.loadmore_param && data.loadmore_param.max_num_pages) {
						var responseMaxPage = parseInt(data.loadmore_param.max_num_pages, 10);
						if (!isNaN(responseMaxPage) && responseMaxPage >= 1 && responseMaxPage !== module_max_page) {
							if (dafDebug) {
								dafLog('ajax', 'maxpage-update', 'Updating max page from loadmore response:', {
									oldMaxPage: module_max_page,
									newMaxPage: responseMaxPage
								});
							}
							module_max_page = responseMaxPage;
							$module_featured_posts.attr('data-max-page', String(responseMaxPage));
						}
					}

				var nextPage = module_current_page + 1;
				var metrics = data.loadmore_metrics || {};
				var serverCurrentPage = metrics.current_page ? parseInt(metrics.current_page, 10) : NaN;
				var serverMaxPage = metrics.max_num_pages ? parseInt(metrics.max_num_pages, 10) : NaN;
				var serverFoundPosts = metrics.found_posts ? parseInt(metrics.found_posts, 10) : NaN;
				var serverPostsPerPage = metrics.posts_per_page ? parseInt(metrics.posts_per_page, 10) : NaN;
				var maxPageForDecision = !isNaN(serverMaxPage) ? serverMaxPage : module_max_page;
				var currentAfterLoad = nextPage;
				var isLastPage = nextPage >= maxPageForDecision;
				if (dafDebug && button.hasClass('dmach-loadmore')) {
					dafLog('ajax', 'loadmore-button', 'Button visibility:', {
						currentPage: module_current_page,
						currentAfterLoad: currentAfterLoad,
						maxPage: maxPageForDecision,
						serverCurrentPage: !isNaN(serverCurrentPage) ? serverCurrentPage : null,
						serverMaxPage: !isNaN(serverMaxPage) ? serverMaxPage : null,
						serverFoundPosts: !isNaN(serverFoundPosts) ? serverFoundPosts : null,
						serverPostsPerPage: !isNaN(serverPostsPerPage) ? serverPostsPerPage : null,
						isLastPage: isLastPage,
						action: isLastPage ? 'remove' : 'keep'
					});
				}
					if (button.hasClass('dmach-loadmore') && isLastPage) {
						button.remove();
					}


					if (data.after_post) {
						var afterPost = $('<textarea />').html(data.after_post).text();
						var afterPostHtml = afterPost.replace(/\\/g, '');
						var $afterPostWrap = $('<div/>').append(afterPostHtml);

						// Prevent duplicate Load More buttons:
						// REST can return a fresh .dmach-loadmore in after_post, but in loadmore mode
						// we already have the live button in DOM and only need content updates.
						if (is_loadmore === 'on') {
							var $returnedLoadMore = $afterPostWrap.find('.dmach-loadmore').first();
							if ($returnedLoadMore.length) {
								var $existingLoadMore = filter_post_container.find('.dmach-loadmore').first();
								if ($existingLoadMore.length) {
									// Keep current button node; sync key attrs/text from response.
									$existingLoadMore.attr('data-btntext', $returnedLoadMore.attr('data-btntext') || $existingLoadMore.attr('data-btntext'));
									$existingLoadMore.attr('data-btntext_loading', $returnedLoadMore.attr('data-btntext_loading') || $existingLoadMore.attr('data-btntext_loading'));
									$existingLoadMore.attr('data-icon', $returnedLoadMore.attr('data-icon') || $existingLoadMore.attr('data-icon'));
									$existingLoadMore.text($returnedLoadMore.text() || $existingLoadMore.text());
								}

								// Remove returned button from append payload to avoid duplicates.
								$afterPostWrap.find('.dmach-loadmore').remove();
							}
						}

						filter_post_container.append($afterPostWrap.contents());
					}
					jQuery(".single_add_to_cart_button").addClass("ajax_add_to_cart");

					if ("undefined" !== typeof ajax_disabled_products_class) {
						$("." + ajax_disabled_products_class + " .single_add_to_cart_button").removeClass("ajax_add_to_cart");
					}

					$module_featured_posts.attr("data-current-page", module_current_page + 1);

					if (typeof resizeAllGridItems === 'function') {
						var totalImgs = new_posts.find('img').length;
						new_posts.find('img').one('load', function () {
							totalImgs--;
							if (totalImgs <= 0) {
								resizeAllGridItems();
							}
						}).each(function () {
							if (this.complete) {
								jQuery(this).trigger('load');
							}
						});

					}
					//show_filter_counts();
					if (typeof get_post_popup === 'function') {
						get_post_popup();
					}
					// same_height_cards();

					var dafFinalizeLoadmoreScripts = function() {
						if (typeof dafRunInlineJs === 'function') {
							dafRunInlineJs(data.inline_js);
						} else if (data.inline_js && typeof data.inline_js === 'string') {
							try {
								jQuery.globalEval(data.inline_js);
							} catch (inlineErr) {
								if (window.console && typeof window.console.warn === 'function') {
									window.console.warn('DAF loadmore inline_js fallback failed', inlineErr);
								}
							}
						}
						if (window.dafInitMachGallerySliders) {
							window.dafInitMachGallerySliders($module_featured_posts);
						}
					};

					var needsSlick = $module_featured_posts.find('.gallery_vars').length > 0
						|| (data.inline_js && typeof data.inline_js === 'string' && (
							data.inline_js.indexOf('de_mach_gallery_slick_init') !== -1
							|| data.inline_js.indexOf('.slick(') !== -1
						));

					if (needsSlick && window.dafEnsureSlick) {
						window.dafEnsureSlick(dafFinalizeLoadmoreScripts);
					} else {
						dafFinalizeLoadmoreScripts();
					}

					// Initialize Divi map modules in newly loaded posts (ACF map fields, etc.)
					if (typeof et_pb_map_init === "function"
						&& typeof google !== 'undefined'
						&& google.maps
						&& google.maps.event
						&& typeof google.maps.event.addDomListener === 'function') {
						new_posts.find('.et_pb_map_container').each(function() {
							et_pb_map_init(jQuery(this));
						});
					}

					// Keep map pins in sync after Load More regardless of map_all_posts mode.
					// map_all_posts controls initial rendering behavior; incremental updates still need fresh markers.
					if (data.map_data && jQuery(map_selector).length > 0) {
						jQuery(map_selector).each(function () {

				            var _this = jQuery(this);
				            var map_obj = jQuery(this).data('map');
				            var custom_marker_icon;
				            if ( typeof map_icon !== 'undefined' && map_icon !== '' )  {
				              custom_marker_icon = (typeof window.dafBuildCustomMarkerIcon === 'function')
				                ? window.dafBuildCustomMarkerIcon(map_icon)
				                : { url: map_icon };
				            }

				            for (let i = 0; i < markers.length; i++) {
				              markers[i].setMap(null);
				            }
				            markers = [];
				            
				            if (map_cluster !== 'on') {
				              // Add new map data to arrays (including labels with title first letter if setting enabled)
				              jQuery.each(data.map_data, function (ind, map) {
				                locations.push({ lat: map.lat, lng: map.lng });
				                i_windows.push(map.infoview);
				                // Show first letter of title as label when hide_marker_label is "off"
				                if ( typeof hide_marker_label !== "undefined" && hide_marker_label === "off" ) {
				                  labels.push(map.title ? map.title.charAt(0) : "");
				                } else {
				                  labels.push("");
				                }
				              });

				              if (typeof map_obj !== 'undefined') {
				                markers = locations.map((location, i) => {
				                  var marker;
				                  // Build marker options - only include label when hide_marker_label is "off"
				                  var markerOptions = {
				                    position: location,
				                    map: map_obj
				                  };
				                  if ( typeof custom_marker_icon !== 'undefined' ) {
				                    markerOptions.icon = custom_marker_icon;
				                  }
				                  // Only add label property when labels should be shown (hide_marker_label !== "on")
				                  if ( typeof hide_marker_label === "undefined" || hide_marker_label !== "on" ) {
				                    markerOptions.label = labels[i];
				                  }
				                  marker = new google.maps.Marker(markerOptions);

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
				              }
				            } else {
				              /* Marker Clusterer */
				              // Add new map data to arrays (including labels with title first letter if setting enabled)
				              jQuery.each(data.map_data, function (ind, map) {
				                locations.push({ lat: map.lat, lng: map.lng });
				                i_windows.push(map.infoview);
				                // Show first letter of title as label when hide_marker_label is "off"
				                if ( typeof hide_marker_label !== "undefined" && hide_marker_label === "off" ) {
				                  labels.push(map.title ? map.title.charAt(0) : "");
				                } else {
				                  labels.push("");
				                }
				              });

				              if (typeof map_obj !== 'undefined') {
				                markers = locations.map((location, i) => {
				                  // Build marker options - only include label when hide_marker_label is "off"
				                  var markerOptions = {
				                    position: location
				                  };
				                  if ( typeof custom_marker_icon !== 'undefined' ) {
				                    markerOptions.icon = custom_marker_icon;
				                  }
				                  // Only add label property when labels should be shown (hide_marker_label !== "on")
				                  if ( typeof hide_marker_label === "undefined" || hide_marker_label !== "on" ) {
				                    markerOptions.label = labels[i];
				                  }
				                  var marker = new google.maps.Marker(markerOptions);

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

				                const resolvedClusterImagePath = dafResolveClusterImagePath(
				                  (typeof clusterer_obj !== 'undefined' && clusterer_obj) ? clusterer_obj.imgPath : ''
				                );
				                const markerClusterer = new MarkerClusterer(map_obj, markers, { imagePath: resolvedClusterImagePath });
				              }
				            }
				          });
					}

					if (gridstyle === 'masonry' && typeof resizeAllGridItems === 'function') {

						var masonry_ajax_buffer = $module_featured_posts.attr('data-masonry_ajax_buffer');
						resizeAllGridItems();
						var totalImgs = jQuery('.divi-filter-archive-loop.main-loop').children().eq(0).find('img').length;
						jQuery('.divi-filter-archive-loop.main-loop').children().eq(0).find('img').one("load", function () {
							totalImgs--;
							if (totalImgs === 0) {
								resizeAllGridItems();
							}
						}).each(function () {
							if (this.complete) {
								jQuery(this).trigger('load'); // For jQuery >= 3.0 
							}
						});


						setTimeout(
							function () {
								resizeAllGridItems();
							}, masonry_ajax_buffer);
					}
					else if (gridstyle === 'masonry'){
						window.dispatchEvent(new Event('resize'));
					}

					if (jQuery.fn.fitVids) {
						jQuery('#main-content').fitVids({
							customSelector: "iframe[src^='http://www.hulu.com'], iframe[src^='http://www.dailymotion.com'], iframe[src^='http://www.funnyordie.com'], iframe[src^='https://embed-ssl.ted.com'], iframe[src^='http://embed.revision3.com'], iframe[src^='https://flickr.com'], iframe[src^='http://blip.tv'], iframe[src^='http://www.collegehumor.com']"
						});
					}

					if ( $module_featured_posts.find('.et_post_gallery').length > 0 ) {
						$module_featured_posts.find('.et_post_gallery').each((function() {
	                        jQuery(this).magnificPopup({
	                            delegate: ".et_pb_gallery_image a",
	                            type: "image",
	                            removalDelay: 500,
	                            gallery: {
	                                enabled: !0,
	                                navigateByImgClick: !0
	                            },
	                            mainClass: "mfp-fade",
	                            zoom: {
	                                enabled: window.et_pb_custom && !window.et_pb_custom.is_builder_plugin_used,
	                                duration: 500,
	                                opener: function(t) {
	                                    return t.find("img")
	                                }
	                            },
	                            autoFocusLast: !1
	                        })
	                    }
	                    ));
	                    $module_featured_posts.find('.et_post_gallery').find("a").off("click");
					}
              
                    jQuery('.variations_form').each(function() {
                      jQuery(this).wc_variation_form();
                      jQuery(this).trigger('check_variations');
                    });

					jQuery.event.trigger({
						type: "divi_filter_completed"
					});

					if (data.posts === '') {
						infinite_page_end = true;
					}
				} else {
					if (button.hasClass('dmach-loadmore')) {
						button.remove(); // if no data, remove the button as well
					}
				}
				if ($loop && $loop.length && loopNextPage !== null) {
					$loop.attr('data-current-page', loopNextPage);
				}
				if (typeof callback === 'function') {
	                callback();
	            }
			},
			error: function(xhr, status, error) {
				if (dafDebug) {
					dafLog('error', 'ajax', 'Loadmore request failed:', {
						status: status,
						error: error,
						response: xhr.responseText
					});
				}
			}

		});
	}

	$(document).on('click', '.dmach-loadmore', function (e) {
		post_load_more(e);
	});

$('.divi-filter-archive-loop').each(function () {
    var $loop = $(this);

    if ($loop.data('loadmore') === 'infinite') {
        let infinite_loadmore_started = false;

        $(window).on('scroll.' + ($loop.attr('id') || Math.random()), function (e) {
            const currentPage = parseInt($loop.attr('data-current-page'));
            const maxPage = parseInt($loop.attr('data-max-page'));

            // Don't load more if already on the last page or a load is in progress
            if (infinite_loadmore_started || currentPage >= maxPage) return;

            const scrollBottom = $(window).scrollTop() + $(window).height();
            const loopBottom = $loop.offset().top + $loop.outerHeight(true);

            if (scrollBottom >= loopBottom - 100) {
                infinite_loadmore_started = true;

                post_load_more(e,$loop, function () {
                    // Callback after posts are loaded
                    infinite_loadmore_started = false;

                    // Update current page attribute (must be handled properly in AJAX response too!)
                    const updatedPage = parseInt($loop.attr('data-current-page'));
                    if (updatedPage >= maxPage) {
                        $(window).off('scroll.' + ($loop.attr('id') || Math.random()));
                    }
                });
            }
        });
    }
});

// Only initialize Macy if it's available (prevents errors in editor where Macy might not be loaded)
if (typeof Macy !== 'undefined') {
    jQuery('.grid-layout-masonry').each(function() {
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

        macyInstance.runOnImageLoad(function() {
            macyInstance.recalculate(true);
        }, true);

        // Ensure recalculation when new items are loaded via AJAX
        jQuery(document).off('ajaxComplete').on('ajaxComplete', function() {
            macyInstance.recalculate(true);
        });
        }
    });
}
});