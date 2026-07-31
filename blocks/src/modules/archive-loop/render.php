<?php
/**
 * PHP file to use when rendering the block type on the server to show on the front end.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 *
 * The following variables are exposed to the file:
 *     $attributes (array): The block attributes.
 *     $content (string): The block default content.
 *     $block (WP_Block): The block instance.
 *
 * @see https://github.com/WordPress/gutenberg/blob/trunk/docs/reference-guides/block-api/block-metadata.md#render
 */

if ( ! function_exists( 'daf_normalize_spacing_value' ) ) {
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

if ( ! function_exists( 'validate_al_render_sort_order' ) ) {
    function validate_al_render_sort_order( $sortOrder ) {
        $allowed = array(  'date', 'relevance', 'title', 'ID', 'rand', 'menu_order', 'name', 'modified', 'post__in');

        if ( in_array( $sortOrder, $allowed, true ) ) {
            return $sortOrder;
        }
        return 'date';
    }
}

if ( ! function_exists( 'validate_al_render_grid_style' ) ) {
    function validate_al_render_grid_style( $gridStyle ) {
        $allowed = array( 'grid', 'masonry' );

        if ( in_array( $gridStyle, $allowed, true ) ) {
            return $gridStyle;
        }
        return 'grid';
    }
}

if ( ! function_exists( 'validate_al_render_load_more_enable' ) ) {
    function validate_al_render_load_more_enable( $loadMoreEnable ) {
        $allowed = array( 'pagination', 'off' );

        if ( in_array( $loadMoreEnable, $allowed, true ) ) {
            return $loadMoreEnable;
        }
        return 'pagination';
    }
}
if ( ! function_exists( 'daf_archive_loop_classnames' ) ) {
    function daf_archive_loop_classnames($attrs) {

        $classes = ['de_ajax_filter_archive_loop', 'et_pb_module', 'et_pb_de_mach_archive_loop', 'content_visibility_hover'];

        $linkWholeGridNewTab = $attrs["linkWholeGridNewTab"] ? 'on' : 'off';
        $loopStyle = $attrs["loopStyle"] ?? 'on';
        $linkWholeGrid = $attrs["linkWholeGrid"] ? 'on' : 'off';
        $mainLoop = $attrs["mainLoop"] ? 'on' : 'off';
        $buttonAlignment = $attrs["buttonLoopTemplateAlign"] ?? 'justified';
        $equalHeight = $attrs["equalHeight"] ? 'on' : 'off';
        $alignLastModule = $attrs["alignLastModule"] ? 'on' : 'off';
        $enableLoadMore = $attrs["loadMoreEnable"] ?? 'off';
        $enableLoadMore = apply_filters('daf_archiveloop_render_enable_load_more', validate_al_render_load_more_enable($enableLoadMore), $enableLoadMore);
        $listPosition = $attrs["listPosition"] ?? 'left';
        $displayType = $attrs["displayType"] ?? 'default';
        $displayType = apply_filters('daf_archiveloop_render_display_type', 'default', $displayType);
        // $savedType = $attrs["savedType"] ?? 'wishlist';
        
        $enable_overlay = $attrs["loopTemplatesEnableOverlay"] ? 'on' : 'off';
        $show_excerpt_list_view = $attrs["loopTemplatesShowExcerptListView"] ? 'on' : 'off';
        $show_variations = $attrs["loopTemplatesEnableVariations"] ? 'on' : 'off';

        if ($show_excerpt_list_view == 'on') {
            $classes[] = 'de-show-short-desc-list';
        }
        if ( $enable_overlay == 'on' ) {
            $classes[] = 'et_pb_has_overlay';
        }

        if ( $linkWholeGridNewTab == 'on' ) {
            $classes[] = 'link_whole_new_tab';
        }

        if ($mainLoop == 'on') {
            $classes[] = 'main-loop';
            $classes[] = 'main-archive-loop';
        }

        $classes[] = 'loadmore-align-' . $buttonAlignment;

        if ( $equalHeight == 'on' ) {
            $classes[] = 'same-height-cards';
        }

        if (apply_filters( 'daf_archiveloop_render_align_last_module', false, $alignLastModule ) ) {
            $classes[] = 'align-last-module';
        }

        if ( $enableLoadMore == 'on' ) {
            $classes[] = 'loadmore-enabled';
        }
                
        $classes[] = 'load_more_' . $enableLoadMore;

        // if ($displayType == "wishlist") {
        //     $classes[] = $savedType;
        //     $classes[] = "wishlist_loop";
        // }

        if (apply_filters( 'daf_archiveloop_render_display_type_condition', false, $displayType )) {
            $classes[] = "users_posts_loop";
        }
        
        
        if ($loopStyle == 'on') {
            $loopTemplates = $attrs["loopTemplates"] ?? 'divi-blog';
            
            $variationImageChange = $attrs["loopTemplatesContentVisibility"] ?? 'hover';
            $sameHeight = $attrs["loopTemplatesSameHeight"] ? 'on' : 'off';
            $contentAlignment = $attrs["loopTemplatesContentAlignment"] ?? 'center_center';
            if ($loopTemplates == 'default-product' && $show_variations == 'on') {
                $classes[] = 'de-show-variations';
            }
            if ($loopTemplates == 'divi-blog' || $loopTemplates == 'minimal-list') {
                $classes[] = 'et_pb_blog_grid';
            }
            if ($loopTemplates == 'image-background') {
                if($sameHeight == 'on') {
                    $classes[] = 'loop_template_same_height';
                }
                $classes[] = 'loop_template_content_alignment_' . $contentAlignment;
                $classes[] = 'content_visibility_' . $variationImageChange;
            }

            $classes[] = 'de_loop_' . $loopTemplates;
        }

        $gridStyle = $attrs['gridStyle'] ?? 'grid';
        // list view
        $gridStyle = apply_filters('daf_archiveloop_render_grid_style', validate_al_render_grid_style($gridStyle), $gridStyle);
        if ($gridStyle == 'list') {
            $classes[] = 'de_db_list_view de-list-view';
            
        }
        $classes[] = 'grid-layout-' . $gridStyle;
        if ($gridStyle == 'grid_list') {
            $classes[] = 'grid-layout-grid';
            
            $grid_list_default = $attrs["defaultState"] ?? 'grid';
            // get cookie divi_engine_grid_list_view
            $grid_list_view = $grid_list_default;
            $classes[] = 'de-' .$grid_list_view. '-view';
            $classes[] = 'de-position-' .$listPosition. '-view';
        }

        $classes[] = 'clearfix';

        return implode(' ', $classes);
    }
}

if ( ! function_exists( 'daf_archive_loop_enqueue_scripts' ) ) {
    function daf_archive_loop_enqueue_scripts() {
        wp_register_style( 'dmach-image-background', DE_DF_PLUGIN_URL . 'css/loop-templates/image-background.min.css', array(), DE_DF_VERSION );
        wp_register_style( 'de-product-default', DE_DF_PLUGIN_URL . 'css/loop-templates/product-default.min.css', array(), DE_DF_VERSION );
        wp_register_style( 'daf-minimal-list', DE_DF_PLUGIN_URL . 'css/loop-templates/minimal-list.min.css', array(), DE_DF_VERSION );

        $ajax_nonce = wp_create_nonce('filter_object');
        $rest_nonce = wp_create_nonce('wp_rest');
        
        $ajax_pagination = true;
        if (defined('DE_DB_WOO_VERSION')) {
            $mydata = get_option('divi-bodyshop-woo_options');
            $mydata = maybe_unserialize($mydata);

            if (isset($mydata['disable_ajax_pagination']) && $mydata['disable_ajax_pagination'] == '1') {
                $ajax_pagination = false;
            }
            wp_register_script('divi-filter-js', DE_DF_PLUGIN_URL . 'js/divi-filter.min.js', array(
                'jquery'
            ), DE_DB_WOO_VERSION, true);
            wp_register_script('divi-filter-masonry-js', DE_DF_PLUGIN_URL . 'js/masonry.min.js', array(
                'jquery'
            ), DE_DB_WOO_VERSION, true);
            wp_register_script('markerclusterer-js', DE_DF_PLUGIN_URL . 'js/markerclusterer.min.js', array(
                'jquery'
            ), DE_DB_WOO_VERSION, true);
            wp_register_script('divi-filter-cookie-js', DE_DF_PLUGIN_URL . 'js/js-cookie.min.js', array(
                'jquery'
            ), DE_DB_WOO_VERSION, true);

        }
        else {
            wp_register_script('divi-filter-js', DE_DF_PLUGIN_URL . 'js/divi-filter.min.js', array(
                'jquery'
            ), DE_DF_VERSION, true);
            wp_register_script('divi-filter-masonry-js', DE_DF_PLUGIN_URL . 'js/masonry.min.js', array(
                'jquery'
            ), DE_DF_VERSION, true);
            wp_register_script('markerclusterer-js', DE_DF_PLUGIN_URL . 'js/markerclusterer.min.js', array(
                'jquery'
            ), DE_DF_VERSION, true);
            wp_register_script('divi-filter-cookie-js', DE_DF_PLUGIN_URL . 'js/js-cookie.min.js', array(
                'jquery'
            ), DE_DF_VERSION, true);
            
        }

        wp_localize_script('divi-filter-js', 'filter_ajax_object', array(
            'ajax_url' => admin_url('admin-ajax.php'),
            'ajax_pagination' => $ajax_pagination,
            'restUrl' => esc_url_raw( rest_url( daf_get_rest_namespace() . '/v1/' ) ),
            'security' => $ajax_nonce,
            'rest_nonce' => $rest_nonce,
            'wholesale_role' => function_exists( 'daf_get_current_user_wholesale_role_slug' ) ? daf_get_current_user_wholesale_role_slug() : '',
        ));
        
        wp_localize_script('divi-filter-js', 'd5_filter_ajax_object', array(
            'de_df_plugin_url' => DE_DF_PLUGIN_URL,
            'restUrl' => esc_url_raw( rest_url( daf_get_rest_namespace() . '/v1/' ) ),
            'nonce' => $rest_nonce,
            'wholesale_role' => function_exists( 'daf_get_current_user_wholesale_role_slug' ) ? daf_get_current_user_wholesale_role_slug() : '',
        ));

        wp_localize_script('markerclusterer-js', 'clusterer_obj', array(
            'imgPath' => DE_DF_PLUGIN_URL . 'images/markerClusterer/m'
        ));

        wp_enqueue_script('divi-filter-cookie-js');
        wp_enqueue_script('divi-filter-js');
        wp_enqueue_script( 'divi-filter-loadmore-js', DE_DF_PLUGIN_URL . 'js/divi-filter-loadmore.min.js', array( 'jquery' ), DE_DF_VERSION, true);
        wp_localize_script( 'divi-filter-loadmore-js', 'loadmore_ajax_object',
            array(
                'ajax_url' => admin_url( 'admin-ajax.php' ),
                'restUrl' => esc_url_raw( rest_url( daf_get_rest_namespace() . '/v1/' ) ),
                'security' => $ajax_nonce,
                'rest_nonce' => $rest_nonce,
                'wholesale_role' => function_exists( 'daf_get_current_user_wholesale_role_slug' ) ? daf_get_current_user_wholesale_role_slug() : '',
            )
        );

    }

    add_action( 'wp_enqueue_scripts', 'daf_archive_loop_enqueue_scripts' );
    add_action( 'enqueue_block_assets', 'daf_archive_loop_enqueue_scripts' );
}

// Body class is now handled by Divi_Ajax_Filter_Archive_Loop_Block_Handler class in blocks/init.php
// This ensures proper detection of post type and conditional addition of woocommerce class

if ( ! function_exists( 'daf_archive_loop_get_params' ) ) {
    function daf_archive_loop_get_params() {
        global $divi_filter_removed_param;
        if ( !empty($divi_filter_removed_param) ) {
            foreach ($divi_filter_removed_param as $key => $value ) {
                $_GET[$key] = $value;
            }
        }

        $divi_filter_removed_param = array();
    }
    add_action( 'template_redirect', 'daf_archive_loop_get_params' );
}

$start_time = microtime( true );

global $address_filter_var, $divi_filter_removed_param, $de_loop_variable, $wp_archive_query, $current_in_archive_loop, $wp_query, $wpdb, $post, $woocommerce;

$map_array = array();
if (!isset($curernt_custom_cat)) {
	$curernt_custom_cat = "";
}

if (!isset($curernt_custom_cat_terms)) {
	$curernt_custom_cat_terms = "";
}

$get_current_tax = get_query_var('taxonomy');
$get_current_term = get_query_var( 'term' );

$current_in_archive_loop = '';

if ( !isset( $wp_archive_query) ) {
	$wp_archive_query = $wp_query;
}

$wp_query_var = $wp_query->query_vars;


if ( isset( $wp_query_var['search_orderby_title'] ) ) {
	unset( $wp_query_var['search_orderby_title'] );
}
                
// Inform the builder if the current query are posts (Divi Dynamic Data to show in the loop layout)
if ( !empty($divi_filter_removed_param) ) {
	foreach ($divi_filter_removed_param as $key => $value ) {
		$_GET[$key] = $value;
	}
}

$is_search = is_search();
$divi_filter_removed_param = array();
$address_filter_var['is_filter'] = false;
$de_loop_variable = array();

// Get the post settings
$block_id = isset( $attributes['blockSelectorId'] ) ? esc_attr( $attributes['blockSelectorId'] ) : '';
global $post;
$daf_gb_wpml_post_id = 0;
if ( isset( $block->context['postId'] ) ) {
	$daf_gb_wpml_post_id = (int) $block->context['postId'];
} elseif ( isset( $post ) && $post && isset( $post->ID ) ) {
	$daf_gb_wpml_post_id = (int) $post->ID;
}
// phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
$post_type = $attributes["postType"] ?? 'auto-detect';
$post_type_array = array_map('trim', explode(',', $post_type));
$post_type_array = array_values(array_filter($post_type_array, fn($pt) => mb_strlen($pt) > 1));
$post_type_choose = implode('-', $post_type_array);
$post_type_csv = implode(',', $post_type_array);
$post_status = $attributes["postStatus"] ?? 'publish';

// Update block handler to mark block as used and store post type
// This ensures body_class filter works even if early detection missed it
if ( class_exists( 'Divi_Ajax_Filter_Archive_Loop_Block_Handler' ) && method_exists( 'Divi_Ajax_Filter_Archive_Loop_Block_Handler', 'set_block_used' ) ) {
    Divi_Ajax_Filter_Archive_Loop_Block_Handler::set_block_used( $post_type_array );
}
$includeCurrentPost = $attributes["postIncludeCurrentPost"] ? 'on' : 'off';
$posts_number = trim($attributes["postCount"] ?? '') ?: 10;
$stock_status = $attributes["stockStatus"] ?? '';
$recently_purchased = $attributes["recentlyPurchased"] ?? false;
$recently_purchased_days = $attributes["recentlyPurchasedDays"] ?? '30';
$product_type = $attributes["productType"] ?? 'all';
$on_sale_toggle = isset($attributes['onSaleToggle']) && $attributes['onSaleToggle'] ? 'on' : 'off';
$featured_products_only = isset($attributes['featuredProductsOnly']) && $attributes['featuredProductsOnly'] ? 'on' : 'off';
$rating_min = isset($attributes['ratingMin']) ? $attributes['ratingMin'] : 'all';
$price_range_min = isset($attributes['priceRangeMin']) ? $attributes['priceRangeMin'] : '';
$price_range_max = isset($attributes['priceRangeMax']) ? $attributes['priceRangeMax'] : '';
$custom_field_meta_key = !empty($attributes['customFieldMetaKey']) ? $attributes['customFieldMetaKey'] : '';
$custom_field_sort_type = !empty($attributes['customFieldSortType']) ? $attributes['customFieldSortType'] : 'string';
$brand_filter = !empty($attributes["brandFilter"]) ? $attributes["brandFilter"] : [];
$post_offset = trim($attributes["postOffset"] ?? '') ?: 0;
$include_cats = !empty($attributes["postIncludeCategories"]) ? $attributes["postIncludeCategories"] : '';
$include_tags = !empty($attributes["postIncludeTags"]) ? $attributes["postIncludeTags"] : '';
$includeTaxonomyName = $attributes["postIncludeTaxonomyName"] ?? 'none';
$includeTaxonomyterm = !empty($attributes["postIncludeTaxonomyTerm"]) ? $attributes["postIncludeTaxonomyTerm"] : '';
$include_terms_and_logic = isset($attributes['includeTermsAndLogic']) && $attributes['includeTermsAndLogic'] ? 'on' : 'off';
$includeACFName = $attributes["postIncludeACFName"] ?? 'none';
$includeACFName = apply_filters('daf_archiveloop_render_post_include_acf_name', 'none', $includeACFName);
$includeACFValue = trim($attributes["postIncludeACFValue"] ?? '') ?: '';
$includeACFValue = apply_filters('daf_archiveloop_render_post_include_acf_value', '', $includeACFValue);
$sticky_posts_behavior = isset($attributes["stickyPostsBehavior"]) ? $attributes["stickyPostsBehavior"] : 'include_normally';
$author_filter = !empty($attributes['authorFilter']) ? $attributes['authorFilter'] : [];
$exclude_cats = !empty($attributes["postExcludeCategories"]) ? $attributes["postExcludeCategories"] : '';
$exclude_tags = !empty($attributes["postExcludeTags"]) ? $attributes["postExcludeTags"] : '';
$excludeTaxonomyName = $attributes["postExcludeTaxonomyName"] ?? 'none';
$excludeTaxonomyTerm = !empty($attributes["postExcludeTaxonomyTerm"]) ? $attributes["postExcludeTaxonomyTerm"] : '';
$excludeACFName = $attributes["postExcludeACFName"] ?? 'none';
$excludeACFName = apply_filters('daf_archiveloop_render_post_exclude_acf_name', 'none', $excludeACFName);
$excludeACFValue = trim($attributes["postExcludeACFValue"] ?? '') ?: '';
$excludeACFValue = apply_filters('daf_archiveloop_render_post_exclude_acf_value', '', $excludeACFValue);
$exclude_terms_and_logic = isset($attributes['excludeTermsAndLogic']) && $attributes['excludeTermsAndLogic'] ? 'on' : 'off';
$excludeProducts = !empty($attributes["postExcludeProducts"]) ? $attributes["postExcludeProducts"] : '';
$onload_cats = !empty($attributes["postOnloadCategories"]) ? $attributes["postOnloadCategories"] : '';
$onload_tags = !empty($attributes["postOnloadTags"]) ? $attributes["postOnloadTags"] : '';
$onload_tax_choose = $attributes["postOnloadTaxonomyName"] ?? 'none';
$onload_taxomony = !empty($attributes["postOnloadTaxonomyTerm"]) ? $attributes["postOnloadTaxonomyTerm"] : '';
$sortOrder = $attributes["postSortOrder"] ?? 'date';
$sortOrder = apply_filters('daf_archiveloop_render_sort_order', validate_al_render_sort_order($sortOrder), $sortOrder);
$orderBy = $attributes["postOrderBy"] ?? 'ASC';
$sortOrderACF = $attributes["postSortOrderACF"] ?? 'none';
$sortOrderACF = apply_filters('daf_archiveloop_render_sort_order_acf', 'none', $sortOrderACF);
$sortOrderACFType = $attributes["postSortOrderACFType"] ?? 'string';
$sortOrderACFType = apply_filters('daf_archiveloop_render_sort_order_acf_type', 'string', $sortOrderACFType);
$sortOrderDatePicker = $attributes["postSortOrderDatePicker"] ?? 'none';
$sortOrderDatePicker = apply_filters('daf_archiveloop_render_sort_order_date_picker', 'none', $sortOrderDatePicker);
$sortOrderDatePickerMethod = $attributes["postSortOrderDatePickerMethod"] ?? 'default';
$sortOrderDatePickerMethod = apply_filters('daf_archiveloop_render_sort_order_date_picker_method', 'default', $sortOrderDatePickerMethod);
$sortOrderDatePickerCustomDay = trim($attributes["postSortOrderDatePickerCustomDay"] ?? '') ?: '30';
$sortOrderDatePickerCustomDay = apply_filters('daf_archiveloop_render_sort_order_date_picker_custom_day', '30', $sortOrderDatePickerCustomDay);
$sortOrderDatePickerEndField = $attributes["postSortOrderDatePickerEndField"] ?? 'none';
$sortOrderDatePickerEndField = apply_filters('daf_archiveloop_render_sort_order_date_picker_end_field', 'none', $sortOrderDatePickerEndField);
$sort_order_published_date_method = $attributes["sortOrderPublishedDateMethod"] ?? 'default';
$sort_order_published_date_custom_day = $attributes["sortOrderPublishedDateCustomDay"] ?? 30;
$secondarySortOrder = $attributes["postSecondarySortOrder"] ?? 'none';
$secondarySortOrder = apply_filters('daf_archiveloop_render_post_secondary_sort_order', 'none', $secondarySortOrder);
$secondarySortOrderACF = $attributes["postSecondarySortOrderACF"] ?? 'none';
$secondarySortOrderACF = apply_filters('daf_archiveloop_render_post_secondary_sort_order_acf', 'none', $secondarySortOrderACF);
$secondarySortOrderACFType = $attributes["postSecondarySortOrderACFType"] ?? 'string';
$secondarySortOrderACFType = apply_filters('daf_archiveloop_render_post_secondary_sort_order_acf_type', 'string', $secondarySortOrderACFType);
$secondarySortOrderDatePicker = $attributes["postSecondarySortOrderDatePicker"] ?? 'none';
$secondarySortOrderDatePicker = apply_filters('daf_archiveloop_render_post_secondary_sort_order_date_picker', 'none', $secondarySortOrderDatePicker);
$secondaryOrderBy = $attributes["postSecondaryOrderBy"] ?? 'ASC';
$secondaryOrderBy = apply_filters('daf_archiveloop_render_post_secondary_order_by', 'ASC', $secondaryOrderBy);


$is_main_loop = $attributes["mainLoop"] ? 'on' : 'off';
$disable_products_has_cat = $attributes["disableProductsHasCat"] ? 'on' : 'off';
$includeCurrentTerms = $attributes["includeCurrentTerms"] ? 'on' : 'off';

// Auto-detect category/taxonomy archive pages and set onload values if not already set
// This ensures reset button restores to the correct category/taxonomy
if (($is_main_loop == 'on') && (is_category() || is_tag() || is_tax())) {
    $queried_object = get_queried_object();
    if ($queried_object && isset($queried_object->taxonomy) && isset($queried_object->slug)) {
        $queried_taxonomy = $queried_object->taxonomy;
        $queried_term_slug = $queried_object->slug;
        
        // Get taxonomies for the current post type to determine if this is a category-like taxonomy
        $cpt_taxonomies_for_check = array();
        if (is_array($post_type)) {
            foreach ($post_type as $pt) {
                $cpt_taxonomies_for_check = array_merge($cpt_taxonomies_for_check, get_object_taxonomies($pt));
            }
        } else {
            $cpt_taxonomies_for_check = get_object_taxonomies($post_type);
        }
        $cpt_taxonomies_for_check = array_unique($cpt_taxonomies_for_check);
        
        // Determine the category taxonomy for this post type
        $category_taxonomy = 'category';
        if (is_array($post_type) && (in_array('product', $post_type) || in_array('product_variation', $post_type)) && class_exists('WooCommerce')) {
            $category_taxonomy = 'product_cat';
        } elseif (is_array($post_type) && in_array('post', $post_type)) {
            $category_taxonomy = 'category';
        } else {
            // For custom post types, try to find the category taxonomy
            if (is_array($post_type) && !empty($post_type)) {
                $first_pt = reset($post_type);
                $ending = "_category";
                $cat_key = $first_pt . $ending;
                if (!empty($cpt_taxonomies_for_check) && in_array($cat_key, $cpt_taxonomies_for_check)) {
                    $category_taxonomy = $cat_key;
                } elseif (!empty($cpt_taxonomies_for_check) && in_array('category', $cpt_taxonomies_for_check)) {
                    $category_taxonomy = 'category';
                }
            }
        }
        
        // If onload values are not set, auto-set them based on current archive
        if (empty($onload_cats) && empty($onload_taxomony)) {
            // Check if this is a category archive matching the post type's category taxonomy
            if (($queried_taxonomy == 'category' && is_category()) || 
                ($queried_taxonomy == $category_taxonomy && $queried_taxonomy != 'category')) {
                if (empty($onload_cats)) {
                    $onload_cats = $queried_term_slug;
                }
            }
            // Check if this is a tag archive (for posts)
            elseif (is_tag() && is_array($post_type) && in_array('post', $post_type) && $queried_taxonomy == 'post_tag') {
                if (empty($onload_tags)) {
                    $onload_tags = $queried_term_slug;
                }
            }
            // Check if this is a custom taxonomy archive (not category or tag)
            elseif (is_tax() && !empty($queried_taxonomy) && 
                    $queried_taxonomy != 'category' && 
                    $queried_taxonomy != 'post_tag' && 
                    $queried_taxonomy != $category_taxonomy) {
                // Set custom taxonomy onload values
                if (empty($onload_taxomony)) {
                    $onload_tax_choose = $queried_taxonomy;
                    $onload_taxomony = $queried_term_slug;
                }
            }
        }
    }
}
$groupPosts = $attributes["groupPosts"] ? 'on' : 'off';
$groupingTaxonomy = $attributes["groupingTaxonomy"] ?? 'none';
$show_empty_onload = $attributes["showEmptyOnLoad"] ? 'on' : 'off';
$displayType = $attributes["displayType"] ?? 'default';
$displayType = apply_filters('daf_archiveloop_render_display_type', 'default', $displayType);
$relationship_direction = $attributes["relationshipDirection"] ?? 'forward';
$suppressFilters = $attributes["suppressFilters"] ?? 'auto';
$savedType = $attributes["savedType"] ?? 'wishlist';
$linkedPostACF = $attributes["linkedPostACF"] ?? 'none';
$linkedPostACF = apply_filters('daf_archiveloop_render_linked_post_acf', 'none', $linkedPostACF);
$relatedPostContent = $attributes["relatedPostContent"] ?? 'categories';
$relatedPostContent = apply_filters('daf_archiveloop_render_related_post_content', 'categories', $relatedPostContent);
$relatedPostObject = $attributes["relatedPostObject"] ?? 'none';
$relatedPostObject = apply_filters('daf_archiveloop_render_related_post_objects', 'none', $relatedPostObject);
$relatedPostCategories = $attributes["relatedPostCategories"] ?? 'default';
$relatedPostCategories = apply_filters('daf_archiveloop_render_related_post_categories', 'default', $relatedPostCategories);
$relatedContentTags = $attributes["relatedContentTags"] ?? 'default';
$relatedContentTags = apply_filters('daf_archiveloop_render_related_content_tags', 'default', $relatedContentTags);
$relatedTaxonomy = $attributes["relatedTaxonomy"] ?? ['none'];
$relatedTaxonomy = apply_filters('daf_archiveloop_render_related_taxonomy', ['none'], $relatedTaxonomy);
$relatedExcludeCategories = $attributes["relatedExcludeCategories"] ?? [];
$relatedExcludeTags = $attributes["relatedExcludeTags"] ?? [];
$relatedACF = $attributes["relatedACF"] ?? 'none';
$relatedACF = apply_filters('daf_archiveloop_render_related_acf', 'none', $relatedACF);
// $inCategoryLoop = $attributes["inCategoryLoop"] ? 'on' : 'off';
$inCategoryLoop = 'off';
$specificPostObject = $attributes["specificPostObject"] ?? 'off';
$specificPostObject = apply_filters('daf_archiveloop_render_specific_post_object', 'off', $specificPostObject);
$loop_style = $attributes["loopStyle"] ?? 'on';
$shortcodeName = trim($attributes["shortcodeName"] ?? '') ?: 'de_loop_template_shortcode';
$loop_templates = $attributes["loopTemplates"] ?? 'divi-blog';
$loopTemplatesCustom = $attributes["loopTemplatesCustom"] ?? 'none';
$loop_layout = $attributes["loopLayout"] ?? 'none';
$link_wholegrid = $attributes["linkWholeGrid"] ? 'on' : 'off';
$link_whole_grid_external = $attributes["linkWholeGridExternal"] ? 'on' : 'off';
$external_acf = $attributes["externalACF"] ?? 'none';
$linkWholeGridNewTab = $attributes["linkWholeGridNewTab"] ? 'on' : 'off';
$showInSection = $attributes["showInSection"] ? 'on' : 'off';
$contentSectionSelector = trim($attributes["contentSectionSelector"] ?? '') ?: '';
$contentSectionLayout = $attributes["contentSectionLayout"] ?? 'none';
$showSameRowMobile = $attributes["showSameRowMobile"] ? 'on' : 'off';
$show_in_section = ($link_wholegrid == 'off' && $showInSection == 'on') ? 'on' : 'off';
$contentSectionSelector = ($show_in_section == 'on') ? $contentSectionSelector : '';
$contentSectionLayout = ($show_in_section == 'on') ? $contentSectionLayout : 'none';
$show_in_same_row_mobile = ($show_in_section == 'on') ? $showSameRowMobile : 'off';
$buttonAlignment = $attributes["buttonLoopTemplateAlign"] ?? 'justified';
$grid_layout = $attributes["gridStyle"] ?? 'grid';
$grid_layout = apply_filters('daf_archiveloop_render_grid_style', validate_al_render_grid_style($grid_layout), $grid_layout);
$masonry_ajax_buffer = $attributes["masonryAjaxBuffer"] ?? '500';
$equalHeight = $attributes["equalHeight"] ? 'on' : 'off';
$alignLastModule = $attributes["alignLastModule"] ? 'on' : 'off';
$columns = $attributes["columns"] ?? '4';
$columns_tablet = $attributes["columnsTablet"] ?? '2';
$columns_mobile = $attributes["columnsMobile"] ?? '1';
$customGutter = $attributes["customGutter"] ? 'on' : 'off';
$customGutterGap = $attributes["customGutterGap"] ?? '25';
$customGutterGapUnit = $attributes["customGutterGapUnit"] ?? 'px';
$customGutterColumns = $attributes["customGutterColumns"] ?? '25';
$customGutterColumnsUnit = $attributes["customGutterColumnsUnit"] ?? 'px';
$gridStyle = $attributes['gridStyle'] ?? 'grid';
$gridStyle = apply_filters('daf_archiveloop_render_grid_style', validate_al_render_grid_style($gridStyle), $gridStyle);
$listPosition = $attributes["listPosition"] ?? 'left';
$grid_list_default = $attributes["defaultState"] ?? 'grid';
$grid_list_cookie_time = $attributes["listCookieTime"] ?? '30';
$gridViewIcon = '';
if (isset($attributes["gridViewIcon"])) {
    if (is_array($attributes["gridViewIcon"])) {
        $gridViewIcon = $attributes["gridViewIcon"]['svg'] ?? '';
    } elseif (is_string($attributes["gridViewIcon"])) {
        $gridViewIcon = $attributes["gridViewIcon"];
    }
}

$listViewIcon = '';
if (isset($attributes["listViewIcon"])) {
    if (is_array($attributes["listViewIcon"])) {
        $listViewIcon = $attributes["listViewIcon"]['svg'] ?? '';
    } elseif (is_string($attributes["listViewIcon"])) {
        $listViewIcon = $attributes["listViewIcon"];
    }
}
$iconColor = $attributes["listGridIconColor"] ?? '';
$hoverIconColor = $attributes["listGridHoverIconColor"] ?? '';
$activeIconColor = $attributes["listGridActiveIconColor"] ?? '';
$iconBackgroundColor = $attributes["listGridIconBackgroundColor"] ?? '';
$hoverIconBackgroundColor = $attributes["listGridHoverIconBackgroundColor"] ?? '';
$activeIconBackgroundColor = $attributes["listGridActiveIconBackgroundColor"] ?? '';
$iconPadding = $attributes["listGridIconSpacing"]["padding"] ?? '7px|7px|7px|7px';
$iconMargin = $attributes["listGridIconSpacing"]["margin"] ?? '0px|10px|0px|0px';

// get cookie divi_engine_grid_list_view
$grid_list_view = $grid_list_default;
$cookie_view = isset($_COOKIE['divi_engine_grid_list_view']) ? sanitize_text_field(wp_unslash($_COOKIE['divi_engine_grid_list_view'])) : '';

$allowed_views = ['grid', 'list'];
$grid_list_view = in_array($grid_list_view, $allowed_views, true) ? $grid_list_view : 'grid';

// if cookie is set to grid, add active class to grid button
$grid_class = $grid_list_view === 'grid' ? 'active' : '';

// if cookie is set to list, add active class to list button
$list_class = $grid_list_view === 'list' ? 'active' : '';

// Get the Preloader settings
$filter_update_animation = $attributes["preloaderAnimation"] ?? 'load-6';
$color = $attributes["preloaderColor"] ?? '#000000';
$background = $attributes["preloaderBackground"] ?? '#ffffff';

// Get the no results settings
$no_posts_layout_text = trim($attributes["noResultsText"] ?? '') ?: 'Sorry, No posts.';
$no_posts_layout = $attributes["noResultslayout"] ?? 'none';

// Get the load more settings
$enable_loadmore = $attributes["loadMoreEnable"] ?? 'off';
$enable_loadmore = apply_filters('daf_archiveloop_render_enable_load_more', validate_al_render_load_more_enable($enable_loadmore), $enable_loadmore);
$pagination_position = $attributes["paginationPosition"] ?? 'bottom';
$pagination_position = apply_filters('daf_archiveloop_render_pagination_position', 'bottom', $pagination_position);
$scrollto = $attributes["loadMoreScrollTo"] ? 'on' : 'off';
$scrollto_fine_tune = $attributes["loadMoreScrollToOffset"] ?? '0';
$loadmore_text = trim($attributes["loadMoreText"] ?? '') ?: 'Load More';
$loadmore_text = apply_filters('daf_archiveloop_render_load_more_text', 'Load More',$loadmore_text);
$loadmore_text_loading = trim($attributes["loadMoreTextLoading"] ?? '') ?: 'Loading...';
$loadmore_text_loading = apply_filters('daf_archiveloop_render_load_more_text_loading', 'Loading...',$loadmore_text_loading);

$show_sorting_menu = $attributes["showSortingMenu"] ? 'on' : 'off';
// Get the result count settings
$enable_resultcount = $attributes["resultCountEnable"] ? 'on' : 'off';
$resultcount_position = $attributes["resultCountPosition"] ?? 'top';
$result_count_single_text = trim($attributes["resultCountSingleText"] ?? '') ?: 'Showing the single result';
$result_count_all_text = trim($attributes["resultCountAllText"] ?? '') ?: 'Showing all %d results';
$result_count_pagination_text = trim($attributes["resultCountMultipleText"] ?? '') ?: 'Showing %d-%d of %d results';

// Get the map settings
$hasMap = $attributes["mapHasMap"] ? 'on' : 'off';
$mapSelector = $attributes["mapSelector"] ?? '#daf-map-inner';
$mapApiKey = trim($attributes["mapApiKey"] ?? '') ?: 'YOUR_API_KEY_HERE';
$mapDefaultPinAddress = trim($attributes["mapDefaultPinAddress"] ?? '') ?: '';
$mapMouseWheel = $attributes["mapMouseWheel"] ?? false;
$mapMobileDragging = $attributes["mapMobileDragging"] ?? false;
$mapDefaultZoom = trim($attributes["mapDefaultZoom"] ?? '') ?: '18';
$showAllMarkers = $attributes["mapShowAll"] ? 'on' : 'off';
$showAllCount = trim($attributes["mapShowAllCount"] ?? '') ?: '-1';
$infoviewLayout = $attributes["infoviewLayout"] ?? 'none';
$customIcon = $attributes["mapCustomIcon"] ?? '';
$tooltipShortcode = trim($attributes["mapTooltipShortcode"] ?? '') ?: '';
$infoviewLayoutAjax = $attributes["infoviewLayoutAjax"] ?? 'off';
$hideMarketLabel = $attributes["mapHideMarketLabel"] ? 'on' : 'off';
$clusterMarkers = $attributes["mapCluster"] ? 'on' : 'off';
$centerFirstPost = $attributes["mapCenterFirstPost"] ? 'on' : 'off';

// Get the loop templates settings
$enable_overlay = $attributes["loopTemplatesEnableOverlay"] ? 'on' : 'off';
$show_rating = $attributes["loopTemplatesEnableRating"] ? 'on' : 'off';
$show_price = $attributes["loopTemplatesEnablePrice"] ? 'on' : 'off';
$show_excerpt = $attributes["loopTemplatesEnableExcerpt"] ? 'on' : 'off';
$show_excerpt_list_view = $attributes["loopTemplatesShowExcerptListView"] ? 'on' : 'off';
$show_add_to_cart = $attributes["loopTemplatesEnableAddToCart"] ? 'on' : 'off';
$show_variations = $attributes["loopTemplatesEnableVariations"] ? 'on' : 'off';
$show_featured_image = $attributes["loopTemplatesFeaturedImage"] ? 'on' : 'off';
$featured_image_size = $attributes["loopTemplatesFeaturedImageSize"] ?? 'full';
$show_title = $attributes["loopTemplatesPostTitle"] ? 'on' : 'off';
$show_read_more = $attributes["loopTemplatesReadMore"] ? 'on' : 'off';
$read_more_text = trim($attributes["loopTemplatesReadMoreText"] ?? '') ?: 'Read More';
$button_fullwidth = $attributes["loopTemplatesButtonFullwidth"] ? 'on' : 'off';
$show_author = $attributes["loopTemplatesAuthor"] ? 'on' : 'off';
$show_date = $attributes["loopTemplatesDate"] ? 'on' : 'off';
$date_format = trim($attributes["loopTemplatesDateFormat"] ?? '') ?: 'F j, Y';
$show_categories = $attributes["loopTemplatesCategories"] ? 'on' : 'off';
$show_categories_count = $attributes["loopTemplatesCategoriesCount"] ? 'on' : 'off';
$show_tags = $attributes["loopTemplatesTags"] ? 'on' : 'off';
$show_content = $attributes["loopTemplatesContentDisplay"] ?? 'excerpt';
$excerpt_length = $attributes["loopTemplatesExcerptLength"] ?? '270';
$excerpt_more = trim($attributes["loopTemplatesExcerptMoreText"] ?? '') ?: '...';
$show_comments = $attributes["loopTemplatesCommentCount"] ? 'on' : 'off';
$meta_separator = trim($attributes["loopTemplatesMetaSeparator"] ?? '') ?: '|';
if ( function_exists( 'de_daf_wpml_register_and_translate' ) && class_exists( 'DE_DAF_WPML_String_Keys' ) ) {
	$daf_al_ctx = 'Divi Ajax Filter - Archive Loop';
	$daf_al_n   = function ( $suffix ) use ( $daf_gb_wpml_post_id, $block_id ) {
		return DE_DAF_WPML_String_Keys::name( 'gb-archive-loop', $daf_gb_wpml_post_id, $block_id, $suffix );
	};
	$no_posts_layout_text         = de_daf_wpml_register_and_translate( $daf_al_ctx, $daf_al_n( 'noResultsText' ), $no_posts_layout_text );
	$loadmore_text                = de_daf_wpml_register_and_translate( $daf_al_ctx, $daf_al_n( 'loadMoreText' ), $loadmore_text );
	$loadmore_text_loading        = de_daf_wpml_register_and_translate( $daf_al_ctx, $daf_al_n( 'loadMoreTextLoading' ), $loadmore_text_loading );
	$result_count_single_text     = de_daf_wpml_register_and_translate( $daf_al_ctx, $daf_al_n( 'resultCountSingleText' ), $result_count_single_text );
	$result_count_all_text        = de_daf_wpml_register_and_translate( $daf_al_ctx, $daf_al_n( 'resultCountAllText' ), $result_count_all_text );
	$result_count_pagination_text = de_daf_wpml_register_and_translate( $daf_al_ctx, $daf_al_n( 'resultCountMultipleText' ), $result_count_pagination_text );
	$read_more_text               = de_daf_wpml_register_and_translate( $daf_al_ctx, $daf_al_n( 'loopTemplatesReadMoreText' ), $read_more_text );
	if ( '' !== trim( (string) $excerpt_more ) ) {
		$excerpt_more = de_daf_wpml_register_and_translate( $daf_al_ctx, $daf_al_n( 'loopTemplatesExcerptMoreText' ), $excerpt_more );
	}
	if ( '' !== trim( (string) $meta_separator ) ) {
		$meta_separator = de_daf_wpml_register_and_translate( $daf_al_ctx, $daf_al_n( 'loopTemplatesMetaSeparator' ), $meta_separator );
	}
}
$contentVisibility = $attributes["loopTemplatesContentVisibility"] ?? 'hover';
$imageHoverAnimation = $attributes["loopTemplatesImageHoverAnimation"] ?? 'none';
$contentAlignment = $attributes["loopTemplatesContentAlignment"] ?? 'center_center';
$colorTheme = $attributes["loopTemplatesColorTheme"] ?? 'light';
$sameHeight = $attributes["loopTemplatesSameHeight"] ? 'on' : 'off';
$imageMinHeight = $attributes["loopTemplatesImageMinHeight"] ?? 0;
$imageMaxHeight = $attributes["loopTemplatesImageMaxHeight"] ?? 0;

// Get the style settings
$backgroundType = $attributes["backgroundType"] ?? '';
$backgroundColor = $attributes["backgroundColor"] ?? '';
$gradientPrimary = $attributes["gradientPrimary"] ?? '';
$gradientSecondary = $attributes["gradientSecondary"] ?? '';
$gradientType = $attributes["gradientType"] ?? '';
$backgroundImage = $attributes["backgroundImage"] ?? '';
$backgroundVideo = $attributes["backgroundVideo"] ?? '';

// Get the style Text settings
$text_align       = isset( $attributes['textAlign'] ) ? esc_attr( $attributes['textAlign'] ) : 'left';
$text_shadow_type = isset( $attributes['textShadowType'] ) ? esc_attr( $attributes['textShadowType'] ) : 'none';
$text_shadow_h     = isset( $attributes['textShadowH'] ) && trim( $attributes['textShadowH'] ) !== '' ? esc_attr( $attributes['textShadowH'] ) : '0';
$text_shadow_v     = isset( $attributes['textShadowV'] ) && trim( $attributes['textShadowV'] ) !== '' ? esc_attr( $attributes['textShadowV'] ) : '0';
$text_shadow_blur  = isset( $attributes['textShadowBlur'] ) && trim( $attributes['textShadowBlur'] ) !== '' ? esc_attr( $attributes['textShadowBlur'] ) : '0.3em';
$text_shadow_color = isset( $attributes['textShadowColor'] ) && trim( $attributes['textShadowColor'] ) !== '' ? esc_attr( $attributes['textShadowColor'] ) : '#000000';

// Get the style No Posts Text settings
$no_results_font_styles     = isset( $attributes['noResultsFontStyles'] ) && is_array( $attributes['noResultsFontStyles'] ) ? $attributes['noResultsFontStyles'] : [];
$no_results_text_color      = isset( $attributes['noResultsTextColor'] ) ? esc_attr( $attributes['noResultsTextColor'] ) : '#666666';
$no_results_font_size       = isset( $attributes['noResultsFontSize'] ) ? esc_attr( $attributes['noResultsFontSize'] ) : '16px';
$no_results_font_weight     = isset( $attributes['noResultsFontWeight'] ) ? esc_attr( $attributes['noResultsFontWeight'] ) : '400';
$no_results_letter_spacing  = isset( $attributes['noResultsLetterSpacing'] ) ? esc_attr( $attributes['noResultsLetterSpacing'] ) : '0px';
$no_results_line_height     = isset( $attributes['noResultsLineHeight'] ) ? esc_attr( $attributes['noResultsLineHeight'] ) : '1.7em';
$no_results_text_align      = isset( $attributes['noResultsTextAlign'] ) ? esc_attr( $attributes['noResultsTextAlign'] ) : 'center';
$no_results_text_shadow_type  = isset( $attributes['noResultsTextShadowType'] ) ? esc_attr( $attributes['noResultsTextShadowType'] ) : 'none';
$no_results_text_shadow_h     = isset( $attributes['noResultsTextShadowH'] ) && trim( $attributes['noResultsTextShadowH'] ) !== '' ? esc_attr( $attributes['noResultsTextShadowH'] ) : '0em';
$no_results_text_shadow_v     = isset( $attributes['noResultsTextShadowV'] ) && trim( $attributes['noResultsTextShadowV'] ) !== '' ? esc_attr( $attributes['noResultsTextShadowV'] ) : '0em';
$no_results_text_shadow_blur  = isset( $attributes['noResultsTextShadowBlur'] ) && trim( $attributes['noResultsTextShadowBlur'] ) !== '' ? esc_attr( $attributes['noResultsTextShadowBlur'] ) : '0.3em';
$no_results_text_shadow_color = isset( $attributes['noResultsTextShadowColor'] ) && trim( $attributes['noResultsTextShadowColor'] ) !== '' ? esc_attr( $attributes['noResultsTextShadowColor'] ) : '#000000';
$no_results_bg_color          = isset( $attributes['noResultsBgColor'] ) ? esc_attr( $attributes['noResultsBgColor'] ) : '';

// Get No Posts Text Border settings
$noResultsBorder = $attributes['noResultsBorder'] ?? [];
$no_results_border_width = $noResultsBorder['width'] ?? '0px';
$no_results_border_width = is_numeric( $no_results_border_width ) ? $no_results_border_width . 'px' : $no_results_border_width;
$no_results_border_style = $noResultsBorder['style'] ?? 'solid';
$no_results_border_color = $noResultsBorder['color'] ?? '#000000';
$no_results_border_side  = $noResultsBorder['side'] ?? 'all';
$no_results_border_radius = $noResultsBorder['radius'] ?? [];
$no_results_border_radius_top_left = $no_results_border_radius['topLeft'] ?? '0px';
$no_results_border_radius_top_left = is_numeric( $no_results_border_radius_top_left ) ? $no_results_border_radius_top_left . 'px' : $no_results_border_radius_top_left;
$no_results_border_radius_top_right = $no_results_border_radius['topRight'] ?? '0px';
$no_results_border_radius_top_right = is_numeric( $no_results_border_radius_top_right ) ? $no_results_border_radius_top_right . 'px' : $no_results_border_radius_top_right;
$no_results_border_radius_bottom_left = $no_results_border_radius['bottomLeft'] ?? '0px';
$no_results_border_radius_bottom_left = is_numeric( $no_results_border_radius_bottom_left ) ? $no_results_border_radius_bottom_left . 'px' : $no_results_border_radius_bottom_left;
$no_results_border_radius_bottom_right = $no_results_border_radius['bottomRight'] ?? '0px';
$no_results_border_radius_bottom_right = is_numeric( $no_results_border_radius_bottom_right ) ? $no_results_border_radius_bottom_right . 'px' : $no_results_border_radius_bottom_right;

// Get the style Pagination settings
$pagination_font_styles     = isset( $attributes['paginationFontStyles'] ) && is_array( $attributes['paginationFontStyles'] ) ? $attributes['paginationFontStyles'] : [];
$pagination_text_color      = isset( $attributes['paginationTextColor'] ) ? esc_attr( $attributes['paginationTextColor'] ) : '#000000';
$pagination_font_size       = isset( $attributes['paginationFontSize'] ) ? esc_attr( $attributes['paginationFontSize'] ) : '14px';
$pagination_font_Weight       = isset( $attributes['paginationFontWeight'] ) ? esc_attr( $attributes['paginationFontWeight'] ) : '400';
$pagination_letter_spacing  = isset( $attributes['paginationLetterSpacing'] ) ? esc_attr( $attributes['paginationLetterSpacing'] ) : '0px';
$pagination_line_height     = isset( $attributes['paginationLineHeight'] ) ? esc_attr( $attributes['paginationLineHeight'] ) : '1.7px';
$pagination_text_align      = isset( $attributes['paginationTextAlign'] ) ? esc_attr( $attributes['paginationTextAlign'] ) : 'left';
$pagination_bg_color        = isset( $attributes['paginationBgColor'] ) ? esc_attr( $attributes['paginationBgColor'] ) : 'transparent';
$pagination_text_shadow_type  = isset( $attributes['paginationTextShadowType'] ) ? esc_attr( $attributes['paginationTextShadowType'] ) : 'none';
$pagination_text_shadow_h     = isset( $attributes['paginationTextShadowH'] ) && trim( $attributes['paginationTextShadowH'] ) !== '' ? esc_attr( $attributes['paginationTextShadowH'] ) : '0em';
$pagination_text_shadow_v     = isset( $attributes['paginationTextShadowV'] ) && trim( $attributes['paginationTextShadowV'] ) !== '' ? esc_attr( $attributes['paginationTextShadowV'] ) : '0em';
$pagination_text_shadow_blur  = isset( $attributes['paginationTextShadowBlur'] ) && trim( $attributes['paginationTextShadowBlur'] ) !== '' ? esc_attr( $attributes['paginationTextShadowBlur'] ) : '0.3em';
$pagination_text_shadow_color = isset( $attributes['paginationTextShadowColor'] ) && trim( $attributes['paginationTextShadowColor'] ) !== '' ? esc_attr( $attributes['paginationTextShadowColor'] ) : '#000000';

// Get Pagination Border settings
$paginationBorder = $attributes['paginationBorder'] ?? [];
$paginationBorderWidth = $paginationBorder['width'] ?? '0px';
$paginationBorderWidth = is_numeric($paginationBorderWidth) ? $paginationBorderWidth . 'px' : $paginationBorderWidth;
$paginationBorderStyle = $paginationBorder['style'] ?? 'solid';
$paginationBorderColor = $paginationBorder['color'] ?? '#000000';
$paginationBorderSide = $paginationBorder['side'] ?? 'all';
$paginationBorderRadius = $paginationBorder['radius'] ?? [];
$paginationBorderRadiusTopLeft = $paginationBorderRadius['topLeft'] ?? '0px';
$paginationBorderRadiusTopLeft = is_numeric($paginationBorderRadiusTopLeft) ? $paginationBorderRadiusTopLeft . 'px' : $paginationBorderRadiusTopLeft;
$paginationBorderRadiusTopRight = $paginationBorderRadius['topRight'] ?? '0px';
$paginationBorderRadiusTopRight = is_numeric($paginationBorderRadiusTopRight) ? $paginationBorderRadiusTopRight . 'px' : $paginationBorderRadiusTopRight;
$paginationBorderRadiusBottomLeft = $paginationBorderRadius['bottomLeft'] ?? '0px';
$paginationBorderRadiusBottomLeft = is_numeric($paginationBorderRadiusBottomLeft) ? $paginationBorderRadiusBottomLeft . 'px' : $paginationBorderRadiusBottomLeft;
$paginationBorderRadiusBottomRight = $paginationBorderRadius['bottomRight'] ?? '0px';
$paginationBorderRadiusBottomRight = is_numeric($paginationBorderRadiusBottomRight) ? $paginationBorderRadiusBottomRight . 'px' : $paginationBorderRadiusBottomRight;

// Get the style Active Pagination settings
$active_pagination_font_styles     = isset( $attributes['activePaginationFontStyles'] ) && is_array( $attributes['activePaginationFontStyles'] ) ? $attributes['activePaginationFontStyles'] : [];
$active_pagination_text_color      = isset( $attributes['activePaginationTextColor'] ) ? esc_attr( $attributes['activePaginationTextColor'] ) : '#000000';
$active_pagination_font_size       = isset( $attributes['activePaginationFontSize'] ) ? esc_attr( $attributes['activePaginationFontSize'] ) : '14px';
$active_pagination_font_Weight     = isset( $attributes['activePaginationFontWeight'] ) ? esc_attr( $attributes['activePaginationFontWeight'] ) : '400';
$active_pagination_letter_spacing  = isset( $attributes['activePaginationLetterSpacing'] ) ? esc_attr( $attributes['activePaginationLetterSpacing'] ) : '0px';
$active_pagination_line_height     = isset( $attributes['activePaginationLineHeight'] ) ? esc_attr( $attributes['activePaginationLineHeight'] ) : '1.7px';
$active_pagination_text_align      = isset( $attributes['activePaginationTextAlign'] ) ? esc_attr( $attributes['activePaginationTextAlign'] ) : 'left';
$active_pagination_bg_color        = isset( $attributes['paginationActiveBgColor'] ) ? esc_attr( $attributes['paginationActiveBgColor'] ) : 'transparent';
$active_pagination_text_shadow_type  = isset( $attributes['activePaginationTextShadowType'] ) ? esc_attr( $attributes['activePaginationTextShadowType'] ) : 'none';
$active_pagination_text_shadow_h     = isset( $attributes['activePaginationTextShadowH'] ) && trim( $attributes['activePaginationTextShadowH'] ) !== '' ? esc_attr( $attributes['activePaginationTextShadowH'] ) : '0em';
$active_pagination_text_shadow_v     = isset( $attributes['activePaginationTextShadowV'] ) && trim( $attributes['activePaginationTextShadowV'] ) !== '' ? esc_attr( $attributes['activePaginationTextShadowV'] ) : '0em';
$active_pagination_text_shadow_blur  = isset( $attributes['activePaginationTextShadowBlur'] ) && trim( $attributes['activePaginationTextShadowBlur'] ) !== '' ? esc_attr( $attributes['activePaginationTextShadowBlur'] ) : '0.3em';
$active_pagination_text_shadow_color = isset( $attributes['activePaginationTextShadowColor'] ) && trim( $attributes['activePaginationTextShadowColor'] ) !== '' ? esc_attr( $attributes['activePaginationTextShadowColor'] ) : '#000000';

// Get the style Active Pagination settings
$buttonLoopTemplateVisibility = $attributes["buttonLoopTemplateVisibility"] ?? false;
$buttonLoopTemplateBackgroundType = $attributes["buttonLoopTemplateBackgroundType"] ?? '';
$buttonLoopTemplateBackgroundColor = $attributes["buttonLoopTemplateBackgroundColor"] ?? '';
$buttonLoopTemplateGradientPrimary = $attributes["buttonLoopTemplateGradientPrimary"] ?? '';
$buttonLoopTemplateGradientSecondary = $attributes["buttonLoopTemplateGradientSecondary"] ?? '';
$buttonLoopTemplateGradientType = $attributes["buttonLoopTemplateGradientType"] ?? '';
$buttonLoopTemplateBackgroundImage = $attributes["buttonLoopTemplateBackgroundImage"] ?? '';
$buttonLoopTemplateBackgroundVideo = $attributes["buttonLoopTemplateBackgroundVideo"] ?? '';
$buttonLoopTemplateBorder = $attributes['buttonLoopTemplateBorder'];
$buttonLoopTemplateFontStyles = $attributes['buttonLoopTemplateFontStyles'];
$buttonLoopTemplateTextAlign = $attributes['buttonLoopTemplateTextAlign'] ?? '';
$buttonLoopTemplateTextColor = $attributes['buttonLoopTemplateTextColor'] ?? '';
$buttonLoopTemplateFontSize = isset( $attributes['buttonLoopTemplateFontSize'] ) ? esc_attr( $attributes['buttonLoopTemplateFontSize'] ) : '14px';
$buttonLoopTemplateFontWeight = isset( $attributes['buttonLoopTemplateFontWeight'] ) ? esc_attr( $attributes['buttonLoopTemplateFontWeight'] ) : '400';
$buttonLoopTemplateLetterSpacing = isset( $attributes['buttonLoopTemplateLetterSpacing'] ) ? esc_attr( $attributes['buttonLoopTemplateLetterSpacing'] ) : '0px';
$buttonLoopTemplateLineHeight = isset( $attributes['buttonLoopTemplateLineHeight'] ) ? esc_attr( $attributes['buttonLoopTemplateLineHeight'] ) : '1.7px';
$buttonLoopTemplateTextShadowType = isset( $attributes['buttonLoopTemplateTextShadowType'] ) ? esc_attr( $attributes['buttonLoopTemplateTextShadowType'] ) : 'none';
$buttonLoopTemplateTextShadowH = isset( $attributes['buttonLoopTemplateTextShadowH'] ) && trim( $attributes['buttonLoopTemplateTextShadowH'] ) !== '' ? esc_attr( $attributes['buttonLoopTemplateTextShadowH'] ) : '0em';
$buttonLoopTemplateTextShadowV = isset( $attributes['buttonLoopTemplateTextShadowV'] ) && trim( $attributes['buttonLoopTemplateTextShadowV'] ) !== '' ? esc_attr( $attributes['buttonLoopTemplateTextShadowV'] ) : '0em';
$buttonLoopTemplateTextShadowBlur = isset( $attributes['buttonLoopTemplateTextShadowBlur'] ) && trim( $attributes['buttonLoopTemplateTextShadowBlur'] ) !== '' ? esc_attr( $attributes['buttonLoopTemplateTextShadowBlur'] ) : '0.3em';
$buttonLoopTemplateTextShadowColor = isset( $attributes['buttonLoopTemplateTextShadowColor'] ) && trim( $attributes['buttonLoopTemplateTextShadowColor'] ) !== '' ? esc_attr( $attributes['buttonLoopTemplateTextShadowColor'] ) : '#000000';
$buttonLoopTemplateSpacing = $attributes['buttonLoopTemplateSpacing'] ?? [];
$blts_margin = $buttonLoopTemplateSpacing['margin'] ?? [];
$blts_padding = $buttonLoopTemplateSpacing['padding'] ?? [];
$blts_top_margin = daf_normalize_spacing_value($blts_margin['top'] ?? null, '0');
$blts_right_margin = daf_normalize_spacing_value($blts_margin['right'] ?? null, '0');
$blts_bottom_margin = daf_normalize_spacing_value($blts_margin['bottom'] ?? null, '0');
$blts_left_margin = daf_normalize_spacing_value($blts_margin['left'] ?? null, '0');
$blts_top_padding = daf_normalize_spacing_value($blts_padding['top'] ?? null, '0');
$blts_right_padding = daf_normalize_spacing_value($blts_padding['right'] ?? null, '0');
$blts_bottom_padding = daf_normalize_spacing_value($blts_padding['bottom'] ?? null, '0');
$blts_left_padding = daf_normalize_spacing_value($blts_padding['left'] ?? null, '0');
$buttonLoopTemplateBoxShadowType = isset( $attributes['buttonLoopTemplateBoxShadowType'] ) ? esc_attr( $attributes['buttonLoopTemplateBoxShadowType'] ) : 'none';
$buttonLoopTemplateBoxShadowPosition = isset( $attributes['buttonLoopTemplateBoxShadowPosition'] ) ? esc_attr( $attributes['buttonLoopTemplateBoxShadowPosition'] ) : 'outerShadow';
$buttonLoopTemplateBoxShadowH = isset( $attributes['buttonLoopTemplateBoxShadowH'] ) && trim( $attributes['buttonLoopTemplateBoxShadowH'] ) !== '' ? esc_attr( $attributes['buttonLoopTemplateBoxShadowH'] ) : '0em';
$buttonLoopTemplateBoxShadowV = isset( $attributes['buttonLoopTemplateBoxShadowV'] ) && trim( $attributes['buttonLoopTemplateBoxShadowV'] ) !== '' ? esc_attr( $attributes['buttonLoopTemplateBoxShadowV'] ) : '0em';
$buttonLoopTemplateBoxShadowBlur = isset( $attributes['buttonLoopTemplateBoxShadowBlur'] ) && trim( $attributes['buttonLoopTemplateBoxShadowBlur'] ) !== '' ? esc_attr( $attributes['buttonLoopTemplateBoxShadowBlur'] ) : '0.3em';
$buttonLoopTemplateBoxShadowSpread = isset( $attributes['buttonLoopTemplateBoxShadowSpread'] ) && trim( $attributes['buttonLoopTemplateBoxShadowSpread'] ) !== '' ? esc_attr( $attributes['buttonLoopTemplateBoxShadowSpread'] ) : '0';
$buttonLoopTemplateBoxShadowColor = isset( $attributes['buttonLoopTemplateBoxShadowColor'] ) && trim( $attributes['buttonLoopTemplateBoxShadowColor'] ) !== '' ? esc_attr( $attributes['buttonLoopTemplateBoxShadowColor'] ) : '#000000';
$buttonLoopTemplateAlign = $attributes['buttonLoopTemplateAlign'] ?? [];
$buttonLoopTemplateIconVisibility = $attributes['buttonLoopTemplateIconVisibility'] ?? false;
$buttonLoopTemplateIcon = daf_render_svg_from_array($attributes['buttonLoopTemplateIcon']['svg']) ?? '';
$buttonLoopTemplateIconColor = $attributes['buttonLoopTemplateIconColor'] ?? '#2ea3f2';
$buttonLoopTemplateIconPlacement = $attributes['buttonLoopTemplateIconPlacement'] ?? '';
$buttonLoopTemplateIconShowOnHover = $attributes['buttonLoopTemplateIconShowOnHover'] ?? false;

// Get the style Load More settings
$buttonLoadMoreVisibility = $attributes["buttonLoadMoreVisibility"] ?? false;
$buttonLoadMoreBackgroundType = $attributes["buttonLoadMoreBackgroundType"] ?? '';
$buttonLoadMoreBackgroundColor = $attributes["buttonLoadMoreBackgroundColor"] ?? '';
$buttonLoadMoreGradientPrimary = $attributes["buttonLoadMoreGradientPrimary"] ?? '';
$buttonLoadMoreGradientSecondary = $attributes["buttonLoadMoreGradientSecondary"] ?? '';
$buttonLoadMoreGradientType = $attributes["buttonLoadMoreGradientType"] ?? '';
$buttonLoadMoreBackgroundImage = $attributes["buttonLoadMoreBackgroundImage"] ?? '';
$buttonLoadMoreBackgroundVideo = $attributes["buttonLoadMoreBackgroundVideo"] ?? '';
$buttonLoadMoreBorder = $attributes['buttonLoadMoreBorder'];
$buttonLoadMoreFontStyles = $attributes['buttonLoadMoreFontStyles'];
$buttonLoadMoreTextAlign = $attributes['buttonLoadMoreTextAlign'] ?? '';
$buttonLoadMoreTextColor = $attributes['buttonLoadMoreTextColor'] ?? '';
$buttonLoadMoreFontSize = isset( $attributes['buttonLoadMoreFontSize'] ) ? esc_attr( $attributes['buttonLoadMoreFontSize'] ) : '14px';
$buttonLoadMoreFontWeight = isset( $attributes['buttonLoadMoreFontWeight'] ) ? esc_attr( $attributes['buttonLoadMoreFontWeight'] ) : '400';
$buttonLoadMoreLetterSpacing = isset( $attributes['buttonLoadMoreLetterSpacing'] ) ? esc_attr( $attributes['buttonLoadMoreLetterSpacing'] ) : '0px';
$buttonLoadMoreLineHeight = isset( $attributes['buttonLoadMoreLineHeight'] ) ? esc_attr( $attributes['buttonLoadMoreLineHeight'] ) : '1.7px';
$buttonLoadMoreTextShadowType = isset( $attributes['buttonLoadMoreTextShadowType'] ) ? esc_attr( $attributes['buttonLoadMoreTextShadowType'] ) : 'none';
$buttonLoadMoreTextShadowH = isset( $attributes['buttonLoadMoreTextShadowH'] ) && trim( $attributes['buttonLoadMoreTextShadowH'] ) !== '' ? esc_attr( $attributes['buttonLoadMoreTextShadowH'] ) : '0em';
$buttonLoadMoreTextShadowV = isset( $attributes['buttonLoadMoreTextShadowV'] ) && trim( $attributes['buttonLoadMoreTextShadowV'] ) !== '' ? esc_attr( $attributes['buttonLoadMoreTextShadowV'] ) : '0em';
$buttonLoadMoreTextShadowBlur = isset( $attributes['buttonLoadMoreTextShadowBlur'] ) && trim( $attributes['buttonLoadMoreTextShadowBlur'] ) !== '' ? esc_attr( $attributes['buttonLoadMoreTextShadowBlur'] ) : '0.3em';
$buttonLoadMoreTextShadowColor = isset( $attributes['buttonLoadMoreTextShadowColor'] ) && trim( $attributes['buttonLoadMoreTextShadowColor'] ) !== '' ? esc_attr( $attributes['buttonLoadMoreTextShadowColor'] ) : '#000000';
$buttonLoadMoreSpacing = $attributes['buttonLoadMoreSpacing'] ?? [];
$blm_margin = $buttonLoadMoreSpacing['margin'] ?? [];
$blm_padding = $buttonLoadMoreSpacing['padding'] ?? [];
$blm_top_margin = daf_normalize_spacing_value($blm_margin['top'] ?? null, '0');
$blm_right_margin = daf_normalize_spacing_value($blm_margin['right'] ?? null, '0');
$blm_bottom_margin = daf_normalize_spacing_value($blm_margin['bottom'] ?? null, '0');
$blm_left_margin = daf_normalize_spacing_value($blm_margin['left'] ?? null, '0');
$blm_top_padding = daf_normalize_spacing_value($blm_padding['top'] ?? null, '0');
$blm_right_padding = daf_normalize_spacing_value($blm_padding['right'] ?? null, '0');
$blm_bottom_padding = daf_normalize_spacing_value($blm_padding['bottom'] ?? null, '0');
$blm_left_padding = daf_normalize_spacing_value($blm_padding['left'] ?? null, '0');
$buttonLoadMoreBoxShadowType = isset( $attributes['buttonLoadMoreBoxShadowType'] ) ? esc_attr( $attributes['buttonLoadMoreBoxShadowType'] ) : 'none';
$buttonLoadMoreBoxShadowPosition = isset( $attributes['buttonLoadMoreBoxShadowPosition'] ) ? esc_attr( $attributes['buttonLoadMoreBoxShadowPosition'] ) : 'outerShadow';
$buttonLoadMoreBoxShadowH = isset( $attributes['buttonLoadMoreBoxShadowH'] ) && trim( $attributes['buttonLoadMoreBoxShadowH'] ) !== '' ? esc_attr( $attributes['buttonLoadMoreBoxShadowH'] ) : '0em';
$buttonLoadMoreBoxShadowV = isset( $attributes['buttonLoadMoreBoxShadowV'] ) && trim( $attributes['buttonLoadMoreBoxShadowV'] ) !== '' ? esc_attr( $attributes['buttonLoadMoreBoxShadowV'] ) : '0em';
$buttonLoadMoreBoxShadowBlur = isset( $attributes['buttonLoadMoreBoxShadowBlur'] ) && trim( $attributes['buttonLoadMoreBoxShadowBlur'] ) !== '' ? esc_attr( $attributes['buttonLoadMoreBoxShadowBlur'] ) : '0.3em';
$buttonLoadMoreBoxShadowSpread = isset( $attributes['buttonLoadMoreBoxShadowSpread'] ) && trim( $attributes['buttonLoadMoreBoxShadowSpread'] ) !== '' ? esc_attr( $attributes['buttonLoadMoreBoxShadowSpread'] ) : '0';
$buttonLoadMoreBoxShadowColor = isset( $attributes['buttonLoadMoreBoxShadowColor'] ) && trim( $attributes['buttonLoadMoreBoxShadowColor'] ) !== '' ? esc_attr( $attributes['buttonLoadMoreBoxShadowColor'] ) : '#000000';
$buttonLoadMoreAlign = $attributes['buttonLoadMoreAlign'] ?? [];
$buttonLoadMoreIconVisibility = $attributes['buttonLoadMoreIconVisibility'] ?? false;
$buttonLoadMoreIcon = daf_render_svg_from_array($attributes['buttonLoadMoreIcon']['svg']) ?? '';
$buttonLoadMoreIconColor = $attributes['buttonLoadMoreIconColor'] ?? '#2ea3f2';
$buttonLoadMoreIconPlacement = $attributes['buttonLoadMoreIconPlacement'] ?? '';
$buttonLoadMoreIconShowOnHover = $attributes['buttonLoadMoreIconShowOnHover'] ?? false;

// Get the style view cart settings
$viewCartButtonVisibility = $attributes["viewCartButtonVisibility"] ?? false;
$viewCartButtonBackgroundType = $attributes["viewCartButtonBackgroundType"] ?? '';
$viewCartButtonBackgroundColor = $attributes["viewCartButtonBackgroundColor"] ?? '';
$viewCartButtonGradientPrimary = $attributes["viewCartButtonGradientPrimary"] ?? '';
$viewCartButtonGradientSecondary = $attributes["viewCartButtonGradientSecondary"] ?? '';
$viewCartButtonGradientType = $attributes["viewCartButtonGradientType"] ?? '';
$viewCartButtonBackgroundImage = $attributes["viewCartButtonBackgroundImage"] ?? '';
$viewCartButtonBackgroundVideo = $attributes["viewCartButtonBackgroundVideo"] ?? '';
$viewCartButtonBorder = $attributes['viewCartButtonBorder'];
$viewCartButtonFontStyles = $attributes['viewCartButtonFontStyles'];
$viewCartButtonTextAlign = $attributes['viewCartButtonTextAlign'] ?? '';
$viewCartButtonTextColor = $attributes['viewCartButtonTextColor'] ?? '';
$viewCartButtonFontSize = isset( $attributes['viewCartButtonFontSize'] ) ? esc_attr( $attributes['viewCartButtonFontSize'] ) : '14px';
$viewCartButtonFontWeight = isset( $attributes['viewCartButtonFontWeight'] ) ? esc_attr( $attributes['viewCartButtonFontWeight'] ) : '400';
$viewCartButtonLetterSpacing = isset( $attributes['viewCartButtonLetterSpacing'] ) ? esc_attr( $attributes['viewCartButtonLetterSpacing'] ) : '0px';
$viewCartButtonLineHeight = isset( $attributes['viewCartButtonLineHeight'] ) ? esc_attr( $attributes['viewCartButtonLineHeight'] ) : '1.7px';
$viewCartButtonTextShadowType = isset( $attributes['viewCartButtonTextShadowType'] ) ? esc_attr( $attributes['viewCartButtonTextShadowType'] ) : 'none';
$viewCartButtonTextShadowH = isset( $attributes['viewCartButtonTextShadowH'] ) && trim( $attributes['viewCartButtonTextShadowH'] ) !== '' ? esc_attr( $attributes['viewCartButtonTextShadowH'] ) : '0em';
$viewCartButtonTextShadowV = isset( $attributes['viewCartButtonTextShadowV'] ) && trim( $attributes['viewCartButtonTextShadowV'] ) !== '' ? esc_attr( $attributes['viewCartButtonTextShadowV'] ) : '0em';
$viewCartButtonTextShadowBlur = isset( $attributes['viewCartButtonTextShadowBlur'] ) && trim( $attributes['viewCartButtonTextShadowBlur'] ) !== '' ? esc_attr( $attributes['viewCartButtonTextShadowBlur'] ) : '0.3em';
$viewCartButtonTextShadowColor = isset( $attributes['viewCartButtonTextShadowColor'] ) && trim( $attributes['viewCartButtonTextShadowColor'] ) !== '' ? esc_attr( $attributes['viewCartButtonTextShadowColor'] ) : '#000000';
$viewCartButtonSpacing = $attributes['viewCartButtonSpacing'] ?? [];
$vcb_margin = $viewCartButtonSpacing['margin'] ?? [];
$vcb_padding = $viewCartButtonSpacing['padding'] ?? [];
$vcb_top_margin = daf_normalize_spacing_value($vcb_margin['top'] ?? null, '0');
$vcb_right_margin = daf_normalize_spacing_value($vcb_margin['right'] ?? null, '0');
$vcb_bottom_margin = daf_normalize_spacing_value($vcb_margin['bottom'] ?? null, '0');
$vcb_left_margin = daf_normalize_spacing_value($vcb_margin['left'] ?? null, '0');
$vcb_top_padding = daf_normalize_spacing_value($vcb_padding['top'] ?? null, '0');
$vcb_right_padding = daf_normalize_spacing_value($vcb_padding['right'] ?? null, '0');
$vcb_bottom_padding = daf_normalize_spacing_value($vcb_padding['bottom'] ?? null, '0');
$vcb_left_padding = daf_normalize_spacing_value($vcb_padding['left'] ?? null, '0');
$viewCartButtonBoxShadowType = isset( $attributes['viewCartButtonBoxShadowType'] ) ? esc_attr( $attributes['viewCartButtonBoxShadowType'] ) : 'none';
$viewCartButtonBoxShadowPosition = isset( $attributes['viewCartButtonBoxShadowPosition'] ) ? esc_attr( $attributes['viewCartButtonBoxShadowPosition'] ) : 'outerShadow';
$viewCartButtonBoxShadowH = isset( $attributes['viewCartButtonBoxShadowH'] ) && trim( $attributes['viewCartButtonBoxShadowH'] ) !== '' ? esc_attr( $attributes['viewCartButtonBoxShadowH'] ) : '0em';
$viewCartButtonBoxShadowV = isset( $attributes['viewCartButtonBoxShadowV'] ) && trim( $attributes['viewCartButtonBoxShadowV'] ) !== '' ? esc_attr( $attributes['viewCartButtonBoxShadowV'] ) : '0em';
$viewCartButtonBoxShadowBlur = isset( $attributes['viewCartButtonBoxShadowBlur'] ) && trim( $attributes['viewCartButtonBoxShadowBlur'] ) !== '' ? esc_attr( $attributes['viewCartButtonBoxShadowBlur'] ) : '0.3em';
$viewCartButtonBoxShadowSpread = isset( $attributes['viewCartButtonBoxShadowSpread'] ) && trim( $attributes['viewCartButtonBoxShadowSpread'] ) !== '' ? esc_attr( $attributes['viewCartButtonBoxShadowSpread'] ) : '0';
$viewCartButtonBoxShadowColor = isset( $attributes['viewCartButtonBoxShadowColor'] ) && trim( $attributes['viewCartButtonBoxShadowColor'] ) !== '' ? esc_attr( $attributes['viewCartButtonBoxShadowColor'] ) : '#000000';
$viewCartButtonAlign = $attributes['viewCartButtonAlign'] ?? [];
$viewCartButtonIconVisibility = $attributes['viewCartButtonIconVisibility'] ?? false;
$viewCartButtonIcon = daf_render_svg_from_array($attributes['viewCartButtonIcon']['svg']) ?? '';
$viewCartButtonIconColor = $attributes['viewCartButtonIconColor'] ?? '#2ea3f2';
$viewCartButtonIconPlacement = $attributes['viewCartButtonIconPlacement'] ?? '';
$viewCartButtonIconShowOnHover = $attributes['viewCartButtonIconShowOnHover'] ?? false;

// Get the style Add To Cart settings
$buttonCartVisibility = $attributes["buttonCartVisibility"] ?? false;
$buttonCartBackgroundType = $attributes["buttonCartBackgroundType"] ?? '';
$buttonCartBackgroundColor = $attributes["buttonCartBackgroundColor"] ?? '';
$buttonCartGradientPrimary = $attributes["buttonCartGradientPrimary"] ?? '';
$buttonCartGradientSecondary = $attributes["buttonCartGradientSecondary"] ?? '';
$buttonCartGradientType = $attributes["buttonCartGradientType"] ?? '';
$buttonCartBackgroundImage = $attributes["buttonCartBackgroundImage"] ?? '';
$buttonCartBackgroundVideo = $attributes["buttonCartBackgroundVideo"] ?? '';
$buttonCartBorder = $attributes['buttonCartBorder'];
$buttonCartFontStyles = $attributes['buttonCartFontStyles'];
$buttonCartTextAlign = $attributes['buttonCartTextAlign'] ?? '';
$buttonCartTextColor = $attributes['buttonCartTextColor'] ?? '';
$buttonCartFontSize = isset( $attributes['buttonCartFontSize'] ) ? esc_attr( $attributes['buttonCartFontSize'] ) : '14px';
$buttonCartFontWeight = isset( $attributes['buttonCartFontWeight'] ) ? esc_attr( $attributes['buttonCartFontWeight'] ) : '400';
$buttonCartLetterSpacing = isset( $attributes['buttonCartLetterSpacing'] ) ? esc_attr( $attributes['buttonCartLetterSpacing'] ) : '0px';
$buttonCartLineHeight = isset( $attributes['buttonCartLineHeight'] ) ? esc_attr( $attributes['buttonCartLineHeight'] ) : '1.7px';
$buttonCartTextShadowType = isset( $attributes['buttonCartTextShadowType'] ) ? esc_attr( $attributes['buttonCartTextShadowType'] ) : 'none';
$buttonCartTextShadowH = isset( $attributes['buttonCartTextShadowH'] ) && trim( $attributes['buttonCartTextShadowH'] ) !== '' ? esc_attr( $attributes['buttonCartTextShadowH'] ) : '0em';
$buttonCartTextShadowV = isset( $attributes['buttonCartTextShadowV'] ) && trim( $attributes['buttonCartTextShadowV'] ) !== '' ? esc_attr( $attributes['buttonCartTextShadowV'] ) : '0em';
$buttonCartTextShadowBlur = isset( $attributes['buttonCartTextShadowBlur'] ) && trim( $attributes['buttonCartTextShadowBlur'] ) !== '' ? esc_attr( $attributes['buttonCartTextShadowBlur'] ) : '0.3em';
$buttonCartTextShadowColor = isset( $attributes['buttonCartTextShadowColor'] ) && trim( $attributes['buttonCartTextShadowColor'] ) !== '' ? esc_attr( $attributes['buttonCartTextShadowColor'] ) : '#000000';
$buttonCartSpacing = $attributes['buttonCartSpacing'] ?? [];
$bct_margin = $buttonCartSpacing['margin'] ?? [];
$bct_padding = $buttonCartSpacing['padding'] ?? [];
$bct_top_margin = daf_normalize_spacing_value($bct_margin['top'] ?? null, '0');
$bct_right_margin = daf_normalize_spacing_value($bct_margin['right'] ?? null, '0');
$bct_bottom_margin = daf_normalize_spacing_value($bct_margin['bottom'] ?? null, '0');
$bct_left_margin = daf_normalize_spacing_value($bct_margin['left'] ?? null, '0');
$bct_top_padding = daf_normalize_spacing_value($bct_padding['top'] ?? null, '0');
$bct_right_padding = daf_normalize_spacing_value($bct_padding['right'] ?? null, '0');
$bct_bottom_padding = daf_normalize_spacing_value($bct_padding['bottom'] ?? null, '0');
$bct_left_padding = daf_normalize_spacing_value($bct_padding['left'] ?? null, '0');
$buttonCartBoxShadowType = isset( $attributes['buttonCartBoxShadowType'] ) ? esc_attr( $attributes['buttonCartBoxShadowType'] ) : 'none';
$buttonCartBoxShadowPosition = isset( $attributes['buttonCartBoxShadowPosition'] ) ? esc_attr( $attributes['buttonCartBoxShadowPosition'] ) : 'outerShadow';
$buttonCartBoxShadowH = isset( $attributes['buttonCartBoxShadowH'] ) && trim( $attributes['buttonCartBoxShadowH'] ) !== '' ? esc_attr( $attributes['buttonCartBoxShadowH'] ) : '0em';
$buttonCartBoxShadowV = isset( $attributes['buttonCartBoxShadowV'] ) && trim( $attributes['buttonCartBoxShadowV'] ) !== '' ? esc_attr( $attributes['buttonCartBoxShadowV'] ) : '0em';
$buttonCartBoxShadowBlur = isset( $attributes['buttonCartBoxShadowBlur'] ) && trim( $attributes['buttonCartBoxShadowBlur'] ) !== '' ? esc_attr( $attributes['buttonCartBoxShadowBlur'] ) : '0.3em';
$buttonCartBoxShadowSpread = isset( $attributes['buttonCartBoxShadowSpread'] ) && trim( $attributes['buttonCartBoxShadowSpread'] ) !== '' ? esc_attr( $attributes['buttonCartBoxShadowSpread'] ) : '0';
$buttonCartBoxShadowColor = isset( $attributes['buttonCartBoxShadowColor'] ) && trim( $attributes['buttonCartBoxShadowColor'] ) !== '' ? esc_attr( $attributes['buttonCartBoxShadowColor'] ) : '#000000';
$buttonCartAlign = $attributes['buttonCartAlign'] ?? [];
$buttonCartIconVisibility = $attributes['buttonCartIconVisibility'] ?? false;
$buttonCartIcon = daf_render_svg_from_array($attributes['buttonCartIcon']['svg']) ?? '';
$buttonCartIconColor = $attributes['buttonCartIconColor'] ?? '#2ea3f2';
$buttonCartIconPlacement = $attributes['buttonCartIconPlacement'] ?? '';
$buttonCartIconShowOnHover = $attributes['buttonCartIconShowOnHover'] ?? false;

// Get the style Grid/List Buttons settings
$listGridIconColor = $attributes['listGridIconColor'] ?? '';
$listGridHoverIconColor = $attributes['listGridHoverIconColor'] ?? '';
$listGridActiveIconColor = $attributes['listGridActiveIconColor'] ?? '';
$listGridIconBackgroundColor = $attributes['listGridIconBackgroundColor'] ?? '';
$listGridHoverIconBackgroundColor = $attributes['listGridHoverIconBackgroundColor'] ?? '';
$listGridActiveIconBackgroundColor = $attributes['listGridActiveIconBackgroundColor'] ?? '';
$listGridIconSpacing = $attributes['listGridIconSpacing'] ?? [];
$lgis_margin = $listGridIconSpacing['margin'] ?? [];
$lgis_padding = $listGridIconSpacing['padding'] ?? [];
$lgis_top_margin = daf_normalize_spacing_value($lgis_margin['top'] ?? null, '0');
$lgis_right_margin = daf_normalize_spacing_value($lgis_margin['right'] ?? null, '0');
$lgis_bottom_margin = daf_normalize_spacing_value($lgis_margin['bottom'] ?? null, '0');
$lgis_left_margin = daf_normalize_spacing_value($lgis_margin['left'] ?? null, '0');
$lgis_top_padding = daf_normalize_spacing_value($lgis_padding['top'] ?? null, '0');
$lgis_right_padding = daf_normalize_spacing_value($lgis_padding['right'] ?? null, '0');
$lgis_bottom_padding = daf_normalize_spacing_value($lgis_padding['bottom'] ?? null, '0');
$lgis_left_padding = daf_normalize_spacing_value($lgis_padding['left'] ?? null, '0');
$listGridIconBorder = $attributes['listGridIconBorder'];
$listGridBoxShadowType = isset( $attributes['listGridBoxShadowType'] ) ? esc_attr( $attributes['listGridBoxShadowType'] ) : 'none';
$listGridBoxShadowPosition = isset( $attributes['listGridBoxShadowPosition'] ) ? esc_attr( $attributes['listGridBoxShadowPosition'] ) : 'outerShadow';
$listGridBoxShadowH = isset( $attributes['listGridBoxShadowH'] ) && trim( $attributes['listGridBoxShadowH'] ) !== '' ? esc_attr( $attributes['listGridBoxShadowH'] ) : '0em';
$listGridBoxShadowV = isset( $attributes['listGridBoxShadowV'] ) && trim( $attributes['listGridBoxShadowV'] ) !== '' ? esc_attr( $attributes['listGridBoxShadowV'] ) : '0em';
$listGridBoxShadowBlur = isset( $attributes['listGridBoxShadowBlur'] ) && trim( $attributes['listGridBoxShadowBlur'] ) !== '' ? esc_attr( $attributes['listGridBoxShadowBlur'] ) : '0.3em';
$listGridBoxShadowSpread = isset( $attributes['listGridBoxShadowSpread'] ) && trim( $attributes['listGridBoxShadowSpread'] ) !== '' ? esc_attr( $attributes['listGridBoxShadowSpread'] ) : '0';
$listGridBoxShadowColor = isset( $attributes['listGridBoxShadowColor'] ) && trim( $attributes['listGridBoxShadowColor'] ) !== '' ? esc_attr( $attributes['listGridBoxShadowColor'] ) : '#000000';

// Get the style loop Templates Design settings
$loopTemplatesLoopItemBackgroundColor = $attributes['loopTemplatesLoopItemBackgroundColor'] ?? '';
$loopTemplatesItemSeparatorColor = $attributes['loopTemplatesItemSeparatorColor'] ?? '';

// Get the loop template card design settings
$loopTemplatesCardBorder = $attributes['loopTemplatesCardBorder'] ?? [];
$borderWidth = $loopTemplatesCardBorder['width'] ?? '0px';
$loopTemplatesCardBorderWidth = is_numeric($borderWidth) ? $borderWidth . 'px' : $borderWidth;
$loopTemplatesCardBorderStyle = $loopTemplatesCardBorder['style'] ?? 'solid';
$loopTemplatesCardBorderColor = $loopTemplatesCardBorder['color'] ?? '#000000';
$loopTemplatesCardBorderSide = $loopTemplatesCardBorder['side'] ?? 'all';
$loopTemplatesCardBorderRadius = $loopTemplatesCardBorder['radius'] ?? [];
$radiusTL = $loopTemplatesCardBorderRadius['topLeft'] ?? '0px';
$loopTemplatesCardBorderRadiusTopLeft = is_numeric($radiusTL) ? $radiusTL . 'px' : $radiusTL;
$radiusTR = $loopTemplatesCardBorderRadius['topRight'] ?? '0px';
$loopTemplatesCardBorderRadiusTopRight = is_numeric($radiusTR) ? $radiusTR . 'px' : $radiusTR;
$radiusBL = $loopTemplatesCardBorderRadius['bottomLeft'] ?? '0px';
$loopTemplatesCardBorderRadiusBottomLeft = is_numeric($radiusBL) ? $radiusBL . 'px' : $radiusBL;
$radiusBR = $loopTemplatesCardBorderRadius['bottomRight'] ?? '0px';
$loopTemplatesCardBorderRadiusBottomRight = is_numeric($radiusBR) ? $radiusBR . 'px' : $radiusBR;

$loopTemplatesCardBoxShadowType = $attributes['loopTemplatesCardBoxShadowType'] ?? 'none';
$loopTemplatesCardBoxShadowH = $attributes['loopTemplatesCardBoxShadowH'] ?? '0em';
$loopTemplatesCardBoxShadowV = $attributes['loopTemplatesCardBoxShadowV'] ?? '0em';
$loopTemplatesCardBoxShadowBlur = $attributes['loopTemplatesCardBoxShadowBlur'] ?? '0.3em';
$loopTemplatesCardBoxShadowSpread = $attributes['loopTemplatesCardBoxShadowSpread'] ?? '0';
$loopTemplatesCardBoxShadowColor = $attributes['loopTemplatesCardBoxShadowColor'] ?? '#000000';
$loopTemplatesCardBoxShadowPosition = $attributes['loopTemplatesCardBoxShadowPosition'] ?? 'outerShadow';

$loopTemplatesCardSpacing = $attributes['loopTemplatesCardSpacing'] ?? [];
$ltcs_margin = $loopTemplatesCardSpacing['margin'] ?? [];
$ltcs_padding = $loopTemplatesCardSpacing['padding'] ?? [];
$ltcs_top_margin = daf_normalize_spacing_value($ltcs_margin['top'] ?? null, '0');
$ltcs_right_margin = daf_normalize_spacing_value($ltcs_margin['right'] ?? null, '0');
$ltcs_bottom_margin = daf_normalize_spacing_value($ltcs_margin['bottom'] ?? null, '0');
$ltcs_left_margin = daf_normalize_spacing_value($ltcs_margin['left'] ?? null, '0');
$ltcs_top_padding = daf_normalize_spacing_value($ltcs_padding['top'] ?? null, '0');
$ltcs_right_padding = daf_normalize_spacing_value($ltcs_padding['right'] ?? null, '0');
$ltcs_bottom_padding = daf_normalize_spacing_value($ltcs_padding['bottom'] ?? null, '0');
$ltcs_left_padding = daf_normalize_spacing_value($ltcs_padding['left'] ?? null, '0');

$loopTemplatesCardContentSpacing = $attributes['loopTemplatesCardContentSpacing'] ?? [];
$ltccs_margin = $loopTemplatesCardContentSpacing['margin'] ?? [];
$ltccs_padding = $loopTemplatesCardContentSpacing['padding'] ?? [];
$ltccs_top_margin = daf_normalize_spacing_value($ltccs_margin['top'] ?? null, '0');
$ltccs_right_margin = daf_normalize_spacing_value($ltccs_margin['right'] ?? null, '0');
$ltccs_bottom_margin = daf_normalize_spacing_value($ltccs_margin['bottom'] ?? null, '0');
$ltccs_left_margin = daf_normalize_spacing_value($ltccs_margin['left'] ?? null, '0');
$ltccs_top_padding = daf_normalize_spacing_value($ltccs_padding['top'] ?? null, '0');
$ltccs_right_padding = daf_normalize_spacing_value($ltccs_padding['right'] ?? null, '0');
$ltccs_bottom_padding = daf_normalize_spacing_value($ltccs_padding['bottom'] ?? null, '0');
$ltccs_left_padding = daf_normalize_spacing_value($ltccs_padding['left'] ?? null, '0');

// Get the loop template image design settings
$loopTemplatesImageBorder = $attributes['loopTemplatesImageBorder'] ?? [];
$imageBorderWidth = $loopTemplatesImageBorder['width'] ?? '0px';
$loopTemplatesImageBorderWidth = is_numeric($imageBorderWidth) ? $imageBorderWidth . 'px' : $imageBorderWidth;
$loopTemplatesImageBorderStyle = $loopTemplatesImageBorder['style'] ?? 'solid';
$loopTemplatesImageBorderColor = $loopTemplatesImageBorder['color'] ?? '#000000';
$loopTemplatesImageBorderSide = $loopTemplatesImageBorder['side'] ?? 'all';
$loopTemplatesImageBorderRadius = $loopTemplatesImageBorder['radius'] ?? [];
$imageRadiusTL = $loopTemplatesImageBorderRadius['topLeft'] ?? '0px';
$loopTemplatesImageBorderRadiusTopLeft = is_numeric($imageRadiusTL) ? $imageRadiusTL . 'px' : $imageRadiusTL;
$imageRadiusTR = $loopTemplatesImageBorderRadius['topRight'] ?? '0px';
$loopTemplatesImageBorderRadiusTopRight = is_numeric($imageRadiusTR) ? $imageRadiusTR . 'px' : $imageRadiusTR;
$imageRadiusBL = $loopTemplatesImageBorderRadius['bottomLeft'] ?? '0px';
$loopTemplatesImageBorderRadiusBottomLeft = is_numeric($imageRadiusBL) ? $imageRadiusBL . 'px' : $imageRadiusBL;
$imageRadiusBR = $loopTemplatesImageBorderRadius['bottomRight'] ?? '0px';
$loopTemplatesImageBorderRadiusBottomRight = is_numeric($imageRadiusBR) ? $imageRadiusBR . 'px' : $imageRadiusBR;

$loopTemplatesImageBoxShadowType = $attributes['loopTemplatesImageBoxShadowType'] ?? 'none';
$loopTemplatesImageBoxShadowH = $attributes['loopTemplatesImageBoxShadowH'] ?? '0em';
$loopTemplatesImageBoxShadowV = $attributes['loopTemplatesImageBoxShadowV'] ?? '0em';
$loopTemplatesImageBoxShadowBlur = $attributes['loopTemplatesImageBoxShadowBlur'] ?? '0.3em';
$loopTemplatesImageBoxShadowSpread = $attributes['loopTemplatesImageBoxShadowSpread'] ?? '0';
$loopTemplatesImageBoxShadowColor = $attributes['loopTemplatesImageBoxShadowColor'] ?? '#000000';
$loopTemplatesImageBoxShadowPosition = $attributes['loopTemplatesImageBoxShadowPosition'] ?? 'outerShadow';

$loopTemplatesImageSpacing = $attributes['loopTemplatesImageSpacing'] ?? [];
$ltims_margin = $loopTemplatesImageSpacing['margin'] ?? [];
$ltims_padding = $loopTemplatesImageSpacing['padding'] ?? [];
$ltims_top_margin = daf_normalize_spacing_value($ltims_margin['top'] ?? null, '0');
$ltims_right_margin = daf_normalize_spacing_value($ltims_margin['right'] ?? null, '0');
$ltims_bottom_margin = daf_normalize_spacing_value($ltims_margin['bottom'] ?? null, '0');
$ltims_left_margin = daf_normalize_spacing_value($ltims_margin['left'] ?? null, '0');
$ltims_top_padding = daf_normalize_spacing_value($ltims_padding['top'] ?? null, '0');
$ltims_right_padding = daf_normalize_spacing_value($ltims_padding['right'] ?? null, '0');
$ltims_bottom_padding = daf_normalize_spacing_value($ltims_padding['bottom'] ?? null, '0');
$ltims_left_padding = daf_normalize_spacing_value($ltims_padding['left'] ?? null, '0');

// Get the style loop Templates Design Title Font settings
$loopTemplatesTitleFontStyles = $attributes['loopTemplatesTitleFontStyles'];
$loopTemplatesTitleTextAlign = $attributes['loopTemplatesTitleTextAlign'] ?? '';
$loopTemplatesTitleTextColor = $attributes['loopTemplatesTitleTextColor'] ?? '';
$loopTemplatesTitleFontSize = isset( $attributes['loopTemplatesTitleFontSize'] ) ? esc_attr( $attributes['loopTemplatesTitleFontSize'] ) : '14px';
$loopTemplatesTitleFontWeight = isset( $attributes['loopTemplatesTitleFontWeight'] ) ? esc_attr( $attributes['loopTemplatesTitleFontWeight'] ) : '400';
$loopTemplatesTitleLetterSpacing = isset( $attributes['loopTemplatesTitleLetterSpacing'] ) ? esc_attr( $attributes['loopTemplatesTitleLetterSpacing'] ) : '0px';
$loopTemplatesTitleLineHeight = isset( $attributes['loopTemplatesTitleLineHeight'] ) ? esc_attr( $attributes['loopTemplatesTitleLineHeight'] ) : '1.7px';
$loopTemplatesTitleTextShadowType = isset( $attributes['loopTemplatesTitleTextShadowType'] ) ? esc_attr( $attributes['loopTemplatesTitleTextShadowType'] ) : 'none';
$loopTemplatesTitleTextShadowH = isset( $attributes['loopTemplatesTitleTextShadowH'] ) && trim( $attributes['loopTemplatesTitleTextShadowH'] ) !== '' ? esc_attr( $attributes['loopTemplatesTitleTextShadowH'] ) : '0em';
$loopTemplatesTitleTextShadowV = isset( $attributes['loopTemplatesTitleTextShadowV'] ) && trim( $attributes['loopTemplatesTitleTextShadowV'] ) !== '' ? esc_attr( $attributes['loopTemplatesTitleTextShadowV'] ) : '0em';
$loopTemplatesTitleTextShadowBlur = isset( $attributes['loopTemplatesTitleTextShadowBlur'] ) && trim( $attributes['loopTemplatesTitleTextShadowBlur'] ) !== '' ? esc_attr( $attributes['loopTemplatesTitleTextShadowBlur'] ) : '0.3em';
$loopTemplatesTitleTextShadowColor = isset( $attributes['loopTemplatesTitleTextShadowColor'] ) && trim( $attributes['loopTemplatesTitleTextShadowColor'] ) !== '' ? esc_attr( $attributes['loopTemplatesTitleTextShadowColor'] ) : '#000000';

// Get the style loop Templates Design Excerpt Font settings
$loopTemplatesExcerptFontStyles = $attributes['loopTemplatesExcerptFontStyles'];
$loopTemplatesExcerptTextAlign = $attributes['loopTemplatesExcerptTextAlign'] ?? '';
$loopTemplatesExcerptTextColor = $attributes['loopTemplatesExcerptTextColor'] ?? '';
$loopTemplatesExcerptFontSize = isset( $attributes['loopTemplatesExcerptFontSize'] ) ? esc_attr( $attributes['loopTemplatesExcerptFontSize'] ) : '14px';
$loopTemplatesExcerptFontWeight = isset( $attributes['loopTemplatesExcerptFontWeight'] ) ? esc_attr( $attributes['loopTemplatesExcerptFontWeight'] ) : '400';
$loopTemplatesExcerptLetterSpacing = isset( $attributes['loopTemplatesExcerptLetterSpacing'] ) ? esc_attr( $attributes['loopTemplatesExcerptLetterSpacing'] ) : '0px';
$loopTemplatesExcerptLineHeight = isset( $attributes['loopTemplatesExcerptLineHeight'] ) ? esc_attr( $attributes['loopTemplatesExcerptLineHeight'] ) : '1.7px';
$loopTemplatesExcerptTextShadowType = isset( $attributes['loopTemplatesExcerptTextShadowType'] ) ? esc_attr( $attributes['loopTemplatesExcerptTextShadowType'] ) : 'none';
$loopTemplatesExcerptTextShadowH = isset( $attributes['loopTemplatesExcerptTextShadowH'] ) && trim( $attributes['loopTemplatesExcerptTextShadowH'] ) !== '' ? esc_attr( $attributes['loopTemplatesExcerptTextShadowH'] ) : '0em';
$loopTemplatesExcerptTextShadowV = isset( $attributes['loopTemplatesExcerptTextShadowV'] ) && trim( $attributes['loopTemplatesExcerptTextShadowV'] ) !== '' ? esc_attr( $attributes['loopTemplatesExcerptTextShadowV'] ) : '0em';
$loopTemplatesExcerptTextShadowBlur = isset( $attributes['loopTemplatesExcerptTextShadowBlur'] ) && trim( $attributes['loopTemplatesExcerptTextShadowBlur'] ) !== '' ? esc_attr( $attributes['loopTemplatesExcerptTextShadowBlur'] ) : '0.3em';
$loopTemplatesExcerptTextShadowColor = isset( $attributes['loopTemplatesExcerptTextShadowColor'] ) && trim( $attributes['loopTemplatesExcerptTextShadowColor'] ) !== '' ? esc_attr( $attributes['loopTemplatesExcerptTextShadowColor'] ) : '#000000';

// Get the style product loop Templates Design Excerpt Font settings
$loopTemplatesProductExcerptFontStyles = $attributes['loopTemplatesProductExcerptFontStyles'];
$loopTemplatesProductExcerptTextAlign = $attributes['loopTemplatesProductExcerptTextAlign'] ?? '';
$loopTemplatesProductExcerptTextColor = $attributes['loopTemplatesProductExcerptTextColor'] ?? '';
$loopTemplatesProductExcerptFontSize = isset( $attributes['loopTemplatesProductExcerptFontSize'] ) ? esc_attr( $attributes['loopTemplatesProductExcerptFontSize'] ) : '14px';
$loopTemplatesProductExcerptFontWeight = isset( $attributes['loopTemplatesProductExcerptFontWeight'] ) ? esc_attr( $attributes['loopTemplatesProductExcerptFontWeight'] ) : '400';
$loopTemplatesProductExcerptLetterSpacing = isset( $attributes['loopTemplatesProductExcerptLetterSpacing'] ) ? esc_attr( $attributes['loopTemplatesProductExcerptLetterSpacing'] ) : '0px';
$loopTemplatesProductExcerptLineHeight = isset( $attributes['loopTemplatesProductExcerptLineHeight'] ) ? esc_attr( $attributes['loopTemplatesProductExcerptLineHeight'] ) : '1.7px';
$loopTemplatesProductExcerptTextShadowType = isset( $attributes['loopTemplatesProductExcerptTextShadowType'] ) ? esc_attr( $attributes['loopTemplatesProductExcerptTextShadowType'] ) : 'none';
$loopTemplatesProductExcerptTextShadowH = isset( $attributes['loopTemplatesProductExcerptTextShadowH'] ) && trim( $attributes['loopTemplatesProductExcerptTextShadowH'] ) !== '' ? esc_attr( $attributes['loopTemplatesExcerptTextShadowH'] ) : '0em';
$loopTemplatesProductExcerptTextShadowV = isset( $attributes['loopTemplatesProductExcerptTextShadowV'] ) && trim( $attributes['loopTemplatesProductExcerptTextShadowV'] ) !== '' ? esc_attr( $attributes['loopTemplatesExcerptTextShadowV'] ) : '0em';
$loopTemplatesProductExcerptTextShadowBlur = isset( $attributes['loopTemplatesProductExcerptTextShadowBlur'] ) && trim( $attributes['loopTemplatesProductExcerptTextShadowBlur'] ) !== '' ? esc_attr( $attributes['loopTemplatesExcerptTextShadowBlur'] ) : '0.3em';
$loopTemplatesProductExcerptTextShadowColor = isset( $attributes['loopTemplatesProductExcerptTextShadowColor'] ) && trim( $attributes['loopTemplatesProductExcerptTextShadowColor'] ) !== '' ? esc_attr( $attributes['loopTemplatesExcerptTextShadowColor'] ) : '#000000';

// Get the style loop Templates Design Meta Font settings
$loopTemplatesMetaFontStyles = $attributes['loopTemplatesMetaFontStyles'];
$loopTemplatesMetaTextAlign = $attributes['loopTemplatesMetaTextAlign'] ?? '';
$loopTemplatesMetaTextColor = $attributes['loopTemplatesMetaTextColor'] ?? '';
$loopTemplatesMetaFontSize = isset( $attributes['loopTemplatesMetaFontSize'] ) ? esc_attr( $attributes['loopTemplatesMetaFontSize'] ) : '14px';
$loopTemplatesMetaFontWeight = isset( $attributes['loopTemplatesMetaFontWeight'] ) ? esc_attr( $attributes['loopTemplatesMetaFontWeight'] ) : '400';
$loopTemplatesMetaLetterSpacing = isset( $attributes['loopTemplatesMetaLetterSpacing'] ) ? esc_attr( $attributes['loopTemplatesMetaLetterSpacing'] ) : '0px';
$loopTemplatesMetaLineHeight = isset( $attributes['loopTemplatesMetaLineHeight'] ) ? esc_attr( $attributes['loopTemplatesMetaLineHeight'] ) : '1.7px';
$loopTemplatesMetaTextShadowType = isset( $attributes['loopTemplatesMetaTextShadowType'] ) ? esc_attr( $attributes['loopTemplatesMetaTextShadowType'] ) : 'none';
$loopTemplatesMetaTextShadowH = isset( $attributes['loopTemplatesMetaTextShadowH'] ) && trim( $attributes['loopTemplatesMetaTextShadowH'] ) !== '' ? esc_attr( $attributes['loopTemplatesMetaTextShadowH'] ) : '0em';
$loopTemplatesMetaTextShadowV = isset( $attributes['loopTemplatesMetaTextShadowV'] ) && trim( $attributes['loopTemplatesMetaTextShadowV'] ) !== '' ? esc_attr( $attributes['loopTemplatesMetaTextShadowV'] ) : '0em';
$loopTemplatesMetaTextShadowBlur = isset( $attributes['loopTemplatesMetaTextShadowBlur'] ) && trim( $attributes['loopTemplatesMetaTextShadowBlur'] ) !== '' ? esc_attr( $attributes['loopTemplatesMetaTextShadowBlur'] ) : '0.3em';
$loopTemplatesMetaTextShadowColor = isset( $attributes['loopTemplatesMetaTextShadowColor'] ) && trim( $attributes['loopTemplatesMetaTextShadowColor'] ) !== '' ? esc_attr( $attributes['loopTemplatesMetaTextShadowColor'] ) : '#000000';

// Get the style loop Templates Design Meta Links Font settings
$loopTemplatesMetaLinksFontStyles = $attributes['loopTemplatesMetaLinksFontStyles'];
$loopTemplatesMetaLinksTextAlign = $attributes['loopTemplatesMetaLinksTextAlign'] ?? '';
$loopTemplatesMetaLinksTextColor = $attributes['loopTemplatesMetaLinksTextColor'] ?? '';
$loopTemplatesMetaLinksFontSize = isset( $attributes['loopTemplatesMetaLinksFontSize'] ) ? esc_attr( $attributes['loopTemplatesMetaLinksFontSize'] ) : '14px';
$loopTemplatesMetaLinksFontWeight = isset( $attributes['loopTemplatesMetaLinksFontWeight'] ) ? esc_attr( $attributes['loopTemplatesMetaLinksFontWeight'] ) : '400';
$loopTemplatesMetaLinksLetterSpacing = isset( $attributes['loopTemplatesMetaLinksLetterSpacing'] ) ? esc_attr( $attributes['loopTemplatesMetaLinksLetterSpacing'] ) : '0px';
$loopTemplatesMetaLinksLineHeight = isset( $attributes['loopTemplatesMetaLinksLineHeight'] ) ? esc_attr( $attributes['loopTemplatesMetaLinksLineHeight'] ) : '1.7px';
$loopTemplatesMetaLinksTextShadowType = isset( $attributes['loopTemplatesMetaLinksTextShadowType'] ) ? esc_attr( $attributes['loopTemplatesMetaLinksTextShadowType'] ) : 'none';
$loopTemplatesMetaLinksTextShadowH = isset( $attributes['loopTemplatesMetaLinksTextShadowH'] ) && trim( $attributes['loopTemplatesMetaLinksTextShadowH'] ) !== '' ? esc_attr( $attributes['loopTemplatesMetaLinksTextShadowH'] ) : '0em';
$loopTemplatesMetaLinksTextShadowV = isset( $attributes['loopTemplatesMetaLinksTextShadowV'] ) && trim( $attributes['loopTemplatesMetaLinksTextShadowV'] ) !== '' ? esc_attr( $attributes['loopTemplatesMetaLinksTextShadowV'] ) : '0em';
$loopTemplatesMetaLinksTextShadowBlur = isset( $attributes['loopTemplatesMetaLinksTextShadowBlur'] ) && trim( $attributes['loopTemplatesMetaLinksTextShadowBlur'] ) !== '' ? esc_attr( $attributes['loopTemplatesMetaLinksTextShadowBlur'] ) : '0.3em';
$loopTemplatesMetaLinksTextShadowColor = isset( $attributes['loopTemplatesMetaLinksTextShadowColor'] ) && trim( $attributes['loopTemplatesMetaLinksTextShadowColor'] ) !== '' ? esc_attr( $attributes['loopTemplatesMetaLinksTextShadowColor'] ) : '#000000';

// Get the style loop Templates Design Content Links Font settings
$loopTemplatesContentLinksFontStyles = $attributes['loopTemplatesContentLinksFontStyles'];
$loopTemplatesContentLinksTextAlign = $attributes['loopTemplatesContentLinksTextAlign'] ?? '';
$loopTemplatesContentLinksTextColor = $attributes['loopTemplatesContentLinksTextColor'] ?? '';
$loopTemplatesContentLinksFontSize = isset( $attributes['loopTemplatesContentLinksFontSize'] ) ? esc_attr( $attributes['loopTemplatesContentLinksFontSize'] ) : '14px';
$loopTemplatesContentLinksFontWeight = isset( $attributes['loopTemplatesContentLinksFontWeight'] ) ? esc_attr( $attributes['loopTemplatesContentLinksFontWeight'] ) : '400';
$loopTemplatesContentLinksLetterSpacing = isset( $attributes['loopTemplatesContentLinksLetterSpacing'] ) ? esc_attr( $attributes['loopTemplatesContentLinksLetterSpacing'] ) : '0px';
$loopTemplatesContentLinksLineHeight = isset( $attributes['loopTemplatesContentLinksLineHeight'] ) ? esc_attr( $attributes['loopTemplatesContentLinksLineHeight'] ) : '1.7px';
$loopTemplatesContentLinksTextShadowType = isset( $attributes['loopTemplatesContentLinksTextShadowType'] ) ? esc_attr( $attributes['loopTemplatesContentLinksTextShadowType'] ) : 'none';
$loopTemplatesContentLinksTextShadowH = isset( $attributes['loopTemplatesContentLinksTextShadowH'] ) && trim( $attributes['loopTemplatesContentLinksTextShadowH'] ) !== '' ? esc_attr( $attributes['loopTemplatesContentLinksTextShadowH'] ) : '0em';
$loopTemplatesContentLinksTextShadowV = isset( $attributes['loopTemplatesContentLinksTextShadowV'] ) && trim( $attributes['loopTemplatesContentLinksTextShadowV'] ) !== '' ? esc_attr( $attributes['loopTemplatesContentLinksTextShadowV'] ) : '0em';
$loopTemplatesContentLinksTextShadowBlur = isset( $attributes['loopTemplatesContentLinksTextShadowBlur'] ) && trim( $attributes['loopTemplatesContentLinksTextShadowBlur'] ) !== '' ? esc_attr( $attributes['loopTemplatesContentLinksTextShadowBlur'] ) : '0.3em';
$loopTemplatesContentLinksTextShadowColor = isset( $attributes['loopTemplatesContentLinksTextShadowColor'] ) && trim( $attributes['loopTemplatesContentLinksTextShadowColor'] ) !== '' ? esc_attr( $attributes['loopTemplatesContentLinksTextShadowColor'] ) : '#000000';

// Get the style loop Templates Design Image Background settings
$loopTemplatesOverlayColor = $attributes['loopTemplatesOverlayColor'] ?? 'rgba(0,0,0,0.5)';

// Get the style loop Templates Design Product settings
$loopTemplatesBoxShadowType = isset( $attributes['loopTemplatesBoxShadowType'] ) ? esc_attr( $attributes['loopTemplatesBoxShadowType'] ) : 'none';
$loopTemplatesBoxShadowPosition = isset( $attributes['loopTemplatesBoxShadowPosition'] ) ? esc_attr( $attributes['loopTemplatesBoxShadowPosition'] ) : 'outerShadow';
$loopTemplatesBoxShadowH = isset( $attributes['loopTemplatesBoxShadowH'] ) && trim( $attributes['loopTemplatesBoxShadowH'] ) !== '' ? esc_attr( $attributes['loopTemplatesBoxShadowH'] ) : '0em';
$loopTemplatesBoxShadowV = isset( $attributes['loopTemplatesBoxShadowV'] ) && trim( $attributes['loopTemplatesBoxShadowV'] ) !== '' ? esc_attr( $attributes['loopTemplatesBoxShadowV'] ) : '0em';
$loopTemplatesBoxShadowBlur = isset( $attributes['loopTemplatesBoxShadowBlur'] ) && trim( $attributes['loopTemplatesBoxShadowBlur'] ) !== '' ? esc_attr( $attributes['loopTemplatesBoxShadowBlur'] ) : '0.3em';
$loopTemplatesBoxShadowSpread = isset( $attributes['loopTemplatesBoxShadowSpread'] ) && trim( $attributes['loopTemplatesBoxShadowSpread'] ) !== '' ? esc_attr( $attributes['loopTemplatesBoxShadowSpread'] ) : '0';
$loopTemplatesBoxShadowColor = isset( $attributes['loopTemplatesBoxShadowColor'] ) && trim( $attributes['loopTemplatesBoxShadowColor'] ) !== '' ? esc_attr( $attributes['loopTemplatesBoxShadowColor'] ) : '#000000';

$loopTemplatesSaleBadgeColor = $attributes['loopTemplatesSaleBadgeColor'] ?? '';
$loopTemplatesRatingStarColor = $attributes['loopTemplatesRatingStarColor'] ?? '';

// Get the style loop Templates Design Product Title Font settings
$loopTemplatesProductTitleFontStyles = $attributes['loopTemplatesProductTitleFontStyles'];
$loopTemplatesProductTitleTextAlign = $attributes['loopTemplatesProductTitleTextAlign'] ?? '';
$loopTemplatesProductTitleTextColor = $attributes['loopTemplatesProductTitleTextColor'] ?? '';
$loopTemplatesProductTitleFontSize = isset( $attributes['loopTemplatesProductTitleFontSize'] ) ? esc_attr( $attributes['loopTemplatesProductTitleFontSize'] ) : '14px';
$loopTemplatesProductTitleFontWeight = isset( $attributes['loopTemplatesProductTitleFontWeight'] ) ? esc_attr( $attributes['loopTemplatesProductTitleFontWeight'] ) : '400';
$loopTemplatesProductTitleLetterSpacing = isset( $attributes['loopTemplatesProductTitleLetterSpacing'] ) ? esc_attr( $attributes['loopTemplatesProductTitleLetterSpacing'] ) : '0px';
$loopTemplatesProductTitleLineHeight = isset( $attributes['loopTemplatesProductTitleLineHeight'] ) ? esc_attr( $attributes['loopTemplatesProductTitleLineHeight'] ) : '1.7px';
$loopTemplatesProductTitleTextShadowType = isset( $attributes['loopTemplatesProductTitleTextShadowType'] ) ? esc_attr( $attributes['loopTemplatesProductTitleTextShadowType'] ) : 'none';
$loopTemplatesProductTitleTextShadowH = isset( $attributes['loopTemplatesProductTitleTextShadowH'] ) && trim( $attributes['loopTemplatesProductTitleTextShadowH'] ) !== '' ? esc_attr( $attributes['loopTemplatesProductTitleTextShadowH'] ) : '0em';
$loopTemplatesProductTitleTextShadowV = isset( $attributes['loopTemplatesProductTitleTextShadowV'] ) && trim( $attributes['loopTemplatesProductTitleTextShadowV'] ) !== '' ? esc_attr( $attributes['loopTemplatesProductTitleTextShadowV'] ) : '0em';
$loopTemplatesProductTitleTextShadowBlur = isset( $attributes['loopTemplatesProductTitleTextShadowBlur'] ) && trim( $attributes['loopTemplatesProductTitleTextShadowBlur'] ) !== '' ? esc_attr( $attributes['loopTemplatesProductTitleTextShadowBlur'] ) : '0.3em';
$loopTemplatesProductTitleTextShadowColor = isset( $attributes['loopTemplatesProductTitleTextShadowColor'] ) && trim( $attributes['loopTemplatesProductTitleTextShadowColor'] ) !== '' ? esc_attr( $attributes['loopTemplatesProductTitleTextShadowColor'] ) : '#000000';

// Get the style loop Templates Design Product Price Font settings
$loopTemplatesPriceFontStyles = $attributes['loopTemplatesPriceFontStyles'];
$loopTemplatesPriceTextAlign = $attributes['loopTemplatesPriceTextAlign'] ?? '';
$loopTemplatesPriceTextColor = $attributes['loopTemplatesPriceTextColor'] ?? '';
$loopTemplatesPriceFontSize = isset( $attributes['loopTemplatesPriceFontSize'] ) ? esc_attr( $attributes['loopTemplatesPriceFontSize'] ) : '14px';
$loopTemplatesPriceFontWeight = isset( $attributes['loopTemplatesPriceFontWeight'] ) ? esc_attr( $attributes['loopTemplatesPriceFontWeight'] ) : '400';
$loopTemplatesPriceLetterSpacing = isset( $attributes['loopTemplatesPriceLetterSpacing'] ) ? esc_attr( $attributes['loopTemplatesPriceLetterSpacing'] ) : '0px';
$loopTemplatesPriceLineHeight = isset( $attributes['loopTemplatesPriceLineHeight'] ) ? esc_attr( $attributes['loopTemplatesPriceLineHeight'] ) : '1.7px';
$loopTemplatesPriceTextShadowType = isset( $attributes['loopTemplatesPriceTextShadowType'] ) ? esc_attr( $attributes['loopTemplatesPriceTextShadowType'] ) : 'none';
$loopTemplatesPriceTextShadowH = isset( $attributes['loopTemplatesPriceTextShadowH'] ) && trim( $attributes['loopTemplatesPriceTextShadowH'] ) !== '' ? esc_attr( $attributes['loopTemplatesPriceTextShadowH'] ) : '0em';
$loopTemplatesPriceTextShadowV = isset( $attributes['loopTemplatesPriceTextShadowV'] ) && trim( $attributes['loopTemplatesPriceTextShadowV'] ) !== '' ? esc_attr( $attributes['loopTemplatesPriceTextShadowV'] ) : '0em';
$loopTemplatesPriceTextShadowBlur = isset( $attributes['loopTemplatesPriceTextShadowBlur'] ) && trim( $attributes['loopTemplatesPriceTextShadowBlur'] ) !== '' ? esc_attr( $attributes['loopTemplatesPriceTextShadowBlur'] ) : '0.3em';
$loopTemplatesPriceTextShadowColor = isset( $attributes['loopTemplatesPriceTextShadowColor'] ) && trim( $attributes['loopTemplatesPriceTextShadowColor'] ) !== '' ? esc_attr( $attributes['loopTemplatesPriceTextShadowColor'] ) : '#000000';

// Get the style loop Templates Design Product Category Font settings
$loopTemplatesCategoryFontStyles = $attributes['loopTemplatesCategoryFontStyles'];
$loopTemplatesCategoryTextAlign = $attributes['loopTemplatesCategoryTextAlign'] ?? '';
$loopTemplatesCategoryTextColor = $attributes['loopTemplatesCategoryTextColor'] ?? '';
$loopTemplatesCategoryFontSize = isset( $attributes['loopTemplatesCategoryFontSize'] ) ? esc_attr( $attributes['loopTemplatesCategoryFontSize'] ) : '14px';
$loopTemplatesCategoryFontWeight = isset( $attributes['loopTemplatesCategoryFontWeight'] ) ? esc_attr( $attributes['loopTemplatesCategoryFontWeight'] ) : '400';
$loopTemplatesCategoryLetterSpacing = isset( $attributes['loopTemplatesCategoryLetterSpacing'] ) ? esc_attr( $attributes['loopTemplatesCategoryLetterSpacing'] ) : '0px';
$loopTemplatesCategoryLineHeight = isset( $attributes['loopTemplatesCategoryLineHeight'] ) ? esc_attr( $attributes['loopTemplatesCategoryLineHeight'] ) : '1.7px';
$loopTemplatesCategoryTextShadowType = isset( $attributes['loopTemplatesCategoryTextShadowType'] ) ? esc_attr( $attributes['loopTemplatesCategoryTextShadowType'] ) : 'none';
$loopTemplatesCategoryTextShadowH = isset( $attributes['loopTemplatesCategoryTextShadowH'] ) && trim( $attributes['loopTemplatesCategoryTextShadowH'] ) !== '' ? esc_attr( $attributes['loopTemplatesCategoryTextShadowH'] ) : '0em';
$loopTemplatesCategoryTextShadowV = isset( $attributes['loopTemplatesCategoryTextShadowV'] ) && trim( $attributes['loopTemplatesCategoryTextShadowV'] ) !== '' ? esc_attr( $attributes['loopTemplatesCategoryTextShadowV'] ) : '0em';
$loopTemplatesCategoryTextShadowBlur = isset( $attributes['loopTemplatesCategoryTextShadowBlur'] ) && trim( $attributes['loopTemplatesCategoryTextShadowBlur'] ) !== '' ? esc_attr( $attributes['loopTemplatesCategoryTextShadowBlur'] ) : '0.3em';
$loopTemplatesCategoryTextShadowColor = isset( $attributes['loopTemplatesCategoryTextShadowColor'] ) && trim( $attributes['loopTemplatesCategoryTextShadowColor'] ) !== '' ? esc_attr( $attributes['loopTemplatesCategoryTextShadowColor'] ) : '#000000';

// Get the style loop Templates Design Product Category Count Font settings
$loopTemplatesCategoryCountFontStyles = $attributes['loopTemplatesCategoryCountFontStyles'];
$loopTemplatesCategoryCountTextColor = $attributes['loopTemplatesCategoryCountTextColor'] ?? '';
$loopTemplatesCategoryCountFontSize = isset( $attributes['loopTemplatesCategoryCountFontSize'] ) ? esc_attr( $attributes['loopTemplatesCategoryCountFontSize'] ) : '14px';
$loopTemplatesCategoryCountFontWeight = isset( $attributes['loopTemplatesCategoryCountFontWeight'] ) ? esc_attr( $attributes['loopTemplatesCategoryCountFontWeight'] ) : '400';
$loopTemplatesCategoryCountLetterSpacing = isset( $attributes['loopTemplatesCategoryCountLetterSpacing'] ) ? esc_attr( $attributes['loopTemplatesCategoryCountLetterSpacing'] ) : '0px';
$loopTemplatesCategoryCountLineHeight = isset( $attributes['loopTemplatesCategoryCountLineHeight'] ) ? esc_attr( $attributes['loopTemplatesCategoryCountLineHeight'] ) : '1.7px';
$loopTemplatesCategoryCountTextShadowType = isset( $attributes['loopTemplatesCategoryCountTextShadowType'] ) ? esc_attr( $attributes['loopTemplatesCategoryCountTextShadowType'] ) : 'none';
$loopTemplatesCategoryCountTextShadowH = isset( $attributes['loopTemplatesCategoryCountTextShadowH'] ) && trim( $attributes['loopTemplatesCategoryCountTextShadowH'] ) !== '' ? esc_attr( $attributes['loopTemplatesCategoryCountTextShadowH'] ) : '0em';
$loopTemplatesCategoryCountTextShadowV = isset( $attributes['loopTemplatesCategoryCountTextShadowV'] ) && trim( $attributes['loopTemplatesCategoryCountTextShadowV'] ) !== '' ? esc_attr( $attributes['loopTemplatesCategoryCountTextShadowV'] ) : '0em';
$loopTemplatesCategoryCountTextShadowBlur = isset( $attributes['loopTemplatesCategoryCountTextShadowBlur'] ) && trim( $attributes['loopTemplatesCategoryCountTextShadowBlur'] ) !== '' ? esc_attr( $attributes['loopTemplatesCategoryCountTextShadowBlur'] ) : '0.3em';
$loopTemplatesCategoryCountTextShadowColor = isset( $attributes['loopTemplatesCategoryCountTextShadowColor'] ) && trim( $attributes['loopTemplatesCategoryCountTextShadowColor'] ) !== '' ? esc_attr( $attributes['loopTemplatesCategoryCountTextShadowColor'] ) : '#000000';

// Get the style loop Templates Design Product Tag Font settings
$loopTemplatesTagFontStyles = $attributes['loopTemplatesTagFontStyles'];
$loopTemplatesTagTextAlign = $attributes['loopTemplatesTagTextAlign'] ?? '';
$loopTemplatesTagTextColor = $attributes['loopTemplatesTagTextColor'] ?? '';
$loopTemplatesTagFontSize = isset( $attributes['loopTemplatesTagFontSize'] ) ? esc_attr( $attributes['loopTemplatesTagFontSize'] ) : '14px';
$loopTemplatesTagFontWeight = isset( $attributes['loopTemplatesTagFontWeight'] ) ? esc_attr( $attributes['loopTemplatesTagFontWeight'] ) : '400';
$loopTemplatesTagLetterSpacing = isset( $attributes['loopTemplatesTagLetterSpacing'] ) ? esc_attr( $attributes['loopTemplatesTagLetterSpacing'] ) : '0px';
$loopTemplatesTagLineHeight = isset( $attributes['loopTemplatesTagLineHeight'] ) ? esc_attr( $attributes['loopTemplatesTagLineHeight'] ) : '1.7px';
$loopTemplatesTagTextShadowType = isset( $attributes['loopTemplatesTagTextShadowType'] ) ? esc_attr( $attributes['loopTemplatesTagTextShadowType'] ) : 'none';
$loopTemplatesTagTextShadowH = isset( $attributes['loopTemplatesTagTextShadowH'] ) && trim( $attributes['loopTemplatesTagTextShadowH'] ) !== '' ? esc_attr( $attributes['loopTemplatesTagTextShadowH'] ) : '0em';
$loopTemplatesTagTextShadowV = isset( $attributes['loopTemplatesTagTextShadowV'] ) && trim( $attributes['loopTemplatesTagTextShadowV'] ) !== '' ? esc_attr( $attributes['loopTemplatesTagTextShadowV'] ) : '0em';
$loopTemplatesTagTextShadowBlur = isset( $attributes['loopTemplatesTagTextShadowBlur'] ) && trim( $attributes['loopTemplatesTagTextShadowBlur'] ) !== '' ? esc_attr( $attributes['loopTemplatesTagTextShadowBlur'] ) : '0.3em';
$loopTemplatesTagTextShadowColor = isset( $attributes['loopTemplatesTagTextShadowColor'] ) && trim( $attributes['loopTemplatesTagTextShadowColor'] ) !== '' ? esc_attr( $attributes['loopTemplatesTagTextShadowColor'] ) : '#000000';

// Get the style for the product overlay settings
$loopTemplatesShopOverlayColor = $attributes['loopTemplatesShopOverlayColor'] ?? 'rgba(0,0,0,0.5)';
$loopTemplatesOverlayIcon = daf_render_svg_from_array($attributes['loopTemplatesOverlayIcon']['svg']) ?? '';
$loopTemplatesOverlayIconColor = $attributes['loopTemplatesOverlayIconColor'] ?? '#ffffff';

// Get the style Preloader settings
$preloaderColor = $attributes['preloaderColor'] ?? '';
$preloaderBackground = $attributes['preloaderBackground'] ?? '';

// Get the style Archive Loop Sizing settings
$als_sizing = $attributes['archiveLoopSizing'];
$als_width = isset($als_sizing['Width']) && $als_sizing['Width'] != 0 ? (is_numeric($als_sizing['Width']) ? $als_sizing['Width'] . 'px' : $als_sizing['Width']) : '';
$als_maxWidth = isset($als_sizing['MaxWidth']) && $als_sizing['MaxWidth'] != 0 ? (is_numeric($als_sizing['MaxWidth']) ? $als_sizing['MaxWidth'] . 'px' : $als_sizing['MaxWidth']) : '';
$als_height = isset($als_sizing['Height']) && $als_sizing['Height'] != 0 ? (is_numeric($als_sizing['Height']) ? $als_sizing['Height'] . 'px' : $als_sizing['Height']) : '';
$als_minHeight = isset($als_sizing['MinHeight']) && $als_sizing['MinHeight'] != 0 ? (is_numeric($als_sizing['MinHeight']) ? $als_sizing['MinHeight'] . 'px' : $als_sizing['MinHeight']) : '';
$als_maxHeight = isset($als_sizing['MaxHeight']) && $als_sizing['MaxHeight'] != 0 ? (is_numeric($als_sizing['MaxHeight']) ? $als_sizing['MaxHeight'] . 'px' : $als_sizing['MaxHeight']) : '';
$als_align = $als_sizing['Align'];
$als_margin = $als_align === 'center' ? 'center' : ($als_align === 'right' ? 'flex-end' : 'flex-start');

// Get the style Archive Loop Spacing settings
$archiveLoopSpacing = $attributes['archiveLoopSpacing'] ?? [];
$alsp_margin = $archiveLoopSpacing['margin'] ?? [];
$als_padding = $archiveLoopSpacing['padding'] ?? [];
$als_top_margin    = daf_normalize_spacing_value($alsp_margin['top'] ?? null, '0');
$als_right_margin  = daf_normalize_spacing_value($alsp_margin['right'] ?? null, '0');
$als_bottom_margin = daf_normalize_spacing_value($alsp_margin['bottom'] ?? null, '0');
$als_left_margin   = daf_normalize_spacing_value($alsp_margin['left'] ?? null, '0');
$als_top_padding    = daf_normalize_spacing_value($als_padding['top'] ?? null, '0');
$als_right_padding  = daf_normalize_spacing_value($als_padding['right'] ?? null, '0');
$als_bottom_padding = daf_normalize_spacing_value($als_padding['bottom'] ?? null, '0');
$als_left_padding   = daf_normalize_spacing_value($als_padding['left'] ?? null, '0');

// Get the style Archive Loop Border settings
$archiveLoopBorder = $attributes['archiveLoopBorder'];

// Get the style Archive Loop Border settings
$archiveLoopBoxShadowType = isset( $attributes['archiveLoopBoxShadowType'] ) ? esc_attr( $attributes['archiveLoopBoxShadowType'] ) : 'none';
$archiveLoopBoxShadowPosition = isset( $attributes['archiveLoopBoxShadowPosition'] ) ? esc_attr( $attributes['archiveLoopBoxShadowPosition'] ) : 'outerShadow';
$archiveLoopBoxShadowH = isset( $attributes['archiveLoopBoxShadowH'] ) && trim( $attributes['archiveLoopBoxShadowH'] ) !== '' ? esc_attr( $attributes['archiveLoopBoxShadowH'] ) : '0em';
$archiveLoopBoxShadowV = isset( $attributes['archiveLoopBoxShadowV'] ) && trim( $attributes['archiveLoopBoxShadowV'] ) !== '' ? esc_attr( $attributes['archiveLoopBoxShadowV'] ) : '0em';
$archiveLoopBoxShadowBlur = isset( $attributes['archiveLoopBoxShadowBlur'] ) && trim( $attributes['archiveLoopBoxShadowBlur'] ) !== '' ? esc_attr( $attributes['archiveLoopBoxShadowBlur'] ) : '0.3em';
$archiveLoopBoxShadowSpread = isset( $attributes['archiveLoopBoxShadowSpread'] ) && trim( $attributes['archiveLoopBoxShadowSpread'] ) !== '' ? esc_attr( $attributes['archiveLoopBoxShadowSpread'] ) : '0';
$archiveLoopBoxShadowColor = isset( $attributes['archiveLoopBoxShadowColor'] ) && trim( $attributes['archiveLoopBoxShadowColor'] ) !== '' ? esc_attr( $attributes['archiveLoopBoxShadowColor'] ) : '#000000';

$sectionStyle = '';
$sectionStyleVideo = '';
$videoSources = [];
$buttonLoopTemplateVideoSources = [];
$buttonCartVideoSources = [];
$buttonLoadMoreVideoSources = [];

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

    foreach ( $extensions as $ext => $backgroundVideotype ) {
        $alt = $baseUrl . '.' . $ext;
        if ( $alt === $backgroundVideo ) continue;
        if ( daf_url_exists( $alt ) ) {
            $videoSources[] = [
                'src'  => esc_url( $alt ),
                'type' => $backgroundVideotype,
            ];
        }
    }
}

