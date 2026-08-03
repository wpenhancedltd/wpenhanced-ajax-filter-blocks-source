<?php
/**
 * Helper functions for rendering Divi layouts with do_blocks
 * and preventing CSS/HTML class conflicts by renaming module identifiers.
 *
 * @package Divi Ajax Filter
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use ET\Builder\FrontEnd\Assets\StaticCSS;
use ET\Builder\Packages\Module\Layout\Components\DynamicData\DynamicData;

if ( ! function_exists( 'daf_divi_inner_layout_before_block_render' ) ) {
/**
 * Register detected module types so Divi generates preset styles for inner layouts
 * (same idea as Divi Blog / Machine Carousel).
 *
 * @param string $layout_source_content Raw or processed layout post content (block markup).
 * @return void
 */
function daf_divi_inner_layout_before_block_render( $layout_source_content ) {
	if ( ! is_string( $layout_source_content ) || '' === trim( $layout_source_content ) ) {
		return;
	}
	if ( ! class_exists( 'ET\Builder\FrontEnd\Module\Style' ) ) {
		return;
	}
	if ( ! class_exists( 'ET\Builder\FrontEnd\Assets\DetectFeature' ) ) {
		return;
	}
	$all_detected_modules = \ET\Builder\FrontEnd\Assets\DetectFeature::get_block_names( $layout_source_content );
	$structural_modules   = [ 'divi/section', 'divi/row', 'divi/column' ];
	$detected_types       = array_values(
		array_filter(
			$all_detected_modules,
			static function ( $module_name ) use ( $structural_modules ) {
				return ! in_array( $module_name, $structural_modules, true );
			}
		)
	);
	\ET\Builder\FrontEnd\Module\Style::set_detected_module_types_for_inner_content( $detected_types );
}

/**
 * Reset Divi module order indexes before each archive/filter loop layout item render.
 *
 * Without this, the first loop item continues Divi's global order counter from the Theme Builder
 * page (index 0) and per-item module CSS selectors no longer match captured styles.
 *
 * @return void
 */
function daf_divi_inner_layout_reset_order_index_for_loop_item() {
	if ( class_exists( '\ET\Builder\FrontEnd\BlockParser\BlockParserBlock' ) ) {
		\ET\Builder\FrontEnd\BlockParser\BlockParserBlock::reset_order_index();
	} elseif ( class_exists( '\ET\Builder\FrontEnd\BlockParser\BlockParserStore' ) ) {
		\ET\Builder\FrontEnd\BlockParser\BlockParserStore::reset_order_index();
	}
}

/**
 * Switch Divi layout context to global_layout before rendering a custom loop layout item.
 *
 * Loop layouts rendered inside a Theme Builder body template inherit et_body_layout and receive
 * _tb_body class suffixes that collide with page section CSS. global_layout uses standard indexes
 * (et_pb_section_0, etc.) so loop card design stays isolated from TB body module rules.
 *
 * @param int $layout_id Custom loop layout post ID.
 * @return bool True when layout context was switched.
 */
function daf_divi_inner_layout_begin_global_layout_context( $layout_id = 0 ) {
	if ( ! class_exists( '\ET\Builder\FrontEnd\BlockParser\BlockParserStore' ) ) {
		return false;
	}

	$layout_id  = absint( $layout_id );
	$layout_key = $layout_id > 0 ? 'daf_loop_layout_' . $layout_id : 'daf_loop_layout';

	\ET\Builder\FrontEnd\BlockParser\BlockParserStore::set_layout(
		array(
			'id'   => $layout_key,
			'type' => 'global_layout',
		)
	);

	// Reset the global_layout order index once at the start of the loop grid so the first item
	// begins at _0, then let Divi increment across items (item 2 continues _1, _2, …) instead of
	// resetting every item. Identical class names across cards would otherwise make Divi skip
	// emitting per-item module CSS after the first item.
	if ( empty( $GLOBALS['daf_loop_global_layout_index_started'] ) ) {
		daf_divi_inner_layout_reset_order_index_for_loop_item();
		$GLOBALS['daf_loop_global_layout_index_started'] = true;
	}

	if ( ! isset( $GLOBALS['daf_loop_global_layout_context_depth'] ) ) {
		$GLOBALS['daf_loop_global_layout_context_depth'] = 0;
	}
	$GLOBALS['daf_loop_global_layout_context_depth']++;

	return true;
}

/**
 * Restore the previous Divi layout context after a custom loop layout item render.
 *
 * @return void
 */
function daf_divi_inner_layout_end_global_layout_context() {
	if ( ! class_exists( '\ET\Builder\FrontEnd\BlockParser\BlockParserStore' ) ) {
		return;
	}

	if ( empty( $GLOBALS['daf_loop_global_layout_context_depth'] ) ) {
		return;
	}

	\ET\Builder\FrontEnd\BlockParser\BlockParserStore::reset_layout();
	$GLOBALS['daf_loop_global_layout_context_depth']--;
}

/**
 * Prepare Divi 5 inner loop layout render (global layout context + order index + detected module types).
 *
 * @param string $layout_source_content Raw or processed layout post content.
 * @param int    $layout_id             Optional custom loop layout post ID.
 * @return void
 */
function daf_divi_inner_layout_before_loop_layout_item_render( $layout_source_content, $layout_id = 0 ) {
	$GLOBALS['daf_current_loop_layout_source_content'] = is_string( $layout_source_content ) ? $layout_source_content : '';
	daf_divi_inner_layout_begin_global_layout_context( $layout_id );
	daf_divi_inner_layout_before_block_render( $layout_source_content );
}

/**
 * Tear down Divi 5 inner loop layout render context.
 *
 * @return void
 */
function daf_divi_inner_layout_after_loop_layout_item_render() {
	daf_divi_inner_layout_end_global_layout_context();
}

/**
 * Whether Archive Loop first-load custom loop cards should use Divi-native continuous module
 * numbering (unique et_pb_section_N per card, like Divi 4) instead of the default scoped-class /
 * containment pipeline.
 *
 * Default OFF. The scoped-class rename path is the reliable default: it gives every loop card
 * unique class names (et_pb_df_ajax_filter_*), so loop CSS can never collide with the page and the
 * page's own module numbering is never shifted. Native continuous numbering advances Divi's global
 * module order-index across the grid, which can shift the numbers of page modules rendered after
 * the loop and fight Divi's cached/unified CSS, so it stays behind this opt-in filter:
 *   add_filter( 'daf_loop_use_native_numbering', '__return_true' );
 *
 * @return bool
 */
function daf_loop_use_native_numbering() {
	return (bool) apply_filters( 'daf_loop_use_native_numbering', false );
}

/**
 * Whether a native-numbering grid render session is currently open.
 *
 * @return bool
 */
function daf_loop_native_numbering_active() {
	return ! empty( $GLOBALS['daf_loop_native_numbering_session'] );
}

/**
 * Begin a native-numbering grid render session for a custom loop layout grid (first paint).
 *
 * Sets Divi's inner-content rendering flag for the WHOLE grid so the module order-index counter
 * continues across every card's do_blocks() parse (each card gets unique et_pb_section_N) instead
 * of being reset per item. No layout-type switch and no per-item order-index reset, so loop card
 * class indexes never collide with the page's own modules and no scoped-class renaming is needed.
 *
 * Idempotent: nested/duplicate begins are ignored (single session per grid).
 *
 * @return bool True when a new session was opened.
 */
