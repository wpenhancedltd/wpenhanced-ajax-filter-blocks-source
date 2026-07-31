<?php
/**
 * PHP file to use when rendering the block type on the server to show on the front end.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The following variables are exposed to the file:
 *     $attributes (array): The block attributes.
 *     $content (string): The block default content.
 *     $block (WP_Block): The block instance.
 *
 * @see https://github.com/WordPress/gutenberg/blob/trunk/docs/reference-guides/block-api/block-metadata.md#render
 */

if ( ! function_exists( 'daf_normalize_spacing_value' ) ) {
	/**
	 * Normalize spacing values to handle both old numeric values and new BoxControl unit-based values.
	 * 
	 * @param mixed $value The spacing value (could be numeric or include units like '50px', '10%')
	 * @param string $default_value The default value to return if $value is not set
	 * @return string The normalized value with units
	 */
	function daf_normalize_spacing_value($value, $default_value = '0') {
		if (!isset($value) || $value === '' || $value === null) {
			return $default_value;
		}
		
		if (preg_match('/[a-zA-Z%]/', $value)) {
			return esc_attr($value);
		}
		
		return intval($value) . 'px';
	}
}

if ( ! function_exists( 'daf_bool_attr_is_on' ) ) {
	/**
	 * Normalize block boolean-like attribute values.
	 *
	 * Supports booleans and legacy string values like "on"/"off".
	 *
	 * @param mixed $value
	 * @param bool  $default
	 * @return bool
	 */
	function daf_bool_attr_is_on( $value, $default = false ) {
		if ( null === $value ) {
			return (bool) $default;
		}

		if ( is_bool( $value ) ) {
			return $value;
		}

		if ( is_int( $value ) || is_float( $value ) ) {
			return (int) $value === 1;
		}

		if ( is_string( $value ) ) {
			$normalized = strtolower( trim( $value ) );
			if ( in_array( $normalized, array( '1', 'true', 'on', 'yes' ), true ) ) {
				return true;
			}
			if ( in_array( $normalized, array( '0', 'false', 'off', 'no', '' ), true ) ) {
				return false;
			}
		}

		return (bool) $value;
	}
}

if ( ! function_exists( 'daf_filterposts_classnames' ) ) {
	function daf_filterposts_classnames($attrs){
		$classes = ['de_ajax_filter_filter_posts', 'et_pb_module', 'clearfix'];

		$button_sidebyside = $attrs['inlineButtons'] ? 'on' : 'off';
        $scrollto_section = $attrs['scrollSection'] ?? 'main-archive-loop';
        $scrollto_section = apply_filters('daf_filterposts_render_scrollto_section', 'main-archive-loop', $scrollto_section);
        $mobile_toggle = $attrs['toggle'] ? 'on' : 'off';
        $mobile_toggle = apply_filters('daf_filterposts_render_mobile_toggle', 'off', $mobile_toggle);
        $mobile_toggle_style = $attrs['toggleStyle'] ?? 'button';
        $mobile_toggle_ind_filter = $attrs['toggleIndividualItems'] ? 'on' : 'off';
        $mobile_toggle_ind_filter = apply_filters('daf_filterposts_render_mobile_toggle_ind_filter', 'off', $mobile_toggle_ind_filter);
        $auto_close_toggle = $attrs['toggleAutoClose'] ? 'on' : 'off';
        $filter_location = $attrs['location'] ?? 'side';
        $appearance = $attrs['appearance'] ?? 'normal';
        $appearance = apply_filters('daf_filterposts_render_appearance', 'normal', $appearance);
        $hide_reset = daf_bool_attr_is_on($attrs['hideReset'] ?? false) ? 'on' : 'off';
        $show_reset_on_update = daf_bool_attr_is_on($attrs['showResetOnUpdate'] ?? false) ? 'on' : 'off';
        $default_text_align = $attrs['textAlign'] ?? '';

        $classes[] = 'divi-location-' . $filter_location;

        if (apply_filters('daf_filterposts_render_appearance_toggle_condition', false, $appearance)) {
            $classes[] = 'divi-filer-toggle';
        }

        if (apply_filters('daf_filterposts_render_appearance_slide_condition', false, $appearance)) {
            $classes[] = 'divi-filter-slide';
        }
        
        if(!empty($default_text_align)){
            $classAlign = 'de_ajax_filter_text_align_'.$default_text_align;
            $classes[] = $classAlign;
        }

        if ($show_reset_on_update == "off") {
            $classes[] = 'show_reset_always';
        }
        else{
            $classes[] = 'show_reset_after_filter';
        }

        if (apply_filters('daf_filterposts_render_mobile_toggle_ind_condition', false, $mobile_toggle_ind_filter)) {
            $classes[] = 'divi-filer-toggle-mob';
        }

        if ($hide_reset == "on") {
            $classes[] = 'hide_reset_btn';
        }

        if ($button_sidebyside == "on") {
            $classes[] = 'side_by_side_btns';
        }

        if ($auto_close_toggle == "on" && apply_filters('daf_filterposts_render_mobile_toggle_condition', false, $mobile_toggle)) {
            $classes[] = 'auto_close_filter_mobile';
        }

        if (apply_filters('daf_filterposts_render_scrollto_section_control', false, $scrollto_section)) {
            $classes[] = 'main-filters';
        }

        if (apply_filters('daf_filterposts_render_mobile_toggle_condition', false, $mobile_toggle)) {
            if ($mobile_toggle_style == "button") {
                $classes[] = "toggle_mobile";
            }
        }

        if ( daf_bool_attr_is_on( $attrs['toggleIncludeTablet'] ?? false ) ) {
            $whole_tablet = apply_filters( 'daf_filterposts_render_mobile_toggle_condition', false, $mobile_toggle ) && 'button' === $mobile_toggle_style;
            $individual_tablet = apply_filters( 'daf_filterposts_render_mobile_toggle_ind_condition', false, $mobile_toggle_ind_filter );
            if ( $whole_tablet || $individual_tablet ) {
                $classes[] = 'toggle_mobile_tablet';
            }
        }

		return implode(' ', $classes);
	}
}

global $post;

$block_id = $attributes['blockSelectorId'] ?? '';
$daf_gb_wpml_post_id = 0;
if ( isset( $block->context['postId'] ) ) {
	$daf_gb_wpml_post_id = (int) $block->context['postId'];
} elseif ( isset( $post ) && $post && isset( $post->ID ) ) {
	$daf_gb_wpml_post_id = (int) $post->ID;
}
$filter_update_type = $attributes["updateType"] ?? 'update_button';
$sync_filter_item = $attributes["synchronize"] ? 'on' : 'off';
$sync_filter_item = apply_filters('daf_filterposts_render_synchronize', 'off', $sync_filter_item);
// Normalize for backward compat: old boolean true->on, false->off; new string on/off/none pass through
$update_count_raw = $attributes['updateCount'] ?? 'on';
$update_count_by_self = is_bool( $update_count_raw )
	? ( $update_count_raw ? 'on' : 'off' )
	: ( in_array( $update_count_raw, array( 'on', 'off', 'none' ), true ) ? $update_count_raw : 'on' );
$filter_initial_only = $attributes["initiallyLoadedPosts"];
if ( 'on' === $filter_initial_only && function_exists( 'daf_enable_paginated_initial_post_id_expansion' ) ) {
	daf_enable_paginated_initial_post_id_expansion();
}

$filter_param_container = '';

$inner_blocks = [];
if (isset($block->parsed_block['innerBlocks'])) {
    $inner_blocks = $block->parsed_block['innerBlocks'];
} elseif (isset($block->inner_blocks)) {
    $inner_blocks = $block->inner_blocks;
}

$filter_param_container = $attributes['filterParamContainer'] ?? '';
$filter_param_container = apply_filters('daf_filterposts_render_filter_param_container', $filter_param_container, $filter_param_container);

$search_button_text = trim($attributes["buttonText"] ?? '') ?: 'Search';
$reset_text = trim($attributes["resetText"] ?? '') ?: 'Reset';
$scrollto = $attributes["scroll"] ? 'on' : 'off';
$scrollto = apply_filters('daf_filterposts_render_scroll', 'off', $scrollto);
$scrollto_where = $attributes["scrollDevice"] ?? 'all';
$scrollto_where = apply_filters('daf_filterposts_render_scrollto_where', 'all', $scrollto_where);
$scrollto_section = $attributes["scrollSection"] ?? 'main-archive-loop';
$scrollto_section = apply_filters('daf_filterposts_render_scrollto_section', 'main-archive-loop', $scrollto_section);
$scrollto_fine_tune = $attributes["scrollFineTune"] ?? '0px';
$scrollto_fine_tune = apply_filters('daf_filterposts_render_scrollto_fine_tune', '0px', $scrollto_fine_tune);
$mobile_toggle = $attributes["toggle"] ? 'on' : 'off';
$mobile_toggle = apply_filters('daf_filterposts_render_mobile_toggle', 'off', $mobile_toggle);
$mobile_toggle_ind_filter = $attributes['toggleIndividualItems'] ? 'on' : 'off';
$mobile_toggle_ind_filter = apply_filters('daf_filterposts_render_mobile_toggle_ind_filter', 'off', $mobile_toggle_ind_filter);
$mobile_toggle_style = $attributes["toggleStyle"] ?? 'button';
$filter_toggle_hide_name = trim($attributes["toggleCloseText"] ?? '') ?: 'Hide Filters';
$filter_toggle_name = trim($attributes["toggleText"] ?? '') ?: 'Show Filters';
$appearance = $attributes["appearance"] ?? 'normal';
$appearance = apply_filters('daf_filterposts_render_appearance', 'normal', $appearance);
// Toggle start state: first_open | all_closed | all_open (with backward compat for toggleStartClosed)
$toggle_start_state = isset( $attributes['toggleStartState'] ) && in_array( $attributes['toggleStartState'], [ 'first_open', 'all_closed', 'all_open' ], true )
    ? $attributes['toggleStartState']
    : ( ! empty( $attributes['toggleStartClosed'] ) ? 'all_closed' : 'first_open' );
$toggle_start_state = apply_filters( 'daf_filterposts_render_toggle_start_state', $toggle_start_state, $attributes );
$stock_visibility_mode = isset( $attributes['stockVisibilityMode'] ) && in_array( $attributes['stockVisibilityMode'], [ 'inherit', 'hide', 'show' ], true )
    ? $attributes['stockVisibilityMode']
    : 'inherit';
$stock_visibility_mode = apply_filters( 'daf_filterposts_render_stock_visibility_mode', $stock_visibility_mode, $attributes );
$slide_toggler = $attributes["toggleSlideElementID"] ?? 'slide-filter';
$slide_toggler_hide_text = trim($attributes["toggleSlideCloseText"] ?? '') ?: '';
$slide_toggler_hide_text = apply_filters('daf_filterposts_render_slide_toggler_hide_text', '', $slide_toggler_hide_text);
if ( function_exists( 'de_daf_wpml_register_and_translate' ) && class_exists( 'DE_DAF_WPML_String_Keys' ) ) {
	$daf_fp_ctx = 'Divi Ajax Filter - Filter Posts';
	$daf_fp_n = function ( $suffix ) use ( $daf_gb_wpml_post_id, $block_id ) {
		return DE_DAF_WPML_String_Keys::name( 'gb-filter-posts', $daf_gb_wpml_post_id, $block_id, $suffix );
	};
	$search_button_text = de_daf_wpml_register_and_translate( $daf_fp_ctx, $daf_fp_n( 'buttonText' ), $search_button_text );
	$reset_text         = de_daf_wpml_register_and_translate( $daf_fp_ctx, $daf_fp_n( 'resetText' ), $reset_text );
	$filter_toggle_hide_name = de_daf_wpml_register_and_translate( $daf_fp_ctx, $daf_fp_n( 'toggleCloseText' ), $filter_toggle_hide_name );
	$filter_toggle_name      = de_daf_wpml_register_and_translate( $daf_fp_ctx, $daf_fp_n( 'toggleText' ), $filter_toggle_name );
	if ( '' !== trim( (string) $slide_toggler_hide_text ) ) {
		$slide_toggler_hide_text = de_daf_wpml_register_and_translate( $daf_fp_ctx, $daf_fp_n( 'toggleSlideCloseText' ), $slide_toggler_hide_text );
	}
}
$align_reset = $attributes["alignReset"] ?? 'none';
$grid_columns = $attributes["columns"] ?? 'auto';
$grid_tablet_columns = $attributes["columnsTablet"] ?? 'auto';
$grid_mobile_columns = $attributes["columnsMobile"] ?? 'auto';
$columnMinWidth = $attributes["columnMinWidth"] ?? 0;
$columnGap = $attributes["columnGap"] ?? '';
$toggleStickyPosition = $attributes["toggleStickyPosition"] ?? '';

// Get the Background settings
$backgroundType = $attributes["backgroundType"] ?? '';
$backgroundColor = $attributes["backgroundColor"] ?? '';
$gradientPrimary = $attributes["gradientPrimary"] ?? '';
$gradientSecondary = $attributes["gradientSecondary"] ?? '';
$gradientType = $attributes["gradientType"] ?? '';
$backgroundImage = $attributes["backgroundImage"] ?? '';
$backgroundVideo = $attributes["backgroundVideo"] ?? '';

// Get the style Text settings
$text_align = isset( $attributes['textAlign'] ) ? esc_attr( $attributes['textAlign'] ) : 'left';
$text_shadow_type = isset( $attributes['textShadowType'] ) ? esc_attr( $attributes['textShadowType'] ) : 'none';
$text_shadow_h = isset( $attributes['textShadowH'] ) && trim( $attributes['textShadowH'] ) !== '' ? esc_attr( $attributes['textShadowH'] ) : '0';
$text_shadow_v = isset( $attributes['textShadowV'] ) && trim( $attributes['textShadowV'] ) !== '' ? esc_attr( $attributes['textShadowV'] ) : '0';
$text_shadow_blur = isset( $attributes['textShadowBlur'] ) && trim( $attributes['textShadowBlur'] ) !== '' ? esc_attr( $attributes['textShadowBlur'] ) : '0.3em';
$text_shadow_color = isset( $attributes['textShadowColor'] ) && trim( $attributes['textShadowColor'] ) !== '' ? esc_attr( $attributes['textShadowColor'] ) : '#000000';
$text_shadow = ( $text_shadow_type !== 'none' ) ? "{$text_shadow_h} {$text_shadow_v} {$text_shadow_blur} {$text_shadow_color}" : 'none';

// Get the style Filter Item settings
$filterItemTop = $attributes["filterItemTop"].'px' ?? '';
$itemBackgroundColor = $attributes["itemBackgroundColor"] ?? '';
$labelPaddingTop = $attributes["labelPaddingTop"] ?? '';
$itemPaddingTop = $attributes["itemPaddingTop"] ?? '';
$itemPaddingRight = $attributes["itemPaddingRight"] ?? '';
$itemPaddingBottom = $attributes["itemPaddingBottom"] ?? '';
$itemPaddingLeft = $attributes["itemPaddingLeft"] ?? '';
$itemSpacing = $attributes['itemSpacing'] ?? [];
$itemSpacing_margin = $itemSpacing['margin'] ?? [];
$itemSpacing_padding = $itemSpacing['padding'] ?? [];
// Use null as default so we only output when values are actually set (prevents conflict with filterPostsSpacing)
$is_top_margin = daf_normalize_spacing_value($itemSpacing_margin['top'] ?? null, null);
$is_right_margin = daf_normalize_spacing_value($itemSpacing_margin['right'] ?? null, null);
$is_bottom_margin = daf_normalize_spacing_value($itemSpacing_margin['bottom'] ?? null, null);
$is_left_margin = daf_normalize_spacing_value($itemSpacing_margin['left'] ?? null, null);
$is_top_padding = daf_normalize_spacing_value($itemSpacing_padding['top'] ?? null, null);
$is_right_padding = daf_normalize_spacing_value($itemSpacing_padding['right'] ?? null, null);
$is_bottom_padding = daf_normalize_spacing_value($itemSpacing_padding['bottom'] ?? null, null);
$is_left_padding = daf_normalize_spacing_value($itemSpacing_padding['left'] ?? null, null);
$filterToggleIcon = daf_render_svg_from_array($attributes["filterToggleIcon"]['svg']) ?? '';
$filterToggleCloseIcon = daf_render_svg_from_array($attributes["filterToggleCloseIcon"]['svg']) ?? '';
$toggleDropdownPaddingTop = $attributes["toggleDropdownPaddingTop"] ?? '';
$toggleDropdownPaddingRight = $attributes["toggleDropdownPaddingRight"] ?? '';
$toggleDropdownPaddingBottom = $attributes["toggleDropdownPaddingBottom"] ?? '';
$toggleDropdownPaddingLeft = $attributes["toggleDropdownPaddingLeft"] ?? '';
$toggleDropdownSpacing = $attributes['toggleDropdownSpacing'] ?? [];
$toggleDropdownSpacing_margin = $toggleDropdownSpacing['margin'] ?? [];
$toggleDropdownSpacing_padding = $toggleDropdownSpacing['padding'] ?? [];
// Use null as default for toggleDropdownSpacing to prevent conflicts
$tds_top_margin = daf_normalize_spacing_value($toggleDropdownSpacing_margin['top'] ?? null, null);
$tds_right_margin = daf_normalize_spacing_value($toggleDropdownSpacing_margin['right'] ?? null, null);
$tds_bottom_margin = daf_normalize_spacing_value($toggleDropdownSpacing_margin['bottom'] ?? null, null);
$tds_left_margin = daf_normalize_spacing_value($toggleDropdownSpacing_margin['left'] ?? null, null);
$tds_top_padding = daf_normalize_spacing_value($toggleDropdownSpacing_padding['top'] ?? null, null);
$tds_right_padding = daf_normalize_spacing_value($toggleDropdownSpacing_padding['right'] ?? null, null);
$tds_bottom_padding = daf_normalize_spacing_value($toggleDropdownSpacing_padding['bottom'] ?? null, null);
$tds_left_padding = daf_normalize_spacing_value($toggleDropdownSpacing_padding['left'] ?? null, null);
// $itemFontStyles = $attributes['itemFontStyles'];
// $itemFontTextAlign = $attributes['itemFontTextAlign'] ?? '';
// $itemFontTextColor = $attributes['itemFontTextColor'] ?? '';
// $itemFontSize = isset( $attributes['itemFontSize'] ) ? esc_attr( $attributes['itemFontSize'] ) : '14px';
// $itemFontWeight = isset( $attributes['itemFontWeight'] ) ? esc_attr( $attributes['itemFontWeight'] ) : '400';
// $itemFontLetterSpacing = isset( $attributes['itemFontLetterSpacing'] ) ? esc_attr( $attributes['itemFontLetterSpacing'] ) : '0px';
// $itemFontLineHeight = isset( $attributes['itemFontLineHeight'] ) ? esc_attr( $attributes['itemFontLineHeight'] ) : '1.7px';
$itemFontTextShadowType = isset( $attributes['itemFontTextShadowType'] ) ? esc_attr( $attributes['itemFontTextShadowType'] ) : 'none';
$itemFontTextShadowH = isset( $attributes['itemFontTextShadowH'] ) && trim( $attributes['itemFontTextShadowH'] ) !== '' ? esc_attr( $attributes['itemFontTextShadowH'] ) : '0em';
$itemFontTextShadowV = isset( $attributes['itemFontTextShadowV'] ) && trim( $attributes['itemFontTextShadowV'] ) !== '' ? esc_attr( $attributes['itemFontTextShadowV'] ) : '0em';
$itemFontTextShadowBlur = isset( $attributes['itemFontTextShadowBlur'] ) && trim( $attributes['itemFontTextShadowBlur'] ) !== '' ? esc_attr( $attributes['itemFontTextShadowBlur'] ) : '0.3em';
$itemFontTextShadowColor = isset( $attributes['itemFontTextShadowColor'] ) && trim( $attributes['itemFontTextShadowColor'] ) !== '' ? esc_attr( $attributes['itemFontTextShadowColor'] ) : '#000000';
$itemBoxShadowType = isset( $attributes['itemBoxShadowType'] ) ? esc_attr( $attributes['itemBoxShadowType'] ) : 'none';
$itemBoxShadowPosition = isset( $attributes['itemBoxShadowPosition'] ) ? esc_attr( $attributes['itemBoxShadowPosition'] ) : 'outerShadow';
$itemBoxShadowH = isset( $attributes['itemBoxShadowH'] ) && trim( $attributes['itemBoxShadowH'] ) !== '' ? esc_attr( $attributes['itemBoxShadowH'] ) : '0em';
$itemBoxShadowV = isset( $attributes['itemBoxShadowV'] ) && trim( $attributes['itemBoxShadowV'] ) !== '' ? esc_attr( $attributes['itemBoxShadowV'] ) : '0em';
$itemBoxShadowBlur = isset( $attributes['itemBoxShadowBlur'] ) && trim( $attributes['itemBoxShadowBlur'] ) !== '' ? esc_attr( $attributes['itemBoxShadowBlur'] ) : '0.3em';
$itemBoxShadowSpread = isset( $attributes['itemBoxShadowSpread'] ) && trim( $attributes['itemBoxShadowSpread'] ) !== '' ? esc_attr( $attributes['itemBoxShadowSpread'] ) : '0';
$itemBoxShadowColor = isset( $attributes['itemBoxShadowColor'] ) && trim( $attributes['itemBoxShadowColor'] ) !== '' ? esc_attr( $attributes['itemBoxShadowColor'] ) : '#000000';

// Get the style Item Text settings
$itemTextFontStyles = $attributes['itemTextFontStyles'];
$itemTextFontTextAlign = $attributes['itemTextFontTextAlign'] ?? '';
$itemTextFontTextColor = $attributes['itemTextFontTextColor'] ?? '';
$itemTextFontSize = isset( $attributes['itemTextFontSize'] ) ? esc_attr( $attributes['itemTextFontSize'] ) : '14px';
$itemTextFontWeight = isset( $attributes['itemTextFontWeight'] ) ? esc_attr( $attributes['itemTextFontWeight'] ) : '400';
$itemTextFontLetterSpacing = isset( $attributes['itemTextFontLetterSpacing'] ) ? esc_attr( $attributes['itemTextFontLetterSpacing'] ) : '0px';
$itemTextFontLineHeight = isset( $attributes['itemTextFontLineHeight'] ) ? esc_attr( $attributes['itemTextFontLineHeight'] ) : '1.7px';
$itemTextFontTextShadowType = isset( $attributes['itemTextFontTextShadowType'] ) ? esc_attr( $attributes['itemTextFontTextShadowType'] ) : 'none';
$itemTextFontTextShadowH = isset( $attributes['itemTextFontTextShadowH'] ) && trim( $attributes['itemTextFontTextShadowH'] ) !== '' ? esc_attr( $attributes['itemTextFontTextShadowH'] ) : '0em';
$itemTextFontTextShadowV = isset( $attributes['itemTextFontTextShadowV'] ) && trim( $attributes['itemTextFontTextShadowV'] ) !== '' ? esc_attr( $attributes['itemTextFontTextShadowV'] ) : '0em';
$itemTextFontTextShadowBlur = isset( $attributes['itemTextFontTextShadowBlur'] ) && trim( $attributes['itemTextFontTextShadowBlur'] ) !== '' ? esc_attr( $attributes['itemTextFontTextShadowBlur'] ) : '0.3em';
$itemTextFontTextShadowColor = isset( $attributes['itemTextFontTextShadowColor'] ) && trim( $attributes['itemTextFontTextShadowColor'] ) !== '' ? esc_attr( $attributes['itemTextFontTextShadowColor'] ) : '#000000';

