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
	function daf_normalize_spacing_value($value, $default_value = '0') {
		// Return default if value is empty/null
		if (!isset($value) || $value === '' || $value === null) {
			if ($default_value === null) {
				return null;
			}
			// Ensure default value has units if it's numeric
			if (is_numeric($default_value) || $default_value === '0' || $default_value === 0) {
				return '0px';
			}
			return $default_value;
		}
		
		// Convert to string for processing (handle both string and numeric inputs)
		$value_str = is_string($value) ? $value : (string) $value;
		
		// Trim whitespace
		$value_str = trim($value_str);
		
		// If empty after trimming, return default
		if ($value_str === '') {
			if ($default_value === null) {
				return null;
			}
			if (is_numeric($default_value) || $default_value === '0' || $default_value === 0) {
				return '0px';
			}
			return $default_value;
		}
		
		// CRITICAL SAFETY CHECK: If value already ends with "px", return immediately to prevent double "px"
		// This is the most common case and prevents "14pxpx" issues
		$trimmed_value = trim($value_str);
		if (strlen($trimmed_value) >= 2 && substr(strtolower($trimmed_value), -2) === 'px') {
			return esc_attr($trimmed_value);
		}
		
		// CRITICAL: Check if value already has units FIRST to prevent double "px" issues
		// This regex checks for common CSS units at the end of the value
		// Pattern: optional negative sign, digits (with optional decimal), then unit
		if (preg_match('/^-?\d*\.?\d+\s*(px|em|rem|%|pt|pc|in|cm|mm|ex|ch|vw|vh|vmin|vmax|fr|Q)$/i', $value_str)) {
			// Value already has units, return as-is (but trim any extra whitespace)
			return esc_attr(trim($value_str));
		}
		
		// Check if it contains any letters or % anywhere (for values like "calc(...)", "var(...)", "auto", "inherit", etc.)
		// This catches special CSS values that shouldn't have units added
		if (preg_match('/[a-zA-Z%]/', $value_str)) {
			return esc_attr($value_str);
		}
		
		// Check if it's a valid number (including decimals and negative)
		// Only add "px" if it's purely numeric
		if (is_numeric($value_str) || (is_numeric($value) && !is_string($value))) {
			// Convert to integer (removes decimals for spacing values)
			$num_value = is_numeric($value_str) ? floatval($value_str) : floatval($value);
			return intval($num_value) . 'px';
		}
		
		// If it's not numeric and has no units, return as-is
		// This handles edge cases where the value might be something unexpected
		return esc_attr($value_str);
	}
}

if ( ! function_exists( 'validate_fpi_render_filter_post_type' ) ) {
    function validate_fpi_render_filter_post_type( $filter ) {
        $allowed = array( 'category', 'tags', 'search', 'taxonomy', 'custom_meta', 'published_date', 'productattr', 'stock_status', 'productprice', 'productweight' );

        if ( in_array( $filter, $allowed, true ) ) {
            return $filter;
        }
        return 'category';
    }
}

if ( ! function_exists( 'validate_fpi_render_range_value_source' ) ) {
    function validate_fpi_render_range_value_source( $rangeValueSource ) {
        $allowed = array(  'default',  'custom' );

        if ( in_array( $rangeValueSource, $allowed, true ) ) {
            return $rangeValueSource;
        }
        return 'default';
    }
}

/**
 * Helper function to build CSS property string
 * Standard Gutenberg way to build CSS properties safely
 * 
 * @param string $property CSS property name (e.g., 'font-size', 'color')
 * @param mixed $value CSS property value
 * @param bool $require_number Whether the value must contain a number (for properties like letter-spacing)
 * @return string CSS property string or empty string
 */
if ( ! function_exists( 'daf_build_css_property' ) ) {
    function daf_build_css_property( $property, $value, $require_number = false ) {
        if ( empty( $value ) || ( is_string( $value ) && trim( $value ) === '' ) ) {
            return '';
        }
        
        // For properties that require numbers (like letter-spacing), validate
        if ( $require_number && ! preg_match( '/\d/', $value ) ) {
            return '';
        }
        
        return esc_attr( $property ) . ': ' . esc_attr( $value ) . ';';
    }
}

/**
 * Helper function to build font CSS properties
 * Standard Gutenberg way to build font-related CSS
 * 
 * @param array $font_props Array of font properties
 * @return string CSS properties string
 */
if ( ! function_exists( 'daf_build_font_css' ) ) {
    function daf_build_font_css( $font_props ) {
        $css = '';
        
        // Font styles (italic, uppercase, etc.)
        if ( ! empty( $font_props['font_styles_css'] ) ) {
            $css .= $font_props['font_styles_css'];
        }
        
        // Text align
        if ( ! empty( $font_props['text_align'] ) ) {
            $css .= daf_build_css_property( 'text-align', $font_props['text_align'] );
        }
        
        // Text color
        if ( ! empty( $font_props['text_color'] ) ) {
            $css .= daf_build_css_property( 'color', $font_props['text_color'] );
        }
        
        // Font size
        if ( ! empty( $font_props['font_size'] ) ) {
            $css .= daf_build_css_property( 'font-size', $font_props['font_size'] );
        }
        
        // Font weight
        if ( ! empty( $font_props['font_weight'] ) ) {
            $css .= daf_build_css_property( 'font-weight', $font_props['font_weight'] );
        }
        
        // Letter spacing (requires number validation)
        if ( ! empty( $font_props['letter_spacing'] ) ) {
            $css .= daf_build_css_property( 'letter-spacing', $font_props['letter_spacing'], true );
        }
        
        // Line height
        if ( ! empty( $font_props['line_height'] ) ) {
            $css .= daf_build_css_property( 'line-height', $font_props['line_height'] );
        }
        
        return $css;
    }
}

/**
 * Helper function to build border radius CSS
 * 
 * @param array $radius Border radius array with topLeft, topRight, bottomLeft, bottomRight
 * @return string CSS border-radius properties
 */
if ( ! function_exists( 'daf_build_border_radius_css' ) ) {
    function daf_build_border_radius_css( $radius ) {
        $css = '';
        
        if ( ! empty( $radius['topLeft'] ) && $radius['topLeft'] != 0 ) {
            $css .= 'border-top-left-radius: ' . esc_attr( $radius['topLeft'] ) . 'px;';
        }
        if ( ! empty( $radius['topRight'] ) && $radius['topRight'] != 0 ) {
            $css .= 'border-top-right-radius: ' . esc_attr( $radius['topRight'] ) . 'px;';
        }
        if ( ! empty( $radius['bottomLeft'] ) && $radius['bottomLeft'] != 0 ) {
            $css .= 'border-bottom-left-radius: ' . esc_attr( $radius['bottomLeft'] ) . 'px;';
        }
        if ( ! empty( $radius['bottomRight'] ) && $radius['bottomRight'] != 0 ) {
            $css .= 'border-bottom-right-radius: ' . esc_attr( $radius['bottomRight'] ) . 'px;';
        }
        
        return $css;
    }
}

/**
 * Helper function to build border CSS
 * 
 * @param array $border Border array with side, width, style, color
 * @return string CSS border property
 */
if ( ! function_exists( 'daf_build_border_css' ) ) {
    function daf_build_border_css( $border ) {
        $side  = isset( $border['side'] ) ? $border['side'] : 'all';
        $width = isset( $border['width'] ) ? $border['width'] : '1';
        $style = isset( $border['style'] ) ? $border['style'] : 'solid';
        $color = isset( $border['color'] ) ? $border['color'] : '#2ea3f2';
        
        switch ( $side ) {
            case 'top':
                return 'border: 0px; border-top: ' . esc_attr( $width ) . 'px ' . esc_attr( $style ) . ' ' . esc_attr( $color ) . ';';
            case 'right':
                return 'border: 0px; border-right: ' . esc_attr( $width ) . 'px ' . esc_attr( $style ) . ' ' . esc_attr( $color ) . ';';
            case 'bottom':
                return 'border: 0px; border-bottom: ' . esc_attr( $width ) . 'px ' . esc_attr( $style ) . ' ' . esc_attr( $color ) . ';';
            case 'left':
                return 'border: 0px; border-left: ' . esc_attr( $width ) . 'px ' . esc_attr( $style ) . ' ' . esc_attr( $color ) . ';';
            default:
                return 'border: ' . esc_attr( $width ) . 'px ' . esc_attr( $style ) . ' ' . esc_attr( $color ) . ';';
        }
    }
}

/**
 * Helper function to build text shadow CSS
 * 
 * @param string $type Shadow type ('none' or other)
 * @param string $h Horizontal offset
 * @param string $v Vertical offset
 * @param string $blur Blur radius
 * @param string $color Shadow color
 * @return string CSS text-shadow property or empty string
 */
if ( ! function_exists( 'daf_build_text_shadow_css' ) ) {
    function daf_build_text_shadow_css( $type, $h, $v, $blur, $color ) {
        if ( $type === 'none' || empty( $type ) ) {
            return '';
        }
        return 'text-shadow: ' . esc_attr( $h ) . ' ' . esc_attr( $v ) . ' ' . esc_attr( $blur ) . ' ' . esc_attr( $color ) . ';';
    }
}

if ( ! function_exists( 'daf_filterpostsitem_classnames' ) ) {
	function daf_filterpostsitem_classnames($attrs){
		$classes = ['de_ajax_filter_filter_posts_item', 'et_pb_module', 'clearfix'];

		$radio_show_count = $attrs['filterCountEnable'] ? 'on' : 'off';
        $hide_empty_on_load_only = $attrs['hideEmptyOptionsOnLoad'] ? 'on' : 'off';
        $allow_duplication_count_all = $attrs['filterCountEnableDuplication'] ? 'on' : 'off';
		$allow_duplication_count = $attrs['filterCountEnableDuplicationParent'] ? 'on' : 'off';
        $uncheck_init_terms = $attrs['deselectIncluded'] ? 'on' : 'off';
        $sub_cat_indent_prefix = $attrs['filterTaxonomySubCategoryIdentification'] ?? 'prefix';
        $filter_params = $attrs['showParamaters'] ?? 'no';
        $filter_params = apply_filters('daf_filter_posts_item_render_show_filter_parameters', 'no', $filter_params);
        $filter_param_container = $attrs['filterParamContainer'] ?? '';
        $filter_param_container = apply_filters('daf_filter_posts_item_render_filter_param_container', $filter_param_container, $filter_param_container);
        $radio_inline = $attrs['radioInline'] ? 'on' : 'off';
        $radio_deselect = $attrs['radioDeselect'] ? 'on' : 'off';
		$radio_deselect = apply_filters('daf_filter_posts_item_render_radio_deselect', 'off', $radio_deselect);
        $acf_filter_width = $attrs['filterWidth'] ?? 'et_pb_column_4_4';
        $hide_module_for_empty = $attrs['hideFilterWhenEmpty'] ? 'on' : 'off';
		$filter_limit = apply_filters('daf_filter_posts_item_render_radio_limit_height', 'off', $attrs['radioLimitHeight']);
        $radio_style = apply_filters('daf_filter_posts_item_render_radio_appearance', 'normal', $attrs['radioApperance']);
        $acf_filter_type_for_limit = $attrs['filterType'] ?? 'select';
        $swatch_name_position = $attrs['swatchNamePosition'] ?? 'above';
        $swatch_alignment = $attrs['swatchAlignment'] ?? 'left';

		$classes[] = 'et_pb_de_mach_filter_posts';
		$classes[] = 'et_pb_de_mach_search_posts_item';

		if ( $radio_show_count == 'off' ) {
            $classes[] = 'hide_show_count';
        }
		else {
            $classes[] = 'radio_show_count';
        }

		if ( $hide_empty_on_load_only == 'on' ) {
            $classes[] = 'hide_empty_on_load';
        }

		if ( $allow_duplication_count == 'on' ) {
            $classes[] = 'duplication_filter_count_parent';
        }

        if ( $allow_duplication_count_all == 'on' ) {
            $classes[] = 'duplication_filter_count';
        }

        if ( $uncheck_init_terms == 'on' ) {
            $classes[] = 'uncheck_init_terms';
        }

        if ($sub_cat_indent_prefix === 'prefix') {
            $classes[] = 'cat_prefix';
        }
        
        if (apply_filters('daf_filter_posts_item_render_show_filter_parameters_condition', false, $filter_params)) {
            $classes[] = 'filter_params_' . $filter_params;
            $classes[] = 'filter_params';
        }
		else {
            $classes[] = 'no_filter_params';
        }

        if ($radio_inline == "on") {
            $classes[] = 'inline_checkboxes';
        }

		$classes[] = $acf_filter_width;
        $classes[] = 'et_pb_column';

		if ( $hide_module_for_empty == 'on' ) {
            $classes[] = 'hide_module_for_empty';
        }

        if (apply_filters('daf_filter_posts_item_render_radio_deselect_condition', false, $radio_deselect)) {
            $classes[] = 'deselect_radio';
        }

        if (apply_filters('daf_filter_posts_item_render_filter_limit_condition', false, $filter_limit) && $acf_filter_type_for_limit === 'radio' && $radio_style != 'select') {
            $classes[] = 'limit_filters';
        }

        if ( $swatch_name_position == 'below' ) {
            $classes[] = 'radio-swatch-pos-below';
        }

        $classes[] = 'swatch-align-' . $swatch_alignment;

		$classes = apply_filters('modify_classes_filterpostitem', $classes);

		return implode(' ', $classes);
	}
}