$text_shadow = ( $text_shadow_type !== 'none' ) ? "{$text_shadow_h} {$text_shadow_v} {$text_shadow_blur} {$text_shadow_color}" : 'none';

$pagination_text_shadow = $pagination_text_shadow_type !== 'none' ? "{$pagination_text_shadow_h} {$pagination_text_shadow_v} {$pagination_text_shadow_blur}  {$pagination_text_shadow_color}" : 'none';

$active_pagination_text_shadow = $active_pagination_text_shadow_type !== 'none' ? "{$active_pagination_text_shadow_h} {$active_pagination_text_shadow_v} {$active_pagination_text_shadow_blur}  {$active_pagination_text_shadow_color}" : 'none';

$no_results_text_shadow = $no_results_text_shadow_type !== 'none' ? "{$no_results_text_shadow_h} {$no_results_text_shadow_v} {$no_results_text_shadow_blur} {$no_results_text_shadow_color}" : 'none';

$no_results_font_css = '';
if ( ! empty( $no_results_font_styles['italic'] ) ) {
    $no_results_font_css .= 'font-style: italic;';
}
if ( ! empty( $no_results_font_styles['uppercase'] ) ) {
    $no_results_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $no_results_font_styles['capitalize'] ) ) {
    $no_results_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $no_results_font_styles['underline'] ) ) {
    $no_results_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $no_results_font_styles['strikethrough'] ) ) {
    $no_results_font_css .= 'text-decoration: line-through;';
}