function daf_loop_begin_native_numbering_session() {
	if ( ! empty( $GLOBALS['daf_loop_native_numbering_session'] ) ) {
		return false;
	}

	$session = array(
		'has_inner_api'      => false,
		'prev_inner'         => false,
		'order_index_snap'   => null,
	);

	// DIAGNOSTIC TOGGLE: snapshot Divi's module order-index counters before the grid and restore
	// them after, so the loop does NOT advance the page's own module numbering (page modules that
	// render AFTER the loop keep their expected et_pb_section_N and stay matched to Divi's cached /
	// unified CSS). Default OFF while we confirm the cause of page-CSS breakage.
	//   add_filter( 'daf_loop_native_restore_order_index', '__return_true' );
	if ( apply_filters( 'daf_loop_native_restore_order_index', false ) ) {
		$session['order_index_snap'] = daf_loop_get_module_order_index_snapshot();
	}

	// DIAGNOSTIC TOGGLE: the actual native-numbering behaviour (keep inner-content rendering on for
	// the whole grid so Divi increments class indexes across cards). Default ON. Turn OFF to test
	// whether this is what disturbs the page:
	//   add_filter( 'daf_loop_native_continuous_numbering', '__return_false' );
	if ( apply_filters( 'daf_loop_native_continuous_numbering', true )
		&& class_exists( 'ET\Builder\FrontEnd\BlockParser\BlockParserStore' )
		&& method_exists( 'ET\Builder\FrontEnd\BlockParser\BlockParserStore', 'set_rendering_inner_content' ) ) {
		$session['has_inner_api'] = true;
		$session['prev_inner']    = \ET\Builder\FrontEnd\BlockParser\BlockParserStore::is_rendering_inner_content();
		\ET\Builder\FrontEnd\BlockParser\BlockParserStore::set_rendering_inner_content( true );
	}

	$GLOBALS['daf_loop_native_numbering_session'] = $session;
	$GLOBALS['daf_native_loop_css_buffer']        = '';

	return true;
}

/**
 * Snapshot Divi's module order-index counters (`ET_Builder_Module_Order::$_indices`).
 *
 * @return array<string,int>|null Copy of the indices, or null if unavailable.
 */
function daf_loop_get_module_order_index_snapshot() {
	if ( ! class_exists( 'ET_Builder_Module_Order' ) ) {
		return null;
	}

	try {
		$property = new ReflectionProperty( 'ET_Builder_Module_Order', '_indices' );
		$property->setAccessible( true );
		$value = $property->getValue();

		return is_array( $value ) ? $value : null;
	} catch ( ReflectionException $e ) {
		return null;
	}
}

/**
 * Restore a previously snapshotted module order-index state.
 *
 * @param array<string,int>|null $snapshot From daf_loop_get_module_order_index_snapshot().
 * @return void
 */
function daf_loop_restore_module_order_index_snapshot( $snapshot ) {
	if ( ! is_array( $snapshot ) || ! class_exists( 'ET_Builder_Module_Order' ) ) {
		return;
	}

	try {
		$property = new ReflectionProperty( 'ET_Builder_Module_Order', '_indices' );
		$property->setAccessible( true );
		$property->setValue( null, $snapshot );
	} catch ( ReflectionException $e ) {
		return;
	}
}

/**
 * Append a card's captured module CSS to the current native-numbering session buffer.
 *
 * @param string $css Captured CSS (native, uniquely-numbered selectors).
 * @return void
 */
function daf_loop_native_numbering_append_css( $css ) {
	if ( ! is_string( $css ) || '' === trim( $css ) ) {
		return;
	}
	if ( ! isset( $GLOBALS['daf_native_loop_css_buffer'] ) ) {
		$GLOBALS['daf_native_loop_css_buffer'] = '';
	}
	$GLOBALS['daf_native_loop_css_buffer'] .= "\n" . $css;
}

/**
 * End the native-numbering grid render session and return the combined loop CSS.
 *
 * Restores Divi's previous inner-content rendering state. The returned CSS should be emitted once
 * as a single <style> block for the whole grid.
 *
 * @return string Combined loop card CSS (unwrapped).
 */
function daf_loop_end_native_numbering_session() {
	if ( empty( $GLOBALS['daf_loop_native_numbering_session'] ) ) {
		return '';
	}

	$session = $GLOBALS['daf_loop_native_numbering_session'];

	if ( ! empty( $session['has_inner_api'] )
		&& class_exists( 'ET\Builder\FrontEnd\BlockParser\BlockParserStore' ) ) {
		\ET\Builder\FrontEnd\BlockParser\BlockParserStore::set_rendering_inner_content( (bool) $session['prev_inner'] );
	}

	if ( isset( $session['order_index_snap'] ) && is_array( $session['order_index_snap'] ) ) {
		daf_loop_restore_module_order_index_snapshot( $session['order_index_snap'] );
	}

	$css = isset( $GLOBALS['daf_native_loop_css_buffer'] ) ? (string) $GLOBALS['daf_native_loop_css_buffer'] : '';

	unset( $GLOBALS['daf_loop_native_numbering_session'], $GLOBALS['daf_native_loop_css_buffer'] );

	return $css;
}

/**
 * Whether custom loop layout global color / variable CSS was already output in the document head.
 *
 * @return bool
 */
function daf_custom_loop_layout_global_vars_printed_in_head() {
	return ! empty( $GLOBALS['daf_custom_loop_layout_global_vars_printed_head'] );
}

/**
 * Mark custom loop layout global color / variable CSS as output in the document head.
 *
 * @return void
 */
function daf_mark_custom_loop_layout_global_vars_printed_in_head() {
	$GLOBALS['daf_custom_loop_layout_global_vars_printed_head'] = true;
}

/**
 * Global variable IDs referenced by a module preset (default or selected stack).
 *
 * @param string $module_name  Divi block name (e.g. divi/section).
 * @param array  $module_attrs Module attrs from the layout block.
 * @return string[]
 */
function daf_get_module_preset_global_variable_ids( $module_name, $module_attrs = array() ) {
	if ( ! class_exists( '\ET\Builder\Packages\GlobalData\GlobalPreset' )
		|| ! class_exists( '\ET\Builder\FrontEnd\Assets\DetectFeature' ) ) {
		return array();
	}

	try {
		$preset = \ET\Builder\Packages\GlobalData\GlobalPreset::get_selected_preset(
			array(
				'moduleName'  => $module_name,
				'moduleAttrs' => is_array( $module_attrs ) ? $module_attrs : array(),
			)
		);
	} catch ( \Throwable $e ) {
		return array();
	}

	if ( ! $preset->is_exist() ) {
		return array();
	}

	$payload = wp_json_encode(
		array(
			'attrs'       => $preset->get_data_attrs(),
			'styleAttrs'  => $preset->get_data_style_attrs(),
			'renderAttrs' => $preset->get_data_render_attrs(),
		)
	);

	if ( ! is_string( $payload ) || '' === $payload ) {
		return array();
	}

	return \ET\Builder\FrontEnd\Assets\DetectFeature::get_global_variable_ids( $payload );
}

/**
 * Global variable IDs from default structural module presets used by inner loop layouts.
 *
 * Sections without an explicit modulePreset still render with preset--module--divi-section--default,
 * whose CSS can reference global variables that are not present in the layout JSON itself.
 *
 * @param string $layout_source_content Layout JSON / block markup.
 * @return string[]
 */
function daf_collect_structural_module_default_preset_global_variable_ids( $layout_source_content ) {
	$variable_ids = array();

	if ( ! is_string( $layout_source_content ) || ! str_contains( $layout_source_content, 'wp:divi/' ) ) {
		return $variable_ids;
	}

	$module_needles = array(
		'divi/section' => 'wp:divi/section',
		'divi/row'     => 'wp:divi/row',
		'divi/column'  => 'wp:divi/column',
	);

	foreach ( $module_needles as $module_name => $needle ) {
		if ( str_contains( $layout_source_content, $needle ) ) {
			$variable_ids = array_merge( $variable_ids, daf_get_module_preset_global_variable_ids( $module_name, array() ) );
		}
	}

	if ( ! function_exists( 'parse_blocks' ) || ! str_contains( $layout_source_content, 'wp:divi/section' ) ) {
		return array_values( array_unique( array_filter( $variable_ids ) ) );
	}

	$walker = function ( $blocks ) use ( &$walker, &$variable_ids ) {
		foreach ( $blocks as $block ) {
			if ( ! empty( $block['blockName'] ) && 'divi/section' === $block['blockName'] ) {
				$attrs = ( isset( $block['attrs'] ) && is_array( $block['attrs'] ) ) ? $block['attrs'] : array();
				if ( ! empty( $attrs['modulePreset'] ) ) {
					$variable_ids = array_merge(
						$variable_ids,
						daf_get_module_preset_global_variable_ids( 'divi/section', $attrs )
					);
				}
			}
			if ( ! empty( $block['innerBlocks'] ) && is_array( $block['innerBlocks'] ) ) {
				$walker( $block['innerBlocks'] );
			}
		}
	};

	$walker( parse_blocks( $layout_source_content ) );

	return array_values( array_unique( array_filter( $variable_ids ) ) );
}