// Get the style Item Text settings
$FilterHeadingTextFontStyles = $attributes['FilterHeadingTextFontStyles'];
$FilterHeadingTextFontTextAlign = $attributes['FilterHeadingTextFontTextAlign'] ?? '';
$FilterHeadingTextFontTextColor = $attributes['FilterHeadingTextFontTextColor'] ?? '';
$FilterHeadingTextFontSize = isset( $attributes['FilterHeadingTextFontSize'] ) ? esc_attr( $attributes['FilterHeadingTextFontSize'] ) : '14px';
$FilterHeadingTextFontWeight = isset( $attributes['FilterHeadingTextFontWeight'] ) ? esc_attr( $attributes['FilterHeadingTextFontWeight'] ) : '400';
$FilterHeadingTextFontLetterSpacing = isset( $attributes['FilterHeadingTextFontLetterSpacing'] ) ? esc_attr( $attributes['FilterHeadingTextFontLetterSpacing'] ) : '0px';
$FilterHeadingTextFontLineHeight = isset( $attributes['FilterHeadingTextFontLineHeight'] ) ? esc_attr( $attributes['FilterHeadingTextFontLineHeight'] ) : '1.7px';
$FilterHeadingTextFontTextShadowType = isset( $attributes['FilterHeadingTextFontTextShadowType'] ) ? esc_attr( $attributes['FilterHeadingTextFontTextShadowType'] ) : 'none';
$FilterHeadingTextFontTextShadowH = isset( $attributes['FilterHeadingTextFontTextShadowH'] ) && trim( $attributes['FilterHeadingTextFontTextShadowH'] ) !== '' ? esc_attr( $attributes['FilterHeadingTextFontTextShadowH'] ) : '0em';
$FilterHeadingTextFontTextShadowV = isset( $attributes['FilterHeadingTextFontTextShadowV'] ) && trim( $attributes['FilterHeadingTextFontTextShadowV'] ) !== '' ? esc_attr( $attributes['FilterHeadingTextFontTextShadowV'] ) : '0em';
$FilterHeadingTextFontTextShadowBlur = isset( $attributes['FilterHeadingTextFontTextShadowBlur'] ) && trim( $attributes['FilterHeadingTextFontTextShadowBlur'] ) !== '' ? esc_attr( $attributes['FilterHeadingTextFontTextShadowBlur'] ) : '0.3em';
$FilterHeadingTextFontTextShadowColor = isset( $attributes['FilterHeadingTextFontTextShadowColor'] ) && trim( $attributes['FilterHeadingTextFontTextShadowColor'] ) !== '' ? esc_attr( $attributes['FilterHeadingTextFontTextShadowColor'] ) : '#000000';

// Get the style Fields settings
$fieldBackgroundColor = $attributes["fieldBackgroundColor"] ?? '';
$fieldTextColor = $attributes["fieldTextColor"] ?? '';
$fieldFocusBackgroundColor = $attributes["fieldFocusBackgroundColor"] ?? '';
$fieldFocusTextColor = $attributes["fieldFocusTextColor"] ?? '';
$fieldSpacing = $attributes['fieldSpacing'] ?? [];
$fs_margin = $fieldSpacing['margin'] ?? [];
$fs_padding = $fieldSpacing['padding'] ?? [];
$fs_top_margin = daf_normalize_spacing_value($fs_margin['top'] ?? null, null);
$fs_right_margin = daf_normalize_spacing_value($fs_margin['right'] ?? null, null);
$fs_bottom_margin = daf_normalize_spacing_value($fs_margin['bottom'] ?? null, null);
$fs_left_margin = daf_normalize_spacing_value($fs_margin['left'] ?? null, null);
$fs_top_padding = daf_normalize_spacing_value($fs_padding['top'] ?? null, null);
$fs_right_padding = daf_normalize_spacing_value($fs_padding['right'] ?? null, null);
$fs_bottom_padding = daf_normalize_spacing_value($fs_padding['bottom'] ?? null, null);
$fs_left_padding = daf_normalize_spacing_value($fs_padding['left'] ?? null, null);
$fieldFontStyles = $attributes['fieldFontStyles'];
$fieldFontTextAlign = $attributes['fieldFontTextAlign'] ?? '';
$fieldFontTextColor = $attributes['fieldFontTextColor'] ?? '';
$fieldFontSize = isset( $attributes['fieldFontSize'] ) ? esc_attr( $attributes['fieldFontSize'] ) : '14px';
$fieldFontWeight = isset( $attributes['fieldFontWeight'] ) ? esc_attr( $attributes['fieldFontWeight'] ) : '400';
$fieldFontLetterSpacing = isset( $attributes['fieldFontLetterSpacing'] ) ? esc_attr( $attributes['fieldFontLetterSpacing'] ) : '0px';
$fieldFontLineHeight = isset( $attributes['fieldFontLineHeight'] ) ? esc_attr( $attributes['fieldFontLineHeight'] ) : '1.7px';
$fieldFontTextShadowType = isset( $attributes['fieldFontTextShadowType'] ) ? esc_attr( $attributes['fieldFontTextShadowType'] ) : 'none';
$fieldFontTextShadowH = isset( $attributes['fieldFontTextShadowH'] ) && trim( $attributes['fieldFontTextShadowH'] ) !== '' ? esc_attr( $attributes['fieldFontTextShadowH'] ) : '0em';
$fieldFontTextShadowV = isset( $attributes['fieldFontTextShadowV'] ) && trim( $attributes['fieldFontTextShadowV'] ) !== '' ? esc_attr( $attributes['fieldFontTextShadowV'] ) : '0em';
$fieldFontTextShadowBlur = isset( $attributes['fieldFontTextShadowBlur'] ) && trim( $attributes['fieldFontTextShadowBlur'] ) !== '' ? esc_attr( $attributes['fieldFontTextShadowBlur'] ) : '0.3em';
$fieldFontTextShadowColor = isset( $attributes['fieldFontTextShadowColor'] ) && trim( $attributes['fieldFontTextShadowColor'] ) !== '' ? esc_attr( $attributes['fieldFontTextShadowColor'] ) : '#000000';

// Get the style All Button settings
$allButtonsVisibility = $attributes["allButtonsVisibility"] ?? false;
$allButtonsBackgroundType = $attributes["allButtonsBackgroundType"] ?? '';
$allButtonsBackgroundColor = $attributes["allButtonsBackgroundColor"] ?? '';
$allButtonsGradientPrimary = $attributes["allButtonsGradientPrimary"] ?? '';
$allButtonsGradientSecondary = $attributes["allButtonsGradientSecondary"] ?? '';
$allButtonsGradientType = $attributes["allButtonsGradientType"] ?? '';
$allButtonsBackgroundImage = $attributes["allButtonsBackgroundImage"] ?? '';
$allButtonsBackgroundVideo = $attributes["allButtonsBackgroundVideo"] ?? '';
$allButtonsBorder = $attributes['allButtonsBorder'];
$allButtonsFontStyles = $attributes['allButtonsFontStyles'];
$allButtonsTextAlign = $attributes['allButtonsTextAlign'] ?? '';
$allButtonsTextColor = $attributes['allButtonsTextColor'] ?? '';
$allButtonsFontSize = isset( $attributes['allButtonsFontSize'] ) ? esc_attr( $attributes['allButtonsFontSize'] ) : '14px';
$allButtonsFontWeight = isset( $attributes['allButtonsFontWeight'] ) ? esc_attr( $attributes['allButtonsFontWeight'] ) : '400';
$allButtonsLetterSpacing = isset( $attributes['allButtonsLetterSpacing'] ) ? esc_attr( $attributes['allButtonsLetterSpacing'] ) : '0px';
$allButtonsLineHeight = isset( $attributes['allButtonsLineHeight'] ) ? esc_attr( $attributes['allButtonsLineHeight'] ) : '1.7px';
$allButtonsTextShadowType = isset( $attributes['allButtonsTextShadowType'] ) ? esc_attr( $attributes['allButtonsTextShadowType'] ) : 'none';
$allButtonsTextShadowH = isset( $attributes['allButtonsTextShadowH'] ) && trim( $attributes['allButtonsTextShadowH'] ) !== '' ? esc_attr( $attributes['allButtonsTextShadowH'] ) : '0em';
$allButtonsTextShadowV = isset( $attributes['allButtonsTextShadowV'] ) && trim( $attributes['allButtonsTextShadowV'] ) !== '' ? esc_attr( $attributes['allButtonsTextShadowV'] ) : '0em';
$allButtonsTextShadowBlur = isset( $attributes['allButtonsTextShadowBlur'] ) && trim( $attributes['allButtonsTextShadowBlur'] ) !== '' ? esc_attr( $attributes['allButtonsTextShadowBlur'] ) : '0.3em';
$allButtonsTextShadowColor = isset( $attributes['allButtonsTextShadowColor'] ) && trim( $attributes['allButtonsTextShadowColor'] ) !== '' ? esc_attr( $attributes['allButtonsTextShadowColor'] ) : '#000000';
$allButtonsSpacing = $attributes['allButtonsSpacing'] ?? [];
$abs_margin = $allButtonsSpacing['margin'] ?? [];
$abs_padding = $allButtonsSpacing['padding'] ?? [];
$abs_top_margin = daf_normalize_spacing_value($abs_margin['top'] ?? null, '0');
$abs_right_margin = daf_normalize_spacing_value($abs_margin['right'] ?? null, '0');
$abs_bottom_margin = daf_normalize_spacing_value($abs_margin['bottom'] ?? null, '0');
$abs_left_margin = daf_normalize_spacing_value($abs_margin['left'] ?? null, '0');
$abs_top_padding = daf_normalize_spacing_value($abs_padding['top'] ?? null, '0');
$abs_right_padding = daf_normalize_spacing_value($abs_padding['right'] ?? null, '0');
$abs_bottom_padding = daf_normalize_spacing_value($abs_padding['bottom'] ?? null, '0');
$abs_left_padding = daf_normalize_spacing_value($abs_padding['left'] ?? null, '0');
$allButtonsBoxShadowType = isset( $attributes['allButtonsBoxShadowType'] ) ? esc_attr( $attributes['allButtonsBoxShadowType'] ) : 'none';
$allButtonsBoxShadowPosition = isset( $attributes['allButtonsBoxShadowPosition'] ) ? esc_attr( $attributes['allButtonsBoxShadowPosition'] ) : 'outerShadow';
$allButtonsBoxShadowH = isset( $attributes['allButtonsBoxShadowH'] ) && trim( $attributes['allButtonsBoxShadowH'] ) !== '' ? esc_attr( $attributes['allButtonsBoxShadowH'] ) : '0em';
$allButtonsBoxShadowV = isset( $attributes['allButtonsBoxShadowV'] ) && trim( $attributes['allButtonsBoxShadowV'] ) !== '' ? esc_attr( $attributes['allButtonsBoxShadowV'] ) : '0em';
$allButtonsBoxShadowBlur = isset( $attributes['allButtonsBoxShadowBlur'] ) && trim( $attributes['allButtonsBoxShadowBlur'] ) !== '' ? esc_attr( $attributes['allButtonsBoxShadowBlur'] ) : '0.3em';
$allButtonsBoxShadowSpread = isset( $attributes['allButtonsBoxShadowSpread'] ) && trim( $attributes['allButtonsBoxShadowSpread'] ) !== '' ? esc_attr( $attributes['allButtonsBoxShadowSpread'] ) : '0';
$allButtonsBoxShadowColor = isset( $attributes['allButtonsBoxShadowColor'] ) && trim( $attributes['allButtonsBoxShadowColor'] ) !== '' ? esc_attr( $attributes['allButtonsBoxShadowColor'] ) : '#000000';
$allButtonsAlign = $attributes['allButtonsAlign'] ?? 'left';
$allButtonsIconVisibility = $attributes['allButtonsIconVisibility'] ?? false;
$allButtonsIcon = ($allButtonsIconVisibility && !empty($attributes['allButtonsIcon'])) ? daf_render_svg_from_array($attributes['allButtonsIcon']['svg']) : '';
$allButtonsIconColor = $attributes['allButtonsIconColor'] ?? '#2ea3f2';
$allButtonsIconPlacement = $attributes['allButtonsIconPlacement'] ?? '';
$allButtonsIconShowOnHover = $attributes['allButtonsIconShowOnHover'] ?? false;

// Get the style Search Button settings
$searchButtonsVisibility = $attributes["searchButtonsVisibility"] ?? false;
$searchButtonsBackgroundType = $attributes["searchButtonsBackgroundType"] ?? '';
$searchButtonsBackgroundColor = $attributes["searchButtonsBackgroundColor"] ?? '';
$searchButtonsGradientPrimary = $attributes["searchButtonsGradientPrimary"] ?? '';
$searchButtonsGradientSecondary = $attributes["searchButtonsGradientSecondary"] ?? '';
$searchButtonsGradientType = $attributes["searchButtonsGradientType"] ?? '';
$searchButtonsBackgroundImage = $attributes["searchButtonsBackgroundImage"] ?? '';
$searchButtonsBackgroundVideo = $attributes["searchButtonsBackgroundVideo"] ?? '';
$searchButtonsBorder = $attributes['searchButtonsBorder'];
$searchButtonsFontStyles = $attributes['searchButtonsFontStyles'];
$searchButtonsTextAlign = $attributes['searchButtonsTextAlign'] ?? '';
$searchButtonsTextColor = $attributes['searchButtonsTextColor'] ?? '';
$searchButtonsFontSize = isset( $attributes['searchButtonsFontSize'] ) ? esc_attr( $attributes['searchButtonsFontSize'] ) : '14px';
$searchButtonsFontWeight = isset( $attributes['searchButtonsFontWeight'] ) ? esc_attr( $attributes['searchButtonsFontWeight'] ) : '400';
$searchButtonsLetterSpacing = isset( $attributes['searchButtonsLetterSpacing'] ) ? esc_attr( $attributes['searchButtonsLetterSpacing'] ) : '0px';
$searchButtonsLineHeight = isset( $attributes['searchButtonsLineHeight'] ) ? esc_attr( $attributes['searchButtonsLineHeight'] ) : '1.7px';
$searchButtonsTextShadowType = isset( $attributes['searchButtonsTextShadowType'] ) ? esc_attr( $attributes['searchButtonsTextShadowType'] ) : 'none';
$searchButtonsTextShadowH = isset( $attributes['searchButtonsTextShadowH'] ) && trim( $attributes['searchButtonsTextShadowH'] ) !== '' ? esc_attr( $attributes['searchButtonsTextShadowH'] ) : '0em';
$searchButtonsTextShadowV = isset( $attributes['searchButtonsTextShadowV'] ) && trim( $attributes['searchButtonsTextShadowV'] ) !== '' ? esc_attr( $attributes['searchButtonsTextShadowV'] ) : '0em';
$searchButtonsTextShadowBlur = isset( $attributes['searchButtonsTextShadowBlur'] ) && trim( $attributes['searchButtonsTextShadowBlur'] ) !== '' ? esc_attr( $attributes['searchButtonsTextShadowBlur'] ) : '0.3em';
$searchButtonsTextShadowColor = isset( $attributes['searchButtonsTextShadowColor'] ) && trim( $attributes['searchButtonsTextShadowColor'] ) !== '' ? esc_attr( $attributes['searchButtonsTextShadowColor'] ) : '#000000';
$searchButtonsSpacing = $attributes['searchButtonsSpacing'] ?? [];
$sbs_margin = $searchButtonsSpacing['margin'] ?? [];
$sbs_padding = $searchButtonsSpacing['padding'] ?? [];
$sbs_top_margin = daf_normalize_spacing_value($sbs_margin['top'] ?? null, '0');
$sbs_right_margin = daf_normalize_spacing_value($sbs_margin['right'] ?? null, '0');
$sbs_bottom_margin = daf_normalize_spacing_value($sbs_margin['bottom'] ?? null, '0');
$sbs_left_margin = daf_normalize_spacing_value($sbs_margin['left'] ?? null, '0');
$sbs_top_padding = daf_normalize_spacing_value($sbs_padding['top'] ?? null, '0');
$sbs_right_padding = daf_normalize_spacing_value($sbs_padding['right'] ?? null, '0');
$sbs_bottom_padding = daf_normalize_spacing_value($sbs_padding['bottom'] ?? null, '0');
$sbs_left_padding = daf_normalize_spacing_value($sbs_padding['left'] ?? null, '0');
$searchButtonsBoxShadowType = isset( $attributes['searchButtonsBoxShadowType'] ) ? esc_attr( $attributes['searchButtonsBoxShadowType'] ) : 'none';
$searchButtonsBoxShadowPosition = isset( $attributes['searchButtonsBoxShadowPosition'] ) ? esc_attr( $attributes['searchButtonsBoxShadowPosition'] ) : 'outerShadow';
$searchButtonsBoxShadowH = isset( $attributes['searchButtonsBoxShadowH'] ) && trim( $attributes['searchButtonsBoxShadowH'] ) !== '' ? esc_attr( $attributes['searchButtonsBoxShadowH'] ) : '0em';
$searchButtonsBoxShadowV = isset( $attributes['searchButtonsBoxShadowV'] ) && trim( $attributes['searchButtonsBoxShadowV'] ) !== '' ? esc_attr( $attributes['searchButtonsBoxShadowV'] ) : '0em';
$searchButtonsBoxShadowBlur = isset( $attributes['searchButtonsBoxShadowBlur'] ) && trim( $attributes['searchButtonsBoxShadowBlur'] ) !== '' ? esc_attr( $attributes['searchButtonsBoxShadowBlur'] ) : '0.3em';
$searchButtonsBoxShadowSpread = isset( $attributes['searchButtonsBoxShadowSpread'] ) && trim( $attributes['searchButtonsBoxShadowSpread'] ) !== '' ? esc_attr( $attributes['searchButtonsBoxShadowSpread'] ) : '0';
$searchButtonsBoxShadowColor = isset( $attributes['searchButtonsBoxShadowColor'] ) && trim( $attributes['searchButtonsBoxShadowColor'] ) !== '' ? esc_attr( $attributes['searchButtonsBoxShadowColor'] ) : '#000000';
$searchButtonsAlign = $attributes['searchButtonsAlign'] ?? 'left';
$searchButtonsIconVisibility = $attributes['searchButtonsIconVisibility'] ?? false;
$searchButtonsIcon = ($searchButtonsIconVisibility && !empty($attributes['searchButtonsIcon'])) ? daf_render_svg_from_array($attributes['searchButtonsIcon']['svg']) : '';
$searchButtonsIconColor = $attributes['searchButtonsIconColor'] ?? '#2ea3f2';
$searchButtonsIconPlacement = $attributes['searchButtonsIconPlacement'] ?? '';
$searchButtonsIconShowOnHover = $attributes['searchButtonsIconShowOnHover'] ?? false;

// Get the style Reset Button settings
$resetButtonsVisibility = $attributes["resetButtonsVisibility"] ?? false;
$resetButtonsBackgroundType = $attributes["resetButtonsBackgroundType"] ?? '';
$resetButtonsBackgroundColor = $attributes["resetButtonsBackgroundColor"] ?? '';
$resetButtonsGradientPrimary = $attributes["resetButtonsGradientPrimary"] ?? '';
$resetButtonsGradientSecondary = $attributes["resetButtonsGradientSecondary"] ?? '';
$resetButtonsGradientType = $attributes["resetButtonsGradientType"] ?? '';
$resetButtonsBackgroundImage = $attributes["resetButtonsBackgroundImage"] ?? '';
$resetButtonsBackgroundVideo = $attributes["resetButtonsBackgroundVideo"] ?? '';
$resetButtonsBorder = $attributes['resetButtonsBorder'];
$resetButtonsFontStyles = $attributes['resetButtonsFontStyles'];
$resetButtonsTextAlign = $attributes['resetButtonsTextAlign'] ?? '';
$resetButtonsTextColor = $attributes['resetButtonsTextColor'] ?? '';
$resetButtonsFontSize = isset( $attributes['resetButtonsFontSize'] ) ? esc_attr( $attributes['resetButtonsFontSize'] ) : '14px';
$resetButtonsFontWeight = isset( $attributes['resetButtonsFontWeight'] ) ? esc_attr( $attributes['resetButtonsFontWeight'] ) : '400';
$resetButtonsLetterSpacing = isset( $attributes['resetButtonsLetterSpacing'] ) ? esc_attr( $attributes['resetButtonsLetterSpacing'] ) : '0px';
$resetButtonsLineHeight = isset( $attributes['resetButtonsLineHeight'] ) ? esc_attr( $attributes['resetButtonsLineHeight'] ) : '1.7px';
$resetButtonsTextShadowType = isset( $attributes['resetButtonsTextShadowType'] ) ? esc_attr( $attributes['resetButtonsTextShadowType'] ) : 'none';
$resetButtonsTextShadowH = isset( $attributes['resetButtonsTextShadowH'] ) && trim( $attributes['resetButtonsTextShadowH'] ) !== '' ? esc_attr( $attributes['resetButtonsTextShadowH'] ) : '0em';
$resetButtonsTextShadowV = isset( $attributes['resetButtonsTextShadowV'] ) && trim( $attributes['resetButtonsTextShadowV'] ) !== '' ? esc_attr( $attributes['resetButtonsTextShadowV'] ) : '0em';
$resetButtonsTextShadowBlur = isset( $attributes['resetButtonsTextShadowBlur'] ) && trim( $attributes['resetButtonsTextShadowBlur'] ) !== '' ? esc_attr( $attributes['resetButtonsTextShadowBlur'] ) : '0.3em';
$resetButtonsTextShadowColor = isset( $attributes['resetButtonsTextShadowColor'] ) && trim( $attributes['resetButtonsTextShadowColor'] ) !== '' ? esc_attr( $attributes['resetButtonsTextShadowColor'] ) : '#000000';
$resetButtonsSpacing = $attributes['resetButtonsSpacing'] ?? [];
$rbs_margin = $resetButtonsSpacing['margin'] ?? [];
$rbs_padding = $resetButtonsSpacing['padding'] ?? [];
$rbs_top_margin = daf_normalize_spacing_value($rbs_margin['top'] ?? null, '0');
$rbs_right_margin = daf_normalize_spacing_value($rbs_margin['right'] ?? null, '0');
$rbs_bottom_margin = daf_normalize_spacing_value($rbs_margin['bottom'] ?? null, '0');
$rbs_left_margin = daf_normalize_spacing_value($rbs_margin['left'] ?? null, '0');
$rbs_top_padding = daf_normalize_spacing_value($rbs_padding['top'] ?? null, '0');
$rbs_right_padding = daf_normalize_spacing_value($rbs_padding['right'] ?? null, '0');
$rbs_bottom_padding = daf_normalize_spacing_value($rbs_padding['bottom'] ?? null, '0');
$rbs_left_padding = daf_normalize_spacing_value($rbs_padding['left'] ?? null, '0');
$resetButtonsBoxShadowType = isset( $attributes['resetButtonsBoxShadowType'] ) ? esc_attr( $attributes['resetButtonsBoxShadowType'] ) : 'none';
$resetButtonsBoxShadowPosition = isset( $attributes['resetButtonsBoxShadowPosition'] ) ? esc_attr( $attributes['resetButtonsBoxShadowPosition'] ) : 'outerShadow';
$resetButtonsBoxShadowH = isset( $attributes['resetButtonsBoxShadowH'] ) && trim( $attributes['resetButtonsBoxShadowH'] ) !== '' ? esc_attr( $attributes['resetButtonsBoxShadowH'] ) : '0em';
$resetButtonsBoxShadowV = isset( $attributes['resetButtonsBoxShadowV'] ) && trim( $attributes['resetButtonsBoxShadowV'] ) !== '' ? esc_attr( $attributes['resetButtonsBoxShadowV'] ) : '0em';
$resetButtonsBoxShadowBlur = isset( $attributes['resetButtonsBoxShadowBlur'] ) && trim( $attributes['resetButtonsBoxShadowBlur'] ) !== '' ? esc_attr( $attributes['resetButtonsBoxShadowBlur'] ) : '0.3em';
$resetButtonsBoxShadowSpread = isset( $attributes['resetButtonsBoxShadowSpread'] ) && trim( $attributes['resetButtonsBoxShadowSpread'] ) !== '' ? esc_attr( $attributes['resetButtonsBoxShadowSpread'] ) : '0';
$resetButtonsBoxShadowColor = isset( $attributes['resetButtonsBoxShadowColor'] ) && trim( $attributes['resetButtonsBoxShadowColor'] ) !== '' ? esc_attr( $attributes['resetButtonsBoxShadowColor'] ) : '#000000';
$resetButtonsAlign = $attributes['resetButtonsAlign'] ?? 'left';
$resetButtonsIconVisibility = $attributes['resetButtonsIconVisibility'] ?? false;
$resetButtonsIcon = ($resetButtonsIconVisibility && !empty($attributes['resetButtonsIcon'])) ? daf_render_svg_from_array($attributes['resetButtonsIcon']['svg']) : '';
$resetButtonsIconColor = $attributes['resetButtonsIconColor'] ?? '#2ea3f2';
$resetButtonsIconPlacement = $attributes['resetButtonsIconPlacement'] ?? '';
$resetButtonsIconShowOnHover = $attributes['resetButtonsIconShowOnHover'] ?? false;