$pagination_font_css = '';
if ( ! empty( $pagination_font_styles['italic'] ) ) {
    $pagination_font_css .= 'font-style: italic;';
}
if ( ! empty( $pagination_font_styles['uppercase'] ) ) {
    $pagination_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $pagination_font_styles['capitalize'] ) ) {
    $pagination_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $pagination_font_styles['underline'] ) ) {
    $pagination_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $pagination_font_styles['strikethrough'] ) ) {
    $pagination_font_css .= 'text-decoration: line-through;';
}

$ProductExcerpt_font_css = '';
if ( ! empty( $loopTemplatesProductExcerptFontStyles['italic'] ) ) {
    $ProductExcerpt_font_css .= 'font-style: italic;';
}
if ( ! empty( $loopTemplatesProductExcerptFontStyles['uppercase'] ) ) {
    $ProductExcerpt_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $loopTemplatesProductExcerptFontStyles['capitalize'] ) ) {
    $ProductExcerpt_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $loopTemplatesProductExcerptFontStyles['underline'] ) ) {
    $ProductExcerpt_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $loopTemplatesProductExcerptFontStyles['strikethrough'] ) ) {
    $ProductExcerpt_font_css .= 'text-decoration: line-through;';
}

$active_pagination_font_css = '';
if ( ! empty( $active_pagination_font_styles['italic'] ) ) {
    $active_pagination_font_css .= 'font-style: italic;';
}
if ( ! empty( $active_pagination_font_styles['uppercase'] ) ) {
    $active_pagination_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $active_pagination_font_styles['capitalize'] ) ) {
    $active_pagination_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $active_pagination_font_styles['underline'] ) ) {
    $active_pagination_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $active_pagination_font_styles['strikethrough'] ) ) {
    $active_pagination_font_css .= 'text-decoration: line-through;';
}