$block_id = $attributes['blockSelectorId'] ?? '';
global $post;
$daf_gb_wpml_post_id = 0;
if ( isset( $block->context['postId'] ) ) {
	$daf_gb_wpml_post_id = (int) $block->context['postId'];
} elseif ( isset( $post ) && $post && isset( $post->ID ) ) {
	$daf_gb_wpml_post_id = (int) $post->ID;
}
$adminLabel = trim($attributes["adminLabel"] ?? '') ?: '';
$filter_post_type = apply_filters('daf_filter_posts_item_render_filter_post_type', validate_fpi_render_filter_post_type($attributes["filter"]), $attributes["filter"] ?? 'category');
$radio_show_empty = $attributes["showEmptyOptions"] ? 'on' : 'off';
$hide_empty_on_load_only = $attributes["hideEmptyOptionsOnLoad"] ? 'on' : 'off';
$exclude_option = isset($attributes["excludeOptions"]) ? trim($attributes["excludeOptions"]) : '';
$include_option = isset($attributes["includeOptions"]) ? trim($attributes["includeOptions"]) : '';
$show_label = $attributes["showLabel"] ? 'on' : 'off';
$acf_filter_width = $attributes["filterWidth"] ?? 'et_pb_column_4_4';
$only_show_avail = $attributes["displayCurrentTermsOnly"] ? 'on' : 'off';
$acf_filter_type = $attributes["filterType"] ?? 'select';
$value_type = $attributes["filterValueType"] ?? 'string';
$post_type_choose = isset($attributes['postType']) && $attributes['postType'] !== 'auto-detect' ? $attributes['postType'] : 'post';
$custom_label = trim($attributes["customLabel"] ?? '') ?: '';
$hide_module_for_empty = $attributes["hideFilterWhenEmpty"] ? 'on' : 'off';

/* CONDITIONL SETTINGS */
$field_title = trim($attributes["conditionalTitle"] ?? '') ?: '';
$field_title = apply_filters( 'daf_filter_posts_item_render_conditional_title', '', $field_title );
$field_id = trim($attributes["conditionalID"] ?? '') ?: '';
$field_id = apply_filters( 'daf_filter_posts_item_render_conditional_id', '', $field_id );
$conditional_logic = $attributes["conditionalEnable"] ? 'on' : 'off';
$conditional_logic = apply_filters('daf_filter_posts_item_render_conditional_logic', 'off', $conditional_logic);
$conditional_logic_rules = $attributes["conditionalRules"] ?? [];
$conditional_logic_rules = apply_filters('daf_filter_posts_item_render_conditional_logic_rules', [], $conditional_logic_rules);
$conditional_logic_relation = $attributes["conditionalRelation"] ?? 'off';
$conditional_logic_relation = apply_filters('daf_filter_posts_item_render_conditional_logic_relation', 'off', $conditional_logic_relation);

/* FILTER COUNT SETTINGS */
$radio_show_count = $attributes["filterCountEnable"] ? 'on' : 'off';

/* SEARCH SETTINGS */
$search_placeholder = trim($attributes["searchPlaceholder"] ?? '') ?: '';
$typing_delay = $attributes['searchTypingDelay'] ?? 0;
$is_number_input = $attributes['searchMakeNumber'] ? 'on' : 'off';
$browser_autocomplete = ! empty( $attributes['searchBrowserAutocomplete'] ) ? 'on' : 'off';

/* SELECT SETTINGS */
$select_placeholder = trim($attributes["selectFirstOptionText"] ?? '') ?: '&#45;&#45; Select Option &#45;&#45;';
$select2 = $attributes["selectEnableSelect2"] ? 'on' : 'off';

/* SWATCH SETTINGS */
if ( ! empty( $attributes['swatches'] ) && function_exists( 'de_daf_wpml_translate_options_json' ) && class_exists( 'DE_DAF_WPML_String_Keys' ) ) {
	$attributes['swatches'] = de_daf_wpml_translate_options_json(
		'Divi Ajax Filter - Filter Posts Item',
		DE_DAF_WPML_String_Keys::name( 'gb-filter-posts-item', $daf_gb_wpml_post_id, $block_id, 'swatches' ),
		$attributes['swatches']
	);
}
$swatchSettings = $attributes["swatches"];

/* RANGE SETTINGS */
$range_hide_min_max = $attributes["rangeHideMinMaxLabels"] ? 'on' : 'off';
$range_hide_from_to = $attributes["rangeHideFromToLabels"] ? 'on' : 'off';
$range_prettify_enabled = $attributes["rangePrettify"] ? 'on' : 'off';
$range_type = $attributes["rangeType"] ?? 'double';
$range_number_custom = $attributes["rangeValueSource"] ?? 'off';
$range_number_custom = apply_filters('daf_filter_posts_item_render_range_values', validate_fpi_render_range_value_source($range_number_custom), $range_number_custom);
$range_prettify_separator = trim($attributes["rangePrettifySeparator"] ?? '') ?: ' ';
$range_prefix = trim($attributes["rangePrefixText"] ?? '') ?: '';
$range_postfix = trim($attributes["rangeSuffixText"] ?? '') ?: '';
$range_to = trim($attributes["rangeToNumber"] ?? '') ?: 100;
$range_from = trim($attributes["rangeFromNumber"] ?? '') ?: 0;

// range primary setting
$rangePrimaryFontStyles = $attributes['rangePrimaryFontStyles'];
$rangePrimaryTextAlign = $attributes['rangePrimaryTextAlign'] ?? '';
$rangePrimaryTextColor = $attributes['rangePrimaryTextColor'] ?? '';
$rangePrimaryFontSize = isset( $attributes['rangePrimaryFontSize'] ) ? esc_attr( $attributes['rangePrimaryFontSize'] ) : '14px';
$rangePrimaryFontWeight = isset( $attributes['rangePrimaryFontWeight'] ) ? esc_attr( $attributes['rangePrimaryFontWeight'] ) : '400';
$rangePrimaryLetterSpacing = isset( $attributes['rangePrimaryLetterSpacing'] ) ? esc_attr( $attributes['rangePrimaryLetterSpacing'] ) : '0px';
$rangePrimaryLineHeight = isset( $attributes['rangePrimaryLineHeight'] ) ? esc_attr( $attributes['rangePrimaryLineHeight'] ) : '1.7px';
$rangePrimaryTextShadowType = isset( $attributes['rangePrimaryTextShadowType'] ) ? esc_attr( $attributes['rangePrimaryTextShadowType'] ) : 'none';
$rangePrimaryTextShadowH = isset( $attributes['rangePrimaryTextShadowH'] ) && trim( $attributes['rangePrimaryTextShadowH'] ) !== '' ? esc_attr( $attributes['rangePrimaryTextShadowH'] ) : '0em';
$rangePrimaryTextShadowV = isset( $attributes['rangePrimaryTextShadowV'] ) && trim( $attributes['rangePrimaryTextShadowV'] ) !== '' ? esc_attr( $attributes['rangePrimaryTextShadowV'] ) : '0em';
$rangePrimaryTextShadowBlur = isset( $attributes['rangePrimaryTextShadowBlur'] ) && trim( $attributes['rangePrimaryTextShadowBlur'] ) !== '' ? esc_attr( $attributes['rangePrimaryTextShadowBlur'] ) : '0.3em';
$rangePrimaryTextShadowColor = isset( $attributes['rangePrimaryTextShadowColor'] ) && trim( $attributes['rangePrimaryTextShadowColor'] ) !== '' ? esc_attr( $attributes['rangePrimaryTextShadowColor'] ) : '#000000';

// range Secondary setting
$rangeSecondaryFontStyles = $attributes['rangeSecondaryFontStyles'];
$rangeSecondaryTextAlign = $attributes['rangeSecondaryTextAlign'] ?? '';
$rangeSecondaryTextColor = $attributes['rangeSecondaryTextColor'] ?? '';
$rangeSecondaryFontSize = isset( $attributes['rangeSecondaryFontSize'] ) ? esc_attr( $attributes['rangeSecondaryFontSize'] ) : '14px';
$rangeSecondaryFontWeight = isset( $attributes['rangeSecondaryFontWeight'] ) ? esc_attr( $attributes['rangeSecondaryFontWeight'] ) : '400';
$rangeSecondaryLetterSpacing = isset( $attributes['rangeSecondaryLetterSpacing'] ) ? esc_attr( $attributes['rangeSecondaryLetterSpacing'] ) : '0px';
$rangeSecondaryLineHeight = isset( $attributes['rangeSecondaryLineHeight'] ) ? esc_attr( $attributes['rangeSecondaryLineHeight'] ) : '1.7px';
$rangeSecondaryTextShadowType = isset( $attributes['rangeSecondaryTextShadowType'] ) ? esc_attr( $attributes['rangeSecondaryTextShadowType'] ) : 'none';
$rangeSecondaryTextShadowH = isset( $attributes['rangeSecondaryTextShadowH'] ) && trim( $attributes['rangeSecondaryTextShadowH'] ) !== '' ? esc_attr( $attributes['rangeSecondaryTextShadowH'] ) : '0em';
$rangeSecondaryTextShadowV = isset( $attributes['rangeSecondaryTextShadowV'] ) && trim( $attributes['rangeSecondaryTextShadowV'] ) !== '' ? esc_attr( $attributes['rangeSecondaryTextShadowV'] ) : '0em';
$rangeSecondaryTextShadowBlur = isset( $attributes['rangeSecondaryTextShadowBlur'] ) && trim( $attributes['rangeSecondaryTextShadowBlur'] ) !== '' ? esc_attr( $attributes['rangeSecondaryTextShadowBlur'] ) : '0.3em';
$rangeSecondaryTextShadowColor = isset( $attributes['rangeSecondaryTextShadowColor'] ) && trim( $attributes['rangeSecondaryTextShadowColor'] ) !== '' ? esc_attr( $attributes['rangeSecondaryTextShadowColor'] ) : '#000000';

/* RADIO SETTINGS */
$radio_select = $attributes["radioStyle"] ?? 'radio';
$radio_all_hide = $attributes["radioHideAll"] ? 'on' : 'off';
$radio_style = apply_filters('daf_filter_posts_item_render_radio_appearance', 'normal', $attributes["radioApperance"]);
$radio_all_text = trim($attributes["radioAllLabel"] ?? '') ?: 'All';
$filter_condition = $attributes["multipleRelation"] ?? 'or';
$deselect_parent_on_child = !empty( $attributes["deselectParentOnChild"] ) ? 'on' : 'off';
$filter_limit = apply_filters('daf_filter_posts_item_render_radio_limit_height_enable', 'off', $attributes["radioLimitHeight"]);
$filter_limit_height = apply_filters('daf_filter_posts_item_render_radio_limit_height_value', '200', $attributes["radioMaxHeight"]);
$filter_limit_show_more_text = apply_filters('daf_filter_posts_item_render_radio_limit_show_more_text', 'Show More', $attributes["radioMoreText"]);
$filter_limit_show_less_text = apply_filters('daf_filter_posts_item_render_radio_limit_show_less_text', 'Show Less', $attributes["radioLessText"]);
$radioGap = $attributes["radioGap"] ?? '';
$radio_inline = $attributes['radioInline'];
$radio_spacing_h = isset( $attributes['radioSpacingHorizontal'] ) ? (int) $attributes['radioSpacingHorizontal'] : (int) $radioGap;
$radio_spacing_v = isset( $attributes['radioSpacingVertical'] ) ? (int) $attributes['radioSpacingVertical'] : 8;
$radioMoreIcon = apply_filters('daf_filter_posts_item_render_radio_more_icon','', $attributes["radioMoreIcon"]['svg']);
$radioLessIcon = apply_filters('daf_filter_posts_item_render_radio_less_icon','', $attributes["radioLessIcon"]['svg']);