/**
 * Collect global color and variable IDs referenced by a custom loop layout.
 *
 * @param string $layout_source_content Layout JSON / block markup.
 * @return array{color_ids: string[], variable_ids: string[]}
 */
function daf_collect_referenced_global_asset_ids_from_layout_content( $layout_source_content ) {
	$result = array(
		'color_ids'    => array(),
		'variable_ids' => array(),
	);

	if ( ! is_string( $layout_source_content ) || '' === trim( $layout_source_content ) ) {
		return $result;
	}

	if ( ! class_exists( '\ET\Builder\FrontEnd\Assets\DetectFeature' ) ) {
		return $result;
	}

	$detect_feature = '\ET\Builder\FrontEnd\Assets\DetectFeature';

	$result['color_ids'] = array_merge(
		$detect_feature::get_global_color_ids( $layout_source_content ),
		$detect_feature::get_preset_global_color_ids( $layout_source_content )
	);

	if ( method_exists( $detect_feature, 'get_page_global_variable_ids' ) ) {
		$result['variable_ids'] = $detect_feature::get_page_global_variable_ids( $layout_source_content );
	} else {
		$result['variable_ids'] = array_merge(
			$detect_feature::get_global_variable_ids( $layout_source_content ),
			$detect_feature::get_preset_global_variable_ids( $layout_source_content )
		);
	}

	$result['variable_ids'] = array_merge(
		$result['variable_ids'],
		daf_collect_structural_module_default_preset_global_variable_ids( $layout_source_content )
	);

	$result['color_ids']    = array_values( array_unique( array_filter( $result['color_ids'] ) ) );
	$result['variable_ids'] = array_values( array_unique( array_filter( $result['variable_ids'] ) ) );

	return $result;
}

/**
 * Build :root CSS for global colors and numeric/font variables from collected IDs.
 *
 * @param string[] $color_ids    Global color IDs.
 * @param string[] $variable_ids Global variable IDs.
 * @return string
 */
function daf_build_global_asset_css_from_ids( $color_ids, $variable_ids ) {
	if ( ! class_exists( '\ET\Builder\FrontEnd\Module\Style' ) ) {
		return '';
	}

	$css         = '';
	$color_ids   = array_values( array_unique( array_filter( (array) $color_ids ) ) );
	$variable_ids = array_values( array_unique( array_filter( (array) $variable_ids ) ) );

	if ( ! empty( $color_ids ) ) {
		$css .= \ET\Builder\FrontEnd\Module\Style::get_global_colors_style( $color_ids );
	}

	if ( ! empty( $variable_ids ) && method_exists( '\ET\Builder\FrontEnd\Module\Style', 'get_global_numeric_and_fonts_vars_style' ) ) {
		$css .= \ET\Builder\FrontEnd\Module\Style::get_global_numeric_and_fonts_vars_style( $variable_ids );
	}

	return $css;
}

/**
 * Append :root CSS for global colors and numeric/font variables referenced in layout content.
 *
 * @param string $css                   Existing CSS fragment (modified by reference).
 * @param string $layout_source_content Layout JSON / block markup.
 * @return void
 */
function daf_divi_inner_layout_append_referenced_global_variable_css( &$css, $layout_source_content ) {
	if ( daf_custom_loop_layout_global_vars_printed_in_head() ) {
		return;
	}

	$asset_ids = daf_collect_referenced_global_asset_ids_from_layout_content( $layout_source_content );
	$css      .= daf_build_global_asset_css_from_ids( $asset_ids['color_ids'], $asset_ids['variable_ids'] );
}

/**
 * Whether loop layout style capture should read Divi's `critical` priority bucket.
 *
 * On frontend first paint, `Style::render( 'critical', … )` can move loop layout module CSS into
 * the page-level `et-critical-inline-css` blob (wrong selectors, first item loses scoped styles).
 * REST/AJAX filter responses still need both priorities.
 *
 * @return bool
 */
function daf_should_include_critical_in_loop_layout_style_capture() {
	if ( ! empty( $GLOBALS['daf_loop_rest_runtime_css_mode'] ) ) {
		return true;
	}

	if ( defined( 'REST_REQUEST' ) && REST_REQUEST ) {
		return true;
	}

	if ( defined( 'DOING_AJAX' ) && DOING_AJAX ) {
		return true;
	}

	return false;
}

/**
 * Style render priorities to read when capturing loop layout CSS.
 *
 * @return string[]
 */
function daf_divi_inner_layout_capture_style_priorities() {
	$priorities = array( 'default' );

	if ( daf_should_include_critical_in_loop_layout_style_capture() ) {
		$priorities[] = 'critical';
	}

	return $priorities;
}

/**
 * Resolve which Style::render groups to read for inner layout CSS capture.
 *
 * @param bool|string $include_presets false | true | 'scoped' (presetNested + presetGroup only).
 * @return string[]
 */
function daf_divi_inner_layout_capture_style_groups( $include_presets ) {
	if ( 'scoped' === $include_presets ) {
		if ( function_exists( 'daf_divi_inner_layout_should_append_first_paint_preset_css' )
			&& daf_divi_inner_layout_should_append_first_paint_preset_css() ) {
			return array( 'presetNested', 'preset', 'presetGroup', 'module' );
		}

		return array( 'presetNested', 'presetGroup', 'module' );
	}

	if ( $include_presets ) {
		return array( 'presetNested', 'preset', 'presetGroup', 'module' );
	}

	return array( 'module' );
}

/**
 * Read Divi's cached style key (Theme Builder layout id or `post`).
 *
 * @return int|string|null Null when unavailable.
 */
function daf_divi_inner_layout_get_style_key_cache() {
	if ( ! class_exists( 'ET\Builder\FrontEnd\Module\Style' ) ) {
		return null;
	}

	try {
		$reflection = new ReflectionClass( 'ET\Builder\FrontEnd\Module\Style' );
		$property   = $reflection->getProperty( '_style_key_cache' );
		$property->setAccessible( true );

		return $property->getValue();
	} catch ( ReflectionException $e ) {
		return null;
	}
}

/**
 * Override Divi's cached style key for isolated nested renders.
 *
 * Divi only trusts `_style_key_cache` when `_style_key_cache_context` matches the current
 * Theme Builder / post signature. Setting the key alone is ignored on TB pages, so nested
 * Repeater CSS lands in the TB layout bucket, survives clear('post'), and bleeds onto the page
 * as bare `.et-db #et-boc .et-l .et_pb_column_0` rules.
 *
 * @param int|string|null $style_key `post`, a layout id, or null to recompute on next add.
 * @param bool            $restore   When true, pop the previous key+context pair (pass the value returned by the matching force call).
 * @return int|string|null Previous cached key.
 */
function daf_divi_inner_layout_set_style_key_cache( $style_key, $restore = false ) {
	static $stack = array();

	if ( ! class_exists( 'ET\Builder\FrontEnd\Module\Style' ) ) {
		return null;
	}

	try {
		$reflection   = new ReflectionClass( 'ET\Builder\FrontEnd\Module\Style' );
		$cache_prop   = $reflection->getProperty( '_style_key_cache' );
		$context_prop = $reflection->getProperty( '_style_key_cache_context' );
		$cache_prop->setAccessible( true );
		$context_prop->setAccessible( true );

		if ( $restore ) {
			if ( empty( $stack ) ) {
				$cache_prop->setValue( null, $style_key );
				return $style_key;
			}
			$saved = array_pop( $stack );
			$cache_prop->setValue( null, $saved['key'] );
			$context_prop->setValue( null, $saved['context'] );
			return $saved['key'];
		}

		$previous_key     = $cache_prop->getValue();
		$previous_context = $context_prop->getValue();

		$stack[] = array(
			'key'     => $previous_key,
			'context' => $previous_context,
		);

		// Prime context signature to the current render context (tb:id / post / wp:id).
		if ( method_exists( 'ET\Builder\FrontEnd\Module\Style', 'get_style_key' ) ) {
			\ET\Builder\FrontEnd\Module\Style::get_style_key();
		}

		// Force key while keeping the freshly primed context so get_style_key() trusts the cache.
		$cache_prop->setValue( null, $style_key );

		return $previous_key;
	} catch ( ReflectionException $e ) {
		return null;
	}
}