$buttonLoopTemplate_font_css = '';
if ( ! empty( $buttonLoopTemplateFontStyles['italic'] ) ) {
    $buttonLoopTemplate_font_css .= 'font-style: italic;';
}
if ( ! empty( $buttonLoopTemplateFontStyles['uppercase'] ) ) {
    $buttonLoopTemplate_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $buttonLoopTemplateFontStyles['capitalize'] ) ) {
    $buttonLoopTemplate_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $buttonLoopTemplateFontStyles['underline'] ) ) {
    $buttonLoopTemplate_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $buttonLoopTemplateFontStyles['strikethrough'] ) ) {
    $buttonLoopTemplate_font_css .= 'text-decoration: line-through;';
}

$buttonCart_font_css = '';
if ( ! empty( $buttonCartFontStyles['italic'] ) ) {
    $buttonCart_font_css .= 'font-style: italic;';
}
if ( ! empty( $buttonCartFontStyles['uppercase'] ) ) {
    $buttonCart_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $buttonCartFontStyles['capitalize'] ) ) {
    $buttonCart_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $buttonCartFontStyles['underline'] ) ) {
    $buttonCart_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $buttonCartFontStyles['strikethrough'] ) ) {
    $buttonCart_font_css .= 'text-decoration: line-through;';
}

$buttonLoadMore_font_css = '';
if ( ! empty( $buttonLoadMoreFontStyles['italic'] ) ) {
    $buttonLoadMore_font_css .= 'font-style: italic;';
}
if ( ! empty( $buttonLoadMoreFontStyles['uppercase'] ) ) {
    $buttonLoadMore_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $buttonLoadMoreFontStyles['capitalize'] ) ) {
    $buttonLoadMore_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $buttonLoadMoreFontStyles['underline'] ) ) {
    $buttonLoadMore_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $buttonLoadMoreFontStyles['strikethrough'] ) ) {
    $buttonLoadMore_font_css .= 'text-decoration: line-through;';
}

$loopTemplatesTitle_font_css = '';
if ( ! empty( $loopTemplatesTitleFontStyles['italic'] ) ) {
    $loopTemplatesTitle_font_css .= 'font-style: italic;';
}
if ( ! empty( $loopTemplatesTitleFontStyles['uppercase'] ) ) {
    $loopTemplatesTitle_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $loopTemplatesTitleFontStyles['capitalize'] ) ) {
    $loopTemplatesTitle_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $loopTemplatesTitleFontStyles['underline'] ) ) {
    $loopTemplatesTitle_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $loopTemplatesTitleFontStyles['strikethrough'] ) ) {
    $loopTemplatesTitle_font_css .= 'text-decoration: line-through;';
}

$loopTemplatesExcerpt_font_css = '';
if ( ! empty( $loopTemplatesExcerptFontStyles['italic'] ) ) {
    $loopTemplatesExcerpt_font_css .= 'font-style: italic;';
}
if ( ! empty( $loopTemplatesExcerptFontStyles['uppercase'] ) ) {
    $loopTemplatesExcerpt_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $loopTemplatesExcerptFontStyles['capitalize'] ) ) {
    $loopTemplatesExcerpt_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $loopTemplatesExcerptFontStyles['underline'] ) ) {
    $loopTemplatesExcerpt_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $loopTemplatesExcerptFontStyles['strikethrough'] ) ) {
    $loopTemplatesExcerpt_font_css .= 'text-decoration: line-through;';
}

$loopTemplatesMeta_font_css = '';
if ( ! empty( $loopTemplatesMetaFontStyles['italic'] ) ) {
    $loopTemplatesMeta_font_css .= 'font-style: italic;';
}
if ( ! empty( $loopTemplatesMetaFontStyles['uppercase'] ) ) {
    $loopTemplatesMeta_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $loopTemplatesMetaFontStyles['capitalize'] ) ) {
    $loopTemplatesMeta_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $loopTemplatesMetaFontStyles['underline'] ) ) {
    $loopTemplatesMeta_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $loopTemplatesMetaFontStyles['strikethrough'] ) ) {
    $loopTemplatesMeta_font_css .= 'text-decoration: line-through;';
}

$loopTemplatesMetaLinks_font_css = '';
if ( ! empty( $loopTemplatesMetaLinksFontStyles['italic'] ) ) {
    $loopTemplatesMetaLinks_font_css .= 'font-style: italic;';
}
if ( ! empty( $loopTemplatesMetaLinksFontStyles['uppercase'] ) ) {
    $loopTemplatesMetaLinks_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $loopTemplatesMetaLinksFontStyles['capitalize'] ) ) {
    $loopTemplatesMetaLinks_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $loopTemplatesMetaLinksFontStyles['underline'] ) ) {
    $loopTemplatesMetaLinks_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $loopTemplatesMetaLinksFontStyles['strikethrough'] ) ) {
    $loopTemplatesMetaLinks_font_css .= 'text-decoration: line-through;';
}

$loopTemplatesContentLinks_font_css = '';
if ( ! empty( $loopTemplatesContentLinksFontStyles['italic'] ) ) {
    $loopTemplatesContentLinks_font_css .= 'font-style: italic;';
}
if ( ! empty( $loopTemplatesContentLinksFontStyles['uppercase'] ) ) {
    $loopTemplatesContentLinks_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $loopTemplatesContentLinksFontStyles['capitalize'] ) ) {
    $loopTemplatesContentLinks_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $loopTemplatesContentLinksFontStyles['underline'] ) ) {
    $loopTemplatesContentLinks_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $loopTemplatesContentLinksFontStyles['strikethrough'] ) ) {
    $loopTemplatesContentLinks_font_css .= 'text-decoration: line-through;';
}

$loopTemplatesProductTitle_font_css = '';
if ( ! empty( $loopTemplatesProductTitleFontStyles['italic'] ) ) {
    $loopTemplatesProductTitle_font_css .= 'font-style: italic;';
}
if ( ! empty( $loopTemplatesProductTitleFontStyles['uppercase'] ) ) {
    $loopTemplatesProductTitle_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $loopTemplatesProductTitleFontStyles['capitalize'] ) ) {
    $loopTemplatesProductTitle_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $loopTemplatesProductTitleFontStyles['underline'] ) ) {
    $loopTemplatesProductTitle_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $loopTemplatesProductTitleFontStyles['strikethrough'] ) ) {
    $loopTemplatesProductTitle_font_css .= 'text-decoration: line-through;';
}

$loopTemplatesPrice_font_css = '';
if ( ! empty( $loopTemplatesPriceFontStyles['italic'] ) ) {
    $loopTemplatesPrice_font_css .= 'font-style: italic;';
}
if ( ! empty( $loopTemplatesPriceFontStyles['uppercase'] ) ) {
    $loopTemplatesPrice_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $loopTemplatesPriceFontStyles['capitalize'] ) ) {
    $loopTemplatesPrice_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $loopTemplatesPriceFontStyles['underline'] ) ) {
    $loopTemplatesPrice_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $loopTemplatesPriceFontStyles['strikethrough'] ) ) {
    $loopTemplatesPrice_font_css .= 'text-decoration: line-through;';
}

$loopTemplatesCategory_font_css = '';
if ( ! empty( $loopTemplatesCategoryFontStyles['italic'] ) ) {
    $loopTemplatesCategory_font_css .= 'font-style: italic;';
}
if ( ! empty( $loopTemplatesCategoryFontStyles['uppercase'] ) ) {
    $loopTemplatesCategory_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $loopTemplatesCategoryFontStyles['capitalize'] ) ) {
    $loopTemplatesCategory_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $loopTemplatesCategoryFontStyles['underline'] ) ) {
    $loopTemplatesCategory_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $loopTemplatesCategoryFontStyles['strikethrough'] ) ) {
    $loopTemplatesCategory_font_css .= 'text-decoration: line-through;';
}

$loopTemplatesTag_font_css = '';
if ( ! empty( $loopTemplatesTagFontStyles['italic'] ) ) {
    $loopTemplatesTag_font_css .= 'font-style: italic;';
}
if ( ! empty( $loopTemplatesTagFontStyles['uppercase'] ) ) {
    $loopTemplatesTag_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $loopTemplatesTagFontStyles['capitalize'] ) ) {
    $loopTemplatesTag_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $loopTemplatesTagFontStyles['underline'] ) ) {
    $loopTemplatesTag_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $loopTemplatesTagFontStyles['strikethrough'] ) ) {
    $loopTemplatesTag_font_css .= 'text-decoration: line-through;';
}