/* CUSTOM META SETTINGS */
$customMetaSettings = trim($attributes["filterCustomMeta"] ?? '') ?: '';

/* ACF SETTINGS */
$categorizing_post_object = $attributes["filterAcfCategorize"] ? 'on' : 'off';
$categorizing_taxonomy = $attributes["filterAcfCategorizeTaxonomy"] ?? 'none';
$all_for_taxonomy_categorizing = $attributes["filterAcfCategorizeShowAll"] ? 'on' : 'off';
$acf_database_query_enable = $attributes["filterAcfDatabaseQueryEnable"] ? 'on' : 'off';
$acf_database_table_map = $attributes["filterAcfDatabaseTableMap"] ?? 'none';
$acf_table_column_map = $attributes["filterAcfTableColumnMap"] ?? 'none';

/* ACF MAP SETTINGS */
$acfMapName = $attributes['filterAcfMapName'];
$acfMapRadiusUnit = $attributes['filterAcfMapRadiusUnit'];
$acfMapInline = $attributes['filterAcfMapInline'];
$acfMapDropdown = $attributes['filterAcfMapDropdown'];
$acfMapDropdownValues = trim($attributes["filterAcfMapDropdownValues"] ?? '') ?: '';
$acfMapRadiusValue = $attributes['filterAcfMapRadiusValue'];
$acfMapRadiusPlaceholder = trim($attributes["filterAcfMapRadiusPlaceholder"] ?? '') ?: '';

/* TAXONOMY SETTINGS */
$sub_cat_indent_prefix = $attributes["filterTaxonomySubCategoryIdentification"] ?? 'prefix';
$cat_sub_prefix = trim($attributes["filterTaxonomySubCatPrefix"] ?? '') ?: '--';
$cat_show_only_children = $attributes["filterTaxonomyDisableHierarchical"] ? 'on' : 'off';
$cat_show_only_children = apply_filters('daf_filter_posts_item_render_cat_show_only_children', 'off' , $cat_show_only_children);
$taxonomy_order = $attributes["termOrder"] ?? 'name';
$filterTaxonomyCatCollapseIcon = daf_render_svg_from_array($attributes["filterTaxonomyCatCollapseIcon"]['svg']) ?? '';
$filterTaxonomyCatCollapseCloseIcon = daf_render_svg_from_array($attributes["filterTaxonomyCatCollapseCloseIcon"]['svg']) ?? '';
$filterTaxonomyCollapsibleCategories = apply_filters('daf_filter_posts_item_render_collapsible_categories', false, $attributes['filterTaxonomyCollapsibleCategories'] ?? false);
$filterTaxonomyDisableParentFilter = $attributes['filterTaxonomyDisableParentFilter'] ?? false;

// Get the Background settings
$backgroundType = $attributes["backgroundType"] ?? '';
$backgroundColor = $attributes["backgroundColor"] ?? '';
$gradientPrimary = $attributes["gradientPrimary"] ?? '';
$gradientSecondary = $attributes["gradientSecondary"] ?? '';
$gradientType = $attributes["gradientType"] ?? '';
$backgroundImage = $attributes["backgroundImage"] ?? '';
$backgroundVideo = $attributes["backgroundVideo"] ?? '';

// Get the style Text settings
$text_align = isset( $attributes['textAlign'] ) ? esc_attr( $attributes['textAlign'] ) : '';
$text_shadow_type = isset( $attributes['textShadowType'] ) ? esc_attr( $attributes['textShadowType'] ) : 'none';
$text_shadow_h = isset( $attributes['textShadowH'] ) && trim( $attributes['textShadowH'] ) !== '' ? esc_attr( $attributes['textShadowH'] ) : '0';
$text_shadow_v = isset( $attributes['textShadowV'] ) && trim( $attributes['textShadowV'] ) !== '' ? esc_attr( $attributes['textShadowV'] ) : '0';
$text_shadow_blur = isset( $attributes['textShadowBlur'] ) && trim( $attributes['textShadowBlur'] ) !== '' ? esc_attr( $attributes['textShadowBlur'] ) : '0.3em';
$text_shadow_color = isset( $attributes['textShadowColor'] ) && trim( $attributes['textShadowColor'] ) !== '' ? esc_attr( $attributes['textShadowColor'] ) : '#000000';
$text_shadow = ( $text_shadow_type !== 'none' ) ? "{$text_shadow_h} {$text_shadow_v} {$text_shadow_blur} {$text_shadow_color}" : 'none';

// Get the style Fields settings
$fieldBackgroundColor = $attributes["fieldBackgroundColor"] ?? '';
$fieldTextColor = $attributes["fieldTextColor"] ?? '';
$fieldFocusBackgroundColor = $attributes["fieldFocusBackgroundColor"] ?? '';
$fieldFocusTextColor = $attributes["fieldFocusTextColor"] ?? '';
$fieldSpacing = $attributes["fieldSpacing"] ?? '';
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
$fieldsFontStyles = $attributes['fieldsFontStyles'];
$fieldsTextAlign = $attributes['fieldsTextAlign'] ?? '';
$fieldsTextColor = $attributes['fieldsTextColor'] ?? '';
$fieldsFontSize = isset( $attributes['fieldsFontSize'] ) ? esc_attr( $attributes['fieldsFontSize'] ) : '14px';
$fieldsFontWeight = isset( $attributes['fieldsFontWeight'] ) ? esc_attr( $attributes['fieldsFontWeight'] ) : '400';
$fieldsLetterSpacing = isset( $attributes['fieldsLetterSpacing'] ) ? esc_attr( $attributes['fieldsLetterSpacing'] ) : '0px';
$fieldsLineHeight = isset( $attributes['fieldsLineHeight'] ) ? esc_attr( $attributes['fieldsLineHeight'] ) : '1.7px';
$fieldsTextShadowType = !empty( $attributes['fieldsTextShadowType'] ) ? esc_attr( $attributes['fieldsTextShadowType'] ) : 'none';
$fieldsTextShadowH = isset( $attributes['fieldsTextShadowH'] ) && trim( $attributes['fieldsTextShadowH'] ) !== '' ? esc_attr( $attributes['fieldsTextShadowH'] ) : '0em';
$fieldsTextShadowV = isset( $attributes['fieldsTextShadowV'] ) && trim( $attributes['fieldsTextShadowV'] ) !== '' ? esc_attr( $attributes['fieldsTextShadowV'] ) : '0em';
$fieldsTextShadowBlur = isset( $attributes['fieldsTextShadowBlur'] ) && trim( $attributes['fieldsTextShadowBlur'] ) !== '' ? esc_attr( $attributes['fieldsTextShadowBlur'] ) : '0.3em';
$fieldsTextShadowColor = isset( $attributes['fieldsTextShadowColor'] ) && trim( $attributes['fieldsTextShadowColor'] ) !== '' ? esc_attr( $attributes['fieldsTextShadowColor'] ) : '#000000';

// Get the Count settings
$filterCountDistanceTop = $attributes["filterCountDistanceTop"] ?? 0;
$filterCountUnit = $attributes["filterCountUnit"] ?? '';
$filterCountFontStyles = $attributes['filterCountFontStyles'];
$filterCountTextAlign = $attributes['filterCountTextAlign'] ?? '';
$filterCountTextColor = $attributes['filterCountTextColor'] ?? '';
$filterCountFontSize = isset( $attributes['filterCountFontSize'] ) ? esc_attr( $attributes['filterCountFontSize'] ) : '14px';
$filterCountFontWeight = isset( $attributes['filterCountFontWeight'] ) ? esc_attr( $attributes['filterCountFontWeight'] ) : '400';
$filterCountLetterSpacing = isset( $attributes['filterCountLetterSpacing'] ) ? esc_attr( $attributes['filterCountLetterSpacing'] ) : '0px';
$filterCountLineHeight = isset( $attributes['filterCountLineHeight'] ) ? esc_attr( $attributes['filterCountLineHeight'] ) : '1.7px';
$filterCountTextShadowType = isset( $attributes['filterCountTextShadowType'] ) ? esc_attr( $attributes['filterCountTextShadowType'] ) : 'none';
$filterCountTextShadowH = isset( $attributes['filterCountTextShadowH'] ) && trim( $attributes['filterCountTextShadowH'] ) !== '' ? esc_attr( $attributes['filterCountTextShadowH'] ) : '0em';
$filterCountTextShadowV = isset( $attributes['filterCountTextShadowV'] ) && trim( $attributes['filterCountTextShadowV'] ) !== '' ? esc_attr( $attributes['filterCountTextShadowV'] ) : '0em';
$filterCountTextShadowBlur = isset( $attributes['filterCountTextShadowBlur'] ) && trim( $attributes['filterCountTextShadowBlur'] ) !== '' ? esc_attr( $attributes['filterCountTextShadowBlur'] ) : '0.3em';
$filterCountTextShadowColor = isset( $attributes['filterCountTextShadowColor'] ) && trim( $attributes['filterCountTextShadowColor'] ) !== '' ? esc_attr( $attributes['filterCountTextShadowColor'] ) : '#000000';

// Get the Radio settings
$radioBackgroundColor = $attributes["radioBackgroundColor"] ?? '';
$radioCheckedBackgroundColor = $attributes["radioCheckedBackgroundColor"] ?? '';
$inputCheckedTickColor = $attributes["inputCheckedTickColor"] ?? '';
$radioIconSize = apply_filters('daf_filter_posts_item_render_radio_icon_size', 0, $attributes["radioIconSize"] );
$radioIconPositionTop = apply_filters('daf_filter_posts_item_render_radio_icon_position_top', 0, $attributes["radioIconPositionTop"]);
$radioIconPositionRight = apply_filters('daf_filter_posts_item_render_radio_icon_position_right', 0, $attributes["radioIconPositionRight"]);
$radioFontStyles = $attributes['radioFontStyles'];
$radioTextAlign = $attributes['radioTextAlign'] ?? '';
$radioTextColor = $attributes['radioTextColor'] ?? '';
$radioFontSize = isset( $attributes['radioFontSize'] ) ? esc_attr( $attributes['radioFontSize'] ) : '14px';
$radioFontWeight = isset( $attributes['radioFontWeight'] ) ? esc_attr( $attributes['radioFontWeight'] ) : '400';
$radioLetterSpacing = isset( $attributes['radioLetterSpacing'] ) ? esc_attr( $attributes['radioLetterSpacing'] ) : '0px';
$radioLineHeight = isset( $attributes['radioLineHeight'] ) ? esc_attr( $attributes['radioLineHeight'] ) : '1.7px';
$radioTextShadowType = isset( $attributes['radioTextShadowType'] ) ? esc_attr( $attributes['radioTextShadowType'] ) : 'none';
$radioTextShadowH = isset( $attributes['radioTextShadowH'] ) && trim( $attributes['radioTextShadowH'] ) !== '' ? esc_attr( $attributes['radioTextShadowH'] ) : '0em';
$radioTextShadowV = isset( $attributes['radioTextShadowV'] ) && trim( $attributes['radioTextShadowV'] ) !== '' ? esc_attr( $attributes['radioTextShadowV'] ) : '0em';
$radioTextShadowBlur = isset( $attributes['radioTextShadowBlur'] ) && trim( $attributes['radioTextShadowBlur'] ) !== '' ? esc_attr( $attributes['radioTextShadowBlur'] ) : '0.3em';
$radioTextShadowColor = isset( $attributes['radioTextShadowColor'] ) && trim( $attributes['radioTextShadowColor'] ) !== '' ? esc_attr( $attributes['radioTextShadowColor'] ) : '#000000';
$radioCheckedFontStyles = $attributes['radioCheckedFontStyles'];
$radioCheckedTextAlign = $attributes['radioCheckedTextAlign'] ?? '';
$radioCheckedTextColor = $attributes['radioCheckedTextColor'] ?? '';
$radioCheckedFontSize = isset( $attributes['radioCheckedFontSize'] ) ? esc_attr( $attributes['radioCheckedFontSize'] ) : '14px';
$radioCheckedFontWeight = isset( $attributes['radioCheckedFontWeight'] ) ? esc_attr( $attributes['radioCheckedFontWeight'] ) : '400';
$radioCheckedLetterSpacing = isset( $attributes['radioCheckedLetterSpacing'] ) ? esc_attr( $attributes['radioCheckedLetterSpacing'] ) : '0px';
$radioCheckedLineHeight = isset( $attributes['radioCheckedLineHeight'] ) ? esc_attr( $attributes['radioCheckedLineHeight'] ) : '1.7px';
$radioCheckedTextShadowType = isset( $attributes['radioCheckedTextShadowType'] ) ? esc_attr( $attributes['radioCheckedTextShadowType'] ) : 'none';
$radioCheckedTextShadowH = isset( $attributes['radioCheckedTextShadowH'] ) && trim( $attributes['radioCheckedTextShadowH'] ) !== '' ? esc_attr( $attributes['radioCheckedTextShadowH'] ) : '0em';
$radioCheckedTextShadowV = isset( $attributes['radioCheckedTextShadowV'] ) && trim( $attributes['radioCheckedTextShadowV'] ) !== '' ? esc_attr( $attributes['radioCheckedTextShadowV'] ) : '0em';
$radioCheckedTextShadowBlur = isset( $attributes['radioCheckedTextShadowBlur'] ) && trim( $attributes['radioCheckedTextShadowBlur'] ) !== '' ? esc_attr( $attributes['radioCheckedTextShadowBlur'] ) : '0.3em';
$radioCheckedTextShadowColor = isset( $attributes['radioCheckedTextShadowColor'] ) && trim( $attributes['radioCheckedTextShadowColor'] ) !== '' ? esc_attr( $attributes['radioCheckedTextShadowColor'] ) : '#000000';