// Get the style Filter Param Button settings
$filterParamButtonsVisibility = $attributes["filterParamButtonsVisibility"] ?? false;
$filterParamButtonsBackgroundType = $attributes["filterParamButtonsBackgroundType"] ?? '';
$filterParamButtonsBackgroundColor = $attributes["filterParamButtonsBackgroundColor"] ?? '';
$filterParamButtonsGradientPrimary = $attributes["filterParamButtonsGradientPrimary"] ?? '';
$filterParamButtonsGradientSecondary = $attributes["filterParamButtonsGradientSecondary"] ?? '';
$filterParamButtonsGradientType = $attributes["filterParamButtonsGradientType"] ?? '';
$filterParamButtonsBackgroundImage = $attributes["filterParamButtonsBackgroundImage"] ?? '';
$filterParamButtonsBackgroundVideo = $attributes["filterParamButtonsBackgroundVideo"] ?? '';
$filterParamButtonsBorder = $attributes['filterParamButtonsBorder'];
$filterParamButtonsFontStyles = $attributes['filterParamButtonsFontStyles'];
$filterParamButtonsTextAlign = $attributes['filterParamButtonsTextAlign'] ?? '';
$filterParamButtonsTextColor = $attributes['filterParamButtonsTextColor'] ?? '';
$filterParamButtonsFontSize = isset( $attributes['filterParamButtonsFontSize'] ) ? esc_attr( $attributes['filterParamButtonsFontSize'] ) : '14px';
$filterParamButtonsFontWeight = isset( $attributes['filterParamButtonsFontWeight'] ) ? esc_attr( $attributes['filterParamButtonsFontWeight'] ) : '400';
$filterParamButtonsLetterSpacing = isset( $attributes['filterParamButtonsLetterSpacing'] ) ? esc_attr( $attributes['filterParamButtonsLetterSpacing'] ) : '0px';
$filterParamButtonsLineHeight = isset( $attributes['filterParamButtonsLineHeight'] ) ? esc_attr( $attributes['filterParamButtonsLineHeight'] ) : '1.7px';
$filterParamButtonsTextShadowType = isset( $attributes['filterParamButtonsTextShadowType'] ) ? esc_attr( $attributes['filterParamButtonsTextShadowType'] ) : 'none';
$filterParamButtonsTextShadowH = isset( $attributes['filterParamButtonsTextShadowH'] ) && trim( $attributes['filterParamButtonsTextShadowH'] ) !== '' ? esc_attr( $attributes['filterParamButtonsTextShadowH'] ) : '0em';
$filterParamButtonsTextShadowV = isset( $attributes['filterParamButtonsTextShadowV'] ) && trim( $attributes['filterParamButtonsTextShadowV'] ) !== '' ? esc_attr( $attributes['filterParamButtonsTextShadowV'] ) : '0em';
$filterParamButtonsTextShadowBlur = isset( $attributes['filterParamButtonsTextShadowBlur'] ) && trim( $attributes['filterParamButtonsTextShadowBlur'] ) !== '' ? esc_attr( $attributes['filterParamButtonsTextShadowBlur'] ) : '0.3em';
$filterParamButtonsTextShadowColor = isset( $attributes['filterParamButtonsTextShadowColor'] ) && trim( $attributes['filterParamButtonsTextShadowColor'] ) !== '' ? esc_attr( $attributes['filterParamButtonsTextShadowColor'] ) : '#000000';
$filterParamButtonsSpacing = $attributes['filterParamButtonsSpacing'] ?? [];
$fpbs_margin = $filterParamButtonsSpacing['margin'] ?? [];
$fpbs_padding = $filterParamButtonsSpacing['padding'] ?? [];
$fpbs_top_margin = daf_normalize_spacing_value($fpbs_margin['top'] ?? null, '0');
$fpbs_right_margin = daf_normalize_spacing_value($fpbs_margin['right'] ?? null, '0');
$fpbs_bottom_margin = daf_normalize_spacing_value($fpbs_margin['bottom'] ?? null, '0');
$fpbs_left_margin = daf_normalize_spacing_value($fpbs_margin['left'] ?? null, '0');
$fpbs_top_padding = daf_normalize_spacing_value($fpbs_padding['top'] ?? null, '0');
$fpbs_right_padding = daf_normalize_spacing_value($fpbs_padding['right'] ?? null, '0');
$fpbs_bottom_padding = daf_normalize_spacing_value($fpbs_padding['bottom'] ?? null, '0');
$fpbs_left_padding = daf_normalize_spacing_value($fpbs_padding['left'] ?? null, '0');
$filterParamButtonsBoxShadowType = isset( $attributes['filterParamButtonsBoxShadowType'] ) ? esc_attr( $attributes['filterParamButtonsBoxShadowType'] ) : 'none';
$filterParamButtonsBoxShadowPosition = isset( $attributes['filterParamButtonsBoxShadowPosition'] ) ? esc_attr( $attributes['filterParamButtonsBoxShadowPosition'] ) : 'outerShadow';
$filterParamButtonsBoxShadowH = isset( $attributes['filterParamButtonsBoxShadowH'] ) && trim( $attributes['filterParamButtonsBoxShadowH'] ) !== '' ? esc_attr( $attributes['filterParamButtonsBoxShadowH'] ) : '0em';
$filterParamButtonsBoxShadowV = isset( $attributes['filterParamButtonsBoxShadowV'] ) && trim( $attributes['filterParamButtonsBoxShadowV'] ) !== '' ? esc_attr( $attributes['filterParamButtonsBoxShadowV'] ) : '0em';
$filterParamButtonsBoxShadowBlur = isset( $attributes['filterParamButtonsBoxShadowBlur'] ) && trim( $attributes['filterParamButtonsBoxShadowBlur'] ) !== '' ? esc_attr( $attributes['filterParamButtonsBoxShadowBlur'] ) : '0.3em';
$filterParamButtonsBoxShadowSpread = isset( $attributes['filterParamButtonsBoxShadowSpread'] ) && trim( $attributes['filterParamButtonsBoxShadowSpread'] ) !== '' ? esc_attr( $attributes['filterParamButtonsBoxShadowSpread'] ) : '0';
$filterParamButtonsBoxShadowColor = isset( $attributes['filterParamButtonsBoxShadowColor'] ) && trim( $attributes['filterParamButtonsBoxShadowColor'] ) !== '' ? esc_attr( $attributes['filterParamButtonsBoxShadowColor'] ) : '#000000';
$filterParamButtonsAlign = $attributes['filterParamButtonsAlign'] ?? 'left';
$filterParamButtonsIconVisibility = $attributes['filterParamButtonsIconVisibility'] ?? false;
$filterParamButtonsIcon = (!empty($attributes['filterParamButtonsIcon'])) ? daf_render_svg_from_array($attributes['filterParamButtonsIcon']['svg']) : '';
$filterParamButtonsIconColor = $attributes['filterParamButtonsIconColor'] ?? '#2ea3f2';
$filterParamButtonsIconPlacement = $attributes['filterParamButtonsIconPlacement'] ?? '';
$filterParamButtonsIconShowOnHover = $attributes['filterParamButtonsIconShowOnHover'] ?? false;

// Get the style Mobile settings
// $mobileButtonsVisibility = $attributes["mobileButtonsVisibility"] ?? false;
$mobileButtonsVisibility = (apply_filters('daf_filterposts_render_mobile_toggle_condition', false, $mobile_toggle)) ? true : false;
$mobileButtonsBackgroundType = $attributes["mobileButtonsBackgroundType"] ?? '';
$mobileButtonsBackgroundColor = $attributes["mobileButtonsBackgroundColor"] ?? '';
$mobileButtonsGradientPrimary = $attributes["mobileButtonsGradientPrimary"] ?? '';
$mobileButtonsGradientSecondary = $attributes["mobileButtonsGradientSecondary"] ?? '';
$mobileButtonsGradientType = $attributes["mobileButtonsGradientType"] ?? '';
$mobileButtonsBackgroundImage = $attributes["mobileButtonsBackgroundImage"] ?? '';
$mobileButtonsBackgroundVideo = $attributes["mobileButtonsBackgroundVideo"] ?? '';
$mobileButtonsBorder = $attributes['mobileButtonsBorder'];
$mobileButtonsFontStyles = $attributes['mobileButtonsFontStyles'];
$mobileButtonsTextAlign = $attributes['mobileButtonsTextAlign'] ?? '';
$mobileButtonsTextColor = $attributes['mobileButtonsTextColor'] ?? '';
$mobileButtonsFontSize = isset( $attributes['mobileButtonsFontSize'] ) ? esc_attr( $attributes['mobileButtonsFontSize'] ) : '14px';
$mobileButtonsFontWeight = isset( $attributes['mobileButtonsFontWeight'] ) ? esc_attr( $attributes['mobileButtonsFontWeight'] ) : '400';
$mobileButtonsLetterSpacing = isset( $attributes['mobileButtonsLetterSpacing'] ) ? esc_attr( $attributes['mobileButtonsLetterSpacing'] ) : '0px';
$mobileButtonsLineHeight = isset( $attributes['mobileButtonsLineHeight'] ) ? esc_attr( $attributes['mobileButtonsLineHeight'] ) : '1.7px';
$mobileButtonsTextShadowType = isset( $attributes['mobileButtonsTextShadowType'] ) ? esc_attr( $attributes['mobileButtonsTextShadowType'] ) : 'none';
$mobileButtonsTextShadowH = isset( $attributes['mobileButtonsTextShadowH'] ) && trim( $attributes['mobileButtonsTextShadowH'] ) !== '' ? esc_attr( $attributes['mobileButtonsTextShadowH'] ) : '0em';
$mobileButtonsTextShadowV = isset( $attributes['mobileButtonsTextShadowV'] ) && trim( $attributes['mobileButtonsTextShadowV'] ) !== '' ? esc_attr( $attributes['mobileButtonsTextShadowV'] ) : '0em';
$mobileButtonsTextShadowBlur = isset( $attributes['mobileButtonsTextShadowBlur'] ) && trim( $attributes['mobileButtonsTextShadowBlur'] ) !== '' ? esc_attr( $attributes['mobileButtonsTextShadowBlur'] ) : '0.3em';
$mobileButtonsTextShadowColor = isset( $attributes['mobileButtonsTextShadowColor'] ) && trim( $attributes['mobileButtonsTextShadowColor'] ) !== '' ? esc_attr( $attributes['mobileButtonsTextShadowColor'] ) : '#000000';
$mobileButtonsSpacing = $attributes['mobileButtonsSpacing'] ?? [];
$mbs_margin = $mobileButtonsSpacing['margin'] ?? [];
$mbs_padding = $mobileButtonsSpacing['padding'] ?? [];
$mbs_top_margin = daf_normalize_spacing_value($mbs_margin['top'] ?? null, '0');
$mbs_right_margin = daf_normalize_spacing_value($mbs_margin['right'] ?? null, '0');
$mbs_bottom_margin = daf_normalize_spacing_value($mbs_margin['bottom'] ?? null, '0');
$mbs_left_margin = daf_normalize_spacing_value($mbs_margin['left'] ?? null, '0');
$mbs_top_padding = daf_normalize_spacing_value($mbs_padding['top'] ?? null, '0');
$mbs_right_padding = daf_normalize_spacing_value($mbs_padding['right'] ?? null, '0');
$mbs_bottom_padding = daf_normalize_spacing_value($mbs_padding['bottom'] ?? null, '0');
$mbs_left_padding = daf_normalize_spacing_value($mbs_padding['left'] ?? null, '0');
$mobileButtonsBoxShadowType = isset( $attributes['mobileButtonsBoxShadowType'] ) ? esc_attr( $attributes['mobileButtonsBoxShadowType'] ) : 'none';
$mobileButtonsBoxShadowPosition = isset( $attributes['mobileButtonsBoxShadowPosition'] ) ? esc_attr( $attributes['mobileButtonsBoxShadowPosition'] ) : 'outerShadow';
$mobileButtonsBoxShadowH = isset( $attributes['mobileButtonsBoxShadowH'] ) && trim( $attributes['mobileButtonsBoxShadowH'] ) !== '' ? esc_attr( $attributes['mobileButtonsBoxShadowH'] ) : '0em';
$mobileButtonsBoxShadowV = isset( $attributes['mobileButtonsBoxShadowV'] ) && trim( $attributes['mobileButtonsBoxShadowV'] ) !== '' ? esc_attr( $attributes['mobileButtonsBoxShadowV'] ) : '0em';
$mobileButtonsBoxShadowBlur = isset( $attributes['mobileButtonsBoxShadowBlur'] ) && trim( $attributes['mobileButtonsBoxShadowBlur'] ) !== '' ? esc_attr( $attributes['mobileButtonsBoxShadowBlur'] ) : '0.3em';
$mobileButtonsBoxShadowSpread = isset( $attributes['mobileButtonsBoxShadowSpread'] ) && trim( $attributes['mobileButtonsBoxShadowSpread'] ) !== '' ? esc_attr( $attributes['mobileButtonsBoxShadowSpread'] ) : '0';
$mobileButtonsBoxShadowColor = isset( $attributes['mobileButtonsBoxShadowColor'] ) && trim( $attributes['mobileButtonsBoxShadowColor'] ) !== '' ? esc_attr( $attributes['mobileButtonsBoxShadowColor'] ) : '#000000';
$mobileButtonsAlign = $attributes['mobileButtonsAlign'] ?? [];
// $mobileButtonsIconVisibility = $attributes['mobileButtonsIconVisibility'] ?? false;
$mobileButtonsIconVisibility = (apply_filters('daf_filterposts_render_mobile_toggle_condition', false, $mobile_toggle)) ? true : false;
$mobileButtonsIcon = ($mobileButtonsIconVisibility && !empty($attributes['mobileButtonsIcon'])) ? daf_render_svg_from_array($attributes['mobileButtonsIcon']['svg']) : '';
$mobileButtonsIconColor = $attributes['mobileButtonsIconColor'] ?? '#000';
$mobileButtonsIconPlacement = $attributes['mobileButtonsIconPlacement'] ?? '';
$mobileButtonsIconShowOnHover = $attributes['mobileButtonsIconShowOnHover'] ?? false;

// Get the style Sizing settings
$fps_sizing = $attributes['filterPostsSizingGroup'] ?? [];
$fps_width = !empty($fps_sizing['Width']) ? (is_numeric($fps_sizing['Width']) ? $fps_sizing['Width'] . 'px' : $fps_sizing['Width']) : '';
$fps_maxWidth = !empty($fps_sizing['MaxWidth']) ? (is_numeric($fps_sizing['MaxWidth']) ? $fps_sizing['MaxWidth'] . 'px' : $fps_sizing['MaxWidth']) : '';
$fps_height = !empty($fps_sizing['Height']) ? (is_numeric($fps_sizing['Height']) ? $fps_sizing['Height'] . 'px' : $fps_sizing['Height']) : '';
$fps_minHeight = !empty($fps_sizing['MinHeight']) ? (is_numeric($fps_sizing['MinHeight']) ? $fps_sizing['MinHeight'] . 'px' : $fps_sizing['MinHeight']) : '';
$fps_maxHeight = !empty($fps_sizing['MaxHeight']) ? (is_numeric($fps_sizing['MaxHeight']) ? $fps_sizing['MaxHeight'] . 'px' : $fps_sizing['MaxHeight']) : '';
$fps_align = $fps_sizing['Align'] ?? '';

// Get the style Spacing settings
$filterPostsSpacing = $attributes['filterPostsSpacing'] ?? [];
$fpsp_margin = $filterPostsSpacing['margin'] ?? [];
$fpsp_padding = $filterPostsSpacing['padding'] ?? [];

// Use null as default for filterPostsSpacing to prevent conflict with itemSpacing
// Only output when values are actually set by the user
$fpsp_top_margin_raw = daf_normalize_spacing_value($fpsp_margin['top'] ?? null, null);
$fpsp_bottom_margin_raw = daf_normalize_spacing_value($fpsp_margin['bottom'] ?? null, null);

// Handle right/left margins with alignment fallback
$fpsp_right_margin_raw = daf_normalize_spacing_value($fpsp_margin['right'] ?? null, null);
$fpsp_right_margin  = ($fpsp_right_margin_raw !== null && $fpsp_right_margin_raw !== '0' && $fpsp_right_margin_raw !== '0px') ? $fpsp_right_margin_raw :
                    ($fps_align === 'left'   ? 'auto' :
                     ($fps_align === 'right' ? '0px' :
                     ($fps_align === 'center' ? 'auto' : null)));

$fpsp_left_margin_raw = daf_normalize_spacing_value($fpsp_margin['left'] ?? null, null);
$fpsp_left_margin   = ($fpsp_left_margin_raw !== null && $fpsp_left_margin_raw !== '0' && $fpsp_left_margin_raw !== '0px') ? $fpsp_left_margin_raw :
                    ($fps_align === 'left'   ? '0px' :
                     ($fps_align === 'right' ? 'auto' :
                     ($fps_align === 'center' ? 'auto' : null)));

// Set final margin values - use raw values or alignment fallbacks
$fpsp_top_margin = $fpsp_top_margin_raw !== null ? $fpsp_top_margin_raw : null;
$fpsp_bottom_margin = $fpsp_bottom_margin_raw !== null ? $fpsp_bottom_margin_raw : null;

// Padding - use null as default
$fpsp_top_padding = daf_normalize_spacing_value($fpsp_padding['top'] ?? null, null);
$fpsp_right_padding = daf_normalize_spacing_value($fpsp_padding['right'] ?? null, null);
$fpsp_bottom_padding = daf_normalize_spacing_value($fpsp_padding['bottom'] ?? null, null);
$fpsp_left_padding = daf_normalize_spacing_value($fpsp_padding['left'] ?? null, null);

// Get the style Border settings
$filterPostsBorder = $attributes['filterPostsBorder'];

// Get the style Box Shadow settings
$filterPostsBoxShadowType = isset( $attributes['filterPostsBoxShadowType'] ) ? esc_attr( $attributes['filterPostsBoxShadowType'] ) : 'none';
$filterPostsBoxShadowPosition = isset( $attributes['filterPostsBoxShadowPosition'] ) ? esc_attr( $attributes['filterPostsBoxShadowPosition'] ) : 'outerShadow';
$filterPostsBoxShadowH = isset( $attributes['filterPostsBoxShadowH'] ) && trim( $attributes['filterPostsBoxShadowH'] ) !== '' ? esc_attr( $attributes['filterPostsBoxShadowH'] ) : '0em';
$filterPostsBoxShadowV = isset( $attributes['filterPostsBoxShadowV'] ) && trim( $attributes['filterPostsBoxShadowV'] ) !== '' ? esc_attr( $attributes['filterPostsBoxShadowV'] ) : '0em';
$filterPostsBoxShadowBlur = isset( $attributes['filterPostsBoxShadowBlur'] ) && trim( $attributes['filterPostsBoxShadowBlur'] ) !== '' ? esc_attr( $attributes['filterPostsBoxShadowBlur'] ) : '0.3em';
$filterPostsBoxShadowSpread = isset( $attributes['filterPostsBoxShadowSpread'] ) && trim( $attributes['filterPostsBoxShadowSpread'] ) !== '' ? esc_attr( $attributes['filterPostsBoxShadowSpread'] ) : '0';
$filterPostsBoxShadowColor = isset( $attributes['filterPostsBoxShadowColor'] ) && trim( $attributes['filterPostsBoxShadowColor'] ) !== '' ? esc_attr( $attributes['filterPostsBoxShadowColor'] ) : '#000000';

// $itemFont_font_css = '';
// if ( ! empty( $itemFontStyles['italic'] ) ) {
//     $itemFont_font_css .= 'font-style: italic;';
// }
// if ( ! empty( $itemFontStyles['uppercase'] ) ) {
//     $itemFont_font_css .= 'text-transform: uppercase;';
// }
// if ( ! empty( $itemFontStyles['capitalize'] ) ) {
//     $itemFont_font_css .= 'text-transform: capitalize;';
// }
// if ( ! empty( $itemFontStyles['underline'] ) ) {
//     $itemFont_font_css .= 'text-decoration: underline;';
// }
// if ( ! empty( $itemFontStyles['strikethrough'] ) ) {
//     $itemFont_font_css .= 'text-decoration: line-through;';
// }