$loopTemplatesCategoryCount_font_css = '';
if ( ! empty( $loopTemplatesCategoryCountFontStyles['italic'] ) ) {
    $loopTemplatesCategoryCount_font_css .= 'font-style: italic;';
}
if ( ! empty( $loopTemplatesCategoryCountFontStyles['uppercase'] ) ) {
    $loopTemplatesCategoryCount_font_css .= 'text-transform: uppercase;';
}
if ( ! empty( $loopTemplatesCategoryCountFontStyles['capitalize'] ) ) {
    $loopTemplatesCategoryCount_font_css .= 'text-transform: capitalize;';
}
if ( ! empty( $loopTemplatesCategoryCountFontStyles['underline'] ) ) {
    $loopTemplatesCategoryCount_font_css .= 'text-decoration: underline;';
}
if ( ! empty( $loopTemplatesCategoryCountFontStyles['strikethrough'] ) ) {
    $loopTemplatesCategoryCount_font_css .= 'text-decoration: line-through;';
}

$position_class = '';
if ( $enable_resultcount == "on" ) {
	$position_class = 'result_count_' . $resultcount_position;
}
if ($loop_templates == 'product-default') {
	wp_enqueue_style('de-product-default');
}
if ($loop_templates == 'image-background') {
	wp_enqueue_style('dmach-image-background');
}
if ($loop_templates == 'minimal-list') {
	wp_enqueue_style('daf-minimal-list');
}
/* End of getting variables */
wp_enqueue_script( 'wc-add-to-cart-variation' );
// get the query_args from divi_ajax_filter_get_post_loop_query function
$data = array(
	'call_from' => 'server',
    'postId' => $post->ID,
	'postType' => explode(',', $post_type),
	'postStatus' => $post_status,
	'postNumber' => $posts_number,
    'stockStatus' => $stock_status,
    'onSaleToggle' => $on_sale_toggle,
    'featuredProductsOnly' => $featured_products_only,
    'ratingMin' => $rating_min,
    'priceRangeMin' => $price_range_min,
    'priceRangeMax' => $price_range_max,
	'postOffset' => $post_offset,
	'postOrder' => $sortOrder,
	'postOrderBy' => $orderBy,
	'includeCategories' => $include_cats,
	'mainLoop' => $is_main_loop,
	'disableProductsHasCat' => $disable_products_has_cat,
	'displayType' => $displayType,
    'suppressFilters' => $suppressFilters,
	'includeACFName' => $includeACFName,
	'includeACFValue' => $includeACFValue,
	'includeCurrentPost' => $includeCurrentPost,
	'excludeProducts'   => $excludeProducts,
	'excludeCategories' => $exclude_cats,
	'relatedExcludeCategories' => $relatedExcludeCategories,
	'relatedExcludeTags' => $relatedExcludeTags,
	'excludeTags' => $exclude_tags,
	'excludeTaxonomyName' => $excludeTaxonomyName,
	'excludeTaxonomyTerm' => $excludeTaxonomyTerm,
	'excludeACFName' => $excludeACFName,
	'excludeACFValue' => $excludeACFValue,
	'includeTaxonomyName' => $includeTaxonomyName,
	'includeTaxonomyTerm' => $includeTaxonomyterm,
    'includeTermsAndLogic' => $include_terms_and_logic,
    'excludeTermsAndLogic' => $exclude_terms_and_logic,
	'onloadCategories' => $onload_cats,
	'onloadTags' => $onload_tags,
	'onloadTaxonomyName' => $onload_tax_choose,
	'onloadTaxonomyterm' => $onload_taxomony,
	'includeCurrentTerms' => $includeCurrentTerms,
	'inCategoryLoop' => $inCategoryLoop,
	'stickyPostsBehavior' => $sticky_posts_behavior,
	'authorFilter' => $author_filter,
	'author_filter' => $author_filter,
	'groupPosts' => $groupPosts,
	'groupingTaxonomy' => $groupingTaxonomy,
    'secondarySortOrder' => $secondarySortOrder,
    'secondaryOrderBy' => $secondaryOrderBy,
	'includeTags' => $include_tags,
	"custom_loop_template" => esc_attr($loopTemplatesCustom),
    "stock_status" => $stock_status,
    "recently_purchased" => $recently_purchased,
    "recently_purchased_days" => $recently_purchased_days,
    "product_type" => $product_type,
	'customFieldMetaKey' => $custom_field_meta_key,
	'customFieldSortType' => $custom_field_sort_type,
	'secondaryCustomFieldMetaKey' => isset($attributes['secondaryCustomFieldMetaKey']) ? $attributes['secondaryCustomFieldMetaKey'] : '',
	'secondaryCustomFieldSortType' => isset($attributes['secondaryCustomFieldSortType']) ? $attributes['secondaryCustomFieldSortType'] : 'string',
	'sortOrderPublishedDateMethod' => $sort_order_published_date_method,
	'sort_order_published_date_method' => $sort_order_published_date_method,
	'sortOrderPublishedDateCustomDay' => (int) $sort_order_published_date_custom_day,
	'sort_order_published_date_custom_day' => (int) $sort_order_published_date_custom_day
);

$data = apply_filters('daf_archiveloop_render_data_attributes_brand_filter', $data, $brand_filter);

// For sort order
$data = apply_filters(
    'daf_archiveloop_render_data_attributes_sortorder_related',
    $data,
    $sortOrderDatePicker,
	$sortOrderDatePickerMethod,
	$sortOrderDatePickerCustomDay,
	$sortOrderACF,
	$sortOrderACFType,
    $sortOrderDatePickerEndField,
);

// For display type
$data = apply_filters(
    'daf_archiveloop_render_data_attributes_displaytype_related',
    $data,
    $relatedPostContent,
    $relatedPostCategories,
    $relatedTaxonomy,
    $relatedPostObject,
    $specificPostObject,
    $relatedACF,
    $linkedPostACF,
);

// For secondary sort order
$data = apply_filters(
    'daf_archiveloop_render_data_attributes_secondary_sortorder_related',
    $data,
    $secondarySortOrderDatePicker,
    $secondarySortOrderACF,
    $secondarySortOrderACFType,
);
if (isset($wp_query_var['orderby'])) {
	$orderby_param = $wp_query_var['orderby'];
} else {
	$orderby_param = $sortOrder;
}

if ( is_array( $orderby_param ) ) {
	$orderby_param = wp_json_encode( $orderby_param );
}

$sorttype = 'string';

if ( $orderby_param == 'meta_value_num' ){
	$sorttype = 'num';
}

if ( strpos( $orderby_param, 'meta_value') === 0 ) {
	$orderby_param = $wp_query_var['meta_key'];
}

$classes = [
	isset($is_main_loop) && $is_main_loop == 'on' ? 'main-loop' : '',
	$show_in_section == 'on' ? 'show_in_section' : '',
	$show_in_same_row_mobile == 'on' ? 'show_in_same_row_mobile' : '',
	esc_attr($grid_layout),
	isset($is_main_loop) && $is_main_loop == 'on' && $is_search ? 'is_search_page' : ''
];


$query_args = divi_ajax_filter_get_post_loop_query($data);
// get the posts from the query_args

// phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
$post_type = $query_args->args['post_type'][0] ?? 'post'; // Default fallback
$use_custom_pagi    = ! empty( $attributes['useCustomPaginationParam'] );
$custom_pagi_base    = isset( $attributes['customPaginationParam'] ) ? (string) $attributes['customPaginationParam'] : '';
$paged_var          = function_exists( 'daf_archive_loop_build_paged_query_var' )
	? daf_archive_loop_build_paged_query_var( $post_type, $use_custom_pagi ? 'on' : 'off', $custom_pagi_base )
	: ( $post_type . '_page' );
$archive_loop_paged = isset( $_GET[ $paged_var ] ) ? absint( wp_unslash( $_GET[ $paged_var ] ) ) : 1; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
if ( $archive_loop_paged < 1 ) {
	$archive_loop_paged = 1;
}
$base_url = remove_query_arg(array('paged', 'page'));
$base = add_query_arg($paged_var, '%#%', $base_url);
$query_args->args['paged'] = $archive_loop_paged;

// phpcs:ignore WordPress.WP.DiscouragedFunctions.query_posts_query_posts -- Legacy code, will refactor in future (important-comment)
$the_query = query_posts($query_args->args ?? []);

$wp_query_var = $wp_query->query_vars;
$wp_query->is_search = $is_search;

if ( $post_type_choose == 'product' || $post_type_choose == 'product_variation') {
	$wp_query->set( 'wc_query', 'product_query' );
}

// Divi Machine setting options for the map
$dmach_map_acf = $attributes["dmachMapAcf"] ?? 'none';
$dmach_post_type = $post_type;
$dmach_post_type_custom = $post_type;

if ($dmach_post_type_custom !== "" && !is_array( $dmach_post_type_custom)) {
    $dmach_post_type = explode(',', $dmach_post_type_custom);
}
else if ( is_array( $dmach_post_type_custom ) ) {
    $dmach_post_type = $dmach_post_type_custom;
}

// Store the posts for Map module to display archive posts on map.
if ( $hasMap == 'on' && $dmach_map_acf !== "none" && $showAllMarkers == 'on' ) {
    $map_post_args = $query_args->args;
    $map_post_args['posts_per_page'] = $showAllCount;
    unset($map_post_args['paged']);
    $map_posts = get_posts( $map_post_args );

    if ( $map_posts ) {

        if ($infoviewLayout == 'none' || $infoviewLayoutAjax == "on") {

        }
        else {
            $map_layout_content = get_post_field('post_content', $infoviewLayout );
        }

        $temp_post = $post;

        foreach ( $map_posts as $map_post ){
            setup_postdata( $map_post );  
            $post = $map_post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
            $current_post_type = get_post_type();
            $map_array[] = get_field($dmach_map_acf, $map_post); 

            if ($infoviewLayout == 'none' && $tooltipShortcode == "") { 
                $map_infoview_content = $map_post->post_title;  
            }
            else { 
                if ($infoviewLayoutAjax == 'on') { 
                    $get_post_id = get_the_ID(); 
                    $map_infoview_content = '<div style="position:relative;min-width:80px;min-height:80px;"><div class="ajax-loading" role="status" aria-live="polite"><div class="spinner ripple-cont" style="width:30px;height:30px;"><div class="ripple" style="margin:0;"></div></div></div></div>'; 
                    $map_array[count($map_array) - 1]['post_id'] = $get_post_id; 
                } else {
                    $get_post_id = get_the_ID();
                    $map_array[count($map_array) - 1]['post_id'] = $get_post_id;
                    if ( $infoviewLayout != "none" ) { 
                        if(isset($map_layout_content)){ 
                            $map_infoview_content = apply_filters( 'the_content', $map_layout_content ); 
                        }
                    }
                    else if ( $tooltipShortcode != "" ) { 
                        $map_infoview_content = do_shortcode('['.stripcslashes($tooltipShortcode).']'); 
                    }

                    if ( $infoviewLayout != "none" ) {

                    }
                } 
            }

            $map_array[count($map_array) - 1]['infoview'] = $map_infoview_content; 
            $map_array[count($map_array) - 1]['title'] = $map_post->post_title;
            $map_array[count($map_array) - 1]['post_id'] = $map_post->ID;
        } 
        wp_reset_postdata();
        $post = $temp_post; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
    }
}

$data_attributes = [
    'show_excerpt' => esc_attr($show_excerpt),
    'show_rating' => esc_attr($show_rating),
    'show_price' => esc_attr($show_price),
    'show_add_to_cart' => esc_attr($show_add_to_cart),
    'link_wholegrid' => esc_attr($link_wholegrid),
    'layoutid' => esc_attr($loop_layout),
    'posttype' => esc_attr($post_type_csv),
    'noresults' => esc_attr($no_posts_layout),
    'no_results_text' => esc_attr($no_posts_layout_text),
    'sortorder' => esc_attr($orderby_param),
    'sorttype' => esc_attr($sorttype),
    'sortasc' => esc_attr($orderBy),
    'gridstyle' => esc_attr($grid_layout),
    'masonry_ajax_buffer' => esc_attr($masonry_ajax_buffer),
    'columnscount' => esc_attr($columns),
    'pagi_scrollto' => esc_attr($scrollto),
    'pagi_scrollto_fine' => esc_attr($scrollto_fine_tune),
    'postnumber' => esc_attr($posts_number),
    'loadmore' => esc_attr($enable_loadmore),
    'show_sort' => esc_attr($show_sorting_menu),
    'resultcount' => esc_attr($enable_resultcount),
    'countposition' => esc_attr($resultcount_position),
    'result-count-single-text' => esc_attr($result_count_single_text),
    'result-count-all-text' => esc_attr($result_count_all_text),
    'result-count-pagination-text' => esc_attr($result_count_pagination_text),
    'btntext' => esc_attr($loadmore_text),
    'btntext_loading' => esc_attr($loadmore_text_loading),
    'search' => esc_attr(get_query_var('s')),
    'include_category' => esc_attr(is_array($include_cats)?implode(',',$include_cats):$include_cats),
    'include_tag' => esc_attr(is_array($include_tags)?implode(',',$include_tags):$include_tags),
    'exclude_category' => esc_attr(is_array($exclude_cats)?implode(',',$exclude_cats):$exclude_cats),
    'exclude_tags' => esc_attr(is_array($exclude_tags)?implode(',',$exclude_tags):$exclude_tags),
    'onload_cats' => esc_attr(is_array($onload_cats)?implode(',',$onload_cats):$onload_cats),
    'onload_tags' => esc_attr(is_array($onload_tags)?implode(',',$onload_tags):$onload_tags),
    'onload_tax' => esc_attr(is_array($onload_tax_choose)?implode(',',$onload_tax_choose):$onload_tax_choose),
    'onload_terms' => esc_attr(is_array($onload_taxomony)?implode(',',$onload_taxomony):$onload_taxomony),
    'current_category' => esc_attr($wp_query->query_vars['category_name']),
    'current_custom_category' => esc_attr($curernt_custom_cat),
    'current_custom_category_terms' => esc_attr($curernt_custom_cat_terms),
    'current_author' => !empty($authorname) ? esc_attr($authorname) : '',
    'filter-var' => esc_attr(htmlspecialchars(wp_json_encode($wp_query_var))),
    'current-page' => esc_attr( max( 1, (int) $archive_loop_paged ) ),
    'custom-page' => $paged_var ? esc_attr($paged_var) : 'page',
    'base-url' => $base_url ? esc_url($base_url) : '',
    'max-page' => esc_attr($wp_query->max_num_pages),
    'has-map' => esc_attr($hasMap),
    'map-selector' => esc_attr($mapSelector),
    'map-center-post' => esc_attr($centerFirstPost),
    'hide-marker-label' => esc_attr($hideMarketLabel),
    'map-cluster' => esc_attr($clusterMarkers),
    'map-all-posts' => esc_attr($showAllMarkers),
    'map-marker-layout' => esc_attr($infoviewLayout),
    'post_exclude' => esc_attr(is_array($excludeProducts)?implode(',',$excludeProducts):$excludeProducts)
];

$data_attributes = apply_filters('daf_archiveloop_render_data_attributes_post_offset', $data_attributes, $post_offset);
$data_attributes = apply_filters('daf_archiveloop_render_data_attributes_link_whole_grid_external', $data_attributes, $link_whole_grid_external, $external_acf);
$data_attributes = apply_filters('daf_archiveloop_render_data_attributes_sticky_posts_behavior', $data_attributes, $sticky_posts_behavior);
$data_attributes = apply_filters('daf_archiveloop_render_data_attributes_on_sale', $data_attributes, $on_sale_toggle);
$data_attributes = apply_filters('daf_archiveloop_render_data_attributes_featured_products', $data_attributes, $featured_products_only);
$data_attributes = apply_filters('daf_archiveloop_render_data_attributes_rating_min', $data_attributes, $rating_min);
$data_attributes = apply_filters('daf_archiveloop_render_data_attributes_price_range', $data_attributes, $price_range_min, $price_range_max);
$data_attributes = apply_filters('daf_archiveloop_render_data_attributes_recently_purchased', $data_attributes, $recently_purchased);
$data_attributes = apply_filters('daf_archiveloop_render_data_attributes_recently_purchased_days', $data_attributes, $recently_purchased_days);
$data_attributes = apply_filters('daf_archiveloop_render_data_attributes_published_date_method', $data_attributes, $sort_order_published_date_method, $sort_order_published_date_custom_day);
$data_attributes = apply_filters('daf_archiveloop_render_data_attributes_author_filter', $data_attributes, $author_filter);
$data_attributes = apply_filters('daf_archiveloop_render_data_attributes_custom_field_sorting', $data_attributes, $custom_field_meta_key, $custom_field_sort_type);

// Conditional attributes
if ($customIcon != '') {
    $data_attributes['map_icon'] = esc_attr($customIcon);
}
if ($show_in_section == 'on') {
    $data_attributes['content_section_selector'] = esc_attr($contentSectionSelector);
    $data_attributes['content_section_layout'] = esc_attr($contentSectionLayout);
}
if ($orderby_param == 'acf_date_picker') {
    $data_attributes['acf-order-field'] = esc_attr($sortOrderDatePicker);
    $data_attributes['acf-order-method'] = esc_attr($sortOrderDatePickerMethod);
    $data_attributes['acf-order-end-field'] = esc_attr($sortOrderDatePickerEndField);
}
if ($enable_loadmore == 'pagination') {
    $data_attributes['pagination_position'] = esc_attr($pagination_position);
}
if ($includeTaxonomyterm !== '' && $includeTaxonomyName !== '') {
    $data_attributes['include_taxomony'] = esc_attr($includeTaxonomyName);
    $data_attributes['include_terms'] = esc_attr(is_array($includeTaxonomyterm)?implode(',',$includeTaxonomyterm):$includeTaxonomyterm);
}
if (!empty($current_taxonomy)) {
    $data_attributes['current-taxonomy'] = esc_attr($current_taxonomy);
}
if (!empty($current_tax_term)) {
    $data_attributes['current-taxterm'] = esc_attr($current_tax_term);
}
if (apply_filters( 'daf_archiveloop_render_group_posts', false, $groupPosts )) {
    $data_attributes['groupping-taxonomy'] = esc_attr($groupingTaxonomy);
}
$data_attributes = apply_filters('daf_archiveloop_render_data_attributes_terms_and_logic', $data_attributes, $include_terms_and_logic, $exclude_terms_and_logic);
if ($grid_layout == 'list') {
    $columns = 1;
    $columns_tablet = 1;
    $columns_mobile = 1;
}
if ($customGutter == "on") {
    // remove px from gutter_row_column and gutter_row_gap
    $gutter_row_column = str_replace('px', '', $customGutterColumns);
    $gutter_row_gap = str_replace('px', '', $customGutterGap);
}
else {
    $gutter_row_column = 25;
    $gutter_row_gap = 25;
}
if ($grid_layout == 'masonry') {
    $data_attributes = apply_filters('daf_archiveloop_render_data_attributes_grid_style_masonry', $data_attributes, $gutter_row_column, $gutter_row_gap, $columns, $columns_tablet, $columns_mobile);
    wp_enqueue_script('divi-filter-masonry-js');
}

// Get post_type from query_args to include in data_loop_var
// post_type can be a string or array, so we don't use esc_attr on it
$post_type_for_loop_var = isset($query_args->args['post_type']) ? $query_args->args['post_type'] : 'post';

$data_loop_var = [
    "loop_style" => esc_attr($loop_style),
    "loop_templates" => esc_attr($loop_templates),
    "enable_overlay" => esc_attr($enable_overlay),
    'loop_templates_overlay_icon' => esc_attr($loopTemplatesOverlayIcon),
    "show_variations" => esc_attr($show_variations),
    "show_excerpt_list_view" => esc_attr($show_excerpt_list_view),
    "show_featured_image" => esc_attr($show_featured_image),
    "featured_image_size" => esc_attr($featured_image_size),
    "show_title" => esc_attr($show_title),
    "show_read_more" => esc_attr($show_read_more),
    "button_fullwidth" => esc_attr($button_fullwidth),
    "show_author" => esc_attr($show_author),
    "show_date" => esc_attr($show_date),
    "date_format" => esc_attr($date_format),
    "show_categories" => esc_attr($show_categories),
    "show_categories_count" => esc_attr($show_categories_count),
    "show_tags" => esc_attr($show_tags),
    "show_content" => esc_attr($show_content),
    "show_comments" => esc_attr($show_comments),
    "excerpt_length" => esc_attr($excerpt_length),
    "excerpt_more" => esc_attr($excerpt_more),
    "meta_separator" => esc_attr($meta_separator),
    "read_more_text" => esc_attr($read_more_text),
    "custom_loop_template" => esc_attr($loopTemplatesCustom),
    "card_border_width" => esc_attr($loopTemplatesCardBorderWidth),
    "card_border_style" => esc_attr($loopTemplatesCardBorderStyle),
    "card_border_color" => esc_attr($loopTemplatesCardBorderColor),
    "card_border_side" => esc_attr($loopTemplatesCardBorderSide),
    "card_border_radius_top_left" => esc_attr($loopTemplatesCardBorderRadiusTopLeft),
    "card_border_radius_top_right" => esc_attr($loopTemplatesCardBorderRadiusTopRight),
    "card_border_radius_bottom_left" => esc_attr($loopTemplatesCardBorderRadiusBottomLeft),
    "card_border_radius_bottom_right" => esc_attr($loopTemplatesCardBorderRadiusBottomRight),
    "card_box_shadow_type" => esc_attr($loopTemplatesCardBoxShadowType),
    "card_box_shadow_h" => esc_attr($loopTemplatesCardBoxShadowH),
    "card_box_shadow_v" => esc_attr($loopTemplatesCardBoxShadowV),
    "card_box_shadow_blur" => esc_attr($loopTemplatesCardBoxShadowBlur),
    "card_box_shadow_spread" => esc_attr($loopTemplatesCardBoxShadowSpread),
    "card_box_shadow_color" => esc_attr($loopTemplatesCardBoxShadowColor),
    "card_box_shadow_position" => esc_attr($loopTemplatesCardBoxShadowPosition),
    "card_spacing_margin_top" => esc_attr($ltcs_top_margin),
    "card_spacing_margin_right" => esc_attr($ltcs_right_margin),
    "card_spacing_margin_bottom" => esc_attr($ltcs_bottom_margin),
    "card_spacing_margin_left" => esc_attr($ltcs_left_margin),
    "card_spacing_padding_top" => esc_attr($ltcs_top_padding),
    "card_spacing_padding_right" => esc_attr($ltcs_right_padding),
    "card_spacing_padding_bottom" => esc_attr($ltcs_bottom_padding),
    "card_spacing_padding_left" => esc_attr($ltcs_left_padding),
    "image_border_width" => esc_attr($loopTemplatesImageBorderWidth),
    "image_border_style" => esc_attr($loopTemplatesImageBorderStyle),
    "image_border_color" => esc_attr($loopTemplatesImageBorderColor),
    "image_border_side" => esc_attr($loopTemplatesImageBorderSide),
    "image_border_radius_top_left" => esc_attr($loopTemplatesImageBorderRadiusTopLeft),
    "image_border_radius_top_right" => esc_attr($loopTemplatesImageBorderRadiusTopRight),
    "image_border_radius_bottom_left" => esc_attr($loopTemplatesImageBorderRadiusBottomLeft),
    "image_border_radius_bottom_right" => esc_attr($loopTemplatesImageBorderRadiusBottomRight),
    "image_box_shadow_type" => esc_attr($loopTemplatesImageBoxShadowType),
    "image_box_shadow_h" => esc_attr($loopTemplatesImageBoxShadowH),
    "image_box_shadow_v" => esc_attr($loopTemplatesImageBoxShadowV),
    "image_box_shadow_blur" => esc_attr($loopTemplatesImageBoxShadowBlur),
    "image_box_shadow_spread" => esc_attr($loopTemplatesImageBoxShadowSpread),
    "image_box_shadow_color" => esc_attr($loopTemplatesImageBoxShadowColor),
    "image_box_shadow_position" => esc_attr($loopTemplatesImageBoxShadowPosition),
    "image_spacing_margin_top" => esc_attr($ltims_top_margin),
    "image_spacing_margin_right" => esc_attr($ltims_right_margin),
    "image_spacing_margin_bottom" => esc_attr($ltims_bottom_margin),
    "image_spacing_margin_left" => esc_attr($ltims_left_margin),
    "image_spacing_padding_top" => esc_attr($ltims_top_padding),
    "image_spacing_padding_right" => esc_attr($ltims_right_padding),
    "image_spacing_padding_bottom" => esc_attr($ltims_bottom_padding),
    "image_spacing_padding_left" => esc_attr($ltims_left_padding),
    "post_type" => isset($query_args->args['post_type']) ? $query_args->args['post_type'] : 'post' // Can be string or array, json_encode will handle it
];

$daf_style = '';
if($backgroundType == 'video'){
    $daf_style = "#{$block_id}{position: relative;}";
}
if($customGutter == "on"){
    $daf_style .= "
        #{$block_id} .divi-filter-archive-loop > :not(.no-results-layout),
        #{$block_id} .divi-filter-archive-loop .loop-grid {
            row-gap: {$customGutterGap}{$customGutterGapUnit} !important;
            column-gap: {$customGutterColumns}{$customGutterColumnsUnit} !important;
        }
    ";
}

if(!empty($text_align) || !empty($text_shadow)){
    $daf_style .= "#{$block_id} .divi-filter-archive-loop .loop-grid{";
        if(!empty($text_align)){
            $daf_style .= "text-align: {$text_align};";
        }
        if(!empty($text_shadow)){
            $daf_style .= "text-shadow: {$text_shadow};";
        }
    $daf_style .= "}";
    if(!empty($text_align)){
        $daf_style .= "#{$block_id} .grid-item-cont .et_pb_button{";
            switch ( $text_align ) {
                case 'left':
                    $daf_style .= "margin-left: 0; margin-right: auto;";
                    break;
                case 'right':
                    $daf_style .= "margin-left: auto; margin-right: 0;";
                    break;
                case 'center':
                default:
                    $daf_style .= "margin-left: auto; margin-right: auto;";
                    break;
            }
        $daf_style .= "}";
    }
}

$pagination_border_css = '';
if (isset($paginationBorderWidth) && $paginationBorderWidth !== '0px' && $paginationBorderWidth !== '0') {
    if (isset($paginationBorderSide) && $paginationBorderSide === 'all') {
        $pagination_border_css .= 'border: ' . esc_attr($paginationBorderWidth) . ' ' . esc_attr($paginationBorderStyle) . ' ' . esc_attr($paginationBorderColor) . ';';
    } else {
        $pagination_border_css .= 'border-' . esc_attr($paginationBorderSide) . ': ' . esc_attr($paginationBorderWidth) . ' ' . esc_attr($paginationBorderStyle) . ' ' . esc_attr($paginationBorderColor) . ';';
    }
}

$has_pagination_radius = (isset($paginationBorderRadiusTopLeft) && $paginationBorderRadiusTopLeft !== '0px' && $paginationBorderRadiusTopLeft !== '0') ||
              (isset($paginationBorderRadiusTopRight) && $paginationBorderRadiusTopRight !== '0px' && $paginationBorderRadiusTopRight !== '0') ||
              (isset($paginationBorderRadiusBottomLeft) && $paginationBorderRadiusBottomLeft !== '0px' && $paginationBorderRadiusBottomLeft !== '0') ||
              (isset($paginationBorderRadiusBottomRight) && $paginationBorderRadiusBottomRight !== '0px' && $paginationBorderRadiusBottomRight !== '0');

if ($has_pagination_radius) {
    $tl = isset($paginationBorderRadiusTopLeft) ? esc_attr($paginationBorderRadiusTopLeft) : '0px';
    $tr = isset($paginationBorderRadiusTopRight) ? esc_attr($paginationBorderRadiusTopRight) : '0px';
    $br = isset($paginationBorderRadiusBottomRight) ? esc_attr($paginationBorderRadiusBottomRight) : '0px';
    $bl = isset($paginationBorderRadiusBottomLeft) ? esc_attr($paginationBorderRadiusBottomLeft) : '0px';
    $pagination_border_css .= 'border-radius: ' . $tl . ' ' . $tr . ' ' . $br . ' ' . $bl . ';';
}

$daf_style .= $block_id ? "
#{$block_id} .divi-filter-pagination ul.page-numbers li a,
#{$block_id} .divi-filter-pagination ul.page-numbers li span,
#{$block_id} nav.woocommerce-pagination ul li a,
#{$block_id} nav.woocommerce-pagination ul li span {
    {$pagination_font_css}
    color: {$pagination_text_color};
    font-size: {$pagination_font_size};
    font-weight: {$pagination_font_Weight};
    letter-spacing: {$pagination_letter_spacing};
    line-height: {$pagination_line_height};
    text-align: center;
    background: {$pagination_bg_color};
    text-shadow: {$pagination_text_shadow};
}
" : '';

$daf_style .= $block_id ? "
#{$block_id} .divi-filter-pagination ul.page-numbers li,
#{$block_id} nav.woocommerce-pagination ul li {
    background: {$pagination_bg_color};
    overflow: hidden;
    {$pagination_border_css}
}
" : '';

$daf_style .= $block_id ? "
#{$block_id} .divi-filter-pagination ul.page-numbers li:has(span.current) {
    background: {$active_pagination_bg_color};
}
" : '';

$daf_style .= $block_id ? "
#{$block_id} .divi-filter-pagination ul.page-numbers li span.current {
    {$active_pagination_font_css}
    color: {$active_pagination_text_color};
    font-size: {$active_pagination_font_size};
    font-weight: {$active_pagination_font_Weight};
    letter-spacing: {$active_pagination_letter_spacing};
    line-height: {$active_pagination_line_height};
    text-align: center;
    background: {$active_pagination_bg_color};
    text-shadow: {$active_pagination_text_shadow};
}
" : '';

$no_results_border_css = '';
if ( isset( $no_results_border_width ) && $no_results_border_width !== '0px' && $no_results_border_width !== '0' ) {
    if ( isset( $no_results_border_side ) && $no_results_border_side === 'all' ) {
        $no_results_border_css .= 'border: ' . esc_attr( $no_results_border_width ) . ' ' . esc_attr( $no_results_border_style ) . ' ' . esc_attr( $no_results_border_color ) . ';';
    } else {
        $no_results_border_css .= 'border-' . esc_attr( $no_results_border_side ) . ': ' . esc_attr( $no_results_border_width ) . ' ' . esc_attr( $no_results_border_style ) . ' ' . esc_attr( $no_results_border_color ) . ';';
    }
}

$has_no_results_radius = ( isset( $no_results_border_radius_top_left ) && $no_results_border_radius_top_left !== '0px' && $no_results_border_radius_top_left !== '0' ) ||
    ( isset( $no_results_border_radius_top_right ) && $no_results_border_radius_top_right !== '0px' && $no_results_border_radius_top_right !== '0' ) ||
    ( isset( $no_results_border_radius_bottom_left ) && $no_results_border_radius_bottom_left !== '0px' && $no_results_border_radius_bottom_left !== '0' ) ||
    ( isset( $no_results_border_radius_bottom_right ) && $no_results_border_radius_bottom_right !== '0px' && $no_results_border_radius_bottom_right !== '0' );

if ( $has_no_results_radius ) {
    $tl = isset( $no_results_border_radius_top_left ) ? esc_attr( $no_results_border_radius_top_left ) : '0px';
    $tr = isset( $no_results_border_radius_top_right ) ? esc_attr( $no_results_border_radius_top_right ) : '0px';
    $br = isset( $no_results_border_radius_bottom_right ) ? esc_attr( $no_results_border_radius_bottom_right ) : '0px';
    $bl = isset( $no_results_border_radius_bottom_left ) ? esc_attr( $no_results_border_radius_bottom_left ) : '0px';
    $no_results_border_css .= 'border-radius: ' . $tl . ' ' . $tr . ' ' . $br . ' ' . $bl . ';';
}

$no_results_background_css = ( $no_results_bg_color !== '' ) ? 'background: ' . $no_results_bg_color . ';' : '';

$daf_style .= $block_id ? "
#{$block_id} .no-results-layout.no-results-text {
    {$no_results_font_css}
    color: {$no_results_text_color};
    font-size: {$no_results_font_size};
    font-weight: {$no_results_font_weight};
    letter-spacing: {$no_results_letter_spacing};
    line-height: {$no_results_line_height};
    text-align: {$no_results_text_align};
    text-shadow: {$no_results_text_shadow};
    {$no_results_background_css}
    {$no_results_border_css}
}
" : '';

