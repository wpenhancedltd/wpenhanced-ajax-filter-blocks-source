<?php
/**
 * Shared REST API utilities for Divi Ajax Filter endpoints.
 * 
 * This file contains common functions used by both the filter and loadmore REST endpoints
 * to reduce code duplication and ensure consistency.
 * 
 * @package DiviAjaxFilter
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Resolve REST namespace based on active package context.
 *
 * - Main plugin: `divi-ajax-filter`
 * - Blocks package: `blocks-ajax-filter`
 *
 * @return string
 */
if ( ! function_exists( 'daf_get_rest_namespace' ) ) {
	function daf_get_rest_namespace() {
		$namespace = defined( 'BAF_VERSION' ) ? 'blocks-ajax-filter' : 'divi-ajax-filter';
		return (string) apply_filters( 'daf_rest_namespace', $namespace );
	}
}

if ( ! function_exists( 'daf_sanitize_pagination_add_args_from_get' ) ) {
	/**
	 * Sanitize public query args for paginate_links() add_args.
	 *
	 * @param string $paged_var Pagination query var to exclude.
	 * @return array<string, string>
	 */
	function daf_sanitize_pagination_add_args_from_get( $paged_var = 'paged' ) {
		$paged_var = sanitize_key( (string) $paged_var );
		$exclude   = array( 'page', 'paged', $paged_var );
		$out       = array();

		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Public filter pagination URLs.
		$get = isset( $_GET ) && is_array( $_GET ) ? wp_unslash( $_GET ) : array();

		foreach ( $get as $key => $value ) {
			$key = sanitize_key( (string) $key );
			if ( '' === $key || in_array( $key, $exclude, true ) ) {
				continue;
			}
			if ( is_array( $value ) ) {
				$out[ $key ] = array_map(
					static function ( $item ) {
						return sanitize_text_field( is_scalar( $item ) ? (string) $item : '' );
					},
					$value
				);
			} else {
				$out[ $key ] = sanitize_text_field( (string) $value );
			}
		}

		return $out;
	}
}

if ( ! function_exists( 'daf_rest_normalize_cache_toggle' ) ) {
	/**
	 * Normalize stored cache toggle to bool (hub uses boolean; legacy used on/off strings).
	 *
	 * @param mixed $value Raw option value.
	 * @return bool
	 */
	function daf_rest_normalize_cache_toggle( $value ) {
		if ( function_exists( 'daf_normalize_toggle_value' ) ) {
			return daf_normalize_toggle_value( $value );
		}
		if ( is_bool( $value ) ) {
			return $value;
		}
		if ( is_int( $value ) ) {
			return 1 === $value;
		}
		$s = is_string( $value ) ? strtolower( trim( $value ) ) : '';
		if ( in_array( $s, array( 'off', 'no', 'false', '0', '' ), true ) ) {
			return false;
		}
		return in_array( $s, array( 'on', 'true', '1', 'yes' ), true );
	}
}

if ( ! function_exists( 'daf_rest_guest_transient_cache_enabled' ) ) {
	/**
	 * Whether filter / load-more / count REST handlers may read or store transient response cache for guests.
	 * Prefer hub option `divi-ajax-filter_options`; fall back to legacy `daf_cache_settings`.
	 * Missing key defaults to on (legacy silent-caching behaviour / UI default).
	 *
	 * @return bool
	 */
	function daf_rest_guest_transient_cache_enabled() {
		if ( function_exists( 'daf_is_caching_enabled' ) ) {
			return daf_is_caching_enabled();
		}

		$hub = get_option( 'divi-ajax-filter_options', null );
		if ( is_array( $hub ) && array_key_exists( 'daf_cache', $hub ) ) {
			return daf_rest_normalize_cache_toggle( $hub['daf_cache'] );
		}

		$legacy = get_option( 'daf_cache_settings', array() );
		if ( ! is_array( $legacy ) ) {
			$legacy = array();
		}
		if ( ! array_key_exists( 'daf_cache', $legacy ) ) {
			return true;
		}
		return daf_rest_normalize_cache_toggle( $legacy['daf_cache'] );
	}
}

if ( ! function_exists( 'daf_rest_guest_cache_expiry_seconds' ) ) {
	/**
	 * Transient TTL for guest REST response cache (seconds).
	 *
	 * @return int
	 */
	function daf_rest_guest_cache_expiry_seconds() {
		$hub = get_option( 'divi-ajax-filter_options', null );
		if ( is_array( $hub ) && isset( $hub['daf_cache_expiry'] ) ) {
			return max( 0, (int) $hub['daf_cache_expiry'] );
		}
		$legacy = get_option( 'daf_cache_settings', array() );
		if ( is_array( $legacy ) && isset( $legacy['daf_cache_expiry'] ) ) {
			return max( 0, (int) $legacy['daf_cache_expiry'] );
		}
		return 3600;
	}
}

/**
 * Re-resolve custom field values in our REST context after Divi's handler.
 * 
 * In Divi Beta 7+, custom fields in REST context are blocked unless user has
 * 'read_dynamic_content_custom_fields' permission. Our filter/loadmore endpoints
 * are frontend display, not Visual Builder edit mode, so we re-resolve the value.
 * 
 * Priority 999 runs AFTER Divi's handler (priority 10) to override its result.
 * 
 * @param string $value     The value resolved by Divi's handler (may be permission error).
 * @param array  $data_args The dynamic content arguments.
 * @return string The correctly resolved value.
 */
if ( ! function_exists( 'daf_resolve_custom_field_in_rest_context' ) ) {
	function daf_resolve_custom_field_in_rest_context( $value, $data_args ) {
		// Only act if our flag is set indicating frontend REST context.
		if ( empty( $GLOBALS['daf_frontend_rest_context'] ) ) {
			return $value;
		}
		
		$name     = $data_args['name'] ?? '';
		$settings = $data_args['settings'] ?? [];
		$post_id  = $data_args['post_id'] ?? null;
		
		// Only handle post_meta_key and custom_meta_* (custom fields) which have the permission issue.
		$is_custom_field = 'post_meta_key' === $name || ( is_string( $name ) && strpos( $name, 'custom_meta_' ) === 0 );
		if ( ! $is_custom_field ) {
			return $value;
		}
		
		// Extract the meta key based on the name format.
		$meta_key = '';
		if ( is_string( $name ) && strpos( $name, 'custom_meta_' ) === 0 ) {
			if ( 'custom_meta_manual_custom_field_value' === $name ) {
				$meta_key = $settings['meta_key'] ?? '';
			} else {
				$meta_key = str_replace( 'custom_meta_', '', $name );
			}
		} elseif ( 'post_meta_key' === $name ) {
			$selected_meta_key = $settings['select_meta_key'] ?? '';
			if ( 'custom_meta_manual_custom_field_value' === $selected_meta_key ) {
				$meta_key = $settings['meta_key'] ?? '';
			} elseif ( ! empty( $selected_meta_key ) && strpos( $selected_meta_key, 'custom_meta_' ) === 0 ) {
				$meta_key = str_replace( 'custom_meta_', '', $selected_meta_key );
			} elseif ( ! empty( $settings['meta_key'] ) ) {
				$meta_key = $settings['meta_key'];
			}
		}
		
		if ( empty( $meta_key ) ) {
			return $value;
		}
		
		// Use loop_id if available (for loop context), otherwise fall back to post_id.
		$loop_id = $data_args['loop_id'] ?? null;
		$target_post_id = $loop_id ? $loop_id : $post_id;
		
		if ( empty( $target_post_id ) ) {
			$target_post_id = get_the_ID();
		}
		
		if ( empty( $target_post_id ) ) {
			return '';
		}
		
		// Get the meta value using ACF's type-aware function if available.
		$meta_value = null;
		
		// Try Divi's ACF utility if available (handles different field types properly).
		if ( class_exists( 'ET\Builder\Packages\Module\Layout\Components\DynamicContent\DynamicContentACFUtils' ) ) {
			$meta_value = \ET\Builder\Packages\Module\Layout\Components\DynamicContent\DynamicContentACFUtils::get_meta_value_by_type( 'post', $target_post_id, $meta_key );
		} elseif ( function_exists( 'get_field' ) ) {
			// Fallback to direct ACF get_field.
			$meta_value = get_field( $meta_key, $target_post_id );
		}
		
		// If ACF didn't return a value, try regular post meta.
		if ( null === $meta_value || '' === $meta_value ) {
			$meta_value = get_post_meta( $target_post_id, $meta_key, true );
		}
		
		// Handle different value types.
		if ( is_array( $meta_value ) ) {
			// Check if it's an ACF image array.
			if ( isset( $meta_value['url'] ) ) {
				// Return the URL for image fields.
				$meta_value = $meta_value['url'];
			} elseif ( isset( $meta_value['ID'] ) ) {
				// It's an attachment array without URL, get the URL.
				$meta_value = wp_get_attachment_url( $meta_value['ID'] );
			} else {
				// Check if it's an array of strings (like checkboxes).
				$all_scalar = true;
				foreach ( $meta_value as $item ) {
					if ( ! is_scalar( $item ) ) {
						$all_scalar = false;
						break;
					}
				}
				if ( $all_scalar && ! empty( $meta_value ) ) {
					$meta_value = implode( ', ', $meta_value );
				} else {
					// Complex array, can't display as string.
					$meta_value = '';
				}
			}
		} elseif ( is_numeric( $meta_value ) && function_exists( 'get_field_object' ) ) {
			// Check if this is an image field that returned an ID.
			$field_object = get_field_object( $meta_key, $target_post_id );
			if ( is_array( $field_object ) && 'image' === ( $field_object['type'] ?? '' ) ) {
				// It's an image field, get the URL from the attachment ID.
				$meta_value = wp_get_attachment_url( (int) $meta_value );
			}
		}
		
		// If value is empty, return empty string (not a label/placeholder).
		if ( empty( $meta_value ) && '' === $meta_value ) {
			return '';
		}
		
		// Ensure we have a string.
		if ( ! is_string( $meta_value ) ) {
			$meta_value = (string) $meta_value;
		}
		
		// Apply before/after settings.
		$before = $settings['before'] ?? '';
		$after  = $settings['after'] ?? '';
		
		// Return the resolved value with before/after.
		if ( ! empty( $meta_value ) ) {
			return $before . $meta_value . $after;
		}
		
		return '';
	}
	
	// Register with priority 999 to run AFTER Divi's handler (priority 10).
	add_filter( 'divi_module_dynamic_content_resolved_value_post_meta_key', 'daf_resolve_custom_field_in_rest_context', 999, 2 );
	
	// Also handle custom_meta_* names via the general filter.
	add_filter( 'divi_module_dynamic_content_resolved_value', 'daf_resolve_custom_field_in_rest_context', 999, 2 );
}

/**
 * Validate REST API request origin/referer for CSRF protection
 * 
 * Ensures requests come from the same site to prevent cross-site request forgery.
 * This is a security measure for public REST endpoints that must remain accessible
 * to frontend visitors for filtering functionality.
 * 
 * @return bool|WP_Error True if valid, WP_Error if invalid
 */