// Get the radio button design settings
$radioButtonBorder = $attributes['radioButtonBorder'] ?? [];

// Get the radio checked button design settings
$radioCheckedButtonBorder = $attributes['radioCheckedButtonBorder'] ?? [];

// Get the Swatch settings
$swatchStyle = $attributes["swatchStyle"] ?? '';
$swatchWidth = $attributes["swatchWidth"] ?? 0;
$swatchHeight = $attributes["swatchHeight"] ?? 0;
$swatchBackgroundColor = $attributes["swatchBackgroundColor"] ?? '';
$swatchActiveBackgroundColor = $attributes["swatchActiveBackgroundColor"] ?? '';
$swatchBorderColor = $attributes["swatchBorderColor"] ?? '';
$swatchActiveBorderColor = $attributes["swatchActiveBorderColor"] ?? '';
$swatchBorderWidth = $attributes["swatchBorderWidth"] ?? 0;
$swatchAlignment = $attributes["swatchAlignment"] ?? 'left';

// Get the Star settings
$ratingBackgroundColor = $attributes["ratingBackgroundColor"] ?? '';
$ratingColor = $attributes["ratingColor"] ?? '';
$ratingActiveColor = $attributes["ratingActiveColor"] ?? '';

// Get the Taxonomy settings
$filterTaxonomyCatCollapseIconFontSize = $attributes["filterTaxonomyCatCollapseIconFontSize"] ?? 0;
$filterTaxonomyCatCollapseIconColor = $attributes["filterTaxonomyCatCollapseIconColor"] ?? '';

// Get the style Sizing settings
$fpis_sizing = $attributes['filterPostsItemSizing'] ?? [];
// Use normalization function to prevent double "px" issues
$fpis_width = !empty($fpis_sizing['Width']) ? daf_normalize_spacing_value($fpis_sizing['Width'], '') : '';
$fpis_maxWidth = !empty($fpis_sizing['MaxWidth']) ? daf_normalize_spacing_value($fpis_sizing['MaxWidth'], '') : '';
$fpis_height = !empty($fpis_sizing['Height']) ? daf_normalize_spacing_value($fpis_sizing['Height'], '') : '';
$fpis_minHeight = !empty($fpis_sizing['MinHeight']) ? daf_normalize_spacing_value($fpis_sizing['MinHeight'], '') : '';
$fpis_maxHeight = !empty($fpis_sizing['MaxHeight']) ? daf_normalize_spacing_value($fpis_sizing['MaxHeight'], '') : '';
$fpis_align = $fpis_sizing['Align'] ?? '';
$text_align = !empty($fpis_align) ? esc_attr($fpis_align) : (!empty($text_align) ? esc_attr($text_align) : '');

// Get the style Spacing settings
$filterPostsItemSpacing = $attributes['filterPostsItemSpacing'] ?? [];
$fpis_margin = $filterPostsItemSpacing['margin'] ?? [];
$fpis_padding = $filterPostsItemSpacing['padding'] ?? [];

$fpis_top_margin    = daf_normalize_spacing_value($fpis_margin['top'] ?? null, '0');
$fpis_bottom_margin = daf_normalize_spacing_value($fpis_margin['bottom'] ?? null, '0');

// Handle right/left margins with alignment fallback
$fpis_right_margin_raw = daf_normalize_spacing_value($fpis_margin['right'] ?? null, null);
$fpis_right_margin  = ($fpis_right_margin_raw !== null && $fpis_right_margin_raw !== '0') ? $fpis_right_margin_raw :
                    ($fpis_align === 'left'   ? 'auto' :
                     ($fpis_align === 'right' ? '0' :
                     ($fpis_align === 'center' ? 'auto' : 'auto')));

$fpis_left_margin_raw = daf_normalize_spacing_value($fpis_margin['left'] ?? null, null);
$fpis_left_margin   = ($fpis_left_margin_raw !== null && $fpis_left_margin_raw !== '0') ? $fpis_left_margin_raw :
                    ($fpis_align === 'left'   ? '0' :
                     ($fpis_align === 'right' ? 'auto' :
                     ($fpis_align === 'center' ? 'auto' : '0')));

// Padding
$fpis_top_padding    = daf_normalize_spacing_value($fpis_padding['top'] ?? null, '0');
$fpis_right_padding  = daf_normalize_spacing_value($fpis_padding['right'] ?? null, '0');
$fpis_bottom_padding = daf_normalize_spacing_value($fpis_padding['bottom'] ?? null, '0');
$fpis_left_padding   = daf_normalize_spacing_value($fpis_padding['left'] ?? null, '0');

// Get the style Border settings
$filterPostsItemBorder = $attributes['filterPostsItemBorder'];

// Get the style Box Shadow settings
$filterPostsItemBoxShadowType = isset( $attributes['filterPostsItemBoxShadowType'] ) ? esc_attr( $attributes['filterPostsItemBoxShadowType'] ) : 'none';
$filterPostsItemBoxShadowPosition = isset( $attributes['filterPostsItemBoxShadowPosition'] ) ? esc_attr( $attributes['filterPostsItemBoxShadowPosition'] ) : 'outerShadow';
$filterPostsItemBoxShadowH = isset( $attributes['filterPostsItemBoxShadowH'] ) && trim( $attributes['filterPostsItemBoxShadowH'] ) !== '' ? esc_attr( $attributes['filterPostsItemBoxShadowH'] ) : '0em';
$filterPostsItemBoxShadowV = isset( $attributes['filterPostsItemBoxShadowV'] ) && trim( $attributes['filterPostsItemBoxShadowV'] ) !== '' ? esc_attr( $attributes['filterPostsItemBoxShadowV'] ) : '0em';
$filterPostsItemBoxShadowBlur = isset( $attributes['filterPostsItemBoxShadowBlur'] ) && trim( $attributes['filterPostsItemBoxShadowBlur'] ) !== '' ? esc_attr( $attributes['filterPostsItemBoxShadowBlur'] ) : '0.3em';
$filterPostsItemBoxShadowSpread = isset( $attributes['filterPostsItemBoxShadowSpread'] ) && trim( $attributes['filterPostsItemBoxShadowSpread'] ) !== '' ? esc_attr( $attributes['filterPostsItemBoxShadowSpread'] ) : '0';
$filterPostsItemBoxShadowColor = isset( $attributes['filterPostsItemBoxShadowColor'] ) && trim( $attributes['filterPostsItemBoxShadowColor'] ) !== '' ? esc_attr( $attributes['filterPostsItemBoxShadowColor'] ) : '#000000';

/* Require Variable for Gutenberg */
$taxonomySettings["termOrder"]["desktop"]["value"] = $attributes["termOrder"] ?? 'name';
$taxonomySettings["catDisplay"]["desktop"]["value"] = $attributes["filterTaxonomyType"] ?? 'all_cat_sub';
$taxonomySettings["catDisplay"]["desktop"]["value"] = apply_filters('daf_filter_posts_item_render_taxonomy_filter_type', validate_fpi_render_taxonomy_filter_type($taxonomySettings["catDisplay"]["desktop"]["value"]), $taxonomySettings["catDisplay"]["desktop"]["value"]);
$taxonomySettings["catParentTerm"]["desktop"]["value"] = trim($attributes["filterTaxonomyParentTerm"] ?? '') ?: '';
$taxonomySettings["catParentTerm"]["desktop"]["value"] = apply_filters('daf_filter_posts_item_render_taxonomy_parent_term','', $taxonomySettings["catParentTerm"]["desktop"]["value"]);
$taxonomySettings["collapsibleCategories"]["desktop"]["value"] = $attributes['filterTaxonomyCollapsibleCategories'] ? 'on' : 'off';
$taxonomySettings["collapsibleCategories"]["desktop"]["value"] = apply_filters('daf_filter_posts_item_render_taxonomy_collapsible_categories','off', $taxonomySettings["collapsibleCategories"]["desktop"]["value"]);
$taxonomySettings["subCatIndent"]["desktop"]["value"] = $attributes["filterTaxonomySubCatIndent"] ?? 20;
$taxonomySettings["subCatPrefix"]["desktop"]["value"] = trim($attributes["filterTaxonomySubCatPrefix"] ?? '') ?: '--';
$taxonomySettings["disableParentFilter"]["desktop"]["value"] = $attributes['filterTaxonomyDisableParentFilter'] ? 'on' : 'off';
$selectSettings["enableSelect2"]["desktop"]["value"] = $attributes["selectEnableSelect2"] ? 'on' : 'off';
$selectSettings["selectDisplayMode"]["desktop"]["value"] = ( ! empty( $attributes['selectDisplayMode'] ) && 'multiselect' === $attributes['selectDisplayMode'] ) ? 'multiselect' : 'single';
$radioSettings["diviStyle"]["desktop"]["value"] = $attributes["radioDiviStyle"] ?? 'radio';
$taxonomySettings["subCatEnableAll"]["desktop"]["value"] = $attributes["filterTaxonomySubCatEnableAll"] ? 'on' : 'off';
$swatchSettings = [];
$swatchSettings["enableName"]["desktop"]["value"] = $attributes["swatchEnableName"] ? 'on' : 'off';
$swatchSettings["acfName"]["desktop"]["value"] = $attributes["swatchAcfName"] ?? 'radio';
$swatchSettings["source"]["desktop"]["value"] = $attributes["swatchSource"] ?? 'woo';
$swatchSettings["allImage"]["desktop"]["value"] = $attributes["swatchAllImage"] ?? '';
$taxonomySettings["taxonomy"]["desktop"]["value"] = $attributes["filterTaxonomy"] ?? '';
$rangeSettings["fromNumber"]["desktop"]["value"] = trim($attributes["rangeFromNumber"] ?? '') ?: 0;
$rangeSettings["toNumber"]["desktop"]["value"] = trim($attributes["rangeToNumber"] ?? '') ?: 100;
$rangeSettings["hideMinMaxLabels"]["desktop"]["value"] = $attributes["rangeHideMinMaxLabels"] ? 'on' : 'off';
$rangeSettings["hideFromToLabels"]["desktop"]["value"] = $attributes["rangeHideFromToLabels"] ? 'on' : 'off';
$rangeSettings["prettify"]["desktop"]["value"] = $attributes["rangePrettify"] ? 'on' : 'off';
$rangeSettings["type"]["desktop"]["value"] = $attributes["rangeType"] ?? 'none';
$rangeSettings["step"]["desktop"]["value"] = $attributes["rangeStep"] ?? 1;
$rangeSettings["appearance"]["desktop"]["value"] = $attributes["rangeAppearance"] ?? 'flat';
$rangeSettings["appearance"]["desktop"]["value"] = apply_filters('daf_filter_posts_item_render_range_appearance', 'flat', $rangeSettings["appearance"]["desktop"]["value"]);
$rangeSettings["primaryColor"]["desktop"]["value"] = $attributes["rangePrimaryColor"] ?? '#009688';
$rangeSettings["secondaryColor"]["desktop"]["value"] = $attributes["rangeSecondaryColor"] ?? '#e9e9e9';
$rangeSettings["breakpointer"]["desktop"]["value"] = trim($attributes["rangeBreakPointer"] ?? '') ?: '';
$rangeSettings["customValues"]["desktop"]["value"] = trim($attributes["rangeCustomValues"] ?? '') ?: '0, 10, 100, 1000, 10000, 100000, 1000000';
$rangeSettings["values"]["desktop"]["value"] = $attributes["rangeValueSource"] ?? 'default';
$rangeSettings["values"]["desktop"]["value"] = apply_filters('daf_filter_posts_item_render_range_values', validate_fpi_render_range_value_source($rangeSettings["values"]["desktop"]["value"]), $rangeSettings["values"]["desktop"]["value"]);
$dateSettings["single"]["desktop"]["value"] = $attributes["dateSingle"] ? 'on' : 'off';
$dateSettings["format"]["desktop"]["value"] = trim($attributes["dateFormat"] ?? '') ?: 'MM/DD/YYYY';
$dateSettings["placeholder"]["desktop"]["value"] = trim($attributes["datePlaceholder"] ?? '') ?: 'Pick a date or date range';
$dateSettings["disable"]["desktop"]["value"] = $attributes["dateDisable"] ?? 'none';
$dateSettings["locale"]["desktop"]["value"] = $attributes["dateLocale"] ?? 'en-GB';
$acfSettings["name"]["desktop"]["value"] = $attributes["filterAcf"] ?? 'none';
$acfSettings["trueText"]["desktop"]["value"] = trim($attributes["filterAcfTrueText"] ?? '') ?: 'Yes';
$acfSettings["falseText"]["desktop"]["value"] = trim($attributes["filterAcfFalseText"] ?? '') ?: 'No';
$acfSettings["acfDatabaseQueryEnable"]["desktop"]["value"] = $attributes["filterAcfDatabaseQueryEnable"] ? 'on' : 'off';
$acfSettings["acfDatabaseTableMap"]["desktop"]["value"] = $attributes["filterAcfDatabaseTableMap"] ?? 'none';
$acfSettings["acfTableColumnMap"]["desktop"]["value"] = $attributes["filterAcfTableColumnMap"] ?? 'none';