$itemTextFont_font_css = '';
if ( ! empty( $itemTextFontStyles['italic'] ) ) {
    $itemTextFont_font_css .= 'font-style: italic;';
}
if ( ! empty( $itemTextFontStyles['uppercase'] ) ) {
    $itemTextFont_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $itemTextFontStyles['capitalize'] ) ) {
    $itemTextFont_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $itemTextFontStyles['underline'] ) ) {
    $itemTextFont_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $itemTextFontStyles['strikethrough'] ) ) {
    $itemTextFont_font_css .= 'text-decoration: line-through;';
}

$FilterHeadingTextFont_font_css = '';
if ( ! empty( $FilterHeadingTextFontStyles['italic'] ) ) {
    $FilterHeadingTextFont_font_css .= 'font-style: italic;';
}
if ( ! empty( $FilterHeadingTextFontStyles['uppercase'] ) ) {
    $FilterHeadingTextFont_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $FilterHeadingTextFontStyles['capitalize'] ) ) {
    $FilterHeadingTextFont_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $FilterHeadingTextFontStyles['underline'] ) ) {
    $FilterHeadingTextFont_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $FilterHeadingTextFontStyles['strikethrough'] ) ) {
    $FilterHeadingTextFont_font_css .= 'text-decoration: line-through;';
}

$fieldFont_font_css = '';
if ( ! empty( $fieldFontStyles['italic'] ) ) {
    $fieldFont_font_css .= 'font-style: italic;';
}
if ( ! empty( $fieldFontStyles['uppercase'] ) ) {
    $fieldFont_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $fieldFontStyles['capitalize'] ) ) {
    $fieldFont_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $fieldFontStyles['underline'] ) ) {
    $fieldFont_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $fieldFontStyles['strikethrough'] ) ) {
    $fieldFont_font_css .= 'text-decoration: line-through;';
}

$allButtons_font_css = '';
if ( ! empty( $allButtonsFontStyles['italic'] ) ) {
    $allButtons_font_css .= 'font-style: italic;';
}
if ( ! empty( $allButtonsFontStyles['uppercase'] ) ) {
    $allButtons_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $allButtonsFontStyles['capitalize'] ) ) {
    $allButtons_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $allButtonsFontStyles['underline'] ) ) {
    $allButtons_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $allButtonsFontStyles['strikethrough'] ) ) {
    $allButtons_font_css .= 'text-decoration: line-through;';
}

$searchButtons_font_css = '';
if ( ! empty( $searchButtonsFontStyles['italic'] ) ) {
    $searchButtons_font_css .= 'font-style: italic;';
}
if ( ! empty( $searchButtonsFontStyles['uppercase'] ) ) {
    $searchButtons_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $searchButtonsFontStyles['capitalize'] ) ) {
    $searchButtons_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $searchButtonsFontStyles['underline'] ) ) {
    $searchButtons_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $searchButtonsFontStyles['strikethrough'] ) ) {
    $searchButtons_font_css .= 'text-decoration: line-through;';
}

$resetButtons_font_css = '';
if ( ! empty( $resetButtonsFontStyles['italic'] ) ) {
    $resetButtons_font_css .= 'font-style: italic;';
}
if ( ! empty( $resetButtonsFontStyles['uppercase'] ) ) {
    $resetButtons_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $resetButtonsFontStyles['capitalize'] ) ) {
    $resetButtons_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $resetButtonsFontStyles['underline'] ) ) {
    $resetButtons_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $resetButtonsFontStyles['strikethrough'] ) ) {
    $resetButtons_font_css .= 'text-decoration: line-through;';
}

$mobileButtons_font_css = '';
if ( ! empty( $mobileButtonsFontStyles['italic'] ) ) {
    $mobileButtons_font_css .= 'font-style: italic;';
}
if ( ! empty( $mobileButtonsFontStyles['uppercase'] ) ) {
    $mobileButtons_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $mobileButtonsFontStyles['capitalize'] ) ) {
    $mobileButtons_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $mobileButtonsFontStyles['underline'] ) ) {
    $mobileButtons_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $mobileButtonsFontStyles['strikethrough'] ) ) {
    $mobileButtons_font_css .= 'text-decoration: line-through;';
}

$filterParamButtons_font_css = '';
if ( ! empty( $filterParamButtonsFontStyles['italic'] ) ) {
    $filterParamButtons_font_css .= 'font-style: italic;';
}
if ( ! empty( $filterParamButtonsFontStyles['uppercase'] ) ) {
    $filterParamButtons_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $filterParamButtonsFontStyles['capitalize'] ) ) {
    $filterParamButtons_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $filterParamButtonsFontStyles['underline'] ) ) {
    $filterParamButtons_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $filterParamButtonsFontStyles['strikethrough'] ) ) {
    $filterParamButtons_font_css .= 'text-decoration: line-through;';
}

$sectionStyle = '';
$sectionStyleVideo = '';
$videoSources = [];
$allButtonsVideoSources = [];
$searchButtonsVideoSources = [];
$resetButtonsVideoSources = [];
$mobileButtonsVideoSources = [];
$filterParamButtonsVideoSources = [];

$add_style = function ( &$style, $property, $value ) {
    if ( $value !== '' && $value !== null ) {
        $style .= "{$property}: {$value}; ";
    }
};

// Helper function to get default values from block.json
$get_default_value = function($key) use ($attributes) {
    // Load block.json defaults (simplified - you may need to load actual block.json)
    $defaults = [
        'resetButtonsBackgroundType' => 'color',
        'resetButtonsBackgroundColor' => '',
        'resetButtonsGradientPrimary' => '#00f',
        'resetButtonsGradientSecondary' => '#0f0',
        'resetButtonsGradientType' => 'radial',
        'resetButtonsTextAlign' => 'left',
        'resetButtonsTextColor' => '',
        'resetButtonsFontSize' => '20px',
        'resetButtonsFontWeight' => '400',
        'resetButtonsLetterSpacing' => '0px',
        'resetButtonsLineHeight' => '1.7px',
        'resetButtonsSpacing' => [
            'margin' => ['top' => 5, 'right' => 5, 'bottom' => 5, 'left' => 5],
            'padding' => ['top' => 5, 'right' => 16, 'bottom' => 5, 'left' => 16],
        ],
        'resetButtonsAlign' => 'left',
        'resetButtonsBoxShadowType' => 'none',
    ];
    return $defaults[$key] ?? null;
};

if ( $backgroundType == 'color' ) {
    $add_style( $sectionStyle, 'background-color', esc_attr( $backgroundColor ) );
}
else if ( $backgroundType == 'gradient' ) {
    switch ( $gradientType ) {
        case 'radial':
            $gradient = "radial-gradient(circle, {$gradientPrimary}, {$gradientSecondary})";
            break;
        case 'elliptical':
            $gradient = "radial-gradient(ellipse at center, {$gradientPrimary}, {$gradientSecondary})";
            break;
        case 'conic':
            $gradient = "conic-gradient(from 180deg at center, {$gradientPrimary}, {$gradientSecondary})";
            break;
        case 'linear':
            $gradient = "linear-gradient(to right, {$gradientPrimary}, {$gradientSecondary})";
            break;
        default:
            $gradient = "linear-gradient(to right, {$gradientPrimary}, {$gradientSecondary})";
    }
    $add_style( $sectionStyle, 'background-image', esc_attr( $gradient ) );
}
else if ( $backgroundType == 'image' ) {
    $add_style( $sectionStyle, 'background-image', 'url(' . esc_url( $backgroundImage ) . ')' );
    $add_style( $sectionStyle, 'background-size', 'cover' );
    $add_style( $sectionStyle, 'background-repeat', 'no-repeat' );
    $add_style( $sectionStyle, 'background-position', 'center center' );
}
else if ( $backgroundType == 'video' ) {
    $add_style( $sectionStyleVideo, 'position', 'absolute' );
    $add_style( $sectionStyleVideo, 'top', '0' );
    $add_style( $sectionStyleVideo, 'left', '0' );
    $add_style( $sectionStyleVideo, 'width', '100%' );
    $add_style( $sectionStyleVideo, 'height', '100%' );
    $add_style( $sectionStyleVideo, 'object-fit', 'cover' );
    $add_style( $sectionStyleVideo, 'min-width', '100%' );
    $add_style( $sectionStyleVideo, 'min-height', '100%' );
    $add_style( $sectionStyleVideo, 'opacity', '0.5' );
    $add_style( $sectionStyleVideo, 'z-index', '-1' );

    // Force transparent background
    $add_style( $sectionStyle, 'background-color', 'transparent' );

    // Build sources array with fallbacks
    $videoSources[] = [
        'src'  => esc_url( $backgroundVideo ),
        'type' => daf_mime_content_type_from_url( $backgroundVideo ) ?? 'video/mp4',
    ];

    // Fallback formats
    $baseUrl = preg_replace( '/\.\w+$/', '', $backgroundVideo );
    $extensions = [
        'mp4'  => 'video/mp4',
        'webm' => 'video/webm',
        'ogg'  => 'video/ogg',
    ];

    foreach ( $extensions as $ext => $videoType ) {
        $alt = $baseUrl . '.' . $ext;
        if ( $alt === $backgroundVideo ) continue;
        if ( daf_url_exists( $alt ) ) {
            $videoSources[] = [
                'src'  => esc_url( $alt ),
                'type' => $videoType,
            ];
        }
    }
}

$daf_style = '';

if(!empty($text_shadow) && $text_shadow != 'none'){
    $daf_style .= "#{$block_id} .button_container .et_pb_button:not(.reset-filters){ ";
        $daf_style .= "text-shadow: {$text_shadow};";
    $daf_style .= "}";
}

if(!empty($text_align) || !empty($itemFontTextAlign)){
    // $text_align = !empty($itemFontTextAlign) ? $itemFontTextAlign : $text_align;
    $daf_style .= "#{$block_id} >*, #{$block_id} .de_ajax_filter_filter_posts_item, #{$block_id} .de_ajax_filter_filter_posts_item .divi-filter-item { ";
        $daf_style .= "text-align: {$text_align} !important;";
    $daf_style .= "}";
    if($text_align == 'left'){
        $daf_style .= ".et_pb_button { ";
            $daf_style .= "text-align: left;";
        $daf_style .= "}";
    }
    else if($text_align == 'right'){
        $daf_style .= ".et_pb_button { ";
            $daf_style .= "text-align: right;";
        $daf_style .= "}";
    }
    else if($text_align == 'center'){
        $daf_style .= ".et_pb_button { ";
            $daf_style .= "text-align: center;";
        $daf_style .= "}";
    }
}

if(!empty($fieldFontTextAlign)){
    $daf_style .= "#{$block_id} .de_ajax_filter_filter_posts_item .divi-filter-item { ";
        $daf_style .= "text-align: {$fieldFontTextAlign} !important;";
    $daf_style .= "}";
}

if(!empty($filterItemTop) && $filterItemTop != 0){
    $daf_style .= "#{$block_id} .divi-filter-item {";
        $daf_style .= "margin-top: {$filterItemTop};";
    $daf_style .= "}";
}

$daf_style .= "#{$block_id} .wrap_divi_filter_post{";
    if($backgroundType == 'video'){
        $daf_style .= "position: relative;";
    }
    if(!empty($text_align)){
        $daf_style .= "text-align: {$text_align};";
    }
    if(!empty($text_shadow) && $text_shadow != 'none'){
        $daf_style .= "text-shadow: {$text_shadow};";
    }

    if ($fps_width){
        $daf_style .= "width: {$fps_width};";
    }

    if ($fps_maxWidth){
        $daf_style .= "max-width: {$fps_maxWidth};";
    }

    if ($fps_height){
        $daf_style .= "height: {$fps_height};";
    }

    // Only output min-height if value is not empty and contains a valid number
    if (!empty($fps_minHeight) && trim($fps_minHeight) !== '' && preg_match('/\d/', $fps_minHeight)) {
        $daf_style .= "min-height: {$fps_minHeight};";
    }

    // Only output max-height if value is not empty and contains a valid number
    if (!empty($fps_maxHeight) && trim($fps_maxHeight) !== '' && preg_match('/\d/', $fps_maxHeight)) {
        $daf_style .= "max-height: {$fps_maxHeight};";
    }

    // Only output filterPostsSpacing margin/padding if values are actually set AND not '0px'
    // This prevents conflict with itemSpacing which applies to individual items
    // filterPostsSpacing applies to .wrap_divi_filter_post (main container)
    // itemSpacing applies to .de_ajax_filter_filter_posts_item (individual items)
    $has_fpsp_margin_value = false;
    $fpsp_margin_top = ($fpsp_top_margin !== null && $fpsp_top_margin !== '0px' && $fpsp_top_margin !== '0') ? $fpsp_top_margin : '0';
    $fpsp_margin_right = ($fpsp_right_margin !== null && $fpsp_right_margin !== '0px' && $fpsp_right_margin !== '0' && $fpsp_right_margin !== 'auto') ? $fpsp_right_margin : (($fpsp_right_margin === 'auto') ? 'auto' : '0');
    $fpsp_margin_bottom = ($fpsp_bottom_margin !== null && $fpsp_bottom_margin !== '0px' && $fpsp_bottom_margin !== '0') ? $fpsp_bottom_margin : '0';
    $fpsp_margin_left = ($fpsp_left_margin !== null && $fpsp_left_margin !== '0px' && $fpsp_left_margin !== '0' && $fpsp_left_margin !== 'auto') ? $fpsp_left_margin : (($fpsp_left_margin === 'auto') ? 'auto' : '0');
    
    if($fpsp_top_margin !== null || $fpsp_right_margin !== null || $fpsp_bottom_margin !== null || $fpsp_left_margin !== null) {
        // Check if any margin value is actually set (not null and not '0px')
        if(($fpsp_top_margin !== null && $fpsp_top_margin !== '0px' && $fpsp_top_margin !== '0') ||
           ($fpsp_right_margin !== null && $fpsp_right_margin !== '0px' && $fpsp_right_margin !== '0' && $fpsp_right_margin !== 'auto') ||
           ($fpsp_bottom_margin !== null && $fpsp_bottom_margin !== '0px' && $fpsp_bottom_margin !== '0') ||
           ($fpsp_left_margin !== null && $fpsp_left_margin !== '0px' && $fpsp_left_margin !== '0' && $fpsp_left_margin !== 'auto')) {
            $daf_style .= "margin: {$fpsp_margin_top} {$fpsp_margin_right} {$fpsp_margin_bottom} {$fpsp_margin_left};";
        }
    }

    if($fpsp_top_padding !== null || $fpsp_right_padding !== null || $fpsp_bottom_padding !== null || $fpsp_left_padding !== null) {
        // Check if any padding value is actually set (not null and not '0px')
        if(($fpsp_top_padding !== null && $fpsp_top_padding !== '0px' && $fpsp_top_padding !== '0') ||
           ($fpsp_right_padding !== null && $fpsp_right_padding !== '0px' && $fpsp_right_padding !== '0') ||
           ($fpsp_bottom_padding !== null && $fpsp_bottom_padding !== '0px' && $fpsp_bottom_padding !== '0') ||
           ($fpsp_left_padding !== null && $fpsp_left_padding !== '0px' && $fpsp_left_padding !== '0')) {
            $daf_style .= "padding: " . 
                ($fpsp_top_padding !== null && $fpsp_top_padding !== '0px' && $fpsp_top_padding !== '0' ? $fpsp_top_padding : '0') . " " . 
                ($fpsp_right_padding !== null && $fpsp_right_padding !== '0px' && $fpsp_right_padding !== '0' ? $fpsp_right_padding : '0') . " " . 
                ($fpsp_bottom_padding !== null && $fpsp_bottom_padding !== '0px' && $fpsp_bottom_padding !== '0' ? $fpsp_bottom_padding : '0') . " " . 
                ($fpsp_left_padding !== null && $fpsp_left_padding !== '0px' && $fpsp_left_padding !== '0' ? $fpsp_left_padding : '0') . ";";
        }
    }

    if($filterPostsBorder['radius']['topLeft'] != 0){
        $daf_style .= "border-top-left-radius: ".$filterPostsBorder['radius']['topLeft']."px;";
    }
    if($filterPostsBorder['radius']['topRight'] != 0){
        $daf_style .= "border-top-right-radius: ".$filterPostsBorder['radius']['topRight']."px;";
    }
    if($filterPostsBorder['radius']['bottomLeft'] != 0){
        $daf_style .= "border-bottom-left-radius: ".$filterPostsBorder['radius']['bottomLeft']."px;";
    }
    if($filterPostsBorder['radius']['bottomRight'] != 0){
        $daf_style .= "border-bottom-right-radius: ".$filterPostsBorder['radius']['bottomRight']."px;";
    }

    $fps_side  = isset( $filterPostsBorder['side'] ) ? $filterPostsBorder['side'] : '';
    $fps_width = isset( $filterPostsBorder['width'] ) ? $filterPostsBorder['width'] : '';
    $fps_style = isset( $filterPostsBorder['style'] ) ? $filterPostsBorder['style'] : '';
    $fps_color = isset( $filterPostsBorder['color'] ) ? $filterPostsBorder['color'] : '';

    if($fps_width != 0){
        switch ( $fps_side ) {
            case 'top':
                $daf_style .= "border-top: {$fps_width}px {$fps_style} {$fps_color};";
                break;
            case 'right':
                $daf_style .= "border-right: {$fps_width}px {$fps_style} {$fps_color};";
                break;
            case 'bottom':
                $daf_style .= "border-bottom: {$fps_width}px {$fps_style} {$fps_color};";
                break;
            case 'left':
                $daf_style .= "border-left: {$fps_width}px {$fps_style} {$fps_color};";
                break;
            default:
                $daf_style .= "border: {$fps_width}px {$fps_style} {$fps_color};";
                break;
        }
    }

    if ( $filterPostsBoxShadowType !== 'none' ) {
        $boxShadowInset = $filterPostsBoxShadowPosition === 'innerShadow' ? 'inset ' : '';
        $boxShadow = sprintf(
            '%s%s %s %s %s %s;',
            $boxShadowInset,
            esc_attr( $filterPostsBoxShadowH ),
            esc_attr( $filterPostsBoxShadowV ),
            esc_attr( $filterPostsBoxShadowBlur ),
            esc_attr( $filterPostsBoxShadowSpread ),
            esc_attr( $filterPostsBoxShadowColor )
        );
        $daf_style .= "box-shadow: {$boxShadow};";
    }

$daf_style .= "}";

if ($columnGap !== 0 || $columnMinWidth !== 0) {
    $daf_style .= "#{$block_id} .divi-filter-container{";
        if ($columnGap !== 0) {
            $daf_style .= "column-gap: ".$columnGap.'px;';
        }
        if ($columnMinWidth !== 0) {
            $daf_style .= "grid-template-columns: repeat(auto-fit, minmax({$columnMinWidth}px, 1fr))";
        }
    $daf_style .= "}";
}