/**
 * Snapshot Divi's preset-selector processed map so nested layouts can emit module CSS.
 *
 * @return array<string, string>|null
 */
function daf_divi_inner_layout_get_preset_selector_processed_state() {
	if ( ! class_exists( 'ET\Builder\FrontEnd\Module\Style' ) ) {
		return null;
	}

	try {
		$reflection = new ReflectionClass( 'ET\Builder\FrontEnd\Module\Style' );
		$property   = $reflection->getProperty( '_preset_selector_processed' );
		$property->setAccessible( true );
		$state = $property->getValue();

		return is_array( $state ) ? $state : array();
	} catch ( ReflectionException $e ) {
		return null;
	}
}

/**
 * Reset Divi's preset-selector processed map before nested layout render.
 *
 * @return void
 */
function daf_divi_inner_layout_reset_preset_selector_processed() {
	daf_divi_inner_layout_restore_preset_selector_processed( array() );
}

/**
 * Restore Divi's preset-selector processed map after nested layout capture.
 *
 * @param array<string, string>|null $snapshot State from daf_divi_inner_layout_get_preset_selector_processed_state().
 * @return void
 */
function daf_divi_inner_layout_restore_preset_selector_processed( $snapshot ) {
	if ( ! is_array( $snapshot ) || ! class_exists( 'ET\Builder\FrontEnd\Module\Style' ) ) {
		return;
	}

	try {
		$reflection = new ReflectionClass( 'ET\Builder\FrontEnd\Module\Style' );
		$property   = $reflection->getProperty( '_preset_selector_processed' );
		$property->setAccessible( true );
		$property->setValue( null, $snapshot );
	} catch ( ReflectionException $e ) {
		return;
	}
}

/**
 * Run a nested layout render while Divi buffers module CSS (not static-cache only).
 *
 * When Divi static CSS is already enqueued, Module.php skips Style::add() unless inline is forced.
 *
 * @param callable $callback Render callback (do_blocks / the_content).
 * @return mixed Callback return value.
 */
function daf_divi_inner_layout_run_with_inline_module_styles( $callback ) {
	$saved_enqueued               = null;
	$saved_forced_inline          = null;
	$saved_deferred_enqueued      = null;
	$saved_deferred_forced_inline = null;

	if ( class_exists( 'ET\Builder\FrontEnd\Assets\StaticCSS' ) ) {
		if ( StaticCSS::$styles_manager ) {
			$saved_enqueued      = StaticCSS::$styles_manager->enqueued;
			$saved_forced_inline = StaticCSS::$styles_manager->forced_inline;
			StaticCSS::$styles_manager->enqueued      = false;
			StaticCSS::$styles_manager->forced_inline = true;
		}

		if ( StaticCSS::$deferred_styles_manager ) {
			$saved_deferred_enqueued      = StaticCSS::$deferred_styles_manager->enqueued;
			$saved_deferred_forced_inline = StaticCSS::$deferred_styles_manager->forced_inline;
			StaticCSS::$deferred_styles_manager->enqueued      = false;
			StaticCSS::$deferred_styles_manager->forced_inline = true;
		}
	}

	try {
		return call_user_func( $callback );
	} finally {
		if ( class_exists( 'ET\Builder\FrontEnd\Assets\StaticCSS' ) ) {
			if ( StaticCSS::$styles_manager ) {
				StaticCSS::$styles_manager->enqueued      = $saved_enqueued;
				StaticCSS::$styles_manager->forced_inline = $saved_forced_inline;
			}

			if ( StaticCSS::$deferred_styles_manager ) {
				StaticCSS::$deferred_styles_manager->enqueued      = $saved_deferred_enqueued;
				StaticCSS::$deferred_styles_manager->forced_inline = $saved_deferred_forced_inline;
			}
		}
	}
}

/**
 * Repeater / nested custom-layout render: isolate module CSS under a dedicated style key.
 *
 * Never writes to or clears Divi's Theme Builder header/body keys, and never clears the shared
 * `post` bucket — that was stealing header CSS. Nested rules go to `daf_nested_loop` (or a
 * caller-provided key), then {@see daf_divi_inner_layout_capture_nested_post_style_css()} reads
 * and clears only that key.
 *
 * @param callable     $callback  Render callback (do_blocks / the_content).
 * @param string|null  $style_key Optional Divi Style bucket key. Defaults to `daf_nested_loop`.
 * @return mixed Callback return value.
 */
function daf_divi_inner_layout_run_nested_repeater_with_inline_module_styles( $callback, $style_key = null ) {
	$saved_enqueued               = null;
	$saved_forced_inline          = null;
	$saved_deferred_enqueued      = null;
	$saved_deferred_forced_inline = null;
	$saved_forced_inline_styles   = null;
	$saved_style_key_cache        = null;

	$style_key = is_string( $style_key ) && '' !== $style_key ? $style_key : 'daf_nested_loop';

	// Refuse keys that would touch Theme Builder layouts or the shared page/post bucket.
	if ( is_numeric( $style_key ) || 'post' === $style_key ) {
		$style_key = 'daf_nested_loop';
	}

	// Stack so nested Repeater-inside-Repeater layouts can capture+clear their private key
	// without wiping the parent's key — capture pops; outer capture still reads the right bucket.
	if ( ! isset( $GLOBALS['daf_nested_loop_style_key_stack'] ) || ! is_array( $GLOBALS['daf_nested_loop_style_key_stack'] ) ) {
		$GLOBALS['daf_nested_loop_style_key_stack'] = array();
	}
	$GLOBALS['daf_nested_loop_style_key_stack'][] = $style_key;
	$GLOBALS['daf_nested_loop_style_key']         = $style_key;

	// Do NOT call isolate/clear on Divi's `post` or TB layout buckets — that steals header CSS.
	// Ensure only our dedicated key starts empty for this row.
	if ( class_exists( 'ET\Builder\FrontEnd\Module\Style' )
		&& method_exists( 'ET\Builder\FrontEnd\Module\Style', 'clear_styles_for_key' ) ) {
		\ET\Builder\FrontEnd\Module\Style::clear_styles_for_key( $style_key );
	}

	if ( function_exists( 'daf_divi_inner_layout_set_style_key_cache' ) ) {
		$saved_style_key_cache = daf_divi_inner_layout_set_style_key_cache( $style_key );
	}

	if ( class_exists( 'ET\Builder\FrontEnd\Assets\StaticCSS' ) ) {
		$saved_forced_inline_styles    = StaticCSS::$forced_inline_styles;
		StaticCSS::$forced_inline_styles = true;

		if ( StaticCSS::$styles_manager ) {
			$saved_enqueued      = StaticCSS::$styles_manager->enqueued;
			$saved_forced_inline = StaticCSS::$styles_manager->forced_inline;
			StaticCSS::$styles_manager->enqueued      = false;
			StaticCSS::$styles_manager->forced_inline = true;
		}

		if ( StaticCSS::$deferred_styles_manager ) {
			$saved_deferred_enqueued      = StaticCSS::$deferred_styles_manager->enqueued;
			$saved_deferred_forced_inline = StaticCSS::$deferred_styles_manager->forced_inline;
			StaticCSS::$deferred_styles_manager->enqueued      = false;
			StaticCSS::$deferred_styles_manager->forced_inline = true;
		}
	}

	try {
		return call_user_func( $callback );
	} finally {
		if ( function_exists( 'daf_divi_inner_layout_set_style_key_cache' ) ) {
			daf_divi_inner_layout_set_style_key_cache( $saved_style_key_cache, true );
		}

		if ( class_exists( 'ET\Builder\FrontEnd\Assets\StaticCSS' ) ) {
			StaticCSS::$forced_inline_styles = $saved_forced_inline_styles;

			if ( StaticCSS::$styles_manager ) {
				StaticCSS::$styles_manager->enqueued      = $saved_enqueued;
				StaticCSS::$styles_manager->forced_inline = $saved_forced_inline;
			}

			if ( StaticCSS::$deferred_styles_manager ) {
				StaticCSS::$deferred_styles_manager->enqueued      = $saved_deferred_enqueued;
				StaticCSS::$deferred_styles_manager->forced_inline = $saved_deferred_forced_inline;
			}
		}
	}
}