$postTypes = [];
if (!empty($attributes['filterPostTypes'])) {
    // Ensure it's an array if passed as a string
    $selectedPostTypes = is_array($attributes['filterPostTypes'])
        ? $attributes['filterPostTypes']
        : [$attributes['filterPostTypes']];

    foreach ($selectedPostTypes as $postType) {
        $postTypes[] = [
            'value' => $postType,
            'dragID' => wp_generate_uuid4(), // generates a unique ID
        ];
    }
}
$postTypeSettings["postTypes"]["desktop"]["value"] = $postTypes;
$productAttributeSettings["swatches"]["desktop"]["value"] = $attributes["swatches"] ? 'on' : 'off';
$productAttributeSettings["attribute"]["desktop"]["value"] = $attributes["filterProductAttribute"] ?? 'none';
$priceSettings["maxPrice"]["desktop"]["value"] = $attributes["maxPrice"] ?? 'store';
$priceSettings["minPrice"]["desktop"]["value"] = $attributes["minPrice"] ?? 'store';
$filter_value = trim($attributes["filterCustomMeta"] ?? '') ?: '';
$customMetaSettings = [];
$customMetaSettings["name"]["desktop"]["value"] = $filter_value;
$taxonomySettings["subCatIdentification"]["desktop"]["value"] = $attributes["filterTaxonomySubCategoryIdentification"] ?? 'prefix';

$sectionStyle = '';
$sectionStyleVideo = '';
$videoSources = [];

$add_style = function ( &$style, $property, $value ) {
    if ( $value !== '' ) {
        $style .= "{$property}: {$value}; ";
    }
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

$fieldsFontStyles_font_css = '';
if ( ! empty( $fieldsFontStyles['italic'] ) ) {
    $fieldsFontStyles_font_css .= 'font-style: italic;';
}
if ( ! empty( $fieldsFontStyles['uppercase'] ) ) {
    $fieldsFontStyles_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $fieldsFontStyles['capitalize'] ) ) {
    $fieldsFontStyles_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $fieldsFontStyles['underline'] ) ) {
    $fieldsFontStyles_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $fieldsFontStyles['strikethrough'] ) ) {
    $fieldsFontStyles_font_css .= 'text-decoration: line-through;';
}

$filterCountFontStyles_font_css = '';
if ( ! empty( $filterCountFontStyles['italic'] ) ) {
    $filterCountFontStyles_font_css .= 'font-style: italic;';
}
if ( ! empty( $filterCountFontStyles['uppercase'] ) ) {
    $filterCountFontStyles_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $filterCountFontStyles['capitalize'] ) ) {
    $filterCountFontStyles_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $filterCountFontStyles['underline'] ) ) {
    $filterCountFontStyles_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $filterCountFontStyles['strikethrough'] ) ) {
    $filterCountFontStyles_font_css .= 'text-decoration: line-through;';
}

$rangePrimaryFontStyles_font_css = '';
if ( ! empty( $rangePrimaryFontStyles['italic'] ) ) {
    $rangePrimaryFontStyles_font_css .= 'font-style: italic;';
}
if ( ! empty( $rangePrimaryFontStyles['uppercase'] ) ) {
    $rangePrimaryFontStyles_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $rangePrimaryFontStyles['capitalize'] ) ) {
    $rangePrimaryFontStyles_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $rangePrimaryFontStyles['underline'] ) ) {
    $rangePrimaryFontStyles_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $rangePrimaryFontStyles['strikethrough'] ) ) {
    $rangePrimaryFontStyles_font_css .= 'text-decoration: line-through;';
}

$rangeSecondaryFontStyles_font_css = '';
if ( ! empty( $rangeSecondaryFontStyles['italic'] ) ) {
    $rangeSecondaryFontStyles_font_css .= 'font-style: italic;';
}
if ( ! empty( $rangeSecondaryFontStyles['uppercase'] ) ) {
    $rangeSecondaryFontStyles_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $rangeSecondaryFontStyles['capitalize'] ) ) {
    $rangeSecondaryFontStyles_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $rangeSecondaryFontStyles['underline'] ) ) {
    $rangeSecondaryFontStyles_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $rangeSecondaryFontStyles['strikethrough'] ) ) {
    $rangeSecondaryFontStyles_font_css .= 'text-decoration: line-through;';
}

$radioFontStyles_font_css = '';
if ( ! empty( $radioFontStyles['italic'] ) ) {
    $radioFontStyles_font_css .= 'font-style: italic;';
}
if ( ! empty( $radioFontStyles['uppercase'] ) ) {
    $radioFontStyles_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $radioFontStyles['capitalize'] ) ) {
    $radioFontStyles_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $radioFontStyles['underline'] ) ) {
    $radioFontStyles_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $radioFontStyles['strikethrough'] ) ) {
    $radioFontStyles_font_css .= 'text-decoration: line-through;';
}

$radioCheckedFontStyles_font_css = '';
if ( ! empty( $radioCheckedFontStyles['italic'] ) ) {
    $radioCheckedFontStyles_font_css .= 'font-style: italic;';
}
if ( ! empty( $radioCheckedFontStyles['uppercase'] ) ) {
    $radioCheckedFontStyles_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $radioCheckedFontStyles['capitalize'] ) ) {
    $radioCheckedFontStyles_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $radioCheckedFontStyles['underline'] ) ) {
    $radioCheckedFontStyles_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $radioCheckedFontStyles['strikethrough'] ) ) {
    $radioCheckedFontStyles_font_css .= 'text-decoration: line-through;';
}

/* End of getting variables */

if ( function_exists( 'de_daf_wpml_register_and_translate' ) && class_exists( 'DE_DAF_WPML_String_Keys' ) ) {
	$daf_fpi_ctx = 'Divi Ajax Filter - Filter Posts Item';
	$daf_fpi_n   = function ( $suffix ) use ( $daf_gb_wpml_post_id, $block_id ) {
		return DE_DAF_WPML_String_Keys::name( 'gb-filter-posts-item', $daf_gb_wpml_post_id, $block_id, $suffix );
	};
	if ( '' !== trim( (string) $custom_label ) ) {
		$custom_label = de_daf_wpml_register_and_translate( $daf_fpi_ctx, $daf_fpi_n( 'customLabel' ), $custom_label );
	}
	if ( '' !== trim( (string) $field_title ) ) {
		$field_title = de_daf_wpml_register_and_translate( $daf_fpi_ctx, $daf_fpi_n( 'conditionalTitle' ), $field_title );
	}
	if ( '' !== trim( (string) $search_placeholder ) ) {
		$search_placeholder = de_daf_wpml_register_and_translate( $daf_fpi_ctx, $daf_fpi_n( 'searchPlaceholder' ), $search_placeholder );
	}
	if ( '' !== trim( (string) $select_placeholder ) ) {
		$select_placeholder = de_daf_wpml_register_and_translate( $daf_fpi_ctx, $daf_fpi_n( 'selectFirstOptionText' ), $select_placeholder );
	}
	if ( '' !== trim( (string) $range_prefix ) ) {
		$range_prefix = de_daf_wpml_register_and_translate( $daf_fpi_ctx, $daf_fpi_n( 'rangePrefixText' ), $range_prefix );
	}
	if ( '' !== trim( (string) $range_postfix ) ) {
		$range_postfix = de_daf_wpml_register_and_translate( $daf_fpi_ctx, $daf_fpi_n( 'rangeSuffixText' ), $range_postfix );
	}
	if ( '' !== trim( (string) $range_prettify_separator ) ) {
		$range_prettify_separator = de_daf_wpml_register_and_translate( $daf_fpi_ctx, $daf_fpi_n( 'rangePrettifySeparator' ), $range_prettify_separator );
	}
	$radio_all_text = de_daf_wpml_register_and_translate( $daf_fpi_ctx, $daf_fpi_n( 'radioAllLabel' ), $radio_all_text );
	$filter_limit_show_more_text = de_daf_wpml_register_and_translate( $daf_fpi_ctx, $daf_fpi_n( 'radioMoreText' ), $filter_limit_show_more_text );
	$filter_limit_show_less_text = de_daf_wpml_register_and_translate( $daf_fpi_ctx, $daf_fpi_n( 'radioLessText' ), $filter_limit_show_less_text );
	if ( '' !== trim( (string) $cat_sub_prefix ) ) {
		$cat_sub_prefix = de_daf_wpml_register_and_translate( $daf_fpi_ctx, $daf_fpi_n( 'filterTaxonomySubCatPrefix' ), $cat_sub_prefix );
	}
	if ( '' !== trim( (string) $acfMapDropdownValues ) ) {
		$acfMapDropdownValues = de_daf_wpml_register_and_translate( $daf_fpi_ctx, $daf_fpi_n( 'filterAcfMapDropdownValues' ), $acfMapDropdownValues );
	}
	if ( '' !== trim( (string) $acfMapRadiusPlaceholder ) ) {
		$acfMapRadiusPlaceholder = de_daf_wpml_register_and_translate( $daf_fpi_ctx, $daf_fpi_n( 'filterAcfMapRadiusPlaceholder' ), $acfMapRadiusPlaceholder );
	}
	$dp = trim( (string) ( $dateSettings['placeholder']['desktop']['value'] ?? '' ) );
	if ( '' !== $dp ) {
		$dateSettings['placeholder']['desktop']['value'] = de_daf_wpml_register_and_translate( $daf_fpi_ctx, $daf_fpi_n( 'datePlaceholder' ), $dp );
	}
	$acf_true_raw  = trim( (string) ( $acfSettings['trueText']['desktop']['value'] ?? '' ) ) ?: 'Yes';
	$acf_false_raw = trim( (string) ( $acfSettings['falseText']['desktop']['value'] ?? '' ) ) ?: 'No';
	$acfSettings['trueText']['desktop']['value']  = de_daf_wpml_register_and_translate( $daf_fpi_ctx, $daf_fpi_n( 'filterAcfTrueText' ), $acf_true_raw );
	$acfSettings['falseText']['desktop']['value'] = de_daf_wpml_register_and_translate( $daf_fpi_ctx, $daf_fpi_n( 'filterAcfFalseText' ), $acf_false_raw );
}