if($buttonLoopTemplateVisibility){
    $daf_style .= "
        #{$block_id} .add_to_cart_button, #{$block_id} .et_pb_button.more-link{ ";

            if ( $buttonLoopTemplateBackgroundType == 'color' ) {
                $daf_style .= 'background-color: ' . esc_attr( $buttonLoopTemplateBackgroundColor ) .';';
            }
            else if ( $buttonLoopTemplateBackgroundType == 'gradient' ) {
                switch ( $buttonLoopTemplateGradientType ) {
                    case 'radial':
                        $gradient = "radial-gradient(circle, {$buttonLoopTemplateGradientPrimary}, {$buttonLoopTemplateGradientSecondary})";
                        break;
                    case 'elliptical':
                        $gradient = "radial-gradient(ellipse at center, {$buttonLoopTemplateGradientPrimary}, {$buttonLoopTemplateGradientSecondary})";
                        break;
                    case 'conic':
                        $gradient = "conic-gradient(from 180deg at center, {$buttonLoopTemplateGradientPrimary}, {$buttonLoopTemplateGradientSecondary})";
                        break;
                    case 'linear':
                        $gradient = "linear-gradient(to right, {$buttonLoopTemplateGradientPrimary}, {$buttonLoopTemplateGradientSecondary})";
                    default:
                        $gradient = "linear-gradient(to right, {$buttonLoopTemplateGradientPrimary}, {$buttonLoopTemplateGradientSecondary})";
                }
                $daf_style .= 'background-image:' . esc_attr( $gradient ) .';';
            }
            else if ( $buttonLoopTemplateBackgroundType == 'image' ) {
                $daf_style .= 'background-image : url(' . esc_url( $buttonLoopTemplateBackgroundImage ) . ');';
                $daf_style .= 'background-size : cover;';
                $daf_style .= 'background-repeat : no-repeat;';
                $daf_style .= 'background-position : center center;';
            }
            else if ( $buttonLoopTemplateBackgroundType == 'video' ) {
                $daf_style .= '
                    position:relative;
                    background:rgba(255, 255, 255, 0.8);
                ';
                // Build sources array with fallbacks
                $buttonLoopTemplateVideoSources[] = [
                    'src'  => esc_url( $buttonLoopTemplateBackgroundVideo ),
                    'type' => daf_mime_content_type_from_url( $buttonLoopTemplateBackgroundVideo ) ?? 'video/mp4',
                ];

                // Fallback formats
                $baseUrl = preg_replace( '/\.\w+$/', '', $buttonLoopTemplateBackgroundVideo );
                $extensions = [
                    'mp4'  => 'video/mp4',
                    'webm' => 'video/webm',
                    'ogg'  => 'video/ogg',
                ];

                foreach ( $extensions as $ext => $buttonLoopTemplateBackgroundVideotype ) {
                    $alt = $baseUrl . '.' . $ext;
                    if ( $alt === $buttonLoopTemplateBackgroundVideo ) continue;
                    if ( daf_url_exists( $alt ) ) {
                        $buttonLoopTemplateVideoSources[] = [
                            'src'  => esc_url( $alt ),
                            'type' => $buttonLoopTemplateBackgroundVideotype,
                        ];
                    }
                }
            }

            if($buttonLoopTemplateBorder['radius']['topLeft'] != 0){
                $daf_style .= "border-top-left-radius: ".$buttonLoopTemplateBorder['radius']['topLeft']."px;";
            }
            if($buttonLoopTemplateBorder['radius']['topRight'] != 0){
                $daf_style .= "border-top-right-radius: ".$buttonLoopTemplateBorder['radius']['topRight']."px;";
            }
            if($buttonLoopTemplateBorder['radius']['bottomLeft'] != 0){
                $daf_style .= "border-bottom-left-radius: ".$buttonLoopTemplateBorder['radius']['bottomLeft']."px;";
            }
            if($buttonLoopTemplateBorder['radius']['bottomRight'] != 0){
                $daf_style .= "border-bottom-right-radius: ".$buttonLoopTemplateBorder['radius']['bottomRight']."px;";
            }

            $side  = isset( $buttonLoopTemplateBorder['side'] ) ? $buttonLoopTemplateBorder['side'] : 'all';
            $width = isset( $buttonLoopTemplateBorder['width'] ) ? $buttonLoopTemplateBorder['width'] : '1';
            $style = isset( $buttonLoopTemplateBorder['style'] ) ? $buttonLoopTemplateBorder['style'] : 'solid';
            $color = isset( $buttonLoopTemplateBorder['color'] ) ? $buttonLoopTemplateBorder['color'] : '#2ea3f2';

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
            $daf_style .= $buttonLoopTemplate_font_css;
            !empty($buttonLoopTemplateTextAlign) ? $daf_style .= "text-align: {$buttonLoopTemplateTextAlign};" : '';
            !empty($buttonLoopTemplateTextColor) ? $daf_style .= "color: {$buttonLoopTemplateTextColor};" : '';
            !empty($buttonLoopTemplateFontSize) ? $daf_style .= "font-size: {$buttonLoopTemplateFontSize};" : '';
            !empty($buttonLoopTemplateFontWeight) ? $daf_style .= "font-weight: {$buttonLoopTemplateFontWeight};" : '';
            !empty($buttonLoopTemplateLetterSpacing) && trim($buttonLoopTemplateLetterSpacing) !== '' ? $daf_style .= "letter-spacing: {$buttonLoopTemplateLetterSpacing};" : '';
            !empty($buttonLoopTemplateLineHeight) ? $daf_style .= "line-height: {$buttonLoopTemplateLineHeight};" : '';
            $daf_style .= $buttonLoopTemplateTextShadowType !== 'none' ? "text-shadow: {$buttonLoopTemplateTextShadowH} {$buttonLoopTemplateTextShadowV} {$buttonLoopTemplateTextShadowBlur}  {$buttonLoopTemplateTextShadowColor};" : '';
            $daf_style .= "padding: {$blts_top_padding} {$blts_right_padding} {$blts_bottom_padding} {$blts_left_padding};";
            $daf_style .= "margin: {$blts_top_margin} {$blts_right_margin} {$blts_bottom_margin} {$blts_left_margin};";

            if ( $buttonLoopTemplateBoxShadowType !== 'none' ) {
                $boxShadowInset = $buttonLoopTemplateBoxShadowPosition === 'innerShadow' ? 'inset ' : '';
                $boxShadow = sprintf(
                    '%s%s %s %s %s %s;',
                    $boxShadowInset,
                    esc_attr( $buttonLoopTemplateBoxShadowH ),
                    esc_attr( $buttonLoopTemplateBoxShadowV ),
                    esc_attr( $buttonLoopTemplateBoxShadowBlur ),
                    esc_attr( $buttonLoopTemplateBoxShadowSpread ),
                    esc_attr( $buttonLoopTemplateBoxShadowColor )
                );
                $daf_style .= "box-shadow: {$boxShadow}";
            }

            switch ( $buttonLoopTemplateAlign ) {
                case 'left':
                    $daf_style .= "margin-left: 0; margin-right: auto; display: flex; align-items:center; width: fit-content;";
                    break;
                case 'right':
                    $daf_style .= "margin-left: auto; margin-right: 0; display: flex; align-items:center; width: fit-content;";
                    break;
                case 'center':
                default:
                    $daf_style .= "margin-left: auto; margin-right: auto; display: flex; align-items:center; width: fit-content;";
                    break;
            }

    $daf_style .= "
        }
        #{$block_id} .add_to_cart_button svg, #{$block_id} .et_pb_button.more-link svg{
            width: 25px;
            height: 25px;
        }
        #{$block_id} .add_to_cart_button svg path, #{$block_id} .et_pb_button.more-link svg path{
            fill: #2ea3f2;
        }
    ";

    if($buttonLoopTemplateIconVisibility){
        $daf_style .= "
            #{$block_id} .add_to_cart_button svg path, #{$block_id} .et_pb_button.more-link svg path{
                fill: {$buttonLoopTemplateIconColor};
            }
        ";
        if($buttonLoopTemplateIconShowOnHover){
            $daf_style .= "
                #{$block_id} .add_to_cart_button svg, #{$block_id} .et_pb_button.more-link svg{
                    display: none;
                }
                #{$block_id} .add_to_cart_button:hover svg, #{$block_id} .et_pb_button.more-link:hover svg{
                    display: block;
                }
            ";
        }
        else{
            $daf_style .= "
                #{$block_id} .add_to_cart_button svg, #{$block_id} .et_pb_button.more-link svg{
                    display: block;
                }
            ";
        }
    }
}

if ($loop_style == 'on') {
    $card_css = '';
    
    if (isset($loopTemplatesCardBorderWidth) && $loopTemplatesCardBorderWidth !== '0px' && $loopTemplatesCardBorderWidth !== '0') {
        if (isset($loopTemplatesCardBorderSide) && $loopTemplatesCardBorderSide === 'all') {
            $card_css .= 'border: ' . esc_attr($loopTemplatesCardBorderWidth) . ' ' . esc_attr($loopTemplatesCardBorderStyle) . ' ' . esc_attr($loopTemplatesCardBorderColor) . ';';
        } else {
            $card_css .= 'border-' . esc_attr($loopTemplatesCardBorderSide) . ': ' . esc_attr($loopTemplatesCardBorderWidth) . ' ' . esc_attr($loopTemplatesCardBorderStyle) . ' ' . esc_attr($loopTemplatesCardBorderColor) . ';';
        }
    }
    
    $has_radius = (isset($loopTemplatesCardBorderRadiusTopLeft) && $loopTemplatesCardBorderRadiusTopLeft !== '0px' && $loopTemplatesCardBorderRadiusTopLeft !== '0') ||
                  (isset($loopTemplatesCardBorderRadiusTopRight) && $loopTemplatesCardBorderRadiusTopRight !== '0px' && $loopTemplatesCardBorderRadiusTopRight !== '0') ||
                  (isset($loopTemplatesCardBorderRadiusBottomLeft) && $loopTemplatesCardBorderRadiusBottomLeft !== '0px' && $loopTemplatesCardBorderRadiusBottomLeft !== '0') ||
                  (isset($loopTemplatesCardBorderRadiusBottomRight) && $loopTemplatesCardBorderRadiusBottomRight !== '0px' && $loopTemplatesCardBorderRadiusBottomRight !== '0');
    
    if ($has_radius) {
        $tl = isset($loopTemplatesCardBorderRadiusTopLeft) ? esc_attr($loopTemplatesCardBorderRadiusTopLeft) : '0px';
        $tr = isset($loopTemplatesCardBorderRadiusTopRight) ? esc_attr($loopTemplatesCardBorderRadiusTopRight) : '0px';
        $br = isset($loopTemplatesCardBorderRadiusBottomRight) ? esc_attr($loopTemplatesCardBorderRadiusBottomRight) : '0px';
        $bl = isset($loopTemplatesCardBorderRadiusBottomLeft) ? esc_attr($loopTemplatesCardBorderRadiusBottomLeft) : '0px';
        $card_css .= 'border-radius: ' . $tl . ' ' . $tr . ' ' . $br . ' ' . $bl . ';';
    }
    
    if (!empty($loopTemplatesCardBoxShadowType) && $loopTemplatesCardBoxShadowType !== 'none') {
        $shadow_value = esc_attr($loopTemplatesCardBoxShadowH) . ' ' . esc_attr($loopTemplatesCardBoxShadowV) . ' ' . esc_attr($loopTemplatesCardBoxShadowBlur) . ' ' . esc_attr($loopTemplatesCardBoxShadowSpread) . ' ' . esc_attr($loopTemplatesCardBoxShadowColor);
        if ($loopTemplatesCardBoxShadowPosition === 'innerShadow') {
            $card_css .= 'box-shadow: inset ' . $shadow_value . ';';
        } else {
            $card_css .= 'box-shadow: ' . $shadow_value . ';';
        }
    }
    
    if (!empty($ltcs_top_margin) || !empty($ltcs_right_margin) || !empty($ltcs_bottom_margin) || !empty($ltcs_left_margin)) {
        $card_css .= 'margin: ' . esc_attr($ltcs_top_margin) . ' ' . esc_attr($ltcs_right_margin) . ' ' . esc_attr($ltcs_bottom_margin) . ' ' . esc_attr($ltcs_left_margin) . ';';
    }
    
    if (!empty($ltcs_top_padding) || !empty($ltcs_right_padding) || !empty($ltcs_bottom_padding) || !empty($ltcs_left_padding)) {
        $card_css .= 'padding: ' . esc_attr($ltcs_top_padding) . ' ' . esc_attr($ltcs_right_padding) . ' ' . esc_attr($ltcs_bottom_padding) . ' ' . esc_attr($ltcs_left_padding) . ';';
    }
    
    if (!empty($card_css)) {
        $daf_style .= "#{$block_id} .dmach-grid-item > article, #{$block_id} .products li > div{ {$card_css} }";
    }
    
    if ($has_radius || (!empty($loopTemplatesCardBoxShadowType) && $loopTemplatesCardBoxShadowType !== 'none')) {
        $daf_style .= "#{$block_id} .dmach-grid-item > article, #{$block_id} .products li > div{ overflow: hidden; }";
    }
    
    $card_content_css = '';
    
    if (!empty($ltccs_top_margin) || !empty($ltccs_right_margin) || !empty($ltccs_bottom_margin) || !empty($ltccs_left_margin)) {
        $card_content_css .= 'margin: ' . esc_attr($ltccs_top_margin) . ' ' . esc_attr($ltccs_right_margin) . ' ' . esc_attr($ltccs_bottom_margin) . ' ' . esc_attr($ltccs_left_margin) . ';';
    }
    
    if (!empty($ltccs_top_padding) || !empty($ltccs_right_padding) || !empty($ltccs_bottom_padding) || !empty($ltccs_left_padding)) {
        $card_content_css .= 'padding: ' . esc_attr($ltccs_top_padding) . ' ' . esc_attr($ltccs_right_padding) . ' ' . esc_attr($ltccs_bottom_padding) . ' ' . esc_attr($ltccs_left_padding) . ';';
    }
    
    if (!empty($card_content_css)) {
        $daf_style .= "#{$block_id} .post-content_cont, #{$block_id} .daf-minimal-list-content { {$card_content_css} }";
    }
    
    $image_css = '';
    
    if (isset($loopTemplatesImageBorderWidth) && $loopTemplatesImageBorderWidth !== '0px' && $loopTemplatesImageBorderWidth !== '0') {
        if (isset($loopTemplatesImageBorderSide) && $loopTemplatesImageBorderSide === 'all') {
            $image_css .= 'border: ' . esc_attr($loopTemplatesImageBorderWidth) . ' ' . esc_attr($loopTemplatesImageBorderStyle) . ' ' . esc_attr($loopTemplatesImageBorderColor) . ';';
        } else {
            $image_css .= 'border-' . esc_attr($loopTemplatesImageBorderSide) . ': ' . esc_attr($loopTemplatesImageBorderWidth) . ' ' . esc_attr($loopTemplatesImageBorderStyle) . ' ' . esc_attr($loopTemplatesImageBorderColor) . ';';
        }
    }
    
    $has_image_radius = (isset($loopTemplatesImageBorderRadiusTopLeft) && $loopTemplatesImageBorderRadiusTopLeft !== '0px' && $loopTemplatesImageBorderRadiusTopLeft !== '0') ||
                        (isset($loopTemplatesImageBorderRadiusTopRight) && $loopTemplatesImageBorderRadiusTopRight !== '0px' && $loopTemplatesImageBorderRadiusTopRight !== '0') ||
                        (isset($loopTemplatesImageBorderRadiusBottomLeft) && $loopTemplatesImageBorderRadiusBottomLeft !== '0px' && $loopTemplatesImageBorderRadiusBottomLeft !== '0') ||
                        (isset($loopTemplatesImageBorderRadiusBottomRight) && $loopTemplatesImageBorderRadiusBottomRight !== '0px' && $loopTemplatesImageBorderRadiusBottomRight !== '0');
    
    if ($has_image_radius) {
        $tl = isset($loopTemplatesImageBorderRadiusTopLeft) ? esc_attr($loopTemplatesImageBorderRadiusTopLeft) : '0px';
        $tr = isset($loopTemplatesImageBorderRadiusTopRight) ? esc_attr($loopTemplatesImageBorderRadiusTopRight) : '0px';
        $br = isset($loopTemplatesImageBorderRadiusBottomRight) ? esc_attr($loopTemplatesImageBorderRadiusBottomRight) : '0px';
        $bl = isset($loopTemplatesImageBorderRadiusBottomLeft) ? esc_attr($loopTemplatesImageBorderRadiusBottomLeft) : '0px';
        $image_css .= 'border-radius: ' . $tl . ' ' . $tr . ' ' . $br . ' ' . $bl . ';';
    }
    
    if (!empty($loopTemplatesImageBoxShadowType) && $loopTemplatesImageBoxShadowType !== 'none') {
        $shadow_value = esc_attr($loopTemplatesImageBoxShadowH) . ' ' . esc_attr($loopTemplatesImageBoxShadowV) . ' ' . esc_attr($loopTemplatesImageBoxShadowBlur) . ' ' . esc_attr($loopTemplatesImageBoxShadowSpread) . ' ' . esc_attr($loopTemplatesImageBoxShadowColor);
        if ($loopTemplatesImageBoxShadowPosition === 'innerShadow') {
            $image_css .= 'box-shadow: inset ' . $shadow_value . ';';
        } else {
            $image_css .= 'box-shadow: ' . $shadow_value . ';';
        }
    }
    
    if (!empty($ltims_top_margin) || !empty($ltims_right_margin) || !empty($ltims_bottom_margin) || !empty($ltims_left_margin)) {
        $image_css .= 'margin: ' . esc_attr($ltims_top_margin) . ' ' . esc_attr($ltims_right_margin) . ' ' . esc_attr($ltims_bottom_margin) . ' ' . esc_attr($ltims_left_margin) . ';';
    }
    
    if (!empty($ltims_top_padding) || !empty($ltims_right_padding) || !empty($ltims_bottom_padding) || !empty($ltims_left_padding)) {
        $image_css .= 'padding: ' . esc_attr($ltims_top_padding) . ' ' . esc_attr($ltims_right_padding) . ' ' . esc_attr($ltims_bottom_padding) . ' ' . esc_attr($ltims_left_padding) . ';';
    }
    
    if (!empty($image_css)) {
        $daf_style .= "#{$block_id} .et_pb_image_container img, #{$block_id} .daf-minimal-list-image img { {$image_css} }";
    }
}

if($buttonLoadMoreVisibility){
    $daf_style .= "
        #{$block_id} .dmach-loadmore{ ";

            if ( $buttonLoadMoreBackgroundType == 'color' ) {
                $daf_style .= 'background-color: ' . esc_attr( $buttonLoadMoreBackgroundColor ) .';';
            }
            else if ( $buttonLoadMoreBackgroundType == 'gradient' ) {
                switch ( $buttonLoadMoreGradientType ) {
                    case 'radial':
                        $gradient = "radial-gradient(circle, {$buttonLoadMoreGradientPrimary}, {$buttonLoadMoreGradientSecondary})";
                        break;
                    case 'elliptical':
                        $gradient = "radial-gradient(ellipse at center, {$buttonLoadMoreGradientPrimary}, {$buttonLoadMoreGradientSecondary})";
                        break;
                    case 'conic':
                        $gradient = "conic-gradient(from 180deg at center, {$buttonLoadMoreGradientPrimary}, {$buttonLoadMoreGradientSecondary})";
                        break;
                    case 'linear':
                        $gradient = "linear-gradient(to right, {$buttonLoadMoreGradientPrimary}, {$buttonLoadMoreGradientSecondary})";
                    default:
                        $gradient = "linear-gradient(to right, {$buttonLoadMoreGradientPrimary}, {$buttonLoadMoreGradientSecondary})";
                }
                $daf_style .= 'background-image:' . esc_attr( $gradient ) .';';
            }
            else if ( $buttonLoadMoreBackgroundType == 'image' ) {
                $daf_style .= 'background-image : url(' . esc_url( $buttonLoadMoreBackgroundImage ) . ');';
                $daf_style .= 'background-size : cover;';
                $daf_style .= 'background-repeat : no-repeat;';
                $daf_style .= 'background-position : center center;';
            }
            else if ( $buttonLoadMoreBackgroundType == 'video' ) {
                $daf_style .= '
                    position:relative;
                    background:rgba(255, 255, 255, 0.8);
                ';
                // Build sources array with fallbacks
                $buttonLoadMoreVideoSources[] = [
                    'src'  => esc_url( $buttonLoadMoreBackgroundVideo ),
                    'type' => daf_mime_content_type_from_url( $buttonLoadMoreBackgroundVideo ) ?? 'video/mp4',
                ];

                // Fallback formats
                $baseUrl = preg_replace( '/\.\w+$/', '', $buttonLoadMoreBackgroundVideo );
                $extensions = [
                    'mp4'  => 'video/mp4',
                    'webm' => 'video/webm',
                    'ogg'  => 'video/ogg',
                ];

                foreach ( $extensions as $ext => $buttonLoadMoreBackgroundVideotype ) {
                    $alt = $baseUrl . '.' . $ext;
                    if ( $alt === $buttonLoadMoreBackgroundVideo ) continue;
                    if ( daf_url_exists( $alt ) ) {
                        $buttonLoadMoreVideoSources[] = [
                            'src'  => esc_url( $alt ),
                            'type' => $buttonLoadMoreBackgroundVideotype,
                        ];
                    }
                }
            }

            if($buttonLoadMoreBorder['radius']['topLeft'] != 0){
                $daf_style .= "border-top-left-radius: ".$buttonLoadMoreBorder['radius']['topLeft']."px;";
            }
            if($buttonLoadMoreBorder['radius']['topRight'] != 0){
                $daf_style .= "border-top-right-radius: ".$buttonLoadMoreBorder['radius']['topRight']."px;";
            }
            if($buttonLoadMoreBorder['radius']['bottomLeft'] != 0){
                $daf_style .= "border-bottom-left-radius: ".$buttonLoadMoreBorder['radius']['bottomLeft']."px;";
            }
            if($buttonLoadMoreBorder['radius']['bottomRight'] != 0){
                $daf_style .= "border-bottom-right-radius: ".$buttonLoadMoreBorder['radius']['bottomRight']."px;";
            }

            $side  = isset( $buttonLoadMoreBorder['side'] ) ? $buttonLoadMoreBorder['side'] : 'all';
            $width = isset( $buttonLoadMoreBorder['width'] ) ? $buttonLoadMoreBorder['width'] : '1';
            $style = isset( $buttonLoadMoreBorder['style'] ) ? $buttonLoadMoreBorder['style'] : 'solid';
            $color = isset( $buttonLoadMoreBorder['color'] ) ? $buttonLoadMoreBorder['color'] : '#2ea3f2';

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
            $daf_style .= $buttonLoadMore_font_css;
            !empty($buttonLoadMoreTextAlign) ? $daf_style .= "text-align: {$buttonLoadMoreTextAlign};" : '';
            !empty($buttonLoadMoreTextColor) ? $daf_style .= "color: {$buttonLoadMoreTextColor};" : '';
            !empty($buttonLoadMoreFontSize) ? $daf_style .= "font-size: {$buttonLoadMoreFontSize};" : '';
            !empty($buttonLoadMoreFontWeight) ? $daf_style .= "font-weight: {$buttonLoadMoreFontWeight};" : '';
            !empty($buttonLoadMoreLetterSpacing) && trim($buttonLoadMoreLetterSpacing) !== '' ? $daf_style .= "letter-spacing: {$buttonLoadMoreLetterSpacing};" : '';
            !empty($buttonLoadMoreLineHeight) ? $daf_style .= "line-height: {$buttonLoadMoreLineHeight};" : '';
            $daf_style .= $buttonLoadMoreTextShadowType !== 'none' ? "text-shadow: {$buttonLoadMoreTextShadowH} {$buttonLoadMoreTextShadowV} {$buttonLoadMoreTextShadowBlur}  {$buttonLoadMoreTextShadowColor};" : '';
            $daf_style .= "padding: {$blm_top_padding} {$blm_right_padding} {$blm_bottom_padding} {$blm_left_padding};";
            $daf_style .= "margin: {$blm_top_margin} {$blm_right_margin} {$blm_bottom_margin} {$blm_left_margin};";

            if ( $buttonLoadMoreBoxShadowType !== 'none' ) {
                $boxShadowInset = $buttonLoadMoreBoxShadowPosition === 'innerShadow' ? 'inset ' : '';
                $boxShadow = sprintf(
                    '%s%s %s %s %s %s;',
                    $boxShadowInset,
                    esc_attr( $buttonLoadMoreBoxShadowH ),
                    esc_attr( $buttonLoadMoreBoxShadowV ),
                    esc_attr( $buttonLoadMoreBoxShadowBlur ),
                    esc_attr( $buttonLoadMoreBoxShadowSpread ),
                    esc_attr( $buttonLoadMoreBoxShadowColor )
                );
                $daf_style .= "box-shadow: {$boxShadow}";
            }

            switch ( $buttonLoadMoreAlign ) {
                case 'left':
                    $daf_style .= "margin-left: 0; margin-right: auto; display: flex; align-items:center; width: fit-content;";
                    break;
                case 'right':
                    $daf_style .= "margin-left: auto; margin-right: 0; display: flex; align-items:center; width: fit-content;";
                    break;
                case 'center':
                default:
                    $daf_style .= "margin-left: auto; margin-right: auto; display: flex; align-items:center; width: fit-content;";
                    break;
            }

    $daf_style .= "
        }
        #{$block_id} .dmach-loadmore svg{
            width: 25px;
            height: 25px;
        }
        #{$block_id} .dmach-loadmore svg path{
            fill: {$buttonLoadMoreIconColor};
        }
    ";

    if($buttonLoadMoreIconVisibility){
        $daf_style .= "
            #{$block_id} .dmach-loadmore svg path{
                fill: {$buttonLoadMoreIconColor};
            }
        ";
        if($buttonLoadMoreIconShowOnHover){
            $daf_style .= "
                #{$block_id} .dmach-loadmore svg{
                    display: none;
                }
                #{$block_id} .dmach-loadmore:hover svg{
                    display: block;
                }
            ";
        }
        else{
            $daf_style .= "
                #{$block_id} .dmach-loadmore svg{
                    display: block;
                }
            ";
        }
    }
}

if($viewCartButtonVisibility){
    $daf_style .= "
        #{$block_id} a.added_to_cart{ ";

            if ( $viewCartButtonBackgroundType == 'color' ) {
                $daf_style .= 'background-color: ' . esc_attr( $viewCartButtonBackgroundColor ) .';';
            }
            else if ( $viewCartButtonBackgroundType == 'gradient' ) {
                switch ( $viewCartButtonGradientType ) {
                    case 'radial':
                        $gradient = "radial-gradient(circle, {$viewCartButtonGradientPrimary}, {$viewCartButtonGradientSecondary})";
                        break;
                    case 'elliptical':
                        $gradient = "radial-gradient(ellipse at center, {$viewCartButtonGradientPrimary}, {$viewCartButtonGradientSecondary})";
                        break;
                    case 'conic':
                        $gradient = "conic-gradient(from 180deg at center, {$viewCartButtonGradientPrimary}, {$viewCartButtonGradientSecondary})";
                        break;
                    case 'linear':
                        $gradient = "linear-gradient(to right, {$viewCartButtonGradientPrimary}, {$viewCartButtonGradientSecondary})";
                    default:
                        $gradient = "linear-gradient(to right, {$viewCartButtonGradientPrimary}, {$viewCartButtonGradientSecondary})";
                }
                $daf_style .= 'background-image:' . esc_attr( $gradient ) .';';
            }
            else if ( $viewCartButtonBackgroundType == 'image' ) {
                $daf_style .= 'background-image : url(' . esc_url( $viewCartButtonBackgroundImage ) . ');';
                $daf_style .= 'background-size : cover;';
                $daf_style .= 'background-repeat : no-repeat;';
                $daf_style .= 'background-position : center center;';
            }
            else if ( $viewCartButtonBackgroundType == 'video' ) {
                $daf_style .= '
                    position:relative;
                    background:rgba(255, 255, 255, 0.8);
                ';
                // Build sources array with fallbacks
                $viewCartButtonVideoSources[] = [
                    'src'  => esc_url( $viewCartButtonBackgroundVideo ),
                    'type' => daf_mime_content_type_from_url( $viewCartButtonBackgroundVideo ) ?? 'video/mp4',
                ];

                // Fallback formats
                $baseUrl = preg_replace( '/\.\w+$/', '', $viewCartButtonBackgroundVideo );
                $extensions = [
                    'mp4'  => 'video/mp4',
                    'webm' => 'video/webm',
                    'ogg'  => 'video/ogg',
                ];

                foreach ( $extensions as $ext => $viewCartButtonBackgroundVideotype ) {
                    $alt = $baseUrl . '.' . $ext;
                    if ( $alt === $viewCartButtonBackgroundVideo ) continue;
                    if ( daf_url_exists( $alt ) ) {
                        $viewCartButtonVideoSources[] = [
                            'src'  => esc_url( $alt ),
                            'type' => $viewCartButtonBackgroundVideotype,
                        ];
                    }
                }
            }

            if($viewCartButtonBorder['radius']['topLeft'] != 0){
                $daf_style .= "border-top-left-radius: ".$viewCartButtonBorder['radius']['topLeft']."px;";
            }
            if($viewCartButtonBorder['radius']['topRight'] != 0){
                $daf_style .= "border-top-right-radius: ".$viewCartButtonBorder['radius']['topRight']."px;";
            }
            if($viewCartButtonBorder['radius']['bottomLeft'] != 0){
                $daf_style .= "border-bottom-left-radius: ".$viewCartButtonBorder['radius']['bottomLeft']."px;";
            }
            if($viewCartButtonBorder['radius']['bottomRight'] != 0){
                $daf_style .= "border-bottom-right-radius: ".$viewCartButtonBorder['radius']['bottomRight']."px;";
            }

            $side  = isset( $viewCartButtonBorder['side'] ) ? $viewCartButtonBorder['side'] : 'all';
            $width = isset( $viewCartButtonBorder['width'] ) ? $viewCartButtonBorder['width'] : '1';
            $style = isset( $viewCartButtonBorder['style'] ) ? $viewCartButtonBorder['style'] : 'solid';
            $color = isset( $viewCartButtonBorder['color'] ) ? $viewCartButtonBorder['color'] : '#2ea3f2';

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
            $daf_style .= $viewCartButton_font_css;
            !empty($viewCartButtonTextAlign) ? $daf_style .= "text-align: {$viewCartButtonTextAlign};" : '';
            !empty($viewCartButtonTextColor) ? $daf_style .= "color: {$viewCartButtonTextColor};" : '';
            !empty($viewCartButtonFontSize) ? $daf_style .= "font-size: {$viewCartButtonFontSize};" : '';
            !empty($viewCartButtonFontWeight) ? $daf_style .= "font-weight: {$viewCartButtonFontWeight};" : '';
            !empty($viewCartButtonLetterSpacing) && trim($viewCartButtonLetterSpacing) !== '' ? $daf_style .= "letter-spacing: {$viewCartButtonLetterSpacing};" : '';
            !empty($viewCartButtonLineHeight) ? $daf_style .= "line-height: {$viewCartButtonLineHeight};" : '';
            $daf_style .= $viewCartButtonTextShadowType !== 'none' ? "text-shadow: {$viewCartButtonTextShadowH} {$viewCartButtonTextShadowV} {$viewCartButtonTextShadowBlur}  {$viewCartButtonTextShadowColor};" : '';
            $daf_style .= "padding: {$vcb_top_padding} {$vcb_right_padding} {$vcb_bottom_padding} {$vcb_left_padding};";
            $daf_style .= "margin: {$vcb_top_margin} {$vcb_right_margin} {$vcb_bottom_margin} {$vcb_left_margin};";

            if ( $viewCartButtonBoxShadowType !== 'none' ) {
                $boxShadowInset = $viewCartButtonBoxShadowPosition === 'innerShadow' ? 'inset ' : '';
                $boxShadow = sprintf(
                    '%s%s %s %s %s %s;',
                    $boxShadowInset,
                    esc_attr( $viewCartButtonBoxShadowH ),
                    esc_attr( $viewCartButtonBoxShadowV ),
                    esc_attr( $viewCartButtonBoxShadowBlur ),
                    esc_attr( $viewCartButtonBoxShadowSpread ),
                    esc_attr( $viewCartButtonBoxShadowColor )
                );
                $daf_style .= "box-shadow: {$boxShadow}";
            }

            switch ( $viewCartButtonAlign ) {
                case 'left':
                    $daf_style .= "margin-left: 0; margin-right: auto; display: flex; align-items:center; width: fit-content;";
                    break;
                case 'right':
                    $daf_style .= "margin-left: auto; margin-right: 0; display: flex; align-items:center; width: fit-content;";
                    break;
                case 'center':
                default:
                    $daf_style .= "margin-left: auto; margin-right: auto; display: flex; align-items:center; width: fit-content;";
                    break;
            }

    $daf_style .= "
        }
        #{$block_id} .dmach-viewcart svg{
            width: 25px;
            height: 25px;
        }
        #{$block_id} .dmach-viewcart svg path{
            fill: {$viewCartButtonIconColor};
        }
    ";

    if($viewCartButtonIconVisibility){
        $daf_style .= "
            #{$block_id} .dmach-viewcart svg path{
                fill: {$viewCartButtonIconColor};
            }
        ";
        if($viewCartButtonIconShowOnHover){
            $daf_style .= "
                #{$block_id} .dmach-viewcart svg{
                    display: none;
                }
                #{$block_id} .dmach-viewcart:hover svg{
                    display: block;
                }
            ";
        }
        else{
            $daf_style .= "
                #{$block_id} .dmach-viewcart svg{
                    display: block;
                }
            ";
        }
    }
}


if($buttonCartVisibility){
    $daf_style .= "
        #{$block_id} .et_pb_module_inner .add_to_cart_button, .woocommerce #{$block_id} button.single_add_to_cart_button{ ";

            if ( $buttonCartBackgroundType == 'color' ) {
                $daf_style .= 'background-color: ' . esc_attr( $buttonCartBackgroundColor ) .';';
            }
            else if ( $buttonCartBackgroundType == 'gradient' ) {
                switch ( $buttonCartGradientType ) {
                    case 'radial':
                        $gradient = "radial-gradient(circle, {$buttonCartGradientPrimary}, {$buttonCartGradientSecondary})";
                        break;
                    case 'elliptical':
                        $gradient = "radial-gradient(ellipse at center, {$buttonCartGradientPrimary}, {$buttonCartGradientSecondary})";
                        break;
                    case 'conic':
                        $gradient = "conic-gradient(from 180deg at center, {$buttonCartGradientPrimary}, {$buttonCartGradientSecondary})";
                        break;
                    case 'linear':
                        $gradient = "linear-gradient(to right, {$buttonCartGradientPrimary}, {$buttonCartGradientSecondary})";
                    default:
                        $gradient = "linear-gradient(to right, {$buttonCartGradientPrimary}, {$buttonCartGradientSecondary})";
                }
                $daf_style .= 'background-image:' . esc_attr( $gradient ) .';';
            }
            else if ( $buttonCartBackgroundType == 'image' ) {
                $daf_style .= 'background-image : url(' . esc_url( $buttonCartBackgroundImage ) . ');';
                $daf_style .= 'background-size : cover;';
                $daf_style .= 'background-repeat : no-repeat;';
                $daf_style .= 'background-position : center center;';
            }
            else if ( $buttonCartBackgroundType == 'video' ) {
                $daf_style .= '
                    position:relative;
                    background:rgba(255, 255, 255, 0.8);
                ';
                // Build sources array with fallbacks
                $buttonCartVideoSources[] = [
                    'src'  => esc_url( $buttonCartBackgroundVideo ),
                    'type' => daf_mime_content_type_from_url( $buttonCartBackgroundVideo ) ?? 'video/mp4',
                ];

                // Fallback formats
                $baseUrl = preg_replace( '/\.\w+$/', '', $buttonCartBackgroundVideo );
                $extensions = [
                    'mp4'  => 'video/mp4',
                    'webm' => 'video/webm',
                    'ogg'  => 'video/ogg',
                ];

                foreach ( $extensions as $ext => $buttonCartBackgroundVideotype ) {
                    $alt = $baseUrl . '.' . $ext;
                    if ( $alt === $buttonCartBackgroundVideo ) continue;
                    if ( daf_url_exists( $alt ) ) {
                        $buttonCartVideoSources[] = [
                            'src'  => esc_url( $alt ),
                            'type' => $buttonCartBackgroundVideotype,
                        ];
                    }
                }
            }

            if($buttonCartBorder['radius']['topLeft'] != 0){
                $daf_style .= "border-top-left-radius: ".$buttonCartBorder['radius']['topLeft']."px;";
            }
            if($buttonCartBorder['radius']['topRight'] != 0){
                $daf_style .= "border-top-right-radius: ".$buttonCartBorder['radius']['topRight']."px;";
            }
            if($buttonCartBorder['radius']['bottomLeft'] != 0){
                $daf_style .= "border-bottom-left-radius: ".$buttonCartBorder['radius']['bottomLeft']."px;";
            }
            if($buttonCartBorder['radius']['bottomRight'] != 0){
                $daf_style .= "border-bottom-right-radius: ".$buttonCartBorder['radius']['bottomRight']."px;";
            }

            $side  = isset( $buttonCartBorder['side'] ) ? $buttonCartBorder['side'] : 'all';
            $width = isset( $buttonCartBorder['width'] ) ? $buttonCartBorder['width'] : '1';
            $style = isset( $buttonCartBorder['style'] ) ? $buttonCartBorder['style'] : 'solid';
            $color = isset( $buttonCartBorder['color'] ) ? $buttonCartBorder['color'] : '#2ea3f2';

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
            $daf_style .= $buttonCart_font_css;
            !empty($buttonCartTextAlign) ? $daf_style .= "text-align: {$buttonCartTextAlign};" : '';
            !empty($buttonCartTextColor) ? $daf_style .= "color: {$buttonCartTextColor};" : '';
            !empty($buttonCartFontSize) ? $daf_style .= "font-size: {$buttonCartFontSize};" : '';
            !empty($buttonCartFontWeight) ? $daf_style .= "font-weight: {$buttonCartFontWeight};" : '';
            !empty($buttonCartLetterSpacing) && trim($buttonCartLetterSpacing) !== '' ? $daf_style .= "letter-spacing: {$buttonCartLetterSpacing};" : '';
            !empty($buttonCartLineHeight) ? $daf_style .= "line-height: {$buttonCartLineHeight};" : '';
            $daf_style .= $buttonCartTextShadowType !== 'none' ? "text-shadow: {$buttonCartTextShadowH} {$buttonCartTextShadowV} {$buttonCartTextShadowBlur}  {$buttonCartTextShadowColor};" : '';
            $daf_style .= "padding: {$bct_top_padding} {$bct_right_padding} {$bct_bottom_padding} {$bct_left_padding};";
            $daf_style .= "margin: {$bct_top_margin} {$bct_right_margin} {$bct_bottom_margin} {$bct_left_margin};";

            if ( $buttonCartBoxShadowType !== 'none' ) {
                $boxShadowInset = $buttonCartBoxShadowPosition === 'innerShadow' ? 'inset ' : '';
                $boxShadow = sprintf(
                    '%s%s %s %s %s %s;',
                    $boxShadowInset,
                    esc_attr( $buttonCartBoxShadowH ),
                    esc_attr( $buttonCartBoxShadowV ),
                    esc_attr( $buttonCartBoxShadowBlur ),
                    esc_attr( $buttonCartBoxShadowSpread ),
                    esc_attr( $buttonCartBoxShadowColor )
                );
                $daf_style .= "box-shadow: {$boxShadow}";
            }

            switch ( $buttonCartAlign ) {
                case 'left':
                    $daf_style .= "margin-left: 0; margin-right: auto; display: flex; align-items:center; width: fit-content;";
                    break;
                case 'right':
                    $daf_style .= "margin-left: auto; margin-right: 0; display: flex; align-items:center; width: fit-content;";
                    break;
                case 'center':
                default:
                    $daf_style .= "margin-left: auto; margin-right: auto; display: flex; align-items:center; width: fit-content;";
                    break;
            }

    $daf_style .= "
        }
        #{$block_id} .et_pb_module_inner .add_to_cart_button svg, .woocommerce #{$block_id} button.single_add_to_cart_button svg{
            width: 25px;
            height: 25px;
        }
        #{$block_id} .et_pb_module_inner .add_to_cart_button svg path, .woocommerce #{$block_id} button.single_add_to_cart_button svg path{
            fill: {$buttonCartIconColor};
        }
    ";

    if($buttonCartIconVisibility){
        $daf_style .= "
            #{$block_id} .et_pb_module_inner .add_to_cart_button svg path, .woocommerce #{$block_id} button.single_add_to_cart_button svg path{
                fill: {$buttonCartIconColor};
            }
        ";
        if($buttonCartIconShowOnHover){
            $daf_style .= "
                #{$block_id} .et_pb_module_inner .add_to_cart_button svg, .woocommerce #{$block_id} button.single_add_to_cart_button svg{
                    display: none;
                }
                #{$block_id} .et_pb_module_inner .add_to_cart_button:hover svg, .woocommerce #{$block_id} button.single_add_to_cart_button:hover svg{
                    display: block;
                }
            ";
        }
        else{
            $daf_style .= "
                #{$block_id} .et_pb_module_inner .add_to_cart_button svg, .woocommerce #{$block_id} button.single_add_to_cart_button svg{
                    display: block;
                }
            ";
        }
    }
}