/**
 * Whether inner loop layout source or captured CSS references a Divi icon font family.
 *
 * @param string $layout_source_content Layout JSON / shortcode source.
 * @param string $inner_css             Captured module CSS from a finished render.
 * @param string $font_family           FontAwesome or ETmodules.
 * @return bool
 */
function daf_inner_layout_needs_icon_font( $layout_source_content, $inner_css, $font_family ) {
	$haystacks = array_filter(
		array(
			is_string( $layout_source_content ) ? $layout_source_content : '',
			is_string( $inner_css ) ? $inner_css : '',
		)
	);

	if ( empty( $haystacks ) ) {
		return false;
	}

	$needle      = 'FontAwesome' === $font_family ? 'FontAwesome' : 'ETmodules';
	$detect_type = 'FontAwesome' === $font_family ? 'fa' : 'divi';

	foreach ( $haystacks as $haystack ) {
		if ( false !== stripos( $haystack, $needle ) ) {
			return true;
		}

		if ( class_exists( 'ET\Builder\FrontEnd\Assets\DetectFeature' ) ) {
			$has_block     = str_contains( $haystack, '<!-- wp:divi' );
			$has_shortcode = str_contains( $haystack, '[et_pb_' );

			if ( $has_block || $has_shortcode ) {
				if ( \ET\Builder\FrontEnd\Assets\DetectFeature::has_icon_font(
					$haystack,
					$detect_type,
					array(
						'has_block'     => $has_block,
						'has_shortcode' => $has_shortcode,
					)
				) ) {
					return true;
				}
			}
		}
	}

	return false;
}

/**
 * Enqueue Divi icon fonts used by archive / machine loop inner layouts on the parent page.
 *
 * Inner layouts inject per-item module CSS, but the parent request does not scan the loop
 * template for icon fonts, so @font-face rules for FontAwesome may be missing.
 *
 * @param string $layout_source_content Layout JSON / shortcode source.
 * @param string $inner_css             Optional captured module CSS from the render.
 * @return void
 */
function daf_enqueue_inner_layout_icon_fonts( $layout_source_content, $inner_css = '' ) {
	if ( ! isset( $GLOBALS['daf_inner_layout_icon_fonts'] ) || ! is_array( $GLOBALS['daf_inner_layout_icon_fonts'] ) ) {
		$GLOBALS['daf_inner_layout_icon_fonts'] = array(
			'FontAwesome' => false,
			'ETmodules'   => false,
		);
	}

	$fonts = array();
	if ( daf_inner_layout_needs_icon_font( $layout_source_content, $inner_css, 'FontAwesome' ) ) {
		$fonts[] = 'FontAwesome';
	}
	if ( daf_inner_layout_needs_icon_font( $layout_source_content, $inner_css, 'ETmodules' ) ) {
		$fonts[] = 'ETmodules';
	}

	if ( empty( $fonts ) ) {
		return;
	}

	foreach ( $fonts as $font_family ) {
		$GLOBALS['daf_inner_layout_icon_fonts'][ $font_family ] = true;

		if ( class_exists( 'ET\Builder\FrontEnd\Module\Fonts' ) ) {
			\ET\Builder\FrontEnd\Module\Fonts::add( $font_family );
		} elseif ( function_exists( 'et_builder_enqueue_font' ) ) {
			et_builder_enqueue_font( $font_family );
		}
	}

	if ( ! is_admin() && ! has_action( 'wp_footer', 'daf_print_inner_layout_icon_font_fallback' ) ) {
		add_action( 'wp_footer', 'daf_print_inner_layout_icon_font_fallback', 1 );
	}
}

/**
 * Load Divi dynamic icon font CSS with #dynamic-product-dir placeholders resolved.
 *
 * @param string $css_basename CSS file name (e.g. icons_fa_all.css).
 * @return string Processed CSS or empty string.
 */
function daf_get_divi_dynamic_icon_font_css( $css_basename ) {
	static $cache = array();

	$css_basename = basename( (string) $css_basename );
	if ( '' === $css_basename ) {
		return '';
	}

	if ( isset( $cache[ $css_basename ] ) ) {
		return $cache[ $css_basename ];
	}

	$assets_dir = '';
	if ( class_exists( 'ET\Builder\FrontEnd\Assets\DynamicAssetsUtils' ) ) {
		$assets_dir = \ET\Builder\FrontEnd\Assets\DynamicAssetsUtils::get_dynamic_assets_path( false );
	} elseif ( function_exists( 'et_get_dynamic_assets_path' ) ) {
		$assets_dir = et_get_dynamic_assets_path();
	}

	if ( '' === $assets_dir ) {
		$cache[ $css_basename ] = '';
		return '';
	}

	$file = trailingslashit( $assets_dir ) . 'css/' . $css_basename;
	if ( ! is_readable( $file ) ) {
		$cache[ $css_basename ] = '';
		return '';
	}

	// phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Local theme asset.
	$css_content = file_get_contents( $file );
	if ( ! is_string( $css_content ) || '' === $css_content ) {
		$cache[ $css_basename ] = '';
		return '';
	}

	$product_uri = get_template_directory_uri();
	if ( function_exists( 'et_is_builder_plugin_active' ) && et_is_builder_plugin_active() && defined( 'ET_BUILDER_PLUGIN_URI' ) ) {
		$product_uri = ET_BUILDER_PLUGIN_URI;
	}

	$no_protocol_path      = str_replace( array( 'http:', 'https:' ), '', $product_uri );
	$files_with_url        = array( 'icons_base', 'icons_base_social', 'icons_all', 'icons_fa_all' );
	$basename_without_ext  = preg_replace( '/\.css$/', '', $css_basename );

	if ( in_array( $basename_without_ext, $files_with_url, true ) ) {
		$css_content = preg_replace( '/#dynamic-product-dir/i', $no_protocol_path, $css_content );
	}

	$cache[ $css_basename ] = trim( $css_content );
	return $cache[ $css_basename ];
}

/**
 * Late fallback: print Divi icon @font-face CSS when inner layouts render after wp_enqueue_scripts.
 *
 * @return void
 */
function daf_print_inner_layout_icon_font_fallback() {
	$needed = isset( $GLOBALS['daf_inner_layout_icon_fonts'] ) && is_array( $GLOBALS['daf_inner_layout_icon_fonts'] )
		? $GLOBALS['daf_inner_layout_icon_fonts']
		: array();

	$map = array(
		'FontAwesome' => 'icons_fa_all.css',
		'ETmodules'   => 'icons_all.css',
	);

	static $printed = array();

	foreach ( $map as $font_family => $css_file ) {
		if ( empty( $needed[ $font_family ] ) || ! empty( $printed[ $font_family ] ) ) {
			continue;
		}

		$css = daf_get_divi_dynamic_icon_font_css( $css_file );
		if ( '' === $css ) {
			continue;
		}

		$handle = 'daf-inner-layout-' . sanitize_key( $font_family );
		if ( ! wp_style_is( $handle, 'registered' ) ) {
			wp_register_style( $handle, false, array(), defined( 'DE_DF_VERSION' ) ? DE_DF_VERSION : null );
		}
		wp_enqueue_style( $handle );
		wp_add_inline_style( $handle, wp_strip_all_tags( (string) $css ) );

		$printed[ $font_family ] = true;
	}
}

/**
 * Collect CSS generated during a just-finished inner layout render: :root rules for custom global
 * colors referenced in the layout, plus preset/module groups.
 *
 * Does not clear Divi's style buffer — safe for Carousel, REST, and other shared callers.
 *
 * @param string       $layout_source_content Layout content used to detect gcid-* / gvid-* usage (saved layout JSON).
 * @param bool|string  $include_presets       false, true, or 'scoped' (presetNested + presetGroup only).
 * @return string Concatenated CSS (not wrapped in style tags).
 */