if ($radio_show_empty == 'off' || $hide_empty_on_load_only == 'on') {
	$radio_show_count = 'on';
}

if ($radio_show_empty == "off") {
	$cat_tag_hide_empty_dis = true;
}
else {
	$cat_tag_hide_empty_dis = false;
}

if ($sub_cat_indent_prefix !== 'prefix') {
	$cat_sub_prefix = '';
}
$taxonomySettings['subCatPrefix']['desktop']['value'] = $cat_sub_prefix;

global $divi_filter_removed_param;

if ( !empty($divi_filter_removed_param) ) {
	foreach ($divi_filter_removed_param as $key => $value ) {
		$_GET[$key] = $value;
	}
}

$divi_filter_removed_param = array();

$exclude_option = str_replace( ' ', '', $exclude_option );
$exclude_option_array = ($exclude_option != '') ? explode(',', $exclude_option) : array();
$exclude_option_array = array_map('trim', $exclude_option_array);
$exclude_option_array = array_filter($exclude_option_array);

$include_option = str_replace( ' ', '', $include_option );
$include_option_array = ($include_option != '') ? explode(',', $include_option) : array();
$include_option_array = array_map('trim', $include_option_array);
$include_option_array = array_filter($include_option_array);

$num = wp_rand(100000, 999999);
$css_class = "filter_posts_item_". esc_attr( $num );
if ($range_hide_min_max == "off") {
	$range_hide_min_max = "false";
}
else {
	$range_hide_min_max = "true";
}

if ($range_hide_from_to == "off") {
	$range_hide_from_to = "false";
}
else {
	$range_hide_from_to = "true";
}

if ($range_prettify_enabled == "off") {
	$range_prettify_enabled = "false";
}
else {
	$range_prettify_enabled = "true";
}

if ($show_label == "off") {
	$label_css = "divi-hide";
}
else {
	$label_css = "";
}

if ($acf_filter_width == "et_pb_column_4_4") {
	$acf_filter_width_num = "100";
}
else if ($acf_filter_width == "et_pb_column_3_4") {
	$acf_filter_width_num = "75";
}
else if ($acf_filter_width == "et_pb_column_2_3") {
	$acf_filter_width_num = "60";
}
else if ($acf_filter_width == "et_pb_column_1_2") {
	$acf_filter_width_num = "50";
}
else if ($acf_filter_width == "et_pb_column_1_3") {
	$acf_filter_width_num = "40";
}
else if ($acf_filter_width == "et_pb_column_1_4") {
	$acf_filter_width_num = "25";
}
else {
	
}

/* Conditional Settings */
$conditional_settings_output_value = apply_filters('daf_filter_posts_item_conditional', array(
		'conditional_logic_attr'     => '',
		'conditional_display'  => '',
	), 
	$conditional_logic,
	$conditional_logic_rules,
	$conditional_logic_relation
);

$conditional_logic_attr = $conditional_settings_output_value['conditional_logic_attr'];
$conditional_display    = $conditional_settings_output_value['conditional_display'];

/* End of Conditional Settings */

$class_string = daf_filterpostsitem_classnames($attributes);

ob_start();

global $wp_query, $wpdb;
$field_id = strtolower($field_id);

$daf_fpi_post_for_wpml = ( isset( $daf_gb_wpml_post_id ) && (int) $daf_gb_wpml_post_id > 0 ) ? (int) $daf_gb_wpml_post_id : null;
$daf_fpi_field_seg     = ( '' !== trim( (string) $field_id ) ) ? sanitize_key( (string) $field_id ) : 'item';

$data_attribs = '';

if ( $filter_post_type == 'category' || $filter_post_type == 'taxonomy' ) {
	if ( $cat_tag_hide_empty_dis == true ) {
		$data_hide_empty = 'data-hide-empty="true"';
	} else {
		$data_hide_empty = 'data-hide-empty="false"';
	}

	$data_attribs = ' data-child-mode="'. esc_attr($cat_show_only_children).'" ' . $data_hide_empty .'" data-sub-prefix="' . esc_attr($cat_sub_prefix) . '" data-show-available="'. esc_attr($only_show_avail) .'" data-field-type="' . esc_attr($acf_filter_type) . '"';
	if ( $acf_filter_type == 'select') {
		$data_attribs .= ' data-select-placeholder="'. esc_attr($select_placeholder) .'"';
	}else{
		$data_attribs .= ' data-radio-select="'. esc_attr($radio_select) . '" data-radio-all-hide="'. esc_attr( $radio_all_hide ). '" data-radio-style="'. esc_attr($radio_style).'" data-radio-all-text="'.esc_attr($radio_all_text).'"';
	}
}

if ( $radio_select == 'checkbox' && $filter_condition == 'and' ) {
	$filter_condition = 'and';
}
else {
	$filter_condition = 'or';
}

$deselect_parent_attr = ( $radio_select == 'checkbox' && $deselect_parent_on_child == 'on' ) ? 'on' : 'off';

if ( $categorizing_post_object == 'on' && $categorizing_taxonomy != 'none' && $all_for_taxonomy_categorizing == 'on' ) {
	$data_attribs .= ' data-categorizing-taxonomy="' . esc_attr($categorizing_taxonomy) . '"';
}

$should_limit_height = (
	apply_filters('daf_filter_posts_item_render_filter_limit_condition', false, $filter_limit)
	&& $acf_filter_type === 'radio'
	&& $radio_style !== 'select'
);

if ( $should_limit_height ) {
	$filter_limit_height = $filter_limit_height;
	$filter_limit_class = 'limit_filter_cont ';
}
else {
	$filter_limit_height = $filter_limit_class = "";
}

// Add scripts based on modules added.
if ($acf_filter_type == 'number_range' || $filter_post_type == "productprice" || $filter_post_type == "productweight") {
	if ( !wp_script_is( 'divi-filter-rangeSlider-js') ) {
		wp_enqueue_script( 'divi-filter-rangeSlider-js');
		wp_enqueue_style( 'divi-filter-rangeSlider-css');
	}
}

if ($acf_filter_type == 'date_range') {
	if ( !wp_script_is( 'divi-filter-moment-js') ) {
		wp_enqueue_script( 'divi-filter-moment-js' );
	}

	if ( !wp_script_is( 'divi-filter-daterange-js') ) {
		wp_enqueue_script( 'divi-filter-daterange-js' );
		wp_enqueue_style( 'divi-filter-daterange-css' );
	}
}

if ($select2 == "on") {
	if ( !wp_script_is( 'divi-filter-select2-js') ) {
		wp_enqueue_script('divi-filter-select2-js');
		wp_enqueue_style('divi-filter-select2-css');
	}
}

$daf_style = '';

// Normalize margins for all filter field containers to ensure consistent spacing
// This fixes the issue where some filters use <p> tags and others use <div> tags
// $daf_style .= "#{$block_id} .et_pb_contact_field.divi-filter-item,
// #{$block_id} .et_pb_contact_field_options_list.divi-filter-item,
// #{$block_id} p.et_pb_contact_field,
// #{$block_id} div.et_pb_contact_field,
// #{$block_id} .et_pb_contact_field_p,
// #{$block_id} p.et_pb_contact_field_p {
//     margin-top: 0 !important;
//     margin-bottom: 0 !important;
// }";

if ( $radio_inline ) {
	$daf_style .= "
		#{$block_id}.inline_checkboxes .radio-image-swatch-cont, #{$block_id}.inline_checkboxes .et_pb_contact_field_radio{
			margin-right: {$radio_spacing_h}px !important;
			margin-bottom: {$radio_spacing_v}px !important;
		}
	";
}

$daf_style .= "#{$block_id}{";
	if($backgroundType == 'video'){
		$daf_style .= "position: relative;";
	}

	if(!empty($text_align)){
        $daf_style .= "text-align: {$text_align};";
    }

	if(!empty($text_shadow) && $text_shadow != 'none'){
		$daf_style .= "text-shadow: {$text_shadow};";
	}

	if ($fpis_width){
        $daf_style .= "width: {$fpis_width};";
    }

    if ($fpis_maxWidth){
        $daf_style .= "max-width: {$fpis_maxWidth};";
    }

    if ($fpis_height){
        $daf_style .= "height: {$fpis_height};";
    }

    // Only output min-height if value is not empty and contains a valid number
    if (!empty($fpis_minHeight) && trim($fpis_minHeight) !== '' && preg_match('/\d/', $fpis_minHeight)) {
        $daf_style .= "min-height: {$fpis_minHeight};";
    }

    // Only output max-height if value is not empty and contains a valid number
    if (!empty($fpis_maxHeight) && trim($fpis_maxHeight) !== '' && preg_match('/\d/', $fpis_maxHeight)) {
        $daf_style .= "max-height: {$fpis_maxHeight};";
    }

	// Always output padding and margin (values are normalized to valid CSS)
	$daf_style .= "padding: {$fpis_top_padding} {$fpis_right_padding} {$fpis_bottom_padding} {$fpis_left_padding};";
	$daf_style .= "margin: {$fpis_top_margin} {$fpis_right_margin} {$fpis_bottom_margin} {$fpis_left_margin};";

	// Border radius using helper function
	$daf_style .= daf_build_border_radius_css( $filterPostsItemBorder['radius'] ?? array() );

	// Border using helper function (only if width is not 0)
	$fpis_border = $filterPostsItemBorder ?? array();
	if ( ! empty( $fpis_border['width'] ) && $fpis_border['width'] != 0 ) {
		$daf_style .= daf_build_border_css( $fpis_border );
	}

	if ( $filterPostsItemBoxShadowType !== 'none' ) {
        $boxShadowInset = $filterPostsItemBoxShadowPosition === 'innerShadow' ? 'inset ' : '';
        $boxShadow = sprintf(
            '%s%s %s %s %s %s;',
            $boxShadowInset,
            esc_attr( $filterPostsItemBoxShadowH ),
            esc_attr( $filterPostsItemBoxShadowV ),
            esc_attr( $filterPostsItemBoxShadowBlur ),
            esc_attr( $filterPostsItemBoxShadowSpread ),
            esc_attr( $filterPostsItemBoxShadowColor )
        );
        $daf_style .= "box-shadow: {$boxShadow};";
    }

$daf_style .= "}";

if(!empty($text_align)){
	$daf_style .= "#{$block_id} >*, #{$block_id} legend.et_pb_contact_field_options_title, #{$block_id} .de_ajax_filter_filter_posts_item, #{$block_id} .de_ajax_filter_filter_posts_item .divi-filter-item{";
		$daf_style .= "text-align: {$text_align} !important;";
	$daf_style .= "}";
	
	if($text_align == 'left'){
        $daf_style .= "#{$block_id} .et_pb_button { ";
            $daf_style .= "margin: 10px 10px 10px 0;";
        $daf_style .= "}";
    }
    else if($text_align == 'right'){
        $daf_style .= "#{$block_id} .et_pb_button { ";
            $daf_style .= "margin: 10px 10px 10px auto;";
        $daf_style .= "}";
    }
    else if($text_align == 'center'){
        $daf_style .= "#{$block_id} .et_pb_button { ";
            $daf_style .= "margin: 10px auto;";
        $daf_style .= "}";
    }
}

// if(!empty($text_shadow) && $text_shadow != 'none'){
//     $daf_style .= ".button_container .et_pb_button{ ";
//         $daf_style .= "text-shadow: {$text_shadow};";
//     $daf_style .= "}";
// }