$daf_style .= $listGridIconColor ? "
#{$block_id} .divi-engine-grid-list-view-switcher svg path{
    fill: {$listGridIconColor};
}" : "";

$daf_style .= $listGridActiveIconColor ? "
#{$block_id} .divi-engine-grid-list-view-switcher button.active svg path{
    fill: {$listGridActiveIconColor};
}" : "";

$daf_style .= $listGridHoverIconColor ? "
#{$block_id} .divi-engine-grid-list-view-switcher button:hover svg path{
    fill: {$listGridHoverIconColor};
}" : "";

$daf_style .= $listGridIconBackgroundColor ? "
#{$block_id} .divi-engine-grid-list-view-switcher button{
    background: {$listGridIconBackgroundColor};
}" : "";

$daf_style .= $listGridActiveIconBackgroundColor ? "
#{$block_id} .divi-engine-grid-list-view-switcher button.active{
    background: {$listGridActiveIconBackgroundColor};
}" : "";

$daf_style .= $listGridHoverIconBackgroundColor ? "
#{$block_id} .divi-engine-grid-list-view-switcher button:hover{
    background: {$listGridHoverIconBackgroundColor};
}" : "";

$daf_style .= "
    #{$block_id} .divi-engine-grid-list-view-switcher button{
        padding: {$lgis_top_padding} {$lgis_right_padding} {$lgis_bottom_padding} {$lgis_left_padding};
        margin: {$lgis_top_margin} {$lgis_right_margin} {$lgis_bottom_margin} {$lgis_left_margin};";

        if($listGridIconBorder['radius']['topLeft'] != 0){
            $daf_style .= "border-top-left-radius: ".$listGridIconBorder['radius']['topLeft']."px;";
        }
        if($listGridIconBorder['radius']['topRight'] != 0){
            $daf_style .= "border-top-right-radius: ".$listGridIconBorder['radius']['topRight']."px;";
        }
        if($listGridIconBorder['radius']['bottomLeft'] != 0){
            $daf_style .= "border-bottom-left-radius: ".$listGridIconBorder['radius']['bottomLeft']."px;";
        }
        if($listGridIconBorder['radius']['bottomRight'] != 0){
            $daf_style .= "border-bottom-right-radius: ".$listGridIconBorder['radius']['bottomRight']."px;";
        }

        $side  = isset( $listGridIconBorder['side'] ) ? $listGridIconBorder['side'] : 'all';
        $width = isset( $listGridIconBorder['width'] ) ? $listGridIconBorder['width'] : '2';
        $style = isset( $listGridIconBorder['style'] ) ? $listGridIconBorder['style'] : 'solid';
        $color = isset( $listGridIconBorder['color'] ) ? $listGridIconBorder['color'] : '#ddd';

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

        if ( $listGridBoxShadowType !== 'none' ) {
            $boxShadowInset = $listGridBoxShadowPosition === 'innerShadow' ? 'inset ' : '';
            $boxShadow = sprintf(
                '%s%s %s %s %s %s;',
                $boxShadowInset,
                esc_attr( $listGridBoxShadowH ),
                esc_attr( $listGridBoxShadowV ),
                esc_attr( $listGridBoxShadowBlur ),
                esc_attr( $listGridBoxShadowSpread ),
                esc_attr( $listGridBoxShadowColor )
            );
            $daf_style .= "box-shadow: {$boxShadow}";
        }

$daf_style .= "}";


$daf_style .= $loopTemplatesLoopItemBackgroundColor ? "
#{$block_id} .dmach-grid-item{
    background-color: {$loopTemplatesLoopItemBackgroundColor};
}" : "";

$daf_style .= $loopTemplatesItemSeparatorColor ? "
#{$block_id} .post-meta .meta_separator, #{$block_id} .daf-minimal-list-meta .meta-separator {
    color: {$loopTemplatesItemSeparatorColor};
}" : "";


$daf_style .= "
    #{$block_id} .entry-title, #{$block_id} .entry-title a{
        ".($loopTemplatesTitle_font_css ?? "")."
        text-align: {$loopTemplatesTitleTextAlign};
        color: {$loopTemplatesTitleTextColor};
        font-size: {$loopTemplatesTitleFontSize};
        font-weight: {$loopTemplatesTitleFontWeight};
        letter-spacing: {$loopTemplatesTitleLetterSpacing};
        line-height: {$loopTemplatesTitleLineHeight};"
        . ($loopTemplatesTitleTextShadowType !== 'none' ? "
        text-shadow: {$loopTemplatesTitleTextShadowH} {$loopTemplatesTitleTextShadowV} {$loopTemplatesTitleTextShadowBlur} {$loopTemplatesTitleTextShadowColor};" : '') . "
    }
";

$daf_style .= "
    #{$block_id} .post-content_cont .post-content, #{$block_id} .daf-minimal-list-content-inner .daf-minimal-list-description, #{$block_id} .de_loop_image-background .post-content .post-content-inner{
        ".($loopTemplatesExcerpt_font_css ?? "")."
        text-align: {$loopTemplatesExcerptTextAlign};
        color: {$loopTemplatesExcerptTextColor};
        font-size: {$loopTemplatesExcerptFontSize};
        font-weight: {$loopTemplatesExcerptFontWeight};
        letter-spacing: {$loopTemplatesExcerptLetterSpacing};
        line-height: {$loopTemplatesExcerptLineHeight};"
        . ($loopTemplatesExcerptTextShadowType !== 'none' ? "
        text-shadow: {$loopTemplatesExcerptTextShadowH} {$loopTemplatesExcerptTextShadowV} {$loopTemplatesExcerptTextShadowBlur} {$loopTemplatesExcerptTextShadowColor};" : '') . "
    }
";
$daf_style .= "
    #{$block_id} ul.products li .product-short-description{
        ".($ProductExcerpt_font_css)."
        text-align: {$loopTemplatesProductExcerptTextAlign};
        color: {$loopTemplatesProductExcerptTextColor};
        font-size: {$loopTemplatesProductExcerptFontSize};
        font-weight: {$loopTemplatesProductExcerptFontWeight};
        letter-spacing: {$loopTemplatesProductExcerptLetterSpacing};
        line-height: {$loopTemplatesProductExcerptLineHeight};"
        . ($loopTemplatesProductExcerptTextShadowType !== 'none' ? "
        text-shadow: {$loopTemplatesProductExcerptTextShadowH} {$loopTemplatesProductExcerptTextShadowV} {$loopTemplatesProductExcerptTextShadowBlur} {$loopTemplatesProductExcerptTextShadowColor};" : '') . "
    }
";
$daf_style .= "
    #{$block_id} .post-meta, #{$block_id} .daf-minimal-list-meta{
        ".($loopTemplatesMeta_font_css ?? "")."
        text-align: {$loopTemplatesMetaTextAlign};
        color: {$loopTemplatesMetaTextColor};
        font-size: {$loopTemplatesMetaFontSize};
        font-weight: {$loopTemplatesMetaFontWeight};
        letter-spacing: {$loopTemplatesMetaLetterSpacing};
        line-height: {$loopTemplatesMetaLineHeight};"
        . ($loopTemplatesMetaTextShadowType !== 'none' ? "
        text-shadow: {$loopTemplatesMetaTextShadowH} {$loopTemplatesMetaTextShadowV} {$loopTemplatesMetaTextShadowBlur} {$loopTemplatesMetaTextShadowColor};" : '') . "
    }
";

$daf_style .= "
    #{$block_id} .post-content_cont .post-meta a:not(.et_pb_button), #{$block_id} .daf-minimal-list-meta a:not(.et_pb_button){
        ".($loopTemplatesMetaLinks_font_css ?? "")."
        text-align: {$loopTemplatesMetaLinksTextAlign};
        color: {$loopTemplatesMetaLinksTextColor};
        font-size: {$loopTemplatesMetaLinksFontSize};
        font-weight: {$loopTemplatesMetaLinksFontWeight};
        letter-spacing: {$loopTemplatesMetaLinksLetterSpacing};
        line-height: {$loopTemplatesMetaLinksLineHeight};"
        . ($loopTemplatesMetaLinksTextShadowType !== 'none' ? "
        text-shadow: {$loopTemplatesMetaLinksTextShadowH} {$loopTemplatesMetaLinksTextShadowV} {$loopTemplatesMetaLinksTextShadowBlur} {$loopTemplatesMetaLinksTextShadowColor};" : '') . "
    }
";

$daf_style .= "
    #{$block_id} .post-content_cont .post-content a:not(.et_pb_button), #{$block_id} .daf-minimal-list-content-inner .daf-minimal-list-description a:not(.et_pb_button), , #{$block_id} .de_loop_image-background .post-content .post-content-inner a:not(.et_pb_button){
        ".($loopTemplatesContentLinks_font_css ?? "")."
        text-align: {$loopTemplatesContentLinksTextAlign};
        color: {$loopTemplatesContentLinksTextColor};
        font-size: {$loopTemplatesContentLinksFontSize};
        font-weight: {$loopTemplatesContentLinksFontWeight};
        letter-spacing: {$loopTemplatesContentLinksLetterSpacing};
        line-height: {$loopTemplatesContentLinksLineHeight};"
        . ($loopTemplatesContentLinksTextShadowType !== 'none' ? "
        text-shadow: {$loopTemplatesContentLinksTextShadowH} {$loopTemplatesContentLinksTextShadowV} {$loopTemplatesContentLinksTextShadowBlur} {$loopTemplatesContentLinksTextShadowColor};" : '') . "
    }
";

$daf_style .= "
    #{$block_id} article, #{$block_id} .de_loop_image-background article .image_bg_content{
        ".($imageMinHeight != 0 ? "min-height: {$imageMinHeight}px;" : '')."
        ".($imageMaxHeight != 0 ? "max-height: {$imageMaxHeight}px;" : '')."
    }
";
if($colorTheme == 'light'){
    $daf_style .= "
        #{$block_id} .de_loop_image-background .image_bg_content::before, #{$block_id} .de_loop_image-background.content_visibility_hover article:hover .image_bg_content::before{
            background-color: rgba(0, 0, 0, 0.5);
        }
    ";
    $daf_style .= "
        #{$block_id} .de_loop_image-background .dmach-grid-item h2, #{$block_id} .de_loop_image-background .dmach-grid-item p, #{$block_id} .de_loop_image-background .dmach-grid-item a, #{$block_id} .de_loop_image-background .dmach-grid-item span, #{$block_id} .de_loop_image-background .post-content-inner{
            color: #ffffff;
        }
    ";
}
else{
    $daf_style .= "
        #{$block_id} .de_loop_image-background .image_bg_content::before, #{$block_id} .de_loop_image-background.content_visibility_hover article:hover .image_bg_content::before{
            background-color: rgba(255, 255, 255, 0.5);
        }
    ";
    $daf_style .= "
        #{$block_id} .de_loop_image-background .dmach-grid-item h2, #{$block_id} .de_loop_image-background .dmach-grid-item p, #{$block_id} .de_loop_image-background .dmach-grid-item a, #{$block_id} .de_loop_image-background .dmach-grid-item span, #{$block_id} .de_loop_image-background .post-content-inner{
            color: #000000;
        }
    ";
}

if(!empty($loopTemplatesOverlayColor)){
    $daf_style .= "
        #{$block_id} .de_loop_image-background .image_bg_content::before, #{$block_id} .de_loop_image-background.content_visibility_hover article:hover .image_bg_content::before{
            background-color: {$loopTemplatesOverlayColor};
        }
    ";
}

if ( $loopTemplatesBoxShadowType !== 'none' ) {
    $boxShadowInset = $loopTemplatesBoxShadowPosition === 'innerShadow' ? 'inset ' : '';
    $boxShadow = sprintf(
        '%s%s %s %s %s %s;',
        $boxShadowInset,
        esc_attr( $loopTemplatesBoxShadowH ),
        esc_attr( $loopTemplatesBoxShadowV ),
        esc_attr( $loopTemplatesBoxShadowBlur ),
        esc_attr( $loopTemplatesBoxShadowSpread ),
        esc_attr( $loopTemplatesBoxShadowColor )
    );
    if($loop_templates === 'product-default'){
        $daf_style .= "#{$block_id} .daf-product-template-default.product{box-shadow: {$boxShadow} }";
    }
}

$daf_style .= $loopTemplatesSaleBadgeColor ? "
#{$block_id} span.onsale{
    background-color: {$loopTemplatesSaleBadgeColor};
}" : "";

$daf_style .= $loopTemplatesRatingStarColor ? "
#{$block_id} .products .star-rating span:before{
    color: {$loopTemplatesRatingStarColor};
}" : "";

$daf_style .= "
    #{$block_id} ul.products li .woocommerce-loop-product__title{
        ".($loopTemplatesProductTitle_font_css ?? "")."
        text-align: {$loopTemplatesProductTitleTextAlign};
        color: {$loopTemplatesProductTitleTextColor};
        font-size: {$loopTemplatesProductTitleFontSize};
        font-weight: {$loopTemplatesProductTitleFontWeight};
        letter-spacing: {$loopTemplatesProductTitleLetterSpacing};
        line-height: {$loopTemplatesProductTitleLineHeight};"
        . ($loopTemplatesProductTitleTextShadowType !== 'none' ? "
        text-shadow: {$loopTemplatesProductTitleTextShadowH} {$loopTemplatesProductTitleTextShadowV} {$loopTemplatesProductTitleTextShadowBlur} {$loopTemplatesProductTitleTextShadowColor};" : '') . "
    }
";

$daf_style .= "
    #{$block_id} ul.products li .price {
        text-align: {$loopTemplatesPriceTextAlign};
    }
";

$daf_style .= "
    #{$block_id} ul.products li .price .amount{
        ".($loopTemplatesPrice_font_css ?? "")."
        color: {$loopTemplatesPriceTextColor};
        font-size: {$loopTemplatesPriceFontSize};
        font-weight: {$loopTemplatesPriceFontWeight};
        letter-spacing: {$loopTemplatesPriceLetterSpacing};
        line-height: {$loopTemplatesPriceLineHeight};"
        . ($loopTemplatesPriceTextShadowType !== 'none' ? "
        text-shadow: {$loopTemplatesPriceTextShadowH} {$loopTemplatesPriceTextShadowV} {$loopTemplatesPriceTextShadowBlur} {$loopTemplatesPriceTextShadowColor};" : '') . "
    }
";

$daf_style .= "
    #{$block_id} ul.products li .woocommerce-loop-category__title{
        ".($loopTemplatesCategory_font_css ?? "")."
        text-align: {$loopTemplatesCategoryTextAlign};
        color: {$loopTemplatesCategoryTextColor};
        font-size: {$loopTemplatesCategoryFontSize};
        font-weight: {$loopTemplatesCategoryFontWeight};
        letter-spacing: {$loopTemplatesCategoryLetterSpacing};
        line-height: {$loopTemplatesCategoryLineHeight};"
        . ($loopTemplatesCategoryTextShadowType !== 'none' ? "
        text-shadow: {$loopTemplatesCategoryTextShadowH} {$loopTemplatesCategoryTextShadowV} {$loopTemplatesCategoryTextShadowBlur} {$loopTemplatesCategoryTextShadowColor};" : '') . "
    }
";

$daf_style .= "
    #{$block_id} ul.products li .woocommerce-loop-tags__title{
        ".($loopTemplatesTag_font_css ?? "")."
        text-align: {$loopTemplatesTagTextAlign};
        color: {$loopTemplatesTagTextColor};
        font-size: {$loopTemplatesTagFontSize};
        font-weight: {$loopTemplatesTagFontWeight};
        letter-spacing: {$loopTemplatesTagLetterSpacing};
        line-height: {$loopTemplatesTagLineHeight};"
        . ($loopTemplatesTagTextShadowType !== 'none' ? "
        text-shadow: {$loopTemplatesTagTextShadowH} {$loopTemplatesTagTextShadowV} {$loopTemplatesTagTextShadowBlur} {$loopTemplatesTagTextShadowColor};" : '') . "
    }
";

$daf_style .= "
    #{$block_id} ul.products li .woocommerce-loop-category__title .count{
        ".($loopTemplatesCategoryCount_font_css ?? "")."
        color: {$loopTemplatesCategoryCountTextColor};
        font-size: {$loopTemplatesCategoryCountFontSize};
        font-weight: {$loopTemplatesCategoryCountFontWeight};
        letter-spacing: {$loopTemplatesCategoryCountLetterSpacing};
        line-height: {$loopTemplatesCategoryCountLineHeight};"
        . ($loopTemplatesCategoryCountTextShadowType !== 'none' ? "
        text-shadow: {$loopTemplatesCategoryCountTextShadowH} {$loopTemplatesCategoryCountTextShadowV} {$loopTemplatesCategoryCountTextShadowBlur} {$loopTemplatesCategoryCountTextShadowColor};" : '') . "
    }
";

if($enable_overlay == 'on'){
    $daf_style .= "
        #{$block_id} ul.products li .de_db_product_image .et_shop_image .et_overlay svg path{
            fill: {$loopTemplatesOverlayIconColor};
        }
    ";

    $daf_style .= "#{$block_id} ul.products li .de_db_product_image .et_shop_image .et_overlay{
        background-color: {$loopTemplatesShopOverlayColor};
    }";
}

$daf_style .= $preloaderBackground ? "
#{$block_id} .ajax-loading{
    background-color: {$preloaderBackground};
}" : "";

$daf_style .= $preloaderColor ? "
#{$block_id} .line{
    background-color: {$preloaderColor};
}
#{$block_id} .donut{
    border-top-color: {$preloaderColor};
}
#{$block_id} .donut.multi{
    border-bottom-color: {$preloaderColor};
}
#{$block_id} .ripple{
    border-color: {$preloaderColor};
}" : "";

$als_style = 'width: 100%;';
if ($als_width)      $als_style .= "width: {$als_width};";
if ($als_maxWidth)   $als_style .= "max-width: {$als_maxWidth};";
if ($als_height)     $als_style .= "height: {$als_height};";
if ($als_minHeight)  $als_style .= "min-height: {$als_minHeight};";
if ($als_maxHeight)  $als_style .= "max-height: {$als_maxHeight};";
if ($als_margin)     $als_style .= "align-self: {$als_margin};";

if ($als_top_margin || $als_right_margin || $als_bottom_margin || $als_left_margin) {
   
    $als_style .= "margin: {$als_top_margin} {$als_right_margin} {$als_bottom_margin} {$als_left_margin};";
}
if ($als_top_padding || $als_right_padding || $als_bottom_padding || $als_left_padding) {
    $als_style .= "padding: {$als_top_padding} {$als_right_padding} {$als_bottom_padding} {$als_left_padding};";
}

if($archiveLoopBorder['radius']['topLeft'] != 0){
    $als_style .= "border-top-left-radius: ".$archiveLoopBorder['radius']['topLeft']."px;";
}
if($archiveLoopBorder['radius']['topRight'] != 0){
    $als_style .= "border-top-right-radius: ".$archiveLoopBorder['radius']['topRight']."px;";
}
if($archiveLoopBorder['radius']['bottomLeft'] != 0){
    $als_style .= "border-bottom-left-radius: ".$archiveLoopBorder['radius']['bottomLeft']."px;";
}
if($archiveLoopBorder['radius']['bottomRight'] != 0){
    $als_style .= "border-bottom-right-radius: ".$archiveLoopBorder['radius']['bottomRight']."px;";
}

$alb_side  = isset( $archiveLoopBorder['side'] ) ? $archiveLoopBorder['side'] : 'all';
$alb_width = isset( $archiveLoopBorder['width'] ) ? $archiveLoopBorder['width'] : '2';
$alb_style = isset( $archiveLoopBorder['style'] ) ? $archiveLoopBorder['style'] : 'solid';
$alb_color = isset( $archiveLoopBorder['color'] ) ? $archiveLoopBorder['color'] : '#ddd';

if($alb_width != 0){
    switch ( $alb_side ) {
        case 'top':
            $alb_border = "border-top: {$alb_width}px {$alb_style} {$alb_color};";
            break;
        case 'right':
            $alb_border = "border-right: {$alb_width}px {$alb_style} {$alb_color};";
            break;
        case 'bottom':
            $alb_border = "border-bottom: {$alb_width}px {$alb_style} {$alb_color};";
            break;
        case 'left':
            $alb_border = "border-left: {$alb_width}px {$alb_style} {$alb_color};";
            break;
        default:
            $alb_border = "border: {$alb_width}px {$alb_style} {$alb_color};";
            break;
    }
    $als_style .= esc_attr( $alb_border );
}

if ( $archiveLoopBoxShadowType !== 'none' ) {
    $boxShadowInset = $archiveLoopBoxShadowPosition === 'innerShadow' ? 'inset ' : '';
    $boxShadow = sprintf(
        '%s%s %s %s %s %s;',
        $boxShadowInset,
        esc_attr( $archiveLoopBoxShadowH ),
        esc_attr( $archiveLoopBoxShadowV ),
        esc_attr( $archiveLoopBoxShadowBlur ),
        esc_attr( $archiveLoopBoxShadowSpread ),
        esc_attr( $archiveLoopBoxShadowColor )
    );
    $als_style .= "box-shadow: {$boxShadow};";
}

if (!empty($als_style)) {
    $daf_style .= "
    #$block_id .main-archive-loop{
        {$als_style}
    }";
}

$data_loop_var_json = htmlspecialchars(wp_json_encode($data_loop_var), ENT_QUOTES, 'UTF-8');
$class_string = daf_archive_loop_classnames($attributes);

ob_start();
if (!empty($daf_style)) {
    if (!wp_style_is('divi-ajax-filter-block-render-inline-style', 'registered')) {
        wp_register_style('divi-ajax-filter-block-render-inline-style', false, array(), DE_DF_VERSION);
    }
    wp_enqueue_style('divi-ajax-filter-block-render-inline-style');
    wp_add_inline_style('divi-ajax-filter-block-render-inline-style', wp_strip_all_tags( (string) $daf_style ));
}
// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
echo '<div id="'.$block_id.'" class="et_pb_section gutenberg-ajax-filter" style="'.esc_attr( $sectionStyle ).'"><div class="' . esc_attr($class_string) . '"><div class="et_pb_module_inner">';
    if ( $backgroundVideo && $videoSources ) : ?>
        <video autoplay loop muted playsinline style="<?php echo esc_attr( $sectionStyleVideo ); ?>">
            <?php foreach ( $videoSources as $source ) : ?>
                <source src="<?php echo esc_url( $source['src'] ); ?>" type="<?php echo esc_attr( $source['type'] ); ?>">
            <?php endforeach; ?>
        </video>
    <?php endif;