if($mobileButtonsVisibility){
    // $daf_style .= "
    //     #{$block_id} #divi_filter_mobile_trigger{ ";

    //         if ( $mobileButtonsBackgroundType == 'color' ) {
    //             $daf_style .= 'background-color: ' . esc_attr( $mobileButtonsBackgroundColor ) .';';
    //         }
    //         else if ( $mobileButtonsBackgroundType == 'gradient' ) {
    //             switch ( $mobileButtonsGradientType ) {
    //                 case 'radial':
    //                     $gradient = "radial-gradient(circle, {$mobileButtonsGradientPrimary}, {$mobileButtonsGradientSecondary})";
    //                     break;
    //                 case 'elliptical':
    //                     $gradient = "radial-gradient(ellipse at center, {$mobileButtonsGradientPrimary}, {$mobileButtonsGradientSecondary})";
    //                     break;
    //                 case 'conic':
    //                     $gradient = "conic-gradient(from 180deg at center, {$mobileButtonsGradientPrimary}, {$mobileButtonsGradientSecondary})";
    //                     break;
    //                 case 'linear':
    //                     $gradient = "linear-gradient(to right, {$mobileButtonsGradientPrimary}, {$mobileButtonsGradientSecondary})";
    //                 default:
    //                     $gradient = "linear-gradient(to right, {$mobileButtonsGradientPrimary}, {$mobileButtonsGradientSecondary})";
    //             }
    //             $daf_style .= 'background-image:' . esc_attr( $gradient ) .';';
    //         }
    //         else if ( $mobileButtonsBackgroundType == 'image' ) {
    //             $daf_style .= 'background-image : url(' . esc_url( $mobileButtonsBackgroundImage ) . ');';
    //             $daf_style .= 'background-size : cover;';
    //             $daf_style .= 'background-repeat : no-repeat;';
    //             $daf_style .= 'background-position : center center;';
    //         }
    //         else if ( $mobileButtonsBackgroundType == 'video' ) {
    //             $daf_style .= '
    //                 position:relative;
    //                 background:rgba(255, 255, 255, 0.8);
    //             ';
    //             // Build sources array with fallbacks
    //             $mobileButtonsVideoSources[] = [
    //                 'src'  => esc_url( $mobileButtonsBackgroundVideo ),
    //                 'type' => daf_mime_content_type_from_url( $mobileButtonsBackgroundVideo ) ?? 'video/mp4',
    //             ];

    //             // Fallback formats
    //             $baseUrl = preg_replace( '/\.\w+$/', '', $mobileButtonsBackgroundVideo );
    //             $extensions = [
    //                 'mp4'  => 'video/mp4',
    //                 'webm' => 'video/webm',
    //                 'ogg'  => 'video/ogg',
    //             ];

    //             foreach ( $extensions as $ext => $mobileButtonsBackgroundVideoType ) {
    //                 $alt = $baseUrl . '.' . $ext;
    //                 if ( $alt === $mobileButtonsBackgroundVideo ) continue;
    //                 if ( daf_url_exists( $alt ) ) {
    //                     $mobileButtonsVideoSources[] = [
    //                         'src'  => esc_url( $alt ),
    //                         'type' => $mobileButtonsBackgroundVideoType,
    //                     ];
    //                 }
    //             }
    //         }

    //         if($mobileButtonsBorder['radius']['topLeft'] != 0){
    //             $daf_style .= "border-top-left-radius: ".$mobileButtonsBorder['radius']['topLeft']."px;";
    //         }
    //         if($mobileButtonsBorder['radius']['topRight'] != 0){
    //             $daf_style .= "border-top-right-radius: ".$mobileButtonsBorder['radius']['topRight']."px;";
    //         }
    //         if($mobileButtonsBorder['radius']['bottomLeft'] != 0){
    //             $daf_style .= "border-bottom-left-radius: ".$mobileButtonsBorder['radius']['bottomLeft']."px;";
    //         }
    //         if($mobileButtonsBorder['radius']['bottomRight'] != 0){
    //             $daf_style .= "border-bottom-right-radius: ".$mobileButtonsBorder['radius']['bottomRight']."px;";
    //         }

    //         $side  = isset( $mobileButtonsBorder['side'] ) ? $mobileButtonsBorder['side'] : 'all';
    //         $width = isset( $mobileButtonsBorder['width'] ) ? $mobileButtonsBorder['width'] : '1';
    //         $style = isset( $mobileButtonsBorder['style'] ) ? $mobileButtonsBorder['style'] : 'solid';
    //         $color = isset( $mobileButtonsBorder['color'] ) ? $mobileButtonsBorder['color'] : '#2ea3f2';

    //         switch ( $side ) {
    //             case 'top':
    //                 $border = "border-top: {$width}px {$style} {$color};";
    //                 break;
    //             case 'right':
    //                 $border = "border-right: {$width}px {$style} {$color};";
    //                 break;
    //             case 'bottom':
    //                 $border = "border-bottom: {$width}px {$style} {$color};";
    //                 break;
    //             case 'left':
    //                 $border = "border-left: {$width}px {$style} {$color};";
    //                 break;
    //             default:
    //                 $border = "border: {$width}px {$style} {$color};";
    //                 break;
    //         }

    //         $daf_style .= esc_attr( $border );
    //         $daf_style .= $mobileButtons_font_css;
    //         $mobileButtons_text_align = !empty($mobileButtonsTextAlign) ? $mobileButtonsTextAlign : $mobileButtonsAlign;
    //         $daf_style .= "text-align: {$mobileButtons_text_align};";
    //         $daf_style .= "color: {$mobileButtonsTextColor};";
    //         $daf_style .= "font-size: {$mobileButtonsFontSize};";
    //         $daf_style .= "font-weight: {$mobileButtonsFontWeight};";
    //         $daf_style .= "letter-spacing: {$mobileButtonsLetterSpacing};";
    //         $daf_style .= "line-height: {$mobileButtonsLineHeight};";
    //         $daf_style .= $mobileButtonsTextShadowType !== 'none' ? "text-shadow: {$mobileButtonsTextShadowH} {$mobileButtonsTextShadowV} {$mobileButtonsTextShadowBlur}  {$mobileButtonsTextShadowColor};" : '';
    //         $daf_style .= "padding: {$mbs_top_padding} {$mbs_right_padding} {$mbs_bottom_padding} {$mbs_left_padding};";
    //         $daf_style .= "margin: {$mbs_top_margin} {$mbs_right_margin} {$mbs_bottom_margin} {$mbs_left_margin};";

    //         if ( $mobileButtonsBoxShadowType !== 'none' ) {
    //             $boxShadowInset = $mobileButtonsBoxShadowPosition === 'innerShadow' ? 'inset ' : '';
    //             $boxShadow = sprintf(
    //                 '%s%s %s %s %s %s;',
    //                 $boxShadowInset,
    //                 esc_attr( $mobileButtonsBoxShadowH ),
    //                 esc_attr( $mobileButtonsBoxShadowV ),
    //                 esc_attr( $mobileButtonsBoxShadowBlur ),
    //                 esc_attr( $mobileButtonsBoxShadowSpread ),
    //                 esc_attr( $mobileButtonsBoxShadowColor )
    //             );
    //             $daf_style .= "box-shadow: {$boxShadow}";
    //         }

            // switch ( $mobileButtonsAlign ) {
            //     case 'left':
            //         $daf_style .= "margin-left: 0; margin-right: auto; display: flex; align-items:center; width: fit-content;";
            //         break;
            //     case 'right':
            //         $daf_style .= "margin-left: auto; margin-right: 0; display: flex; align-items:center; width: fit-content;";
            //         break;
            //     case 'center':
            //     default:
            //         $daf_style .= "margin-left: auto; margin-right: auto; display: flex; align-items:center; width: fit-content;";
            //         break;
            // }

    // $daf_style .= "
    //     }
    //     #{$block_id} #divi_filter_mobile_trigger svg{
    //         width: 25px;
    //         height: 25px;
    //     }
    //     #{$block_id} #divi_filter_mobile_trigger svg path{
    //         fill: #2ea3f2;
    //     }
    // ";

    if($mobileButtonsIconVisibility){
        $mobileButtonsIcon = ($mobileButtonsIconVisibility && !empty($attributes['mobileButtonsIcon']['svg'])) ? daf_render_svg_from_array($attributes['mobileButtonsIcon']['svg']) : '';
        $mobileButtonsIconPlacement = $attributes['mobileButtonsIconPlacement'] ?? '';

        $daf_style .= "
            #{$block_id} #divi_filter_mobile_trigger svg path{
                fill: {$mobileButtonsIconColor};
            }
        ";
        if($mobileButtonsIconShowOnHover){
            $daf_style .= "
                #{$block_id} #divi_filter_mobile_trigger svg{
                    display: none;
                }
                #{$block_id} #divi_filter_mobile_trigger:hover svg{
                    display: block;
                }
            ";
        }
        else{
            $daf_style .= "
                #{$block_id} #divi_filter_mobile_trigger svg{
                    display: block;
                }
            ";
        }
    }
}

$styleRules = '';

if (!empty($fieldFontTextColor)) {
    $styleRules .= "color: {$fieldFontTextColor};";
}

if (!empty($fieldFontSize)) {
    $styleRules .= "font-size: {$fieldFontSize};";
}

if (!empty($fieldFontWeight)) {
    $styleRules .= "font-weight: {$fieldFontWeight};";
}

if (!empty($fieldFontLetterSpacing) && $fieldFontLetterSpacing !== '0px') {
    $styleRules .= "letter-spacing: {$fieldFontLetterSpacing};";
}

if (!empty($fieldFontLineHeight)) {
    $styleRules .= "line-height: {$fieldFontLineHeight};";
}
if (!empty($fieldFontTextAlign)) {
    $styleRules .= "text-align: {$fieldFontTextAlign};";
}
if (!empty($fieldFont_font_css)) {
    $styleRules .= $fieldFont_font_css;
}
 $styleRules .=$fieldFontTextShadowType !== 'none' ? "text-shadow: {$fieldFontTextShadowH} {$fieldFontTextShadowV} {$fieldFontTextShadowBlur}  {$fieldFontTextShadowColor};" : '';
if (!empty($styleRules)) {
    $daf_style .= "#{$block_id} .de_ajax_filter_filter_posts_item .divi-filter-item { {$styleRules} }";
}


$itemFont_css_content = '';
if (!empty($itemFont_font_css)) {
    $itemFont_css_content .= $itemFont_font_css;
}
if (!empty($itemFontTextAlign)) {
    $itemFont_css_content .= "text-align: {$itemFontTextAlign};";
}
if (!empty($itemFontTextColor)) {
    $itemFont_css_content .= "color: {$itemFontTextColor};";
}
if (!empty($itemFontSize)) {
    $itemFont_css_content .= "font-size: {$itemFontSize};";
}
if (!empty($itemFontWeight)) {
    $itemFont_css_content .= "font-weight: {$itemFontWeight};";
}
if (!empty($itemFontLetterSpacing) && trim($itemFontLetterSpacing) !== '') {
    $itemFont_css_content .= "letter-spacing: {$itemFontLetterSpacing};";
}
if (!empty($itemFontLineHeight)) {
    $itemFont_css_content .= "line-height: {$itemFontLineHeight};";
}

$hasItemFontStyles = !empty($itemFont_css_content) || 
    ($itemFontTextShadowType !== 'none') || 
    ($itemBoxShadowType !== 'none') || 
    !empty($itemBackgroundColor) || 
    (!empty($itemPaddingTop) && $itemPaddingTop != 0) ||
    (!empty($itemPaddingRight) && $itemPaddingRight != 0) ||
    (!empty($itemPaddingBottom) && $itemPaddingBottom != 0) ||
    (!empty($itemPaddingLeft) && $itemPaddingLeft != 0) ||
    ($is_top_margin !== null) || ($is_right_margin !== null) || ($is_bottom_margin !== null) || ($is_left_margin !== null) ||
    ($is_top_padding !== null) || ($is_right_padding !== null) || ($is_bottom_padding !== null) || ($is_left_padding !== null) ||
    (!empty($toggleDropdownPaddingTop) && $toggleDropdownPaddingTop != 0) ||
    (!empty($toggleDropdownPaddingRight) && $toggleDropdownPaddingRight != 0) ||
    (!empty($toggleDropdownPaddingBottom) && $toggleDropdownPaddingBottom != 0) ||
    (!empty($toggleDropdownPaddingLeft) && $toggleDropdownPaddingLeft != 0) ||
    ($tds_top_margin !== null) || ($tds_right_margin !== null) || ($tds_bottom_margin !== null) || ($tds_left_margin !== null) ||
    ($tds_top_padding !== null) || ($tds_right_padding !== null) || ($tds_bottom_padding !== null) || ($tds_left_padding !== null);

if ($hasItemFontStyles) {
    $daf_style .= "#{$block_id} .de_ajax_filter_filter_posts_item{";
    if (!empty($itemFont_css_content)) {
        $daf_style .= $itemFont_css_content;
    }
    if ($itemFontTextShadowType !== 'none') {
        $daf_style .= "text-shadow: {$itemFontTextShadowH} {$itemFontTextShadowV} {$itemFontTextShadowBlur}  {$itemFontTextShadowColor};";
    }
    if ( $itemBoxShadowType !== 'none' ) {
        $boxShadowInset = $itemBoxShadowPosition === 'innerShadow' ? 'inset ' : '';
        $boxShadow = sprintf(
            '%s%s %s %s %s %s;',
            $boxShadowInset,
            esc_attr( $itemBoxShadowH ),
            esc_attr( $itemBoxShadowV ),
            esc_attr( $itemBoxShadowBlur ),
            esc_attr( $itemBoxShadowSpread ),
            esc_attr( $itemBoxShadowColor )
        );

        $daf_style .= "box-shadow: {$boxShadow};";
    }
    if(!empty($itemBackgroundColor)){
        $daf_style .= "background-color: {$itemBackgroundColor};";
    }
    if(!empty($itemPaddingTop) && $itemPaddingTop != 0){
        $daf_style .= "padding-top: {$itemPaddingTop}px;";
    }
    if(!empty($itemPaddingRight) && $itemPaddingRight != 0){
        $daf_style .= "padding-right: {$itemPaddingRight}px;";
    }
    if(!empty($itemPaddingBottom) && $itemPaddingBottom != 0){
        $daf_style .= "padding-bottom: {$itemPaddingBottom}px;";
    }
    if(!empty($itemPaddingLeft) && $itemPaddingLeft != 0){
        $daf_style .= "padding-left: {$itemPaddingLeft}px;";
    }
    // Only output itemSpacing margin/padding if at least one value is set and not '0px'
    // This prevents conflict with filterPostsSpacing and avoids outputting meaningless '0px' values
    // Check if any margin value is meaningful (not null and not '0px')
    $has_meaningful_margin = false;
    if(($is_top_margin !== null && trim($is_top_margin) !== '' && $is_top_margin !== '0px' && $is_top_margin !== '0') ||
       ($is_right_margin !== null && trim($is_right_margin) !== '' && $is_right_margin !== '0px' && $is_right_margin !== '0') ||
       ($is_bottom_margin !== null && trim($is_bottom_margin) !== '' && $is_bottom_margin !== '0px' && $is_bottom_margin !== '0') ||
       ($is_left_margin !== null && trim($is_left_margin) !== '' && $is_left_margin !== '0px' && $is_left_margin !== '0')) {
        $has_meaningful_margin = true;
    }
    
    if($has_meaningful_margin) {
        $margin_top = ($is_top_margin !== null && trim($is_top_margin) !== '' && $is_top_margin !== '0px' && $is_top_margin !== '0') ? $is_top_margin : '0';
        $margin_right = ($is_right_margin !== null && trim($is_right_margin) !== '' && $is_right_margin !== '0px' && $is_right_margin !== '0') ? $is_right_margin : '0';
        $margin_bottom = ($is_bottom_margin !== null && trim($is_bottom_margin) !== '' && $is_bottom_margin !== '0px' && $is_bottom_margin !== '0') ? $is_bottom_margin : '0';
        $margin_left = ($is_left_margin !== null && trim($is_left_margin) !== '' && $is_left_margin !== '0px' && $is_left_margin !== '0') ? $is_left_margin : '0';
        $daf_style .= "margin: {$margin_top} {$margin_right} {$margin_bottom} {$margin_left};";
    }
    
    // Check if any padding value is meaningful (not null and not '0px')
    $has_meaningful_padding = false;
    if(($is_top_padding !== null && trim($is_top_padding) !== '' && $is_top_padding !== '0px' && $is_top_padding !== '0') ||
       ($is_right_padding !== null && trim($is_right_padding) !== '' && $is_right_padding !== '0px' && $is_right_padding !== '0') ||
       ($is_bottom_padding !== null && trim($is_bottom_padding) !== '' && $is_bottom_padding !== '0px' && $is_bottom_padding !== '0') ||
       ($is_left_padding !== null && trim($is_left_padding) !== '' && $is_left_padding !== '0px' && $is_left_padding !== '0')) {
        $has_meaningful_padding = true;
    }
    
    if($has_meaningful_padding) {
        $padding_top = ($is_top_padding !== null && trim($is_top_padding) !== '' && $is_top_padding !== '0px' && $is_top_padding !== '0') ? $is_top_padding : '0';
        $padding_right = ($is_right_padding !== null && trim($is_right_padding) !== '' && $is_right_padding !== '0px' && $is_right_padding !== '0') ? $is_right_padding : '0';
        $padding_bottom = ($is_bottom_padding !== null && trim($is_bottom_padding) !== '' && $is_bottom_padding !== '0px' && $is_bottom_padding !== '0') ? $is_bottom_padding : '0';
        $padding_left = ($is_left_padding !== null && trim($is_left_padding) !== '' && $is_left_padding !== '0px' && $is_left_padding !== '0') ? $is_left_padding : '0';
        $daf_style .= "padding: {$padding_top} {$padding_right} {$padding_bottom} {$padding_left};";
    }
    if(!empty($toggleDropdownPaddingTop) && $toggleDropdownPaddingTop != 0){
        $daf_style .= "padding-top: {$toggleDropdownPaddingTop}px;";
    }
    if(!empty($toggleDropdownPaddingRight) && $toggleDropdownPaddingRight != 0){
        $daf_style .= "padding-right: {$toggleDropdownPaddingRight}px;";
    }
    if(!empty($toggleDropdownPaddingBottom) && $toggleDropdownPaddingBottom != 0){
        $daf_style .= "padding-bottom: {$toggleDropdownPaddingBottom}px;";
    }
    if(!empty($toggleDropdownPaddingLeft) && $toggleDropdownPaddingLeft != 0){
        $daf_style .= "padding-left: {$toggleDropdownPaddingLeft}px;";
    }
    // Only output toggleDropdownSpacing margin/padding if values are actually set (not null)
    // This prevents conflict with itemSpacing - itemSpacing should take precedence
    if($tds_top_margin !== null || $tds_right_margin !== null || $tds_bottom_margin !== null || $tds_left_margin !== null) {
        // Only output if itemSpacing margin is NOT set (itemSpacing takes precedence)
        if($is_top_margin === null && $is_right_margin === null && $is_bottom_margin === null && $is_left_margin === null) {
            $daf_style .= "margin: " . 
                ($tds_top_margin !== null ? $tds_top_margin : '0') . " " . 
                ($tds_right_margin !== null ? $tds_right_margin : '0') . " " . 
                ($tds_bottom_margin !== null ? $tds_bottom_margin : '0') . " " . 
                ($tds_left_margin !== null ? $tds_left_margin : '0') . ";";
        }
    }
    if($tds_top_padding !== null || $tds_right_padding !== null || $tds_bottom_padding !== null || $tds_left_padding !== null) {
        // Only output if itemSpacing padding is NOT set (itemSpacing takes precedence)
        if($is_top_padding === null && $is_right_padding === null && $is_bottom_padding === null && $is_left_padding === null) {
            $daf_style .= "padding: " . 
                ($tds_top_padding !== null ? $tds_top_padding : '0') . " " . 
                ($tds_right_padding !== null ? $tds_right_padding : '0') . " " . 
                ($tds_bottom_padding !== null ? $tds_bottom_padding : '0') . " " . 
                ($tds_left_padding !== null ? $tds_left_padding : '0') . ";";
        }
    }
$daf_style .= "}";
}

$itemTextFont_css_content = '';
if (!empty($itemTextFont_font_css)) {
    $itemTextFont_css_content .= $itemTextFont_font_css;
}
if (!empty($itemTextFontTextAlign)) {
    $itemTextFont_css_content .= "text-align: {$itemTextFontTextAlign};";
}
if (!empty($itemTextFontTextColor)) {
    $itemTextFont_css_content .= "color: {$itemTextFontTextColor};";
}
if (!empty($itemTextFontSize)) {
    $itemTextFont_css_content .= "font-size: {$itemTextFontSize};";
}
if (!empty($itemTextFontWeight)) {
    $itemTextFont_css_content .= "font-weight: {$itemTextFontWeight};";
}
if (!empty($itemTextFontLetterSpacing) && trim($itemTextFontLetterSpacing) !== '') {
    $itemTextFont_css_content .= "letter-spacing: {$itemTextFontLetterSpacing};";
}
if (!empty($itemTextFontLineHeight)) {
    $itemTextFont_css_content .= "line-height: {$itemTextFontLineHeight};";
}

if (!empty($itemTextFont_css_content)) {
$daf_style .= "#{$block_id} input[type=text], 
                #{$block_id} .divi-filter-item, 
                #{$block_id} input[type=text]::-webkit-input-placeholder, #{$block_id} input[type=text]:-moz-placeholder, 
                #{$block_id} input[type=text]::-moz-placeholder, 
                #{$block_id} input[type=text]:-ms-input-placeholder,
                #{$block_id} .divi-radio-buttons label{
    {$itemTextFont_css_content}";
    if ($itemTextFontTextShadowType !== 'none') {
        $daf_style .= "text-shadow: {$itemTextFontTextShadowH} {$itemTextFontTextShadowV} {$itemTextFontTextShadowBlur}  {$itemTextFontTextShadowColor};";
    }
$daf_style .= "}";
}

$FilterHeadingTextFont_css_content = '';
if (!empty($FilterHeadingTextFont_font_css)) {
    $FilterHeadingTextFont_css_content .= $FilterHeadingTextFont_font_css;
}
if (!empty($FilterHeadingTextFontTextAlign)) {
    $FilterHeadingTextFont_css_content .= "text-align: {$FilterHeadingTextFontTextAlign};";
}
if (!empty($FilterHeadingTextFontTextColor)) {
    $FilterHeadingTextFont_css_content .= "color: {$FilterHeadingTextFontTextColor};";
}
if (!empty($FilterHeadingTextFontSize)) {
    $FilterHeadingTextFont_css_content .= "font-size: {$FilterHeadingTextFontSize};";
}
if (!empty($FilterHeadingTextFontWeight)) {
    $FilterHeadingTextFont_css_content .= "font-weight: {$FilterHeadingTextFontWeight};";
}
if (!empty($FilterHeadingTextFontLetterSpacing) && trim($FilterHeadingTextFontLetterSpacing) !== '') {
    $FilterHeadingTextFont_css_content .= "letter-spacing: {$FilterHeadingTextFontLetterSpacing};";
}
if (!empty($FilterHeadingTextFontLineHeight)) {
    $FilterHeadingTextFont_css_content .= "line-height: {$FilterHeadingTextFontLineHeight};";
}

if (!empty($FilterHeadingTextFont_css_content)) {
$daf_style .= "#{$block_id} .et_pb_contact_field_options_title{
    {$FilterHeadingTextFont_css_content}";
    if ($FilterHeadingTextFontTextShadowType !== 'none') {
        $daf_style .= "text-shadow: {$FilterHeadingTextFontTextShadowH} {$FilterHeadingTextFontTextShadowV} {$FilterHeadingTextFontTextShadowBlur}  {$FilterHeadingTextFontTextShadowColor};";
    }
$daf_style .= "}";
}

$daf_style .= "#{$block_id} .de_ajax_filter_filter_posts_item .et_pb_contact_field_options_title{";
    if(!empty($labelPaddingTop) && $labelPaddingTop != 0){
        $daf_style .= "padding-top: {$labelPaddingTop}px;";
    }
$daf_style .= "}";

$daf_style .= "#{$block_id} .de_ajax_filter_filter_posts_item select,
                  #{$block_id} .de_ajax_filter_filter_posts_item input,
                  #{$block_id} .de_ajax_filter_filter_posts_item textarea,
                  #{$block_id} .de_ajax_filter_filter_posts_item input[type='checkbox'],
                  #{$block_id} .de_ajax_filter_filter_posts_item input[type='radio'] {";
    if(!empty($fieldBackgroundColor)){
        $daf_style .= "background-color: {$fieldBackgroundColor};";
    }
    if(!empty($fieldTextColor)){
        $daf_style .= "color: {$fieldTextColor};";
    }
    if($fs_top_padding !== null) {
        $daf_style .= "padding-top: {$fs_top_padding} !important;";
    }
    if($fs_right_padding !== null) {
        $daf_style .= "padding-right: {$fs_right_padding} !important;";
    }
    if($fs_bottom_padding !== null) {
        $daf_style .= "padding-bottom: {$fs_bottom_padding} !important;";
    }
    if($fs_left_padding !== null) {
        $daf_style .= "padding-left: {$fs_left_padding} !important;";
    }
    if($fs_top_margin !== null) {
        $daf_style .= "margin-top: {$fs_top_margin} !important;";
    }
    if($fs_right_margin !== null) {
        $daf_style .= "margin-right: {$fs_right_margin} !important;";
    }
    if($fs_bottom_margin !== null) {
        $daf_style .= "margin-bottom: {$fs_bottom_margin} !important;";
    }
    if($fs_left_margin !== null) {
        $daf_style .= "margin-left: {$fs_left_margin} !important;";
    }
    $daf_style .= $fieldFont_font_css;
    $daf_style .= "text-align: {$fieldFontTextAlign};
    color: {$fieldFontTextColor};
    font-size: {$fieldFontSize};
    font-weight: {$fieldFontWeight};
    letter-spacing: {$fieldFontLetterSpacing};
    line-height: {$fieldFontLineHeight};";
    $daf_style .= $fieldFontTextShadowType !== 'none' ? "text-shadow: {$fieldFontTextShadowH} {$fieldFontTextShadowV} {$fieldFontTextShadowBlur}  {$fieldFontTextShadowColor};" : '';
$daf_style .= "}";