$daf_style .= "#{$block_id} .divi-filter-item, #{$block_id} .divi-filter-item select, #{$block_id} .divi-filter-item input, #{$block_id} .divi-filter-item textarea, #{$block_id} .divi-filter-item input[type='checkbox'], #{$block_id} .divi-filter-item input[type='radio'] {";
	!empty($fieldBackgroundColor) ? $daf_style .= "background-color: {$fieldBackgroundColor} !important;" : '';
	!empty($fieldTextColor) ? $daf_style .= "color: {$fieldTextColor} !important;" : '';

    // Only output padding if value is not null and not empty
    if($fs_top_padding !== null && $fs_top_padding !== '' && trim($fs_top_padding) !== '') {
        $daf_style .= "padding-top: {$fs_top_padding} !important;";
    }
    if($fs_right_padding !== null && $fs_right_padding !== '' && trim($fs_right_padding) !== '') {
        $daf_style .= "padding-right: {$fs_right_padding} !important;";
    }
    if($fs_bottom_padding !== null && $fs_bottom_padding !== '' && trim($fs_bottom_padding) !== '') {
        $daf_style .= "padding-bottom: {$fs_bottom_padding} !important;";
    }
    if($fs_left_padding !== null && $fs_left_padding !== '' && trim($fs_left_padding) !== '') {
        $daf_style .= "padding-left: {$fs_left_padding} !important;";
    }

    // Only output margin if value is not null and not empty
    if($fs_top_margin !== null && $fs_top_margin !== '' && trim($fs_top_margin) !== '') {
        $daf_style .= "margin-top: {$fs_top_margin} !important;";
    }
    if($fs_right_margin !== null && $fs_right_margin !== '' && trim($fs_right_margin) !== '') {
        $daf_style .= "margin-right: {$fs_right_margin} !important;";
    }
    if($fs_bottom_margin !== null && $fs_bottom_margin !== '' && trim($fs_bottom_margin) !== '') {
        $daf_style .= "margin-bottom: {$fs_bottom_margin} !important;";
    }
    if($fs_left_margin !== null && $fs_left_margin !== '' && trim($fs_left_margin) !== '') {
        $daf_style .= "margin-left: {$fs_left_margin} !important;";
    }

	// Build fields font CSS using helper function
	$fields_font_css = daf_build_font_css( array(
		'font_styles_css' => $fieldsFontStyles_font_css ?? '',
		'text_align'      => $fieldsTextAlign ?? '',
		'text_color'      => $fieldsTextColor ?? '',
		'font_size'       => $fieldsFontSize ?? '',
		'font_weight'     => $fieldsFontWeight ?? '',
		'letter_spacing'  => $fieldsLetterSpacing ?? '',
		'line_height'     => $fieldsLineHeight ?? '',
	) );
	// Add !important suffix to each property for fields
	if ( ! empty( $fields_font_css ) ) {
		$fields_font_css = str_replace( ';', ' !important;', $fields_font_css );
	}
	$daf_style .= $fields_font_css;
	
	// Text shadow with !important
	$text_shadow_css = daf_build_text_shadow_css( 
		$fieldsTextShadowType ?? 'none',
		$fieldsTextShadowH ?? '0',
		$fieldsTextShadowV ?? '0',
		$fieldsTextShadowBlur ?? '0',
		$fieldsTextShadowColor ?? 'transparent'
	);
	if ( ! empty( $text_shadow_css ) ) {
		$text_shadow_css = str_replace( ';', ' !important;', $text_shadow_css );
		$daf_style .= $text_shadow_css;
	}
	$swatchAlignment == 'left' ? $daf_style .= "display:flex; justify-content: start;" : '';
	$swatchAlignment == 'center' ? $daf_style .= "display:flex; justify-content: center;" : '';
	$swatchAlignment == 'right' ? $daf_style .= "display:flex; justify-content: end;" : '';
$daf_style .= "}";

$daf_style .= "#{$block_id} .divi-filter-item:focus, #{$block_id} .divi-filter-item select:focus, #{$block_id} .divi-filter-item input:focus, #{$block_id} .divi-filter-item textarea:focus, #{$block_id} .divi-filter-item input[type='checkbox']:focus, #{$block_id} .divi-filter-item input[type='radio']:focus {";
	!empty($fieldFocusBackgroundColor) ? $daf_style .= "background-color: {$fieldFocusBackgroundColor} !important;" : '';
	!empty($fieldFocusTextColor) ? $daf_style .= "color: {$fieldFocusTextColor} !important;" : '';
$daf_style .= "}";

// Build filter count CSS using helper functions (standard Gutenberg way)
$daf_style .= "#{$block_id} .divi-filter-item span.et_pb_contact_field_radio .radio-count{";
	
	// Count distance (top position)
	if($filterCountDistanceTop != 0){
		$daf_style .= "top: {$filterCountDistanceTop}{$filterCountUnit};";
	}
	
	// Build font CSS using helper function
	$count_font_css = daf_build_font_css( array(
		'font_styles_css' => $filterCountFontStyles_font_css ?? '',
		'text_align'      => $filterCountTextAlign ?? '',
		'text_color'      => $filterCountTextColor ?? '',
		'font_size'       => $filterCountFontSize ?? '',
		'font_weight'     => $filterCountFontWeight ?? '',
		'letter_spacing'  => $filterCountLetterSpacing ?? '',
		'line_height'     => $filterCountLineHeight ?? '',
	) );
	$daf_style .= $count_font_css;
	
	// Text shadow using helper function
	$daf_style .= daf_build_text_shadow_css( 
		$filterCountTextShadowType ?? 'none',
		$filterCountTextShadowH ?? '0',
		$filterCountTextShadowV ?? '0',
		$filterCountTextShadowBlur ?? '0',
		$filterCountTextShadowColor ?? 'transparent'
	);
	
$daf_style .= "}";

if(!empty($radioBackgroundColor)){
	$daf_style .= "#{$block_id} .divi-radio-buttons .et_pb_contact_field_radio input+label, #{$block_id} .radio-choice-check.divi-radio-tick_box .checkmark, #{$block_id} .divi-radio-tick_box.radio-choice-radio .divi-checkboxmulti input ~ .checkmark, #{$block_id} .divi-radio-tick_box.radio-choice-radio .divi-checkboxsingle .checkmark{";
		$daf_style .= "background-color: {$radioBackgroundColor};";
	$daf_style .= "}";
}

if(!empty($radioCheckedBackgroundColor)){
	$daf_style .= "#{$block_id} .divi-radio-buttons .et_pb_contact_field_radio input:checked+label, #{$block_id} .divi-radio-tick_box.radio-choice-check input:checked ~ .checkmark, #{$block_id} .divi-radio-tick_box.radio-choice-radio .divi-checkboxsingle input:checked ~ .checkmark:after, #{$block_id} .divi-radio-tick_box.radio-choice-radio .divi-checkboxmulti input:checked ~ .checkmark, #{$block_id} .divi-radio-tick_box .divi-checkboxmulti input:checked ~ .checkmark{";
		$daf_style .= "background-color: {$radioCheckedBackgroundColor};";
	$daf_style .= "}";
}

if(!empty($inputCheckedTickColor)){
    if($radio_select == 'checkbox'){
        $daf_style .= "#{$block_id} .divi-radio-tick_box .checkmark:after{";
            $daf_style .= "border-color: {$inputCheckedTickColor};";
        $daf_style .= "}";
    }

    if($radio_select == 'radio'){
        $daf_style .= "#{$block_id} .divi-radio-tick_box.radio-choice-radio .divi-checkboxsingle input:checked ~ .checkmark:after{";
            $daf_style .= "background-color: {$inputCheckedTickColor};";
        $daf_style .= "}";
    }
}

if($radioIconSize != 0 || $radioIconPositionTop != 0 || $radioIconPositionRight != 0){

	$daf_style = apply_filters('daf_filter_posts_item_style', $daf_style, $block_id, $radioIconSize, $radioIconPositionTop, $radioIconPositionRight);
}

// Build radio label CSS using helper functions (standard Gutenberg way)
$daf_style .= "#{$block_id} .et_pb_contact_field_radio label{";
	
	// Build font CSS using helper function
	$font_css = daf_build_font_css( array(
		'font_styles_css' => $radioFontStyles_font_css ?? '',
		'text_align'      => $radioTextAlign ?? '',
		'text_color'      => $radioTextColor ?? '',
		'font_size'       => $radioFontSize ?? '',
		'font_weight'     => $radioFontWeight ?? '',
		'letter_spacing'  => $radioLetterSpacing ?? '',
		'line_height'     => $radioLineHeight ?? '',
	) );
	$daf_style .= $font_css;
	
	// Layout properties
	$daf_style .= "display: inline-flex;";
	$daf_style .= "align-items: center;";
	$daf_style .= "vertical-align: middle;";
	
	// Border radius using helper function
	$daf_style .= daf_build_border_radius_css( $radioButtonBorder['radius'] ?? array() );
	
	// Border using helper function
	$daf_style .= daf_build_border_css( $radioButtonBorder ?? array() );
	
	// Text shadow using helper function
	$daf_style .= daf_build_text_shadow_css( 
		$radioTextShadowType ?? 'none',
		$radioTextShadowH ?? '0',
		$radioTextShadowV ?? '0',
		$radioTextShadowBlur ?? '0',
		$radioTextShadowColor ?? 'transparent'
	);
	
$daf_style .= "}";


// Build range primary CSS using helper functions (standard Gutenberg way)
$daf_style .= "#{$block_id} .irs-from, #{$block_id} .irs-to{";
	
	// Build font CSS using helper function
	$range_primary_font_css = daf_build_font_css( array(
		'font_styles_css' => $rangePrimaryFontStyles_font_css ?? '',
		'text_align'      => $rangePrimaryTextAlign ?? '',
		'text_color'      => $rangePrimaryTextColor ?? '',
		'font_size'       => $rangePrimaryFontSize ?? '',
		'font_weight'     => $rangePrimaryFontWeight ?? '',
		'letter_spacing'  => $rangePrimaryLetterSpacing ?? '',
		'line_height'     => $rangePrimaryLineHeight ?? '',
	) );
	$daf_style .= $range_primary_font_css;
	
	// Text shadow using helper function
	$daf_style .= daf_build_text_shadow_css( 
		$rangePrimaryTextShadowType ?? 'none',
		$rangePrimaryTextShadowH ?? '0',
		$rangePrimaryTextShadowV ?? '0',
		$rangePrimaryTextShadowBlur ?? '0',
		$rangePrimaryTextShadowColor ?? 'transparent'
	);
	
$daf_style .= "}";

// Build range secondary CSS using helper functions (standard Gutenberg way)
$daf_style .= " #{$block_id} .irs-min, #{$block_id} .irs-max{";
	
	// Build font CSS using helper function
	$range_secondary_font_css = daf_build_font_css( array(
		'font_styles_css' => $rangeSecondaryFontStyles_font_css ?? '',
		'text_align'      => $rangeSecondaryTextAlign ?? '',
		'text_color'      => $rangeSecondaryTextColor ?? '',
		'font_size'       => $rangeSecondaryFontSize ?? '',
		'font_weight'     => $rangeSecondaryFontWeight ?? '',
		'letter_spacing'  => $rangeSecondaryLetterSpacing ?? '',
		'line_height'     => $rangeSecondaryLineHeight ?? '',
	) );
	$daf_style .= $range_secondary_font_css;
	
	// Text shadow using helper function
	$daf_style .= daf_build_text_shadow_css( 
		$rangeSecondaryTextShadowType ?? 'none',
		$rangeSecondaryTextShadowH ?? '0',
		$rangeSecondaryTextShadowV ?? '0',
		$rangeSecondaryTextShadowBlur ?? '0',
		$rangeSecondaryTextShadowColor ?? 'transparent'
	);
	
$daf_style .= "}";