function daf_divi_inner_layout_capture_style_css( $layout_source_content, $include_presets = true ) {
	if ( ! class_exists( 'ET\Builder\FrontEnd\Module\Style' ) ) {
		return '';
	}

	$css = '';

	daf_divi_inner_layout_append_referenced_global_variable_css( $css, $layout_source_content );

	$groups     = daf_divi_inner_layout_capture_style_groups( $include_presets );
	$priorities = daf_divi_inner_layout_capture_style_priorities();

	foreach ( $groups as $group ) {
		foreach ( $priorities as $priority ) {
			$css .= \ET\Builder\FrontEnd\Module\Style::render( $priority, $group );
		}
	}

	return $css;
}

/**
 * Capture nested Repeater / inner-content CSS from Divi's isolated `post` style buffer only.
 *
 * Never reads or clears Theme Builder layout keys — avoids breaking TB header/footer styles.
 *
 * @param string       $layout_source_content Layout content used to detect gcid-* / gvid-* usage.
 * @param bool|string  $include_presets       false, true, or 'scoped' (presetNested + presetGroup only).
 * @param string       $allowed_html          Optional rendered loop item HTML. When provided under the
 *                                             'scoped' mode (and the page-global `preset` group is not
 *                                             already captured — i.e. AJAX filter/load-more Mode B),
 *                                             the `preset` group is captured too and filtered down to
 *                                             just the preset classes used in this card. Restores module
 *                                             presets (group background/radius/shadow, button colours,
 *                                             text/image presets) after pagination without injecting the
 *                                             whole page's preset blob.
 * @param string|null  $style_key_override    Optional Divi Style bucket key. Prefer this (or the stack
 *                                             from {@see daf_divi_inner_layout_run_nested_repeater_with_inline_module_styles()})
 *                                             over a cleared global — nested layouts unset the global
 *                                             mid-parent-render and were leaving parent cards with only fonts/vars.
 * @return string Concatenated CSS (not wrapped in style tags).
 */
function daf_divi_inner_layout_capture_nested_post_style_css( $layout_source_content, $include_presets = false, $allowed_html = '', $style_key_override = null ) {
	if ( ! class_exists( 'ET\Builder\FrontEnd\Module\Style' ) ) {
		return '';
	}

	$css = '';
	// Prefer override → stack (nested Repeater) → global from run_nested_repeater_… — never TB / shared post.
	$style_key = '';
	if ( is_string( $style_key_override ) && '' !== $style_key_override ) {
		$style_key = $style_key_override;
		if ( ! empty( $GLOBALS['daf_nested_loop_style_key_stack'] ) && is_array( $GLOBALS['daf_nested_loop_style_key_stack'] ) ) {
			$stack_top = end( $GLOBALS['daf_nested_loop_style_key_stack'] );
			if ( $stack_top === $style_key ) {
				array_pop( $GLOBALS['daf_nested_loop_style_key_stack'] );
			}
		}
	} elseif ( ! empty( $GLOBALS['daf_nested_loop_style_key_stack'] ) && is_array( $GLOBALS['daf_nested_loop_style_key_stack'] ) ) {
		$style_key = (string) array_pop( $GLOBALS['daf_nested_loop_style_key_stack'] );
	} elseif ( ! empty( $GLOBALS['daf_nested_loop_style_key'] ) && is_string( $GLOBALS['daf_nested_loop_style_key'] ) ) {
		$style_key = $GLOBALS['daf_nested_loop_style_key'];
	} else {
		$style_key = 'daf_nested_loop';
	}

	// Restore parent key for remaining mid-layout module CSS after a nested capture.
	if ( ! empty( $GLOBALS['daf_nested_loop_style_key_stack'] ) && is_array( $GLOBALS['daf_nested_loop_style_key_stack'] ) ) {
		$GLOBALS['daf_nested_loop_style_key'] = end( $GLOBALS['daf_nested_loop_style_key_stack'] );
	} else {
		unset( $GLOBALS['daf_nested_loop_style_key'] );
	}

	// Absolute guard: never clear Theme Builder layout ids (numeric) or the shared post bucket here.
	if ( is_numeric( $style_key ) || 'post' === $style_key ) {
		return '';
	}

	daf_divi_inner_layout_append_referenced_global_variable_css( $css, $layout_source_content );

	$groups     = daf_divi_inner_layout_capture_style_groups( $include_presets );
	$priorities = daf_divi_inner_layout_capture_style_priorities();

	// Mode B (AJAX filter/load-more): daf_divi_inner_layout_capture_style_groups() omits the
	// page-global `preset` group on REST requests, so module presets were dropped after pagination.
	// When the caller supplies the rendered card HTML we can safely capture the preset bucket here
	// (before it is cleared below) and keep only the preset classes present in this card.
	$capture_scoped_presets = ( 'scoped' === $include_presets )
		&& is_string( $allowed_html ) && '' !== $allowed_html
		&& ! in_array( 'preset', $groups, true )
		&& function_exists( 'daf_divi_inner_layout_filter_preset_css_to_html_classes' );

	// Insert `preset` in Divi's canonical order (after presetNested, before presetGroup/module) so
	// module-instance rules still override preset defaults (e.g. a group's default margin). Appending
	// it last would let the preset default win over the card's own module CSS.
	if ( $capture_scoped_presets ) {
		$insert_at = array_search( 'presetNested', $groups, true );
		$insert_at = ( false === $insert_at ) ? 0 : $insert_at + 1;
		array_splice( $groups, $insert_at, 0, array( 'preset' ) );
	}

	foreach ( $groups as $group ) {
		$group_css = '';
		foreach ( $priorities as $priority ) {
			$group_css .= \ET\Builder\FrontEnd\Module\Style::render( $priority, $group, $style_key );
		}

		if ( 'preset' === $group && $capture_scoped_presets ) {
			if ( '' === trim( $group_css ) ) {
				continue;
			}
			$group_css = daf_divi_inner_layout_filter_preset_css_to_html_classes( $group_css, $allowed_html );
			if ( '' === trim( $group_css ) ) {
				continue;
			}
		}

		$css .= $group_css;
	}

	if ( method_exists( 'ET\Builder\FrontEnd\Module\Style', 'clear_styles_for_key' ) ) {
		\ET\Builder\FrontEnd\Module\Style::clear_styles_for_key( $style_key );
	}

	return $css;
}

/**
 * Whether first-paint loop layout CSS should merge filtered preset bucket rules (borders, radius).
 *
 * @return bool
 */
function daf_divi_inner_layout_should_append_first_paint_preset_css() {
	// Native numbering keeps native class indexes and captures the preset bucket filtered to each
	// card's own used classes; it must NOT inject the page-global preset blob (which caused the
	// "same layout, different result per page" bleed under the legacy containment path).
	if ( function_exists( 'daf_loop_native_numbering_active' ) && daf_loop_native_numbering_active() ) {
		return false;
	}

	if ( ! empty( $GLOBALS['daf_loop_rest_runtime_css_mode'] ) ) {
		return false;
	}

	if ( defined( 'REST_REQUEST' ) && REST_REQUEST ) {
		return false;
	}

	if ( defined( 'DOING_AJAX' ) && DOING_AJAX ) {
		return false;
	}

	if ( ! empty( $GLOBALS['daf_loop_first_paint_containment'] ) ) {
		return true;
	}

	if ( function_exists( 'daf_loop_uses_first_paint_containment' ) && daf_loop_uses_first_paint_containment() ) {
		return true;
	}

	if ( function_exists( 'daf_loop_is_first_paint_request' ) && daf_loop_is_first_paint_request() ) {
		return true;
	}

	return false;
}

/**
 * Keep preset-bucket rules needed for section/column borders and radius; drop default padding bleed.
 *
 * @param string $css Raw preset CSS from Style::render( *, 'preset', * ).
 * @return string
 */