$daf_style .= "#{$block_id} .de_ajax_filter_filter_posts_item .divi-filter-item:focus, #{$block_id} .de_ajax_filter_filter_posts_item select:focus,
                  #{$block_id} .de_ajax_filter_filter_posts_item input:focus,
                  #{$block_id} .de_ajax_filter_filter_posts_item textarea:focus,
                  #{$block_id} .de_ajax_filter_filter_posts_item input[type='checkbox']:focus,
                  #{$block_id} .de_ajax_filter_filter_posts_item input[type='radio']:focus {";
    if(!empty($fieldFocusBackgroundColor)){
        $daf_style .= "background-color: {$fieldFocusBackgroundColor};";
    }
    if(!empty($fieldFocusTextColor)){
        $daf_style .= "color: {$fieldFocusTextColor};";
    }
$daf_style .= "}";

if($allButtonsVisibility){
    // Default values from block.json
    $allButtonsDefaults = [
        'backgroundType' => 'color',
        'backgroundColor' => '',
        'textColor' => '',
        'fontSize' => '20px',
        'fontWeight' => '400',
        'letterSpacing' => '0px',
        'lineHeight' => '1.7em',
        'textAlign' => 'left',
        'align' => '',
        'spacing' => [
            'margin' => ['top' => 5, 'right' => 5, 'bottom' => 5, 'left' => 5],
            'padding' => ['top' => 5, 'right' => 16, 'bottom' => 5, 'left' => 16],
        ],
    ];
    
    $daf_style .= "
        #{$block_id} .button_container .et_pb_button{ ";

            // Background - only apply if different from default
            if ( $allButtonsBackgroundType == 'color' && !empty($allButtonsBackgroundColor) && $allButtonsBackgroundColor !== $allButtonsDefaults['backgroundColor'] ) {
                $daf_style .= 'background-color: ' . esc_attr( $allButtonsBackgroundColor ) .';';
            }
            else if ( $allButtonsBackgroundType == 'gradient' ) {
                switch ( $allButtonsGradientType ) {
                    case 'radial':
                        $gradient = "radial-gradient(circle, {$allButtonsGradientPrimary}, {$allButtonsGradientSecondary})";
                        break;
                    case 'elliptical':
                        $gradient = "radial-gradient(ellipse at center, {$allButtonsGradientPrimary}, {$allButtonsGradientSecondary})";
                        break;
                    case 'conic':
                        $gradient = "conic-gradient(from 180deg at center, {$allButtonsGradientPrimary}, {$allButtonsGradientSecondary})";
                        break;
                    case 'linear':
                        $gradient = "linear-gradient(to right, {$allButtonsGradientPrimary}, {$allButtonsGradientSecondary})";
                        break;
                    default:
                        $gradient = "linear-gradient(to right, {$allButtonsGradientPrimary}, {$allButtonsGradientSecondary})";
                }
                $daf_style .= 'background-image:' . esc_attr( $gradient ) .';';
            }
            else if ( $allButtonsBackgroundType == 'image' && !empty($allButtonsBackgroundImage) ) {
                $daf_style .= 'background-image : url(' . esc_url( $allButtonsBackgroundImage ) . ');';
                $daf_style .= 'background-size : cover;';
                $daf_style .= 'background-repeat : no-repeat;';
                $daf_style .= 'background-position : center center;';
            }
            else if ( $allButtonsBackgroundType == 'video' && !empty($allButtonsBackgroundVideo) ) {
                $daf_style .= '
                    position:relative;
                    background:rgba(255, 255, 255, 0.8);
                ';
                // Build sources array with fallbacks
                $searchButtonsVideoSources[] = [
                    'src'  => esc_url( $allButtonsBackgroundVideo ),
                    'type' => daf_mime_content_type_from_url( $allButtonsBackgroundVideo ) ?? 'video/mp4',
                ];

                $resetButtonsVideoSources[] = [
                    'src'  => esc_url( $allButtonsBackgroundVideo ),
                    'type' => daf_mime_content_type_from_url( $allButtonsBackgroundVideo ) ?? 'video/mp4',
                ];

                // Fallback formats
                $baseUrl = preg_replace( '/\.\w+$/', '', $allButtonsBackgroundVideo );
                $extensions = [
                    'mp4'  => 'video/mp4',
                    'webm' => 'video/webm',
                    'ogg'  => 'video/ogg',
                ];

                foreach ( $extensions as $ext => $allButtonsBackgroundVideoType ) {
                    $alt = $baseUrl . '.' . $ext;
                    if ( $alt === $allButtonsBackgroundVideo ) continue;
                    if ( daf_url_exists( $alt ) ) {
                        $searchButtonsVideoSources[] = [
                            'src'  => esc_url( $alt ),
                            'type' => $type,
                        ];
                        $resetButtonsVideoSources[] = [
                            'src'  => esc_url( $alt ),
                            'type' => $allButtonsBackgroundVideoType,
                        ];
                    }
                }
            }

            // Border radius - only apply if different from default (default is 3px)
            $defaultBorderRadius = 3;
            if(isset($allButtonsBorder['radius']['topLeft']) && $allButtonsBorder['radius']['topLeft'] != $defaultBorderRadius){
                $daf_style .= "border-top-left-radius: ".$allButtonsBorder['radius']['topLeft']."px;";
            }
            if(isset($allButtonsBorder['radius']['topRight']) && $allButtonsBorder['radius']['topRight'] != $defaultBorderRadius){
                $daf_style .= "border-top-right-radius: ".$allButtonsBorder['radius']['topRight']."px;";
            }
            if(isset($allButtonsBorder['radius']['bottomLeft']) && $allButtonsBorder['radius']['bottomLeft'] != $defaultBorderRadius){
                $daf_style .= "border-bottom-left-radius: ".$allButtonsBorder['radius']['bottomLeft']."px;";
            }
            if(isset($allButtonsBorder['radius']['bottomRight']) && $allButtonsBorder['radius']['bottomRight'] != $defaultBorderRadius){
                $daf_style .= "border-bottom-right-radius: ".$allButtonsBorder['radius']['bottomRight']."px;";
            }

            // Border - only apply if different from default
            $defaultBorder = ['style' => 'solid', 'width' => 2, 'color' => '#000000', 'side' => 'all'];
            $side  = isset( $allButtonsBorder['side'] ) ? $allButtonsBorder['side'] : 'all';
            $width = isset( $allButtonsBorder['width'] ) ? $allButtonsBorder['width'] : 2;
            $style = isset( $allButtonsBorder['style'] ) ? $allButtonsBorder['style'] : 'solid';
            $color = isset( $allButtonsBorder['color'] ) ? $allButtonsBorder['color'] : '#000000';
            
            if($width != $defaultBorder['width'] || $style != $defaultBorder['style'] || 
               $color != $defaultBorder['color'] || $side != $defaultBorder['side']) {
                switch ( $side ) {
                    case 'top':
                        $border = "border-top: {$width}px {$style} {$color};";
                        break;
                    case 'right':
                        $border = "border-right: {$width}px {$style} {$color};";
                        break;
                    case 'bottom':
                        $border = "border-bottom: {$width}px {$style} {$color};";
                        break;
                    case 'left':
                        $border = "border-left: {$width}px {$style} {$color};";
                        break;
                    default:
                        $border = "border: {$width}px {$style} {$color};";
                        break;
                }
                $daf_style .= esc_attr( $border );
            }

            $daf_style .= $allButtons_font_css;
            
            // Text align - only apply if different from default
            $allButtons_text_align = !empty($allButtonsTextAlign) ? $allButtonsTextAlign : $allButtonsAlign;
            if($allButtons_text_align !== $allButtonsDefaults['textAlign']) {
                $daf_style .= "text-align: {$allButtons_text_align};";
            }
            
            // Font properties - only apply if different from default
            if(!empty($allButtonsTextColor) && $allButtonsTextColor !== $allButtonsDefaults['textColor']) {
                $daf_style .= "color: {$allButtonsTextColor};";
            }
            if($allButtonsFontSize !== $allButtonsDefaults['fontSize']) {
                $daf_style .= "font-size: {$allButtonsFontSize};";
            }
            if($allButtonsFontWeight !== $allButtonsDefaults['fontWeight']) {
                $daf_style .= "font-weight: {$allButtonsFontWeight};";
            }
            if($allButtonsLetterSpacing !== $allButtonsDefaults['letterSpacing']) {
                $daf_style .= "letter-spacing: {$allButtonsLetterSpacing};";
            }
            if($allButtonsLineHeight !== $allButtonsDefaults['lineHeight']) {
                $daf_style .= "line-height: {$allButtonsLineHeight};";
            }
            
            if ( $allButtonsTextShadowType !== 'none' ) {
                $daf_style .= "text-shadow: {$allButtonsTextShadowH} {$allButtonsTextShadowV} {$allButtonsTextShadowBlur}  {$allButtonsTextShadowColor};";
            }
            
            // Spacing - only apply if different from default
            $abs_margin = $allButtonsSpacing['margin'] ?? [];
            $abs_padding = $allButtonsSpacing['padding'] ?? [];
            $defaultMargin = ['top' => 5, 'right' => 5, 'bottom' => 5, 'left' => 5];
            $defaultPadding = ['top' => 5, 'right' => 16, 'bottom' => 5, 'left' => 16];
            
            $abs_margin_top_raw = isset($abs_margin['top']) ? $abs_margin['top'] : null;
            $abs_margin_right_raw = isset($abs_margin['right']) ? $abs_margin['right'] : null;
            $abs_margin_bottom_raw = isset($abs_margin['bottom']) ? $abs_margin['bottom'] : null;
            $abs_margin_left_raw = isset($abs_margin['left']) ? $abs_margin['left'] : null;
            $abs_padding_top_raw = isset($abs_padding['top']) ? $abs_padding['top'] : null;
            $abs_padding_right_raw = isset($abs_padding['right']) ? $abs_padding['right'] : null;
            $abs_padding_bottom_raw = isset($abs_padding['bottom']) ? $abs_padding['bottom'] : null;
            $abs_padding_left_raw = isset($abs_padding['left']) ? $abs_padding['left'] : null;
            
            // Compare raw values (int) to defaults
            $isMarginDifferent = ($abs_margin_top_raw !== null && intval($abs_margin_top_raw) != $defaultMargin['top']) ||
                                ($abs_margin_right_raw !== null && intval($abs_margin_right_raw) != $defaultMargin['right']) ||
                                ($abs_margin_bottom_raw !== null && intval($abs_margin_bottom_raw) != $defaultMargin['bottom']) ||
                                ($abs_margin_left_raw !== null && intval($abs_margin_left_raw) != $defaultMargin['left']);
            
            $isPaddingDifferent = ($abs_padding_top_raw !== null && intval($abs_padding_top_raw) != $defaultPadding['top']) ||
                                 ($abs_padding_right_raw !== null && intval($abs_padding_right_raw) != $defaultPadding['right']) ||
                                 ($abs_padding_bottom_raw !== null && intval($abs_padding_bottom_raw) != $defaultPadding['bottom']) ||
                                 ($abs_padding_left_raw !== null && intval($abs_padding_left_raw) != $defaultPadding['left']);
            
            if($isMarginDifferent || $isPaddingDifferent) {
                if($isMarginDifferent) {
                    // Use normalized values for output
                    $daf_style .= "margin: {$abs_top_margin} {$abs_right_margin} {$abs_bottom_margin} {$abs_left_margin};";
                }
                if($isPaddingDifferent) {
                    // Use normalized values for output
                    $daf_style .= "padding: {$abs_top_padding} {$abs_right_padding} {$abs_bottom_padding} {$abs_left_padding};";
                }
            }

            if ( $allButtonsBoxShadowType !== 'none' ) {
                $boxShadowInset = $allButtonsBoxShadowPosition === 'innerShadow' ? 'inset ' : '';
                $boxShadow = sprintf(
                    '%s%s %s %s %s %s;',
                    $boxShadowInset,
                    esc_attr( $allButtonsBoxShadowH ),
                    esc_attr( $allButtonsBoxShadowV ),
                    esc_attr( $allButtonsBoxShadowBlur ),
                    esc_attr( $allButtonsBoxShadowSpread ),
                    esc_attr( $allButtonsBoxShadowColor )
                );
                $daf_style .= "box-shadow: {$boxShadow}";
            }

            // Alignment - only apply if different from default and remove width: fit-content
            if(!empty($allButtonsAlign) && $allButtonsAlign !== $allButtonsDefaults['align']) {
                switch ( $allButtonsAlign ) {
                    case 'left':
                        $daf_style .= "margin-left: 0; margin-right: auto; display: flex; align-items:center;";
                        break;
                    case 'right':
                        $daf_style .= "margin-left: auto; margin-right: 0; display: flex; align-items:center;";
                        break;
                    case 'center':
                    default:
                        $daf_style .= "margin-left: auto; margin-right: auto; display: flex; align-items:center;";
                        break;
                }
            }

    $daf_style .= "
        }
        #{$block_id} .button_container .et_pb_button svg{
            width: 25px;
            height: 25px;
        }
        #{$block_id} .button_container .et_pb_button svg path{
            fill: #2ea3f2;
        }
    ";

    if($allButtonsIconVisibility){
        $searchButtonsIcon = $allButtonsIcon;
        $searchButtonsIconPlacement = $allButtonsIconPlacement;
        $resetButtonsIcon = $allButtonsIcon;
        $resetButtonsIconPlacement = $allButtonsIconPlacement;
        $daf_style .= "
            #{$block_id} .button_container .et_pb_button svg path{
                fill: {$allButtonsIconColor};
            }
        ";
        if($allButtonsIconShowOnHover){
            $daf_style .= "
                #{$block_id} .button_container .et_pb_button svg{
                    display: none;
                }
                #{$block_id} .button_container .et_pb_button:hover svg{
                    display: block;
                }
            ";
        }
        else{
            $daf_style .= "
                #{$block_id} .button_container .et_pb_button svg{
                    display: block;
                }
            ";
        }
    }
}

if($searchButtonsVisibility){
    // Default values from block.json
    $searchButtonsDefaults = [
        'backgroundType' => 'color',
        'backgroundColor' => '',
        'textColor' => '',
        'fontSize' => '20px',
        'fontWeight' => '400',
        'letterSpacing' => '0px',
        'lineHeight' => '1.7em',
        'textAlign' => 'left',
        'align' => 'left',
        'spacing' => [
            'margin' => ['top' => 5, 'right' => 5, 'bottom' => 5, 'left' => 5],
            'padding' => ['top' => 5, 'right' => 16, 'bottom' => 5, 'left' => 16],
        ],
    ];
    
    $daf_style .= "
        #{$block_id} .button_container .et_pb_button:not(.reset-filters){ ";

            // Background - only apply if different from default
            if ( $searchButtonsBackgroundType == 'color' && !empty($searchButtonsBackgroundColor) && $searchButtonsBackgroundColor !== $searchButtonsDefaults['backgroundColor'] ) {
                $daf_style .= 'background-color: ' . esc_attr( $searchButtonsBackgroundColor ) .';';
            }
            else if ( $searchButtonsBackgroundType == 'gradient' ) {
                switch ( $searchButtonsGradientType ) {
                    case 'radial':
                        $gradient = "radial-gradient(circle, {$searchButtonsGradientPrimary}, {$searchButtonsGradientSecondary})";
                        break;
                    case 'elliptical':
                        $gradient = "radial-gradient(ellipse at center, {$searchButtonsGradientPrimary}, {$searchButtonsGradientSecondary})";
                        break;
                    case 'conic':
                        $gradient = "conic-gradient(from 180deg at center, {$searchButtonsGradientPrimary}, {$searchButtonsGradientSecondary})";
                        break;
                    case 'linear':
                        $gradient = "linear-gradient(to right, {$searchButtonsGradientPrimary}, {$searchButtonsGradientSecondary})";
                        break;
                    default:
                        $gradient = "linear-gradient(to right, {$searchButtonsGradientPrimary}, {$searchButtonsGradientSecondary})";
                }
                $daf_style .= 'background-image:' . esc_attr( $gradient ) .';';
            }
            else if ( $searchButtonsBackgroundType == 'image' && !empty($searchButtonsBackgroundImage) ) {
                $daf_style .= 'background-image : url(' . esc_url( $searchButtonsBackgroundImage ) . ');';
                $daf_style .= 'background-size : cover;';
                $daf_style .= 'background-repeat : no-repeat;';
                $daf_style .= 'background-position : center center;';
            }
            else if ( $searchButtonsBackgroundType == 'video' && !empty($searchButtonsBackgroundVideo) ) {
                $daf_style .= '
                    position:relative;
                    background:rgba(255, 255, 255, 0.8);
                ';
                // Build sources array with fallbacks
                $searchButtonsVideoSources[] = [
                    'src'  => esc_url( $searchButtonsBackgroundVideo ),
                    'type' => daf_mime_content_type_from_url( $searchButtonsBackgroundVideo ) ?? 'video/mp4',
                ];

                // Fallback formats
                $baseUrl = preg_replace( '/\.\w+$/', '', $searchButtonsBackgroundVideo );
                $extensions = [
                    'mp4'  => 'video/mp4',
                    'webm' => 'video/webm',
                    'ogg'  => 'video/ogg',
                ];

                foreach ( $extensions as $ext => $searchButtonsBackgroundVideoType ) {
                    $alt = $baseUrl . '.' . $ext;
                    if ( $alt === $searchButtonsBackgroundVideo ) continue;
                    if ( daf_url_exists( $alt ) ) {
                        $searchButtonsVideoSources[] = [
                            'src'  => esc_url( $alt ),
                            'type' => $searchButtonsBackgroundVideoType,
                        ];
                    }
                }
            }

            // Border radius - only apply if different from default (default is 3px)
            $defaultBorderRadius = 3;
            if(isset($searchButtonsBorder['radius']['topLeft']) && $searchButtonsBorder['radius']['topLeft'] != $defaultBorderRadius){
                $daf_style .= "border-top-left-radius: ".$searchButtonsBorder['radius']['topLeft']."px;";
            }
            if(isset($searchButtonsBorder['radius']['topRight']) && $searchButtonsBorder['radius']['topRight'] != $defaultBorderRadius){
                $daf_style .= "border-top-right-radius: ".$searchButtonsBorder['radius']['topRight']."px;";
            }
            if(isset($searchButtonsBorder['radius']['bottomLeft']) && $searchButtonsBorder['radius']['bottomLeft'] != $defaultBorderRadius){
                $daf_style .= "border-bottom-left-radius: ".$searchButtonsBorder['radius']['bottomLeft']."px;";
            }
            if(isset($searchButtonsBorder['radius']['bottomRight']) && $searchButtonsBorder['radius']['bottomRight'] != $defaultBorderRadius){
                $daf_style .= "border-bottom-right-radius: ".$searchButtonsBorder['radius']['bottomRight']."px;";
            }

            // Border - only apply if different from default
            $defaultBorder = ['style' => 'solid', 'width' => 2, 'color' => '#000000', 'side' => 'all'];
            $side  = isset( $searchButtonsBorder['side'] ) ? $searchButtonsBorder['side'] : 'all';
            $width = isset( $searchButtonsBorder['width'] ) ? $searchButtonsBorder['width'] : 2;
            $style = isset( $searchButtonsBorder['style'] ) ? $searchButtonsBorder['style'] : 'solid';
            $color = isset( $searchButtonsBorder['color'] ) ? $searchButtonsBorder['color'] : '#000000';
            
            if($width != $defaultBorder['width'] || $style != $defaultBorder['style'] || 
               $color != $defaultBorder['color'] || $side != $defaultBorder['side']) {
                switch ( $side ) {
                    case 'top':
                        $border = "border-top: {$width}px {$style} {$color};";
                        break;
                    case 'right':
                        $border = "border-right: {$width}px {$style} {$color};";
                        break;
                    case 'bottom':
                        $border = "border-bottom: {$width}px {$style} {$color};";
                        break;
                    case 'left':
                        $border = "border-left: {$width}px {$style} {$color};";
                        break;
                    default:
                        $border = "border: {$width}px {$style} {$color};";
                        break;
                }
                $daf_style .= esc_attr( $border );
            }

            $daf_style .= $searchButtons_font_css;
            
            // Text align - only apply if different from default
            $searchButtons_text_align = !empty($searchButtonsTextAlign) ? $searchButtonsTextAlign : $searchButtonsAlign;
            if($searchButtons_text_align !== $searchButtonsDefaults['textAlign']) {
                $daf_style .= "text-align: {$searchButtons_text_align};";
            }
            
            // Font properties - only apply if different from default
            if(!empty($searchButtonsTextColor) && $searchButtonsTextColor !== $searchButtonsDefaults['textColor']) {
                $daf_style .= "color: {$searchButtonsTextColor};";
            }
            if($searchButtonsFontSize !== $searchButtonsDefaults['fontSize']) {
                $daf_style .= "font-size: {$searchButtonsFontSize};";
            }
            if($searchButtonsFontWeight !== $searchButtonsDefaults['fontWeight']) {
                $daf_style .= "font-weight: {$searchButtonsFontWeight};";
            }
            if($searchButtonsLetterSpacing !== $searchButtonsDefaults['letterSpacing']) {
                $daf_style .= "letter-spacing: {$searchButtonsLetterSpacing};";
            }
            if($searchButtonsLineHeight !== $searchButtonsDefaults['lineHeight']) {
                $daf_style .= "line-height: {$searchButtonsLineHeight};";
            }
            
            if ( $searchButtonsTextShadowType !== 'none' ) {
                $daf_style .= "text-shadow: {$searchButtonsTextShadowH} {$searchButtonsTextShadowV} {$searchButtonsTextShadowBlur}  {$searchButtonsTextShadowColor};";
            }
            
            // Spacing - only apply if different from default
            $sbs_margin_raw = $searchButtonsSpacing['margin'] ?? [];
            $sbs_padding_raw = $searchButtonsSpacing['padding'] ?? [];
            $defaultMargin = ['top' => 0, 'right' => 0, 'bottom' => 0, 'left' => 0];
            $defaultPadding = ['top' => 0, 'right' => 0, 'bottom' => 0, 'left' => 0];
            
            $sbs_margin_top_raw = isset($sbs_margin_raw['top']) ? $sbs_margin_raw['top'] : null;
            $sbs_margin_right_raw = isset($sbs_margin_raw['right']) ? $sbs_margin_raw['right'] : null;
            $sbs_margin_bottom_raw = isset($sbs_margin_raw['bottom']) ? $sbs_margin_raw['bottom'] : null;
            $sbs_margin_left_raw = isset($sbs_margin_raw['left']) ? $sbs_margin_raw['left'] : null;
            $sbs_padding_top_raw = isset($sbs_padding_raw['top']) ? $sbs_padding_raw['top'] : null;
            $sbs_padding_right_raw = isset($sbs_padding_raw['right']) ? $sbs_padding_raw['right'] : null;
            $sbs_padding_bottom_raw = isset($sbs_padding_raw['bottom']) ? $sbs_padding_raw['bottom'] : null;
            $sbs_padding_left_raw = isset($sbs_padding_raw['left']) ? $sbs_padding_raw['left'] : null;
            
            // Compare raw values (int) to defaults
            $isMarginDifferent = ($sbs_margin_top_raw !== null && intval($sbs_margin_top_raw) != $defaultMargin['top']) ||
                                ($sbs_margin_right_raw !== null && intval($sbs_margin_right_raw) != $defaultMargin['right']) ||
                                ($sbs_margin_bottom_raw !== null && intval($sbs_margin_bottom_raw) != $defaultMargin['bottom']) ||
                                ($sbs_margin_left_raw !== null && intval($sbs_margin_left_raw) != $defaultMargin['left']);
            
            $isPaddingDifferent = ($sbs_padding_top_raw !== null && intval($sbs_padding_top_raw) != $defaultPadding['top']) ||
                                 ($sbs_padding_right_raw !== null && intval($sbs_padding_right_raw) != $defaultPadding['right']) ||
                                 ($sbs_padding_bottom_raw !== null && intval($sbs_padding_bottom_raw) != $defaultPadding['bottom']) ||
                                 ($sbs_padding_left_raw !== null && intval($sbs_padding_left_raw) != $defaultPadding['left']);
            
            if($isMarginDifferent || $isPaddingDifferent) {
                if($isMarginDifferent) {
                    // Use normalized values for output
                    $daf_style .= "margin: {$sbs_top_margin} {$sbs_right_margin} {$sbs_bottom_margin} {$sbs_left_margin};";
                }
                if($isPaddingDifferent) {
                    // Use normalized values for output
                    $daf_style .= "padding: {$sbs_top_padding} {$sbs_right_padding} {$sbs_bottom_padding} {$sbs_left_padding};";
                }
            }

            if ( $searchButtonsBoxShadowType !== 'none' ) {
                $boxShadowInset = $searchButtonsBoxShadowPosition === 'innerShadow' ? 'inset ' : '';
                $boxShadow = sprintf(
                    '%s%s %s %s %s %s;',
                    $boxShadowInset,
                    esc_attr( $searchButtonsBoxShadowH ),
                    esc_attr( $searchButtonsBoxShadowV ),
                    esc_attr( $searchButtonsBoxShadowBlur ),
                    esc_attr( $searchButtonsBoxShadowSpread ),
                    esc_attr( $searchButtonsBoxShadowColor )
                );
                $daf_style .= "box-shadow: {$boxShadow}";
            }

            // Alignment - only apply if different from default and remove width: fit-content
            if(isset($searchButtonsAlign) && $searchButtonsAlign !== $searchButtonsDefaults['align']) {
                switch ( $searchButtonsAlign ) {
                    case 'left':
                        $daf_style .= "margin-left: 0; margin-right: auto; display: flex; align-items:center;";
                        break;
                    case 'right':
                        $daf_style .= "margin-left: auto; margin-right: 0; display: flex; align-items:center;";
                        break;
                    case 'center':
                    default:
                        $daf_style .= "margin-left: auto; margin-right: auto; display: flex; align-items:center;";
                        break;
                }
            }

    $daf_style .= "
        }
        #{$block_id} .button_container .et_pb_button:not(.reset-filters) svg{
            width: 25px;
            height: 25px;
        }
        #{$block_id} .button_container .et_pb_button:not(.reset-filters) svg path{
            fill: #2ea3f2;
        }
    ";

    if($searchButtonsIconVisibility){
        $searchButtonsIcon = ($searchButtonsIconVisibility && !empty($attributes['searchButtonsIcon'])) ? daf_render_svg_from_array($attributes['searchButtonsIcon']['svg']) : '';
        $searchButtonsIconPlacement = $attributes['searchButtonsIconPlacement'] ?? '';

        $daf_style .= "
            #{$block_id} .button_container .et_pb_button:not(.reset-filters) svg path{
                fill: {$searchButtonsIconColor};
            }
        ";
        if($searchButtonsIconShowOnHover){
            $daf_style .= "
                #{$block_id} .button_container .et_pb_button:not(.reset-filters) svg{
                    display: none;
                }
                #{$block_id} .button_container .et_pb_button:not(.reset-filters):hover svg{
                    display: block;
                }
            ";
        }
        else{
            $daf_style .= "
                #{$block_id} .button_container .et_pb_button:not(.reset-filters) svg{
                    display: block;
                }
            ";
        }
    }
}