if ( ! function_exists( 'daf_validate_rest_origin' ) ) {
	function daf_validate_rest_origin() {
		$site_host = wp_parse_url( home_url(), PHP_URL_HOST );

		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Public REST; Origin/Referer are the CSRF signal when no nonce.
		$origin = isset( $_SERVER['HTTP_ORIGIN'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_ORIGIN'] ) ) : '';
		if ( $origin ) {
			$origin_host = wp_parse_url( $origin, PHP_URL_HOST );
			if ( $origin_host && $origin_host === $site_host ) {
				return true;
			}
			return new WP_Error(
				'rest_forbidden',
				__( 'Invalid request origin.', 'divi-ajax-filter' ),
				array( 'status' => 403 )
			);
		}

		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Public REST; Referer check when Origin is absent.
		$referer = isset( $_SERVER['HTTP_REFERER'] ) ? esc_url_raw( wp_unslash( $_SERVER['HTTP_REFERER'] ) ) : '';
		if ( $referer ) {
			$referer_host = wp_parse_url( $referer, PHP_URL_HOST );
			if ( $referer_host && $referer_host === $site_host ) {
				return true;
			}
			return new WP_Error(
				'rest_forbidden',
				__( 'Invalid request origin.', 'divi-ajax-filter' ),
				array( 'status' => 403 )
			);
		}

		return new WP_Error(
			'rest_forbidden',
			__( 'Invalid request origin.', 'divi-ajax-filter' ),
			array( 'status' => 403 )
		);
	}
}

/**
 * Extract a nonce from REST request params or headers.
 *
 * @param WP_REST_Request $request REST request object.
 * @return string
 */
if ( ! function_exists( 'daf_get_rest_request_nonce' ) ) {
	function daf_get_rest_request_nonce( WP_REST_Request $request ) {
		$nonce = '';

		$candidates = array(
			$request->get_param( 'security' ),
			$request->get_param( '_wpnonce' ),
			$request->get_param( 'nonce' ),
			$request->get_header( 'X-WP-Nonce' ),
		);

		foreach ( $candidates as $candidate ) {
			if ( is_string( $candidate ) && $candidate !== '' ) {
				$nonce = sanitize_text_field( wp_unslash( $candidate ) );
				break;
			}
		}

		return $nonce;
	}
}

/**
 * Permission callback for public frontend REST endpoints.
 *
 * Requires either:
 * - a valid nonce (filter_object or wp_rest), or
 * - a valid same-origin request fallback.
 *
 * @param WP_REST_Request $request REST request object.
 * @return true|WP_Error
 */
if ( ! function_exists( 'daf_rest_public_permission' ) ) {
	function daf_rest_public_permission( WP_REST_Request $request ) {
		$nonce = daf_get_rest_request_nonce( $request );
		if ( $nonce && ( wp_verify_nonce( $nonce, 'filter_object' ) || wp_verify_nonce( $nonce, 'wp_rest' ) ) ) {
			return true;
		}

		$origin_valid = daf_validate_rest_origin();
		if ( is_wp_error( $origin_valid ) ) {
			return $origin_valid;
		}

		if ( true === $origin_valid ) {
			return true;
		}

		return new WP_Error(
			'rest_forbidden',
			__( 'Invalid REST request.', 'divi-ajax-filter' ),
			array( 'status' => 403 )
		);
	}
}

/**
 * Permission callback for public live search and autosuggest REST endpoints.
 *
 * Alias of {@see daf_rest_public_permission()} so Ajax Filter can register
 * POST /autosuggest (and live-search aliases) without requiring Divi Machine.
 * Divi Machine may define the same function first when both plugins are active.
 *
 * @param WP_REST_Request $request REST request object.
 * @return true|WP_Error
 */
if ( ! function_exists( 'dmach_rest_permission_live_search' ) ) {
	function dmach_rest_permission_live_search( $request ) {
		if ( ! $request instanceof WP_REST_Request ) {
			return new WP_Error(
				'rest_forbidden',
				__( 'Invalid REST request.', 'divi-ajax-filter' ),
				array( 'status' => 403 )
			);
		}

		if ( function_exists( 'daf_rest_public_permission' ) ) {
			return daf_rest_public_permission( $request );
		}

		$nonce = $request->get_header( 'X-WP-Nonce' );
		if ( $nonce && wp_verify_nonce( sanitize_text_field( $nonce ), 'wp_rest' ) ) {
			return true;
		}

		return new WP_Error(
			'rest_forbidden',
			__( 'Invalid REST request.', 'divi-ajax-filter' ),
			array( 'status' => 403 )
		);
	}
}

/**
 * Permission callback for editor/admin REST endpoints.
 *
 * @param WP_REST_Request $request REST request object.
 * @return true|WP_Error
 */
if ( ! function_exists( 'daf_rest_editor_permission' ) ) {
	function daf_rest_editor_permission( WP_REST_Request $request ) {
		if ( ! current_user_can( 'edit_posts' ) ) {
			return new WP_Error(
				'rest_forbidden',
				__( 'Insufficient permissions.', 'divi-ajax-filter' ),
				array( 'status' => 403 )
			);
		}

		$nonce = daf_get_rest_request_nonce( $request );
		if ( $nonce && ( wp_verify_nonce( $nonce, 'wp_rest' ) || wp_verify_nonce( $nonce, 'filter_object' ) ) ) {
			return true;
		}

		// For authenticated cookie requests in wp-admin where nonce may be omitted.
		return true;
	}
}

/**
 * Whether layout post content is saved as Divi 5 block format.
 *
 * Used to skip loading Divi's D4 shortcode framework for D5 custom loop layouts
 * (avoids the empty "Backwards Compatibility Mode" admin bar notice).
 *
 * @param int|string $layout_id_or_content Layout post ID or raw post_content.
 * @return bool
 */
if ( ! function_exists( 'daf_layout_content_uses_divi5_blocks' ) ) {
	function daf_layout_content_uses_divi5_blocks( $layout_id_or_content ) {
		if ( is_numeric( $layout_id_or_content ) ) {
			$layout_id = absint( $layout_id_or_content );
			if ( $layout_id < 1 ) {
				return false;
			}
			$content = get_post_field( 'post_content', $layout_id );
		} else {
			$content = $layout_id_or_content;
		}

		return is_string( $content ) && false !== strpos( $content, '<!-- wp:divi' );
	}
}

/**
 * Whether Divi is treating this request as "register all D5 modules" (REST/VB/etc.).
 *
 * When true, BlockParser skips just-in-time module loading and assumes Modules.php
 * already registered Image/Button/Section. If that boot registration did not run,
 * core modules never render while third-party DE modules still do.
 *
 * @return bool
 */
if ( ! function_exists( 'daf_rest_divi_should_register_all_d5_modules' ) ) {
	function daf_rest_divi_should_register_all_d5_modules() {
		if ( class_exists( '\ET\Builder\Framework\Utility\Conditions' )
			&& method_exists( '\ET\Builder\Framework\Utility\Conditions', 'should_register_all_d5_modules' ) ) {
			return (bool) \ET\Builder\Framework\Utility\Conditions::should_register_all_d5_modules();
		}

		return ( defined( 'REST_REQUEST' ) && REST_REQUEST )
			|| ( defined( 'DOING_AJAX' ) && DOING_AJAX );
	}
}

/**
 * Whether a Divi block type is registered with a frontend render callback.
 *
 * @param string $block_name Block name (e.g. divi/image).
 * @return bool
 */
if ( ! function_exists( 'daf_rest_divi_block_has_render_callback' ) ) {
	function daf_rest_divi_block_has_render_callback( $block_name ) {
		$block_name = is_string( $block_name ) ? $block_name : '';
		if ( '' === $block_name || ! class_exists( 'WP_Block_Type_Registry' ) ) {
			return false;
		}

		$registry = \WP_Block_Type_Registry::get_instance();
		if ( ! $registry->is_registered( $block_name ) ) {
			return false;
		}

		$block_type = $registry->get_registered( $block_name );
		return $block_type instanceof \WP_Block_Type && ! empty( $block_type->render_callback );
	}
}

/**
 * Mark already-registered Divi modules as loaded in BlockParser so forcing lazy
 * registration does not call load() again (avoids "already registered" notices).
 *
 * @param array $class_map Block name => module class.
 * @return void
 */
if ( ! function_exists( 'daf_rest_seed_block_parser_modules_loaded' ) ) {
	function daf_rest_seed_block_parser_modules_loaded( $class_map ) {
		if ( ! is_array( $class_map ) || empty( $class_map ) ) {
			return;
		}
		if ( ! class_exists( '\ET\Builder\FrontEnd\BlockParser\BlockParser' )
			|| ! class_exists( 'WP_Block_Type_Registry' ) ) {
			return;
		}

		try {
			$ref = new \ReflectionClass( '\ET\Builder\FrontEnd\BlockParser\BlockParser' );
			if ( ! $ref->hasProperty( '_modules_loaded' ) ) {
				return;
			}
			$prop = $ref->getProperty( '_modules_loaded' );
			$prop->setAccessible( true );
			$loaded = $prop->getValue();
			if ( ! is_array( $loaded ) ) {
				$loaded = array();
			}

			$registry = \WP_Block_Type_Registry::get_instance();
			foreach ( $class_map as $block_name => $class_name ) {
				if ( ! is_string( $block_name ) || ! is_string( $class_name ) || '' === $class_name ) {
					continue;
				}
				if ( ! function_exists( 'daf_rest_divi_block_has_render_callback' )
					|| ! daf_rest_divi_block_has_render_callback( $block_name ) ) {
					continue;
				}
				if ( ! in_array( $class_name, $loaded, true ) ) {
					$loaded[] = $class_name;
				}
			}

			$prop->setValue( null, $loaded );
		} catch ( \Throwable $e ) { // phpcs:ignore Generic.CodeAnalysis.EmptyStatement.DetectedCatch -- Best-effort seed only.
			// Ignore reflection failures; explicit load below still runs.
		}
	}
}

/**
 * Ensure Divi 5 core modules present in layout content are registered before do_blocks().
 *
 * On REST, Divi sets should_register_all_d5_modules() and skips BlockParser lazy-load.
 * If core modules were not on the Modules.php dependency tree for that request, Image /
 * Button / Section emit nothing while DE modules (always hooked via the dependency-tree
 * action) still render — matching the filtered-card "title+ACF only" failure mode.
 *
 * @param string $layout_content Layout post content (block markup).
 * @return bool True when the temporary lazy-registration filter was added (caller must clear).
 */
if ( ! function_exists( 'daf_rest_ensure_divi5_modules_for_layout' ) ) {
	function daf_rest_ensure_divi5_modules_for_layout( $layout_content ) {
		if ( ! is_string( $layout_content ) || false === strpos( $layout_content, '<!-- wp:divi/' ) ) {
			return false;
		}

		$block_names = array();
		if ( class_exists( '\ET\Builder\FrontEnd\Assets\DetectFeature' )
			&& method_exists( '\ET\Builder\FrontEnd\Assets\DetectFeature', 'get_block_names' ) ) {
			$detected = \ET\Builder\FrontEnd\Assets\DetectFeature::get_block_names( $layout_content );
			if ( is_array( $detected ) ) {
				$block_names = array_values( array_filter( $detected, 'is_string' ) );
			}
		}

		if ( empty( $block_names ) && preg_match_all( '/<!--\s+wp:(divi\/[a-z0-9\-]+)/', $layout_content, $matches ) ) {
			$block_names = array_values( array_unique( $matches[1] ) );
		}

		$class_map = array();
		if ( class_exists( '\ET\Builder\FrontEnd\BlockParser\BlockParser' )
			&& method_exists( '\ET\Builder\FrontEnd\BlockParser\BlockParser', 'get_block_class_map_list' ) ) {
			$class_map = \ET\Builder\FrontEnd\BlockParser\BlockParser::get_block_class_map_list();
			if ( ! is_array( $class_map ) ) {
				$class_map = array();
			}
		}

		if ( function_exists( 'daf_rest_seed_block_parser_modules_loaded' ) ) {
			daf_rest_seed_block_parser_modules_loaded( $class_map );
		}

		$needs_lazy = false;
		$registry   = class_exists( 'WP_Block_Type_Registry' ) ? \WP_Block_Type_Registry::get_instance() : null;

		foreach ( $block_names as $block_name ) {
			if ( 0 !== strpos( $block_name, 'divi/' ) ) {
				continue;
			}

			if ( function_exists( 'daf_rest_divi_block_has_render_callback' )
				&& daf_rest_divi_block_has_render_callback( $block_name ) ) {
				continue;
			}

			$needs_lazy = true;
			$class_name = isset( $class_map[ $block_name ] ) ? $class_map[ $block_name ] : '';
			if ( '' === $class_name || ! class_exists( $class_name ) ) {
				continue;
			}

			// Static/placeholder registration without a render callback blocks a real load().
			if ( $registry && $registry->is_registered( $block_name ) ) {
				$registry->unregister( $block_name );
			}

			try {
				$loader = new $class_name();
				if ( is_object( $loader ) && method_exists( $loader, 'load' ) ) {
					$loader->load();
				}
			} catch ( \Throwable $e ) { // phpcs:ignore Generic.CodeAnalysis.EmptyStatement.DetectedCatch -- Continue remaining modules.
				// Keep going; BlockParser lazy-load may still pick this module up.
			}
		}

		// On REST/AJAX, Divi skips BlockParser lazy-load. Force frontend-parity lazy loading
		// for this layout render so any module we did not explicitly map still loads.
		$is_isolated = function_exists( 'daf_rest_is_isolated_style_request' )
			? daf_rest_is_isolated_style_request( false )
			: ( ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || ( defined( 'DOING_AJAX' ) && DOING_AJAX ) );

		if ( $needs_lazy || $is_isolated || daf_rest_divi_should_register_all_d5_modules() ) {
			add_filter( 'divi_module_library_should_register_all_d5_modules', '__return_false', 99 );
			return true;
		}

		return false;
	}
}

/**
 * Remove the temporary lazy-registration filter from daf_rest_ensure_divi5_modules_for_layout().
 *
 * @return void
 */
if ( ! function_exists( 'daf_rest_clear_divi5_lazy_module_filter' ) ) {
	function daf_rest_clear_divi5_lazy_module_filter() {
		remove_filter( 'divi_module_library_should_register_all_d5_modules', '__return_false', 99 );
	}
}

/**
 * Bootstrap Divi Builder framework for REST API / custom loop layout context.
 *
 * This function ensures all necessary Divi Builder files are loaded
 * so that layouts can be rendered in REST API responses.
 *
 * @param array $args {
 *     Optional. Bootstrap options.
 *
 *     @type int    $layout_id                    Divi Library layout post ID (used to skip D4 when layout is D5).
 *     @type string $layout_content               Raw layout content when no post ID is available.
 *     @type bool   $needs_d4_shortcode_framework Force D4 shortcode framework on/off; auto-detect when omitted.
 * }
 */
if ( ! function_exists( 'daf_rest_bootstrap_divi_builder' ) ) {
	function daf_rest_bootstrap_divi_builder( $args = array() ) {
		static $core_bootstrapped = false;
		static $d4_bootstrapped    = false;

		$args = is_array( $args ) ? $args : array();

		if ( array_key_exists( 'needs_d4_shortcode_framework', $args ) ) {
			$needs_d4 = (bool) $args['needs_d4_shortcode_framework'];
		} elseif ( ! empty( $args['layout_id'] ) && function_exists( 'daf_layout_content_uses_divi5_blocks' ) ) {
			$needs_d4 = ! daf_layout_content_uses_divi5_blocks( absint( $args['layout_id'] ) );
		} elseif ( isset( $args['layout_content'] ) && is_string( $args['layout_content'] ) && function_exists( 'daf_layout_content_uses_divi5_blocks' ) ) {
			$needs_d4 = ! daf_layout_content_uses_divi5_blocks( $args['layout_content'] );
		} else {
			// Unknown layout format: keep previous behaviour (load D4 framework).
			$needs_d4 = true;
		}

		if ( $core_bootstrapped ) {
			if ( ! $needs_d4 || $d4_bootstrapped ) {
				return;
			}
		}

		$builder_paths = [];

		if ( defined( 'ET_BUILDER_PLUGIN_DIR' ) ) {
			$plugin_dir = trailingslashit( ET_BUILDER_PLUGIN_DIR );
			$builder_paths[] = [
				$plugin_dir . 'et-builder-framework.php',
				$plugin_dir . 'includes/builder/plugin-compat/wordpress.php',
				$plugin_dir . 'includes/builder/core.php',
			];
		}

		$theme_dir = trailingslashit( get_template_directory() );
		$builder_paths[] = [
			$theme_dir . 'et-pagebuilder/et-pagebuilder.php',
		];
		$builder_paths[] = [
			$theme_dir . 'includes/builder/framework.php',
			$theme_dir . 'includes/builder/plugin-compat/wordpress.php',
			$theme_dir . 'includes/builder/core.php',
		];

		foreach ( $builder_paths as $path_group ) {
			foreach ( $path_group as $path ) {
				if ( file_exists( $path ) ) {
					require_once $path;
				}
			}

			if ( function_exists( 'et_builder_render_layout' ) ) {
				break;
			}
		}

		if ( function_exists( 'et_core_setup' ) ) {
			et_core_setup();
		}

		if ( function_exists( 'et_builder_init_global_settings' ) ) {
			et_builder_init_global_settings();
		}

		if ( function_exists( 'et_builder_add_main_elements' ) ) {
			et_builder_add_main_elements();
		}

		// Fire divi_extensions_init to allow third-party extensions (BodyCommerce, etc.)
		// to register their modules. This is critical for shortcode rendering in REST context.
		// Extensions hook into this action to load their module files when ET_Builder_Element exists.
		if ( ! did_action( 'divi_extensions_init' ) ) {
			do_action( 'divi_extensions_init' );
		}

		$core_bootstrapped = true;

		// Divi 5 custom loop layouts saved as block content use do_blocks(); loading the D4
		// shortcode framework triggers Divi's backwards-compatibility admin bar notice even when
		// no shortcodes are on the page (empty "Shortcodes Used"). Only load D4 when needed.
		if ( $needs_d4 && ! $d4_bootstrapped ) {
			if ( function_exists( 'et_load_shortcode_framework' ) ) {
				et_load_shortcode_framework();
			}

			// Custom loop layouts saved as D4 shortcode need Machine/Ajax Filter D4 module handlers
			// when rendering nested et_pb_de_mach_* / et_pb_db_* modules inside library layouts.
			if ( function_exists( 'de_dm_bootstrap_d4_shortcodes_for_loop_layout' ) ) {
				de_dm_bootstrap_d4_shortcodes_for_loop_layout();
			}

			$d4_bootstrapped = true;
		}
	}
}

/**
 * Run a callback while custom loop layout modules see the current loop post.
 *
 * Divi core Post Title on archive pages uses et_builder_get_current_title(), which returns
 * archive labels (e.g. "Blog") when a Theme Builder layout is active and the page is not singular.
 * Pushing a default theme-builder stack entry for the loop post plus ET_Post_Stack::replace()
 * matches Divi Blog module loop behavior so native Post Title shows each item's title.
 *
 * @param int      $loop_post_id Loop item post ID.
 * @param callable $callback     Callable that returns rendered HTML.
 * @return mixed
 */
if ( ! function_exists( 'daf_with_loop_layout_post_context' ) ) {
	function daf_with_loop_layout_post_context( $loop_post_id, $callback ) {
		$loop_post_id = absint( $loop_post_id );
		if ( $loop_post_id <= 0 || ! is_callable( $callback ) ) {
			return call_user_func( $callback );
		}

		$loop_post = get_post( $loop_post_id );
		if ( ! $loop_post instanceof WP_Post ) {
			return call_user_func( $callback );
		}

		$used_post_stack = class_exists( 'ET_Post_Stack' );
		if ( $used_post_stack ) {
			ET_Post_Stack::replace( $loop_post );
		}

		$used_tb_layout     = false;
		$d5_styles_snapshot = null;
		$loop_post_type     = get_post_type( $loop_post );
		$is_tb_layout_cpt   = function_exists( 'et_theme_builder_is_layout_post_type' ) && et_theme_builder_is_layout_post_type( $loop_post_type );
		if ( class_exists( 'ET_Builder_Element' ) && method_exists( 'ET_Builder_Element', 'begin_theme_builder_layout' ) ) {
			if ( ! $is_tb_layout_cpt && function_exists( 'daf_tb_style_get_styles_buffer' ) ) {
				$d5_styles_snapshot = daf_tb_style_get_styles_buffer();
			}
			ET_Builder_Element::begin_theme_builder_layout( $loop_post_id );
			$used_tb_layout = true;
		}

		$prev_inner = false;
		$use_inner  = class_exists( 'ET\Builder\FrontEnd\BlockParser\BlockParserStore' );
		if ( $use_inner ) {
			$prev_inner = \ET\Builder\FrontEnd\BlockParser\BlockParserStore::is_rendering_inner_content();
			\ET\Builder\FrontEnd\BlockParser\BlockParserStore::set_rendering_inner_content( true );
		}

		try {
			return call_user_func( $callback );
		} finally {
			if ( $use_inner ) {
				\ET\Builder\FrontEnd\BlockParser\BlockParserStore::set_rendering_inner_content( $prev_inner );
			}
			if ( $used_tb_layout && method_exists( 'ET_Builder_Element', 'end_theme_builder_layout' ) ) {
				ET_Builder_Element::end_theme_builder_layout();
			}
			if ( null !== $d5_styles_snapshot && function_exists( 'daf_tb_style_set_styles_buffer' ) ) {
				daf_tb_style_set_styles_buffer( $d5_styles_snapshot );
			}
			if ( $used_post_stack ) {
				ET_Post_Stack::restore();
			}
		}
	}
}

/**
 * Render a Divi layout by ID, with optional post context for dynamic content.
 *
 * @param int      $layout_id       The layout post ID.
 * @param int|null $context_post_id Optional. The post ID to use for dynamic content context (for loop rendering).
 * @return string The rendered layout HTML.
 */
if ( ! function_exists( 'daf_rest_render_divi_layout' ) ) {
	function daf_rest_render_divi_layout( $layout_id, $context_post_id = null ) {
		$layout_post = get_post( $layout_id );

		if ( ! $layout_post instanceof WP_Post ) {
			return '';
		}

		$layout_content = $layout_post->post_content;
		$rendered       = '';

		// Check if this is Divi 5 block content.
		$is_divi5_content = strpos( $layout_content, '<!-- wp:divi' ) !== false;
		$has_dynamic_data = strpos( $layout_content, '$variable(' ) !== false;

		global $post, $product;
		$original_post  = $post;
		$original_product = $product;
		$post_restored  = false;
		$product_restored = false;

		// If a context post ID is provided, set up the post context for dynamic data.
		// This ensures Divi 5 dynamic content (ACF fields, post meta, etc.) uses the correct post.
		// Also set daf_loop_post_id so modules (e.g. Divi Machine ACF Item) can use it when
		// global $post is overwritten during et_builder_render_layout() / do_shortcode().
		$original_loop_post_id = isset( $GLOBALS['daf_loop_post_id'] ) ? $GLOBALS['daf_loop_post_id'] : null;
		if ( $context_post_id ) {
			$GLOBALS['daf_loop_post_id'] = (int) $context_post_id;

			$context_post = get_post( $context_post_id );
			if ( $context_post instanceof WP_Post ) {
				$post = $context_post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Required for dynamic content context.
				setup_postdata( $context_post );
				$post_restored = true;
			}

			// Ensure WooCommerce-aware shortcodes/modules resolve against the current loop product.
			if ( function_exists( 'wc_get_product' ) ) {
				$context_product = wc_get_product( $context_post_id );
				if ( $context_product ) {
					$product = $context_product; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Required for Woo module context in REST rendering.
					$product_restored = true;
				}
			}
		}

		$context_post = null;
		if ( $context_post_id ) {
			$context_post = get_post( $context_post_id );
		}

		$use_post_stack_reapply = ( $context_post_id && class_exists( 'ET_Post_Stack' ) );

		$reapply_context = function() use ( $context_post, $context_post_id, &$post, &$product, $use_post_stack_reapply ) {
			if ( $context_post instanceof WP_Post ) {
				if ( $use_post_stack_reapply ) {
					ET_Post_Stack::reset();
				} else {
					$post = $context_post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Required for context-safe REST rendering.
					setup_postdata( $context_post );
				}
			}
			if ( $context_post_id && function_exists( 'wc_get_product' ) ) {
				$ctx_product = wc_get_product( $context_post_id );
				if ( $ctx_product ) {
					$product = $ctx_product; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Required for Woo-aware shortcode context.
				}
			}
		};

		$render_layout_html = function() use (
			$is_divi5_content,
			$has_dynamic_data,
			&$layout_content,
			$reapply_context,
			$context_post_id,
			$context_post
		) {
			$rendered = '';

			// Try Divi 4 rendering first for shortcode content.
			// Match Machine 7.2.3: Blog-module isolation so section/row/module CSS lands in the
			// internal style buffer and can be captured per card. Divi 5 block layouts stay on
			// their Style::render path below (this wrap is shortcode/D4-only).
			if ( ! $is_divi5_content && function_exists( 'et_builder_render_layout' ) ) {
				$reapply_context();
				$render_d4_layout = static function () use ( $layout_content ) {
					return et_builder_render_layout( $layout_content );
				};
				$rendered         = function_exists( 'daf_divi4_inner_layout_run_with_captured_module_styles' )
					? daf_divi4_inner_layout_run_with_captured_module_styles( $render_d4_layout )
					: $render_d4_layout();
			}

			// For Divi 5 content with dynamic data, we need to manually process the dynamic content
			// BEFORE calling do_blocks(), because BlockParser only processes dynamic data when
			// the content is being filtered through 'the_content' or 'et_builder_render_layout' filters.
			// When we call do_blocks() directly, those filters aren't active.
			if ( empty( $rendered ) && $is_divi5_content ) {
				$reapply_context();

				// Resolve `{dm:…}` in layout attributes BEFORE do_blocks() so Divi Multi View /
				// breakpoint script data (tablet/phone setContent) gets field values, not raw tags.
				// Post-render process_string below still covers tags that only appear in final HTML.
				if (
					is_string( $layout_content )
					&& class_exists( '\DiviMachine\Classes\InlineVariablesHooks' )
					&& class_exists( '\DiviMachine\Classes\InlineVariables' )
					&& \DiviMachine\Classes\InlineVariables::content_has_tags( $layout_content )
				) {
					$inline_ctx_pre = array();
					if ( $context_post_id ) {
						$inline_ctx_pre['post_id'] = (int) $context_post_id;
					}
					$layout_content = \DiviMachine\Classes\InlineVariablesHooks::process_string( $layout_content, $inline_ctx_pre );
				}

				// On isolated REST/AJAX renders, reset Divi's preset-selector map so loop cards can
				// emit module CSS. On frontend first paint do NOT reset: clearing the map re-emits
				// page-shared presets (e.g. section spacing) into Divi's deferred StaticCSS after
				// Theme Builder critical CSS, which overrides TB header padding (equal specificity).
				// Presets are already on the page via Divi assets; card capture uses module CSS only.
				$preset_processed_snapshot = null;
				$did_reset_preset_map      = false;
				$is_isolated_style_request = function_exists( 'daf_rest_is_isolated_style_request' )
					? daf_rest_is_isolated_style_request( false )
					: ( ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || ( defined( 'DOING_AJAX' ) && DOING_AJAX ) );
				if ( $is_isolated_style_request ) {
					$preset_processed_snapshot = function_exists( 'daf_divi_inner_layout_get_preset_selector_processed_state' )
						? daf_divi_inner_layout_get_preset_selector_processed_state()
						: null;
					if ( null !== $preset_processed_snapshot && function_exists( 'daf_divi_inner_layout_reset_preset_selector_processed' ) ) {
						daf_divi_inner_layout_reset_preset_selector_processed();
						$did_reset_preset_map = true;
					}
				}
				try {
					if ( function_exists( 'daf_divi_inner_layout_before_block_render' ) ) {
						daf_divi_inner_layout_before_block_render( $layout_content );
					}
					$prev_inner       = false;
					$use_loop_context = $context_post_id && class_exists( 'ET\Builder\FrontEnd\BlockParser\BlockParserStore' );
					if ( $use_loop_context ) {
						$prev_inner = \ET\Builder\FrontEnd\BlockParser\BlockParserStore::is_rendering_inner_content();
						// Must be set before get_processed_dynamic_data() so archive-title dynamic fields
						// resolve to the loop post title (not tag/category archive titles) on filtered pages.
						\ET\Builder\FrontEnd\BlockParser\BlockParserStore::set_rendering_inner_content( true );
					}
					$did_enable_loop_template_filters = false;
					$had_frontend_rest_context        = ! empty( $GLOBALS['daf_frontend_rest_context'] );
					$did_force_d5_lazy_modules        = false;
					try {
						if ( $has_dynamic_data && class_exists( 'ET\Builder\Packages\Module\Layout\Components\DynamicData\DynamicData' ) ) {
							$reapply_context();

							// Get the loop object for dynamic data resolution.
							$loop_object = $context_post_id ? get_post( $context_post_id ) : null;

							// Set flag to indicate we're in frontend REST context (not Visual Builder).
							// This allows our filter to bypass Divi Beta 7+'s permission check for custom fields.
							// @see daf_resolve_custom_field_in_rest_context()
							$GLOBALS['daf_frontend_rest_context'] = true;

							// Enable DE_Divi_Loop_Meta dynamic filters (ACF image→URL, featured image
							// fallbacks) while Divi resolves $variable() tokens in Archive Loop layouts.
							if ( class_exists( 'DE_Divi_Loop_Meta' ) && method_exists( 'DE_Divi_Loop_Meta', 'set_rendering_loop_item_template' ) ) {
								\DE_Divi_Loop_Meta::set_rendering_loop_item_template( true );
								$did_enable_loop_template_filters = true;
							}

							// Divi's get_processed_dynamic_data signature:
							// get_processed_dynamic_data($content, $post_id, $serialize, $loop_id, $loop_query_type, $loop_object)
							// The $loop_id parameter is actually the current post ID for loop context.
							$layout_content = \ET\Builder\Packages\Module\Layout\Components\DynamicData\DynamicData::get_processed_dynamic_data(
								$layout_content,
								$context_post_id ? (int) $context_post_id : null,  // post_id for general context
								false,                                              // serialize = false (Divi uses false in loop context)
								$context_post_id ? (int) $context_post_id : null,  // loop_id = current post ID for loop variable resolution
								'post',                                             // loop_query_type
								$loop_object                                        // loop_object
							);
						} else {
							// Still mark frontend REST context for any late dynamic resolution in do_blocks().
							$GLOBALS['daf_frontend_rest_context'] = true;
							if ( class_exists( 'DE_Divi_Loop_Meta' ) && method_exists( 'DE_Divi_Loop_Meta', 'set_rendering_loop_item_template' ) ) {
								\DE_Divi_Loop_Meta::set_rendering_loop_item_template( true );
								$did_enable_loop_template_filters = true;
							}
						}
						$reapply_context();

						// REST skips BlockParser lazy-load; ensure Image/Button/Section/etc. are registered.
						if ( function_exists( 'daf_rest_ensure_divi5_modules_for_layout' ) ) {
							$did_force_d5_lazy_modules = (bool) daf_rest_ensure_divi5_modules_for_layout( $layout_content );
						}

						$rendered = function_exists( 'daf_divi_inner_layout_run_with_inline_module_styles' )
							? daf_divi_inner_layout_run_with_inline_module_styles(
								static function () use ( $layout_content ) {
									return do_blocks( $layout_content );
								}
							)
							: do_blocks( $layout_content );
					} finally {
						if ( $did_force_d5_lazy_modules && function_exists( 'daf_rest_clear_divi5_lazy_module_filter' ) ) {
							daf_rest_clear_divi5_lazy_module_filter();
						}
						if ( $did_enable_loop_template_filters && class_exists( 'DE_Divi_Loop_Meta' ) && method_exists( 'DE_Divi_Loop_Meta', 'set_rendering_loop_item_template' ) ) {
							\DE_Divi_Loop_Meta::set_rendering_loop_item_template( false );
						}
						// Preserve request-level context from filter/load-more across multiple cards.
						if ( ! $had_frontend_rest_context ) {
							unset( $GLOBALS['daf_frontend_rest_context'] );
						}
						if ( $use_loop_context ) {
							\ET\Builder\FrontEnd\BlockParser\BlockParserStore::set_rendering_inner_content( $prev_inner );
						}
					}
					if ( function_exists( 'daf_divi_inner_layout_capture_style_css' ) ) {
						// Inner layouts can emit Divi preset defaults (e.g. default section padding) that should not
						// be injected into filtered loop responses; capture module/global-color styles only.
						$inner_css = daf_divi_inner_layout_capture_style_css( $layout_content, false );
						if ( '' !== $inner_css ) {
							$escaped = function_exists( 'divi_ajax_filter_esc_previously' ) ? divi_ajax_filter_esc_previously( $inner_css ) : esc_html( $inner_css );
							$rendered = '<style type="text/css" class="daf-inner-layout-css">' . $escaped . '</style>' . $rendered;
						}
						if ( function_exists( 'daf_enqueue_inner_layout_icon_fonts' ) ) {
							daf_enqueue_inner_layout_icon_fonts( $layout_content, $inner_css );
						}
					}
				} finally {
					if ( $did_reset_preset_map && null !== $preset_processed_snapshot && function_exists( 'daf_divi_inner_layout_restore_preset_selector_processed' ) ) {
						daf_divi_inner_layout_restore_preset_selector_processed( $preset_processed_snapshot );
					}
				}
			}

			// Fallback to shortcode processing if nothing rendered yet.
			if ( empty( $rendered ) ) {
				$reapply_context();
				$rendered = do_shortcode( $layout_content );
			}

			// Final fallback to the_content filter.
			if ( empty( $rendered ) ) {
				$reapply_context();
				$rendered = apply_filters( 'the_content', $layout_content );
			}

			// Always process any remaining shortcodes in the rendered content.
			// This handles third-party shortcodes (like BodyCommerce modules) that
			// et_builder_render_layout() or do_blocks() may not have processed.
			// We check for unprocessed shortcode syntax to avoid unnecessary processing.
			if ( ! empty( $rendered ) && strpos( $rendered, '[et_pb_' ) !== false ) {
				$reapply_context();
				$rendered = do_shortcode( $rendered );
			}

			if ( function_exists( 'daf_enqueue_inner_layout_icon_fonts' ) ) {
				daf_enqueue_inner_layout_icon_fonts( $layout_content, '' );
			}

			return is_string( $rendered ) ? $rendered : '';
		};

		if ( $context_post_id && $context_post instanceof WP_Post ) {
			$rendered = daf_with_loop_layout_post_context( (int) $context_post_id, $render_layout_html );
		} else {
			$rendered = $render_layout_html();
		}

		// Inline `{dm:…}` tags: inner Divi 5 layout render uses do_blocks() without `the_content` /
		// et_builder_render_layout, so InlineVariablesHooks never run; process explicitly (Archive Loop custom layout).
		if ( is_string( $rendered ) && '' !== $rendered && class_exists( '\DiviMachine\Classes\InlineVariablesHooks' ) ) {
			$inline_ctx = array();
			if ( $context_post_id ) {
				$inline_ctx['post_id'] = (int) $context_post_id;
			}
			$rendered = \DiviMachine\Classes\InlineVariablesHooks::process_string( $rendered, $inline_ctx );
		}

		// Restore original post context if we changed it.
		if ( $post_restored ) {
			$post = $original_post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Restoring original post context.
			if ( $original_post instanceof WP_Post ) {
				setup_postdata( $original_post );
			} else {
				wp_reset_postdata();
			}
		}

		if ( $product_restored ) {
			$product = $original_product; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Restoring original product context.
		}

		// Restore previous daf_loop_post_id so nested layout renders are not affected.
		if ( null !== $original_loop_post_id ) {
			$GLOBALS['daf_loop_post_id'] = $original_loop_post_id;
		} else {
			unset( $GLOBALS['daf_loop_post_id'] );
		}

		return is_string( $rendered ) ? $rendered : '';
	}
}

/**
 * Extract inline style tags from HTML and append CSS payload to runtime bucket.
 *
 * Used before KSES sanitization in REST loop output so captured layout CSS is preserved
 * in css_output instead of being dropped with stripped <style> wrappers.
 *
 * @param string $html       HTML fragment.
 * @param string $css_bucket CSS collector (by reference).
 * @param string $js_bucket  JS collector (unused; kept for call-site compatibility).
 * @return string HTML with inline style tags removed.
 */
if ( ! function_exists( 'daf_rest_extract_inline_assets_from_html' ) ) {
	function daf_rest_extract_inline_assets_from_html( $html, &$css_bucket, &$js_bucket ) {
		if ( ! is_string( $html ) || $html === '' ) {
			return $html;
		}

		if ( ! is_string( $css_bucket ) ) {
			$css_bucket = '';
		}
		if ( ! is_string( $js_bucket ) ) {
			$js_bucket = '';
		}

		if ( preg_match_all( '/<style\b[^>]*>(.*?)<\/style>/is', $html, $style_matches ) ) {
			foreach ( $style_matches[1] as $style_chunk ) {
				$css_bucket .= "\n" . trim( $style_chunk );
			}
			$html = preg_replace( '/<style\b[^>]*>.*?<\/style>/is', '', $html );
		}

		return $html;
	}
}

/**
 * Whether the Relevanssi plugin is available for custom WP_Query searches.
 *
 * @return bool
 */
if ( ! function_exists( 'daf_relevanssi_is_available' ) ) {
	function daf_relevanssi_is_available() {
		return function_exists( 'relevanssi_do_query' );
	}
}

/**
 * Callback patterns for query hooks that must survive daf_remove_interfering_filters().
 *
 * @return string[]
 */
if ( ! function_exists( 'daf_get_interfering_filter_preserve_patterns' ) ) {
	function daf_get_interfering_filter_preserve_patterns() {
		$patterns = array(
			'SitePress',
			'WPML',
			'wpml',
			'Polylang',
			'PLL',
			'pll_',
			'icl_',
			'dmach_advanced_custom_search',
			'daf_advanced_custom_search',
			'relevanssi',
			'Relevanssi',
		);

		/**
		 * Filter which third-party query hook callbacks are preserved during DAF REST queries.
		 *
		 * @param string[] $patterns Substrings matched against callback names (case-insensitive).
		 */
		return apply_filters( 'daf_interfering_filter_preserve_patterns', $patterns );
	}
}

/**
 * Allow Relevanssi to run on filter/archive AJAX queries (not main search templates).
 *
 * @param bool      $search_ok Whether Relevanssi may handle the query.
 * @param WP_Query  $query     Query instance.
 * @return bool
 */
if ( ! function_exists( 'daf_relevanssi_search_ok_for_ajax_filter' ) ) {
	function daf_relevanssi_search_ok_for_ajax_filter( $search_ok, $query ) {
		if ( ! empty( $query->query_vars['relevanssi'] ) ) {
			return true;
		}

		return $search_ok;
	}
}

/**
 * Enable Relevanssi for the next WP_Query in a filter REST handler.
 */
if ( ! function_exists( 'daf_enable_relevanssi_ajax_search' ) ) {
	function daf_enable_relevanssi_ajax_search() {
		add_filter( 'relevanssi_search_ok', 'daf_relevanssi_search_ok_for_ajax_filter', 20, 2 );
	}
}

/**
 * Remove Relevanssi enablement added by daf_enable_relevanssi_ajax_search().
 */
if ( ! function_exists( 'daf_disable_relevanssi_ajax_search' ) ) {
	function daf_disable_relevanssi_ajax_search() {
		remove_filter( 'relevanssi_search_ok', 'daf_relevanssi_search_ok_for_ajax_filter', 20 );
	}
}

/**
 * Set relevanssi query var when a text search is active and Relevanssi is installed.
 *
 * @param array  $args        WP_Query arguments (by reference).
 * @param string $search_term Search keyword.
 * @return bool True when Relevanssi will be used for this query.
 */
if ( ! function_exists( 'daf_apply_relevanssi_to_query_args' ) ) {
	function daf_apply_relevanssi_to_query_args( array &$args, $search_term ) {
		$search_term = is_string( $search_term ) ? trim( $search_term ) : '';

		if ( '' === $search_term || ! daf_relevanssi_is_available() ) {
			unset( $args['relevanssi'] );
			return false;
		}

		$args['relevanssi'] = true;

		return true;
	}
}

/**
 * Collect searchable ACF field meta keys from a field tree.
 *
 * @param array  $fields     ACF field definitions.
 * @param array  $skip_types Field types to skip.
 * @param string $prefix     Parent meta key prefix for nested fields.
 * @return string[]
 */
if ( ! function_exists( 'daf_collect_searchable_acf_field_keys' ) ) {
	function daf_collect_searchable_acf_field_keys( array $fields, array $skip_types, $prefix = '' ) {
		$keys = array();

		foreach ( $fields as $field ) {
			if ( ! is_array( $field ) || empty( $field['name'] ) ) {
				continue;
			}

			$type     = isset( $field['type'] ) ? (string) $field['type'] : '';
			$name     = sanitize_key( (string) $field['name'] );
			$meta_key = '' !== $prefix ? $prefix . '_' . $name : $name;

			if ( in_array( $type, $skip_types, true ) ) {
				if ( 'group' === $type && ! empty( $field['sub_fields'] ) && is_array( $field['sub_fields'] ) ) {
					$keys = array_merge( $keys, daf_collect_searchable_acf_field_keys( $field['sub_fields'], $skip_types, $meta_key ) );
				}
				continue;
			}

			$keys[] = $meta_key;

			if ( 'group' === $type && ! empty( $field['sub_fields'] ) && is_array( $field['sub_fields'] ) ) {
				$keys = array_merge( $keys, daf_collect_searchable_acf_field_keys( $field['sub_fields'], $skip_types, $meta_key ) );
			}
		}

		return $keys;
	}
}

/**
 * Resolve searchable ACF/custom-field meta keys for the post types in a query.
 *
 * @param WP_Query $wp_query Query instance.
 * @return string[]
 */
if ( ! function_exists( 'daf_get_searchable_acf_meta_keys_for_query' ) ) {
	function daf_get_searchable_acf_meta_keys_for_query( $wp_query ) {
		$post_types = array();

		if ( $wp_query instanceof WP_Query && ! empty( $wp_query->query_vars['post_type'] ) ) {
			$post_types = (array) $wp_query->query_vars['post_type'];
		}

		$post_types = array_values(
			array_filter(
				array_map(
					static function( $post_type ) {
						return is_string( $post_type ) ? sanitize_key( $post_type ) : '';
					},
					$post_types
				)
			)
		);

		if ( empty( $post_types ) || ! function_exists( 'acf_get_field_groups' ) || ! function_exists( 'acf_get_fields' ) ) {
			return array();
		}

		$skip_types = array(
			'image',
			'file',
			'gallery',
			'repeater',
			'flexible_content',
			'clone',
			'relationship',
			'post_object',
			'page_link',
			'taxonomy',
			'user',
			'google_map',
			'oembed',
			'link',
			'tab',
			'accordion',
			'message',
		);
		$meta_keys  = array();

		foreach ( $post_types as $post_type ) {
			$groups = acf_get_field_groups( array( 'post_type' => $post_type ) );
			if ( empty( $groups ) || ! is_array( $groups ) ) {
				continue;
			}

			foreach ( $groups as $group ) {
				$fields = acf_get_fields( $group );
				if ( empty( $fields ) || ! is_array( $fields ) ) {
					continue;
				}

				$meta_keys = array_merge(
					$meta_keys,
					daf_collect_searchable_acf_field_keys( $fields, $skip_types )
				);
			}
		}

		return array_values( array_unique( array_filter( $meta_keys ) ) );
	}
}

/**
 * Extend WP keyword search to post content and custom fields during AJAX filtering.
 *
 * Used when Divi Machine search is unavailable. Divi Machine keeps priority when active.
 *
 * @param string   $where    Existing posts_search WHERE clause.
 * @param WP_Query $wp_query Query instance.
 * @return string
 */
if ( ! function_exists( 'daf_advanced_custom_search' ) ) {
	function daf_advanced_custom_search( $where, $wp_query ) {
		global $wpdb, $current_screen;

		$terms = isset( $wp_query->query_vars['s'] ) ? trim( (string) $wp_query->query_vars['s'] ) : '';
		if ( '' === $terms ) {
			return $where;
		}

		if ( ! empty( $current_screen ) && 'edit' === $current_screen->base && 0 === strpos( (string) $current_screen->id, 'edit' ) ) {
			return $where;
		}

		$like   = '%' . $wpdb->esc_like( $terms ) . '%';
		$clauses = array(
			$wpdb->prepare( "({$wpdb->posts}.post_title LIKE %s)", $like ),
			$wpdb->prepare( "({$wpdb->posts}.post_content LIKE %s)", $like ),
			$wpdb->prepare( "({$wpdb->posts}.post_excerpt LIKE %s)", $like ),
		);

		$meta_keys = daf_get_searchable_acf_meta_keys_for_query( $wp_query );
		if ( ! empty( $meta_keys ) ) {
			$meta_conditions = array();
			foreach ( $meta_keys as $meta_key ) {
				$meta_conditions[] = $wpdb->prepare(
					'(meta_key = %s AND meta_value LIKE %s)',
					$meta_key,
					$like
				);
			}

			if ( ! empty( $meta_conditions ) ) {
				$clauses[] = "{$wpdb->posts}.ID IN ( SELECT post_id FROM {$wpdb->postmeta} WHERE " . implode( ' OR ', $meta_conditions ) . ' )';
			}
		} else {
			$clauses[] = $wpdb->prepare(
				"{$wpdb->posts}.ID IN ( SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key NOT LIKE %s AND meta_value LIKE %s )",
				$wpdb->esc_like( '_' ) . '%',
				$like
			);
		}

		return ' AND ( ' . implode( ' OR ', $clauses ) . ' )';
	}
}

/**
 * Keyword-search callback to attach during DAF AJAX queries.
 *
 * @return string|null Callable name or null when unavailable.
 */
if ( ! function_exists( 'daf_get_keyword_search_callback' ) ) {
	function daf_get_keyword_search_callback() {
		if ( function_exists( 'dmach_advanced_custom_search' ) ) {
			return 'dmach_advanced_custom_search';
		}

		if ( function_exists( 'daf_advanced_custom_search' ) ) {
			return 'daf_advanced_custom_search';
		}

		return null;
	}
}

/**
 * Attach keyword search filters for AJAX filter queries.
 *
 * @param string $search_term Search keyword.
 * @return bool True when this call attached the callback.
 */
if ( ! function_exists( 'daf_attach_keyword_search_filters' ) ) {
	function daf_attach_keyword_search_filters( $search_term = '' ) {
		$search_term = is_string( $search_term ) ? trim( $search_term ) : '';
		if ( '' === $search_term ) {
			return false;
		}

		$callback = daf_get_keyword_search_callback();
		if ( ! is_string( $callback ) || ! function_exists( $callback ) ) {
			return false;
		}

		if ( has_filter( 'posts_search', $callback ) ) {
			return false;
		}

		add_filter( 'posts_search', $callback, 20, 2 );

		return true;
	}
}

/**
 * Detach keyword search filters attached by daf_attach_keyword_search_filters().
 *
 * @param bool $was_attached Whether the current request attached the callback.
 */
if ( ! function_exists( 'daf_detach_keyword_search_filters' ) ) {
	function daf_detach_keyword_search_filters( $was_attached ) {
		if ( ! $was_attached ) {
			return;
		}

		$callback = daf_get_keyword_search_callback();
		if ( is_string( $callback ) && function_exists( $callback ) ) {
			remove_filter( 'posts_search', $callback, 20 );
		}
	}
}

/**
 * Remove third-party filters that might interfere with DAF REST queries.
 * Returns saved filters array so they can be restored later.
 * 
 * This prevents plugins like SearchWP, Advanced Post Cache, etc. from hijacking 
 * WP_Query results and returning wrong post types during AJAX requests.
 * 
 * IMPORTANT: WPML/Polylang filters are preserved to ensure language filtering works correctly.
 *
 * @return array Saved filters to be restored after query
 */
if ( ! function_exists( 'daf_remove_interfering_filters' ) ) {
	function daf_remove_interfering_filters() {
		global $wp_filter;
		$saved_filters = array();
		
		// List of WordPress query filters that third-party plugins (like SearchWP) hook into
		$filters_to_remove = array(
			'pre_get_posts',
			'posts_pre_query',      // SearchWP uses this to completely replace query results
			'posts_search', 
			'posts_search_orderby',
			'posts_join',
			'posts_join_paged',
			'posts_where',
			'posts_where_paged',
			'posts_groupby',
			'posts_orderby',
			'posts_distinct',
			'post_limits',
			'posts_fields',
			'posts_clauses',
			'posts_request',
			'posts_results',
			'the_posts',
			'found_posts',
			'found_posts_query',
		);
		
		$preserve_patterns = daf_get_interfering_filter_preserve_patterns();
		
		foreach ( $filters_to_remove as $filter_name ) {
			if ( isset( $wp_filter[ $filter_name ] ) ) {
				// Clone the filter to save it
				$saved_filters[ $filter_name ] = clone $wp_filter[ $filter_name ];
				
				// Instead of removing all filters, selectively remove non-WPML/Polylang filters
				$preserved_callbacks = array();
				
				foreach ( $wp_filter[ $filter_name ]->callbacks as $priority => $callbacks ) {
					foreach ( $callbacks as $callback_id => $callback_data ) {
						$should_preserve = false;
						
						// Check if this callback should be preserved
						$callback = $callback_data['function'];
						$callback_string = '';
						
						if ( is_string( $callback ) ) {
							$callback_string = $callback;
						} elseif ( is_array( $callback ) && count( $callback ) >= 2 ) {
							// Object method or static method
							if ( is_object( $callback[0] ) ) {
								$callback_string = get_class( $callback[0] ) . '::' . $callback[1];
							} elseif ( is_string( $callback[0] ) ) {
								$callback_string = $callback[0] . '::' . $callback[1];
							}
						} elseif ( $callback instanceof Closure ) {
							// For closures, we can't easily identify them, so we'll skip them
							// Most WPML/Polylang hooks use named methods, not closures
							$callback_string = 'Closure';
						}
						
						// Check if callback matches any preserve pattern
						foreach ( $preserve_patterns as $pattern ) {
							if ( stripos( $callback_string, $pattern ) !== false ) {
								$should_preserve = true;
								break;
							}
						}
						
						if ( $should_preserve ) {
							if ( ! isset( $preserved_callbacks[ $priority ] ) ) {
								$preserved_callbacks[ $priority ] = array();
							}
							$preserved_callbacks[ $priority ][ $callback_id ] = $callback_data;
						}
					}
				}
				
				// Remove all filters first
				remove_all_filters( $filter_name );
				
				// Re-add preserved callbacks (WPML/Polylang)
				foreach ( $preserved_callbacks as $priority => $callbacks ) {
					foreach ( $callbacks as $callback_data ) {
						add_filter( $filter_name, $callback_data['function'], $priority, $callback_data['accepted_args'] );
					}
				}
			}
		}
		
		return $saved_filters;
	}
}

/**
 * Restore previously saved filters after DAF REST query.
 *
 * @param array $saved_filters Filters to restore
 */
if ( ! function_exists( 'daf_restore_filters' ) ) {
	function daf_restore_filters( $saved_filters ) {
		global $wp_filter;
		
		foreach ( $saved_filters as $filter_name => $filter_hooks ) {
			// phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Intentionally restoring previously saved filters after DAF REST query
			$wp_filter[ $filter_name ] = $filter_hooks;
		}
	}
}

/**
 * Request / URL parameter names used by the map radius UI (not ACF post meta keys).
 *
 * @return string[]
 */
if ( ! function_exists( 'daf_get_map_filter_request_param_names' ) ) {
	function daf_get_map_filter_request_param_names() {
		return array(
			'map_radius',
			'map_radius_unit',
			'map_address_lat',
			'map_address_lng',
			'acf_map_lat',
			'acf_map_lng',
			'acf_map_field',
			'acf_map_radius',
			'acf_map_radius_type',
			'indirizzo',
		);
	}
}

/**
 * Whether a filter name is a map-radius control param (not a post meta field).
 *
 * @param mixed $name Filter name from client payload.
 * @return bool
 */
if ( ! function_exists( 'daf_is_map_filter_request_param' ) ) {
	function daf_is_map_filter_request_param( $name ) {
		if ( ! is_string( $name ) ) {
			return false;
		}
		$normalized = strtolower( trim( $name ) );
		return in_array( $normalized, daf_get_map_filter_request_param_names(), true );
	}
}

/**
 * Remove meta_query clauses that target map UI param names (never stored on posts).
 *
 * @param array $meta_query WP meta_query array.
 * @return array
 */
if ( ! function_exists( 'daf_strip_map_filter_meta_query_clauses' ) ) {
	function daf_strip_map_filter_meta_query_clauses( $meta_query ) {
		if ( ! is_array( $meta_query ) || empty( $meta_query ) ) {
			return is_array( $meta_query ) ? $meta_query : array();
		}
		$blocked = array_flip( daf_get_map_filter_request_param_names() );
		$cleaned = array();
		foreach ( $meta_query as $key => $clause ) {
			if ( $key === 'relation' ) {
				$cleaned['relation'] = $clause;
				continue;
			}
			if ( ! is_array( $clause ) ) {
				continue;
			}
			if ( isset( $clause['key'] ) && is_string( $clause['key'] ) && isset( $blocked[ strtolower( trim( $clause['key'] ) ) ] ) ) {
				continue;
			}
			if ( isset( $clause['relation'] ) ) {
				$nested = daf_strip_map_filter_meta_query_clauses( $clause );
				if ( count( $nested ) > 1 || ( 1 === count( $nested ) && ! isset( $nested['relation'] ) ) ) {
					$cleaned[] = $nested;
				}
				continue;
			}
			$cleaned[] = $clause;
		}
		if ( ! isset( $cleaned['relation'] ) && count( $cleaned ) > 1 ) {
			$cleaned = array_merge( array( 'relation' => 'AND' ), $cleaned );
		}
		return $cleaned;
	}
}

/**
 * Remove meta_query leaf clauses for one or more meta keys without deleting sibling clauses.
 *
 * Filter REST previously unset the entire nested group when any child matched (e.g. wiping
 * gasto-lpm when replacing cdt-metros). This keeps sibling baseline constraints intact.
 *
 * @param array        $meta_query WP meta_query array.
 * @param string|array $meta_keys  Meta key or list of keys to remove.
 * @return array Cleaned meta_query (empty array when no clauses remain).
 */
if ( ! function_exists( 'daf_remove_meta_query_clauses_for_keys' ) ) {
	function daf_remove_meta_query_clauses_for_keys( $meta_query, $meta_keys ) {
		if ( ! is_array( $meta_query ) || empty( $meta_query ) ) {
			return array();
		}

		$meta_keys = array_values(
			array_filter(
				array_map(
					static function( $key ) {
						return is_scalar( $key ) ? (string) $key : '';
					},
					(array) $meta_keys
				)
			)
		);
		if ( empty( $meta_keys ) ) {
			return $meta_query;
		}

		if ( function_exists( 'daf_catalog_strip_meta_keys_from_meta_query' ) ) {
			$stripped = daf_catalog_strip_meta_keys_from_meta_query( $meta_query, $meta_keys );
			return is_array( $stripped ) ? $stripped : array();
		}

		$relation = isset( $meta_query['relation'] ) ? $meta_query['relation'] : 'AND';
		$out      = array();

		foreach ( $meta_query as $key => $clause ) {
			if ( 'relation' === $key ) {
				continue;
			}
			if ( ! is_array( $clause ) ) {
				continue;
			}

			if ( isset( $clause['key'] ) ) {
				if ( in_array( (string) $clause['key'], $meta_keys, true ) ) {
					continue;
				}
				$out[] = $clause;
				continue;
			}

			// Nested group — recurse so sibling keys in the same AND/OR group survive.
			if ( isset( $clause[0] ) && is_array( $clause[0] ) ) {
				$nested = daf_remove_meta_query_clauses_for_keys( $clause, $meta_keys );
				if ( ! empty( $nested ) ) {
					$out[] = $nested;
				}
				continue;
			}

			$out[] = $clause;
		}

		if ( empty( $out ) ) {
			return array();
		}

		if ( count( $out ) > 1 ) {
			$out['relation'] = $relation;
		}

		return $out;
	}
}

/**
 * Resolve a Divi 5 upload field value (URL string, attachment ID, or media array) to a public URL.
 *
 * @param mixed $value Raw setting value from module attrs.
 * @return string Public URL or empty string when unset/invalid.
 */
if ( ! function_exists( 'daf_resolve_upload_field_url' ) ) {
	function daf_resolve_upload_field_url( $value ) {
		if ( is_string( $value ) ) {
			$value = trim( $value );
			return ( $value !== '' && $value !== 'Array' ) ? $value : '';
		}
		if ( is_numeric( $value ) ) {
			$url = wp_get_attachment_url( (int) $value );
			return $url ? $url : '';
		}
		if ( is_array( $value ) ) {
			if ( ! empty( $value['url'] ) && is_string( $value['url'] ) ) {
				return $value['url'];
			}
			if ( ! empty( $value['src'] ) && is_string( $value['src'] ) ) {
				return $value['src'];
			}
			$attachment_id = 0;
			if ( ! empty( $value['id'] ) ) {
				$attachment_id = (int) $value['id'];
			} elseif ( ! empty( $value['ID'] ) ) {
				$attachment_id = (int) $value['ID'];
			}
			if ( $attachment_id > 0 ) {
				$url = wp_get_attachment_url( $attachment_id );
				return $url ? $url : '';
			}
		}
		return '';
	}
}

/**
 * Resolve map filter center coordinates for radius search.
 *
 * When the user picks a Places suggestion, the visible address (e.g. "Hamburg, Germany") must
 * drive the center — not stale browser geolocation left in hidden lat/lng fields from onFocus.
 *
 * @param string $address_text  Submitted address string from the map filter field.
 * @param string $request_lat   Optional lat from the client request (fallback only).
 * @param string $request_lng   Optional lng from the client request (fallback only).
 * @return array{lat:string,lng:string,source:string} lat/lng strings; source is google|nominatim|request|''.
 */
if ( ! function_exists( 'daf_resolve_map_filter_coordinates' ) ) {
	function daf_resolve_map_filter_coordinates( $address_text, $request_lat = '', $request_lng = '' ) {
		$address_text = trim( (string) $address_text );
		$resolved_lat = '';
		$resolved_lng = '';
		$source       = '';

		if ( $address_text !== '' ) {
			$et_google_api_settings = get_option( 'et_google_api_settings' );
			if ( isset( $et_google_api_settings['api_key'] ) && $et_google_api_settings['api_key'] !== '' ) {
				$key         = $et_google_api_settings['api_key'];
				$geocode_url = 'https://maps.google.com/maps/api/geocode/json?address=' . rawurlencode( $address_text ) . '&sensor=false&key=' . rawurlencode( $key );
				$geocode_response = wp_remote_get(
					$geocode_url,
					array(
						'timeout' => 10,
					)
				);
				if ( ! is_wp_error( $geocode_response ) ) {
					$geocode_body = wp_remote_retrieve_body( $geocode_response );
					$json         = json_decode( $geocode_body );
					if (
						isset( $json->results[0]->geometry->location->lat ) &&
						isset( $json->results[0]->geometry->location->lng )
					) {
						$resolved_lat = (string) $json->results[0]->geometry->location->lat;
						$resolved_lng = (string) $json->results[0]->geometry->location->lng;
						$source       = 'google';
					}
				}
			}

			if ( ( $resolved_lat === '' || $resolved_lng === '' ) && function_exists( 'daf_geocode_address' ) ) {
				$coords = daf_geocode_address( $address_text );
				if ( is_array( $coords ) && isset( $coords['lat'], $coords['lng'] ) ) {
					$resolved_lat = (string) $coords['lat'];
					$resolved_lng = (string) $coords['lng'];
					$source       = 'nominatim';
				}
			}
		}

		if ( $resolved_lat === '' || $resolved_lng === '' ) {
			$request_lat = trim( (string) $request_lat );
			$request_lng = trim( (string) $request_lng );
			if ( $request_lat !== '' && $request_lng !== '' ) {
				$resolved_lat = $request_lat;
				$resolved_lng = $request_lng;
				$source       = ( $source === '' ) ? 'request' : $source;
			}
		}

		return array(
			'lat'    => $resolved_lat,
			'lng'    => $resolved_lng,
			'source' => $source,
		);
	}
}

/**
 * Geocode an address to lat/lng. Uses filter 'daf_geocode_address' first; if no result, tries Nominatim (no API key).
 *
 * @param string $address Address string (e.g. "Amburgo, Germania").
 * @return array|null Array with 'lat' and 'lng' keys, or null if not found.
 */
if ( ! function_exists( 'daf_geocode_address' ) ) {
	function daf_geocode_address( $address ) {
		$address = trim( (string) $address );
		if ( $address === '' ) {
			return null;
		}
		$coords = apply_filters( 'daf_geocode_address', null, $address );
		if ( is_array( $coords ) && isset( $coords['lat'] ) && isset( $coords['lng'] ) ) {
			return $coords;
		}
		$url = 'https://nominatim.openstreetmap.org/search?q=' . rawurlencode( $address ) . '&format=json&limit=1';
		$response = wp_remote_get( $url, array(
			'timeout' => 5,
			'headers' => array( 'User-Agent' => 'Divi-Ajax-Filter/1.0' ),
		) );
		if ( is_wp_error( $response ) || wp_remote_retrieve_response_code( $response ) !== 200 ) {
			return null;
		}
		$body = wp_remote_retrieve_body( $response );
		$data = json_decode( $body, true );
		if ( ! is_array( $data ) || empty( $data[0] ) || ! isset( $data[0]['lat'], $data[0]['lon'] ) ) {
			return null;
		}
		return array(
			'lat' => (float) $data[0]['lat'],
			'lng' => (float) $data[0]['lon'],
		);
	}
}

/**
 * Haversine distance in km between two lat/lng points.
 *
 * @param float $lat1 Latitude 1.
 * @param float $lng1 Longitude 1.
 * @param float $lat2 Latitude 2.
 * @param float $lng2 Longitude 2.
 * @return float Distance in kilometres.
 */
if ( ! function_exists( 'daf_haversine_km' ) ) {
	function daf_haversine_km( $lat1, $lng1, $lat2, $lng2 ) {
		$earth_radius_km = 6371;
		$dlat = deg2rad( (float) $lat2 - (float) $lat1 );
		$dlng = deg2rad( (float) $lng2 - (float) $lng1 );
		$a   = sin( $dlat / 2 ) * sin( $dlat / 2 )
			+ cos( deg2rad( (float) $lat1 ) ) * cos( deg2rad( (float) $lat2 ) )
			* sin( $dlng / 2 ) * sin( $dlng / 2 );
		$c   = 2 * atan2( sqrt( $a ), sqrt( 1 - $a ) );
		return $earth_radius_km * $c;
	}
}

/**
 * Get post IDs within a radius (km) of a center point.
 * Uses ACF Google Map field (or similar lat/lng meta). Field value can be array with 'lat'/'lng' or serialized.
 *
 * @param float       $center_lat     Center latitude.
 * @param float       $center_lng     Center longitude.
 * @param float       $radius_km      Radius in kilometres.
 * @param string|array $post_type     Post type(s) to query.
 * @param string      $map_field_name ACF field name that stores the map (google_map type).
 * @return array Post IDs within radius.
 */
if ( ! function_exists( 'daf_get_post_ids_within_radius' ) ) {
	function daf_get_post_ids_within_radius( $center_lat, $center_lng, $radius_km, $post_type, $map_field_name ) {
		if ( empty( $map_field_name ) || $radius_km <= 0 ) {
			return array();
		}
		$post_type = is_array( $post_type ) ? $post_type : array( $post_type );
		$center_lat = (float) $center_lat;
		$center_lng = (float) $center_lng;
		$radius_km  = (float) $radius_km;

		// Fetch all posts that have the map field set (ACF stores as _fieldname for the key, or field name).
		$candidates = get_posts( array(
			'post_type'      => $post_type,
			'post_status'    => 'publish',
			'posts_per_page' => -1,
			'fields'         => 'ids',
			'meta_query'     => array(
				array(
					'key'     => $map_field_name,
					'compare' => 'EXISTS',
				),
			),
		) );

		$ids_within = array();
		foreach ( $candidates as $post_id ) {
			$lat = null;
			$lng = null;
			if ( function_exists( 'get_field' ) ) {
				$map = get_field( $map_field_name, $post_id );
				if ( is_array( $map ) ) {
					$lat = isset( $map['lat'] ) ? (float) $map['lat'] : ( isset( $map['latitude'] ) ? (float) $map['latitude'] : null );
					$lng = isset( $map['lng'] ) ? (float) $map['lng'] : ( isset( $map['longitude'] ) ? (float) $map['longitude'] : null );
				}
			}
			if ( $lat === null || $lng === null ) {
				$raw = get_post_meta( $post_id, $map_field_name, true );
				if ( is_array( $raw ) ) {
					$lat = isset( $raw['lat'] ) ? (float) $raw['lat'] : ( isset( $raw['latitude'] ) ? (float) $raw['latitude'] : null );
					$lng = isset( $raw['lng'] ) ? (float) $raw['lng'] : ( isset( $raw['longitude'] ) ? (float) $raw['longitude'] : null );
				}
			}
			if ( $lat !== null && $lng !== null && daf_haversine_km( $center_lat, $center_lng, $lat, $lng ) <= $radius_km ) {
				$ids_within[] = (int) $post_id;
			}
		}
		return $ids_within;
	}
}

/**
 * Boost specificity for bare Divi structural section/row/column selectors in filter/AJAX CSS.
 *
 * Module-level rules get `body.et-db #et-boc .et-l` from the main filter CSS pass, but
 * structural `section_` / `row_` / single-index `column_` tokens are intentionally skipped there (SUP-24035). Those
 * rules then stay as `.et_pb_section_N…` and lose to theme CSS such as
 * `.et-db #et-boc .et-l .et_pb_section { padding: … }` or `.et-db #et-boc .et-l .et_flex_column { --horizontal-gap: … }`
 * on paginated or filtered views.
 *
 * Only prefixes selector roots at rule starts: after `{`, after `,`, after line breaks, or after `}`
 * (minified bundles use `}.foo.bar{` with no newline). Does not touch descendant chains like
 * `.parent .et_pb_section_N`. Single-index column only: `.et_pb_column_2_tb_body`
 * is excluded via the same `(?![0-9A-Za-z_])` guard as the scope pass (fractional widths unchanged).
 * After inline scope, bare `.et_pb_df_ajax_filter_section{scope}_{n}`, `.et_pb_df_ajax_filter_row…`, and
 * `.et_pb_df_ajax_filter_row_inner…` roots get the same prefix as scoped column tokens.
 *
 * @param string $css CSS fragment.
 * @return string
 */
if ( ! function_exists( 'daf_rest_boost_structural_section_row_selector_specificity' ) ) {
	function daf_rest_boost_structural_section_row_selector_specificity( $css ) {
		if ( ! is_string( $css ) || '' === $css ) {
			return $css;
		}

		$prefix = 'body.et-db #et-boc .et-l ';

		$replacements = array(
			// First selector after an opening brace (e.g. inside @media).
			'/\{\s*\.et_pb_row_inner_(\d+)(?![0-9A-Za-z_])/' => '{' . $prefix . '.et_pb_row_inner_$1',
			'/\{\s*\.et_pb_row_(?!inner_)(\d+)(?![0-9A-Za-z_])/' => '{' . $prefix . '.et_pb_row_$1',
			'/\{\s*\.et_pb_section_(\d+)(?![0-9A-Za-z_])/' => '{' . $prefix . '.et_pb_section_$1',
			'/\{\s*\.et_pb_column_(\d+)(?![0-9_])/' => '{' . $prefix . '.et_pb_column_$1',
			// Comma-separated peers in the same selector list.
			'/,\s*\.et_pb_row_inner_(\d+)(?![0-9A-Za-z_])/' => ', ' . $prefix . '.et_pb_row_inner_$1',
			'/,\s*\.et_pb_row_(?!inner_)(\d+)(?![0-9A-Za-z_])/' => ', ' . $prefix . '.et_pb_row_$1',
			'/,\s*\.et_pb_section_(\d+)(?![0-9A-Za-z_])/' => ', ' . $prefix . '.et_pb_section_$1',
			'/,\s*\.et_pb_column_(\d+)(?![0-9_])/' => ', ' . $prefix . '.et_pb_column_$1',
			// Selector starting a line (first selector of a rule).
			'/^\s*\.et_pb_row_inner_(\d+)(?![0-9A-Za-z_])/m' => $prefix . '.et_pb_row_inner_$1',
			'/^\s*\.et_pb_row_(?!inner_)(\d+)(?![0-9A-Za-z_])/m' => $prefix . '.et_pb_row_$1',
			'/^\s*\.et_pb_section_(\d+)(?![0-9A-Za-z_])/m' => $prefix . '.et_pb_section_$1',
			'/^\s*\.et_pb_column_(\d+)(?![0-9_])/m' => $prefix . '.et_pb_column_$1',
			// Next rule immediately after closing brace (minified: }.selector { … }).
			'/\}\s*\.et_pb_row_inner_(\d+)(?![0-9A-Za-z_])/' => '}' . $prefix . '.et_pb_row_inner_$1',
			'/\}\s*\.et_pb_row_(?!inner_)(\d+)(?![0-9A-Za-z_])/' => '}' . $prefix . '.et_pb_row_$1',
			'/\}\s*\.et_pb_section_(\d+)(?![0-9A-Za-z_])/' => '}' . $prefix . '.et_pb_section_$1',
			'/\}\s*\.et_pb_column_(\d+)(?![0-9_])/' => '}' . $prefix . '.et_pb_column_$1',
		);

		foreach ( $replacements as $pattern => $replacement ) {
			$css = preg_replace( $pattern, $replacement, $css );
		}

		return $css;
	}
}

/**
 * Duplicate scoped df_ajax_filter module selectors with higher-specificity chains.
 *
 * Divi 4: beats theme rules such as `.et-db #et-boc .et-l .et_pb_button` / `:hover` on filtered and
 * no-results markup where runtime CSS lacks Divi's full page-container wrapper.
 *
 * Button tokens are `et_pb_df_ajax_filter_button{scope}_{n}` (e.g. `button1_0`), not `button_0`.
 * Chain `.et_pb_button` under the builder prefix so Divi’s own layout CSS (including real :hover
 * declarations) beats theme defaults. Do not invent :hover twins from base rules — that overrides
 * Divi’s hover colours and invents properties the module never set on hover.
 *
 * Theme `.et_pb_button:hover { border-radius: 0 }` has no !important; force !important on layout
 * button border-radius so the designed radius survives hover without fabricating :hover blocks.
 *
 * Divi 5: duplicates full `.de_ajax_filter_*` selector lists with `body #page-container` so module
 * styles (e.g. Post Title color) beat global heading rules like `.et-db #et-boc .et-l h1`.
 *
 * @param string $css CSS fragment (after selector rewrite and normalize).
 * @return string
 */
if ( ! function_exists( 'daf_rest_boost_scoped_module_selector_specificity' ) ) {
	function daf_rest_boost_scoped_module_selector_specificity( $css ) {
		if ( ! is_string( $css ) || '' === $css ) {
			return $css;
		}

		$builder_prefix = '.et-db #et-boc .et-l ';
		$page_prefix    = 'body #page-container ';

		// button{scope}_{n} only — never *_wrapper (alignment wrappers are divs, not .et_pb_button).
		$button_class = '\.et_pb_df_ajax_filter_button\d*_\d+(?:_tb_(?:body|footer|header))?(?:_p\d+)?(?![0-9A-Za-z_])';
		$button_token = $button_class . '(?:\s*:[^{,]+)?';

		$priority_css = preg_replace(
			'/(^|}|,)\s*(\.et_pb_df_ajax_filter_[a-z0-9_]+(?:\s*:[^{,]+)?)/im',
			'$1 ' . $builder_prefix . '$2',
			$css
		);

		$page_priority_css = preg_replace(
			'/(^|}|,)\s*(\.et_pb_df_ajax_filter_[a-z0-9_]+(?:\s*:[^{,]+)?)/im',
			'$1 ' . $page_prefix . '$2',
			$css
		);

		// Theme Builder: must beat `.et-db #et-boc .et-l .et_pb_button:hover` (same ID + :hover).
		$button_builder_priority_css = preg_replace(
			'/(^|}|,)\s*(' . $button_token . ')/im',
			'$1 ' . $builder_prefix . '.et_pb_button$2',
			$css
		);

		$button_priority_css = preg_replace(
			'/(^|}|,)\s*(' . $button_token . ')/im',
			'$1 body .et_pb_button$2',
			$css
		);

		// Theme hover zeros radius without !important — keep Divi’s radius from the base rule.
		$button_builder_priority_css = preg_replace_callback(
			'/(' . $button_token . ')(\s*\{)([^}]*)(\})/im',
			static function ( $matches ) {
				$decls = preg_replace_callback(
					'/border-radius\s*:\s*([^;]+);/i',
					static function ( $prop ) {
						$value = rtrim( trim( $prop[1] ), " \t" );
						if ( false !== stripos( $value, '!important' ) ) {
							return 'border-radius:' . $value . ';';
						}
						return 'border-radius:' . $value . ' !important;';
					},
					$matches[3]
				);
				return $matches[1] . $matches[2] . $decls . $matches[4];
			},
			$button_builder_priority_css
		);

		$d5_module_token = '\.de_ajax_filter_[a-z0-9_]+';
		$d5_page_css     = preg_replace_callback(
			'/(^|[\{\}])(\s*)([^@{}]*?' . $d5_module_token . '[^@{}]*?)(\s*\{)([^}]*\})/',
			static function ( $matches ) use ( $page_prefix, $d5_module_token ) {
				$selector_blob = trim( $matches[3] );
				$brace_open    = $matches[4];
				$declarations  = $matches[5];
				$parts         = preg_split( '/\s*,\s*/', $selector_blob );
				$duplicates    = array();

				if ( ! is_array( $parts ) ) {
					return '';
				}

				foreach ( $parts as $part ) {
					$part = trim( $part );
					if ( '' === $part || ! preg_match( '/' . $d5_module_token . '/', $part ) ) {
						continue;
					}
					if ( preg_match( '/^body #page-container /', $part ) ) {
						continue;
					}

					$bare = function_exists( 'daf_rest_strip_ajax_filter_runtime_selector_prefix' )
						? daf_rest_strip_ajax_filter_runtime_selector_prefix( $part )
						: $part;

					if ( '' === $bare ) {
						continue;
					}

					$duplicates[] = $page_prefix . $bare;
				}

				if ( empty( $duplicates ) ) {
					return '';
				}

				return implode( ', ', $duplicates ) . $brace_open . $declarations;
			},
			$css
		);

		return trim( $css . ' ' . $priority_css . ' ' . $page_priority_css . ' ' . $button_builder_priority_css . ' ' . $button_priority_css . ' ' . $d5_page_css );
	}
}

if ( ! function_exists( 'daf_rest_duplicate_infowindow_prefix_for_bare_structural_selectors' ) ) {
	/**
	 * Duplicate bare section/row/column selectors with map infowindow wrappers.
	 *
	 * Map marker layouts render inside Google Maps InfoWindows (`.infowindow`), which are not
	 * always under `body.et-db #et-boc .et-l`. Without infowindow-scoped twins, Divi theme rules
	 * such as `.et_pb_row { padding: 30px 0; }` override loop layout spacing inside tooltips.
	 *
	 * @param string $css CSS fragment (after structural specificity boost).
	 * @return string
	 */
	function daf_rest_duplicate_infowindow_prefix_for_bare_structural_selectors( $css ) {
		if ( ! is_string( $css ) || '' === $css ) {
			return $css;
		}

		$strip_builder_prefix = static function ( $selector ) {
			$selector = trim( (string) $selector );
			$patterns = array(
				'/^body\.et-db #et-boc \.et-l /',
				'/^body #page-container /',
				'/^\.et-db #et-boc \.et-l /',
			);
			foreach ( $patterns as $pattern ) {
				$selector = preg_replace( $pattern, '', $selector );
			}
			return trim( $selector );
		};

		$append_infowindow_twins = static function ( $selector_blob ) use ( $strip_builder_prefix ) {
			$parts = preg_split( '/\s*,\s*/', trim( (string) $selector_blob ) );
			if ( ! is_array( $parts ) ) {
				return $selector_blob;
			}

			$expanded = array();
			$seen     = array();
			foreach ( $parts as $part ) {
				$part = trim( $part );
				if ( '' === $part || isset( $seen[ $part ] ) ) {
					continue;
				}
				$seen[ $part ] = true;
				$expanded[]    = $part;

				$bare = $strip_builder_prefix( $part );
				$bare = preg_replace( '/^body\./', '.', $bare );
				// Match Archive Loop scoped tokens (df_ajax_filter_row{scope}_{n}) and legacy df_ml_ / bare indices.
				if ( ! preg_match(
					'/^\.(?:et_pb_df_ajax_filter_(?:row_inner|row|section|column)\d+_\d+(?:_tb_(?:body|footer|header))?(?:_p\d+)?|et_pb_(?:df_ml_)?row_inner_\d+(?![0-9A-Za-z_])|et_pb_(?:df_ml_)?row_(?!inner_)\d+(?![0-9A-Za-z_])|et_pb_(?:df_ml_)?section_\d+(?![0-9A-Za-z_])|et_pb_(?:df_ml_)?column_\d+(?![0-9_]))/',
					$bare
				) ) {
					continue;
				}

				foreach ( array( '.et_pb_map_container .infowindow ', '.infowindow ' ) as $iw_prefix ) {
					// Keep the leading "." on the class token (ltrim would produce invalid "infowindow et_pb_row_0").
					$iw_sel = $iw_prefix . $bare;
					if ( ! isset( $seen[ $iw_sel ] ) ) {
						$seen[ $iw_sel ] = true;
						$expanded[]      = $iw_sel;
					}
				}
			}

			return implode( ', ', $expanded );
		};

		return preg_replace_callback(
			'/(^|[\{\}])(\s*)([^@{}]+?)(\s*\{)/',
			static function ( $matches ) use ( $append_infowindow_twins ) {
				$blob = $append_infowindow_twins( $matches[3] );
				return $matches[1] . $matches[2] . $blob . $matches[4];
			},
			$css
		);
	}
}

if ( ! function_exists( 'daf_rest_peek_divi_module_styles' ) ) {
	/**
	 * Read Divi module CSS without clearing the shared style buffer.
	 *
	 * @return string
	 */
	function daf_rest_peek_divi_module_styles() {
		if ( class_exists( '\\ET\\Builder\\FrontEnd\\Module\\Style' ) ) {
			$css = \ET\Builder\FrontEnd\Module\Style::render( 'default', 'module', 'post' );
			return is_string( $css ) ? $css : '';
		}
		if ( class_exists( 'ET_Builder_Element' ) ) {
			$css = ET_Builder_Element::get_style();
			return is_string( $css ) ? $css : '';
		}
		return '';
	}
}

if ( ! function_exists( 'daf_loop_change_section_css_selector' ) ) {
	/**
	 * Scope section/row/column selectors while Divi set_style() runs inside a loop layout.
	 *
	 * Shared by Machine Loop, Archive Loop, and REST inner layouts (Machine 7.2.3 parity).
	 *
	 * @param string $selector      Generated selector.
	 * @param string $function_name Module slug.
	 * @return string
	 */
	function daf_loop_change_section_css_selector( $selector, $function_name ) {
		global $current_in_archive_loop, $daf_machine_loop_class_scope_id;

		$scope_id            = max( 1, absint( $daf_machine_loop_class_scope_id ) );
		$scope_loop_contexts = array( 'archive_loop', 'ajax_loadmore', 'ajax_filter_loop' );
		$item_suffix         = function_exists( 'daf_get_loop_item_class_suffix' ) ? daf_get_loop_item_class_suffix() : '';

		if ( '' !== $current_in_archive_loop && in_array( $current_in_archive_loop, $scope_loop_contexts, true ) ) {
			if ( 'et_pb_section' === $function_name ) {
				$selector = str_replace( 'et_pb_section_', 'et_pb_df_ajax_filter_section' . $scope_id . '_', $selector );
			} elseif ( 'et_pb_row' === $function_name ) {
				$selector = str_replace( 'et_pb_row_', 'et_pb_df_ajax_filter_row' . $scope_id . '_', $selector );
			} elseif ( 'et_pb_column' === $function_name ) {
				$selector = str_replace( 'et_pb_column_', 'et_pb_df_ajax_filter_column' . $scope_id . '_', $selector );
			}
		}

		if ( '' !== $item_suffix && false !== strpos( $selector, 'et_pb_df_ajax_filter_' ) && function_exists( 'daf_append_loop_item_suffix_to_scoped_tokens' ) ) {
			$selector = daf_append_loop_item_suffix_to_scoped_tokens( $selector );
		}

		return $selector;
	}
}

if ( ! function_exists( 'daf_loop_ensure_scoped_style_selector_filter' ) ) {
	/**
	 * Register et_pb_set_style_selector scoping once per request.
	 *
	 * @return void
	 */
	function daf_loop_ensure_scoped_style_selector_filter() {
		static $registered = false;

		if ( $registered ) {
			return;
		}

		add_filter( 'et_pb_set_style_selector', 'daf_loop_change_section_css_selector', 10, 2 );
		$registered = true;
	}
}

if ( ! function_exists( 'daf_divi4_inner_layout_run_with_captured_module_styles' ) ) {
	/**
	 * Run a Divi 4 layout render with Blog-module style isolation (Machine 7.2.3).
	 *
	 * Puts module CSS into the internal style buffer so Archive Loop cards can capture
	 * section/row/module design without polluting the Theme Builder page buffer.
	 *
	 * Nested custom layouts (Archive Loop inside a loop layout) must not wipe that
	 * buffer — cleaning again deleted the parent card's section/row CSS and left the
	 * parent style tag with only leftover `_0` selectors that no longer match the HTML.
	 *
	 * @param callable $callback Render callback.
	 * @return mixed Callback return value.
	 */
	function daf_divi4_inner_layout_run_with_captured_module_styles( $callback ) {
		global $et_pb_rendering_column_content;

		if ( ! is_callable( $callback ) ) {
			return '';
		}

		if ( function_exists( 'daf_loop_ensure_scoped_style_selector_filter' ) ) {
			daf_loop_ensure_scoped_style_selector_filter();
		}

		$saved_rendering_column = isset( $et_pb_rendering_column_content ) ? $et_pb_rendering_column_content : null;
		$depth                  = isset( $GLOBALS['daf_divi4_style_isolation_depth'] ) ? (int) $GLOBALS['daf_divi4_style_isolation_depth'] : 0;
		$nested                 = $depth > 0;
		$before_internal        = '';
		$before_external        = '';

		if ( $nested && class_exists( 'ET_Builder_Element' ) ) {
			// Nested loop layout: keep parent card CSS; snapshot for a delta on exit.
			$before_internal = (string) ET_Builder_Element::get_style( true );
			$before_external = (string) ET_Builder_Element::get_style( false );
		} elseif ( class_exists( 'ET_Builder_Element' ) ) {
			ET_Builder_Element::clean_internal_modules_styles( true );
		}

		$et_pb_rendering_column_content             = true;
		$GLOBALS['daf_divi4_style_isolation_depth'] = $depth + 1;

		try {
			return call_user_func( $callback );
		} finally {
			$GLOBALS['daf_divi4_style_isolation_depth'] = $depth;

			// Stash nested delta for daf_machine_loop_get_scoped_item_styles() so it does not
			// clean_internal_modules_styles() and wipe the parent layout's section/row CSS.
			if ( $nested && class_exists( 'ET_Builder_Element' ) && function_exists( 'daf_rest_css_delta_after_prefix' ) ) {
				$parts = array();
				if ( '' !== $before_internal ) {
					$delta_int = daf_rest_css_delta_after_prefix( $before_internal, (string) ET_Builder_Element::get_style( true ) );
					if ( '' !== trim( $delta_int ) ) {
						$parts[] = $delta_int;
					}
				}
				if ( '' !== $before_external ) {
					$delta_ext = daf_rest_css_delta_after_prefix( $before_external, (string) ET_Builder_Element::get_style( false ) );
					if ( '' !== trim( $delta_ext ) ) {
						$parts[] = $delta_ext;
					}
				}
				$delta = trim( implode( "\n", $parts ) );
				if ( '' !== $delta ) {
					$GLOBALS['daf_pending_loop_layout_captured_css'] = $delta;
				}
			}

			if ( null === $saved_rendering_column ) {
				unset( $et_pb_rendering_column_content );
			} else {
				$et_pb_rendering_column_content = $saved_rendering_column;
			}
		}
	}
}

if ( ! function_exists( 'daf_divi4_capture_inner_layout_module_styles' ) ) {
	/**
	 * Read Divi 4 module CSS after an inner loop / map-marker layout render.
	 *
	 * Machine 7.2.3: try layout id / `post` / active style key for both internal and external
	 * buffers, then clean. `$clean = false` keeps the defensive nested-FE (map pin) path that
	 * refuses dumping the shared page buffer into cards.
	 *
	 * @param int  $layout_id Divi Library layout post ID when known.
	 * @param bool $clean     When false, read only layout-keyed buckets (no clean).
	 * @return string Raw CSS fragment.
	 */
	function daf_divi4_capture_inner_layout_module_styles( $layout_id = 0, $clean = true ) {
		global $et_pb_rendering_column_content;

		if ( ! class_exists( 'ET_Builder_Element' ) ) {
			return '';
		}

		$layout_id = absint( $layout_id );

		// Still inside an outer Blog-isolation render (parent loop layout): never wipe.
		// Nested cards normally already have CSS via daf_pending_loop_layout_captured_css; this
		// is only a fallback and is filtered to HTML class tokens by the render caller.
		$isolation_depth = isset( $GLOBALS['daf_divi4_style_isolation_depth'] ) ? (int) $GLOBALS['daf_divi4_style_isolation_depth'] : 0;
		if ( $isolation_depth > 0 ) {
			$parts = array(
				(string) ET_Builder_Element::get_style( true ),
				(string) ET_Builder_Element::get_style( false ),
			);
			return trim( implode( "\n", array_filter( $parts, 'strlen' ) ) );
		}

		$keys = array();

		if ( $clean ) {
			// Machine 7.2.3 key order after Blog isolation.
			$keys[] = 'post';
			if ( $layout_id > 0 ) {
				$keys[] = $layout_id;
			}
			if ( method_exists( 'ET_Builder_Element', 'get_style_key' ) ) {
				$style_key = ET_Builder_Element::get_style_key();
				if ( ! in_array( $style_key, $keys, true ) ) {
					$keys[] = $style_key;
				}
			}
		} elseif ( $layout_id > 0 ) {
			// Nested FE: layout bucket only — never the shared page `post` buffer.
			$keys[] = $layout_id;
		} else {
			return '';
		}

		$css_parts = array();

		foreach ( array_unique( $keys ) as $key ) {
			$chunk = ET_Builder_Element::get_style( true, $key );
			if ( is_string( $chunk ) && '' !== trim( $chunk ) ) {
				$css_parts[] = $chunk;
			}
		}

		foreach ( array_unique( $keys ) as $key ) {
			$chunk = ET_Builder_Element::get_style( false, $key );
			if ( is_string( $chunk ) && '' !== trim( $chunk ) ) {
				$css_parts[] = $chunk;
			}
		}

		if ( $clean ) {
			ET_Builder_Element::clean_internal_modules_styles( false );
			$et_pb_rendering_column_content = false;
		}

		return trim( implode( "\n", $css_parts ) );
	}
}

if ( ! function_exists( 'daf_consume_pending_loop_layout_captured_css' ) ) {
	/**
	 * Return CSS captured during daf_rest_render_divi_layout() for loop scopes.
	 *
	 * @return string
	 */
	function daf_consume_pending_loop_layout_captured_css() {
		if ( empty( $GLOBALS['daf_pending_loop_layout_captured_css'] ) || ! is_string( $GLOBALS['daf_pending_loop_layout_captured_css'] ) ) {
			return '';
		}

		$css = $GLOBALS['daf_pending_loop_layout_captured_css'];
		unset( $GLOBALS['daf_pending_loop_layout_captured_css'] );

		return $css;
	}
}

if ( ! function_exists( 'daf_rest_append_thumbnail_ajax_shared_css' ) ) {
	/**
	 * Append once-per-response Thumbnail border/box-shadow CSS (shared `.et_pb_df_thumbnail` selectors).
	 *
	 * Queued by Thumbnail Styles during filter/load-more so every card keeps border-radius without
	 * multiplying Divi Style::add output per card (that freeze the browser).
	 *
	 * @param string $css_output Accumulated filter/load-more CSS.
	 * @return string
	 */
	function daf_rest_append_thumbnail_ajax_shared_css( $css_output ) {
		if ( empty( $GLOBALS['daf_thumbnail_ajax_shared_css'] ) || ! is_string( $GLOBALS['daf_thumbnail_ajax_shared_css'] ) ) {
			return is_string( $css_output ) ? $css_output : '';
		}

		$shared = trim( $GLOBALS['daf_thumbnail_ajax_shared_css'] );
		unset( $GLOBALS['daf_thumbnail_ajax_shared_css'] );

		if ( '' === $shared ) {
			return is_string( $css_output ) ? $css_output : '';
		}

		$css_output = is_string( $css_output ) ? $css_output : '';
		return '' === trim( $css_output ) ? $shared : ( $css_output . "\n" . $shared );
	}
}

if ( ! function_exists( 'daf_rest_consume_loop_layout_module_css' ) ) {
	/**
	 * Read module CSS after daf_rest_render_divi_layout() — same path as Archive Loop cards.
	 *
	 * @param int  $layout_id Divi Library layout post ID when known.
	 * @param bool $clean     When false, do not wipe Divi's style buffer (required for nested FE map pins).
	 * @return string
	 */
	function daf_rest_consume_loop_layout_module_css( $layout_id = 0, $clean = true ) {
		$css = '';

		if ( function_exists( 'daf_consume_pending_loop_layout_captured_css' ) ) {
			$css = daf_consume_pending_loop_layout_captured_css();
		}

		if ( '' === trim( $css ) && class_exists( '\\ET\\Builder\\FrontEnd\\Module\\Style' ) ) {
			$css = \ET\Builder\FrontEnd\Module\Style::render( 'default', 'module', 'post' );
			if ( $clean ) {
				if ( method_exists( '\\ET\\Builder\\FrontEnd\\Module\\Style', 'clear_styles_for_key' ) ) {
					\ET\Builder\FrontEnd\Module\Style::clear_styles_for_key( 'post' );
				} elseif ( method_exists( '\\ET\\Builder\\FrontEnd\\Module\\Style', 'reset' ) ) {
					\ET\Builder\FrontEnd\Module\Style::reset();
				}
			}
		} elseif ( '' === trim( $css ) && class_exists( 'ET_Builder_Element' ) ) {
			if ( function_exists( 'daf_divi4_capture_inner_layout_module_styles' ) ) {
				$css = daf_divi4_capture_inner_layout_module_styles( $layout_id, $clean );
			} else {
				$css = ET_Builder_Element::get_style();
				if ( $clean ) {
					ET_Builder_Element::clean_internal_modules_styles( false );
					global $et_pb_rendering_column_content;
					$et_pb_rendering_column_content = false;
				}
			}
		}

		return is_string( $css ) ? $css : '';
	}
}

if ( ! function_exists( 'daf_rest_resolve_map_marker_loop_scope_id' ) ) {
	/**
	 * Prefer the active Archive/Machine Loop scope so map CSS matches post-card scoping.
	 *
	 * @return int >= 1
	 */
	function daf_rest_resolve_map_marker_loop_scope_id() {
		global $daf_machine_loop_class_scope_id;
		$scope_id = isset( $daf_machine_loop_class_scope_id ) ? absint( $daf_machine_loop_class_scope_id ) : 0;
		if ( $scope_id > 0 ) {
			return $scope_id;
		}
		// One fallback per request — map_all_posts runs before the loop allocates its scope.
		static $map_fallback_scope = 0;
		if ( $map_fallback_scope < 1 ) {
			$map_fallback_scope = function_exists( 'daf_allocate_frontend_loop_class_scope_id' )
				? daf_allocate_frontend_loop_class_scope_id()
				: 1;
		}
		return $map_fallback_scope;
	}
}

if ( ! function_exists( 'daf_rest_get_map_marker_layout_css' ) ) {
	/**
	 * Capture marker-layout CSS once per layout, then rewrite per pin (scope + post suffix).
	 *
	 * Avoids cleaning Divi's shared style buffer on every pin during front-end map_all_posts,
	 * which was hanging /locaties/ under load.
	 *
	 * @param int $layout_id    Divi Library layout ID.
	 * @param int $scope_id     Loop scope id.
	 * @param int $loop_item_id Post ID for `_p{id}` suffix.
	 * @return string Prepared CSS.
	 */
	function daf_rest_get_map_marker_layout_css( $layout_id, $scope_id, $loop_item_id = 0 ) {
		static $raw_by_layout = array();

		$layout_id = absint( $layout_id );
		$scope_id  = max( 1, absint( $scope_id ) );
		$loop_item_id = absint( $loop_item_id );

		if ( $layout_id < 1 ) {
			return '';
		}

		if ( ! isset( $raw_by_layout[ $layout_id ] ) ) {
			$isolated = ( defined( 'DOING_AJAX' ) && DOING_AJAX ) || ( defined( 'REST_REQUEST' ) && REST_REQUEST );
			// Nested in a page render: never clean. Isolated marker AJAX may clean.
			$raw = function_exists( 'daf_rest_consume_loop_layout_module_css' )
				? daf_rest_consume_loop_layout_module_css( $layout_id, $isolated )
				: '';
			$raw_by_layout[ $layout_id ] = is_string( $raw ) ? $raw : '';
		}

		$css = $raw_by_layout[ $layout_id ];
		if ( '' === trim( $css ) ) {
			return '';
		}

		return function_exists( 'daf_rest_prepare_map_marker_runtime_css' )
			? daf_rest_prepare_map_marker_runtime_css( $css, '', false, $scope_id, $loop_item_id )
			: $css;
	}
}

if ( ! function_exists( 'daf_rest_css_delta_after_prefix' ) ) {
	/**
	 * Return CSS appended after a previously peeked buffer snapshot.
	 *
	 * Never falls back to the full buffer — that dumps page CSS into map tooltips.
	 *
	 * @param string $before Style buffer before rendering the marker layout.
	 * @param string $after  Style buffer after rendering the marker layout.
	 * @return string
	 */
	function daf_rest_css_delta_after_prefix( $before, $after ) {
		$before = is_string( $before ) ? $before : '';
		$after  = is_string( $after ) ? $after : '';
		if ( '' === $after ) {
			return '';
		}
		if ( '' === $before ) {
			return $after;
		}
		if ( 0 === strpos( $after, $before ) ) {
			return (string) substr( $after, strlen( $before ) );
		}
		return '';
	}
}

if ( ! function_exists( 'daf_rest_extract_et_pb_class_tokens_from_html' ) ) {
	/**
	 * Collect et_pb_* class tokens from marker HTML (for CSS allow-listing).
	 *
	 * @param string $html Marker layout HTML.
	 * @return string[]
	 */
	function daf_rest_extract_et_pb_class_tokens_from_html( $html ) {
		if ( ! is_string( $html ) || '' === $html ) {
			return array();
		}
		if ( ! preg_match_all( '/\b(et_pb_[a-z0-9_]+)\b/i', $html, $matches ) ) {
			return array();
		}
		$tokens = array();
		foreach ( $matches[1] as $token ) {
			$token = strtolower( $token );
			// Skip generic / fractional width classes.
			if ( in_array( $token, array( 'et_pb_section', 'et_pb_row', 'et_pb_column', 'et_pb_module', 'et_pb_css_mix_blend_mode_passthrough', 'et_pb_equal_columns', 'et_pb_gutters3', 'et_section_regular', 'et_pb_module_inner' ), true ) ) {
				continue;
			}
			if ( preg_match( '/^et_pb_column_\d+_\d+$/', $token ) ) {
				continue;
			}
			$tokens[ $token ] = true;
		}
		return array_keys( $tokens );
	}
}

if ( ! function_exists( 'daf_rest_filter_css_to_html_class_tokens' ) ) {
	/**
	 * Keep only CSS rules whose selectors reference a class present in the marker HTML.
	 *
	 * Prevents page hero / filter / search styles from being rewritten onto tooltip
	 * section_0 / row_0 tokens and blowing up the infowindow.
	 *
	 * @param string   $css    CSS fragment.
	 * @param string[] $tokens Allowed et_pb_* class tokens from the marker HTML.
	 * @return string
	 */
	function daf_rest_filter_css_to_html_class_tokens( $css, $tokens ) {
		if ( ! is_string( $css ) || '' === trim( $css ) || empty( $tokens ) || ! is_array( $tokens ) ) {
			return '';
		}

		$allowed = array();
		foreach ( $tokens as $token ) {
			$token = strtolower( (string) $token );
			if ( '' !== $token ) {
				$allowed[ $token ] = true;
			}
		}
		if ( empty( $allowed ) ) {
			return '';
		}

		$kept = array();
		$offset = 0;
		$length = strlen( $css );

		while ( $offset < $length ) {
			if ( ! preg_match( '/@media[^{]+\{/', $css, $media_open, PREG_OFFSET_CAPTURE, $offset ) ) {
				$chunk = substr( $css, $offset );
				$kept_chunk = daf_rest_filter_css_rule_list_to_tokens( $chunk, $allowed );
				if ( '' !== trim( $kept_chunk ) ) {
					$kept[] = $kept_chunk;
				}
				break;
			}

			$media_pos = (int) $media_open[0][1];
			if ( $media_pos > $offset ) {
				$before = substr( $css, $offset, $media_pos - $offset );
				$kept_before = daf_rest_filter_css_rule_list_to_tokens( $before, $allowed );
				if ( '' !== trim( $kept_before ) ) {
					$kept[] = $kept_before;
				}
			}

			$open_end = $media_pos + strlen( $media_open[0][0] );
			$depth    = 1;
			$i        = $open_end;
			while ( $i < $length && $depth > 0 ) {
				$ch = $css[ $i ];
				if ( '{' === $ch ) {
					$depth++;
				} elseif ( '}' === $ch ) {
					$depth--;
				}
				$i++;
			}

			$media_header = rtrim( substr( $css, $media_pos, $open_end - $media_pos ) );
			$media_body   = substr( $css, $open_end, max( 0, $i - $open_end - 1 ) );
			$kept_body    = daf_rest_filter_css_rule_list_to_tokens( $media_body, $allowed );
			if ( '' !== trim( $kept_body ) ) {
				$kept[] = $media_header . $kept_body . '}';
			}
			$offset = $i;
		}

		return trim( implode( "\n", $kept ) );
	}
}

if ( ! function_exists( 'daf_rest_filter_css_rule_list_to_tokens' ) ) {
	/**
	 * @param string $css     CSS without outer @media wrapper (may contain nested rules).
	 * @param array  $allowed Map of allowed lowercase class tokens => true.
	 * @return string
	 */
	function daf_rest_filter_css_rule_list_to_tokens( $css, $allowed ) {
		if ( ! is_string( $css ) || '' === trim( $css ) || empty( $allowed ) ) {
			return '';
		}

		$kept = array();
		if ( ! preg_match_all( '/([^{]+)\{([^{}]*)\}/s', $css, $matches, PREG_SET_ORDER ) ) {
			return '';
		}

		foreach ( $matches as $match ) {
			$selector = trim( $match[1] );
			if ( '' === $selector || 0 === strpos( $selector, '@' ) ) {
				continue;
			}
			if ( ! preg_match_all( '/\.(et_pb_[a-z0-9_]+)\b/i', $selector, $sel_classes ) ) {
				continue;
			}
			$keep = false;
			foreach ( $sel_classes[1] as $class ) {
				if ( isset( $allowed[ strtolower( $class ) ] ) ) {
					$keep = true;
					break;
				}
			}
			if ( $keep ) {
				$kept[] = $match[0];
			}
		}

		return implode( "\n", $kept );
	}
}

if ( ! function_exists( 'daf_rest_scope_map_marker_structural_tokens' ) ) {
	/**
	 * Scope section/row/column index tokens to et_pb_df_ml_* for map tooltips.
	 *
	 * @param string $content HTML or CSS fragment.
	 * @return string
	 */
	function daf_rest_scope_map_marker_structural_tokens( $content ) {
		if ( ! is_string( $content ) || '' === $content ) {
			return $content;
		}

		$content = preg_replace( '/(?<![0-9A-Za-z_])et_pb_row_inner_(\d+)(?![0-9A-Za-z_])/', 'et_pb_df_ml_row_inner_$1', $content );
		$content = preg_replace( '/(?<![0-9A-Za-z_])et_pb_row_(\d+)(?![0-9A-Za-z_])/', 'et_pb_df_ml_row_$1', $content );
		$content = preg_replace( '/(?<![0-9A-Za-z_])et_pb_section_(\d+)(?![0-9A-Za-z_])/', 'et_pb_df_ml_section_$1', $content );
		$content = preg_replace( '/(?<![0-9A-Za-z_])et_pb_column_(\d+)(?![0-9_])/', 'et_pb_df_ml_column_$1', $content );

		return $content;
	}
}

if ( ! function_exists( 'daf_rest_prepare_map_marker_runtime_css' ) ) {
	/**
	 * Prepare map marker CSS using the same Archive Loop selector rewrite as custom loop cards.
	 *
	 * @param string $css          Raw CSS from Style::render / ET_Builder_Element::get_style().
	 * @param string $html         Unused (kept for call-site compatibility).
	 * @param bool   $align_unused Unused (kept for call-site compatibility).
	 * @param int    $scope_id     Per-render scope id (allocates when 0).
	 * @param int    $loop_item_id Post ID for `_p{id}` suffix.
	 * @return string
	 */
	function daf_rest_prepare_map_marker_runtime_css( $css, $html = '', $align_unused = false, $scope_id = 0, $loop_item_id = 0 ) {
		unset( $html, $align_unused );
		if ( ! is_string( $css ) || '' === trim( $css ) ) {
			return '';
		}

		$scope_id = $scope_id > 0
			? max( 1, absint( $scope_id ) )
			: ( function_exists( 'daf_allocate_frontend_loop_class_scope_id' ) ? daf_allocate_frontend_loop_class_scope_id() : 1 );
		$loop_item_id = absint( $loop_item_id );

		if ( function_exists( 'daf_rest_rewrite_ajax_loop_runtime_css_selectors' ) ) {
			$css = daf_rest_rewrite_ajax_loop_runtime_css_selectors( $css, $scope_id, $loop_item_id );
		}

		if ( function_exists( 'daf_rest_boost_structural_section_row_selector_specificity' ) ) {
			$css = daf_rest_boost_structural_section_row_selector_specificity( $css );
		}

		if ( function_exists( 'daf_divi4_ajax_filter_normalize_runtime_css_for_frontend' ) ) {
			$css = daf_divi4_ajax_filter_normalize_runtime_css_for_frontend( $css );
		}

		if ( function_exists( 'daf_rest_duplicate_et_db_builder_prefix_for_structural_scoped_selectors' ) ) {
			$css = daf_rest_duplicate_et_db_builder_prefix_for_structural_scoped_selectors( $css );
		}

		if ( function_exists( 'daf_rest_boost_scoped_module_selector_specificity' ) ) {
			$css = daf_rest_boost_scoped_module_selector_specificity( $css );
		}

		if ( function_exists( 'daf_rest_duplicate_infowindow_prefix_for_bare_structural_selectors' ) ) {
			$css = daf_rest_duplicate_infowindow_prefix_for_bare_structural_selectors( $css );
		}

		return is_string( $css ) ? $css : '';
	}
}

if ( ! function_exists( 'daf_rest_append_map_marker_inline_styles' ) ) {
	/**
	 * Append prepared inline styles to map marker / infowindow HTML.
	 *
	 * Uses the same hidden wrap as Archive Loop custom layouts so tooltip CSS (including
	 * row/section padding) travels with the marker HTML.
	 *
	 * @param string $html Rendered layout HTML.
	 * @param string $css  Prepared CSS.
	 * @return string
	 */
	function daf_rest_append_map_marker_inline_styles( $html, $css ) {
		if ( ! is_string( $html ) || '' === $html || ! is_string( $css ) || '' === trim( $css ) ) {
			return $html;
		}

		$escaped = function_exists( 'divi_ajax_filter_esc_previously' ) ? divi_ajax_filter_esc_previously( $css ) : esc_html( $css );
		$open    = function_exists( 'daf_loop_inner_style_open_tag' )
			? daf_loop_inner_style_open_tag( 'dmach_ajax_inner_styles dmach_map_modal_inner_styles' )
			: '<div class="dmach_ajax_loop_styles_wrap" style="display:none!important" aria-hidden="true" hidden><style type="text/css" class="dmach_ajax_inner_styles dmach_map_modal_inner_styles">';
		$close   = function_exists( 'daf_loop_inner_style_close_tag' )
			? daf_loop_inner_style_close_tag()
			: '</style></div>';

		return $open . $escaped . $close . $html;
	}
}

if ( ! function_exists( 'daf_rest_rewrite_map_marker_layout_html_classes' ) ) {
	/**
	 * Scope map marker HTML with the same df_ajax_filter rewrite as Archive Loop cards.
	 *
	 * @param string $html         Layout HTML fragment.
	 * @param int    $scope_id     Per-render scope id (allocates when 0).
	 * @param int    $loop_item_id Post ID for `_p{id}` suffix.
	 * @return string
	 */
	function daf_rest_rewrite_map_marker_layout_html_classes( $html, $scope_id = 0, $loop_item_id = 0 ) {
		if ( ! is_string( $html ) || '' === $html ) {
			return $html;
		}

		$scope_id = $scope_id > 0
			? max( 1, absint( $scope_id ) )
			: ( function_exists( 'daf_allocate_frontend_loop_class_scope_id' ) ? daf_allocate_frontend_loop_class_scope_id() : 1 );

		if ( function_exists( 'daf_machine_loop_rewrite_custom_layout_html' ) ) {
			return daf_machine_loop_rewrite_custom_layout_html( $html, $scope_id, absint( $loop_item_id ) );
		}
		if ( function_exists( 'daf_rest_rewrite_ajax_loop_html_classes' ) ) {
			return daf_rest_rewrite_ajax_loop_html_classes( $html, $scope_id, absint( $loop_item_id ) );
		}

		return $html;
	}
}

if ( ! function_exists( 'daf_rest_apply_map_marker_infowindow_style_tweaks' ) ) {
	/**
	 * Map-only post-process on Archive Loop custom-layout HTML: mark tooltip styles and
	 * duplicate structural selectors under .infowindow (outside #et-boc).
	 *
	 * @param string $html HTML from archive-loop-style marker finalize.
	 * @return string
	 */
	function daf_rest_apply_map_marker_infowindow_style_tweaks( $html ) {
		if ( ! is_string( $html ) || '' === $html ) {
			return is_string( $html ) ? $html : '';
		}

		if ( false === strpos( $html, 'dmach_map_modal_inner_styles' ) && false !== strpos( $html, 'dmach_ajax_inner_styles' ) ) {
			$with_class = preg_replace(
				'/(class=")([^"]*\bdmach_ajax_inner_styles\b)([^"]*")/',
				'$1$2 dmach_map_modal_inner_styles$3',
				$html,
				1
			);
			if ( is_string( $with_class ) ) {
				$html = $with_class;
			}
		}

		if ( ! function_exists( 'daf_rest_duplicate_infowindow_prefix_for_bare_structural_selectors' ) ) {
			return $html;
		}

		$tweaked = preg_replace_callback(
			'/(<style\b[^>]*\bdmach_ajax_inner_styles\b[^>]*>)(.*?)(<\/style>)/is',
			static function ( $matches ) {
				$css = daf_rest_duplicate_infowindow_prefix_for_bare_structural_selectors( $matches[2] );
				return $matches[1] . $css . $matches[3];
			},
			$html
		);

		return is_string( $tweaked ) ? $tweaked : $html;
	}
}

if ( ! function_exists( 'daf_rest_finalize_map_marker_infoview_html' ) ) {
	/**
	 * Apply the same Archive Loop class/CSS isolation as post cards, then map infowindow twins.
	 *
	 * @param string $html          Rendered marker layout HTML.
	 * @param int    $layout_id     Divi Library layout ID (for layout-key style capture).
	 * @param string $raw_delta_css Optional raw CSS already captured for this render.
	 * @param bool   $align_unused  Unused (kept for call-site compatibility).
	 * @param int    $loop_item_id  Post ID for `_p{id}` suffix.
	 * @param int    $scope_id      Shared scope for HTML+CSS rewrite (resolves when 0).
	 * @return string
	 */
	function daf_rest_finalize_map_marker_infoview_html( $html, $layout_id = 0, $raw_delta_css = '', $align_unused = false, $loop_item_id = 0, $scope_id = 0 ) {
		unset( $align_unused );
		if ( ! is_string( $html ) || '' === $html ) {
			return is_string( $html ) ? $html : '';
		}

		// Already finalized with inline Archive Loop styles — only map IW tweaks remain.
		if ( false !== strpos( $html, 'dmach_ajax_inner_styles' ) && false !== strpos( $html, 'et_pb_df_ajax_filter_' ) ) {
			return function_exists( 'daf_rest_apply_map_marker_infowindow_style_tweaks' )
				? daf_rest_apply_map_marker_infowindow_style_tweaks( $html )
				: $html;
		}

		$layout_id    = absint( $layout_id );
		$scope_id     = $scope_id > 0
			? max( 1, absint( $scope_id ) )
			: ( function_exists( 'daf_rest_resolve_map_marker_loop_scope_id' ) ? daf_rest_resolve_map_marker_loop_scope_id() : 1 );
		$loop_item_id = absint( $loop_item_id );

		if ( function_exists( 'daf_rest_rewrite_map_marker_layout_html_classes' ) ) {
			$html = daf_rest_rewrite_map_marker_layout_html_classes( $html, $scope_id, $loop_item_id );
		}

		$css = '';
		if ( is_string( $raw_delta_css ) && '' !== trim( $raw_delta_css ) ) {
			$css = function_exists( 'daf_rest_prepare_map_marker_runtime_css' )
				? daf_rest_prepare_map_marker_runtime_css( $raw_delta_css, '', false, $scope_id, $loop_item_id )
				: $raw_delta_css;
		}

		// Cached per-layout capture (no buffer clean on FE) — same selectors as post cards, safe for many pins.
		if ( '' === trim( (string) $css ) && function_exists( 'daf_rest_get_map_marker_layout_css' ) ) {
			$css = daf_rest_get_map_marker_layout_css( $layout_id, $scope_id, $loop_item_id );
		}

		if ( function_exists( 'daf_rest_append_map_marker_inline_styles' ) ) {
			$html = daf_rest_append_map_marker_inline_styles( $html, $css );
		}

		return function_exists( 'daf_rest_apply_map_marker_infowindow_style_tweaks' )
			? daf_rest_apply_map_marker_infowindow_style_tweaks( $html )
			: $html;
	}
}

if ( ! function_exists( 'daf_rest_render_map_marker_infoview_for_post' ) ) {
	/**
	 * Render a map marker layout like an Archive Loop post card (same CSS capture + df_ajax_filter scope).
	 *
	 * Difference vs post cards: styles travel inline inside the InfoWindow (map HTML is not in #et-boc),
	 * with .infowindow selector twins for row/section spacing.
	 *
	 * @param int $layout_id Divi Library layout ID.
	 * @param int $post_id   Context post ID.
	 * @return string
	 */
	function daf_rest_render_map_marker_infoview_for_post( $layout_id, $post_id = 0 ) {
		$layout_id = absint( $layout_id );
		$post_id   = absint( $post_id );
		if ( $layout_id < 1 ) {
			return '';
		}

		if ( function_exists( 'daf_rest_bootstrap_divi_builder' ) ) {
			daf_rest_bootstrap_divi_builder( array( 'layout_id' => $layout_id ) );
		}

		$scope_id = function_exists( 'daf_rest_resolve_map_marker_loop_scope_id' )
			? daf_rest_resolve_map_marker_loop_scope_id()
			: 1;

		// Reuse the active loop scope id when present. Do not force current_in_archive_loop during
		// map_all_posts (before the main loop) — that rewrote page module CSS mid-render and hung the page.
		$saved_scope = isset( $GLOBALS['daf_machine_loop_class_scope_id'] ) ? (int) $GLOBALS['daf_machine_loop_class_scope_id'] : 0;
		$GLOBALS['daf_machine_loop_class_scope_id'] = $scope_id;

		try {
			$html = function_exists( 'daf_rest_render_divi_layout' )
				? daf_rest_render_divi_layout( $layout_id, $post_id > 0 ? $post_id : null )
				: do_shortcode( get_post_field( 'post_content', $layout_id ) );
		} finally {
			$GLOBALS['daf_machine_loop_class_scope_id'] = $saved_scope;
		}

		return function_exists( 'daf_rest_finalize_map_marker_infoview_html' )
			? daf_rest_finalize_map_marker_infoview_html( $html, $layout_id, '', false, $post_id, $scope_id )
			: ( is_string( $html ) ? $html : '' );
	}
}

/**
 * Collect debug diagnostics for D5/D4 module CSS specificity boost in REST responses.
 *
 * Enable with filter/load-more REST `debug=1` or `daf_debug=1` (admin). Helps confirm updated
 * PHP is running (file mtime marker) and whether `body #page-container .de_ajax_filter_*` rules
 * were emitted into css_output.
 *
 * @param string $css_before CSS immediately before daf_rest_boost_scoped_module_selector_specificity().
 * @param string $css_after  CSS immediately after the boost pass.
 * @param array  $context    Optional context (endpoint, runtime_css_len, etc.).
 * @return array
 */
if ( ! function_exists( 'daf_rest_collect_css_module_boost_debug' ) ) {
	function daf_rest_collect_css_module_boost_debug( $css_before, $css_after, $context = array() ) {
		$css_before = is_string( $css_before ) ? $css_before : '';
		$css_after  = is_string( $css_after ) ? $css_after : '';

		$truncate_rule = static function ( $rule, $max = 220 ) {
			$rule = preg_replace( '/\s+/', ' ', trim( (string) $rule ) );
			if ( strlen( $rule ) <= $max ) {
				return $rule;
			}
			return substr( $rule, 0, $max ) . '…';
		};

		$extract_rule_snippets = static function ( $css, $selector_pattern, $limit = 5 ) use ( $truncate_rule ) {
			$snippets = array();
			if ( ! is_string( $css ) || '' === $css || $limit < 1 ) {
				return $snippets;
			}

			if ( preg_match_all( '/[^@{}]*?' . $selector_pattern . '[^@{}]*?\{[^}]*\}/', $css, $matches ) ) {
				foreach ( $matches[0] as $rule ) {
					$snippets[] = $truncate_rule( $rule );
					if ( count( $snippets ) >= $limit ) {
						break;
					}
				}
			}

			return $snippets;
		};

		$de_token              = '\.de_ajax_filter_[a-z0-9_]+';
		$bare_de_count         = 0;
		$boosted_de_count      = 0;
		$bare_de_samples       = array();
		$boosted_de_samples    = array();

		if ( preg_match_all( '/(?<!body #page-container )' . $de_token . '/i', $css_after, $bare_matches ) ) {
			$bare_de_count = count( $bare_matches[0] );
		}
		if ( preg_match_all( '/body #page-container ' . $de_token . '/i', $css_after, $boosted_matches ) ) {
			$boosted_de_count = count( $boosted_matches[0] );
		}

		$bare_de_samples    = $extract_rule_snippets( $css_after, '(?<!body #page-container )' . $de_token . '[^@{}]*', 5 );
		$boosted_de_samples = $extract_rule_snippets( $css_after, 'body #page-container ' . $de_token . '[^@{}]*', 5 );

		$utilities_file = __FILE__;
		$file_mtime     = file_exists( $utilities_file ) ? (int) filemtime( $utilities_file ) : 0;

		$debug = array(
			'_marker'                              => 'daf-d5-css-boost-debug-v1',
			'boost_function_exists'                => function_exists( 'daf_rest_boost_scoped_module_selector_specificity' ),
			'rest_utilities_file'                  => basename( $utilities_file ),
			'rest_utilities_file_mtime'            => $file_mtime,
			'rest_utilities_file_mtime_iso'        => $file_mtime ? gmdate( 'c', $file_mtime ) : '',
			'css_len_before_boost'                 => strlen( $css_before ),
			'css_len_after_boost'                  => strlen( $css_after ),
			'css_len_delta'                        => strlen( $css_after ) - strlen( $css_before ),
			'de_ajax_filter_token_count'           => $bare_de_count,
			'page_container_de_ajax_filter_count'  => $boosted_de_count,
			'has_de_title_module_rule'             => (bool) preg_match( '/\.de_title_module/i', $css_after ),
			'sample_de_ajax_filter_rules'          => $bare_de_samples,
			'sample_page_container_de_rules'       => $boosted_de_samples,
			'css_output_tail'                      => $truncate_rule( substr( $css_after, -600 ), 600 ),
		);

		if ( is_array( $context ) && ! empty( $context ) ) {
			$debug['context'] = $context;
		}

		return $debug;
	}
}

/**
 * Prefix Divi section/row/column index classes in AJAX filter/load-more HTML or CSS.
 *
 * SUP-24035: structural column/row/section are skipped in the broad module rewrite; this pass
 * renames et_pb_section_{n}, et_pb_row_{n}, et_pb_row_inner_{n}, and single-index et_pb_column_{n}
 * per loop scope. Fractional width classes (et_pb_column_4_4, et_pb_column_1_2, …) are unchanged.
 *
 * @param string $content  HTML or CSS fragment.
 * @param int    $scope_id      Per-loop scope id from client; not WP paged.
 * @param int    $loop_item_id  Optional. Loop post ID for per-item `_p{id}` suffix.
 * @param bool   $allow_item_suffix_fallback When false, no per-post `_p{id}` suffix is applied.
 * @return string
 */
if ( ! function_exists( 'daf_loadmore_scope_divi_section_row_tokens' ) ) {
	function daf_loadmore_scope_divi_section_row_tokens( $content, $scope_id, $loop_item_id = 0, $allow_item_suffix_fallback = true ) {
		if ( ! is_string( $content ) || $content === '' ) {
			return $content;
		}
		$scope_id = absint( $scope_id );
		if ( $scope_id < 1 ) {
			return $content;
		}

		$item_suffix = function_exists( 'daf_get_loop_item_class_suffix' )
			? daf_get_loop_item_class_suffix( $loop_item_id, $allow_item_suffix_fallback )
			: '';

		// Theme Builder loop layouts use et_pb_section_1_tb_body (index + _tb_*), not et_pb_section_1 alone.
		// Per-post `_p{id}` is appended once at the end via daf_append_loop_item_suffix_to_scoped_tokens().
		$content = preg_replace( '/(?<![0-9A-Za-z_])et_pb_row_inner_(\d+)_tb_(body|footer|header)\b/', 'et_pb_df_ajax_filter_row_inner' . $scope_id . '_$1_tb_$2', $content );
		$content = preg_replace( '/(?<![0-9A-Za-z_])et_pb_row_(\d+)_tb_(body|footer|header)\b/', 'et_pb_df_ajax_filter_row' . $scope_id . '_$1_tb_$2', $content );
		$content = preg_replace( '/(?<![0-9A-Za-z_])et_pb_section_(\d+)_tb_(body|footer|header)\b/', 'et_pb_df_ajax_filter_section' . $scope_id . '_$1_tb_$2', $content );
		$content = preg_replace( '/(?<![0-9A-Za-z_])et_pb_column_(\d+)_tb_(body|footer|header)\b/', 'et_pb_df_ajax_filter_column' . $scope_id . '_$1_tb_$2', $content );

		$content = preg_replace( '/(?<![0-9A-Za-z_])et_pb_row_inner_(\d+)(?![0-9A-Za-z_])/', 'et_pb_df_ajax_filter_row_inner' . $scope_id . '_$1' . $item_suffix, $content );
		$content = preg_replace( '/(?<![0-9A-Za-z_])et_pb_row_(\d+)(?![0-9A-Za-z_])/', 'et_pb_df_ajax_filter_row' . $scope_id . '_$1' . $item_suffix, $content );
		$content = preg_replace( '/(?<![0-9A-Za-z_])et_pb_section_(\d+)(?![0-9A-Za-z_])/', 'et_pb_df_ajax_filter_section' . $scope_id . '_$1' . $item_suffix, $content );
		// Column index token only (not et_pb_column_4_4 / et_pb_column_1_2): next char after digits must not be "_" or another digit.
		$content = preg_replace( '/(?<![0-9A-Za-z_])et_pb_column_(\d+)(?![0-9_])/', 'et_pb_df_ajax_filter_column' . $scope_id . '_$1' . $item_suffix, $content );

		if ( $item_suffix !== '' && function_exists( 'daf_append_loop_item_suffix_to_scoped_tokens' ) ) {
			$content = daf_append_loop_item_suffix_to_scoped_tokens( $content, $loop_item_id );
		}

		return $content;
	}
}

/**
 * Strip Divi builder wrapper prefixes from runtime CSS before scoping/boosting.
 *
 * Per-post custom loop layout styles (Style::render / get_style) often repeat generic
 * `.et-db #et-boc .et-l .et_pb_section` rules. Those become high-specificity
 * `body #page-container .et_pb_df_ajax_filter_section*_*.et_pb_section` after boost+normalize
 * and override theme padding such as `.et-db #et-boc .et-l .et_pb_section { padding: 54px 0; }`.
 * Archive loop `css_output` already used this strip; custom loop `$daf_runtime_css` did not.
 *
 * @param string $css CSS fragment.
 * @return string
 */
if ( ! function_exists( 'daf_rest_strip_et_builder_wrapper_prefixes_from_css' ) ) {
	function daf_rest_strip_et_builder_wrapper_prefixes_from_css( $css ) {
		if ( ! is_string( $css ) || '' === $css ) {
			return $css;
		}

		$css = str_replace( 'body.et-db #page-container #et-boc .et-l .et_pb_section ', '', $css );
		$css = str_replace( 'body.woocommerce.et-db #et-boc .et-l ', '', $css );
		$css = str_replace( 'body.et-db #page-container #et-boc .et-l ', '', $css );
		$css = str_replace( 'body #page-container .et_pb_section ', '', $css );
		$css = str_replace( '.et-db #et-boc .et-l .et_pb_section ', '', $css );
		$css = str_replace( '.et-db #et-boc .et-l ', '', $css );

		return $css;
	}
}

/**
 * Rewrite Divi Theme Builder / VB wrapper chains in Ajax Filter runtime CSS for the front end.
 *
 * Divi often emits `body.et-db #et-boc .et-l …` (with or without `#page-container`); filtered and
 * load-more markup is injected under `#page-container` outside `#et-boc .et-l`, so those rules miss.
 * Maps those prefixes to `body #page-container ` and collapses accidental doubles after merges.
 *
 * Use on the final merged CSS string (after df_ajax_filter / df_ml class rewrites) in Divi 4 filter,
 * load more, map marker, etc. REST filter handlers should call this on `css_output` the same way.
 * Does not remove boosted structural rules — pair with `daf_rest_strip_et_builder_wrapper_prefixes_from_css()`
 * on per-post custom loop CSS before merge.
 *
 * @param string $css CSS fragment.
 * @return string
 */
if ( ! function_exists( 'daf_divi4_ajax_filter_normalize_runtime_css_for_frontend' ) ) {
	function daf_divi4_ajax_filter_normalize_runtime_css_for_frontend( $css ) {
		if ( ! is_string( $css ) || '' === $css ) {
			return $css;
		}

		$replacements = array(
			'body.et-db #page-container #et-boc .et-l .et_pb_section ' => 'body #page-container ',
			'body.et-db #page-container #et-boc .et-l '            => 'body #page-container ',
			'body.woocommerce.et-db #et-boc .et-l '                 => 'body #page-container ',
			'body.et-db #et-boc .et-l .et_pb_section '              => 'body #page-container ',
			'body.et-db #et-boc .et-l '                             => 'body #page-container ',
			'.et-db #et-boc .et-l .et_pb_section '                  => 'body #page-container ',
			'.et-db #et-boc .et-l '                                  => 'body #page-container ',
		);

		foreach ( $replacements as $from => $to ) {
			$css = str_replace( $from, $to, $css );
		}

		for ( $i = 0; $i < 12; $i++ ) {
			$next = str_replace( 'body #page-container body #page-container ', 'body #page-container ', $css );
			$next = str_replace( 'body #page-container body.et-db #et-boc .et-l ', 'body #page-container ', $next );
			if ( $next === $css ) {
				break;
			}
			$css = $next;
		}

		return $css;
	}
}

if ( ! function_exists( 'daf_rest_force_builder_prefix_on_scoped_structural_css' ) ) {
	/**
	 * Force `.et-db #et-boc .et-l` onto scoped section/row/column selectors.
	 *
	 * This matches the working Divi 4 filter AJAX css_output approach. After
	 * `daf_divi4_ajax_filter_normalize_runtime_css_for_frontend()` remaps builder
	 * prefixes to `body #page-container`, theme rules like
	 * `.et-db #et-boc .et-l .et_pb_section { padding: 54px 0 }` beat bare/page-container
	 * scoped tokens. Re-prefix structural selectors so loop layout padding (e.g. 0) wins.
	 *
	 * @param string $css CSS after rewrite/normalize.
	 * @return string
	 */
	function daf_rest_force_builder_prefix_on_scoped_structural_css( $css ) {
		if ( ! is_string( $css ) || '' === $css ) {
			return $css;
		}

		$builder = '.et-db #et-boc .et-l ';
		$token   = '\.et_pb_df_ajax_filter_(?:row_inner|row|section|column)\d+';

		return preg_replace_callback(
			'/(^|[\{\}])(\s*)([^@{}]+?)(\s*\{)/',
			static function ( $matches ) use ( $builder, $token ) {
				$blob  = $matches[3];
				$parts = preg_split( '/\s*,\s*/', $blob );
				if ( ! is_array( $parts ) ) {
					return $matches[0];
				}

				$out = array();
				foreach ( $parts as $part ) {
					$part = trim( $part );
					if ( '' === $part ) {
						continue;
					}

					if ( ! preg_match( '/' . $token . '/', $part ) ) {
						$out[] = $part;
						continue;
					}

					// Strip known runtime prefixes so we never stack them.
					$bare = $part;
					if ( function_exists( 'daf_rest_strip_ajax_filter_runtime_selector_prefix' ) ) {
						$bare = daf_rest_strip_ajax_filter_runtime_selector_prefix( $bare );
					} else {
						$bare = preg_replace(
							'/^(?:body\.et-db #page-container #et-boc \.et-l |body\.et-db #et-boc \.et-l |body #page-container |\.et-db #et-boc \.et-l )+/',
							'',
							$bare
						);
					}
					$bare = trim( (string) $bare );
					if ( '' === $bare ) {
						$out[] = $part;
						continue;
					}

					// Builder-prefixed twin (beats theme section padding) + bare twin.
					$prefixed = $builder . $bare;
					$out[]    = $prefixed;
					if ( $bare !== $prefixed ) {
						$out[] = $bare;
					}
				}

				return $matches[1] . $matches[2] . implode( ', ', $out ) . $matches[4];
			},
			$css
		);
	}
}

/**
 * Strip AJAX runtime selector prefixes down to the scoped structural class token.
 *
 * @param string $selector Single selector.
 * @return string
 */
if ( ! function_exists( 'daf_rest_strip_ajax_filter_runtime_selector_prefix' ) ) {
	function daf_rest_strip_ajax_filter_runtime_selector_prefix( $selector ) {
		$selector = trim( (string) $selector );
		if ( '' === $selector ) {
			return $selector;
		}

		$patterns = array(
			'/^body\.et_pb_pagebuilder_layout[^\s]* #page-container #et-boc \.et-l /',
			'/^body\.et_pb_pagebuilder_layout[^\s]*\.et_full_width_page #page-container /',
			'/^body\.et_pb_pagebuilder_layout[^\s]* #page-container /',
			'/^body\.et-db #page-container #et-boc \.et-l /',
			'/^body\.et-db #et-boc \.et-l /',
			'/^body #page-container /',
			'/^\.et-db #et-boc \.et-l /',
		);

		for ( $i = 0; $i < 8; $i++ ) {
			$before = $selector;
			foreach ( $patterns as $pattern ) {
				$selector = preg_replace( $pattern, '', $selector );
			}
			$selector = trim( $selector );
			if ( $selector === $before ) {
				break;
			}
		}

		return $selector;
	}
}

/**
 * Duplicate scoped section/row/column selectors with `.et-db #et-boc .et-l` for REST CSS.
 *
 * After `daf_divi4_ajax_filter_normalize_runtime_css_for_frontend()`, structural rules are rewritten
 * to `body #page-container .et_pb_df_ajax_filter_*`, which ties theme `.et-db #et-boc .et-l .et_pb_section`
 * on specificity. Filtered loop markup still lives under `#et-boc .et-l`, so each scoped structural
 * selector becomes `.et-db #et-boc .et-l .et_pb_df_ajax_filter_*` plus the bare scoped twin (no
 * `body #page-container`). Module rules keep `body #page-container` from normalize.
 *
 * @param string $css CSS fragment.
 * @return string
 */
if ( ! function_exists( 'daf_rest_duplicate_et_db_builder_prefix_for_structural_scoped_selectors' ) ) {
	function daf_rest_duplicate_et_db_builder_prefix_for_structural_scoped_selectors( $css ) {
		if ( ! is_string( $css ) || '' === $css ) {
			return $css;
		}

		$builder = '.et-db #et-boc .et-l ';
		// Scoped structural token (section/row/column). Allow Divi's common trailing compounds
		// (`.et_pb_section`, `.et_section_regular`, `:hover`, etc.) — exact-token-only matching left
		// padding:0 rules unprefixed so theme `.et-db #et-boc .et-l .et_pb_section { padding: 54px 0 }` won.
		$scoped_token  = '\.et_pb_df_ajax_filter_(?:row_inner|row|section|column)\d+_\d+(?:_tb_(?:body|footer|header))?(?:_p\d+)?';
		$scoped_struct = $scoped_token . '(?:(?:\.[A-Za-z0-9_-]+|::{0,2}[A-Za-z0-9_-]+(?:\([^)]*\))?|\[[^\]]+\])*)';
		$runtime_prefix = '(?:(?:body\.et-db #page-container #et-boc \.et-l |body\.et-db #et-boc \.et-l |body #page-container |\.et-db #et-boc \.et-l )+)';
		$sel_token      = '(?:' . $runtime_prefix . ')?' . $scoped_struct;
		$list_token     = '(?:(?:' . $sel_token . '\s*,\s*)*' . $sel_token . ')';

		$is_scoped_structural_bare = static function ( $bare ) use ( $scoped_token ) {
			$bare = trim( (string) $bare );
			if ( '' === $bare ) {
				return false;
			}
			// Must start with the scoped structural class; trailing compounds/pseudos are fine.
			// Reject descendant/combinator selectors (space, >, +, ~) after the subject.
			if ( ! preg_match( '/^' . $scoped_token . '/', $bare ) ) {
				return false;
			}
			if ( preg_match( '/^' . $scoped_token . '[^\s]*[\s>+~]/', $bare ) ) {
				return false;
			}
			return true;
		};

		$duplicate_selector = static function ( $selector ) use ( $builder, $is_scoped_structural_bare ) {
			$selector = trim( (string) $selector );
			if ( '' === $selector ) {
				return $selector;
			}

			$bare = function_exists( 'daf_rest_strip_ajax_filter_runtime_selector_prefix' )
				? daf_rest_strip_ajax_filter_runtime_selector_prefix( $selector )
				: $selector;

			if ( ! $is_scoped_structural_bare( $bare ) ) {
				return $selector;
			}

			// Always emit builder + bare twins. Previously, already-prefixed selectors
			// returned as-is and section card CSS (radius/shadow/padding) never got a bare
			// twin — so load-more/filter cards missed styles outside `#et-boc .et-l`.
			$pair = $builder . $bare . ', ' . $bare;
			if ( $selector === $pair || $selector === ( $bare . ', ' . $bare ) ) {
				return $selector;
			}

			return $pair;
		};

		$expand_rule_selectors = static function ( $selector_blob ) use ( $duplicate_selector, $is_scoped_structural_bare ) {
			$parts = preg_split( '/\s*,\s*/', trim( $selector_blob ) );
			if ( ! is_array( $parts ) ) {
				return $selector_blob;
			}

			$expanded  = array();
			$seen_bare = array();
			foreach ( $parts as $part ) {
				$part = trim( $part );
				if ( '' === $part ) {
					continue;
				}

				$bare = function_exists( 'daf_rest_strip_ajax_filter_runtime_selector_prefix' )
					? daf_rest_strip_ajax_filter_runtime_selector_prefix( $part )
					: $part;

				if ( $is_scoped_structural_bare( $bare ) ) {
					if ( isset( $seen_bare[ $bare ] ) ) {
						continue;
					}
					$seen_bare[ $bare ] = true;
				}

				$expanded[] = $duplicate_selector( $part );
			}

			return implode( ', ', $expanded );
		};

		// Expand full comma-separated selector lists before `{` (including inside @media blocks).
		$css = preg_replace_callback(
			'/(^|[\{\}])(\s*)(' . $list_token . ')(\s*\{)/',
			static function ( $m ) use ( $expand_rule_selectors ) {
				return $m[1] . $m[2] . $expand_rule_selectors( $m[3] ) . $m[4];
			},
			$css
		);

		// Divi row width rules mix bare scoped tokens with body.et_pb_pagebuilder_layout chains; expand each part.
		$css = preg_replace_callback(
			'/(^|[\{\}])(\s*)([^@{}]*' . $scoped_token . '[^@{}]*?)(\s*\{)/',
			static function ( $m ) use ( $expand_rule_selectors ) {
				return $m[1] . $m[2] . $expand_rule_selectors( $m[3] ) . $m[4];
			},
			$css
		);

		// Safety net: structural scoped tokens must not keep `body #page-container` (normalize is for modules).
		$css = preg_replace(
			'/body #page-container (' . $scoped_struct . ')/',
			'$1',
			$css
		);
		$css = preg_replace(
			'/\.et-db #et-boc \.et-l body #page-container (' . $scoped_struct . ')/',
			'.et-db #et-boc .et-l $1',
			$css
		);

		return $css;
	}
}

/**
 * Resolve per-loop CSS/HTML class namespace from filter or load-more REST request.
 *
 * Client may send `daf_filter_scope_id` (filter) or `daf_loadmore_scope_id` (load more / shared loops).
 *
 * @param WP_REST_Request $request Request.
 * @return int >= 1
 */
if ( ! function_exists( 'daf_rest_resolve_loop_class_scope_id' ) ) {
	function daf_rest_resolve_loop_class_scope_id( WP_REST_Request $request ) {
		$sid = $request->get_param( 'daf_filter_scope_id' );
		if ( $sid === null || $sid === '' ) {
			$sid = $request->get_param( 'daf_loadmore_scope_id' );
		}
		return max( 1, absint( $sid ) );
	}
}

/**
 * Merge load-more `query` (data-filter-var JSON) from JSON body into the REST request when missing.
 *
 * Some stacks/plugins do not surface large JSON-string parameters via WP_REST_Request::get_param().
 * Without the full query string, json_decode never runs and meta_query / tax constraints are lost,
 * so load more widens to the whole post type (wrong counts and wrong posts).
 *
 * @param WP_REST_Request $request Request (modified).
 */
if ( ! function_exists( 'daf_rest_merge_loadmore_query_from_json_body' ) ) {
	function daf_rest_merge_loadmore_query_from_json_body( WP_REST_Request $request ) {
		$existing = $request->get_param( 'query' );
		if ( is_array( $existing ) ) {
			$request->set_param( 'query', wp_json_encode( $existing ) );
			return;
		}
		if ( is_string( $existing ) && $existing !== '' ) {
			return;
		}

		$json_params = $request->get_json_params();
		if ( is_array( $json_params ) && array_key_exists( 'query', $json_params ) ) {
			$jq = $json_params['query'];
			if ( is_string( $jq ) && $jq !== '' ) {
				$request->set_param( 'query', $jq );
				return;
			}
			if ( is_array( $jq ) ) {
				$request->set_param( 'query', wp_json_encode( $jq ) );
				return;
			}
		}

		$raw = $request->get_body();
		if ( ! empty( $raw ) ) {
			$decoded = json_decode( $raw, true );
			if ( is_array( $decoded ) && array_key_exists( 'query', $decoded ) ) {
				$jq = $decoded['query'];
				if ( is_string( $jq ) && $jq !== '' ) {
					$request->set_param( 'query', $jq );
				} elseif ( is_array( $jq ) ) {
					$request->set_param( 'query', wp_json_encode( $jq ) );
				}
			}
		}
	}
}

/**
 * Whether query args include durable filter/archive constraints (not catalog post__in alone).
 *
 * Used when deciding whether an emptied post__in should fall back to tax/meta vs [0] sentinel.
 *
 * @param array $args Query args or loadmore post_var.
 * @return bool
 */
if ( ! function_exists( 'daf_query_args_have_durable_filter_constraints' ) ) {
	function daf_query_args_have_durable_filter_constraints( array $args ) {
		if ( ! empty( $args['tax_query'] ) && is_array( $args['tax_query'] ) ) {
			return true;
		}
		if ( ! empty( $args['meta_query'] ) && is_array( $args['meta_query'] ) ) {
			return true;
		}
		if ( isset( $args['s'] ) && is_string( $args['s'] ) && '' !== trim( $args['s'] ) ) {
			return true;
		}
		if ( ! empty( $args['taxonomy'] ) && ( ! empty( $args['term'] ) || ! empty( $args['term_id'] ) ) ) {
			return true;
		}
		if ( ! empty( $args['cat'] ) || ! empty( $args['category_name'] ) || ! empty( $args['product_cat'] ) ) {
			return true;
		}
		if ( ! empty( $args['tag'] ) || ! empty( $args['tag_id'] ) || ! empty( $args['product_tag'] ) ) {
			return true;
		}
		if ( isset( $args['product_price'] ) && '' !== $args['product_price'] && null !== $args['product_price'] ) {
			return true;
		}
		return false;
	}
}

/**
 * Restore pre-catalog filter constraints into loadmore_param.post_var.
 *
 * Catalog apply may strip tax_query/meta_query and inject a page-slice or full-pool post__in
 * for the live WP_Query. Encoding those mutated query_vars into post_var poisons Load More
 * (empty post__in after exclude widens to the full catalog). Snapshot restore keeps durable
 * constraints for the next request while leaving the live query args untouched.
 *
 * @param array $wp_query_var      Query vars used for loadmore_param.post_var (modified by reference).
 * @param array $args_for_post_var Pre-catalog query args snapshot.
 * @param array $catalog_result    Result from daf_catalog_apply_to_query_args.
 * @return void
 */
if ( ! function_exists( 'daf_rest_restore_pre_catalog_constraints_for_post_var' ) ) {
	function daf_rest_restore_pre_catalog_constraints_for_post_var( array &$wp_query_var, array $args_for_post_var, array $catalog_result = array() ) {
		$restore_keys = array(
			'tax_query',
			'meta_query',
			's',
			'product_price',
			'taxonomy',
			'term',
			'term_id',
			'cat',
			'category_name',
			'product_cat',
			'tag',
			'tag_id',
			'product_tag',
		);

		foreach ( $restore_keys as $key ) {
			if ( array_key_exists( $key, $args_for_post_var ) ) {
				$wp_query_var[ $key ] = $args_for_post_var[ $key ];
			}
		}

		$used_catalog = ! empty( $catalog_result['used_catalog'] );
		if ( ! $used_catalog ) {
			return;
		}

		$page_scoped = ! empty( $catalog_result['page_scoped'] );
		$has_durable = daf_query_args_have_durable_filter_constraints( $wp_query_var );

		if ( ! $has_durable ) {
			return;
		}

		// Prefer pre-catalog post__in (e.g. Initially Loaded Posts pool) over catalog execution IDs.
		$pre_post_in = array();
		if ( isset( $args_for_post_var['post__in'] ) && is_array( $args_for_post_var['post__in'] ) ) {
			$pre_post_in = array_values(
				array_filter(
					array_map( 'absint', $args_for_post_var['post__in'] ),
					static function( $id ) {
						return $id > 0;
					}
				)
			);
		}

		if ( ! empty( $pre_post_in ) ) {
			$wp_query_var['post__in'] = $pre_post_in;
		} else {
			// Catalog-only post__in (full pool or page slice) is not a durable encoding once tax/meta are restored.
			unset( $wp_query_var['post__in'] );
		}

		if ( array_key_exists( 'orderby', $args_for_post_var ) ) {
			$wp_query_var['orderby'] = $args_for_post_var['orderby'];
		}
		if ( array_key_exists( 'order', $args_for_post_var ) ) {
			$wp_query_var['order'] = $args_for_post_var['order'];
		}

		if ( $page_scoped && isset( $args_for_post_var['posts_per_page'] ) ) {
			$wp_query_var['posts_per_page'] = $args_for_post_var['posts_per_page'];
		}
		if ( $page_scoped && array_key_exists( 'paged', $args_for_post_var ) ) {
			$wp_query_var['paged'] = $args_for_post_var['paged'];
		} elseif ( $page_scoped ) {
			unset( $wp_query_var['paged'] );
		}
		if ( $page_scoped && isset( $wp_query_var['offset'] ) && (int) $wp_query_var['offset'] === 0 ) {
			unset( $wp_query_var['offset'] );
		}
	}
}

/**
 * After exclude_posts shrinks post__in, avoid widening to an unconstrained query.
 *
 * @param array $args Query args (modified by reference).
 * @return void
 */
if ( ! function_exists( 'daf_rest_loadmore_finalize_empty_post_in_after_exclude' ) ) {
	function daf_rest_loadmore_finalize_empty_post_in_after_exclude( array &$args ) {
		if ( ! isset( $args['post__in'] ) || ! is_array( $args['post__in'] ) ) {
			return;
		}

		$post_in = array_values(
			array_filter(
				array_map( 'absint', $args['post__in'] ),
				static function( $id ) {
					return $id > 0;
				}
			)
		);

		if ( ! empty( $post_in ) ) {
			$args['post__in'] = $post_in;
			return;
		}

		if ( daf_query_args_have_durable_filter_constraints( $args ) ) {
			unset( $args['post__in'] );
			return;
		}

		// Exhausted pool with no tax/meta left — force zero results instead of unsetting (full catalog).
		$args['post__in'] = array( 0 );
	}
}

/**
 * Remove empty meta_query clauses (e.g. trailing [] from builder JSON). Those can make WP_Meta_Query
 * drop or ignore the whole meta stack, widening load-more results to the full post type.
 *
 * @param array $args Query args (modified by reference).
 */
if ( ! function_exists( 'daf_flatten_meta_query_clause' ) ) {
	/**
	 * Hoist a single nested meta clause (e.g. [[{key=>...}]]) to a top-level clause.
	 *
	 * @param array $clause Meta query clause or nested group.
	 * @return array
	 */
	function daf_flatten_meta_query_clause( $clause ) {
		if ( ! is_array( $clause ) || empty( $clause ) ) {
			return is_array( $clause ) ? $clause : array();
		}

		if ( isset( $clause['key'] ) || isset( $clause['compare'] ) ) {
			return $clause;
		}

		$child_keys = array();
		foreach ( $clause as $child_key => $child_clause ) {
			if ( 'relation' === $child_key ) {
				continue;
			}
			if ( is_array( $child_clause ) && ! empty( $child_clause ) ) {
				$child_keys[] = $child_key;
			}
		}

		if ( 1 === count( $child_keys ) && ! isset( $clause['relation'] ) ) {
			$inner = $clause[ $child_keys[0] ];
			if ( is_array( $inner ) && ( isset( $inner['key'] ) || isset( $inner['compare'] ) ) ) {
				return $inner;
			}
		}

		return $clause;
	}
}

if ( ! function_exists( 'daf_append_meta_query_clauses' ) ) {
	/**
	 * Merge local meta_query clauses into WP_Query args without extra nesting.
	 *
	 * @param array $args       Query args (modified by reference).
	 * @param array $meta_query Clauses to append.
	 */
	function daf_append_meta_query_clauses( array &$args, $meta_query ) {
		if ( empty( $meta_query ) || ! is_array( $meta_query ) ) {
			return;
		}

		if ( ! isset( $args['meta_query'] ) || ! is_array( $args['meta_query'] ) ) {
			$args['meta_query'] = array();
		}

		foreach ( $meta_query as $mq_key => $mq_clause ) {
			if ( 'relation' === $mq_key ) {
				continue;
			}
			if ( ! is_array( $mq_clause ) || array() === $mq_clause ) {
				continue;
			}
			$args['meta_query'][] = daf_flatten_meta_query_clause( $mq_clause );
		}
	}
}

if ( ! function_exists( 'daf_sanitize_decoded_wp_query_meta_query' ) ) {
	function daf_sanitize_decoded_wp_query_meta_query( array &$args ) {
		if ( ! isset( $args['meta_query'] ) || ! is_array( $args['meta_query'] ) ) {
			return;
		}

		$mq  = $args['meta_query'];
		$rel = isset( $mq['relation'] ) ? $mq['relation'] : null;

		$clauses = array();
		foreach ( $mq as $k => $clause ) {
			if ( 'relation' === $k ) {
				continue;
			}
			if ( ! is_array( $clause ) ) {
				continue;
			}
			if ( array() === $clause ) {
				continue;
			}
			$clauses[] = daf_flatten_meta_query_clause( $clause );
		}

		if ( empty( $clauses ) ) {
			unset( $args['meta_query'] );
			return;
		}

		$new = array();
		if ( null !== $rel && '' !== $rel ) {
			$new['relation'] = $rel;
		}
		foreach ( $clauses as $c ) {
			$new[] = $c;
		}
		$args['meta_query'] = $new;
	}
}

/**
 * Resolve a filter option key to a taxonomy slug when that filter drives tax_query counts.
 *
 * @param string $option          Filter option (taxonomy slug, field_*, category, etc.).
 * @param array  $posttype_list   Post type string(s) for the loop.
 * @param array  $cpt_taxonomies  Taxonomies registered for those post types.
 * @return string|null Taxonomy slug, or null if this option is not a tax_query filter here.
 */
if ( ! function_exists( 'daf_rest_get_count_taxonomy_slug_for_filter_option' ) ) {
	function daf_rest_get_count_taxonomy_slug_for_filter_option( $option, array $posttype_list, array $cpt_taxonomies ) {
		$option = (string) $option;
		foreach ( $posttype_list as $p_type ) {
			$p_type = (string) $p_type;
			if ( 'post' !== $p_type ) {
				if ( ! empty( $cpt_taxonomies ) && in_array( 'category', $cpt_taxonomies, true ) && 'category' === $option ) {
					return null;
				}
				if ( ( $option === $p_type . '_category' ) || ( $option === $p_type . '_tag' ) || in_array( $option, $cpt_taxonomies, true ) ) {
					if ( in_array( $option, $cpt_taxonomies, true ) ) {
						return $option;
					}
					return null;
				}
			} else {
				if ( 'category' === $option || 'post_tag' === $option ) {
					return null;
				}
				if ( in_array( $option, $cpt_taxonomies, true ) ) {
					return $option;
				}
			}
		}

		if ( function_exists( 'get_field_object' ) ) {
			$acf_obj = get_field_object( $option );
			if ( ! empty( $acf_obj['type'] ) && 'taxonomy' === $acf_obj['type'] && ! empty( $acf_obj['taxonomy'] ) ) {
				$tax = (string) $acf_obj['taxonomy'];
				if ( in_array( $tax, $cpt_taxonomies, true ) ) {
					return $tax;
				}
			}
		}

		return null;
	}
}

/**
 * Whether a query-string value counts as an active filter for get_count URL sync.
 *
 * @param mixed $value Raw query param value.
 * @return bool
 */
if ( ! function_exists( 'daf_rest_get_count_query_param_value_is_active' ) ) {
	function daf_rest_get_count_query_param_value_is_active( $value ) {
		if ( is_array( $value ) ) {
			$value = reset( $value );
		}
		if ( null === $value ) {
			return false;
		}
		if ( is_string( $value ) ) {
			$value = trim( $value );
		}
		if ( '' === $value ) {
			return false;
		}
		$lower = strtolower( (string) $value );
		if ( 'all' === $lower || 'null' === $lower ) {
			return false;
		}
		return true;
	}
}

/**
 * True if any URL key tied to this filter option has an active value.
 *
 * @param array  $query_params URL-derived query parameters.
 * @param string $option       Filter option key.
 * @param string $taxonomy     Resolved taxonomy slug for the option (may be empty).
 * @return bool
 */
if ( ! function_exists( 'daf_rest_get_count_filter_option_active_in_query_params' ) ) {
	function daf_rest_get_count_filter_option_active_in_query_params( array $query_params, $option, $taxonomy ) {
		$keys = array( (string) $option );
		if ( $taxonomy ) {
			$keys[] = $taxonomy;
		}
		if ( function_exists( 'get_field_object' ) && 0 === strpos( (string) $option, 'field_' ) ) {
			$acf = get_field_object( $option );
			if ( ! empty( $acf['name'] ) ) {
				$keys[] = (string) $acf['name'];
			}
		}
		$keys = array_unique( array_filter( $keys, 'strlen' ) );
		foreach ( $keys as $key ) {
			if ( ! isset( $query_params[ $key ] ) ) {
				continue;
			}
			if ( daf_rest_get_count_query_param_value_is_active( $query_params[ $key ] ) ) {
				return true;
			}
		}
		return false;
	}
}

/**
 * Drop tax_query clauses for filter taxonomies that are not present in the URL query string.
 *
 * After a full page reload with filters in the URL, then "Reset filters", the browser clears
 * queryParams while a stale serialized `query` can still contain the old tax_query; count results
 * then narrow filter choices incorrectly. When the client sends `queryParams`, treat it as the
 * source of truth for which of those filters are active.
 *
 * @param array $args            WP_Query args (modified by reference).
 * @param array $query_params   Parsed query string parameters (may be empty).
 * @param array $filter_options Filter keys from the Filter Posts module.
 * @param array $cpt_taxonomies Taxonomies for the queried post type(s).
 */
if ( ! function_exists( 'daf_rest_get_count_prune_stale_tax_query_from_query_params' ) ) {
	function daf_rest_get_count_prune_stale_tax_query_from_query_params( array &$args, array $query_params, array $filter_options, array $cpt_taxonomies ) {
		if ( empty( $args['tax_query'] ) || ! is_array( $args['tax_query'] ) ) {
			return;
		}
		if ( empty( $filter_options ) || empty( $cpt_taxonomies ) ) {
			return;
		}

		$posttype_list = isset( $args['post_type'] ) ? $args['post_type'] : 'post';
		if ( ! is_array( $posttype_list ) ) {
			$posttype_list = array( $posttype_list );
		}

		$taxonomies_to_strip = array();
		foreach ( $filter_options as $opt ) {
			$opt = is_string( $opt ) ? trim( $opt ) : '';
			if ( '' === $opt ) {
				continue;
			}
			$tax_slug = daf_rest_get_count_taxonomy_slug_for_filter_option( $opt, $posttype_list, $cpt_taxonomies );
			if ( ! $tax_slug ) {
				continue;
			}
			if ( ! daf_rest_get_count_filter_option_active_in_query_params( $query_params, $opt, $tax_slug ) ) {
				$taxonomies_to_strip[] = $tax_slug;
			}
		}
		$taxonomies_to_strip = array_unique( $taxonomies_to_strip );
		if ( empty( $taxonomies_to_strip ) ) {
			return;
		}

		$relation = isset( $args['tax_query']['relation'] ) ? $args['tax_query']['relation'] : 'AND';
		$kept     = array();
		foreach ( $args['tax_query'] as $key => $clause ) {
			if ( 'relation' === $key ) {
				continue;
			}
			if ( ! is_array( $clause ) ) {
				continue;
			}
			$t = isset( $clause['taxonomy'] ) ? (string) $clause['taxonomy'] : '';
			if ( $t && in_array( $t, $taxonomies_to_strip, true ) ) {
				continue;
			}
			$kept[] = $clause;
		}

		if ( empty( $kept ) ) {
			unset( $args['tax_query'] );
			return;
		}

		$args['tax_query'] = array_merge( array( 'relation' => $relation ), $kept );
	}
}

/**
 * Ensure category/taxonomy archive baseline is present in get_count tax_query.
 *
 * Runs after stale tax_query pruning (and together with include_cats re-apply) so
 * archive context (e.g. product_cat on a category page) is not stripped just
 * because the term is not in the URL.
 *
 * @param array  $args         WP_Query args (by reference).
 * @param string $taxonomy     Archive taxonomy slug.
 * @param string $term         Archive term slug.
 * @param array  $query_params Active URL filter params.
 * @return array Debug/status payload.
 */
if ( ! function_exists( 'daf_rest_parse_include_cats_param' ) ) {
	/**
	 * Normalize include_cats request param to a slug list.
	 *
	 * @param mixed $include_cats Comma-separated string or array.
	 * @return string[]
	 */
	function daf_rest_parse_include_cats_param( $include_cats ) {
		if ( empty( $include_cats ) ) {
			return array();
		}
		if ( is_array( $include_cats ) ) {
			$list = $include_cats;
		} else {
			$list = explode( ',', (string) $include_cats );
		}
		return array_values( array_filter( array_map( 'trim', $list ) ) );
	}
}

if ( ! function_exists( 'daf_rest_resolve_include_cats_taxonomy' ) ) {
	/**
	 * Resolve the category taxonomy for include_cats (mirrors filter REST).
	 *
	 * @param array $posttype       Post types in the query.
	 * @param array $post_taxonomies Taxonomies registered for those post types.
	 * @return string
	 */
	function daf_rest_resolve_include_cats_taxonomy( array $posttype, array $post_taxonomies = array() ) {
		if ( in_array( 'post', $posttype, true ) ) {
			return 'category';
		}
		if ( ! empty( $post_taxonomies ) && in_array( 'category', $post_taxonomies, true ) ) {
			return 'category';
		}
		$taxonomy = ( ! empty( $posttype[0] ) ? $posttype[0] : 'post' ) . '_category';
		if ( 'product_category' === $taxonomy && class_exists( 'WooCommerce' ) ) {
			$taxonomy = 'product_cat';
		}
		return $taxonomy;
	}
}

if ( ! function_exists( 'daf_rest_expand_category_slugs_with_descendants' ) ) {
	/**
	 * Expand include category slugs to include all descendant term slugs.
	 *
	 * @param string[] $slugs    Parent/include slugs.
	 * @param string   $taxonomy Taxonomy slug.
	 * @return string[]
	 */
	function daf_rest_expand_category_slugs_with_descendants( array $slugs, $taxonomy ) {
		$allowed = array();
		foreach ( $slugs as $slug ) {
			if ( '' === $slug ) {
				continue;
			}
			$allowed[] = $slug;
			$term      = get_term_by( 'slug', $slug, $taxonomy );
			if ( ! $term || is_wp_error( $term ) ) {
				continue;
			}
			$children = get_terms(
				array(
					'taxonomy'   => $taxonomy,
					'hide_empty' => false,
					'child_of'   => (int) $term->term_id,
					'fields'     => 'slugs',
				)
			);
			if ( ! is_wp_error( $children ) && ! empty( $children ) ) {
				foreach ( $children as $child_slug ) {
					$allowed[] = $child_slug;
				}
			}
		}
		return array_values( array_unique( array_filter( $allowed ) ) );
	}
}

if ( ! function_exists( 'daf_rest_apply_include_cats_tax_query' ) ) {
	/**
	 * Apply Archive Loop include categories to get_count / filter query args.
	 *
	 * @param array  $args              WP_Query args (by reference).
	 * @param mixed  $include_cats      include_cats request param.
	 * @param array  $posttype          Post types.
	 * @param array  $post_taxonomies   Taxonomies for those post types.
	 * @param array  $query_params      Active URL filter params.
	 * @return array Status payload.
	 */
	function daf_rest_apply_include_cats_tax_query( array &$args, $include_cats, array $posttype, array $post_taxonomies = array(), array $query_params = array() ) {
		$include_cats_arr = daf_rest_parse_include_cats_param( $include_cats );
		if ( empty( $include_cats_arr ) || empty( $posttype ) ) {
			return array(
				'applied' => false,
				'reason'  => 'empty_include_or_posttype',
			);
		}

		$include_cats_taxonomy = daf_rest_resolve_include_cats_taxonomy( $posttype, $post_taxonomies );

		// Always keep Archive Loop include_cats as a baseline constraint, even when a
		// category filter is active in the URL. Skipping include when category=finland
		// (etc.) widened results to any post in that category (e.g. blogs on a nature-stay
		// loop). Active category filters AND with include via tax_query.

		if ( ! isset( $args['tax_query'] ) || ! is_array( $args['tax_query'] ) ) {
			$args['tax_query'] = array( 'relation' => 'AND' );
		}

		$has_include_clause = false;
		foreach ( $args['tax_query'] as $tq_item ) {
			if ( ! is_array( $tq_item ) || empty( $tq_item['taxonomy'] ) ) {
				continue;
			}
			if ( $tq_item['taxonomy'] !== $include_cats_taxonomy ) {
				continue;
			}
			$operator = isset( $tq_item['operator'] ) ? strtoupper( (string) $tq_item['operator'] ) : 'IN';
			if ( in_array( $operator, array( 'NOT IN', 'NOT EXISTS' ), true ) ) {
				continue;
			}
			// Only treat as existing include when the clause already covers all include terms.
			// A selected category filter (e.g. finland) must not block re-applying include_cats.
			$clause_terms = isset( $tq_item['terms'] ) ? $tq_item['terms'] : array();
			if ( ! is_array( $clause_terms ) ) {
				$clause_terms = array( $clause_terms );
			}
			$clause_terms = array_map( 'strval', $clause_terms );
			$missing_include_terms = array_diff( $include_cats_arr, $clause_terms );
			if ( empty( $missing_include_terms ) ) {
				$has_include_clause = true;
				break;
			}
		}

		if ( $has_include_clause ) {
			return array(
				'applied'  => false,
				'reason'   => 'already_in_tax_query',
				'taxonomy' => $include_cats_taxonomy,
			);
		}

		if ( count( $posttype ) > 1 ) {
			$cat_tax_query = array( 'relation' => 'OR' );
			foreach ( $posttype as $post_type ) {
				$cat_key = 'category';
				if ( 'post' !== $post_type ) {
					$cat_key = $post_type . '_category';
					if ( 'product_category' === $cat_key && class_exists( 'WooCommerce' ) ) {
						$cat_key = 'product_cat';
					}
				}
				if ( 'product_variation' !== $post_type ) {
					$cat_tax_query[] = array(
						'taxonomy' => $cat_key,
						'field'    => 'slug',
						'terms'    => $include_cats_arr,
						'operator' => 'IN',
					);
				}
			}
			$args['tax_query'][] = $cat_tax_query;
		} else {
			$args['tax_query'][] = array(
				'taxonomy' => $include_cats_taxonomy,
				'field'    => 'slug',
				'terms'    => $include_cats_arr,
				'operator' => 'IN',
			);
		}

		return array(
			'applied'  => true,
			'taxonomy' => $include_cats_taxonomy,
			'terms'    => $include_cats_arr,
		);
	}
}

if ( ! function_exists( 'daf_rest_get_count_resolve_acf_field_object' ) ) {
	/**
	 * Resolve an ACF/custom field object for get_count option initialization.
	 *
	 * @param string $option Filter option key from the frontend.
	 * @return array|null
	 */
	function daf_rest_get_count_resolve_acf_field_object( $option ) {
		$option = is_string( $option ) ? trim( $option ) : '';
		if ( '' === $option || ! function_exists( 'get_field_object' ) ) {
			return null;
		}

		// Prefer the base field name when the filter key ends in "_filter" so counts
		// read the same meta/choices the product data uses (Machine-style naming).
		$candidates = array( $option );
		if ( str_ends_with( $option, '_filter' ) ) {
			$base = substr( $option, 0, -7 );
			if ( '' !== $base ) {
				array_unshift( $candidates, $base );
			}
		}
		$candidates = array_values( array_unique( $candidates ) );

		$resolved = array();
		foreach ( $candidates as $candidate ) {
			if ( '' === $candidate ) {
				continue;
			}
			$obj = null;
			if ( function_exists( 'dmach_filter_get_field_object_for_ui' ) ) {
				$obj = dmach_filter_get_field_object_for_ui( $candidate );
			}
			if ( ( empty( $obj ) || ! is_array( $obj ) ) && function_exists( 'get_field_object' ) ) {
				$obj = get_field_object( $candidate );
			}
			if ( ! empty( $obj ) && is_array( $obj ) ) {
				$resolved[] = $obj;
			}
		}

		if ( empty( $resolved ) ) {
			return null;
		}

		// Prefer a field that exposes choices (select/radio/button_group) so get_count
		// can seed A–G style option keys instead of only returning "all".
		foreach ( $resolved as $obj ) {
			if ( ! empty( $obj['choices'] ) && is_array( $obj['choices'] ) ) {
				return $obj;
			}
		}

		return $resolved[0];
	}
}

if ( ! function_exists( 'daf_rest_get_count_acf_has_choice_keys' ) ) {
	/**
	 * Whether an ACF field object should seed discrete get_count option keys.
	 *
	 * @param array $acf_obj ACF field object.
	 * @return bool
	 */
	function daf_rest_get_count_acf_has_choice_keys( $acf_obj ) {
		if ( empty( $acf_obj ) || ! is_array( $acf_obj ) ) {
			return false;
		}
		$type = isset( $acf_obj['type'] ) ? (string) $acf_obj['type'] : '';
		if ( in_array( $type, array( 'select', 'checkbox', 'radio', 'button_group' ), true ) ) {
			return true;
		}
		return ! empty( $acf_obj['choices'] ) && is_array( $acf_obj['choices'] );
	}
}

if ( ! function_exists( 'daf_rest_get_count_ensure_meta_option_key' ) ) {
	/**
	 * Ensure a discrete meta filter value exists in the get_count result buckets.
	 *
	 * @param array  $result      Count result (by ref).
	 * @param array  $result_ids  Post ID buckets (by ref).
	 * @param string $origin_option Filter option key from the frontend.
	 * @param mixed  $value       Meta choice value.
	 * @return bool True when the key is usable for counting.
	 */
	function daf_rest_get_count_ensure_meta_option_key( array &$result, array &$result_ids, $origin_option, $value ) {
		if ( ! is_scalar( $value ) ) {
			return false;
		}
		$value = (string) $value;
		if ( '' === $value || 'all' === $value ) {
			return false;
		}
		if ( ! isset( $result[ $origin_option ][ $value ] ) ) {
			$result[ $origin_option ][ $value ] = 0;
			$result[ 'nondup_' . $origin_option ][ $value ] = 0;
			$result_ids[ $origin_option ][ $value ] = array();
		}
		return true;
	}
}

if ( ! function_exists( 'daf_rest_get_count_apply_archive_baseline_tax_query' ) ) {
	function daf_rest_get_count_apply_archive_baseline_tax_query( array &$args, $taxonomy, $term, array $query_params = array() ) {
		$taxonomy = is_string( $taxonomy ) ? trim( $taxonomy ) : '';
		$term     = is_string( $term ) ? trim( $term ) : '';

		if ( '' === $taxonomy || '' === $term ) {
			return array(
				'applied' => false,
				'reason'  => 'missing_tax_or_term',
			);
		}

		if ( function_exists( 'daf_rest_get_count_filter_option_active_in_query_params' )
			&& daf_rest_get_count_filter_option_active_in_query_params( $query_params, $taxonomy, $taxonomy ) ) {
			return array(
				'applied'  => false,
				'reason'   => 'filter_active_in_url',
				'taxonomy' => $taxonomy,
				'term'     => $term,
			);
		}

		$has_matching = false;
		if ( isset( $args['tax_query'] ) && is_array( $args['tax_query'] ) ) {
			foreach ( $args['tax_query'] as $tq_item ) {
				if ( ! is_array( $tq_item ) || empty( $tq_item['taxonomy'] ) || $tq_item['taxonomy'] !== $taxonomy ) {
					continue;
				}
				$operator = isset( $tq_item['operator'] ) ? strtoupper( (string) $tq_item['operator'] ) : 'IN';
				if ( ! in_array( $operator, array( 'NOT IN', 'NOT EXISTS' ), true ) ) {
					$has_matching = true;
					break;
				}
			}
		}

		if ( $has_matching ) {
			return array(
				'applied'  => false,
				'reason'   => 'already_in_tax_query',
				'taxonomy' => $taxonomy,
				'term'     => $term,
			);
		}

		if ( ! isset( $args['tax_query'] ) || ! is_array( $args['tax_query'] ) ) {
			$args['tax_query'] = array( 'relation' => 'AND' );
		}

		$args['tax_query'][] = array(
			'taxonomy' => $taxonomy,
			'field'    => 'slug',
			'terms'    => is_array( $term ) ? $term : array( $term ),
			'operator' => 'IN',
		);

		return array(
			'applied'  => true,
			'taxonomy' => $taxonomy,
			'term'     => $term,
		);
	}
}

/**
 * Fix mistaken LIKE / IN meta clauses when multiple choices map to one meta row.
 *
 * ACF checkbox (and multi-select) store values as a PHP-serialized array in a single meta row,
 * e.g. a:2:{i:0;s:1:"0";i:1;s:1:"1";} — NOT the literal string "0,1". Whole-value IN ('0','1')
 * never matches that blob; LIKE '%0,1%' usually fails too. Use OR + quoted LIKE per choice.
 *
 * @param array $meta_query WP_Meta_Query fragment.
 * @return array
 */
if ( ! function_exists( 'daf_normalize_meta_query_csv_like_to_in' ) ) {
	function daf_normalize_meta_query_csv_like_to_in( $meta_query ) {
		if ( empty( $meta_query ) || ! is_array( $meta_query ) ) {
			return $meta_query;
		}
		foreach ( $meta_query as $k => $clause ) {
			if ( 'relation' === $k ) {
				continue;
			}
			if ( is_array( $clause ) && isset( $clause['relation'] ) && empty( $clause['key'] ) ) {
				$meta_query[ $k ] = daf_normalize_meta_query_csv_like_to_in( $clause );
				continue;
			}
			if ( ! is_array( $clause ) || empty( $clause['key'] ) ) {
				continue;
			}
			$cmp = isset( $clause['compare'] ) ? strtoupper( (string) $clause['compare'] ) : '=';
			$val = isset( $clause['value'] ) ? $clause['value'] : null;
			if ( 'LIKE' !== $cmp || ! is_string( $val ) || false === strpos( $val, ',' ) ) {
				continue;
			}
			$field_key = $clause['key'];
			$acf_obj   = null;
			if ( class_exists( '\DiviMachine\Classes\FieldProvider' ) ) {
				$acf_obj = \DiviMachine\Classes\FieldProvider::get_field_object( $field_key );
			}
			if ( empty( $acf_obj ) && function_exists( 'acf_get_field' ) ) {
				$acf_obj = acf_get_field( $field_key );
			}
			if ( empty( $acf_obj ) && function_exists( 'acf_get_field_object' ) && is_string( $field_key ) && 0 === strpos( $field_key, 'field_' ) ) {
				$acf_obj = acf_get_field_object( $field_key );
			}
			$serial = false;
			if ( ! empty( $acf_obj ) && is_array( $acf_obj ) ) {
				$ft = isset( $acf_obj['type'] ) ? $acf_obj['type'] : '';
				$fm = isset( $acf_obj['multiple'] ) ? $acf_obj['multiple'] : 0;
				$fm_on = ( 1 === (int) $fm ) || ( '1' === (string) $fm ) || true === $fm;
				$serial = ( 'checkbox' === $ft )
					|| ( 'select' === $ft && $fm_on )
					|| ( 'post_object' === $ft && $fm_on );
			}
			$parts = array_map( 'trim', explode( ',', $val ) );
			if ( count( $parts ) < 2 ) {
				continue;
			}
			if ( $serial ) {
				$sub = array( 'relation' => 'OR' );
				foreach ( $parts as $p ) {
					$sub[] = array(
						'key'     => $field_key,
						'value'   => '"' . $p . '"',
						'compare' => 'LIKE',
						'type'    => isset( $clause['type'] ) ? $clause['type'] : 'CHAR',
					);
				}
				$meta_query[ $k ] = $sub;
			} else {
				$meta_query[ $k ] = array(
					'key'     => $field_key,
					'value'   => $parts,
					'compare' => 'IN',
					'type'    => isset( $clause['type'] ) ? $clause['type'] : 'CHAR',
				);
			}
		}
		return $meta_query;
	}
}

/**
 * Decode loop query JSON defensively across different escaping/entity states.
 *
 * Some environments send the `query` payload already-unescaped, while others
 * include escaped quotes/backslashes and/or HTML entities. A single decode
 * strategy (for example always running stripslashes) can corrupt valid JSON.
 *
 * @param mixed $raw_query Raw query payload.
 * @param array $debug     Optional decode diagnostics (populated by reference).
 * @return array Decoded args array or empty array on failure.
 */
if ( ! function_exists( 'daf_decode_loop_query_json' ) ) {
	function daf_decode_loop_query_json( $raw_query, &$debug = array() ) {
		$debug = array(
			'input_type'   => gettype( $raw_query ),
			'input_length' => is_string( $raw_query ) ? strlen( $raw_query ) : 0,
			'strategy'     => 'none',
			'error'        => 'not_attempted',
		);

		if ( is_array( $raw_query ) ) {
			$debug['strategy'] = 'already_array';
			$debug['error']    = 'none';
			return $raw_query;
		}

		if ( ! is_string( $raw_query ) || $raw_query === '' ) {
			$debug['error'] = 'empty_or_non_string';
			return array();
		}

		$candidates = array(
			'raw'                          => $raw_query,
			'html_entity_decode'           => html_entity_decode( $raw_query ),
			'stripslashes'                 => stripslashes( $raw_query ),
			'stripslashes_html_entity'     => stripslashes( html_entity_decode( $raw_query ) ),
		);

		foreach ( $candidates as $name => $candidate ) {
			$decoded = json_decode( $candidate, true );
			if ( JSON_ERROR_NONE === json_last_error() && is_array( $decoded ) ) {
				$debug['strategy'] = $name;
				$debug['error']    = 'none';
				return $decoded;
			}
		}

		$debug['strategy'] = 'failed_all';
		$debug['error']    = json_last_error_msg();
		return array();
	}
}

/**
 * Stable signature for a single tax_query leaf clause (for deduplication and debug).
 *
 * @param array $clause Tax clause array.
 * @return string
 */
if ( ! function_exists( 'daf_tax_query_leaf_signature' ) ) {
	function daf_tax_query_leaf_signature( array $clause ) {
		$taxonomy = isset( $clause['taxonomy'] ) ? (string) $clause['taxonomy'] : '';
		$field    = isset( $clause['field'] ) ? (string) $clause['field'] : 'term_id';
		$operator = isset( $clause['operator'] ) ? strtoupper( (string) $clause['operator'] ) : 'IN';
		$terms    = isset( $clause['terms'] ) ? $clause['terms'] : array();
		if ( ! is_array( $terms ) ) {
			$terms = array( $terms );
		}
		$terms = array_map( 'strval', $terms );
		sort( $terms, SORT_STRING );
		$include_children = isset( $clause['include_children'] ) ? (bool) $clause['include_children'] : true;
		return $taxonomy . "\0" . $field . "\0" . $operator . "\0" . ( $include_children ? '1' : '0' ) . "\0" . implode( ',', $terms );
	}
}

/**
 * Recursively collect leaf clause signatures from a tax_query array.
 *
 * @param array $tax_query tax_query array.
 * @param array $out       Collected signatures (by reference).
 */
if ( ! function_exists( 'daf_tax_query_collect_leaf_signatures' ) ) {
	function daf_tax_query_collect_leaf_signatures( $tax_query, array &$out ) {
		if ( ! is_array( $tax_query ) || empty( $tax_query ) ) {
			return;
		}
		foreach ( $tax_query as $key => $clause ) {
			if ( 'relation' === $key ) {
				continue;
			}
			if ( ! is_array( $clause ) ) {
				continue;
			}
			// Nested group: has relation and is not a single leaf.
			if ( isset( $clause['relation'] ) && ! isset( $clause['taxonomy'] ) ) {
				daf_tax_query_collect_leaf_signatures( $clause, $out );
				continue;
			}
			if ( isset( $clause['taxonomy'] ) ) {
				$out[] = daf_tax_query_leaf_signature( $clause );
			}
		}
	}
}

/**
 * Count duplicate leaf clauses (same taxonomy/terms/operator) in a tax_query tree.
 *
 * @param array $tax_query tax_query array.
 * @return array{leaf_total:int, leaf_unique_signatures:int, duplicate_leaf_clauses:int}
 */
if ( ! function_exists( 'daf_tax_query_leaf_duplicate_stats' ) ) {
	function daf_tax_query_leaf_duplicate_stats( array $tax_query ) {
		$sigs  = array();
		daf_tax_query_collect_leaf_signatures( $tax_query, $sigs );
		$total = count( $sigs );
		$uniq  = count( array_unique( $sigs ) );
		return array(
			'leaf_total'             => $total,
			'leaf_unique_signatures' => $uniq,
			'duplicate_leaf_clauses' => max( 0, $total - $uniq ),
		);
	}
}

/**
 * Remove duplicate leaf tax_query clauses at each nesting level.
 * Duplicate AND clauses repeat the same term_relationships joins and can inflate row counts,
 * breaking LIMIT/OFFSET pagination (posts appearing on multiple pages).
 *
 * @param array $tax_query tax_query array.
 * @return array
 */
if ( ! function_exists( 'daf_deduplicate_tax_query' ) ) {
	function daf_deduplicate_tax_query( array $tax_query ) {
		if ( empty( $tax_query ) ) {
			return $tax_query;
		}
		$relation = 'AND';
		if ( isset( $tax_query['relation'] ) ) {
			$relation = strtoupper( (string) $tax_query['relation'] );
		}
		$out  = array( 'relation' => $relation );
		$seen = array();
		$idx  = 0;
		foreach ( $tax_query as $key => $clause ) {
			if ( 'relation' === $key ) {
				continue;
			}
			if ( ! is_array( $clause ) ) {
				continue;
			}
			if ( isset( $clause['relation'] ) && ! isset( $clause['taxonomy'] ) ) {
				$out[ $idx ] = daf_deduplicate_tax_query( $clause );
				++$idx;
				continue;
			}
			if ( ! isset( $clause['taxonomy'] ) ) {
				$out[ $idx ] = $clause;
				++$idx;
				continue;
			}
			$sig = daf_tax_query_leaf_signature( $clause );
			if ( $sig !== '' && isset( $seen[ $sig ] ) ) {
				continue;
			}
			if ( $sig !== '' ) {
				$seen[ $sig ] = true;
			}
			$out[ $idx ] = $clause;
			++$idx;
		}
		return $out;
	}
}

/**
 * Last tax_query snapshot from daf_normalize_loop_query_arg_constraints (for REST debug).
 *
 * @return array|null
 */
if ( ! function_exists( 'daf_get_last_tax_query_normalize_snapshot' ) ) {
	function daf_get_last_tax_query_normalize_snapshot() {
		return isset( $GLOBALS['daf_tax_query_normalize_snapshot'] ) ? $GLOBALS['daf_tax_query_normalize_snapshot'] : null;
	}
}

/**
 * Build a RAND(seed) orderby, reusing a seed already present on the query when possible.
 * Offset pagination + a new seed each Load More request reshuffles and returns duplicates.
 *
 * @param mixed $existing_orderby Current orderby from decoded loop query args.
 * @return string e.g. rand(123456789).
 */
if ( ! function_exists( 'daf_resolve_stable_rand_orderby' ) ) {
	function daf_resolve_stable_rand_orderby( $existing_orderby = null ) {
		$seed = null;

		if ( is_string( $existing_orderby ) && preg_match( '/^rand\((\d+)\)$/i', $existing_orderby, $m ) ) {
			$seed = $m[1];
		} elseif ( is_array( $existing_orderby ) ) {
			foreach ( $existing_orderby as $key => $val ) {
				if ( is_string( $key ) && preg_match( '/^rand\((\d+)\)$/i', $key, $m ) ) {
					$seed = $m[1];
					break;
				}
				if ( is_string( $val ) && preg_match( '/^rand\((\d+)\)$/i', $val, $m ) ) {
					$seed = $m[1];
					break;
				}
			}
		}

		if ( null === $seed || '' === $seed ) {
			$seed = wp_rand();
		}

		return 'rand(' . $seed . ')';
	}
}

/**
 * Apply Divi Machine Order By (or equivalent module sort) params to WP_Query args.
 *
 * @param array  $args       Query args (modified by reference).
 * @param string $sortorder  Sort field / meta key.
 * @param string $sortasc    ASC or DESC.
 * @param string $sorttype   Optional type hint (number, range, etc.).
 * @param array  $base_args  Optional decoded loop query for secondary sort.
 */
if ( ! function_exists( 'daf_apply_module_sort_to_query_args' ) ) {
	function daf_apply_module_sort_to_query_args( array &$args, $sortorder, $sortasc, $sorttype = '', $base_args = array() ) {
		$sortorder = is_string( $sortorder ) ? trim( $sortorder ) : '';
		$sortasc   = is_string( $sortasc ) ? strtoupper( trim( $sortasc ) ) : '';
		$sorttype  = is_string( $sorttype ) ? trim( $sorttype ) : '';

		if ( $sortorder === '' ) {
			return;
		}

		// Order By "number" on a text ACF field forces meta_value_num (+0 in SQL), which breaks
		// alphabetical sort. If ACF knows the field is not numeric, sort as text instead.
		if ( in_array( $sorttype, array( 'range', 'num', 'number', 'numeric' ), true ) && function_exists( 'acf_get_field' ) ) {
			$acf_field = acf_get_field( $sortorder );
			if ( is_array( $acf_field ) && ! empty( $acf_field['type'] ) && ! in_array( $acf_field['type'], array( 'number', 'range' ), true ) ) {
				$sorttype = '';
			}
		}

		$existing_orderby_for_rand = isset( $args['orderby'] ) ? $args['orderby'] : null;
		if ( null === $existing_orderby_for_rand && isset( $base_args['orderby'] ) ) {
			$existing_orderby_for_rand = $base_args['orderby'];
		}

		unset( $args['orderby'], $args['order'], $args['meta_key'], $args['meta_type'] );

		$standard_orderby_keys = array( 'date', 'title', 'name', 'ID', 'author', 'modified', 'menu_order', 'relevance', 'comment_count', 'none', 'rand' );
		$is_numeric_meta_sort  = in_array( $sorttype, array( 'range', 'num', 'number', 'numeric' ), true );
		$meta_sort_direction   = ! empty( $sortasc ) ? $sortasc : 'ASC';

		if ( in_array( $sortorder, $standard_orderby_keys, true ) ) {
			$args['orderby'] = ( $sortorder === 'rand' )
				? daf_resolve_stable_rand_orderby( $existing_orderby_for_rand )
				: $sortorder;
			$args['order']   = ! empty( $sortasc ) ? $sortasc : 'DESC';
		} elseif ( strpos( $sortorder, ' ' ) !== false || $sortorder !== '' ) {
			$clause_name = 'daf_sort_' . preg_replace( '/[^a-z0-9_]/i', '_', $sortorder );
			$meta_clause = array(
				'key'     => $sortorder,
				'compare' => 'EXISTS',
			);
			if ( $is_numeric_meta_sort ) {
				$meta_clause['type'] = 'NUMERIC';
			}

			if ( empty( $args['meta_query'] ) || ! is_array( $args['meta_query'] ) ) {
				$args['meta_query'] = array();
			}
			if ( ! isset( $args['meta_query']['relation'] ) ) {
				$args['meta_query']['relation'] = 'AND';
			}
			$args['meta_query'][ $clause_name ] = $meta_clause;
			$args['orderby']                    = array(
				$clause_name => $meta_sort_direction,
				'ID'         => 'ASC',
			);
		}

		if ( is_array( $base_args ) ) {
			$secondary_sort     = isset( $base_args['custom_secondary_sort'] ) ? $base_args['custom_secondary_sort'] : '';
			$secondary_sort_dir = isset( $base_args['custom_secondary_sort_dir'] ) ? $base_args['custom_secondary_sort_dir'] : 'ASC';

			if ( ! empty( $secondary_sort ) && isset( $args['orderby'] ) && is_string( $args['orderby'] ) && ! in_array( $args['orderby'], array( 'meta_value', 'meta_value_num' ), true ) ) {
				$primary_order   = isset( $args['order'] ) ? $args['order'] : 'ASC';
				$args['orderby'] = array(
					$args['orderby'] => $primary_order,
					$secondary_sort  => $secondary_sort_dir,
				);
				unset( $args['order'] );
			}
		}
	}
}

/**
 * Append a deterministic secondary sort when ordering by menu_order.
 *
 * Many posts can share the same menu_order; without a tie-breaker MySQL may return rows in
 * a non-stable order across LIMIT/OFFSET pages, so the same post can appear on page 1 and 2.
 *
 * @param array $args Query args (modified by reference).
 * @return array{changed:bool,before:mixed,after:mixed} Snapshot for debug.
 */
if ( ! function_exists( 'daf_stabilize_orderby_for_pagination' ) ) {
	function daf_stabilize_orderby_for_pagination( array &$args ) {
		$snapshot = array(
			'changed' => false,
			'before'  => null,
			'after'   => null,
		);
		if ( empty( $args['orderby'] ) ) {
			return $snapshot;
		}
		$ob = $args['orderby'];
		if ( $ob === 'post__in' || $ob === 'rand' || $ob === 'none' || $ob === 'RAND()' ) {
			return $snapshot;
		}
		if ( is_string( $ob ) ) {
			$trim = trim( $ob );
			if ( $trim === '' ) {
				return $snapshot;
			}
			if ( preg_match( '/\bmenu_order\b/i', $trim ) && ! preg_match( '/\bID\b/i', $trim ) ) {
				$snapshot['before'] = $ob;
				$ord                = ( isset( $args['order'] ) && 'DESC' === strtoupper( (string) $args['order'] ) ) ? 'DESC' : 'ASC';
				// Exact "menu_order" → array form (reliable in WP_Query). Compound strings → append ID.
				if ( preg_match( '/^\s*menu_order\s*$/i', $trim ) ) {
					$args['orderby'] = array(
						'menu_order' => $ord,
						'ID'         => 'ASC',
					);
				} else {
					$args['orderby'] = $trim . ' ID';
				}
				$snapshot['after']   = $args['orderby'];
				$snapshot['changed'] = true;
			}
			return $snapshot;
		}
		if ( is_array( $ob ) ) {
			$has_menu = false;
			$has_id   = false;
			foreach ( $ob as $k => $v ) {
				if ( is_string( $k ) && strtolower( $k ) === 'menu_order' ) {
					$has_menu = true;
				}
				if ( is_string( $k ) && strtolower( $k ) === 'id' ) {
					$has_id = true;
				}
			}
			if ( $has_menu && ! $has_id ) {
				$snapshot['before']      = $ob;
				$args['orderby']['ID']   = 'ASC';
				$snapshot['after']       = $args['orderby'];
				$snapshot['changed']     = true;
			}
		}
		return $snapshot;
	}
}

/**
 * Normalize constraining list query vars on decoded args (post__in, post__not_in, parents).
 *
 * @param array $args Query args (modified by reference).
 */
if ( ! function_exists( 'daf_normalize_loop_query_arg_constraints' ) ) {
	function daf_normalize_loop_query_arg_constraints( array &$args ) {
		$list_keys = array( 'post__in', 'post__not_in', 'post_parent__in', 'post_parent__not_in' );
		foreach ( $list_keys as $key ) {
			if ( isset( $args[ $key ] ) && is_array( $args[ $key ] ) ) {
				$normalized_ids = array_map( 'absint', $args[ $key ] );
				$has_zero_id    = in_array( 0, $normalized_ids, true );
				$normalized_ids = array_values(
					array_unique(
						array_filter(
							$normalized_ids,
							static function( $id ) {
								return $id > 0;
							}
						)
					)
				);

				// SUP-24493: keep explicit [0] sentinel for post__in. Some query paths
				// (e.g. variation stock visibility constraint) intentionally use this
				// to force no results when constraints produce no valid matches.
				// Plain array_filter() drops 0, which silently widens the query.
				if ( empty( $normalized_ids ) && 'post__in' === $key && $has_zero_id ) {
					$args[ $key ] = array( 0 );
					continue;
				}

				$args[ $key ] = $normalized_ids;
				if ( empty( $args[ $key ] ) ) {
					unset( $args[ $key ] );
				}
			}
		}
		if ( isset( $args['post_parent'] ) && ( is_numeric( $args['post_parent'] ) || $args['post_parent'] === 0 || $args['post_parent'] === '0' ) ) {
			$args['post_parent'] = absint( $args['post_parent'] );
		}

		if ( isset( $args['tax_query'] ) && is_array( $args['tax_query'] ) ) {
			$stats_before = function_exists( 'daf_tax_query_leaf_duplicate_stats' )
				? daf_tax_query_leaf_duplicate_stats( $args['tax_query'] )
				: null;
			if ( function_exists( 'daf_deduplicate_tax_query' ) ) {
				$args['tax_query'] = daf_deduplicate_tax_query( $args['tax_query'] );
			}
			$stats_after = function_exists( 'daf_tax_query_leaf_duplicate_stats' )
				? daf_tax_query_leaf_duplicate_stats( $args['tax_query'] )
				: null;
			$GLOBALS['daf_tax_query_normalize_snapshot'] = array(
				'leaf_stats_before_dedupe'  => $stats_before,
				'leaf_stats_after_dedupe'   => $stats_after,
				'duplicate_clauses_removed' => ( $stats_before && isset( $stats_before['duplicate_leaf_clauses'] ) )
					? (int) $stats_before['duplicate_leaf_clauses']
					: 0,
			);

			$has_meaningful_tax_clause = false;
			$stack                    = array( $args['tax_query'] );
			while ( ! empty( $stack ) ) {
				$node = array_pop( $stack );
				if ( ! is_array( $node ) ) {
					continue;
				}

				if ( isset( $node['taxonomy'] ) && array_key_exists( 'terms', $node ) ) {
					$terms = $node['terms'];
					if ( is_array( $terms ) ) {
						$terms = array_filter( array_map( 'strval', $terms ), function( $term ) {
							return trim( $term ) !== '';
						} );
					} else {
						$terms = trim( (string) $terms ) !== '' ? array( (string) $terms ) : array();
					}

					if ( ! empty( $terms ) ) {
						$has_meaningful_tax_clause = true;
						break;
					}
				}

				foreach ( $node as $key => $child ) {
					if ( 'relation' === $key || ! is_array( $child ) ) {
						continue;
					}
					$stack[] = $child;
				}
			}

			$removed_redundant_taxonomy_vars = array();
			if ( $has_meaningful_tax_clause ) {
				$redundant_taxonomy_vars = array(
					'taxonomy',
					'term',
					'term_id',
					'cat',
					'category_name',
					'category__in',
					'category__not_in',
					'category__and',
					'tag',
					'tag_id',
					'tag_slug__in',
					'tag_slug__and',
					'tag__in',
					'tag__and',
					'product_cat',
				);

				foreach ( $redundant_taxonomy_vars as $taxonomy_var_key ) {
					if ( isset( $args[ $taxonomy_var_key ] ) ) {
						$removed_redundant_taxonomy_vars[ $taxonomy_var_key ] = $args[ $taxonomy_var_key ];
						unset( $args[ $taxonomy_var_key ] );
					}
				}
			}

			$GLOBALS['daf_taxonomy_var_cleanup_snapshot'] = array(
				'has_meaningful_tax_clause' => $has_meaningful_tax_clause,
				'removed_keys'              => array_keys( $removed_redundant_taxonomy_vars ),
			);
		} else {
			$GLOBALS['daf_tax_query_normalize_snapshot'] = null;
			$GLOBALS['daf_taxonomy_var_cleanup_snapshot'] = null;
		}

		$orderby_snap = function_exists( 'daf_stabilize_orderby_for_pagination' )
			? daf_stabilize_orderby_for_pagination( $args )
			: array( 'changed' => false, 'before' => null, 'after' => null );
		$GLOBALS['daf_orderby_stabilize_snapshot'] = $orderby_snap;
	}
}

/**
 * Last orderby stabilization snapshot from daf_normalize_loop_query_arg_constraints (for REST debug).
 *
 * @return array{changed:bool,before:mixed,after:mixed}|null
 */
if ( ! function_exists( 'daf_get_last_orderby_stabilize_snapshot' ) ) {
	function daf_get_last_orderby_stabilize_snapshot() {
		return isset( $GLOBALS['daf_orderby_stabilize_snapshot'] ) ? $GLOBALS['daf_orderby_stabilize_snapshot'] : null;
	}
}

/**
 * Grand-total pagination metrics when load more uses exclude_posts + paged=1 (SUP-23856).
 *
 * @param WP_Query        $wp_query           Query after posts.
 * @param array           $args               Final query args (posts_per_page).
 * @param string|null     $exclude_posts_param Comma-separated excluded IDs.
 * @return array{loadmore_found_posts:int,loadmore_post_count:int,loadmore_remaining_found_posts:int,loadmore_max_num_pages:int,loadmore_posts_per_page:int,loadmore_displayed_before:int}
 */
if ( ! function_exists( 'daf_compute_loadmore_exclude_mode_metrics' ) ) {
	function daf_compute_loadmore_exclude_mode_metrics( $wp_query, array $args, $exclude_posts_param ) {
		$found     = ( $wp_query && isset( $wp_query->found_posts ) ) ? absint( $wp_query->found_posts ) : 0;
		$post_count = ( $wp_query && isset( $wp_query->post_count ) ) ? absint( $wp_query->post_count ) : 0;
		$remaining = $found;
		$max_pages = ( $wp_query && isset( $wp_query->max_num_pages ) ) ? absint( $wp_query->max_num_pages ) : 0;
		$ppp       = isset( $args['posts_per_page'] ) ? absint( $args['posts_per_page'] ) : 0;
		$displayed_before = 0;

		if ( ! empty( $exclude_posts_param ) ) {
			$exclude_ids = array_filter( array_map( 'absint', explode( ',', sanitize_text_field( $exclude_posts_param ) ) ) );
			$displayed_before = count( array_unique( $exclude_ids ) );
			$found            = $found + $displayed_before;
			if ( $ppp > 0 ) {
				$max_pages = (int) ceil( $found / $ppp );
			}
		}

		return array(
			'loadmore_found_posts'           => $found,
			'loadmore_post_count'            => $post_count,
			'loadmore_remaining_found_posts' => $remaining,
			'loadmore_max_num_pages'         => $max_pages,
			'loadmore_posts_per_page'        => $ppp,
			'loadmore_displayed_before'      => $displayed_before,
		);
	}
}

/**
 * Resolve `_p{post_id}` suffix for the current archive / filter loop item.
 *
 * @param int  $loop_item_id    Optional explicit loop post ID.
 * @param bool $allow_fallback  When false, never infer suffix from globals or get_the_ID().
 * @return string Empty or `_p123`.
 */
if ( ! function_exists( 'daf_get_loop_item_class_suffix' ) ) {
	function daf_get_loop_item_class_suffix( $loop_item_id = 0, $allow_fallback = true ) {
		$loop_item_id = absint( $loop_item_id );
		if ( $loop_item_id < 1 && $allow_fallback && ! empty( $GLOBALS['daf_loop_post_id'] ) ) {
			$loop_item_id = absint( $GLOBALS['daf_loop_post_id'] );
		}
		if ( $loop_item_id < 1 && $allow_fallback && function_exists( 'get_the_ID' ) ) {
			$loop_item_id = absint( get_the_ID() );
		}
		return $loop_item_id > 0 ? '_p' . $loop_item_id : '';
	}
}


/**
 * Strip Divi entrance-animation classes that stay at opacity 0 when waypoints do not run.
 *
 * @param string $html HTML fragment.
 * @return string
 */
if ( ! function_exists( 'daf_strip_entrance_animation_classes_from_html' ) ) {
	function daf_strip_entrance_animation_classes_from_html( $html ) {
		if ( ! is_string( $html ) || '' === $html ) {
			return $html;
		}
		$html = preg_replace( '/\s*et_animated(?=\s|")/', '', $html );
		$html = preg_replace( '/\s*et-waypoint(?=\s|")/', '', $html );
		return $html;
	}
}

/**
 * Inline JS: reveal loop / repeater items that still have Divi entrance-animation classes.
 *
 * @return string
 */
if ( ! function_exists( 'daf_get_archive_loop_custom_layout_reveal_inline_js' ) ) {
	function daf_get_archive_loop_custom_layout_reveal_inline_js() {
		return <<<'JS'
(function($) {
	function dafGetLoopRevealScopes(root) {
		if (root) {
			var $root = $(root);
			var $scoped = $root.closest('.divi-filter-archive-loop, .et_pb_de_mach_archive_loop, .dmach-grid-sizes');
			return $scoped.length ? $scoped : $root;
		}
		return $('.divi-filter-archive-loop.main-loop, .et_pb_de_mach_archive_loop .dmach-grid-sizes, .dmach-grid-sizes.repeater-cont');
	}
	function dafRevealArchiveLoopCards(root) {
		var $scopes = dafGetLoopRevealScopes(root);
		if (!$scopes.length) {
			return;
		}
		$scopes.each(function() {
			$(this).find('.dmach-grid-item .et_animated, .dmach-grid-item .et-waypoint, .et_animated, .et-waypoint')
				.removeClass('et_animated et-waypoint');
		});
		if (typeof window.et_pb_init_modules === 'function') {
			$(window).trigger('et_pb_init_modules');
		}
		if (typeof window.et_pb_init === 'function') {
			window.et_pb_init();
		}
	}
	$(function() {
		dafRevealArchiveLoopCards();
	});
	$(document).on('de_ajaxfilter_ajax_success daf_loadmore_complete', function(e, ctx) {
		dafRevealArchiveLoopCards(ctx && ctx.container ? ctx.container : null);
	});
})(jQuery);
JS;
	}
}

/**
 * Divi Machine Slick carousel asset URLs for AJAX filter / load-more re-init.
 *
 * @return array{js?:string,css?:string}
 */
if ( ! function_exists( 'daf_get_dmach_slick_asset_urls' ) ) {
	function daf_get_dmach_slick_asset_urls() {
		if ( ! defined( 'DE_DMACH_PATH_URL' ) ) {
			return array();
		}

		$base = trailingslashit( DE_DMACH_PATH_URL );
		$ver  = defined( 'DE_DMACH_VERSION' ) ? DE_DMACH_VERSION : null;

		return array(
			'js'  => add_query_arg( $ver ? array( 'ver' => $ver ) : array(), $base . 'js/slick.min.js' ),
			'css' => add_query_arg( $ver ? array( 'ver' => $ver ) : array(), $base . 'css/slick-css.min.css' ),
		);
	}
}

/**
 * Enqueue Divi Machine Slick assets on pages that may render gallery sliders in loop layouts.
 */
if ( ! function_exists( 'daf_enqueue_dmach_slick_assets' ) ) {
	function daf_enqueue_dmach_slick_assets() {
		if ( ! defined( 'DE_DMACH_PATH_URL' ) || ! defined( 'DE_DMACH_VERSION' ) ) {
			return;
		}

		static $enqueued = false;

		if ( $enqueued ) {
			return;
		}

		$enqueued = true;

		wp_enqueue_script(
			'dmach-carousel-js',
			DE_DMACH_PATH_URL . '/js/slick.min.js',
			array( 'jquery' ),
			DE_DMACH_VERSION,
			true
		);
		wp_enqueue_style(
			'dmach-carousel-css',
			DE_DMACH_PATH_URL . '/css/slick-css.min.css',
			array(),
			DE_DMACH_VERSION
		);
	}
}

/**
 * Enqueue inline JS that reveals scoped loop / repeater entrance animations.
 */
if ( ! function_exists( 'daf_enqueue_loop_entrance_animation_reveal_script' ) ) {
	function daf_enqueue_loop_entrance_animation_reveal_script() {
		static $enqueued = false;

		if ( $enqueued || ! function_exists( 'daf_get_archive_loop_custom_layout_reveal_inline_js' ) ) {
			return;
		}

		$enqueued = true;

		if ( ! wp_script_is( 'divi-filter-js', 'registered' ) ) {
			$script_url = defined( 'DE_DMACH_PATH_URL' ) ? DE_DMACH_PATH_URL : '';
			if ( '' === $script_url ) {
				return;
			}
			wp_register_script(
				'divi-filter-js',
				trailingslashit( $script_url ) . 'js/divi-filter.min.js',
				array( 'jquery' ),
				defined( 'DE_DMACH_VERSION' ) ? DE_DMACH_VERSION : false,
				true
			);
		}

		wp_enqueue_script( 'divi-filter-js' );
		wp_add_inline_script( 'divi-filter-js', daf_get_archive_loop_custom_layout_reveal_inline_js(), 'after' );
	}
}

/**
 * Strip Divi entrance-animation classes that stay hidden when loop class names are scoped.
 *
 * @param string $html HTML fragment.
 * @return string
 */
if ( ! function_exists( 'daf_strip_archive_loop_entrance_animation_classes' ) ) {
	function daf_strip_archive_loop_entrance_animation_classes( $html ) {
		if ( ! is_string( $html ) || '' === $html ) {
			return $html;
		}
		if ( empty( $GLOBALS['current_in_archive_loop'] ) || 'archive_loop' !== $GLOBALS['current_in_archive_loop'] ) {
			return $html;
		}
		return daf_strip_entrance_animation_classes_from_html( $html );
	}
}

/**
 * Render one archive/filter loop item using a Divi custom loop layout CPT (scoped classes + per-item suffix).
 *
 * @param int $layout_id    Custom loop layout post ID.
 * @param int $post_id      Render context post ID (loop post for post loops; page/layout post for term loops).
 * @param int $scope_id     Per-loop scope id (from data-daf-loadmore-scope-id).
 * @param int $loop_item_id Optional per-card id for class/CSS isolation. Post loops leave this 0 (uses $post_id).
 *                          Term loops (e.g. Divi Machine Category Loop) pass the term id so each card stays unique
 *                          without treating the term id as a WordPress post.
 * @return string HTML (may include per-item <style>).
 */
if ( ! function_exists( 'daf_render_loop_custom_layout_for_post' ) ) {
	function daf_render_loop_custom_layout_for_post( $layout_id, $post_id, $scope_id = 0, $loop_item_id = 0 ) {
		$layout_id = absint( $layout_id );
		$post_id   = absint( $post_id );
		if ( $layout_id < 1 || $post_id < 1 ) {
			return '';
		}

		$loop_item_id = $loop_item_id > 0 ? absint( $loop_item_id ) : $post_id;

		$scope_id = $scope_id > 0 ? max( 1, absint( $scope_id ) ) : ( function_exists( 'daf_allocate_frontend_loop_class_scope_id' ) ? daf_allocate_frontend_loop_class_scope_id() : 1 );

		$saved_scope    = isset( $GLOBALS['daf_machine_loop_class_scope_id'] ) ? (int) $GLOBALS['daf_machine_loop_class_scope_id'] : 0;
		$saved_loop     = isset( $GLOBALS['current_in_archive_loop'] ) ? $GLOBALS['current_in_archive_loop'] : '';
		$saved_daf_post = array_key_exists( 'daf_loop_post_id', $GLOBALS ) ? $GLOBALS['daf_loop_post_id'] : null;

		$GLOBALS['daf_loop_post_id']                = $post_id;
		$GLOBALS['daf_machine_loop_class_scope_id'] = $scope_id;
		$GLOBALS['current_in_archive_loop']         = 'archive_loop';

		try {
			if ( function_exists( 'daf_rest_bootstrap_divi_builder' ) ) {
				daf_rest_bootstrap_divi_builder( array( 'layout_id' => $layout_id ) );
			}

			// Machine 7.2.3 Divi 4 path: render (Blog isolation inside daf_rest_render_divi_layout)
			// → rewrite HTML → capture/scoped styles. No snapshot/restore/force-set_style.
			// Divi 5 keeps Style::render / pending CSS via get_scoped_item_styles().
			if ( function_exists( 'daf_rest_run_with_loop_class_scope' ) ) {
				$html = daf_rest_run_with_loop_class_scope(
					$scope_id,
					function () use ( $layout_id, $post_id ) {
						if ( function_exists( 'daf_rest_render_divi_layout' ) ) {
							return daf_rest_render_divi_layout( $layout_id, $post_id );
						}
						return do_shortcode( get_post_field( 'post_content', $layout_id ) );
					}
				);
			} elseif ( function_exists( 'daf_rest_render_divi_layout' ) ) {
				$html = daf_rest_render_divi_layout( $layout_id, $post_id );
			} else {
				$html = do_shortcode( get_post_field( 'post_content', $layout_id ) );
			}

			if ( function_exists( 'daf_machine_loop_rewrite_custom_layout_html' ) ) {
				$html = daf_machine_loop_rewrite_custom_layout_html( $html, $scope_id, $loop_item_id );
			}

			if ( function_exists( 'daf_strip_archive_loop_entrance_animation_classes' ) ) {
				$html = daf_strip_archive_loop_entrance_animation_classes( $html );
			}

			$styles = function_exists( 'daf_machine_loop_get_scoped_item_styles' )
				? daf_machine_loop_get_scoped_item_styles( $scope_id, $loop_item_id, false, true, $layout_id )
				: '';

			// Drop rules whose selectors are not present on this card (leftover nested / page CSS).
			if ( '' !== trim( (string) $styles ) && function_exists( 'daf_rest_extract_et_pb_class_tokens_from_html' ) && function_exists( 'daf_rest_filter_css_to_html_class_tokens' ) ) {
				$tokens = daf_rest_extract_et_pb_class_tokens_from_html( $html );
				if ( ! empty( $tokens ) ) {
					$filtered = daf_rest_filter_css_to_html_class_tokens( $styles, $tokens );
					if ( is_string( $filtered ) && '' !== trim( $filtered ) ) {
						$styles = $filtered;
					}
				}
			}

			if ( '' !== trim( $styles ) ) {
				$escaped = function_exists( 'divi_ajax_filter_esc_previously' ) ? divi_ajax_filter_esc_previously( $styles ) : esc_html( $styles );
				$open    = function_exists( 'daf_loop_inner_style_open_tag' ) ? daf_loop_inner_style_open_tag( 'dmach_ajax_inner_styles' ) : '<div class="dmach_ajax_loop_styles_wrap" style="display:none!important" aria-hidden="true" hidden><style type="text/css" class="dmach_ajax_inner_styles">';
				$close   = function_exists( 'daf_loop_inner_style_close_tag' ) ? daf_loop_inner_style_close_tag() : '</style></div>';
				$html    = $open . $escaped . $close . $html;
			}

			return is_string( $html ) ? $html : '';
		} finally {
			$GLOBALS['daf_machine_loop_class_scope_id'] = $saved_scope;
			$GLOBALS['current_in_archive_loop']         = $saved_loop;
			if ( null !== $saved_daf_post ) {
				$GLOBALS['daf_loop_post_id'] = $saved_daf_post;
			} else {
				unset( $GLOBALS['daf_loop_post_id'] );
			}
		}
	}
}

/**
 * Render a custom no-results layout with the same df_ajax_filter class/CSS isolation as filter AJAX.
 *
 * Initial Archive Loop page load previously used a raw global-module shortcode, which kept Theme Builder
 * body class indices (e.g. et_pb_section_2_tb_body) and briefly inherited CSS from surrounding modules
 * until AJAX replaced the markup with scoped tokens.
 *
 * @param int $layout_id Divi layout / library post ID.
 * @param int $scope_id  Per-loop scope id (data-daf-loadmore-scope-id). Allocates when 0.
 * @return string HTML (may include scoped <style> wrap). Empty string when layout_id invalid.
 */
if ( ! function_exists( 'daf_render_no_results_layout_for_scope' ) ) {
	function daf_render_no_results_layout_for_scope( $layout_id, $scope_id = 0 ) {
		$layout_id = absint( $layout_id );
		if ( $layout_id < 1 ) {
			return '';
		}

		$scope_id = $scope_id > 0
			? max( 1, absint( $scope_id ) )
			: ( function_exists( 'daf_allocate_frontend_loop_class_scope_id' ) ? daf_allocate_frontend_loop_class_scope_id() : 1 );

		$saved_scope    = isset( $GLOBALS['daf_machine_loop_class_scope_id'] ) ? (int) $GLOBALS['daf_machine_loop_class_scope_id'] : 0;
		$saved_loop     = isset( $GLOBALS['current_in_archive_loop'] ) ? $GLOBALS['current_in_archive_loop'] : '';
		$saved_daf_post = array_key_exists( 'daf_loop_post_id', $GLOBALS ) ? $GLOBALS['daf_loop_post_id'] : null;

		// No-results is not a loop card — never inherit a page/post `_p{id}` suffix (SUP-24819).
		unset( $GLOBALS['daf_loop_post_id'] );
		$GLOBALS['daf_machine_loop_class_scope_id'] = $scope_id;
		$GLOBALS['current_in_archive_loop']         = 'archive_loop';

		try {
			if ( function_exists( 'daf_rest_bootstrap_divi_builder' ) ) {
				daf_rest_bootstrap_divi_builder( array( 'layout_id' => $layout_id ) );
			}

			if ( function_exists( 'daf_rest_run_with_loop_class_scope' ) ) {
				$html = daf_rest_run_with_loop_class_scope(
					$scope_id,
					static function () use ( $layout_id ) {
						if ( function_exists( 'daf_rest_render_divi_layout' ) ) {
							return daf_rest_render_divi_layout( $layout_id );
						}
						return do_shortcode( '[et_pb_row global_module="' . absint( $layout_id ) . '"][/et_pb_row]' );
					}
				);
			} elseif ( function_exists( 'daf_rest_render_divi_layout' ) ) {
				$html = daf_rest_render_divi_layout( $layout_id );
			} else {
				$html = do_shortcode( '[et_pb_row global_module="' . $layout_id . '"][/et_pb_row]' );
			}

			if ( ! is_string( $html ) || '' === $html ) {
				return '';
			}

			if ( function_exists( 'daf_rest_rewrite_ajax_loop_html_classes' ) ) {
				$html = daf_rest_rewrite_ajax_loop_html_classes( $html, $scope_id, 0, false );
			} elseif ( function_exists( 'daf_machine_loop_rewrite_custom_layout_html' ) ) {
				$html = daf_machine_loop_rewrite_custom_layout_html( $html, $scope_id, 0 );
			}

			$styles = function_exists( 'daf_machine_loop_get_scoped_item_styles' )
				? daf_machine_loop_get_scoped_item_styles( $scope_id, 0, false, false, $layout_id )
				: '';

			if ( '' !== trim( $styles ) ) {
				$escaped = function_exists( 'divi_ajax_filter_esc_previously' ) ? divi_ajax_filter_esc_previously( $styles ) : esc_html( $styles );
				$open    = function_exists( 'daf_loop_inner_style_open_tag' ) ? daf_loop_inner_style_open_tag( 'dmach_ajax_inner_styles' ) : '<div class="dmach_ajax_loop_styles_wrap" style="display:none!important" aria-hidden="true" hidden><style type="text/css" class="dmach_ajax_inner_styles">';
				$close   = function_exists( 'daf_loop_inner_style_close_tag' ) ? daf_loop_inner_style_close_tag() : '</style></div>';
				$html    = $open . $escaped . $close . $html;
			}

			return $html;
		} finally {
			$GLOBALS['daf_machine_loop_class_scope_id'] = $saved_scope;
			$GLOBALS['current_in_archive_loop']         = $saved_loop;
			if ( null !== $saved_daf_post ) {
				$GLOBALS['daf_loop_post_id'] = $saved_daf_post;
			} else {
				unset( $GLOBALS['daf_loop_post_id'] );
			}
		}
	}
}

/**
 * Resolve per-loop scope id from legacy filter AJAX POST (pagination / filter).
 *
 * @return int >= 1
 */
if ( ! function_exists( 'daf_resolve_filter_ajax_class_scope_id' ) ) {
	function daf_resolve_filter_ajax_class_scope_id() {
		// phpcs:disable WordPress.Security.NonceVerification.Missing -- Legacy filter/load-more AJAX; scope id is not security-sensitive.
		if ( isset( $_POST['daf_filter_scope_id'] ) && '' !== $_POST['daf_filter_scope_id'] ) {
			return max( 1, absint( wp_unslash( $_POST['daf_filter_scope_id'] ) ) );
		}
		if ( isset( $_POST['daf_loadmore_scope_id'] ) && '' !== $_POST['daf_loadmore_scope_id'] ) {
			return max( 1, absint( wp_unslash( $_POST['daf_loadmore_scope_id'] ) ) );
		}
		// phpcs:enable WordPress.Security.NonceVerification.Missing
		return 1;
	}
}

/**
 * Scope Divi 5 `de_ajax_filter_{module}_{n}` order classes per Archive Loop.
 *
 * Two loops on one page both emit `.de_ajax_filter_thumbnail_0`; without a scope digit the
 * featured-loop transform (e.g. translateY) bleeds into the filtered grid. Rewrites to
 * `de_ajax_filter_{module}{scope}_{n}[_p{id}]`. Skips slugs that already end in a digit
 * (`thumbnail1`) so rewrites stay idempotent.
 *
 * @param string $content     HTML or CSS fragment.
 * @param int    $scope_id    Per-loop scope id (>= 1).
 * @param string $item_suffix Optional `_p{id}` from {@see daf_get_loop_item_class_suffix()}.
 * @param bool   $is_css      True when rewriting CSS selectors (leading `.`).
 * @return string
 */
if ( ! function_exists( 'daf_rest_scope_de_ajax_filter_module_tokens' ) ) {
	function daf_rest_scope_de_ajax_filter_module_tokens( $content, $scope_id, $item_suffix = '', $is_css = false ) {
		if ( ! is_string( $content ) || '' === $content ) {
			return $content;
		}
		$scope_id = max( 1, absint( $scope_id ) );
		if ( ! is_string( $item_suffix ) ) {
			$item_suffix = '';
		}

		$replace = static function ( $matches ) use ( $scope_id, $item_suffix, $is_css ) {
			$slug  = $matches[1];
			$index = $matches[2];
			$tb    = isset( $matches[3] ) ? $matches[3] : '';
			$wrap  = isset( $matches[4] ) ? $matches[4] : '';
			if ( preg_match( '/\d$/', $slug ) ) {
				return $matches[0];
			}
			$prefix = $is_css ? '.' : '';
			return $prefix . 'de_ajax_filter_' . $slug . $scope_id . '_' . $index . $tb . $item_suffix . $wrap;
		};

		if ( $is_css ) {
			$scoped = preg_replace_callback(
				'/\.de_ajax_filter_([a-z_]+)_(\d+)(_tb_(?:body|footer|header))?(_wrapper)?(?![0-9A-Za-z_])/i',
				$replace,
				$content
			);
		} else {
			$scoped = preg_replace_callback(
				'/(?<![0-9A-Za-z_])de_ajax_filter_([a-z_]+)_(\d+)(_tb_(?:body|footer|header))?(_wrapper)?(?=[ "\'>]|$)/i',
				$replace,
				$content
			);
		}

		return is_string( $scoped ) ? $scoped : $content;
	}
}

/**
 * Append `_p{post_id}` to scoped df_ajax_filter class tokens that do not already have it.
 *
 * @param string $content      HTML or CSS fragment.
 * @param int    $loop_item_id Loop post ID.
 * @return string
 */
if ( ! function_exists( 'daf_append_loop_item_suffix_to_scoped_tokens' ) ) {
	function daf_append_loop_item_suffix_to_scoped_tokens( $content, $loop_item_id = 0 ) {
		if ( ! is_string( $content ) || $content === '' ) {
			return $content;
		}
		$suffix = daf_get_loop_item_class_suffix( $loop_item_id );
		if ( '' === $suffix ) {
			return $content;
		}

		return preg_replace_callback(
			'/\bet_pb_df_ajax_filter_[a-z0-9_]+/i',
			static function ( $matches ) use ( $suffix ) {
				$token = $matches[0];
				if ( preg_match( '/_p\d+$/', $token ) || preg_match( '/_p\d+_tb_(?:body|footer|header)$/', $token ) || preg_match( '/_p\d+_wrapper$/', $token ) ) {
					return $token;
				}
				// Keep `_wrapper` last so it stays aligned with CSS
				// (`.et_pb_button_0_wrapper` → `…_button{scope}_{n}_p{id}_wrapper`).
				if ( preg_match( '/_wrapper$/', $token ) ) {
					return preg_replace( '/_wrapper$/', $suffix . '_wrapper', $token );
				}
				return $token . $suffix;
			},
			$content
		);
	}
}

/**
 * Rewrite module class tokens in AJAX-rendered HTML (parity with load-more, with per-loop scope).
 *
 * @param string $content      HTML fragment.
 * @param int    $scope_id     Scope from daf_rest_resolve_loop_class_scope_id().
 * @param int    $loop_item_id Optional loop post ID for per-item `_p{id}` suffix.
 * @param bool   $allow_item_suffix_fallback When false, no per-post `_p{id}` suffix is applied.
 * @return string
 */
if ( ! function_exists( 'daf_rest_rewrite_ajax_loop_html_classes' ) ) {
	function daf_rest_rewrite_ajax_loop_html_classes( $content, $scope_id, $loop_item_id = 0, $allow_item_suffix_fallback = true ) {
		if ( ! is_string( $content ) || $content === '' ) {
			return $content;
		}
		$scope_id    = max( 1, absint( $scope_id ) );
		$item_suffix = daf_get_loop_item_class_suffix( $loop_item_id, $allow_item_suffix_fallback );

		// Embedded <style> (e.g. daf-inner-layout-css) must use the CSS rewriter. The HTML token
		// pass only matches before space/quote, so selectors like `.et_pb_image_1:hover` and
		// `.et_pb_image_1.et_pb_image` stay bare, get extracted into css_output, and collide with
		// first-paint page module order classes after Load More / filter.
		$style_blocks = array();
		if ( function_exists( 'daf_rest_rewrite_ajax_loop_runtime_css_selectors' ) && false !== stripos( $content, '<style' ) ) {
			$content = preg_replace_callback(
				'/<style\b[^>]*>.*?<\/style>/is',
				static function ( $matches ) use ( &$style_blocks, $scope_id, $loop_item_id, $allow_item_suffix_fallback ) {
					$block = $matches[0];
					if ( preg_match( '/^(<style\b[^>]*>)(.*?)(<\/style>)$/is', $block, $parts ) ) {
						$css   = daf_rest_rewrite_ajax_loop_runtime_css_selectors( $parts[2], $scope_id, $loop_item_id, $allow_item_suffix_fallback );
						$block = $parts[1] . $css . $parts[3];
					}
					$key                  = '<!--DAF_STYLE_BLOCK_' . count( $style_blocks ) . '-->';
					$style_blocks[ $key ] = $block;
					return $key;
				},
				$content
			);
			if ( ! is_string( $content ) ) {
				$content = '';
			}
		}

		$neg = '(?!df_ml_|df_ajax_filter_|column_|row_|section_)';
		// Module order class + optional TB suffix + optional `_wrapper` (Button padding CSS
		// targets `%%order_class%%_wrapper %%order_class%%`; CSS rewrite already keeps `_wrapper`,
		// so HTML must rewrite it too or padding-right / icon spacing never matches).
		$content = preg_replace(
			'/et_pb_' . $neg . '([a-z|_]+)_(\d+)(_tb_(?:body|footer|header))?(_wrapper)?(?=[ "])/',
			'et_pb_df_ajax_filter_${1}' . $scope_id . '_${2}${3}${4}',
			$content
		);
		$content = daf_loadmore_scope_divi_section_row_tokens( $content, $scope_id, $loop_item_id, $allow_item_suffix_fallback );
		// Divi 5 DE modules (Thumbnail, etc.) use de_ajax_filter_{module}_{n} — scope those too.
		if ( function_exists( 'daf_rest_scope_de_ajax_filter_module_tokens' ) ) {
			$content = daf_rest_scope_de_ajax_filter_module_tokens( $content, $scope_id, $item_suffix, false );
		}
		if ( $item_suffix !== '' ) {
			$content = daf_append_loop_item_suffix_to_scoped_tokens( $content, $loop_item_id );
		}
		if ( $item_suffix !== '' ) {
			$content = daf_append_loop_item_suffix_to_scoped_tokens( $content, $loop_item_id );
		}

		if ( function_exists( 'daf_strip_archive_loop_entrance_animation_classes' ) ) {
			$content = daf_strip_archive_loop_entrance_animation_classes( $content );
		}

		if ( ! empty( $style_blocks ) ) {
			$content = str_replace( array_keys( $style_blocks ), array_values( $style_blocks ), $content );
		}

		return $content;
	}
}

/**
 * Rewrite per-post runtime CSS selectors to scoped df_ajax_filter tokens (non-structural modules only).
 *
 * @param string $css          CSS fragment from Style::render / get_style.
 * @param int    $scope_id     Scope id.
 * @param int    $loop_item_id Optional loop post ID for per-item suffix.
 * @param bool   $allow_item_suffix_fallback When false, no per-post `_p{id}` suffix is applied.
 * @return string
 */
if ( ! function_exists( 'daf_rest_rewrite_ajax_loop_runtime_css_selectors' ) ) {
	function daf_rest_rewrite_ajax_loop_runtime_css_selectors( $css, $scope_id, $loop_item_id = 0, $allow_item_suffix_fallback = true ) {
		if ( ! is_string( $css ) || '' === $css ) {
			return $css;
		}
		$scope_id    = max( 1, absint( $scope_id ) );
		$item_suffix = daf_get_loop_item_class_suffix( $loop_item_id, $allow_item_suffix_fallback );
		if ( function_exists( 'daf_rest_strip_et_builder_wrapper_prefixes_from_css' ) ) {
			$css = daf_rest_strip_et_builder_wrapper_prefixes_from_css( $css );
		}
		$neg = '(?!df_ml_|df_ajax_filter_|column_|row_|section_)';
		// Theme Builder module tokens (e.g. .et_pb_de_mach_thumbnail_0_tb_body) before the generic _(\d+) pass.
		$css = preg_replace( '/\.et_pb_' . $neg . '([a-z_]+)_(\d+)_tb_(body|footer|header)\b/', '.et_pb_df_ajax_filter_${1}' . $scope_id . '_${2}_tb_${3}', $css );
		$css = preg_replace( '/\.et_pb_(?!column_|row_|section_|df_ml_|df_ajax_filter_)([a-z_]+)_(\d+)/', '.et_pb_df_ajax_filter_${1}' . $scope_id . '_${2}' . $item_suffix, $css );
		$css = daf_loadmore_scope_divi_section_row_tokens( $css, $scope_id, $loop_item_id, $allow_item_suffix_fallback );
		if ( function_exists( 'daf_rest_scope_de_ajax_filter_module_tokens' ) ) {
			$css = daf_rest_scope_de_ajax_filter_module_tokens( $css, $scope_id, $item_suffix, true );
		}
		if ( $item_suffix !== '' ) {
			$css = daf_append_loop_item_suffix_to_scoped_tokens( $css, $loop_item_id );
		}
		return $css;
	}
}

/**
 * Allocate a per-request scope id for Machine Loop frontend / load-more class namespacing.
 *
 * Mirrors JS __dafLoadmoreScopeSeq: monotonic from 1 per request.
 *
 * @return int >= 1
 */
if ( ! function_exists( 'daf_allocate_frontend_loop_class_scope_id' ) ) {
	function daf_allocate_frontend_loop_class_scope_id() {
		static $seq = 0;
		$seq++;
		return max( 1, $seq );
	}
}

/**
 * Rewrite Machine Loop custom layout HTML to scoped df_ajax_filter tokens (parity with load-more REST).
 *
 * @param string $html     Layout HTML fragment.
 * @param int    $scope_id Per-loop scope id from daf_allocate_frontend_loop_class_scope_id().
 * @return string
 */
if ( ! function_exists( 'daf_machine_loop_rewrite_custom_layout_html' ) ) {
	function daf_machine_loop_rewrite_custom_layout_html( $html, $scope_id, $loop_item_id = 0 ) {
		if ( ! is_string( $html ) || $html === '' ) {
			return $html;
		}
		if ( function_exists( 'daf_rest_rewrite_ajax_loop_html_classes' ) ) {
			return daf_rest_rewrite_ajax_loop_html_classes( $html, $scope_id, $loop_item_id );
		}
		if ( function_exists( 'daf_loadmore_scope_divi_section_row_tokens' ) ) {
			return daf_loadmore_scope_divi_section_row_tokens( $html, max( 1, absint( $scope_id ) ) );
		}
		return $html;
	}
}

/**
 * Print accumulated Divi module styles for a Machine Loop custom layout (scoped per loop).
 *
 * @param int  $scope_id   Scope from daf_allocate_frontend_loop_class_scope_id().
 * @param int  $loop_item_id Optional loop post ID for per-item `_p{id}` suffix.
 * @param bool $is_preview True when rendering VB/preview computed output.
 * @param bool $allow_item_suffix_fallback When false (e.g. no-results layouts), never append `_p{id}` from globals.
 */
/**
 * Whether layout post content is saved as Divi 5 block format.
 *
 * @param int|string $layout_id_or_content Layout post ID or raw content.
 * @return bool
 */
if ( ! function_exists( 'daf_layout_content_uses_divi5_blocks' ) ) {
	function daf_layout_content_uses_divi5_blocks( $layout_id_or_content ) {
		if ( is_numeric( $layout_id_or_content ) ) {
			$layout_id = absint( $layout_id_or_content );
			if ( $layout_id < 1 ) {
				return false;
			}
			$content = get_post_field( 'post_content', $layout_id );
		} else {
			$content = $layout_id_or_content;
		}

		return is_string( $content ) && false !== strpos( $content, '<!-- wp:divi' );
	}
}

if ( ! function_exists( 'daf_loop_is_first_paint_request' ) ) {
	/**
	 * Whether the current request is a frontend first paint (not filter/load-more REST or AJAX).
	 *
	 * @return bool
	 */
	function daf_loop_is_first_paint_request() {
		if ( ! empty( $GLOBALS['daf_loop_rest_runtime_css_mode'] ) ) {
			return false;
		}
		if ( defined( 'REST_REQUEST' ) && REST_REQUEST ) {
			return false;
		}
		if ( defined( 'DOING_AJAX' ) && DOING_AJAX ) {
			return false;
		}
		if ( is_admin() ) {
			return false;
		}
		return true;
	}
}

if ( ! function_exists( 'daf_use_first_paint_containment' ) ) {
	/**
	 * Whether custom loop layouts should use first-paint CSS containment instead of class renaming.
	 *
	 * @return bool
	 */
	function daf_use_first_paint_containment() {
		return (bool) apply_filters( 'daf_use_first_paint_containment', true );
	}
}

if ( ! function_exists( 'daf_loop_uses_first_paint_containment' ) ) {
	/**
	 * Whether Mode A first-paint containment is active for the current request.
	 *
	 * @return bool
	 */
	function daf_loop_uses_first_paint_containment() {
		return function_exists( 'daf_loop_is_first_paint_request' )
			&& daf_loop_is_first_paint_request()
			&& function_exists( 'daf_use_first_paint_containment' )
			&& daf_use_first_paint_containment();
	}
}

if ( ! function_exists( 'daf_loop_layout_uses_first_paint_containment' ) ) {
	/**
	 * Whether a specific Divi Library layout should use first-paint CSS containment.
	 *
	 * Required by Divi 5 Machine Repeater nested custom layouts.
	 *
	 * @param int    $layout_id      Divi Library layout post ID when known.
	 * @param string $layout_content Raw layout content when no post ID is available.
	 * @return bool
	 */
	function daf_loop_layout_uses_first_paint_containment( $layout_id = 0, $layout_content = '' ) {
		if ( ! function_exists( 'daf_loop_uses_first_paint_containment' ) || ! daf_loop_uses_first_paint_containment() ) {
			return false;
		}

		if ( function_exists( 'daf_layout_content_uses_divi5_blocks' ) ) {
			if ( absint( $layout_id ) > 0 ) {
				return daf_layout_content_uses_divi5_blocks( absint( $layout_id ) );
			}
			if ( is_string( $layout_content ) && '' !== trim( $layout_content ) ) {
				return daf_layout_content_uses_divi5_blocks( $layout_content );
			}
		}

		return class_exists( 'ET\\Builder\\FrontEnd\\Module\\Style' );
	}
}

if ( ! function_exists( 'daf_loop_render_uses_first_paint_containment' ) ) {
	/**
	 * Whether Mode A containment is active for the current render (global flag or layout gate).
	 *
	 * @param int    $layout_id      Divi Library layout post ID when known.
	 * @param string $layout_content Raw layout content when no post ID is available.
	 * @return bool
	 */
	function daf_loop_render_uses_first_paint_containment( $layout_id = 0, $layout_content = '' ) {
		if ( ! empty( $GLOBALS['daf_loop_first_paint_containment'] ) ) {
			return true;
		}

		return function_exists( 'daf_loop_layout_uses_first_paint_containment' )
			&& daf_loop_layout_uses_first_paint_containment( $layout_id, $layout_content );
	}
}

if ( ! function_exists( 'daf_rest_is_isolated_style_request' ) ) {
	/**
	 * True when Divi's style buffer belongs only to this request (AJAX / REST / VB preview).
	 *
	 * @param bool $is_preview Visual Builder / computed preview render.
	 * @return bool
	 */
	function daf_rest_is_isolated_style_request( $is_preview = false ) {
		if ( $is_preview ) {
			return true;
		}
		return ( defined( 'DOING_AJAX' ) && DOING_AJAX )
			|| ( defined( 'REST_REQUEST' ) && REST_REQUEST );
	}
}

if ( ! function_exists( 'daf_machine_loop_get_scoped_item_styles' ) ) {
	/**
	 * Capture module CSS for one scoped loop / repeater item.
	 *
	 * On nested front-end page renders never reset Divi's shared buffer — that stole Theme Builder
	 * header CSS (huge breadcrumbs) and polluted repeater cards with page styles.
	 *
	 * @param int  $scope_id                   Scope from daf_allocate_frontend_loop_class_scope_id().
	 * @param int  $loop_item_id               Optional loop post/term ID for `_p{id}` suffix.
	 * @param bool $is_preview                 True when rendering VB/preview computed output.
	 * @param bool $allow_item_suffix_fallback When false, never append `_p{id}` from globals.
	 * @param int  $layout_id                  Divi Library layout post ID when known.
	 * @return string
	 */
	function daf_machine_loop_get_scoped_item_styles( $scope_id, $loop_item_id = 0, $is_preview = false, $allow_item_suffix_fallback = true, $layout_id = 0 ) {
		$scope_id  = max( 1, absint( $scope_id ) );
		$layout_id = absint( $layout_id );
		$isolated  = function_exists( 'daf_rest_is_isolated_style_request' )
			? daf_rest_is_isolated_style_request( $is_preview )
			: ( ( defined( 'DOING_AJAX' ) && DOING_AJAX ) || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || $is_preview );
		$css       = '';

		if ( function_exists( 'daf_consume_pending_loop_layout_captured_css' ) ) {
			$css = daf_consume_pending_loop_layout_captured_css();
		}

		if ( '' === trim( (string) $css ) ) {
			if ( class_exists( '\\ET\\Builder\\FrontEnd\\Module\\Style' ) ) {
				// Divi 5: keep nested Style::render / pending capture behaviour.
				if ( function_exists( 'daf_rest_consume_loop_layout_module_css' ) ) {
					$css = daf_rest_consume_loop_layout_module_css( $layout_id, $isolated );
				}
			} elseif ( class_exists( 'ET_Builder_Element' ) ) {
				// Divi 4: Machine 7.2.3 — always read internal+external after Blog isolation, then clean.
				// Do not use $clean=false here; that refused the buffers the working pack used.
				$css = function_exists( 'daf_divi4_capture_inner_layout_module_styles' )
					? daf_divi4_capture_inner_layout_module_styles( $layout_id, true )
					: ET_Builder_Element::get_style( true );
			}
		}

		if ( ! is_string( $css ) || '' === trim( $css ) ) {
			return '';
		}

		if ( function_exists( 'daf_rest_rewrite_ajax_loop_runtime_css_selectors' ) ) {
			$css = daf_rest_rewrite_ajax_loop_runtime_css_selectors( $css, $scope_id, $loop_item_id, $allow_item_suffix_fallback );
		}

		if ( function_exists( 'daf_rest_boost_structural_section_row_selector_specificity' ) ) {
			$css = daf_rest_boost_structural_section_row_selector_specificity( $css );
		}

		if ( ! $is_preview && function_exists( 'daf_divi4_ajax_filter_normalize_runtime_css_for_frontend' ) ) {
			$css = daf_divi4_ajax_filter_normalize_runtime_css_for_frontend( $css );
		}

		if ( ! $is_preview && function_exists( 'daf_rest_duplicate_et_db_builder_prefix_for_structural_scoped_selectors' ) ) {
			$css = daf_rest_duplicate_et_db_builder_prefix_for_structural_scoped_selectors( $css );
		}

		if ( ! $is_preview && function_exists( 'daf_rest_boost_scoped_module_selector_specificity' ) ) {
			$css = daf_rest_boost_scoped_module_selector_specificity( $css );
		}

		// LAST: normalize remaps builder prefixes to body #page-container, which loses to Divi's
		// `.et-db #et-boc .et-l .et_pb_section { padding: 54px 0 }`. Force the same builder prefix
		// filter AJAX uses so loop layout section/row spacing (padding 0) wins on first paint.
		if ( ! $is_preview && function_exists( 'daf_rest_force_builder_prefix_on_scoped_structural_css' ) ) {
			$css = daf_rest_force_builder_prefix_on_scoped_structural_css( $css );
		}

		return is_string( $css ) ? $css : '';
	}
}

if ( ! function_exists( 'daf_loop_inner_style_close_tag' ) ) {
	/**
	 * Closing tags for scoped loop CSS (see daf_loop_inner_style_open_tag()).
	 *
	 * @return string
	 */
	function daf_loop_inner_style_close_tag() {
		return '</style></div>';
	}
}

if ( ! function_exists( 'daf_loop_inner_style_open_tag' ) ) {
	/**
	 * Opening markup for scoped loop CSS injected beside AJAX / Visual Builder loop items.
	 *
	 * Wrapped in a hidden container so Divi 4 Visual Builder does not render the stylesheet
	 * body as visible text when computed preview HTML is injected via React; the browser
	 * still applies the rules.
	 *
	 * @param string $classes Space-separated class list.
	 * @return string
	 */
	function daf_loop_inner_style_open_tag( $classes = 'dmach_ajax_inner_styles' ) {
		return sprintf(
			'<div class="dmach_ajax_loop_styles_wrap" style="display:none!important" aria-hidden="true" hidden><style type="text/css" class="%1$s">',
			esc_attr( trim( $classes ) )
		);
	}
}

if ( ! function_exists( 'daf_machine_loop_print_scoped_layout_styles' ) ) {
	function daf_machine_loop_print_scoped_layout_styles( $scope_id, $is_preview = false, $loop_item_id = 0, $layout_id = 0 ) {
		$css = daf_machine_loop_get_scoped_item_styles( $scope_id, $loop_item_id, $is_preview, true, $layout_id );
		if ( '' === trim( $css ) ) {
			return;
		}

		$style_class = $is_preview ? 'dmach_ajax_inner_styles dmach_ajax_preview_styles' : 'dmach_ajax_inner_styles';
		$escaped_css = function_exists( 'divi_ajax_filter_esc_previously' ) ? divi_ajax_filter_esc_previously( $css ) : esc_html( $css );

		printf(
			'%1$s%2$s%3$s',
			daf_loop_inner_style_open_tag( $style_class ), // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- class list escaped in daf_loop_inner_style_open_tag().
			$escaped_css, // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- divi_ajax_filter_esc_previously or esc_html above.
			daf_loop_inner_style_close_tag() // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static closing markup.
		);
	}
}

/**
 * Push the current loop class scope and activate a nested scope.
 *
 * @param int|null $scope_id Optional explicit scope; allocates when null.
 * @return int Active scope id after push.
 */
if ( ! function_exists( 'daf_push_loop_class_scope' ) ) {
	function daf_push_loop_class_scope( $scope_id = null ) {
		global $daf_machine_loop_class_scope_id, $daf_machine_loop_class_scope_stack;

		if ( ! isset( $daf_machine_loop_class_scope_stack ) || ! is_array( $daf_machine_loop_class_scope_stack ) ) {
			$daf_machine_loop_class_scope_stack = array();
		}

		$daf_machine_loop_class_scope_stack[] = max( 0, absint( $daf_machine_loop_class_scope_id ) );

		if ( null === $scope_id ) {
			$scope_id = function_exists( 'daf_allocate_frontend_loop_class_scope_id' )
				? daf_allocate_frontend_loop_class_scope_id()
				: ( count( $daf_machine_loop_class_scope_stack ) + 1 );
		}

		$daf_machine_loop_class_scope_id = max( 1, absint( $scope_id ) );

		return $daf_machine_loop_class_scope_id;
	}
}

/**
 * Restore the previous loop class scope after daf_push_loop_class_scope().
 *
 * @return int Restored scope id (0 when stack empty).
 */
if ( ! function_exists( 'daf_pop_loop_class_scope' ) ) {
	function daf_pop_loop_class_scope() {
		global $daf_machine_loop_class_scope_id, $daf_machine_loop_class_scope_stack;

		if ( ! isset( $daf_machine_loop_class_scope_stack ) || ! is_array( $daf_machine_loop_class_scope_stack ) ) {
			$daf_machine_loop_class_scope_id = 0;
			return 0;
		}

		$previous = array_pop( $daf_machine_loop_class_scope_stack );
		$daf_machine_loop_class_scope_id = max( 0, absint( $previous ) );

		return $daf_machine_loop_class_scope_id;
	}
}

/**
 * Capture Divi module styles emitted during nested layout rendering.
 *
 * After Divi 4 Blog-isolation render, read the internal modules buffer (Machine 7.2.3 /
 * Archive Loop path). Do not rely on shared-buffer deltas after Blog isolation cleans the
 * internal buffer — that left Repeater cards without section/row padding CSS.
 *
 * @param int $scope_id     Scope for selector rewrite.
 * @param int $loop_item_id Optional loop item id for `_p{id}` suffix.
 * @param int $layout_id    Divi Library layout ID when known.
 * @return string Scoped CSS or empty string.
 */
if ( ! function_exists( 'daf_capture_scoped_nested_layout_styles' ) ) {
	function daf_capture_scoped_nested_layout_styles( $scope_id, $loop_item_id = 0, $layout_id = 0 ) {
		$scope_id  = max( 1, absint( $scope_id ) );
		$layout_id = absint( $layout_id );
		$isolated  = function_exists( 'daf_rest_is_isolated_style_request' )
			? daf_rest_is_isolated_style_request( false )
			: ( ( defined( 'DOING_AJAX' ) && DOING_AJAX ) || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) );
		$css       = '';

		if ( function_exists( 'daf_consume_pending_loop_layout_captured_css' ) ) {
			$css = daf_consume_pending_loop_layout_captured_css();
		}

		if ( '' === trim( (string) $css ) ) {
			if ( class_exists( '\\ET\\Builder\\FrontEnd\\Module\\Style' ) ) {
				// Divi 5: prefer pending nested-key capture; only drain shared post on isolated requests.
				if ( function_exists( 'daf_rest_consume_loop_layout_module_css' ) ) {
					$css = daf_rest_consume_loop_layout_module_css( $layout_id, $isolated );
				}
			} elseif ( class_exists( 'ET_Builder_Element' ) ) {
				// Divi 4: Blog isolation put card CSS in the internal buffer — capture + clean it.
				$css = function_exists( 'daf_divi4_capture_inner_layout_module_styles' )
					? daf_divi4_capture_inner_layout_module_styles( $layout_id, true )
					: ET_Builder_Element::get_style( true );

				if ( ! function_exists( 'daf_divi4_capture_inner_layout_module_styles' ) ) {
					ET_Builder_Element::clean_internal_modules_styles( false );
					global $et_pb_rendering_column_content;
					$et_pb_rendering_column_content = false;
				}
			}
		}

		if ( ! is_string( $css ) || '' === trim( $css ) ) {
			return '';
		}

		if ( function_exists( 'daf_rest_rewrite_ajax_loop_runtime_css_selectors' ) ) {
			$css = daf_rest_rewrite_ajax_loop_runtime_css_selectors( $css, $scope_id, $loop_item_id );
		}

		if ( function_exists( 'daf_rest_boost_structural_section_row_selector_specificity' ) ) {
			$css = daf_rest_boost_structural_section_row_selector_specificity( $css );
		}

		if ( function_exists( 'daf_divi4_ajax_filter_normalize_runtime_css_for_frontend' ) ) {
			$css = daf_divi4_ajax_filter_normalize_runtime_css_for_frontend( $css );
		}

		if ( function_exists( 'daf_rest_duplicate_et_db_builder_prefix_for_structural_scoped_selectors' ) ) {
			$css = daf_rest_duplicate_et_db_builder_prefix_for_structural_scoped_selectors( $css );
		}

		if ( function_exists( 'daf_rest_boost_scoped_module_selector_specificity' ) ) {
			$css = daf_rest_boost_scoped_module_selector_specificity( $css );
		}

		// padding:0 etc. must beat Divi theme `.et-db #et-boc .et-l .et_pb_section { padding: 54px 0 }`.
		if ( function_exists( 'daf_rest_force_builder_prefix_on_scoped_structural_css' ) ) {
			$css = daf_rest_force_builder_prefix_on_scoped_structural_css( $css );
		}

		return is_string( $css ) ? $css : '';
	}
}

/**
 * Render nested loop layout shortcode content under its own class scope.
 *
 * Used by Machine Repeater (and similar) on front-end first paint. Divi 4 uses Blog-module
 * style isolation (same as Archive Loop / SUP-25889) so section/row padding lands in the
 * capturable internal buffer. Divi 5 keeps private nested style keys so Theme Builder
 * headers are not drained.
 *
 * @param string $content   Layout shortcode string or post_content fragment.
 * @param int    $layout_id Optional Divi Library layout post ID.
 * @return string HTML with scoped classes and inline styles when applicable.
 */
if ( ! function_exists( 'daf_render_nested_loop_layout_content' ) ) {
	function daf_render_nested_loop_layout_content( $content, $layout_id = 0 ) {
		if ( ! is_string( $content ) || '' === $content ) {
			return '';
		}

		$layout_id = absint( $layout_id );

		$inner_scope = function_exists( 'daf_push_loop_class_scope' )
			? daf_push_loop_class_scope( null )
			: 2;

		$saved_loop_context                   = isset( $GLOBALS['current_in_archive_loop'] ) ? $GLOBALS['current_in_archive_loop'] : '';
		$GLOBALS['current_in_archive_loop'] = 'archive_loop';

		if ( function_exists( 'daf_loop_ensure_scoped_style_selector_filter' ) ) {
			daf_loop_ensure_scoped_style_selector_filter();
		}

		if ( function_exists( 'daf_rest_bootstrap_divi_builder' ) ) {
			daf_rest_bootstrap_divi_builder( $layout_id > 0 ? array( 'layout_id' => $layout_id ) : array() );
		}

		$is_divi5_content = ( function_exists( 'daf_layout_content_uses_divi5_blocks' ) && $layout_id > 0 )
			? daf_layout_content_uses_divi5_blocks( $layout_id )
			: ( strpos( $content, '<!-- wp:divi' ) !== false );

		try {
			$html = '';

			// Divi 4: Blog isolation so section/row/module CSS is capturable (padding 0, borders, etc.).
			if ( ! $is_divi5_content && function_exists( 'et_builder_render_layout' ) ) {
				$render_d4_layout = static function () use ( $content ) {
					return et_builder_render_layout( $content );
				};
				$html = function_exists( 'daf_divi4_inner_layout_run_with_captured_module_styles' )
					? daf_divi4_inner_layout_run_with_captured_module_styles( $render_d4_layout )
					: $render_d4_layout();
			}

			if ( '' === trim( (string) $html ) ) {
				if ( $is_divi5_content ) {
					$preset_processed_snapshot = function_exists( 'daf_divi_inner_layout_get_preset_selector_processed_state' )
						? daf_divi_inner_layout_get_preset_selector_processed_state()
						: null;

					if ( function_exists( 'daf_divi_inner_layout_reset_preset_selector_processed' ) ) {
						daf_divi_inner_layout_reset_preset_selector_processed();
					}

					try {
						if ( function_exists( 'daf_divi_inner_layout_before_loop_layout_item_render' ) ) {
							daf_divi_inner_layout_before_loop_layout_item_render( $content );
						} elseif ( function_exists( 'daf_divi_inner_layout_before_block_render' ) ) {
							daf_divi_inner_layout_before_block_render( $content );
						}

						$render_blocks = static function () use ( $content ) {
							return strpos( $content, '<!-- wp:' ) !== false
								? do_blocks( $content )
								: do_shortcode( $content );
						};

						$style_key = $layout_id > 0 ? 'daf_nested_loop_' . $layout_id : 'daf_nested_loop';
						if ( function_exists( 'daf_divi_inner_layout_run_nested_repeater_with_inline_module_styles' ) ) {
							$html = daf_divi_inner_layout_run_nested_repeater_with_inline_module_styles( $render_blocks, $style_key );
						} elseif ( function_exists( 'daf_divi_inner_layout_run_with_inline_module_styles' ) ) {
							$html = daf_divi_inner_layout_run_with_inline_module_styles( $render_blocks );
						} else {
							$html = $render_blocks();
						}

						if ( function_exists( 'daf_divi_inner_layout_capture_nested_post_style_css' ) ) {
							$inner_css = daf_divi_inner_layout_capture_nested_post_style_css( $content, false, '', $style_key );
							if ( '' !== $inner_css ) {
								$GLOBALS['daf_pending_loop_layout_captured_css'] = $inner_css;
							}
						}
					} finally {
						if ( function_exists( 'daf_divi_inner_layout_restore_preset_selector_processed' ) && null !== $preset_processed_snapshot ) {
							daf_divi_inner_layout_restore_preset_selector_processed( $preset_processed_snapshot );
						}
					}
				} else {
					$html = do_shortcode( $content );
				}
			}

			$loop_item_id = function_exists( 'daf_get_loop_item_class_suffix' )
				? absint( str_replace( '_p', '', daf_get_loop_item_class_suffix() ) )
				: 0;

			if ( function_exists( 'daf_machine_loop_rewrite_custom_layout_html' ) ) {
				$html = daf_machine_loop_rewrite_custom_layout_html( $html, $inner_scope, $loop_item_id );
			}

			if ( function_exists( 'daf_strip_entrance_animation_classes_from_html' ) ) {
				$html = daf_strip_entrance_animation_classes_from_html( $html );
			} elseif ( function_exists( 'daf_strip_archive_loop_entrance_animation_classes' ) ) {
				$html = daf_strip_archive_loop_entrance_animation_classes( $html );
			}

			$css = function_exists( 'daf_capture_scoped_nested_layout_styles' )
				? daf_capture_scoped_nested_layout_styles( $inner_scope, $loop_item_id, $layout_id )
				: '';

			// Keep only rules that reference classes present in this nested HTML (drop leaked page rules).
			if ( '' !== trim( (string) $css ) && function_exists( 'daf_rest_extract_et_pb_class_tokens_from_html' ) && function_exists( 'daf_rest_filter_css_to_html_class_tokens' ) ) {
				$tokens = daf_rest_extract_et_pb_class_tokens_from_html( $html );
				if ( ! empty( $tokens ) ) {
					$filtered = daf_rest_filter_css_to_html_class_tokens( $css, $tokens );
					if ( is_string( $filtered ) && '' !== trim( $filtered ) ) {
						$css = $filtered;
					}
				}
			}

			if ( '' !== $css ) {
				$escaped = function_exists( 'divi_ajax_filter_esc_previously' ) ? divi_ajax_filter_esc_previously( $css ) : esc_html( $css );
				$open    = function_exists( 'daf_loop_inner_style_open_tag' ) ? daf_loop_inner_style_open_tag( 'dmach_ajax_inner_styles dmach_nested_loop_styles' ) : '<div class="dmach_ajax_loop_styles_wrap" style="display:none!important" aria-hidden="true" hidden><style type="text/css" class="dmach_ajax_inner_styles dmach_nested_loop_styles">';
				$close   = function_exists( 'daf_loop_inner_style_close_tag' ) ? daf_loop_inner_style_close_tag() : '</style></div>';
				$html    = $open . $escaped . $close . $html;
			}

			return is_string( $html ) ? $html : '';
		} finally {
			$GLOBALS['current_in_archive_loop'] = $saved_loop_context;

			if ( function_exists( 'daf_pop_loop_class_scope' ) ) {
				daf_pop_loop_class_scope();
			}
		}
	}
}

/**
 * Run a callback with a specific loop class scope active (REST / AJAX layout render).
 *
 * @param int      $scope_id Loop scope from client or daf_allocate_frontend_loop_class_scope_id().
 * @param callable $callback Callback returning rendered output.
 * @return mixed Callback return value.
 */
if ( ! function_exists( 'daf_rest_run_with_loop_class_scope' ) ) {
	function daf_rest_run_with_loop_class_scope( $scope_id, $callback ) {
		global $daf_machine_loop_class_scope_id, $current_in_archive_loop;

		$scope_id = max( 1, absint( $scope_id ) );

		$saved_scope   = isset( $daf_machine_loop_class_scope_id ) ? $daf_machine_loop_class_scope_id : 0;
		$saved_context = isset( $current_in_archive_loop ) ? $current_in_archive_loop : '';

		$daf_machine_loop_class_scope_id = $scope_id;
		$current_in_archive_loop         = 'archive_loop';

		try {
			return call_user_func( $callback );
		} finally {
			$daf_machine_loop_class_scope_id = $saved_scope;
			$current_in_archive_loop         = $saved_context;
		}
	}
}

/**
 * Produce a stable signature string for a tax_query item so two structurally
 * identical clauses (or nested groups) can be detected as duplicates.
 *
 * @param array $item A single tax_query clause or nested group.
 * @return string Signature string for comparison.
 */
if ( ! function_exists( 'daf_tax_query_item_signature' ) ) {
	function daf_tax_query_item_signature( $item ) {
		if ( ! is_array( $item ) ) {
			return '';
		}

		// Flat clause — normalise terms to sorted array for deterministic comparison.
		if ( isset( $item['taxonomy'] ) ) {
			$terms = isset( $item['terms'] ) ? (array) $item['terms'] : array();
			sort( $terms );
			return $item['taxonomy']
				. '|' . ( isset( $item['field'] ) ? $item['field'] : 'term_id' )
				. '|' . implode( ',', $terms )
				. '|' . ( isset( $item['operator'] ) ? $item['operator'] : 'IN' );
		}

		// Nested group — build child signatures, sort them, combine.
		$children = array();
		$relation = isset( $item['relation'] ) ? strtoupper( $item['relation'] ) : 'AND';
		foreach ( $item as $k => $child ) {
			if ( $k === 'relation' || ! is_array( $child ) ) {
				continue;
			}
			$children[] = daf_tax_query_item_signature( $child );
		}
		sort( $children );
		return $relation . '{' . implode( ';', $children ) . '}';
	}
}

/**
 * Recursively check whether a tax_query array already contains a clause
 * for a given taxonomy with an IN operator. Works with nested OR/AND groups
 * that the Divi Builder produces (e.g. {relation: "OR", 0: {taxonomy: …}}).
 *
 * @param array  $tax_query      The tax_query array to search.
 * @param string $taxonomy_slug  The taxonomy to look for.
 * @return bool True if a matching clause was found.
 */
if ( ! function_exists( 'daf_tax_query_contains_taxonomy' ) ) {
	function daf_tax_query_contains_taxonomy( $tax_query, $taxonomy_slug ) {
		if ( ! is_array( $tax_query ) ) {
			return false;
		}

		foreach ( $tax_query as $key => $item ) {
			if ( $key === 'relation' || ! is_array( $item ) ) {
				continue;
			}

			// Flat clause: {taxonomy: …, terms: …}
			if ( isset( $item['taxonomy'] ) && $item['taxonomy'] === $taxonomy_slug ) {
				$op = isset( $item['operator'] ) ? $item['operator'] : 'IN';
				if ( $op === 'IN' ) {
					return true;
				}
			}

			// Nested group: {relation: "OR", 0: {…}, 1: {…}}
			if ( isset( $item['relation'] ) || ( ! isset( $item['taxonomy'] ) && ! empty( $item ) ) ) {
				if ( daf_tax_query_contains_taxonomy( $item, $taxonomy_slug ) ) {
					return true;
				}
			}
		}

		return false;
	}
}

/**
 * Whether a flat tax_query leaf clause excludes terms (NOT IN / NOT EXISTS).
 *
 * @param array $clause tax_query leaf.
 * @return bool
 */
if ( ! function_exists( 'daf_tax_query_clause_is_exclusion' ) ) {
	function daf_tax_query_clause_is_exclusion( $clause ) {
		if ( ! is_array( $clause ) || empty( $clause['taxonomy'] ) ) {
			return false;
		}

		$operator = isset( $clause['operator'] ) ? strtoupper( (string) $clause['operator'] ) : 'IN';

		return in_array( $operator, array( 'NOT IN', 'NOT EXISTS' ), true );
	}
}

/**
 * Remove inclusion tax_query clauses for a taxonomy while keeping exclusions.
 *
 * When a filter control sets a taxonomy term, baseline IN clauses for that taxonomy
 * must be replaced, but Archive Loop exclusions (e.g. Exclude Categories) must remain.
 *
 * @param array  $tax_query tax_query array (passed by reference).
 * @param string $taxonomy  Taxonomy slug being filtered.
 * @return void
 */
if ( ! function_exists( 'daf_remove_tax_query_inclusion_clauses_for_taxonomy' ) ) {
	function daf_remove_tax_query_inclusion_clauses_for_taxonomy( &$tax_query, $taxonomy ) {
		if ( ! is_array( $tax_query ) || $taxonomy === '' ) {
			return;
		}

		foreach ( $tax_query as $key => $item ) {
			if ( $key === 'relation' || ! is_array( $item ) ) {
				continue;
			}

			if ( isset( $item['taxonomy'] ) && $item['taxonomy'] === $taxonomy ) {
				if ( daf_tax_query_clause_is_exclusion( $item ) ) {
					continue;
				}
				unset( $tax_query[ $key ] );
				continue;
			}

			$is_group = isset( $item['relation'] ) || ! isset( $item['taxonomy'] );
			if ( $is_group ) {
				daf_remove_tax_query_inclusion_clauses_for_taxonomy( $tax_query[ $key ], $taxonomy );

				$has_child = false;
				foreach ( $tax_query[ $key ] as $group_key => $group_item ) {
					if ( $group_key !== 'relation' && is_array( $group_item ) ) {
						$has_child = true;
						break;
					}
				}
				if ( ! $has_child ) {
					unset( $tax_query[ $key ] );
				}
			}
		}
	}
}

/**
 * Whether decoded query args request multiple distinct post types (not placeholders).
 *
 * Archive loops can set data-filter-var `post_type` to an array. The DOM `data-posttype`
 * attribute may use a hyphen-joined token (e.g. events-location) for styling; that token
 * must not override the decoded array when resolving REST queries.
 *
 * @param mixed $post_type post_type from decoded query args.
 * @return bool
 */
if ( ! function_exists( 'daf_rest_decoded_post_type_is_multi' ) ) {
	function daf_rest_decoded_post_type_is_multi( $post_type ) {
		if ( ! isset( $post_type ) ) {
			return false;
		}

		$placeholders = array( 'auto-detect', 'autodetect', 'auto_detect', 'auto', 'detect', '' );

		if ( is_array( $post_type ) ) {
			$filtered = array();
			foreach ( $post_type as $v ) {
				$v = is_string( $v ) ? trim( $v ) : (string) $v;
				if ( $v === '' ) {
					continue;
				}
				if ( in_array( strtolower( $v ), $placeholders, true ) ) {
					continue;
				}
				$filtered[] = $v;
			}
			return count( $filtered ) > 1;
		}

		return false;
	}
}

/**
 * Expand a hyphen-joined DOM token into registered post types when the full string is not a CPT.
 *
 * Example: `events-location` with registered types `events` and `location` becomes both slugs.
 * If the full string is a registered post type, returns null (caller keeps the token).
 *
 * @param string $token Hyphen-containing slug from data-posttype or similar.
 * @return array<string>|null List of post type names, or null if no safe expansion.
 */
if ( ! function_exists( 'daf_rest_expand_hyphen_joined_post_types' ) ) {
	function daf_rest_expand_hyphen_joined_post_types( $token ) {
		if ( ! is_string( $token ) ) {
			$token = (string) $token;
		}

		$token = trim( $token );
		if ( $token === '' || strpos( $token, '-' ) === false ) {
			return null;
		}

		if ( function_exists( 'post_type_exists' ) && post_type_exists( $token ) ) {
			return null;
		}

		$parts = explode( '-', $token );
		$out   = array();

		foreach ( $parts as $part ) {
			$part = trim( $part );
			if ( $part === '' ) {
				return null;
			}
			if ( ! function_exists( 'post_type_exists' ) || ! post_type_exists( $part ) ) {
				return null;
			}
			$out[] = $part;
		}

		if ( count( $out ) < 2 ) {
			return null;
		}

		return array_values( array_unique( $out ) );
	}
}

/**
 * Walk a post type list and expand any hyphen-joined tokens that represent multiple CPTs.
 *
 * @param array $posttype_list List of post type slugs.
 * @return array
 */
if ( ! function_exists( 'daf_rest_expand_posttype_list_hyphen_tokens' ) ) {
	function daf_rest_expand_posttype_list_hyphen_tokens( $posttype_list ) {
		if ( ! is_array( $posttype_list ) || empty( $posttype_list ) ) {
			return $posttype_list;
		}

		$expanded = array();

		foreach ( $posttype_list as $pt ) {
			$pt_str = is_string( $pt ) ? trim( $pt ) : trim( (string) $pt );
			if ( $pt_str === '' ) {
				continue;
			}

			$maybe = daf_rest_expand_hyphen_joined_post_types( $pt_str );
			if ( is_array( $maybe ) && ! empty( $maybe ) ) {
				foreach ( $maybe as $m ) {
					$expanded[] = $m;
				}
			} else {
				$expanded[] = $pt_str;
			}
		}

		return array_values( array_unique( $expanded ) );
	}
}

/**
 * Extract _stock_status meta_query leaves from the decoded baseline before reset clears meta_query.
 *
 * Archive loops often encode "in stock" via meta_query while leaving stock_status query vars empty.
 * The explicit-reset path unsets meta_query; without this snapshot, Woo visibility logic may not
 * re-apply the same constraint (see stock_visibility_mode inherit + empty module_stock_status).
 *
 * @param array $meta_query WP_Query meta_query array.
 * @return array<int, array<string, mixed>> List of leaf clauses to merge back after reset handling.
 */
if ( ! function_exists( 'daf_rest_extract_baseline_stock_meta_for_reset' ) ) {
	function daf_rest_extract_baseline_stock_meta_for_reset( $meta_query ) {
		$preserved = array();
		if ( ! is_array( $meta_query ) || empty( $meta_query ) ) {
			return $preserved;
		}

		foreach ( $meta_query as $idx => $clause ) {
			if ( 'relation' === $idx || ! is_array( $clause ) ) {
				continue;
			}

			if ( isset( $clause['relation'] ) ) {
				foreach ( daf_rest_extract_baseline_stock_meta_for_reset( $clause ) as $nested ) {
					$preserved[] = $nested;
				}
				continue;
			}

			if ( empty( $clause['key'] ) || '_stock_status' !== (string) $clause['key'] ) {
				continue;
			}

			if ( ! isset( $clause['value'] ) || '' === $clause['value'] || array() === $clause['value'] ) {
				continue;
			}

			$vals  = is_array( $clause['value'] ) ? $clause['value'] : array( $clause['value'] );
			$lower = array_map(
				static function ( $v ) {
					return strtolower( trim( (string) $v ) );
				},
				$vals
			);

			$keep = in_array( 'instock', $lower, true ) || in_array( 'onbackorder', $lower, true );
			if ( ! $keep ) {
				continue;
			}

			$preserved[] = array(
				'key'     => '_stock_status',
				'value'   => $clause['value'],
				'compare' => isset( $clause['compare'] ) ? $clause['compare'] : '=',
				'type'    => isset( $clause['type'] ) ? $clause['type'] : 'CHAR',
			);
		}

		return $preserved;
	}
}

/**
 * Re-apply preserved stock meta after reset cleared decoded meta_query and filter meta was rebuilt.
 *
 * @param array $args WP_Query args (by ref).
 * @param array $preserved_clauses From daf_rest_extract_baseline_stock_meta_for_reset().
 * @return void
 */
if ( ! function_exists( 'daf_rest_merge_reset_preserved_stock_meta' ) ) {
	function daf_rest_merge_reset_preserved_stock_meta( array &$args, array $preserved_clauses ) {
		if ( empty( $preserved_clauses ) ) {
			return;
		}

		$pt = isset( $args['post_type'] ) ? $args['post_type'] : array();
		$pt = is_array( $pt ) ? $pt : array( $pt );
		if ( ! in_array( 'product', $pt, true ) && ! in_array( 'product_variation', $pt, true ) ) {
			return;
		}

		if ( ! isset( $args['meta_query'] ) || ! is_array( $args['meta_query'] ) ) {
			$args['meta_query'] = array( 'relation' => 'AND' );
		}

		$has_stock_leaf = false;
		foreach ( $args['meta_query'] as $k => $item ) {
			if ( 'relation' === $k || ! is_array( $item ) || isset( $item['relation'] ) ) {
				continue;
			}
			if ( isset( $item['key'] ) && '_stock_status' === (string) $item['key'] ) {
				$has_stock_leaf = true;
				break;
			}
		}

		if ( $has_stock_leaf ) {
			return;
		}

		foreach ( $preserved_clauses as $clause ) {
			if ( ! is_array( $clause ) || empty( $clause['key'] ) || '_stock_status' !== (string) $clause['key'] ) {
				continue;
			}
			$args['meta_query'][] = $clause;
		}
	}
}

if ( ! function_exists( 'daf_rest_resolve_on_sale_toggle' ) ) {
	/**
	 * Whether the Archive Loop / filter request should restrict to WooCommerce on-sale products.
	 *
	 * @param WP_REST_Request|null $request REST request.
	 * @param array|null           $loop_var Decoded loop_var payload.
	 * @param array                $args     Decoded query args.
	 * @return bool
	 */
	function daf_rest_resolve_on_sale_toggle( $request, $loop_var, $args ) {
		$candidates = array();

		if ( $request instanceof WP_REST_Request ) {
			foreach ( array( 'on_sale_toggle', 'onSaleToggle' ) as $param ) {
				$value = $request->get_param( $param );
				if ( null !== $value && '' !== $value ) {
					$candidates[] = $value;
				}
			}
		}

		if ( is_array( $loop_var ) ) {
			foreach ( array( 'on_sale_toggle', 'onSaleToggle' ) as $key ) {
				if ( isset( $loop_var[ $key ] ) && '' !== $loop_var[ $key ] ) {
					$candidates[] = $loop_var[ $key ];
				}
			}
		}

		if ( is_array( $args ) ) {
			foreach ( array( 'on_sale_toggle', 'onSaleToggle' ) as $key ) {
				if ( isset( $args[ $key ] ) && '' !== $args[ $key ] ) {
					$candidates[] = $args[ $key ];
				}
			}
		}

		foreach ( $candidates as $candidate ) {
			if ( filter_var( $candidate, FILTER_VALIDATE_BOOLEAN ) ) {
				return true;
			}
		}

		return false;
	}
}

if ( ! function_exists( 'daf_rest_apply_on_sale_to_query_args' ) ) {
	/**
	 * Restrict query args to on-sale product IDs (matches post-loop-query REST).
	 *
	 * @param array $args Query args.
	 * @return array
	 */
	function daf_rest_apply_on_sale_to_query_args( array $args ) {
		if ( ! function_exists( 'wc_get_product_ids_on_sale' ) ) {
			return $args;
		}

		$post_type = isset( $args['post_type'] ) ? $args['post_type'] : array();
		if ( ! is_array( $post_type ) ) {
			$post_type = array( $post_type );
		}
		if ( ! in_array( 'product', $post_type, true ) && ! in_array( 'product_variation', $post_type, true ) ) {
			return $args;
		}

		$on_sale_ids = wc_get_product_ids_on_sale();
		if ( ! empty( $on_sale_ids ) ) {
			if ( isset( $args['post__in'] ) && ! empty( $args['post__in'] ) ) {
				$args['post__in'] = array_intersect( $args['post__in'], $on_sale_ids );
			} else {
				$args['post__in'] = $on_sale_ids;
			}
		} else {
			$args['post__in'] = array( 0 );
		}

		return $args;
	}
}

if ( ! function_exists( 'daf_reset_uses_product_page_initial_post_ids' ) ) {
	/**
	 * Whether reset should rebuild post__in from hidden initial_post_ids on a single product page.
	 *
	 * Related/constrained loops on product pages often encode scope via tax_query in data-filter-var.
	 * After clearing stale tax/meta on reset (SUP-24819), restore the pool from initial_post_ids.
	 *
	 * Lives in rest-utilities (not divi/classes) so bundled plugins such as Divi Machine always load it.
	 *
	 * @param mixed $product_id Parent product ID from the filter request.
	 * @param int[] $ids        Parsed initial post IDs from the frontend.
	 * @return bool
	 */
	function daf_reset_uses_product_page_initial_post_ids( $product_id, array $ids ) {
		$ids = array_values( array_filter( array_map( 'absint', $ids ) ) );
		if ( empty( $ids ) ) {
			return false;
		}

		return absint( $product_id ) > 0;
	}
}