function daf_divi_inner_layout_filter_first_paint_preset_css( $css ) {
	if ( ! is_string( $css ) || '' === trim( $css ) ) {
		return '';
	}

	// Under first-paint containment every rule is prefixed with the loop item scope (see
	// daf_prefix_css_with_loop_item_scope), so preset CSS cannot bleed onto the page. Keep the FULL
	// preset group — button, text, image, blurb, etc. — instead of only section/row/column borders so
	// ALL loop layout module styling renders on first load, not just a subset.
	$use_containment = ( ! empty( $GLOBALS['daf_loop_first_paint_containment'] ) )
		|| ( function_exists( 'daf_loop_uses_first_paint_containment' ) && daf_loop_uses_first_paint_containment() );
	if ( $use_containment ) {
		return trim( $css );
	}

	$filtered = preg_replace_callback(
		'/([^{}]+)\{([^}]*)\}/',
		static function ( $matches ) {
			$selectors = (string) $matches[1];
			$decl      = (string) $matches[2];

			if ( ! preg_match( '/border|box-shadow|overflow|border-radius/i', $decl ) ) {
				return '';
			}

			if ( ! preg_match( '/preset--module--divi-(section|row|column)|\.et_pb_section|\.et_pb_column|\.et_pb_row/i', $selectors ) ) {
				return '';
			}

			if ( preg_match( '/preset--module--divi-section--default/i', $selectors )
				&& ! preg_match( '/border|box-shadow|border-radius/i', $decl ) ) {
				return '';
			}

			return $matches[0];
		},
		$css
	);

	return is_string( $filtered ) ? trim( $filtered ) : '';
}

/**
 * Read filtered preset CSS (borders, radius) from Divi's post bucket on first paint.
 *
 * @param int|string $style_key Style bucket key, usually `post`.
 * @return string
 */
function daf_divi_inner_layout_capture_first_paint_preset_css( $style_key = 'post' ) {
	if ( ! daf_divi_inner_layout_should_append_first_paint_preset_css() ) {
		return '';
	}

	if ( ! class_exists( 'ET\Builder\FrontEnd\Module\Style' ) ) {
		return '';
	}

	$css        = '';
	$priorities = daf_divi_inner_layout_capture_style_priorities();

	foreach ( $priorities as $priority ) {
		$css .= \ET\Builder\FrontEnd\Module\Style::render( $priority, 'preset', $style_key );
	}

	return daf_divi_inner_layout_filter_first_paint_preset_css( $css );
}

/**
 * Restrict preset CSS to only the preset classes that actually appear in a loop item's rendered
 * markup.
 *
 * Divi's `preset` style bucket is page-global: Style::render( *, 'preset', * ) returns every module
 * preset registered for the whole request (page hero sections, blurbs, columns, unrelated buttons,
 * etc.), not just the ones used inside the loop layout. Injecting that whole blob into each loop
 * card bloats the response and, worse, lets an unrelated page-level preset (e.g. a section preset
 * with `background-color:#FFFFFF !important`) override the loop card's own background depending on
 * rule order — which is why identical layouts rendered differently across pages. We keep only the
 * preset rules whose `preset--module--*` / `preset--group--*` token is present in this card's HTML.
 *
 * @param string $preset_css Preset CSS captured from Divi's preset bucket.
 * @param string $html       Rendered loop item HTML used to detect which preset classes are in use.
 * @return string
 */
function daf_divi_inner_layout_filter_preset_css_to_html_classes( $preset_css, $html ) {
	if ( ! is_string( $preset_css ) || '' === trim( $preset_css ) ) {
		return '';
	}

	// Without HTML we cannot tell which presets are used; leave the CSS untouched rather than risk
	// stripping styles the card needs.
	if ( ! is_string( $html ) || '' === $html ) {
		return $preset_css;
	}

	preg_match_all( '/preset--(?:module|group)--[A-Za-z0-9_-]+/', $html, $html_matches );
	// If the rendered HTML has no preset classes, preset-token selectors cannot match this card.
	// Use an empty allow-list so those page-global preset rules are dropped while any non-preset
	// rules in the captured CSS are preserved.
	$allowed = array_flip( $html_matches[0] ?? array() );

	$filter = static function ( $css ) use ( &$filter, $allowed ) {
		// Pull @media blocks out first so the flat rule pass below cannot mangle them, filter their
		// inner rules recursively, then restore.
		$media = array();
		$css   = preg_replace_callback(
			'/@media[^{]+\{((?:[^{}]++|\{(?:[^{}]++|\{[^{}]*+\})*+\})*+)\}/s',
			static function ( $matches ) use ( &$media, $filter ) {
				$open  = strpos( $matches[0], '{' );
				$head  = substr( $matches[0], 0, $open + 1 );
				$inner = $filter( $matches[1] );
				if ( '' === trim( $inner ) ) {
					return '';
				}
				$key           = '@@DAF_MEDIA_' . count( $media ) . '@@';
				$media[ $key ] = $head . $inner . '}';
				return $key;
			},
			$css
		);

		$css = preg_replace_callback(
			'/([^{}@]+)\{([^{}]*)\}/',
			static function ( $matches ) use ( $allowed ) {
				$selectors = preg_split( '/\s*,\s*/', trim( $matches[1] ) );
				$kept      = array();
				foreach ( $selectors as $selector ) {
					$selector = trim( $selector );
					if ( '' === $selector ) {
						continue;
					}
					preg_match_all( '/preset--(?:module|group)--[A-Za-z0-9_-]+/', $selector, $selector_presets );
					$keep = true;
					foreach ( $selector_presets[0] as $token ) {
						if ( ! isset( $allowed[ $token ] ) ) {
							$keep = false;
							break;
						}
					}
					if ( $keep ) {
						$kept[] = $selector;
					}
				}
				return empty( $kept ) ? '' : implode( ',', $kept ) . '{' . $matches[2] . '}';
			},
			$css
		);

		return empty( $media ) ? $css : strtr( $css, $media );
	};

	return trim( $filter( $preset_css ) );
}

/**
 * Merge filtered first-paint preset CSS (section/column borders, radius) into captured loop CSS.
 *
 * @param string     $css          Existing captured CSS.
 * @param int|string $style_key    Style bucket key, usually `post`.
 * @param string     $allowed_html Rendered loop item HTML; when provided the preset CSS is filtered
 *                                 down to only the preset classes used in that markup.
 * @return string
 */
function daf_divi_inner_layout_append_first_paint_preset_css( $css, $style_key = 'post', $allowed_html = '' ) {
	$extra = daf_divi_inner_layout_capture_first_paint_preset_css( $style_key );
	if ( '' === $extra ) {
		return is_string( $css ) ? $css : '';
	}

	if ( '' !== $allowed_html ) {
		$extra = daf_divi_inner_layout_filter_preset_css_to_html_classes( $extra, $allowed_html );
		if ( '' === trim( $extra ) ) {
			return is_string( $css ) ? $css : '';
		}
	}

	return ( is_string( $css ) ? $css : '' ) . $extra;
}

/**
 * Render a Divi/Gutenberg layout with do_blocks and apply class/CSS renaming
 * to prevent conflicts when the same layout is used multiple times.
 *
 * @param string   $post_content    The post content to render (typically from get_post()->post_content).
 * @param bool     $use_divi_styles Whether to capture and rename Divi styles (true for Divi modules, false for Gutenberg blocks).
 * @param int|null $context_post_id Optional. The post ID to use for dynamic content context (for loop rendering).
 * @return array Array with 'html' and 'styles' keys containing the rendered and renamed content.
 */