if($resetButtonsVisibility){
    // Default values from block.json
    $resetButtonsDefaults = [
        'backgroundType' => 'color',
        'backgroundColor' => '',
        'gradientPrimary' => '#00f',
        'gradientSecondary' => '#0f0',
        'gradientType' => 'radial',
        'textAlign' => 'left',
        'textColor' => '',
        'fontSize' => '20px',
        'fontWeight' => '400',
        'letterSpacing' => '0px',
        'lineHeight' => '1.7px',
        'spacing' => [
            'margin' => ['top' => 5, 'right' => 5, 'bottom' => 5, 'left' => 5],
            'padding' => ['top' => 5, 'right' => 16, 'bottom' => 5, 'left' => 16],
        ],
        'align' => 'left',
        'boxShadowType' => 'none',
    ];
    
    $daf_style .= "
        #{$block_id} .button_container .et_pb_button.reset-filters{ ";

            // Background - only apply if different from default
            if ( $resetButtonsBackgroundType == 'color' && !empty($resetButtonsBackgroundColor) && $resetButtonsBackgroundColor !== $resetButtonsDefaults['backgroundColor'] ) {
                $daf_style .= 'background-color: ' . esc_attr( $resetButtonsBackgroundColor ) .';';
            }
            else if ( $resetButtonsBackgroundType == 'gradient' && 
                     ($resetButtonsGradientPrimary !== $resetButtonsDefaults['gradientPrimary'] || 
                      $resetButtonsGradientSecondary !== $resetButtonsDefaults['gradientSecondary'] ||
                      $resetButtonsGradientType !== $resetButtonsDefaults['gradientType']) ) {
                switch ( $resetButtonsGradientType ) {
                    case 'radial':
                        $gradient = "radial-gradient(circle, {$resetButtonsGradientPrimary}, {$resetButtonsGradientSecondary})";
                        break;
                    case 'elliptical':
                        $gradient = "radial-gradient(ellipse at center, {$resetButtonsGradientPrimary}, {$resetButtonsGradientSecondary})";
                        break;
                    case 'conic':
                        $gradient = "conic-gradient(from 180deg at center, {$resetButtonsGradientPrimary}, {$resetButtonsGradientSecondary})";
                        break;
                    case 'linear':
                        $gradient = "linear-gradient(to right, {$resetButtonsGradientPrimary}, {$resetButtonsGradientSecondary})";
                        break;
                    default:
                        $gradient = "linear-gradient(to right, {$resetButtonsGradientPrimary}, {$resetButtonsGradientSecondary})";
                }
                $daf_style .= 'background-image:' . esc_attr( $gradient ) .';';
            }
            else if ( $resetButtonsBackgroundType == 'image' && !empty($resetButtonsBackgroundImage) ) {
                $daf_style .= 'background-image : url(' . esc_url( $resetButtonsBackgroundImage ) . ');';
                $daf_style .= 'background-size : cover;';
                $daf_style .= 'background-repeat : no-repeat;';
                $daf_style .= 'background-position : center center;';
            }
            else if ( $resetButtonsBackgroundType == 'video' && !empty($resetButtonsBackgroundVideo) ) {
                $daf_style .= '
                    position:relative;
                    background:rgba(255, 255, 255, 0.8);
                ';
                // Build sources array with fallbacks
                $resetButtonsVideoSources[] = [
                    'src'  => esc_url( $resetButtonsBackgroundVideo ),
                    'type' => daf_mime_content_type_from_url( $resetButtonsBackgroundVideo ) ?? 'video/mp4',
                ];

                // Fallback formats
                $baseUrl = preg_replace( '/\.\w+$/', '', $resetButtonsBackgroundVideo );
                $extensions = [
                    'mp4'  => 'video/mp4',
                    'webm' => 'video/webm',
                    'ogg'  => 'video/ogg',
                ];

                foreach ( $extensions as $ext => $resetButtonsBackgroundVideoType ) {
                    $alt = $baseUrl . '.' . $ext;
                    if ( $alt === $resetButtonsBackgroundVideo ) continue;
                    if ( daf_url_exists( $alt ) ) {
                        $resetButtonsVideoSources[] = [
                            'src'  => esc_url( $alt ),
                            'type' => $resetButtonsBackgroundVideoType,
                        ];
                    }
                }
            }

            // Border radius - only apply if different from default (default is 3px)
            $defaultBorderRadius = 3;
            if(isset($resetButtonsBorder['radius']['topLeft']) && $resetButtonsBorder['radius']['topLeft'] != $defaultBorderRadius){
                $daf_style .= "border-top-left-radius: ".$resetButtonsBorder['radius']['topLeft']."px;";
            }
            if(isset($resetButtonsBorder['radius']['topRight']) && $resetButtonsBorder['radius']['topRight'] != $defaultBorderRadius){
                $daf_style .= "border-top-right-radius: ".$resetButtonsBorder['radius']['topRight']."px;";
            }
            if(isset($resetButtonsBorder['radius']['bottomLeft']) && $resetButtonsBorder['radius']['bottomLeft'] != $defaultBorderRadius){
                $daf_style .= "border-bottom-left-radius: ".$resetButtonsBorder['radius']['bottomLeft']."px;";
            }
            if(isset($resetButtonsBorder['radius']['bottomRight']) && $resetButtonsBorder['radius']['bottomRight'] != $defaultBorderRadius){
                $daf_style .= "border-bottom-right-radius: ".$resetButtonsBorder['radius']['bottomRight']."px;";
            }

            // Border - only apply if different from default
            $defaultBorder = ['style' => 'solid', 'width' => 2, 'color' => '#000000', 'side' => 'all'];
            $side  = isset( $resetButtonsBorder['side'] ) ? $resetButtonsBorder['side'] : 'all';
            $width = isset( $resetButtonsBorder['width'] ) ? $resetButtonsBorder['width'] : 2;
            $style = isset( $resetButtonsBorder['style'] ) ? $resetButtonsBorder['style'] : 'solid';
            $color = isset( $resetButtonsBorder['color'] ) ? $resetButtonsBorder['color'] : '#000000';
            
            if($width != $defaultBorder['width'] || $style != $defaultBorder['style'] || 
               $color != $defaultBorder['color'] || $side != $defaultBorder['side']) {
                switch ( $side ) {
                    case 'top':
                        $border = "border-top: {$width}px {$style} {$color};";
                        break;
                    case 'right':
                        $border = "border-right: {$width}px {$style} {$color};";
                        break;
                    case 'bottom':
                        $border = "border-bottom: {$width}px {$style} {$color};";
                        break;
                    case 'left':
                        $border = "border-left: {$width}px {$style} {$color};";
                        break;
                    default:
                        $border = "border: {$width}px {$style} {$color};";
                        break;
                }
                $daf_style .= esc_attr( $border );
            }

            $daf_style .= $resetButtons_font_css;
            
            // Text align - only apply if different from default
            $resetButtons_text_align = !empty($resetButtonsTextAlign) ? $resetButtonsTextAlign : $resetButtonsAlign;
            if($resetButtons_text_align !== $resetButtonsDefaults['textAlign']) {
                $daf_style .= "text-align: {$resetButtons_text_align};";
            }
            
            // Font properties - only apply if different from default
            if(!empty($resetButtonsTextColor) && $resetButtonsTextColor !== $resetButtonsDefaults['textColor']) {
                $daf_style .= "color: {$resetButtonsTextColor};";
            }
            if($resetButtonsFontSize !== $resetButtonsDefaults['fontSize']) {
                $daf_style .= "font-size: {$resetButtonsFontSize};";
            }
            if($resetButtonsFontWeight !== $resetButtonsDefaults['fontWeight']) {
                $daf_style .= "font-weight: {$resetButtonsFontWeight};";
            }
            if($resetButtonsLetterSpacing !== $resetButtonsDefaults['letterSpacing']) {
                $daf_style .= "letter-spacing: {$resetButtonsLetterSpacing};";
            }
            if($resetButtonsLineHeight !== $resetButtonsDefaults['lineHeight']) {
                $daf_style .= "line-height: {$resetButtonsLineHeight};";
            }
            
            if ( $resetButtonsTextShadowType !== 'none' ) {
                $daf_style .= "text-shadow: {$resetButtonsTextShadowH} {$resetButtonsTextShadowV} {$resetButtonsTextShadowBlur}  {$resetButtonsTextShadowColor};";
            }
            
            // Spacing - only apply if different from default
            $defaultMargin = ['top' => 5, 'right' => 5, 'bottom' => 5, 'left' => 5];
            $defaultPadding = ['top' => 5, 'right' => 16, 'bottom' => 5, 'left' => 16];
            
            $rbs_margin_top_raw = isset($rbs_margin['top']) ? $rbs_margin['top'] : null;
            $rbs_margin_right_raw = isset($rbs_margin['right']) ? $rbs_margin['right'] : null;
            $rbs_margin_bottom_raw = isset($rbs_margin['bottom']) ? $rbs_margin['bottom'] : null;
            $rbs_margin_left_raw = isset($rbs_margin['left']) ? $rbs_margin['left'] : null;
            $rbs_padding_top_raw = isset($rbs_padding['top']) ? $rbs_padding['top'] : null;
            $rbs_padding_right_raw = isset($rbs_padding['right']) ? $rbs_padding['right'] : null;
            $rbs_padding_bottom_raw = isset($rbs_padding['bottom']) ? $rbs_padding['bottom'] : null;
            $rbs_padding_left_raw = isset($rbs_padding['left']) ? $rbs_padding['left'] : null;
            
            // Compare raw values (int) to defaults
            $isMarginDifferent = ($rbs_margin_top_raw !== null && intval($rbs_margin_top_raw) != $defaultMargin['top']) ||
                                ($rbs_margin_right_raw !== null && intval($rbs_margin_right_raw) != $defaultMargin['right']) ||
                                ($rbs_margin_bottom_raw !== null && intval($rbs_margin_bottom_raw) != $defaultMargin['bottom']) ||
                                ($rbs_margin_left_raw !== null && intval($rbs_margin_left_raw) != $defaultMargin['left']);
            
            $isPaddingDifferent = ($rbs_padding_top_raw !== null && intval($rbs_padding_top_raw) != $defaultPadding['top']) ||
                                 ($rbs_padding_right_raw !== null && intval($rbs_padding_right_raw) != $defaultPadding['right']) ||
                                 ($rbs_padding_bottom_raw !== null && intval($rbs_padding_bottom_raw) != $defaultPadding['bottom']) ||
                                 ($rbs_padding_left_raw !== null && intval($rbs_padding_left_raw) != $defaultPadding['left']);
            
            if($isMarginDifferent || $isPaddingDifferent) {
                if($isMarginDifferent) {
                    // Use normalized values for output
                    $daf_style .= "margin: {$rbs_top_margin} {$rbs_right_margin} {$rbs_bottom_margin} {$rbs_left_margin};";
                }
                if($isPaddingDifferent) {
                    // Use normalized values for output
                    $daf_style .= "padding: {$rbs_top_padding} {$rbs_right_padding} {$rbs_bottom_padding} {$rbs_left_padding};";
                }
            }

            if ( $resetButtonsBoxShadowType !== 'none' ) {
                $boxShadowInset = $resetButtonsBoxShadowPosition === 'innerShadow' ? 'inset ' : '';
                $boxShadow = sprintf(
                    '%s%s %s %s %s %s;',
                    $boxShadowInset,
                    esc_attr( $resetButtonsBoxShadowH ),
                    esc_attr( $resetButtonsBoxShadowV ),
                    esc_attr( $resetButtonsBoxShadowBlur ),
                    esc_attr( $resetButtonsBoxShadowSpread ),
                    esc_attr( $resetButtonsBoxShadowColor )
                );
                $daf_style .= "box-shadow: {$boxShadow}";
            }

            // Alignment - only apply if different from default and remove width: fit-content
            if(isset($resetButtonsAlign) && $resetButtonsAlign !== $resetButtonsDefaults['align']) {
                switch ( $resetButtonsAlign ) {
                    case 'left':
                        $daf_style .= "margin-left: 0; margin-right: auto; display: flex; align-items:center;";
                        break;
                    case 'right':
                        $daf_style .= "margin-left: auto; margin-right: 0; display: flex; align-items:center;";
                        break;
                    case 'center':
                    default:
                        $daf_style .= "margin-left: auto; margin-right: auto; display: flex; align-items:center;";
                        break;
                }
            }

    $daf_style .= "
        }
        #{$block_id} .button_container .et_pb_button.reset-filters svg{
            width: 25px;
            height: 25px;
        }
        #{$block_id} .button_container .et_pb_button.reset-filters svg path{
            fill: #2ea3f2;
        }
    ";

    if($resetButtonsIconVisibility){
        $resetButtonsIcon = ($resetButtonsIconVisibility && !empty($attributes['resetButtonsIcon'])) ? daf_render_svg_from_array($attributes['resetButtonsIcon']['svg']) : '';
        $resetButtonsIconPlacement = $attributes['resetButtonsIconPlacement'] ?? '';

        $daf_style .= "
            #{$block_id} .button_container .et_pb_button.reset-filters svg path{
                fill: {$resetButtonsIconColor};
            }
        ";
        if($resetButtonsIconShowOnHover){
            $daf_style .= "
                #{$block_id} .button_container .et_pb_button.reset-filters svg{
                    display: none;
                }
                #{$block_id} .button_container .et_pb_button.reset-filters:hover svg{
                    display: block;
                }
            ";
        }
        else{
            $daf_style .= "
                #{$block_id} .button_container .et_pb_button.reset-filters svg{
                    display: block;
                }
            ";
        }
    }
}