if (have_posts()) {
    if ($hasMap == 'on') {
        wp_enqueue_script('google-maps-api', 'https://maps.googleapis.com/maps/api/js?v=3&callback=initMap&loading=async&key=' . $mapApiKey, array(), '3.0', true);
        ?>
        <?php
        if (!wp_style_is('divi-ajax-filter-block-render-inline-style', 'registered')) {
            wp_register_style('divi-ajax-filter-block-render-inline-style', false, array(), DE_DF_VERSION);
        }
        wp_enqueue_style('divi-ajax-filter-block-render-inline-style');
        wp_add_inline_style('divi-ajax-filter-block-render-inline-style', '#daf-map-inner, #et_pb_map{height:100%; width:100%;} #daf-map{margin-bottom:30px;}');
        ?>
        <div id="daf-map" class="et_pb_module et_pb_map_0 et_pb_map_container" style="width: 100%; height: 400px;">
            <div id="et_pb_map" data-center-lat="0.0" data-center-lng="0.0" data-zoom="18" data-mouse-wheel="on" data-mobile-dragging="on">
                <div id="daf-map-inner"></div>
            </div>
        </div>
        <?php ob_start(); ?>
            function initMap() {
                const address = "<?php echo esc_js($mapDefaultPinAddress); ?>";
                const mapInner = document.getElementById("daf-map-inner");
                const mapContainer = mapInner.closest("#et_pb_map");

                if (!mapContainer || !mapInner) {
                    console.error("Map container not found");
                    return;
                }

                const zoom = parseInt(<?php echo esc_js($mapDefaultZoom); ?>) || 10;
                const scrollwheel = <?php echo $mapMouseWheel ? 'true' : 'false'; ?>;
                const draggable = <?php echo $mapMobileDragging ? 'true' : 'false'; ?>;

                <?php
                    if ( $customIcon != '' ) {
                        ?>
                        var custom_marker_icon = {
                            url: "<?php echo esc_url( $customIcon );?>",
                            scaledSize: new google.maps.Size(40, 40),
                            origin: new google.maps.Point(0,0),
                            anchor: new google.maps.Point(20, 40)
                        }
                        <?php
                    }
                ?>

                const createMap = (lat, lng) => {
                    const mapOptions = {
                        center: { lat, lng },
                        zoom: zoom,
                        scrollwheel: scrollwheel,
                        draggable: draggable,
                    };

                    const map = new google.maps.Map(mapInner, mapOptions);
                    $(mapInner).data("map", map);
                    
                    const marker = new google.maps.Marker({
                        position: { lat, lng },
                        map: map,
                        title: address || "Map Center",
                        <?php if ( $customIcon != '' ) { ?>
                            icon: custom_marker_icon,
                        <?php } ?>
                    });

                    <?php if(!empty($tooltipShortcode)){ ?>
                        // Create the InfoWindow (tooltip)
                        const infoWindow = new google.maps.InfoWindow({
                            content: `<div style="min-width:120px;"><?php echo do_shortcode('['.$tooltipShortcode.']'); ?></div>`
                        });
                    <?php } else { ?>
                        // Create the InfoWindow (tooltip)
                        const infoWindow = new google.maps.InfoWindow({
                            content: `<div style="min-width:120px;">${address}</div>`
                        });
                    <?php } ?>

                    // Show InfoWindow on click
                    marker.addListener('click', function() {
                        infoWindow.open(map, marker);
                    });
                };

                if (address) {
                    const geocoder = new google.maps.Geocoder();
                    geocoder.geocode({ address: address }, function (results, status) {
                        if (status === "OK") {
                            const lat = results[0].geometry.location.lat();
                            const lng = results[0].geometry.location.lng();
                            createMap(lat, lng);
                        } else {
                            console.error("Geocode failed: " + status);
                        }
                    });
                }
            }
        <?php
        $baf_archive_loop_map_init_js = trim(ob_get_clean());
        if (!empty($baf_archive_loop_map_init_js)) {
            wp_add_inline_script('google-maps-api', $baf_archive_loop_map_init_js, 'before');
        }
    } ?>

    <div class="dmach-before-posts" role="region" aria-labelledby="before-posts-title"></div>
     
    
     <?php if ($show_sorting_menu == 'on' && $post_type_choose !== 'product' && $post_type_choose !== 'product_variation') { ?>
            <form class="woocommerce-ordering" method="get">
                <select name="orderby" class="orderby" aria-label="Posts order">
                  <option value="date_desc">Newest first</option>
                  <option value="date_asc">Oldest first</option>
                  <option value="title_asc">Title (A–Z)</option>
                  <option value="title_desc">Title (Z–A)</option>
                </select>
            </form>
            <?php } ?>
            <?php
            if ( $post_type_choose == 'product' || $post_type_choose == 'product_variation' ){
                // Remove WooCommerce result count
                remove_action('woocommerce_before_shop_loop', 'woocommerce_result_count', 20);
                
                if ($show_sorting_menu == 'on') {
                    // Only show sorting, not result count
                    do_action('woocommerce_before_shop_loop');
                }
            }
            $position_class = '';
            if ($enable_resultcount == "on" && $resultcount_position == "top") {
                $position_class = 'result_count_' . $resultcount_position;
                $current_page = get_query_var('paged') ? get_query_var('paged') : 1;
                echo '<p class="divi-filter-result-count ' . esc_attr($position_class) . '" role="status" aria-live="polite">';
                $args = $query_args->args;
                $total_posts = $wp_query->found_posts;
                $posts_per_page = $wp_query->get('posts_per_page');
                if (empty($args['ignore_sticky_posts']) || $args['ignore_sticky_posts'] === false) {
                    $sticky = get_option('sticky_posts');
                    if (!empty($sticky)) {
                        // Only count stickies that actually appear in this query scope
                        $sticky_included = get_posts([
                            'post__in' => $sticky,
                            'post_type' => $args['post_type'],
                            'posts_per_page' => -1,
                            'fields' => 'ids'
                        ]);
                        $total_posts += count($sticky_included);
                    }
                }
                $wp_query->max_num_pages = ceil($total_posts / $posts_per_page);
               
                if ($total_posts == 1) {
                    echo esc_html($result_count_single_text);
                }
                elseif (isset($current_page) && $wp_query->max_num_pages == $current_page) {
                    printf(esc_attr($result_count_all_text), esc_html($total_posts));
                }
                else {
                    printf(esc_attr($result_count_pagination_text), esc_html(($current_page - 1) * $posts_number + 1), esc_html(($current_page - 1) * $posts_number + $wp_query->post_count), esc_html($total_posts));
                }
                echo '</p>';
            }
            ?>
   
    <?php
        if ( $enable_loadmore == 'pagination' && ( $pagination_position == 'top' || $pagination_position == 'both' ) ) { 
            
             do_action(
                'daf_archiveloop_render_pagination_top_both',
                $enable_loadmore,
                $pagination_position,
                $position_class,
                $paged_var,
                $base_url,
                $archive_loop_paged,
                $wp_query,
                $show_empty_onload,
                $columns,
                $columns_tablet,
                $columns_mobile
            );
        }
    ?>
    <div class="filter-param-tags" role="region" aria-labelledby="filter-param-tags"></div>
    <?php
        // hidden input with all post IDs in this loop (full pool when paginated).
        // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
        $post_ids = function_exists( 'daf_get_filter_initial_post_ids_for_query' )
            ? daf_get_filter_initial_post_ids_for_query( $wp_query )
            : wp_list_pluck( $wp_query->posts, 'ID' );
        if (!empty($post_ids)) {
            // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
            echo '<input type="hidden" class="daf_filter_post_ids" value="' . esc_attr( implode( ',', array_map( 'absint', (array) $post_ids ) ) ) . '">';
        }
    ?>
    <div class="filtered-posts-cont" role="region" aria-labelledby="filtered-posts-cont" data-ajaxload-anim="<?php echo esc_html(apply_filters('daf_archiveloop_render_filter_update_animation', 'load-6', $filter_update_animation)); ?>">

        <?php 
            if ($grid_layout == 'grid_list') {
                do_action('daf_archiveloop_render_grid_style_grid_list', $grid_list_cookie_time, $grid_class, $list_class, $gridViewIcon, $listViewIcon);
            }
        ?>
        <div class="filtered-posts-loading <?php echo esc_attr(apply_filters('daf_archiveloop_render_filter_update_animation', 'load-6', $filter_update_animation)); ?>" role="region" aria-labelledby="filtered-posts-loading"></div>
        
        <?php
            if ( class_exists( 'woocommerce' ) && ( $post_type_choose == 'product' || $post_type_choose == 'product_variation' ) ) {
            
                if ($show_sorting_menu == 'off') {
                    remove_action('woocommerce_before_shop_loop', 'woocommerce_catalog_ordering', 30);
                } else {
                    add_action('woocommerce_before_shop_loop', 'woocommerce_catalog_ordering', 30);
                }
                if ($show_rating == 'off') {
                    remove_action('woocommerce_after_shop_loop_item_title', 'woocommerce_template_loop_rating', 5);
                }
                else {
                    add_action('woocommerce_after_shop_loop_item_title', 'woocommerce_template_loop_rating', 5);
                }
                if ($show_price == 'off') {
                    remove_action('woocommerce_after_shop_loop_item_title', 'woocommerce_template_loop_price', 10);
                }
                else {
                    add_action('woocommerce_after_shop_loop_item_title', 'woocommerce_template_loop_price', 10);
                }

                // Move Sale badge before wrapper opens
                remove_action( 'woocommerce_before_shop_loop_item_title', 'woocommerce_show_product_loop_sale_flash', 10 );
                add_action( 'woocommerce_before_shop_loop_item_title', 'woocommerce_show_product_loop_sale_flash', 8 );

                // Open wrapper before image
                add_action( 'woocommerce_before_shop_loop_item_title', 'product_image_wrapper_start', 9 );

                // Close wrapper after image
                add_action('woocommerce_before_shop_loop_item_title', function() use ($enable_overlay, $loopTemplatesOverlayIcon) {
                    product_image_wrapper_with_overlay_end($enable_overlay, $loopTemplatesOverlayIcon);
                }, 11);
                
                if ($show_featured_image == 'off') {
                    remove_action('woocommerce_before_shop_loop_item_title', 'woocommerce_template_loop_product_thumbnail', 10);
                }
                else{
                    add_action('woocommerce_before_shop_loop_item_title', 'woocommerce_template_loop_product_thumbnail', 10);
                }
            }
        ?>
        
        <div class="dmach-grid-sizes divi-filter-archive-loop <?php echo esc_attr(implode(' ', array_filter($classes))); ?>" role="region" aria-labelledby="divi-filter-archive-loop"
            <?php foreach ($data_attributes as $key => $value) {
                        if (!empty($value)) {
                            echo 'data-' . esc_attr($key) . '="' . esc_attr($value) . '" ';
                        }
                    } ?>
                    <?php 
                        if ($loop_style == 'on' || $loop_style == 'shortcode') {
                            echo 'data-loop-var="' . esc_attr($data_loop_var_json) . '"';
                        }
                        // Remove square brackets from shortcode name
                        if ($shortcodeName) {
                            $clean_shortcode = trim($shortcodeName, '[]');
                            echo "data-shortcode_name='".esc_attr($clean_shortcode)."'";
                        } 
                    ?>
                    <?php echo ($grid_layout == 'masonry') ? 'style="grid-auto-rows: 1px;"' : ''; ?>
                >
                    <?php if (apply_filters('daf_archiveloop_render_show_empty_on_load', false, $show_empty_onload) && !isset($_GET['filter'])) {  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                            
                            ?>
                           <div class="divi-filter-loop-container default-layout col-desk-<?php echo esc_attr($columns); ?> col-tab-<?php echo esc_attr($columns_tablet); ?> col-mob-<?php echo esc_attr($columns_mobile); ?>">
                            <div class="grid-posts loop-grid" role="region" aria-labelledby="grid-posts loop-grid">
                            </div>
                        </div>
                        <?php } else { 
                            // Check if post type includes product
                            $is_product_type = false;
                            if ( $post_type_choose == 'product' || $post_type_choose == 'product_variation' ) {
                                $is_product_type = true;
                            }
                        ?>
                    <div class="divi-filter-loop-container default-layout col-desk-<?php echo esc_attr($columns); ?> col-tab-<?php echo esc_attr($columns_tablet); ?> col-mob-<?php echo esc_attr($columns_mobile); ?>">
                        <?php if ( $is_product_type ) { ?>
                        <ul class="products et_pb_row_bodycommerce loop-grid grid-posts" role="region" aria-labelledby="grid-posts loop-grid">
                        <?php } else { ?>
                        <div class="grid-posts loop-grid" role="region" aria-labelledby="grid-posts loop-grid">
                        <?php } ?>
                            
                            <?php $current_g_taxonomy = ''; ?>

                            <?php 
                            remove_action(
                            'woocommerce_before_shop_loop_item_title',
                            [ \ET\Builder\Packages\WooCommerce\WooCommerceHooks::class, 'template_loop_product_thumbnail' ],
                            10
                        );
                            ?>
                            <?php while (have_posts()) {
                                the_post();

                                $current_post_type = get_post_type();
                                // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
                                $post_id = get_the_ID();
                                // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
                                $terms = wp_get_object_terms($post_id, get_object_taxonomies($current_post_type));
                                $terms_array = array();
                                // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
                                foreach ($terms as $term) {
                                    $terms_array[] = $term->taxonomy . '-' . $term->slug;
                                }
                                $terms_string = implode(" ", $terms_array);
                                
                                $grid_item_class = ($grid_layout == "masonry") ? 'grid-item' : 'grid-col';

                                // Showing title of taxonomy by grouping posts taxonomy wise
                                 if ( apply_filters( 'daf_archiveloop_render_group_posts', false, $groupPosts ) ) {
                                    // Prefer deterministic term selected by query (prevents repeated headings on page load).
                                    $group_term_id = isset( $post->g_term_id ) ? absint( $post->g_term_id ) : 0; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
                                    $group_term_name = isset( $post->g_term_name ) ? (string) $post->g_term_name : ''; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited

                                    if ( $group_term_id && $group_term_id !== (int) $current_g_taxonomy && $group_term_name !== '' ) {
                                        $current_g_taxonomy = $group_term_id;
                                        ?>
                                        <div class="groupping-term-title" data-term_id="<?php echo esc_attr( $current_g_taxonomy );?>">
                                            <?php echo esc_html( $group_term_name ); ?>
                                        </div>
                                        <?php
                                    } else {
                                        $groupping_taxonomy = $data_attributes['groupping-taxonomy'];
                                        $groupping_terms = wp_get_object_terms( $post_id, $groupping_taxonomy );
                                        // Get term ids array from $groupping_terms
                                        $groupping_terms_array = wp_list_pluck( $groupping_terms, 'term_id');

                                        if ( !in_array($current_g_taxonomy, $groupping_terms_array) ) {
                                            $current_g_taxonomy = end($groupping_terms_array);
                                            $last_term = end($groupping_terms);
                                            if (!empty($last_term) && $last_term->name != "") {
                                            ?>
                                            <div class="groupping-term-title" data-term_id="<?php echo esc_attr( end($groupping_terms_array) );?>">
                                                <?php echo esc_attr($last_term->name); ?>
                                            </div>
                                            <?php
                                            }
                                        }
                                    }
                                  }
                                ?>

                                    
                                        
                                            <?php
                                            if ($link_wholegrid == "on") {
                                                $post_link = isset( $de_loop_variable[$post_id]['permalink'] )?$de_loop_variable[$post_id]['permalink']:get_permalink();
                                                $de_loop_variable[$post_id]['permalink'] = $post_link;
                                                if ($link_whole_grid_external == "on") {
                                                    $acf_get = get_field_object($external_acf);
                                                    if ( $acf_get['value'] != "") {
                                                    $post_link = $acf_get['value'];
                                                    }
                                                }
                                            ?>
                                            <div class="bc-link-whole-grid-card" data-link-url="<?php echo esc_attr( $post_link ) ?>">
                                            <?php
                                                }
                                            $get_post_template = post_loop_templates($loop_style, $loop_templates, $shortcodeName, $show_featured_image, $show_read_more, $read_more_text, $show_author, $show_date, $date_format, $show_categories, $show_categories_count, $show_tags, $show_content, $excerpt_length, $excerpt_more, $show_comments, $meta_separator, $loop_layout, $show_add_to_cart, $show_excerpt, $show_variations, $gridStyle, $contentVisibility, $loopTemplatesCustom, $post_type_choose, $buttonLoopTemplateIcon, $buttonLoopTemplateIconPlacement, $buttonLoopTemplateVideoSources, $show_title, $button_fullwidth, $loopTemplatesCardBorderWidth, $loopTemplatesCardBorderStyle, $loopTemplatesCardBorderColor, $loopTemplatesCardBorderSide, $loopTemplatesCardBorderRadiusTopLeft, $loopTemplatesCardBorderRadiusTopRight, $loopTemplatesCardBorderRadiusBottomLeft, $loopTemplatesCardBorderRadiusBottomRight, $loopTemplatesCardBoxShadowType, $loopTemplatesCardBoxShadowH, $loopTemplatesCardBoxShadowV, $loopTemplatesCardBoxShadowBlur, $loopTemplatesCardBoxShadowSpread, $loopTemplatesCardBoxShadowColor, $loopTemplatesCardBoxShadowPosition, $ltcs_top_margin, $ltcs_right_margin, $ltcs_bottom_margin, $ltcs_left_margin, $ltcs_top_padding, $ltcs_right_padding, $ltcs_bottom_padding, $ltcs_left_padding, $loopTemplatesImageBorderWidth, $loopTemplatesImageBorderStyle, $loopTemplatesImageBorderColor, $loopTemplatesImageBorderSide, $loopTemplatesImageBorderRadiusTopLeft, $loopTemplatesImageBorderRadiusTopRight, $loopTemplatesImageBorderRadiusBottomLeft, $loopTemplatesImageBorderRadiusBottomRight, $loopTemplatesImageBoxShadowType, $loopTemplatesImageBoxShadowH, $loopTemplatesImageBoxShadowV, $loopTemplatesImageBoxShadowBlur, $loopTemplatesImageBoxShadowSpread, $loopTemplatesImageBoxShadowColor, $loopTemplatesImageBoxShadowPosition, $ltims_top_margin, $ltims_right_margin, $ltims_bottom_margin, $ltims_left_margin, $ltims_top_padding, $ltims_right_padding, $ltims_bottom_padding, $ltims_left_padding, $featured_image_size);
            
                                                echo divi_ajax_filter_esc_previously( $get_post_template ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Loop template HTML escaped via kses helper.
                                                if ($link_wholegrid == "on") {
                                                ?>
                                                </div>
                                            <?php
                                            }
                                            ?>
                

                            <?php } ?>
                        <?php if ( $is_product_type ) { ?>
                        </ul>
                        <?php } else { ?>
                        </div>
                        <?php } ?>
                    </div>
        
                </div>
            <?php } ?>
            </div>
        
    <div class="dmach-after-posts" role="region" aria-labelledby="dmach-after-posts"></div>
    
    <?php 
    $position_class = '';
  
    if ($enable_resultcount == "on" && $resultcount_position == "bottom") {
        $position_class = 'result_count_' . $resultcount_position;
        $current_page = get_query_var('paged') ? get_query_var('paged') : 1;
        echo '<p class="divi-filter-result-count ' . esc_attr($position_class) . '" role="status" aria-live="polite">';
        $args = $query_args->args;
        $total_posts = $wp_query->found_posts;
        $posts_per_page = $wp_query->get('posts_per_page');
        if (empty($args['ignore_sticky_posts']) || $args['ignore_sticky_posts'] === false) {
            $sticky = get_option('sticky_posts');
            if (!empty($sticky)) {
                // Only count stickies that actually appear in this query scope
                $sticky_included = get_posts([
                    'post__in' => $sticky,
                    'post_type' => $args['post_type'],
                    'posts_per_page' => -1,
                    'fields' => 'ids'
                ]);
                $total_posts += count($sticky_included);
            }
        }
        $wp_query->max_num_pages = ceil($total_posts / $posts_per_page);
        if ($total_posts == 1) {
            echo esc_html($result_count_single_text);
        }
        elseif (isset($current_page) && $wp_query->max_num_pages == $current_page) {
            printf(esc_attr($result_count_all_text), esc_html($total_posts));
        }
        else {
            printf(esc_attr($result_count_pagination_text), esc_html(($current_page - 1) * $posts_number + 1), esc_html(($current_page - 1) * $posts_number + $wp_query->post_count), esc_html($total_posts));
        }
        echo '</p>';
    }

    if ($enable_loadmore == "on") {
        if ($wp_query->max_num_pages > 1) {
            do_action(
                'daf_archiveloop_render_loadmore_button',
                $position_class,
                $loadmore_text,
                $buttonLoadMoreIcon,
                $buttonLoadMoreIconPlacement,
                $buttonLoadMoreVideoSources
            );
        }
    }
    elseif ($enable_loadmore == 'pagination' && ($pagination_position == 'bottom' || $pagination_position == 'both')) {

        ?>
        <div class="divi-filter-pagination <?php echo esc_attr($position_class); ?>" role="navigation" data-paginationpage="<?php echo esc_attr($paged_var) ?>" aria-label="<?php esc_attr_e('Pagination Navigation', 'divi-ajax-filter'); ?>">
            <?php
                $base = add_query_arg($paged_var, '%#%', $base_url);                
                echo wp_kses_post(paginate_links(array(
                    'base' => $base,
                    'format' => '',
                    'current' => $archive_loop_paged,
                    'total' => $wp_query->max_num_pages,
                    'type' => 'list',
                    // Preserve existing query args like filter=true
                    'add_args' => array_filter($_GET, function($key) use ($paged_var) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                        return !in_array($key, array('page', 'paged', $paged_var));
                    }, ARRAY_FILTER_USE_KEY),
                ))); 
            ?>
        </div>
        <?php
    }

    // Add post's location with pins dynamically into selected map
    if ( $hasMap == 'on' && $dmach_map_acf !== "none" && !empty( array_intersect( $dmach_post_type, is_array($post_type) ? $post_type : [$post_type] )) ){
    
        if ($clusterMarkers == "on") {
            wp_enqueue_script('markerclusterer-js');
            ?>
            <?php ob_start(); ?>
                var locations = [];
                var labels = [];
                var i_windows = [];
                var map_ids = [];
                var markers = [];
                var markerClusterer;
                jQuery(document).ready(function($){
                    var current_infowindow;
                    var current_id;
                    if ( $('#daf-map-inner').length > 0 ){
                        $('#daf-map-inner').each( function(){
                            // $(this).find('.et_pb_map_pin').remove();
                            <?php
                                $map_ids = array();
                                // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
                                foreach ($map_array as $key => $map) {
                                    if (isset($map['lat']) && isset($map['lng']) && is_numeric($map['lat']) && is_numeric($map['lng'])) {
                                        if ( $infoviewLayoutAjax== 'on' ) {
                                            // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
                                            $map_ids[] = $map['post_id'];
                                        }
                                        // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
                                        ?>
                                        var t = <?php echo wp_json_encode( wp_kses_post( isset( $map['infoview'] ) ? (string) $map['infoview'] : '' ), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ); ?>;
                                        locations.push({ lat: <?php echo esc_attr($map['lat']);?>, lng: <?php echo esc_attr($map['lng']);?>});
                                        labels.push(<?php echo wp_json_encode( isset( $map['title'][0] ) ? (string) $map['title'][0] : '' ); ?>);
                                        i_windows.push(t);
                                        <?php
                                    }
                                }
                                if ( $customIcon != '' ) {
                                    ?>
                                    var custom_marker_icon = {
                                        url: "<?php echo esc_attr( $customIcon );?>",
                                        //scaledSize: new google.maps.Size(32, 32), // scaled size
                                        //origin: new google.maps.Point(0,0), // origin
                                        //anchor: new google.maps.Point(0, 0) // anchor
                                    }
                                    <?php
                                }
                                if ( $tooltipShortcode == "" || $infoviewLayoutAjax != 'on' ) {
                                    ?>
                                    var markerCl_interval = setInterval(function(){
                                        var map_selector = $("#daf-map-inner");
                                        if ( typeof map_selector.data("map") != 'undefined' ) {
                                            var map_obj = map_selector.data("map");
                                            var imagePath = "<?php echo esc_url( DE_DF_PLUGIN_URL ) . 'images/markerClusterer/m'; ?>";
                                            markers = locations.map((location, i) => {
                                                var marker = new google.maps.Marker({
                                                    position: location,
                                                    <?php if ( $customIcon != '' ) { ?>
                                                        icon: custom_marker_icon,
                                                    <?php } ?>
                                                    <?php if ( $hideMarketLabel !== 'on' ) { ?>
                                                        label: labels[i],
                                                    <?php }?>
                                                });

                                                if ( i == 0 
                                                    && ( 
                                                        ( map_selector.find('.et_pb_map').data('center-lat') == "" && map_selector.find('.et_pb_map').data('center-lng') == "" ) 
                                                        || <?php echo ( $centerFirstPost == 'on' || $current_in_archive_loop!= '' )?'true':'false';?>
                                                ) ) {
                                                    map_obj.setCenter(location);
                                                }

                                                var i_window = new google.maps.InfoWindow({
                                                    content: i_windows[i]
                                                });
    
                                                google.maps.event.addListener(map_obj, "click", (function() {
                                                    i_window.close()
                                                }));
    
                                                google.maps.event.addListener(marker, "click", (function() {
                                                    i_window.open(map_obj, marker);
                                                }));
    
                                                return marker;
                                            });
    
                                            markerClusterer = new MarkerClusterer(map_obj, markers, {imagePath: imagePath});
    
                                            clearInterval( markerCl_interval );
                                        }
                                    }, 100 );
                                    <?php
                                }
                                else {  // infoview ajax
                                    $tooltip_type = 'layout';
                                    if ( $infoviewLayout == 'none' && $tooltipShortcode != '' ) {
                                        $tooltip_type = 'shortcode';
                                    }
                                    $tooltip_layout = ( $infoviewLayout != 'none' )?$infoviewLayout:$tooltipShortcode;
                                    ?>
                                    var map_ids = '<?php echo esc_js( implode(',', $map_ids) ); ?>'.split(',');
                                    var markerCl_interval = setInterval(function(){
                                        var map_selector = $("#daf-map-inner");
                                        if ( typeof map_selector.data("map") != 'undefined' ) {
                                            var map_obj = map_selector.data("map");
                                            var imagePath = "<?php echo esc_url( DE_DF_PLUGIN_URL . 'images/markerClusterer/m' ); ?>";
    
                                            markers = locations.map((location, i) => {
                                                var marker = new google.maps.Marker({
                                                    position: location,
                                                    <?php if ( $customIcon != '' ) { ?>
                                                        icon: custom_marker_icon,
                                                    <?php } ?>
                                                    <?php if ( $hideMarketLabel !== 'on' ) { ?>
                                                        label: labels[i],
                                                    <?php }?>
                                                });
    
                                                if ( i == 0 
                                                    && ( 
                                                        ( map_selector.find('.et_pb_map').data('center-lat') == "" && map_selector.find('.et_pb_map').data('center-lng') == "" ) 
                                                        || <?php echo ( $centerFirstPost == 'on' || $current_in_archive_loop!= '' )?'true':'false';?>
                                                ) ) {
                                                    map_obj.setCenter(location);
                                                }
    
                                                var i_window = new google.maps.InfoWindow({
                                                    content: i_windows[i]
                                                });
    
                                                google.maps.event.addListener(map_obj, "click", (function() {
                                                        i_window.close();
                                                        current_infowindow = undefined;
                                                        current_id = undefined;
                                                }));
    
                                                google.maps.event.addListener(marker, "click", (function() {
                                                    i_window.open(map_obj, marker);
                                                    current_infowindow = i_window;
                                                    current_id = map_ids[i];
                                                }));
    
                                                return marker;
                                            });
    
                                            markerClusterer = new MarkerClusterer(map_obj, markers, {imagePath: imagePath});
    
                                            clearInterval( markerCl_interval );
                                        }
                                    }, 100 );

                                    $.ajax({
                                        url: '<?php echo esc_js( admin_url( 'admin-ajax.php' ) ); ?>',
                                        data: {
                                            action: 'ajax_marker_layout_ajax_handler',      
                                            security: (typeof filter_ajax_object !== 'undefined' && filter_ajax_object.security) ? filter_ajax_object.security : '',                          
                                            post_id: '<?php echo esc_js( implode(',', $map_ids) ); ?>',
                                            tooltip_layout: '<?php echo wp_kses_post($tooltip_layout);?>',
                                            tooltip_type: '<?php echo esc_js( $tooltip_type ); ?>',
                                            post_type: '<?php echo esc_js( is_array($post_type) ? implode(',', $post_type) : (string) $post_type ); ?>'
                                        },
                                        type: 'POST',
                                        success: function( data ) {
                                            $('.main-loop').append(data.css_output);
                                            i_windows = new Array();
                                            for ( i = 0; i < map_ids.length; i++ ) {
                                                i_windows[i] = data.content[map_ids[i]];
                                            }
                                        
                                            if ( typeof current_infowindow  !== 'undefined' ) {
                                                google.maps.event.addListener(current_infowindow, 'content_changed', function() {
                                                    google.maps.event.trigger(current_infowindow.anchor, 'click');
                                                });
                                                current_infowindow.setContent( data.content[current_id] );
                                            }
                                        
                                            var map_selector = $("#daf-map-inner");
                                            if ( typeof map_selector.data("map") != 'undefined' ) {
                                                var map_obj = map_selector.data("map");
                                            
                                                $.each( markers, function( key, marker ) {
                                                    google.maps.event.clearListeners(markers[key], 'click');
                                                    var i_window = new google.maps.InfoWindow({
                                                        content: i_windows[key]
                                                    });
                                            
                                                    google.maps.event.addListener(map_obj, "click", (function() {
                                                        i_window.close()
                                                    }));
                                            
                                                    google.maps.event.addListener(markers[key], "click", (function() {
                                                        i_window.open(map_obj, markers[key]);
                                                    }));
                                                });
                                            }
                                        }
                                    });
                                    <?php
                                }
                            ?>
                        });
                    }
                });
            <?php
            $baf_archive_loop_map_cluster_js = trim(ob_get_clean());
            if (!empty($baf_archive_loop_map_cluster_js)) {
                if (!wp_script_is('divi-ajax-filter-block-render-inline-script', 'registered')) {
                    wp_register_script('divi-ajax-filter-block-render-inline-script', '', array('jquery'), DE_DF_VERSION, true);
                }
                wp_enqueue_script('divi-ajax-filter-block-render-inline-script');
                wp_add_inline_script('divi-ajax-filter-block-render-inline-script', $baf_archive_loop_map_cluster_js, 'after');
            }
        }
        else {
            ?>
            <?php ob_start(); ?>
                var locations = [];
                var labels = [];
                var i_windows = [];
                var map_ids = [];
                var markers = [];
                jQuery(document).ready(function($){
                    var current_infowindow;
                    var current_id;
                    if ( $('#daf-map-inner').length > 0 ){
                        <?php
                            if ( $customIcon != '' ) {
                                ?>
                                var custom_marker_icon = {
                                    url: "<?php echo esc_attr( $customIcon );?>",
                                    //scaledSize: new google.maps.Size(32, 32), // scaled size
                                    //origin: new google.maps.Point(0,0), // origin
                                    //anchor: new google.maps.Point(0, 0) // anchor
                                }
                                <?php
                            }
                        ?>
                        $('#daf-map-inner').each( function(){
                            // $(this).find('.et_pb_map_pin').remove();
                            <?php
                                $map_ids = array();
                                // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
                                foreach ($map_array as $key => $map) {
                                    if (!empty($map['lat']) && !empty($map['lng']) && is_numeric($map['lat']) && is_numeric($map['lng'])) {

                                        $map_ids[] = $map['post_id'];
                                        if ( $key == 0 ) {
                                            ?>
                                            var map_obj = $(this).data("map");
                                            if ( $(this).find('.et_pb_map').data('center-lat') == "" && $(this).find('.et_pb_map').data('center-lng') == "" ) {
                                                if ( map_obj ) {
                                                    map_obj.setCenter({ lat: <?php echo esc_attr($map['lat']);?>, lng: <?php echo esc_attr($map['lng']);?>});
                                                }
                                            }
                                            <?php
                                        }
                                        ?>
                                        var t = <?php echo wp_json_encode( wp_kses_post( isset( $map['infoview'] ) ? (string) $map['infoview'] : '' ), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ); ?>;
                                        locations.push({
                                            lat: <?php echo esc_attr($map['lat']);?>, lng: <?php echo esc_attr($map['lng']);?>
                                        });
                                        labels.push(<?php echo wp_json_encode( isset( $map['title'][0] ) ? (string) $map['title'][0] : '' ); ?>);
                                        i_windows.push(t);
                                        <?php
                                    }
                                }
                            ?>
                            var map_interval = setInterval(function(){
                                var map_selector = $("#daf-map-inner");
                                if ( typeof map_selector.data("map") != 'undefined' ) {
                                    var map_obj = map_selector.data("map");
                                    markers = locations.map((location, i) => {
                                        var marker = new google.maps.Marker({
                                            position: location,
                                            <?php if ( $customIcon != '' ) { ?>
                                                icon: custom_marker_icon,
                                            <?php } ?>
                                            <?php if ( $hideMarketLabel !== 'on' ) { ?>
                                                label: labels[i],
                                            <?php }?>
                                            map: map_obj
                                        });
    
                                        if ( i == 0 
                                            && ( 
                                                ( map_selector.find('.et_pb_map').data('center-lat') == "" && map_selector.find('.et_pb_map').data('center-lng') == "" ) 
                                                || <?php echo ( $centerFirstPost == 'on' || $current_in_archive_loop!= '' )?'true':'false';?>
                                        ) ) {
                                            map_obj.setCenter(location);
                                        }
    
                                        var i_window = new google.maps.InfoWindow({
                                            content: i_windows[i]
                                        });
    
                                        google.maps.event.addListener(map_obj, "click", (function() {
                                            i_window.close();
                                            current_infowindow = undefined;
                                            current_id = undefined;
                                        }));
    
                                        google.maps.event.addListener(marker, "click", (function() {
                                            i_window.open(map_obj, marker);
                                            current_infowindow = i_window;
                                            current_id = map_ids[i];
                                        }));
    
                                        return marker;
                                    });
    
                                    clearInterval( map_interval );
                                }
                            }, 100);
                            <?php
                            if ( $infoviewLayoutAjax == 'on' && $tooltipShortcode != '' ) {
                                $tooltip_type = 'layout';
                                if ( $tooltipShortcode != '' ) {
                                    $tooltip_type = 'shortcode';
                                }
                                $tooltip_layout = ( $infoviewLayout != 'none' ) ? $infoviewLayout : $tooltipShortcode;
                                ?>
                                var _map = $(this);
                                map_ids = '<?php echo esc_js( implode(',', $map_ids) ); ?>'.split(',');
                                $.ajax({
                                    url: '<?php echo esc_attr( admin_url( 'admin-ajax.php' ) );?>',
                                    data: {
                                        action: 'ajax_marker_layout_ajax_handler',
                                        security: (typeof filter_ajax_object !== 'undefined' && filter_ajax_object.security) ? filter_ajax_object.security : '',
                                        post_id: '<?php echo esc_js( implode(',', $map_ids) ); ?>',
                                        tooltip_layout: '<?php echo wp_kses_post($tooltip_layout);?>',
                                        tooltip_type: '<?php echo esc_js( $tooltip_type ); ?>',
                                        post_type: '<?php echo esc_js( is_array($post_type) ? implode(',', $post_type) : (string) $post_type ); ?>'
                                    },
                                    type: 'POST',
                                    success: function( data ) {
                                        $('.main-loop').append(data.css_output);
                                        i_windows = new Array();
                                        for ( i = 0; i < map_ids.length; i++ ) {
                                            i_windows[i] = data.content[map_ids[i]];
                                        }
    
                                        if ( typeof current_infowindow  !== 'undefined' ) {
                                            google.maps.event.addListener(current_infowindow, 'content_changed', function() {
                                                google.maps.event.trigger(current_infowindow.anchor, 'click');
                                            });
                                            current_infowindow.setContent( data.content[current_id] );
                                        }
    
                                        var map_selector = $("#daf-map-inner");
                                        if ( typeof map_selector.data("map") != 'undefined' ) {
                                            var map_obj = map_selector.data("map");
    
                                            $.each( markers, function( key, marker ) {
                                                google.maps.event.clearListeners(markers[key], 'click');
                                                var i_window = new google.maps.InfoWindow({
                                                    content: i_windows[key]
                                                });
                                    
                                                google.maps.event.addListener(map_obj, "click", (function() {
                                                    i_window.close()
                                                }));
                                    
                                                google.maps.event.addListener(markers[key], "click", (function() {
                                                    i_window.open(map_obj, markers[key]);
                                                }));
                                            });
                                        }
                                    }
                                });
                                <?php
                            }
                            ?>
                        });
                    }
                });
            <?php
            $baf_archive_loop_map_points_js = trim(ob_get_clean());
            if (!empty($baf_archive_loop_map_points_js)) {
                if (!wp_script_is('divi-ajax-filter-block-render-inline-script', 'registered')) {
                    wp_register_script('divi-ajax-filter-block-render-inline-script', '', array('jquery'), DE_DF_VERSION, true);
                }
                wp_enqueue_script('divi-ajax-filter-block-render-inline-script');
                wp_add_inline_script('divi-ajax-filter-block-render-inline-script', $baf_archive_loop_map_points_js, 'after');
            }
        }
    }

    $end_time = microtime(true);
    $duration = $end_time - $start_time;
        
}
else {
    if ($no_posts_layout == "none") { ?>
        <div class="divi-filter-loop-container default-layout col-desk-<?php echo esc_attr( $columns )?> col-tab-<?php echo esc_attr( $columns_tablet )?> col-mob-<?php echo esc_attr( $columns_mobile )?>" <?php echo ($grid_layout == 'masonry')?'style="grid-auto-rows: 1px;"':'';?> role="region" aria-labelledby="divi-filter-loop-container">
            <div class="no-results-layout no-results-text" role="region" aria-labelledby="no-results-layout">
                <?php
                    echo wp_kses_post($no_posts_layout_text);
                ?>
            </div>
        </div>
        <?php
    }
    else {
        ?>
        <div class="no-results-layout" role="region" aria-labelledby="no-results-layout">
            <?php
                $layout = get_post( $no_posts_layout );
                
                // Render the layout using the helper function (without Divi styles for Gutenberg)
                $rendered = daf_render_divi_layout($layout->post_content, false);
                
                // Output the rendered HTML and styles
                daf_output_layout_html($rendered['html']);
                daf_output_layout_styles($rendered['styles']);
            ?>
        </div>
        <?php
    }
}
        
// phpcs:ignore WordPress.WP.DiscouragedFunctions.wp_reset_query_wp_reset_query -- Legacy code, will refactor in future
wp_reset_query();
        
// New Macy js setting

// if masonry - we need to add the masonry macy js code to initialize the masonry
if ($grid_layout == "masonry") {
    $random_id = wp_rand(1, 9999);
    ?>
    <input type="hidden" id="macy_id_<?php echo esc_attr($random_id); ?>" value="<?php echo esc_attr($random_id); ?>">
    <?php ob_start(); ?>
        jQuery(function($){
        // 1) Get the Macy container
        const $wrap = $('#macy_id_<?php echo esc_attr($random_id); ?>').closest('.de_ajax_filter_archive_loop');
        const $grid = $wrap.find('.grid-posts').first();
        if (!$grid.length) return;

        // 2) Remove the grid-based class so Divi's CSS grid layout can't interfere
        $grid.addClass('grid-posts-macy').removeClass('grid-posts');

        // 3) Ensure Macy-friendly base styles
        const el = $grid.get(0);
        el.style.setProperty('display','block','important');
        el.style.setProperty('position','relative','important');

        // 4) Initialize Macy
        const macy = Macy({
            container: el,
            trueOrder: false,
            waitForImages: true,
            margin: { x: <?php echo (int)$gutter_row_column; ?>, y: <?php echo (int)$gutter_row_gap; ?> },
            columns: <?php echo (int)$columns; ?>,
            breakAt: {
            1200: <?php echo (int)$columns; ?>,
            980:  <?php echo (int)$columns_tablet; ?>,
            767:  <?php echo (int)$columns_mobile; ?>
            }
        });

        // 5) Recalculate layout when images are loaded or after a short delay
        macy.runOnImageLoad(() => macy.recalculate(true), true);
        setTimeout(() => macy.recalculate(true), 400);

        // 6) If your AJAX filter reloads content, re-apply Macy
        $(document).on('de_ajax_filter:updated et_fb_ajax_render_complete et_builder_api_request_complete', function () {
            const $new = $wrap.find('.grid-posts-macy').first();
            if ($new.length) {
            const el2 = $new.get(0);
            el2.style.setProperty('display','block','important');
            el2.style.setProperty('position','relative','important');
            macy.recalculate(true);
            }
        });
        });
    <?php
    $baf_archive_loop_macy_js = trim(ob_get_clean());
    if (!empty($baf_archive_loop_macy_js)) {
        if (!wp_script_is('divi-ajax-filter-block-render-inline-script', 'registered')) {
            wp_register_script('divi-ajax-filter-block-render-inline-script', '', array('jquery'), DE_DF_VERSION, true);
        }
        wp_enqueue_script('divi-ajax-filter-block-render-inline-script');
        wp_add_inline_script('divi-ajax-filter-block-render-inline-script', $baf_archive_loop_macy_js, 'after');
    }
}
echo '</div></div></div>';
if ($enable_loadmore == "on") {
    do_action('daf_archiveloop_render_loadmore_js', $buttonLoadMoreVideoSources, $buttonLoadMoreIcon, $buttonLoadMoreIconPlacement);
}
if($show_read_more == 'on' || $show_add_to_cart == 'on' || $show_variations == 'on'){
    $class = '';
    if($show_read_more == 'on' && ($loop_templates == 'divi-blog' || $loop_templates == 'minimal-list')){
        $class = '.et_pb_button.more-link';
    }
    if(($show_add_to_cart == 'on' || $show_variations == 'on') && $loop_templates == 'product-default'){
        $class = '.et_pb_button.add_to_cart_button, .single_add_to_cart_button, .product_type_variable, .product_type_external, .product_type_simple, .product_type_grouped, .add_to_cart_button';
    }
    ob_start(); ?>
        jQuery(document).ready(function($){
            const buttonReadMorevideoSources = <?php echo wp_json_encode($buttonLoopTemplateVideoSources); ?>;
            const buttonReadMoreIcon = <?php echo wp_json_encode($buttonLoopTemplateIcon); ?>;
            const buttonReadMoreIconPlacement = <?php echo wp_json_encode($buttonLoopTemplateIconPlacement ?? 'right'); ?>;

            function addReadMoreVideoBackground(videoSources, iconHtml, placement = 'right') {
                $('<?php echo esc_js($class); ?>').each(function () {
                    const $item = $(this);
                    $item.css('position', 'relative');
                    $item.addClass('et_pb_button');
                    $item.removeClass('wp-element-button');
                    if (Array.isArray(videoSources) && videoSources.length > 0) {
                        const sourceTags = videoSources.map(source => {
                            return `<source src="${source.src}" type="${source.type}">`;
                        }).join('');

                        const videoElement = `
                            <video autoplay muted loop playsinline class="daf-background-video">
                                ${sourceTags}
                            </video>
                        `;

                        if ($item.find('video.daf-background-video').length === 0) {
                            $item.append(videoElement);
                        }
                    }

                    const hasIcon = $item.find('svg').length > 0;

                    if (!hasIcon) {
                        if (placement === 'left') {
                            $item.prepend(iconHtml);
                        } else {
                            $item.append(iconHtml);
                        }
                    }
                });
            }

            $(document).ajaxComplete(function(event, xhr, settings) {
                <?php if ($enable_loadmore == "on" || $enable_loadmore == "infinite") { ?>
                    if (settings.url === loadmore_ajax_object.restUrl+ 'loadmore') {
                        addReadMoreVideoBackground(buttonReadMorevideoSources, buttonReadMoreIcon, buttonReadMoreIconPlacement);
                    }
                <?php } else if($enable_loadmore == 'pagination') { ?>
                    if (settings.url === loadmore_ajax_object.restUrl+ 'filter') {
                        addReadMoreVideoBackground(buttonReadMorevideoSources, buttonReadMoreIcon, buttonReadMoreIconPlacement);
                    }
                <?php } ?>
            });
        });
    <?php
    $baf_archive_loop_inline_js = trim(ob_get_clean());
    if (!empty($baf_archive_loop_inline_js)) {
        if (!wp_script_is('divi-ajax-filter-block-render-inline-script', 'registered')) {
            wp_register_script('divi-ajax-filter-block-render-inline-script', '', array('jquery'), DE_DF_VERSION, true);
        }
        wp_enqueue_script('divi-ajax-filter-block-render-inline-script');
        wp_add_inline_script('divi-ajax-filter-block-render-inline-script', $baf_archive_loop_inline_js, 'after');
    }
}
// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
echo ob_get_clean();