function daf_render_divi_layout( $post_content, $use_divi_styles = true, $context_post_id = null ) {
	if ( empty( $post_content ) ) {
		return array(
			'html'   => '',
			'styles' => '',
		);
	}

	global $post;
	$original_post = $post;
	$post_restored = false;

	// If a context post ID is provided, set up the post context for dynamic data.
	// This ensures Divi 5 dynamic content uses the correct post for ACF/meta fields.
	if ( $context_post_id ) {
		$context_post = get_post( $context_post_id );
		if ( $context_post instanceof WP_Post ) {
			$post = $context_post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- Required for dynamic content context.
			setup_postdata( $context_post );
			$post_restored = true;
		}
	}

	// Check if this is Divi 5 block content with dynamic data.
	$is_divi5_content = strpos( $post_content, '<!-- wp:divi' ) !== false;
	$has_dynamic_data = strpos( $post_content, '$variable(' ) !== false;

	daf_divi_inner_layout_before_block_render( $post_content );

	$prev_inner       = false;
	$use_loop_context = $context_post_id && class_exists( 'ET\Builder\FrontEnd\BlockParser\BlockParserStore' );
	if ( $use_loop_context ) {
		$prev_inner = \ET\Builder\FrontEnd\BlockParser\BlockParserStore::is_rendering_inner_content();
		// Must be set before get_processed_dynamic_data() so archive-title dynamic fields
		// resolve to the loop post title (not tag/category archive titles) on filtered pages.
		\ET\Builder\FrontEnd\BlockParser\BlockParserStore::set_rendering_inner_content( true );
	}

	try {
		// For Divi 5 content with dynamic data, we need to manually process the dynamic content
		// BEFORE calling do_blocks(), because BlockParser only processes dynamic data when
		// the content is being filtered through 'the_content' or 'et_builder_render_layout' filters.
		// When we call do_blocks() directly, those filters aren't active.
		if ( $is_divi5_content && $has_dynamic_data && class_exists( 'ET\Builder\Packages\Module\Layout\Components\DynamicData\DynamicData' ) ) {
			// Get the loop object for dynamic data resolution.
			$loop_object = $context_post_id ? get_post( $context_post_id ) : null;

			// Set flag to indicate we're in frontend context (not Visual Builder).
			// This allows our filter to bypass Divi Beta 7+'s permission check for custom fields.
			// @see daf_resolve_custom_field_in_rest_context()
			$GLOBALS['daf_frontend_rest_context'] = true;

			// Divi's get_processed_dynamic_data signature:
			// get_processed_dynamic_data($content, $post_id, $serialize, $loop_id, $loop_query_type, $loop_object)
			// The $loop_id parameter is actually the current post ID for loop context.
			$post_content = DynamicData::get_processed_dynamic_data(
				$post_content,
				$context_post_id ? (int) $context_post_id : null, // post_id for general context.
				false,                                             // serialize = false (Divi uses false in loop context).
				$context_post_id ? (int) $context_post_id : null, // loop_id = current post ID for loop variable resolution.
				'post',                                            // loop_query_type.
				$loop_object                                       // loop_object.
			);

			// Clear the flag after processing.
			unset( $GLOBALS['daf_frontend_rest_context'] );
		}

		$layout_content = do_blocks( $post_content );
	} finally {
		if ( $use_loop_context ) {
			\ET\Builder\FrontEnd\BlockParser\BlockParserStore::set_rendering_inner_content( $prev_inner );
		}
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

	$layout_content = daf_clean_layout_classes( $layout_content );

	$post_styles = '';

	if ( $use_divi_styles && class_exists( 'ET\Builder\FrontEnd\Module\Style' ) ) {
		$post_styles = daf_divi_inner_layout_capture_style_css( $post_content );

		if ( ! empty( $post_styles ) ) {
			$post_styles = daf_clean_layout_styles( $post_styles );
		}
	}

	if ( function_exists( 'daf_enqueue_inner_layout_icon_fonts' ) ) {
		daf_enqueue_inner_layout_icon_fonts( $post_content, $post_styles );
	}

	return array(
		'html'   => $layout_content,
		'styles' => $post_styles,
	);
}

/**
 * Rename et_pb_* class names in HTML to prevent conflicts.
 *
 * Renames classes like:
 * - et_pb_text_0 -> et_pb_df_ajax_filter_text_0
 * - et_pb_row_0_tb_body -> et_pb_df_ajax_filter_row_0_tb_body
 *
 * @param string $html The HTML content to process.
 * @return string The HTML with renamed classes.
 */
function daf_clean_layout_classes( $html ) {
	if ( empty( $html ) || ! is_string( $html ) ) {
		return $html;
	}

	// Skip tokens already renamed (nested Repeater HTML is cleaned once, then the parent would
	// otherwise produce et_pb_df_ajax_filter_df_ajax_filter_*).
	$html = preg_replace(
		'/et_pb_(?!df_ajax_filter_)([a-z_]+)_(\d+)_tb_body/',
		'et_pb_df_ajax_filter_${1}_${2}_tb_body',
		$html
	);

	// Rename generic module instance classes while being careful about boundaries (space, quote, >, or end).
	$html = preg_replace(
		'/et_pb_(?!df_ajax_filter_)([a-z_]+)_(\d+)(?=(?:[ "\'>]))/',
		'et_pb_df_ajax_filter_${1}_${2}',
		$html
	);

	return $html;
}

/**
 * Rename et_pb_* CSS selectors to match renamed HTML classes.
 *
 * Renames selectors like:
 * - .et_pb_text_0 -> .et_pb_df_ajax_filter_text_0
 * - .et_pb_row_0.et_pb_row -> .et_pb_df_ajax_filter_row_0.et_pb_row
 *
 * @param string $css The CSS content to process.
 * @return string The CSS with renamed selectors.
 */
function daf_clean_layout_styles( $css ) {
	if ( empty( $css ) || ! is_string( $css ) ) {
		return $css;
	}

	$css = preg_replace(
		'/\.et_pb_(?!df_ajax_filter_)([a-z_]+)_(\d+)/',
		'.et_pb_df_ajax_filter_${1}_${2}',
		$css
	);

	return $css;
}

/**
 * Output rendered layout HTML with optional SVG-safe output.
 *
 * @param string $html The HTML content to output.
 * @return void
 */
function daf_output_layout_html( $html ) {
	if ( empty( $html ) ) {
		return;
	}

	/**
	 * Performance fast path for Divi/Gutenberg rendered layouts.
	 * Disable on specific sites if strict sanitization is required.
	 */
	$use_standard_layout_rendering = function_exists( 'de_daf_use_standard_layout_rendering' )
		? de_daf_use_standard_layout_rendering( 'shared_layout_html', 0, '', false )
		: (bool) apply_filters( 'de_daf_trust_layout_output', false, 'shared_layout_html', 0, '' );
	if ( $use_standard_layout_rendering ) {
		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Divi-native trusted output path; filter-controlled.
		echo divi_ajax_filter_esc_previously( $html );
		return;
	}

	// Output (respecting SVG-safe output function if present).
	if ( ! function_exists( 'de_safe_output_svg' ) ) {
		echo wp_kses_post( $html ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	} else {
		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- sanitized via de_safe_output_svg
		echo de_safe_output_svg( $html );
	}
}

/**
 * Output rendered layout styles.
 *
 * @param string $styles The CSS styles to output.
 * @return void
 */
function daf_output_layout_styles( $styles ) {
	if ( empty( $styles ) ) {
		return;
	}

	static $printed_hashes = [];

	$hash = md5( $styles );

	// ✅ Prevent duplicate style output
	if ( isset( $printed_hashes[ $hash ] ) ) {
		return;
	}

	$printed_hashes[ $hash ] = true;

	echo sprintf(
		'<style type="text/css">%s</style>',
		esc_html( $styles )
	); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
}

/**
 * Render one custom loop layout item for Visual Builder preview (do_blocks only, no the_content).
 *
 * @param int|string $layout_post_id  Library layout post ID.
 * @param int        $context_post_id Current loop post ID for dynamic modules.
 * @return array{html:string,styles:string}
 */
function daf_render_custom_loop_layout_vb_item( $layout_post_id, $context_post_id = 0 ) {
	$layout_post_id  = absint( $layout_post_id );
	$context_post_id = absint( $context_post_id );

	if ( $layout_post_id <= 0 ) {
		return array(
			'html'   => '',
			'styles' => '',
		);
	}

	$layout_post = get_post( $layout_post_id );
	if ( ! $layout_post instanceof WP_Post ) {
		return array(
			'html'   => '',
			'styles' => '',
		);
	}

	$had_daf_loop   = array_key_exists( 'daf_loop_post_id', $GLOBALS );
	$saved_daf_loop = $had_daf_loop ? $GLOBALS['daf_loop_post_id'] : null;
	if ( $context_post_id > 0 ) {
		$GLOBALS['daf_loop_post_id'] = $context_post_id;
	}

	$rendered = daf_render_divi_layout(
		$layout_post->post_content,
		true,
		$context_post_id > 0 ? $context_post_id : null
	);

	if ( $had_daf_loop ) {
		$GLOBALS['daf_loop_post_id'] = $saved_daf_loop;
	} elseif ( $context_post_id > 0 ) {
		unset( $GLOBALS['daf_loop_post_id'] );
	}

	return array(
		'html'   => isset( $rendered['html'] ) ? (string) $rendered['html'] : '',
		'styles' => isset( $rendered['styles'] ) ? (string) $rendered['styles'] : '',
	);
}
}