// Build radio checked label CSS using helper functions (standard Gutenberg way)
$daf_style .= "#{$block_id} .et_pb_contact_field_radio input:checked ~ label{";
	
	// Build font CSS using helper function
	$radio_checked_font_css = daf_build_font_css( array(
		'font_styles_css' => $radioCheckedFontStyles_font_css ?? '',
		'text_align'      => $radioCheckedTextAlign ?? '',
		'text_color'      => $radioCheckedTextColor ?? '',
		'font_size'       => $radioCheckedFontSize ?? '',
		'font_weight'     => $radioCheckedFontWeight ?? '',
		'letter_spacing'  => $radioCheckedLetterSpacing ?? '',
		'line_height'     => $radioCheckedLineHeight ?? '',
	) );
	$daf_style .= $radio_checked_font_css;
	
	// Border radius using helper function
	$daf_style .= daf_build_border_radius_css( $radioCheckedButtonBorder['radius'] ?? array() );
	
	// Border using helper function
	$daf_style .= daf_build_border_css( $radioCheckedButtonBorder ?? array() );
	
	// Text shadow using helper function
	$daf_style .= daf_build_text_shadow_css( 
		$radioCheckedTextShadowType ?? 'none',
		$radioCheckedTextShadowH ?? '0',
		$radioCheckedTextShadowV ?? '0',
		$radioCheckedTextShadowBlur ?? '0',
		$radioCheckedTextShadowColor ?? 'transparent'
	);
	
$daf_style .= "}";

$daf_style .= "#{$block_id} .radio-image-swatch-cont :is(label, label i), #{$block_id} .divi-swatch .et_pb_contact_field_radio label:not([data-value=all]), #{$block_id} .radio-image-swatch .radio-image-swatch-cont label{";
	$swatchStyle == 'square' ? $daf_style .= "border-radius:0;" : '';
	$swatchWidth != 0 ? $daf_style .= "width: {$swatchWidth}px;" : '';
	$swatchHeight != 0 ? $daf_style .= "height: {$swatchHeight}px;" : '';
	!empty($swatchBackgroundColor) ? $daf_style .= "background-color: {$swatchBackgroundColor};" : '';
	!empty($swatchBorderColor) ? $daf_style .= "border-color: {$swatchBorderColor};" : '';
	$swatchBorderWidth != 0 ? $daf_style .= "border-width: {$swatchBorderWidth}px;" : '';
$daf_style .= "}";

$daf_style .= "#{$block_id} .divi-swatch .divi-radio-image_swatch input:checked ~ .radio-image-swatch-cont label, #{$block_id} .divi-swatch .et_pb_contact_field_radio label.selected, #{$block_id} .divi-swatch .et_pb_contact_field_radio input:checked ~ .radio-image-swatch-cont label{";
	!empty($swatchActiveBackgroundColor) ? $daf_style .= "background-color: {$swatchActiveBackgroundColor};" : '';
	!empty($swatchActiveBorderColor) ? $daf_style .= "border-color: {$swatchActiveBorderColor};" : '';
$daf_style .= "}";

$daf_style .= "#{$block_id} .divi-swatch .et_pb_contact_field_radio label:not([data-value=all]) i, #{$block_id} .radio-image-swatch .radio-image-swatch-cont label i{";
	$swatchStyle == 'square' ? $daf_style .= "border-radius:0;" : '';
$daf_style .= "}";

!empty($ratingBackgroundColor) ? $daf_style .= "#{$block_id} .divi-filter-item .star-rating:before{color: {$ratingBackgroundColor};}" : '';
!empty($ratingColor) ? $daf_style .= "#{$block_id} .divi-swatch .et_pb_contact_field_radio label .star-rating span:before{color: {$ratingColor};}" : '';
!empty($ratingActiveColor) ? $daf_style .= "#{$block_id} .divi-swatch .et_pb_contact_field_radio input:checked~label .star-rating span:before, #{$block_id} .divi-swatch .et_pb_contact_field_radio label:hover .star-rating span:before{color: {$ratingActiveColor};}" : '';

if($filterTaxonomyCatCollapseIconFontSize != 0){
	$daf_style .= "#{$block_id} .et_pb_contact_field_radio.is-collapsible svg{";
		$daf_style .= "width: {$filterTaxonomyCatCollapseIconFontSize}px;";
		$daf_style .= "height: {$filterTaxonomyCatCollapseIconFontSize}px;";
	$daf_style .= "}";
}

if(!empty($filterTaxonomyCatCollapseIconColor)){
	$daf_style .= "#{$block_id} .et_pb_contact_field_radio.is-collapsible svg path{";
		$daf_style .= "fill: {$filterTaxonomyCatCollapseIconColor};";
	$daf_style .= "}";
}

if (!empty($daf_style)) {
    if (!wp_style_is('divi-ajax-filter-block-render-inline-style', 'registered')) {
        wp_register_style('divi-ajax-filter-block-render-inline-style', false, array(), DE_DF_VERSION);
    }
    wp_enqueue_style('divi-ajax-filter-block-render-inline-style');
    wp_add_inline_style('divi-ajax-filter-block-render-inline-style', wp_strip_all_tags( (string) $daf_style ));
}
?>
<div id="<?php echo esc_attr( $block_id );?>" class="<?php echo esc_attr( $class_string ) ?>" style="<?php echo esc_attr( $sectionStyle ); ?>">
	<?php if ( $backgroundVideo && $videoSources ) : ?>
        <video autoplay loop muted playsinline style="<?php echo esc_attr( $sectionStyleVideo ); ?>">
            <?php foreach ( $videoSources as $source ) : ?>
                <source src="<?php echo esc_url( $source['src'] ); ?>" type="<?php echo esc_attr( $source['type'] ); ?>">
            <?php endforeach; ?>
        </video>
    <?php endif; ?>
	<div class="et_pb_module_inner">
		<div class="search_filter_cont <?php echo esc_attr( $css_class ) ?>" id="<?php echo esc_attr( $field_id );?>" data-count="<?php echo esc_attr( $acf_filter_width_num ) ?>" <?php echo wp_kses_post($conditional_logic_attr);?> data-value-type="<?php echo esc_attr( $value_type );?>" data-type="<?php echo esc_attr( $filter_post_type );?>" data-post-type="<?php echo esc_attr( $post_type_choose );?>" <?php echo wp_kses_post( $data_attribs . $conditional_display ); ?> data-filter-condition="<?php echo esc_attr( $filter_condition );?>" data-deselect-parent-on-child="<?php echo esc_attr( $deselect_parent_attr );?>">
			<?php
				/*
					Filter:
					- Category // Select or Radio
					- Tags // Select or Radio
					- Taxonomy // Select, Radio or Number
					- Custom Meta // Select, Radio or Number
					- Search // Text
					- Post Types // Select
					- ACF // Select, Radio, Date, Number
					- ACF Map // map
					- Product Attributes // Swatch, Select, Radio or Number
					- Stock Status // Select or Radio
					- Product Price // Number
					- Product Weight // Number
					- Product Rating // Swatch, Select or Radio

					Filter Typpes:
					- Select
					- Radio - Normal, Divi, Select, Image Swatch includes checkbox option
					- Swatch
					- Date
					- Number
					- Map
					- Text

					Other:
					- Count
					- Params
					- Limit Height
					- Child Items (indent or prefix)
				*/
				if ( $filter_post_type == "category" ) { // DONE
					require DE_DF_PATH.'includes/shared/components/FilterPostsItem/filter/category.php';
				}
				else if ($filter_post_type == "tags") { // DONE
					require DE_DF_PATH.'includes/shared/components/FilterPostsItem/filter/tags.php';
				}
				else if ( $filter_post_type == "taxonomy" ) { // DONE
					require DE_DF_PATH.'includes/shared/components/FilterPostsItem/filter/taxonomy.php';
				}
				else if ( $filter_post_type == "custom_meta" ) { // DONE
					require DE_DF_PATH.'includes/shared/components/FilterPostsItem/filter/custom-meta.php';
				}
				else if ( $filter_post_type == "acf" ) { // DONE
                    do_action('daf_filter_posts_item_render_acf_pro',
                        compact(
                            'acfSettings',
                            'custom_label',
                            'taxonomy_order',
                            'acf_database_query_enable',
                            'acf_database_table_map',
                            'acf_table_column_map',
                            'categorizing_post_object',
                            'categorizing_taxonomy',
                            'exclude_option_array',
                            'include_option_array',
                            'hide_module_for_empty',
                            'acf_filter_type',
                            'radio_select',
                            'num',
                            'radio_style',
                            'range_type',
                            'range_number_custom',
                            'selectSettings',
                            'label_css',
                            'select_placeholder',
                            'radio_show_count',
                            'radio_show_empty',
                            'radioSettings',
                            'swatchSettings',
                            'taxonomySettings',
                            'radio_all_hide',
                            'only_show_avail',
                            'radio_all_text',
                            'filter_limit_class',
                            'filter_limit_height',
                            'sub_cat_indent_prefix',
                            'cat_sub_prefix',
                            'dateSettings',
                            'rangeSettings',
                            'css_class',
                            'range_prefix',
                            'range_postfix',
                            'range_prettify_separator',
                        )
                    );
                    // require DE_DF_PATH . 'includes/shared/components/FilterPostsItem/filter/acf-filter.php';
				}
				else if ($filter_post_type == "search") { // DONE
					require DE_DF_PATH.'includes/shared/components/FilterPostsItem/filter/search.php';
				}
				else if ($filter_post_type == "posttypes") { // DONE
                    do_action('daf_filter_posts_item_render_posttypes_pro',
                        compact(
                            'custom_label',
                            'show_label',
                            'postTypeSettings',
                            'num',
                            'selectSettings',
                            'label_css',
                            'exclude_option_array',
                            'include_option_array',
                            'radio_show_count',
                            'radio_show_empty',
                            'radio_select',
                            'select_placeholder'
                            
                        )
                    );
				}
				else if ($filter_post_type == "productattr") { // DONE
					require DE_DF_PATH.'includes/shared/components/FilterPostsItem/filter/product-attributes.php';
				}
				else if ( $filter_post_type == "productprice" ) { // DONE
					require DE_DF_PATH.'includes/shared/components/FilterPostsItem/filter/product-price.php';
				}
				else if ( $filter_post_type == "productweight" ) { // DONE
					require DE_DF_PATH.'includes/shared/components/FilterPostsItem/filter/product-weight.php';
				}
				else if ( $filter_post_type == "productrating" ) { // DONE
                    do_action(
                        'daf_filter_posts_item_render_productrating_pro',
                        compact(
                            'productAttributeSettings',
                            'custom_label',
                            'show_label',
                            'select_placeholder',
                            'num',
                            'exclude_option_array',
                            'include_option_array',
                            'label_css',
                            'filter_limit_class',
                            'filter_limit_height',
                            'radio_show_count',
                            'radio_show_empty',
                            'radio_select',
                            'selectSettings'
                        )
                    );
				}
				else if ( $filter_post_type == "stock_status" ) { // DONE
					require DE_DF_PATH.'includes/shared/components/FilterPostsItem/filter/stock-status.php';
				}
				else if ($filter_post_type == "sort") { // NOT A SETTING YET

				}
				else if ($filter_post_type == "date") { // NOT A SETTING YET

				}
				else if ( $filter_post_type == "published_date" ) {
					require DE_DF_PATH . 'includes/shared/components/FilterPostsItem/filter/published-date.php';
				}
				else if ($filter_post_type == "acf_map"){
                    do_action('daf_filter_posts_item_render_acf_map_pro',
                        compact(
                            'custom_label',
                            'acfMapName',
                            'acfMapRadiusUnit',
                            'label_css',
                            'acfMapInline',
                            'num',
                            'acfMapDropdown',
                            'acfMapDropdownValues',
                            'acfMapRadiusPlaceholder',
                            'acfMapRadiusValue',
                        )
                    );
				}
				else{

				}

				if ( $should_limit_height ) {
					
					do_action(
						'daf_filter_posts_item_render_filter_limit_text_show_more_less',
						$filter_limit_show_more_text,
						$filter_limit_show_less_text,
						$radioMoreIcon,
						$radioLessIcon
					);
				}
				
				if($acf_database_query_enable == 'on' && $filter_post_type == 'acf'){
					echo '<input type="hidden" name="acf_custom_database[][table_map]" value="'.esc_attr($acf_database_table_map).'">';
					echo '<input type="hidden" name="acf_custom_database[][column_map]" value="'.esc_attr($acf_table_column_map).'">';
				}
			?>
		</div>
	</div>
</div>
<?php
do_action('daf_filter_posts_item_render_filter_taxonomy_collapsible_categories_js', $filterTaxonomyCollapsibleCategories, $filterTaxonomyCatCollapseIcon, $filterTaxonomyCatCollapseCloseIcon );

// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
echo ob_get_clean();