if($filterParamButtonsVisibility){
    // Default values from block.json
    $filterParamButtonsDefaults = [
        'backgroundType' => 'color',
        'backgroundColor' => '',
        'textColor' => '',
        'fontSize' => '20px',
        'fontWeight' => '400',
        'letterSpacing' => '0px',
        'lineHeight' => '1.7em',
        'textAlign' => 'left',
        'align' => 'left',
        'spacing' => [
            'margin' => ['top' => 5, 'right' => 5, 'bottom' => 5, 'left' => 5],
            'padding' => ['top' => 5, 'right' => 16, 'bottom' => 5, 'left' => 16],
        ],
    ];
    
    if($filterParamButtonsBackgroundType == 'video'){
        $daf_style .= "
            .filter-video-bg {
                position: absolute;
                top: 50%;
                left: 50%;
                min-width: 100%;
                min-height: 100%;
                width: auto;
                height: auto;
                transform: translate(-50%, -50%);
                z-index: -1;
                object-fit: cover;
                pointer-events: none;
            }
        ";
    }
    $daf_style .= "
        .filter-param-item { ";

            // Background - only apply if different from default
            if ( $filterParamButtonsBackgroundType == 'color' && !empty($filterParamButtonsBackgroundColor) && $filterParamButtonsBackgroundColor !== $filterParamButtonsDefaults['backgroundColor'] ) {
                $daf_style .= 'background-color: ' . esc_attr( $filterParamButtonsBackgroundColor ) .';';
            }
            else if ( $filterParamButtonsBackgroundType == 'gradient' ) {
                switch ( $filterParamButtonsGradientType ) {
                    case 'radial':
                        $gradient = "radial-gradient(circle, {$filterParamButtonsGradientPrimary}, {$filterParamButtonsGradientSecondary})";
                        break;
                    case 'elliptical':
                        $gradient = "radial-gradient(ellipse at center, {$filterParamButtonsGradientPrimary}, {$filterParamButtonsGradientSecondary})";
                        break;
                    case 'conic':
                        $gradient = "conic-gradient(from 180deg at center, {$filterParamButtonsGradientPrimary}, {$filterParamButtonsGradientSecondary})";
                        break;
                    case 'linear':
                        $gradient = "linear-gradient(to right, {$filterParamButtonsGradientPrimary}, {$filterParamButtonsGradientSecondary})";
                        break;
                    default:
                        $gradient = "linear-gradient(to right, {$filterParamButtonsGradientPrimary}, {$filterParamButtonsGradientSecondary})";
                }
                $daf_style .= 'background-image:' . esc_attr( $gradient ) .';';
            }
            else if ( $filterParamButtonsBackgroundType == 'image' && !empty($filterParamButtonsBackgroundImage) ) {
                $daf_style .= 'background-image : url(' . esc_url( $filterParamButtonsBackgroundImage ) . ');';
                $daf_style .= 'background-size : cover;';
                $daf_style .= 'background-repeat : no-repeat;';
                $daf_style .= 'background-position : center center;';
            }
            else if ( $filterParamButtonsBackgroundType == 'video' && !empty($filterParamButtonsBackgroundVideo) ) {
                $daf_style .= '
                    position:relative;
                    background:rgba(255, 255, 255, 0.8);
                    overflow: hidden;
                    z-index: 1;
                ';
                // Build sources array with fallbacks
                $filterParamButtonsVideoSources[] = [
                    'src'  => esc_url( $filterParamButtonsBackgroundVideo ),
                    'type' => daf_mime_content_type_from_url( $filterParamButtonsBackgroundVideo ) ?? 'video/mp4',
                ];

                // Fallback formats
                $baseUrl = preg_replace( '/\.\w+$/', '', $filterParamButtonsBackgroundVideo );
                $extensions = [
                    'mp4'  => 'video/mp4',
                    'webm' => 'video/webm',
                    'ogg'  => 'video/ogg',
                ];

                foreach ( $extensions as $ext => $filterParamButtonsBackgroundVideoType ) {
                    $alt = $baseUrl . '.' . $ext;
                    if ( $alt === $filterParamButtonsBackgroundVideo ) continue;
                    if ( daf_url_exists( $alt ) ) {
                        $filterParamButtonsVideoSources[] = [
                            'src'  => esc_url( $alt ),
                            'type' => $filterParamButtonsBackgroundVideoType,
                        ];
                    }
                }
            }

            // Border radius - only apply if different from default (default is 3px)
            $defaultBorderRadius = 3;
            if(isset($filterParamButtonsBorder['radius']['topLeft']) && $filterParamButtonsBorder['radius']['topLeft'] != $defaultBorderRadius){
                $daf_style .= "border-top-left-radius: ".$filterParamButtonsBorder['radius']['topLeft']."px;";
            }
            if(isset($filterParamButtonsBorder['radius']['topRight']) && $filterParamButtonsBorder['radius']['topRight'] != $defaultBorderRadius){
                $daf_style .= "border-top-right-radius: ".$filterParamButtonsBorder['radius']['topRight']."px;";
            }
            if(isset($filterParamButtonsBorder['radius']['bottomLeft']) && $filterParamButtonsBorder['radius']['bottomLeft'] != $defaultBorderRadius){
                $daf_style .= "border-bottom-left-radius: ".$filterParamButtonsBorder['radius']['bottomLeft']."px;";
            }
            if(isset($filterParamButtonsBorder['radius']['bottomRight']) && $filterParamButtonsBorder['radius']['bottomRight'] != $defaultBorderRadius){
                $daf_style .= "border-bottom-right-radius: ".$filterParamButtonsBorder['radius']['bottomRight']."px;";
            }

            // Border - only apply if different from default
            $defaultBorder = ['style' => 'solid', 'width' => 2, 'color' => '#000000', 'side' => 'all'];
            $side  = isset( $filterParamButtonsBorder['side'] ) ? $filterParamButtonsBorder['side'] : 'all';
            $width = isset( $filterParamButtonsBorder['width'] ) ? $filterParamButtonsBorder['width'] : 2;
            $style = isset( $filterParamButtonsBorder['style'] ) ? $filterParamButtonsBorder['style'] : 'solid';
            $color = isset( $filterParamButtonsBorder['color'] ) ? $filterParamButtonsBorder['color'] : '#000000';
            
            if($width != $defaultBorder['width'] || $style != $defaultBorder['style'] || 
               $color != $defaultBorder['color'] || $side != $defaultBorder['side']) {
                switch ( $side ) {
                    case 'top':
                        $border = "border-top: {$width}px {$style} {$color};";
                        break;
                    case 'right':
                        $border = "border-right: {$width}px {$style} {$color};";
                        break;
                    case 'bottom':
                        $border = "border-bottom: {$width}px {$style} {$color};";
                        break;
                    case 'left':
                        $border = "border-left: {$width}px {$style} {$color};";
                        break;
                    default:
                        $border = "border: {$width}px {$style} {$color};";
                        break;
                }
                $daf_style .= esc_attr( $border );
            }

            $daf_style .= $filterParamButtons_font_css;
            
            // Text align - only apply if different from default
            $filterParamButtons_text_align = !empty($filterParamButtonsTextAlign) ? $filterParamButtonsTextAlign : $filterParamButtonsAlign;
            if($filterParamButtons_text_align !== $filterParamButtonsDefaults['textAlign']) {
                $daf_style .= "text-align: {$filterParamButtons_text_align};";
            }
            
            // Font properties - only apply if different from default
            if(!empty($filterParamButtonsTextColor) && $filterParamButtonsTextColor !== $filterParamButtonsDefaults['textColor']) {
                $daf_style .= "color: {$filterParamButtonsTextColor};";
            }
            if($filterParamButtonsFontSize !== $filterParamButtonsDefaults['fontSize']) {
                $daf_style .= "font-size: {$filterParamButtonsFontSize};";
            }
            if($filterParamButtonsFontWeight !== $filterParamButtonsDefaults['fontWeight']) {
                $daf_style .= "font-weight: {$filterParamButtonsFontWeight};";
            }
            if($filterParamButtonsLetterSpacing !== $filterParamButtonsDefaults['letterSpacing']) {
                $daf_style .= "letter-spacing: {$filterParamButtonsLetterSpacing};";
            }
            if($filterParamButtonsLineHeight !== $filterParamButtonsDefaults['lineHeight']) {
                $daf_style .= "line-height: {$filterParamButtonsLineHeight};";
            }
            
            if ( $filterParamButtonsTextShadowType !== 'none' ) {
                $daf_style .= "text-shadow: {$filterParamButtonsTextShadowH} {$filterParamButtonsTextShadowV} {$filterParamButtonsTextShadowBlur}  {$filterParamButtonsTextShadowColor};";
            }
            
            // Spacing - only apply if different from default
            $fpbs_margin_raw = $filterParamButtonsSpacing['margin'] ?? [];
            $fpbs_padding_raw = $filterParamButtonsSpacing['padding'] ?? [];
            $defaultMargin = ['top' => 5, 'right' => 5, 'bottom' => 5, 'left' => 5];
            $defaultPadding = ['top' => 5, 'right' => 16, 'bottom' => 5, 'left' => 16];
            
            $fpbs_margin_top_raw = isset($fpbs_margin_raw['top']) ? $fpbs_margin_raw['top'] : null;
            $fpbs_margin_right_raw = isset($fpbs_margin_raw['right']) ? $fpbs_margin_raw['right'] : null;
            $fpbs_margin_bottom_raw = isset($fpbs_margin_raw['bottom']) ? $fpbs_margin_raw['bottom'] : null;
            $fpbs_margin_left_raw = isset($fpbs_margin_raw['left']) ? $fpbs_margin_raw['left'] : null;
            $fpbs_padding_top_raw = isset($fpbs_padding_raw['top']) ? $fpbs_padding_raw['top'] : null;
            $fpbs_padding_right_raw = isset($fpbs_padding_raw['right']) ? $fpbs_padding_raw['right'] : null;
            $fpbs_padding_bottom_raw = isset($fpbs_padding_raw['bottom']) ? $fpbs_padding_raw['bottom'] : null;
            $fpbs_padding_left_raw = isset($fpbs_padding_raw['left']) ? $fpbs_padding_raw['left'] : null;
            
            // Compare raw values (int) to defaults
            $isMarginDifferent = ($fpbs_margin_top_raw !== null && intval($fpbs_margin_top_raw) != $defaultMargin['top']) ||
                                ($fpbs_margin_right_raw !== null && intval($fpbs_margin_right_raw) != $defaultMargin['right']) ||
                                ($fpbs_margin_bottom_raw !== null && intval($fpbs_margin_bottom_raw) != $defaultMargin['bottom']) ||
                                ($fpbs_margin_left_raw !== null && intval($fpbs_margin_left_raw) != $defaultMargin['left']);
            
            $isPaddingDifferent = ($fpbs_padding_top_raw !== null && intval($fpbs_padding_top_raw) != $defaultPadding['top']) ||
                                 ($fpbs_padding_right_raw !== null && intval($fpbs_padding_right_raw) != $defaultPadding['right']) ||
                                 ($fpbs_padding_bottom_raw !== null && intval($fpbs_padding_bottom_raw) != $defaultPadding['bottom']) ||
                                 ($fpbs_padding_left_raw !== null && intval($fpbs_padding_left_raw) != $defaultPadding['left']);
            
            if($isMarginDifferent || $isPaddingDifferent) {
                if($isMarginDifferent) {
                    // Use normalized values for output
                    $daf_style .= "margin: {$fpbs_top_margin} {$fpbs_right_margin} {$fpbs_bottom_margin} {$fpbs_left_margin};";
                }
                if($isPaddingDifferent) {
                    // Use normalized values for output
                    $daf_style .= "padding: {$fpbs_top_padding} {$fpbs_right_padding} {$fpbs_bottom_padding} {$fpbs_left_padding};";
                }
            }

            if ( $filterParamButtonsBoxShadowType !== 'none' ) {
                $boxShadowInset = $filterParamButtonsBoxShadowPosition === 'innerShadow' ? 'inset ' : '';
                $boxShadow = sprintf(
                    '%s%s %s %s %s %s;',
                    $boxShadowInset,
                    esc_attr( $filterParamButtonsBoxShadowH ),
                    esc_attr( $filterParamButtonsBoxShadowV ),
                    esc_attr( $filterParamButtonsBoxShadowBlur ),
                    esc_attr( $filterParamButtonsBoxShadowSpread ),
                    esc_attr( $filterParamButtonsBoxShadowColor )
                );
                $daf_style .= "box-shadow: {$boxShadow}";
            }

            // Alignment - only apply if different from default and remove width: fit-content
            if(isset($filterParamButtonsAlign) && $filterParamButtonsAlign !== $filterParamButtonsDefaults['align']) {
                switch ( $filterParamButtonsAlign ) {
                    case 'left':
                        $daf_style .= "margin-left: 0 !important; margin-right: auto !important; display: flex; align-items:center;";
                        break;
                    case 'right':
                        $daf_style .= "margin-left: auto !important; margin-right: 0 !important; display: flex; align-items:center;";
                        break;
                    case 'center':
                    default:
                        $daf_style .= "margin-left: auto !important; margin-right: auto !important; display: flex; align-items:center;";
                        break;
                }
            }

    $daf_style .= "
        }
        .filter-param-item .remove-filter svg{
            width: 25px;
            height: 25px;
        }
        .filter-param-item .remove-filter svg path{
            fill: #000000;
        }
    ";

    if($filterParamButtonsIconVisibility){
        $filterParamButtonsIcon = ($filterParamButtonsIconVisibility && !empty($attributes['filterParamButtonsIcon'])) ? daf_render_svg_from_array($attributes['filterParamButtonsIcon']['svg']) : '';
        $filterParamButtonsIconPlacement = $attributes['filterParamButtonsIconPlacement'] ?? '';

        $daf_style .= "
            .filter-param-item .remove-filter svg path{
                fill: {$filterParamButtonsIconColor};
            }
        ";
        if($filterParamButtonsIconShowOnHover){
            $daf_style .= "
                .filter-param-item .remove-filter{
                    display: none;
                }
                .filter-param-item:hover .remove-filter{
                    display: flex;
                }
            ";
        }
        else{
            $daf_style .= "
                .filter-param-item .remove-filter{
                    display: flex;
                }
            ";
        }
    }
}

$mobile_toggle_button_icon_dis = '';
$filter_toggle_icon_rendered = '';

$uniq_id = wp_rand(100000, 999999);

if (is_object($post)) {
    $current_post_type  = get_post_type($post->ID);
    $post_link = get_post_type_archive_link($current_post_type );
}
else {
    $post_link = "";
}

$class_string = daf_filterposts_classnames($attributes);

ob_start();

$slide_toggler_data = '';

if ( apply_filters('daf_filterposts_render_appearance_slide_condition', false, $appearance) && $slide_toggler != '' ) {
    $slide_toggler_data = 'data-slide_toggler="' . esc_attr($slide_toggler) . '"';
    if ( $slide_toggler_hide_text != '' ) {
        $slide_toggler_data = $slide_toggler_data. ' data-slide_hide_text="' . esc_attr($slide_toggler_hide_text) . '"';
    }
}

$align_search_class = '';
if ($filter_update_type == "update_button") {
    if ($align_reset == 'left') {
        $align_search_class = "align_reset_right";
    }
    else if ($align_reset == 'right') {
        $align_search_class = "align_reset_left";
    }
}

$align_reset_class = '';
if ($align_reset != 'none' && $button_sidebyside == 'off') {
    $align_reset_class = "align_reset_" . $align_reset;
}

$grid_class = array();
if ($grid_columns != 'auto') {
    $grid_class[] = "grid_column_" . $grid_columns;
}
if ($grid_tablet_columns != 'auto') {
    $grid_class[] = "grid_tablet_column_" . $grid_tablet_columns;
}
if ($grid_mobile_columns != 'auto') {
    $grid_class[] = "grid_mobile_column_" . $grid_mobile_columns;
}

if (!empty($daf_style)) {
    if (!wp_style_is('divi-ajax-filter-block-render-inline-style', 'registered')) {
        wp_register_style('divi-ajax-filter-block-render-inline-style', false, array(), DE_DF_VERSION);
    }
    wp_enqueue_style('divi-ajax-filter-block-render-inline-style');
    wp_add_inline_style('divi-ajax-filter-block-render-inline-style', wp_strip_all_tags( (string) $daf_style ));
}

echo '<div id="'.esc_attr( $block_id ).'" style="'.esc_attr( $sectionStyle ).'">';
    if ( $backgroundVideo && $videoSources ) : ?>
        <video autoplay loop muted playsinline style="<?php echo esc_attr( $sectionStyleVideo ); ?>">
            <?php foreach ( $videoSources as $source ) : ?>
                <source src="<?php echo esc_url( $source['src'] ); ?>" type="<?php echo esc_attr( $source['type'] ); ?>">
            <?php endforeach; ?>
        </video>
    <?php endif;

    if (apply_filters('daf_filterposts_render_mobile_toggle_condition', false, $mobile_toggle)) {
        if ($mobile_toggle_style == "button") {
            if($mobileButtonsIconPlacement == 'right'){
                echo '<a id="divi_filter_mobile_trigger" class="mobile_toggle_trigger et_pb_button '.esc_attr($toggleStickyPosition).'" '. esc_attr($mobile_toggle_button_icon_dis).' data-toggle_text="'. esc_attr($filter_toggle_hide_name) . '">'.esc_attr($filter_toggle_name).' '.wp_kses_post($mobileButtonsIcon).'</a>';
            }
            else{
                echo '<a id="divi_filter_mobile_trigger" class="mobile_toggle_trigger et_pb_button '.esc_attr($toggleStickyPosition).'" '. esc_attr($mobile_toggle_button_icon_dis).' data-toggle_text="'. esc_attr($filter_toggle_hide_name) . '">'.wp_kses_post($mobileButtonsIcon).' '.wp_kses_post($mobileButtonsIcon).'</a>';
            }
            $toggle_html = '';
        }
        else {
            if ( isset( $filter_toggle_icon_rendered ) ) {
                $toggle_html = '<div id="divi_filter_mobile_trigger" class="mobile_toggle_trigger sticky-toggle" ' . $filter_toggle_icon_rendered . '></div>';
            }
        }
    }
    else {
        $toggle_html = '';
    }
?>
<div class="et_pb_row wrap_divi_filter_post">
    <div class="et_pb_column">
        <div class="<?php echo esc_attr( $class_string ) ?>">
            <div class="et_pb_module_inner">
                <?php
                    $divi_filter_classes = 'et_pb_contact divi_filter_module updatetype-' . esc_attr($filter_update_type)
                        . ' divi_filter_' . esc_attr($uniq_id)
                        . ' ' . esc_attr(apply_filters('daf_filterposts_render_synchronize_control_class', '', $sync_filter_item));

                    $divi_filter_data_settings = sprintf(
                        '{"scrollto" : "%s","scrollto_where" : "%s","scrollto_section" : "%s","scrollto_fine_tune" : "%s"}',
                        esc_attr($scrollto),
                        esc_attr($scrollto_where),
                        esc_attr($scrollto_section),
                        esc_attr($scrollto_fine_tune)
                    );
                ?>
                 <div id="divi_filter" class="<?php echo esc_attr($divi_filter_classes); ?>" data-settings='<?php echo esc_attr($divi_filter_data_settings); ?>' <?php echo wp_kses_post($slide_toggler_data);?> data-toggle-start-state="<?php echo esc_attr( $toggle_start_state ); ?>" data-stock-visibility-mode="<?php echo esc_attr($stock_visibility_mode); ?>" data-countself="<?php echo esc_attr($update_count_by_self);?>" data-filter-initial-only="<?php echo esc_attr($filter_initial_only);?>" data-filter-param-container="<?php echo esc_attr($filter_param_container);?>" data-filter-param-icon-placement="<?php echo esc_attr($filterParamButtonsIconPlacement ?? ''); ?>">
                    
                    <form>
                        <div class="ajax-filter-results"></div>
                        <div class="divi-filter-container <?php echo esc_attr(implode(' ', $grid_class)); ?> ">
                            <?php
                                // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
                                echo $content;
                            ?>
                        </div>
                    </form>

                    <div class="button_container <?php echo esc_attr($align_reset_class);?>">
                        <?php
                            if ($filter_update_type == "update_button") {
                                $searchButtonsBackVideo = '';
                                if(!empty($searchButtonsIcon) || !empty($searchButtonsVideoSources)){
                                    if(!empty($searchButtonsVideoSources)){
                                        echo '<div class="daf-video-background-container"><div class="daf-content-overlay">';

                                        $searchButtonsBackVideo = '<video autoplay muted loop playsinline class="daf-background-video">';
                                            foreach ( $searchButtonsVideoSources as $source ) :
                                                $searchButtonsBackVideo .= '<source src="'.esc_url( $source['src'] ).'" type="'.esc_attr( $source['type'] ).'">';
                                            endforeach;
                                        $searchButtonsBackVideo .= '</video>';
                                    }
                                    if($searchButtonsIconPlacement == 'right'){
                                        ?>
                                            <button id="divi_filter_button" class="et_pb_button button <?php echo esc_attr($align_search_class); ?>" type="button"><?php echo esc_attr($search_button_text); ?> <?php echo wp_kses_post($searchButtonsIcon) . wp_kses_post($searchButtonsBackVideo); ?></button>
                                        <?php
                                    }
                                    else if($searchButtonsIconPlacement == 'left'){
                                        ?>
                                        <button id="divi_filter_button" class="et_pb_button button <?php echo esc_attr($align_search_class); ?>" type="button"><?php echo wp_kses_post($searchButtonsIcon); ?> <?php echo esc_attr($search_button_text); ?><?php echo wp_kses_post($searchButtonsBackVideo); ?></button>
                                        <?php
                                    }
                                    else{
                                        ?>
                                        <button id="divi_filter_button" class="et_pb_button button <?php echo esc_attr($align_search_class); ?>" type="button"><?php echo esc_attr($search_button_text); ?> <?php echo wp_kses_post($searchButtonsIcon) . wp_kses_post($searchButtonsBackVideo); ?></button>
                                        <?php
                                    }

                                    if(!empty($searchButtonsVideoSources)){
                                        echo '</div></div>';
                                    }
                                }
                                else{
                        ?>
                                    <button id="divi_filter_button" class="et_pb_button button <?php echo esc_attr($align_search_class); ?>" type="button"><?php echo esc_attr($search_button_text); ?></button>
                        <?php } } ?>
                        <?php
                            $resetButtonsBackVideo = '';
                            if(!empty($resetButtonsIcon) || !empty($resetButtonsVideoSources)){
                                if(!empty($resetButtonsVideoSources)){
                                    echo '<div class="daf-video-background-container"><div class="daf-content-overlay">';

                                    $resetButtonsBackVideo = '<video autoplay muted loop playsinline class="daf-background-video">';
                                        foreach ( $resetButtonsVideoSources as $source ) :
                                            $resetButtonsBackVideo .= '<source src="'.esc_url( $source['src'] ).'" type="'.esc_attr( $source['type'] ).'">';
                                        endforeach;
                                    $resetButtonsBackVideo .= '</video>';
                                }
                                if($resetButtonsIconPlacement == 'right'){
                                    ?>
                                        <a class="reset-filters et_pb_button" href="" aria-label="<?php echo esc_attr( $reset_text ); ?>"><?php echo esc_attr($reset_text); ?> <?php echo wp_kses_post($resetButtonsIcon) . wp_kses_post($resetButtonsBackVideo); ?></a>
                                    <?php
                                }
                                else if($resetButtonsIconPlacement == 'left'){
                                    ?>
                                        <a class="reset-filters et_pb_button" href="" aria-label="<?php echo esc_attr( $reset_text ); ?>"><?php echo wp_kses_post($resetButtonsIcon); ?> <?php echo esc_attr($reset_text); ?> <?php echo wp_kses_post($resetButtonsBackVideo); ?></a>
                                    <?php
                                }
                                else{
                                    ?>
                                    <a class="reset-filters et_pb_button" href="" aria-label="<?php echo esc_attr( $reset_text ); ?>"><?php echo esc_attr($reset_text) ?> <?php echo wp_kses_post($resetButtonsIcon) . wp_kses_post($resetButtonsBackVideo); ?></a>
                                    <?php
                                }

                                if(!empty($resetButtonsVideoSources)){
                                    echo '</div></div>';
                                }
                            }
                            else{
                        ?>
                                <a class="reset-filters et_pb_button" href="" aria-label="<?php echo esc_attr( $reset_text ); ?>"><?php echo esc_attr($reset_text) ?></a>
                        <?php } ?>
                    </div>
                </div>
                <?php
                    if ($filter_update_type == "update_button") {
                        require DE_DF_PATH . 'includes/shared/components/FilterPosts/update-button-js.php';
                    }else if ($filter_update_type == "update_field") {
                        require DE_DF_PATH . 'includes/shared/components/FilterPosts/update-field-js.php';
                    }
                ?>
            </div>
        </div>
    </div>
</div>
<?php ob_start(); ?>
    jQuery(document).ready(function ($) {
         <?php if (apply_filters('daf_filterposts_render_mobile_toggle_condition', false, $mobile_toggle) && $mobile_toggle_style == "button") { 
                do_action('daf_filterposts_render_mobile_toggle_js', $mobileButtonsIcon, $filter_toggle_name, $filter_toggle_hide_name);
          }  if (apply_filters('daf_filterposts_render_appearance_toggle_condition', false, $appearance)) { 
            do_action('daf_filterposts_render_toggle_js', $filterToggleIcon, $filterToggleCloseIcon);
           
         } if(($filterParamButtonsVisibility && $filterParamButtonsBackgroundType == 'video') || !empty($filterParamButtonsIcon)){ ?>
            const videoSources = <?php echo wp_json_encode($filterParamButtonsVideoSources); ?>;
            const filterParamIcon = <?php echo wp_json_encode($filterParamButtonsIcon); ?>;
            const iconPlacement = <?php echo wp_json_encode($filterParamButtonsIconPlacement ?? 'right'); ?>;

            function addFilterParamVideoBackground(videoSources, iconHtml, placement = 'right') {
               
                setTimeout(() => {
                    
                    $('.filter-param-item').each(function () {
                    const $item = $(this);

                    // Ensure parent is relatively positioned
                    $item.css('position', 'relative');

                    // --- Add Video Background if videoSources is not empty ---
                    if (Array.isArray(videoSources) && videoSources.length > 0) {
                        const sourceTags = videoSources.map(source => {
                            return `<source src="${source.src}" type="${source.type}">`;
                        }).join('');

                        const videoElement = `
                            <video autoplay muted loop playsinline class="filter-video-bg">
                                ${sourceTags}
                            </video>
                        `;

                        // Add video only if not already present
                        if ($item.find('video.filter-video-bg').length === 0) {
                            $item.prepend(videoElement);
                        }
                    }

                    // --- Add or Update Icon in .remove-filter span ---
                    let $removeBtn = $item.find('.remove-filter');
                    if ($removeBtn.length) {
                        $removeBtn.html(iconHtml);
                    } else {
                        // Insert if not found, based on placement
                        const labelText = $item.clone().children().remove().end().text().trim();

                        const newContent = (placement === 'left') ?
                            `<span class="remove-filter">${iconHtml}</span><span class="label-text">${labelText}</span>` :
                            `<span class="label-text">${labelText}</span><span class="remove-filter">${iconHtml}</span>`;

                        $item.empty().append(newContent);
                    }
                });
                }, 500);
            }

            $(document).on('click', '#divi_filter_button', function(){
                addFilterParamVideoBackground(videoSources, filterParamIcon, iconPlacement);
            });

            // Call the function
            addFilterParamVideoBackground(videoSources, filterParamIcon, iconPlacement);
            
        <?php } ?>
    });
<?php
$baf_filter_posts_inline_js = trim(ob_get_clean());
if (!empty($baf_filter_posts_inline_js)) {
    if (!wp_script_is('divi-ajax-filter-block-render-inline-script', 'registered')) {
        wp_register_script('divi-ajax-filter-block-render-inline-script', '', array('jquery'), DE_DF_VERSION, true);
    }
    wp_enqueue_script('divi-ajax-filter-block-render-inline-script');
    wp_add_inline_script('divi-ajax-filter-block-render-inline-script', $baf_filter_posts_inline_js, 'after');
}
echo '</div>';

// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
echo ob_get_clean();
