<?php

if (!defined('ABSPATH')) {
    exit;
}

require_once DIVI_AJAX_FILTER_PATH . 'includes/restcalls/shared/rest-utilities.php';

if ( ! function_exists( 'divi_ajax_filter_get_post_loop_query' ) ) {

add_action('rest_api_init', function () {
    if ( ! defined( 'DIVI_MACHINE_REST_NAMESPACE' ) ) {
        define( 'DIVI_MACHINE_REST_NAMESPACE', 'divi-machine/v1' );
    }
    $args = [
        'methods'             => 'GET',
        'callback'            => 'divi_ajax_filter_get_post_loop_query',
        'permission_callback' => 'daf_rest_editor_permission',
    ];
    register_rest_route( 'divi-ajax-filter/v1', '/post-loop-query', $args );
    register_rest_route( DIVI_MACHINE_REST_NAMESPACE, '/post-loop-query', $args );
});

function divi_ajax_filter_get_post_loop_query($data) {
    global $post;
    
    $loop_query = new stdClass();

    // === GET ALL THE PARAMS ===
    // Gets all the parameters from the URL and then decodes them so we can use them in the query

    if ($data['call_from'] !== 'server') {
    // Ensure all variables are present in both REST and server blocks
    // Add missing variables from server block to REST block
    $related_content = $data->get_param('relatedPostContent') ?? array();
    $acf_name_related = $data->get_param('relatedPostObject') ?? array();
    $specific_post_objects = $data->get_param('specificPostObject') ?? array();
    $related_acf_field = $data->get_param('relatedACF') ?? array();
    $related_content_categories = $data->get_param('relatedPostCategories') ?? array();
    $recently_purchased_days = $data->get_param('recently_purchased_days') ?: $data->get_param('recentlyPurchasedDays');
    $recently_purchased_days = $recently_purchased_days !== null ? urldecode($recently_purchased_days) : '30';
    $recently_purchased = $data->get_param('recently_purchased') ?: $data->get_param('recentlyPurchased');
    $recently_purchased = $recently_purchased !== null ? urldecode($recently_purchased) : false;
    $product_type = $data->get_param('product_type') ?: $data->get_param('productType');
    $product_type = $product_type !== null ? urldecode($product_type) : 'all';
    $author_filter = $data->get_param('author_filter') ?: $data->get_param('authorFilter');
    $on_sale_toggle = $data->get_param('on_sale_toggle') ?: $data->get_param('onSaleToggle');
    $on_sale_toggle = $on_sale_toggle !== null ? urldecode($on_sale_toggle) : false;
    $featured_products_only = $data->get_param('featured_products_only') ?: $data->get_param('featuredProductsOnly');
    $featured_products_only = $featured_products_only !== null ? urldecode($featured_products_only) : false;
    $popular_only = $data->get_param('popular_only') ?: $data->get_param('popularOnly');
    $popular_only = $popular_only !== null ? urldecode($popular_only) : false;
    $out_of_stock_only = $data->get_param('outofstock_only') ?: $data->get_param('outOfStockOnly');
    $out_of_stock_only = $out_of_stock_only !== null ? urldecode($out_of_stock_only) : false;
    $new_only = $data->get_param('new_only') ?: $data->get_param('newOnly');
    $new_only = $new_only !== null ? urldecode($new_only) : false;
    $new_only_days = $data->get_param('new_only_days') ?: $data->get_param('newOnlyDays');
    $new_only_days = $new_only_days !== null ? urldecode($new_only_days) : '30';
    $show_hidden_products = $data->get_param('show_hidden_prod') ?: $data->get_param('showHiddenProducts');
    $show_hidden_products = $show_hidden_products !== null ? urldecode($show_hidden_products) : false;
    $rating_min = $data->get_param('rating_min') ?: $data->get_param('ratingMin');
    $rating_min = $rating_min !== null ? urldecode($rating_min) : 0;
    $price_range_min = $data->get_param('price_range_min') ?: $data->get_param('priceRangeMin');
    $price_range_min = $price_range_min !== null ? urldecode($price_range_min) : '';
    $price_range_max = $data->get_param('price_range_max') ?: $data->get_param('priceRangeMax');
    $price_range_max = $price_range_max !== null ? urldecode($price_range_max) : '';
    $brand_filter = $data->get_param('brand_filter') ?: $data->get_param('brandFilter');
    $brand_filter = $brand_filter !== null ? urldecode($brand_filter) : '';

        $post_type = $data->get_param( 'postType' );
        $post_type = is_string($post_type) ? urldecode($post_type) : $post_type;
        $post_type_choose = $post_type ? explode(',', $post_type) : []; // make it an array as its multiple checkboxes

        $post_status = $data->get_param( 'postStatus' );
        $post_status = is_string($post_status) ? urldecode($post_status) : $post_status;

        $posts_number = $data->get_param( 'postNumber' );
        $posts_number = is_string($posts_number) ? urldecode($posts_number) : $posts_number;

        $post_offset = $data->get_param( 'postOffset' );
        $post_offset = is_string($post_offset) ? urldecode($post_offset) : $post_offset;

        $sort_order = $data->get_param( 'postOrder' );
        $sort_order = is_string($sort_order) ? urldecode($sort_order) : $sort_order;

        $order_asc_desc = $data->get_param( 'postOrderBy' );
        $order_asc_desc = is_string($order_asc_desc) ? urldecode($order_asc_desc) : $order_asc_desc;

        $include_cats = $data->get_param( 'includeCategories' );

        $is_main_loop = $data->get_param( 'mainLoop' );
        $is_main_loop = is_string($is_main_loop) ? urldecode($is_main_loop) : $is_main_loop;

        $disable_products_has_cat = $data->get_param( 'disableProductsHasCat' );
        $disable_products_has_cat = is_string($disable_products_has_cat) ? urldecode($disable_products_has_cat) : $disable_products_has_cat;

        $post_display_type = $data->get_param( 'displayType' );
        $post_display_type = is_string($post_display_type) ? urldecode($post_display_type) : $post_display_type;

        $saved_type = $data->get_param( 'savedType' );
        $saved_type = is_string( $saved_type ) ? urldecode( $saved_type ) : $saved_type;
        if ( empty( $saved_type ) ) {
            $saved_type = 'wishlist';
        }
        
        $relationship_direction = $data->get_param( 'relationshipDirection' );
        $relationship_direction = is_string($relationship_direction) ? urldecode($relationship_direction) : null;

        $suppress_filters = $data->get_param( 'suppressFilters' );
        $suppress_filters = is_string($suppress_filters) ? urldecode($suppress_filters) : $suppress_filters;
        
        $acf_linked_acf = $data->get_param( 'linkedPostACF' );
        $acf_linked_acf = is_string($acf_linked_acf) ? urldecode($acf_linked_acf) : $acf_linked_acf;

        $acf_name = $data->get_param( 'includeACFName' );
        $acf_name = is_string($acf_name) ? urldecode($acf_name) : $acf_name;

        $acf_value = $data->get_param( 'includeACFValue' );
        $acf_value = is_string($acf_value) ? urldecode($acf_value) : $acf_value;

        $show_current_post = $data->get_param( 'includeCurrentPost' );
        $show_current_post = is_string($show_current_post) ? urldecode($show_current_post) : $show_current_post;

        $exclude_products = $data->get_param( 'excludeProducts' );
        $exclude_products = is_string($exclude_products) ? urldecode($exclude_products) : $exclude_products;

        $exclude_cats = $data->get_param( 'excludeCategories' );

        $exclude_tags = $data->get_param( 'excludeTags' );

        $custom_tax_choose = $data->get_param( 'includeTaxonomyName' );
        $custom_tax_choose = is_string($custom_tax_choose) ? urldecode($custom_tax_choose) : $custom_tax_choose;

        $include_taxonomy_term = $data->get_param( 'includeTaxonomyTerm' );
        $include_taxonomy_term = is_string($include_taxonomy_term) ? urldecode($include_taxonomy_term) : $include_taxonomy_term;

        $exclude_tax_choose = $data->get_param( 'excludeTaxonomyName' );
        $exclude_tax_choose = is_string($exclude_tax_choose) ? urldecode($exclude_tax_choose) : $exclude_tax_choose;

        $exclude_taxonomy_term = $data->get_param( 'excludeTaxonomyTerm' );
        $exclude_taxonomy_term = is_string($exclude_taxonomy_term) ? urldecode($exclude_taxonomy_term) : $exclude_taxonomy_term;

        $exclude_acf_name = $data->get_param( 'excludeACFName' );
        $exclude_acf_name = is_string($exclude_acf_name) ? urldecode($exclude_acf_name) : $exclude_acf_name;

        $exclude_acf_value = $data->get_param( 'excludeACFValue' );
        $exclude_acf_value = is_string($exclude_acf_value) ? urldecode($exclude_acf_value) : $exclude_acf_value;

        $include_terms_and_logic = $data->get_param( 'includeTermsAndLogic' );
        $include_terms_and_logic = $include_terms_and_logic !== null ? filter_var($include_terms_and_logic, FILTER_VALIDATE_BOOLEAN) : false;

        $exclude_terms_and_logic = $data->get_param( 'excludeTermsAndLogic' );
        $exclude_terms_and_logic = $exclude_terms_and_logic !== null ? filter_var($exclude_terms_and_logic, FILTER_VALIDATE_BOOLEAN) : false;

        $onload_cats = $data->get_param( 'onloadCategories' );
        $onload_cats = is_string($onload_cats) ? urldecode($onload_cats) : $onload_cats;

        $onload_tags = $data->get_param( 'onloadTags' );
        $onload_tags = is_string($onload_tags) ? urldecode($onload_tags) : $onload_tags;

        $onload_tax_choose = $data->get_param( 'onloadTaxonomyName' );
        $onload_tax_choose = is_string($onload_tax_choose) ? urldecode($onload_tax_choose) : $onload_tax_choose;

        $onload_taxomony = $data->get_param( 'onloadTaxonomyTerm' );
        $onload_taxomony = is_string($onload_taxomony) ? urldecode($onload_taxomony) : '';

        $include_current_terms = $data->get_param( 'includeCurrentTerms' );
        $include_current_terms = is_string($include_current_terms) ? urldecode($include_current_terms) : $include_current_terms;

        $is_category_loop = $data->get_param( 'inCategoryLoop' );
        $is_category_loop = is_string($is_category_loop) ? urldecode($is_category_loop) : $is_category_loop;

        $include_sticky_posts = $data->get_param( 'includeSticky' );
        $include_sticky_posts = is_string($include_sticky_posts) ? urldecode($include_sticky_posts) : null;

        $include_sticky_posts_only = $data->get_param( 'stickyOnly' );
        $include_sticky_posts_only = is_string($include_sticky_posts_only) ? urldecode($include_sticky_posts_only) : null;

        $sticky_posts_behavior = $data->get_param( 'stickyPostsBehavior' ) ?: $data->get_param( 'sticky_posts_behavior' );
        $sticky_posts_behavior = is_string($sticky_posts_behavior) ? urldecode($sticky_posts_behavior) : $sticky_posts_behavior;

        $groupping_post_object = $data->get_param( 'groupPosts' );
        $groupping_post_object = is_string($groupping_post_object) ? urldecode($groupping_post_object) : $groupping_post_object;

        $groupping_taxonomy = $data->get_param( 'groupingTaxonomy' );
        $groupping_taxonomy = is_string($groupping_taxonomy) ? urldecode($groupping_taxonomy) : $groupping_taxonomy;

        $acf_date_picker_field = $data->get_param( 'sortOrderDatePicker' );
        $acf_date_picker_field = is_string($acf_date_picker_field) ? urldecode($acf_date_picker_field) : $acf_date_picker_field;

        $acf_date_picker_method = $data->get_param( 'sortOrderDatePickerMethod' );
        $acf_date_picker_method = is_string($acf_date_picker_method) ? urldecode($acf_date_picker_method) : $acf_date_picker_method;

        $acf_date_picker_custom_day = $data->get_param( 'sortOrderDatePickerCustomDay' );
        $acf_date_picker_custom_day = is_string($acf_date_picker_custom_day) ? urldecode($acf_date_picker_custom_day) : $acf_date_picker_custom_day;

        $acf_date_picker_end_field = $data->get_param( 'sortOrderDatePickerEndField' );
        $acf_date_picker_end_field = is_string($acf_date_picker_end_field) ? urldecode($acf_date_picker_end_field) : $acf_date_picker_end_field;

        $sort_order_published_date_method = $data->get_param( 'sortOrderPublishedDateMethod' ) ?: $data->get_param( 'sort_order_published_date_method' );
        $sort_order_published_date_method = is_string($sort_order_published_date_method) ? urldecode($sort_order_published_date_method) : $sort_order_published_date_method;

        $sort_order_published_date_custom_day = $data->get_param( 'sortOrderPublishedDateCustomDay' ) ?: $data->get_param( 'sort_order_published_date_custom_day' );
        $sort_order_published_date_custom_day = is_string($sort_order_published_date_custom_day) ? urldecode($sort_order_published_date_custom_day) : $sort_order_published_date_custom_day;
        
        $acf_sort_field = $data->get_param( 'sortOrderACF' );
        $acf_sort_field = is_string($acf_sort_field) ? urldecode($acf_sort_field) : $acf_sort_field;

        $acf_sort_type = $data->get_param( 'sortOrderACFType' );
        $acf_sort_type = is_string($acf_sort_type) ? urldecode($acf_sort_type) : $acf_sort_type;

        $custom_field_meta_key = $data->get_param('customFieldMetaKey') ?: $data->get_param('custom_field_meta_key');
        $custom_field_meta_key = is_string($custom_field_meta_key) ? urldecode($custom_field_meta_key) : null;

        $custom_field_sort_type = $data->get_param('customFieldSortType') ?: $data->get_param('custom_field_sort_type');
        $custom_field_sort_type = is_string($custom_field_sort_type) ? urldecode($custom_field_sort_type) : $custom_field_sort_type;

        $sort_type = $data->get_param('sorttype') ?: $data->get_param('sortType');
        $sort_type = is_string($sort_type) ? urldecode($sort_type) : $sort_type;

        $sec_sort_order = $data->get_param( 'secondarySortOrder' );
        $sec_sort_order = is_string($sec_sort_order) ? urldecode($sec_sort_order) : $sec_sort_order;

        $sec_acf_date_picker_field = $data->get_param( 'secondarySortOrderDatePicker' );
        $sec_acf_date_picker_field = is_string($sec_acf_date_picker_field) ? urldecode($sec_acf_date_picker_field) : $sec_acf_date_picker_field;

        $sec_acf_sort_field = $data->get_param( 'secondarySortOrderACF' );
        $sec_acf_sort_field = is_string($sec_acf_sort_field) ? urldecode($sec_acf_sort_field) : $sec_acf_sort_field;

        $sec_acf_sort_type = $data->get_param( 'secondarySortOrderACFType' );
        $sec_acf_sort_type = is_string($sec_acf_sort_type) ? urldecode($sec_acf_sort_type) : $sec_acf_sort_type;

        $secondary_custom_field_meta_key = $data->get_param('secondaryCustomFieldMetaKey') ?: $data->get_param('secondary_custom_field_meta_key');
        $secondary_custom_field_meta_key = is_string($secondary_custom_field_meta_key) ? urldecode($secondary_custom_field_meta_key) : null;

        $secondary_custom_field_sort_type = $data->get_param('secondaryCustomFieldSortType') ?: $data->get_param('secondary_custom_field_sort_type');
        $secondary_custom_field_sort_type = is_string($secondary_custom_field_sort_type) ? urldecode($secondary_custom_field_sort_type) : $secondary_custom_field_sort_type;

        $sec_order_asc_desc = $data->get_param( 'secondaryOrderBy' );
        $sec_order_asc_desc = is_string($sec_order_asc_desc) ? urldecode($sec_order_asc_desc) : $sec_order_asc_desc;

        $include_tags = $data->get_param( 'includeTags' ) ?? array();
        $include_taxonomy = $data->get_param( 'includeTaxonomy' ) ?? array();

        $disable_sticky_posts = $data->get_param( 'excludeSticky' );
        $stock_status = $data->get_param('stock_status') ?: $data->get_param('stockStatus');
        $recently_purchased = $data->get_param('recently_purchased') ?: $data->get_param('recentlyPurchased');
        $recently_purchased_days = $data->get_param('recently_purchased_days') ?: $data->get_param('recentlyPurchasedDays');
        $product_type = $data->get_param('product_type') ?: $data->get_param('productType');
        $author_filter = $data->get_param('authorFilter') ?: $data->get_param('author_filter');
        $on_sale_toggle = $data->get_param('onSaleToggle') ?: $data->get_param('on_sale_toggle');
        $featured_products_only = $data->get_param('featuredProductsOnly') ?: $data->get_param('featured_products_only');
        $popular_only = $data->get_param('popularOnly') ?: $data->get_param('popular_only');
        $out_of_stock_only = $data->get_param('outOfStockOnly') ?: $data->get_param('outofstock_only');
        $new_only = $data->get_param('newOnly') ?: $data->get_param('new_only');
        $new_only_days = $data->get_param('newOnlyDays') ?: $data->get_param('new_only_days');
        $show_hidden_products = $data->get_param('showHiddenProducts') ?: $data->get_param('show_hidden_prod');
        $rating_min = $data->get_param('ratingMin') ?: $data->get_param('rating_min');
        $price_range_min = $data->get_param('priceRangeMin') ?: $data->get_param('price_range_min');
        $price_range_max = $data->get_param('priceRangeMax') ?: $data->get_param('price_range_max');
        $brand_filter = $data->get_param('brand_filter') ?: $data->get_param('brandFilter');
        $related_exclude_cats = $data->get_param('excludeCategories') ?? array();
        $related_exclude_tags = $data->get_param('relatedExcludeTags') ?? array();
        $related_content = $data->get_param('relatedPostContent') ?? array();
        $acf_name_related = $data->get_param('relatedPostObject') ?? array();
        $specific_post_objects = $data->get_param('specificPostObject') ?? array();
        $related_acf_field = $data->get_param('relatedACF') ?? array();
        $related_content_categories = $data->get_param('relatedPostCategories') ?? array();
        $post_id = $data->get_param('postId');
        $custom_loop = $data->get_param('custom_loop') ?: $data->get_param('loop_style');
        
        // Set custom_loop to 'on' if include categories or include tags are selected
        if ($custom_loop != 'on') {
            $has_include_cats = (is_string($include_cats) && $include_cats !== "") || (is_array($include_cats) && !empty($include_cats));
            $has_include_tags = (is_string($include_tags) && $include_tags !== "") || (is_array($include_tags) && !empty($include_tags));
            if ($has_include_cats || $has_include_tags) {
                $custom_loop = 'on';
            }
        }
    } else {
    // Ensure all variables are present in both REST and server blocks
    // Add missing variables from REST block to server block
    $custom_loop = isset($data['custom_loop']) ? $data['custom_loop'] : (isset($data['loop_style']) ? $data['loop_style'] : 'on');
    $related_content = isset($data['relatedPostContent']) ? $data['relatedPostContent'] : array();
    $acf_name_related = isset($data['relatedPostObject']) ? $data['relatedPostObject'] : array();
    $specific_post_objects = isset($data['specificPostObject']) ? $data['specificPostObject'] : array();
    $related_acf_field = isset($data['relatedACF']) ? $data['relatedACF'] : array();
    $related_content_categories = isset($data['relatedPostCategories']) ? $data['relatedPostCategories'] : array();
    $recently_purchased_days = isset($data['recently_purchased_days']) ? $data['recently_purchased_days'] : (isset($data['recentlyPurchasedDays']) ? $data['recentlyPurchasedDays'] : '30');
    $recently_purchased = isset($data['recently_purchased']) ? $data['recently_purchased'] : (isset($data['recentlyPurchased']) ? $data['recentlyPurchased'] : false);
    $product_type = isset($data['product_type']) ? $data['product_type'] : (isset($data['productType']) ? $data['productType'] : 'all');
    $author_filter = isset($data['author_filter']) ? $data['author_filter'] : (isset($data['authorFilter']) ? $data['authorFilter'] : []);
    $on_sale_toggle = isset($data['on_sale_toggle']) ? $data['on_sale_toggle'] : (isset($data['onSaleToggle']) ? $data['onSaleToggle'] : false);
    $featured_products_only = isset($data['featured_products_only']) ? $data['featured_products_only'] : (isset($data['featuredProductsOnly']) ? $data['featuredProductsOnly'] : false);
    $popular_only = isset($data['popular_only']) ? $data['popular_only'] : (isset($data['popularOnly']) ? $data['popularOnly'] : false);
    $out_of_stock_only = isset($data['outofstock_only']) ? $data['outofstock_only'] : (isset($data['outOfStockOnly']) ? $data['outOfStockOnly'] : false);
    $new_only = isset($data['new_only']) ? $data['new_only'] : (isset($data['newOnly']) ? $data['newOnly'] : false);
    $new_only_days = isset($data['new_only_days']) ? $data['new_only_days'] : (isset($data['newOnlyDays']) ? $data['newOnlyDays'] : '30');
    $show_hidden_products = isset($data['show_hidden_prod']) ? $data['show_hidden_prod'] : (isset($data['showHiddenProducts']) ? $data['showHiddenProducts'] : false);
    $rating_min = isset($data['rating_min']) ? $data['rating_min'] : (isset($data['ratingMin']) ? $data['ratingMin'] : 0);
    $price_range_min = isset($data['price_range_min']) ? $data['price_range_min'] : (isset($data['priceRangeMin']) ? $data['priceRangeMin'] : '');
    $price_range_max = isset($data['price_range_max']) ? $data['price_range_max'] : (isset($data['priceRangeMax']) ? $data['priceRangeMax'] : '');
    $brand_filter = isset($data['brand_filter']) ? $data['brand_filter'] : (isset($data['brandFilter']) ? $data['brandFilter'] : '');

        $post_type_choose = isset($data['postType']) ? $data['postType'] : array();
        $post_status = isset($data['postStatus']) ? $data['postStatus'] : 'publish';
        $posts_number = isset($data['postNumber']) ? $data['postNumber'] : 10;
        $post_offset = isset($data['postOffset']) ? $data['postOffset'] : 0;
        $sort_order = isset($data['postOrder']) ? $data['postOrder'] : 'date';
        $order_asc_desc = isset($data['postOrderBy']) ? $data['postOrderBy'] : 'DESC';
        $include_cats = isset($data['includeCategories']) ? $data['includeCategories'] : array();
        $is_main_loop = isset($data['mainLoop']) ? $data['mainLoop'] : 'off';
        $disable_products_has_cat = isset($data['disableProductsHasCat']) ? $data['disableProductsHasCat'] : '';
        $post_display_type = isset($data['displayType']) ? $data['displayType'] : '';
        $saved_type = isset( $data['savedType'] ) ? $data['savedType'] : 'wishlist';
        if ( empty( $saved_type ) ) {
            $saved_type = 'wishlist';
        }
        $relationship_direction = isset($data['relationshipDirection']) ? $data['relationshipDirection'] : 'forward';
        $suppress_filters = isset($data['suppressFilters']) ? $data['suppressFilters'] : '';
        
        $related_content = isset($data['relatedPostContent']) ? $data['relatedPostContent'] : array();
        if ($post_display_type == 'categories') {
            $related_content = 'categories';
        } elseif ($post_display_type == 'tags') {
            $related_content = 'tags';
        } elseif ($post_display_type == 'custom_taxonomy') {
            $related_content = 'taxonomy';
        }
        $acf_name_related = isset($data['relatedPostObject']) ? $data['relatedPostObject'] : array();
        $related_acf_field = isset($data['relatedACF']) ? $data['relatedACF'] : array();
        $specific_post_objects = isset($data['specificPostObject']) ? $data['specificPostObject'] : array();
        $related_exclude_cats = isset($data['excludeCategories']) ? $data['excludeCategories'] : array();
        $related_exclude_tags = isset($data['relatedExcludeTags']) ? $data['relatedExcludeTags'] : array();
        $related_content_categories = isset($data['relatedPostCategories']) ? $data['relatedPostCategories'] : array();
        $acf_linked_acf = isset($data['linkedPostACF']) ? $data['linkedPostACF'] : '';
        $acf_name = isset($data['includeACFName']) ? $data['includeACFName'] : '';
        $acf_value = isset($data['includeACFValue']) ? $data['includeACFValue'] : '';
        $show_current_post = isset($data['includeCurrentPost']) ? $data['includeCurrentPost'] : 'off';
        $exclude_products = isset($data['excludeProducts']) ? $data['excludeProducts'] : array();
        $exclude_cats = isset($data['excludeCategories']) ? $data['excludeCategories'] : array();
        $exclude_tags = isset($data['excludeTags']) ? $data['excludeTags'] : array();
        $custom_tax_choose = isset($data['includeTaxonomyName']) ? $data['includeTaxonomyName'] : 'none';
        $include_taxonomy_term = isset($data['includeTaxonomyTerm']) ? $data['includeTaxonomyTerm'] : array();
        $exclude_tax_choose = isset($data['excludeTaxonomyName']) ? $data['excludeTaxonomyName'] : 'none';
        $exclude_taxonomy_term = isset($data['excludeTaxonomyTerm']) ? $data['excludeTaxonomyTerm'] : array();
        $exclude_acf_name = isset($data['excludeACFName']) ? $data['excludeACFName'] : 'none';
        $exclude_acf_value = isset($data['excludeACFValue']) ? $data['excludeACFValue'] : '';
        $include_terms_and_logic = isset($data['includeTermsAndLogic']) ? $data['includeTermsAndLogic'] : false;
        $exclude_terms_and_logic = isset($data['excludeTermsAndLogic']) ? $data['excludeTermsAndLogic'] : false;
        $onload_cats = isset($data['onloadCategories']) ? $data['onloadCategories'] : '';
        $onload_tags = isset($data['onloadTags']) ? $data['onloadTags'] : '';
        $onload_tax_choose = isset($data['onloadTaxonomyName']) ? $data['onloadTaxonomyName'] : 'none';
        $onload_taxomony = isset($data['onloadTaxonomyTerm']) ? $data['onloadTaxonomyTerm'] : (isset($data['onload_terms']) ? $data['onload_terms'] : '');
        $include_current_terms = isset($data['includeCurrentTerms']) ? $data['includeCurrentTerms'] : 'off';
        $is_category_loop = isset($data['inCategoryLoop']) ? $data['inCategoryLoop'] : 'off';
        $include_sticky_posts = isset($data['includeSticky']) ? $data['includeSticky'] : false;
        $include_sticky_posts_only = isset($data['stickyOnly']) ? $data['stickyOnly'] : false;
        $sticky_posts_behavior = isset($data['stickyPostsBehavior']) ? $data['stickyPostsBehavior'] : (isset($data['sticky_posts_behavior']) ? $data['sticky_posts_behavior'] : '');
        $groupping_post_object = isset($data['groupPosts']) ? $data['groupPosts'] : '';
        $groupping_taxonomy = isset($data['groupingTaxonomy']) ? $data['groupingTaxonomy'] : '';
        $acf_date_picker_field = isset($data['sortOrderDatePicker']) ? $data['sortOrderDatePicker'] : '';
        $acf_date_picker_method = isset($data['sortOrderDatePickerMethod']) ? $data['sortOrderDatePickerMethod'] : 'default';
        $acf_date_picker_custom_day = isset($data['sortOrderDatePickerCustomDay']) ? $data['sortOrderDatePickerCustomDay'] : 30;
        $acf_date_picker_end_field = isset($data['sortOrderDatePickerEndField']) ? $data['sortOrderDatePickerEndField'] : '';
        $sort_order_published_date_method = isset($data['sortOrderPublishedDateMethod']) ? $data['sortOrderPublishedDateMethod'] : (isset($data['sort_order_published_date_method']) ? $data['sort_order_published_date_method'] : 'default');
        $sort_order_published_date_custom_day = isset($data['sortOrderPublishedDateCustomDay']) ? $data['sortOrderPublishedDateCustomDay'] : (isset($data['sort_order_published_date_custom_day']) ? $data['sort_order_published_date_custom_day'] : 30);
        
        $acf_sort_field = isset($data['sortOrderACF']) ? $data['sortOrderACF'] : '';
        $acf_sort_type = isset($data['sortOrderACFType']) ? $data['sortOrderACFType'] : 'string';
        $custom_field_meta_key = isset($data['custom_field_meta_key']) ? $data['custom_field_meta_key'] : (isset($data['customFieldMetaKey']) ? $data['customFieldMetaKey'] : '');
        $custom_field_sort_type = isset($data['custom_field_sort_type']) ? $data['custom_field_sort_type'] : (isset($data['customFieldSortType']) ? $data['customFieldSortType'] : 'string');
        $sort_type = isset($data['sorttype']) ? $data['sorttype'] : (isset($data['sortType']) ? $data['sortType'] : null);
        $sec_sort_order = isset($data['secondarySortOrder']) ? $data['secondarySortOrder'] : '';
        $sec_acf_date_picker_field = isset($data['secondarySortOrderDatePicker']) ? $data['secondarySortOrderDatePicker'] : '';
        $sec_acf_sort_field = isset($data['secondarySortOrderACF']) ? $data['secondarySortOrderACF'] : '';
        $sec_acf_sort_type = isset($data['secondarySortOrderACFType']) ? $data['secondarySortOrderACFType'] : 'string';
        $secondary_custom_field_meta_key = isset($data['secondary_custom_field_meta_key']) ? $data['secondary_custom_field_meta_key'] : (isset($data['secondaryCustomFieldMetaKey']) ? $data['secondaryCustomFieldMetaKey'] : '');
        $secondary_custom_field_sort_type = isset($data['secondary_custom_field_sort_type']) ? $data['secondary_custom_field_sort_type'] : (isset($data['secondaryCustomFieldSortType']) ? $data['secondaryCustomFieldSortType'] : 'string');
        $sec_order_asc_desc = isset($data['secondaryOrderBy']) ? $data['secondaryOrderBy'] : 'DESC';
        $include_tags = isset($data['includeTags']) ? $data['includeTags'] : array();
        $include_taxonomy = isset($data['includeTaxonomy']) ? $data['includeTaxonomy'] : array();
        
        // Set custom_loop to 'on' if include categories or include tags are selected
        if ($custom_loop != 'on') {
            $has_include_cats = (is_string($include_cats) && $include_cats !== "") || (is_array($include_cats) && !empty($include_cats));
            $has_include_tags = (is_string($include_tags) && $include_tags !== "") || (is_array($include_tags) && !empty($include_tags));
            if ($has_include_cats || $has_include_tags) {
                $custom_loop = 'on';
            }
        }
        $disable_sticky_posts = isset($data['excludeSticky']) ? $data['excludeSticky'] : false;
        $stock_status = isset($data['stock_status']) ? $data['stock_status'] : (isset($data['stockStatus']) ? $data['stockStatus'] : '');
        $recently_purchased = isset($data['recently_purchased']) ? $data['recently_purchased'] : (isset($data['recentlyPurchased']) ? $data['recentlyPurchased'] : false);
        $recently_purchased_days = isset($data['recently_purchased_days']) ? $data['recently_purchased_days'] : (isset($data['recentlyPurchasedDays']) ? $data['recentlyPurchasedDays'] : '30');
        $product_type = isset($data['product_type']) ? $data['product_type'] : (isset($data['productType']) ? $data['productType'] : 'all');
        $author_filter = isset($data['author_filter']) ? $data['author_filter'] : (isset($data['authorFilter']) ? $data['authorFilter'] : []);
        $on_sale_toggle = isset($data['on_sale_toggle']) ? $data['on_sale_toggle'] : (isset($data['onSaleToggle']) ? $data['onSaleToggle'] : false);
        $featured_products_only = isset($data['featured_products_only']) ? $data['featured_products_only'] : (isset($data['featuredProductsOnly']) ? $data['featuredProductsOnly'] : false);
        $popular_only = isset($data['popular_only']) ? $data['popular_only'] : (isset($data['popularOnly']) ? $data['popularOnly'] : false);
        $out_of_stock_only = isset($data['outofstock_only']) ? $data['outofstock_only'] : (isset($data['outOfStockOnly']) ? $data['outOfStockOnly'] : false);
        $new_only = isset($data['new_only']) ? $data['new_only'] : (isset($data['newOnly']) ? $data['newOnly'] : false);
        $new_only_days = isset($data['new_only_days']) ? $data['new_only_days'] : (isset($data['newOnlyDays']) ? $data['newOnlyDays'] : '30');
        $show_hidden_products = isset($data['show_hidden_prod']) ? $data['show_hidden_prod'] : (isset($data['showHiddenProducts']) ? $data['showHiddenProducts'] : false);
        $rating_min = isset($data['rating_min']) ? $data['rating_min'] : (isset($data['ratingMin']) ? $data['ratingMin'] : 0);
        $price_range_min = isset($data['price_range_min']) ? $data['price_range_min'] : (isset($data['priceRangeMin']) ? $data['priceRangeMin'] : '');
        $price_range_max = isset($data['price_range_max']) ? $data['price_range_max'] : (isset($data['priceRangeMax']) ? $data['priceRangeMax'] : '');
        $brand_filter = isset($data['brand_filter']) ? $data['brand_filter'] : (isset($data['brandFilter']) ? $data['brandFilter'] : '');
        $post_id = isset($data['postId']) ? $data['postId'] : '';
    }
    
   
    // === GET VARIABLES AND URL PARAMETERS ===
    // Get the variables and URL parameters and then set them to the query
    
    

    global $wp_query, $wpdb, $post, $woocommerce; // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Legacy query; TODO: review caching
    
    if(!$post) {
        $post = get_post($post_id); // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited
    }
    if (count($post_type_choose) === 1 && in_array('auto-detect',$post_type_choose) && (is_archive() || is_search())) {
        if (isset($wp_query->query_vars['post_type']) && $wp_query->query_vars['post_type'] !== "") {
            $post_type_choose = $wp_query->query_vars['post_type'];
        } else {
            if (is_archive()) {
                $queried_object = get_queried_object();
                $post_type_slug = $queried_object->slug;
                $taxonomy = get_taxonomy($queried_object->taxonomy);
                if ($taxonomy) {
                    $post_types = $taxonomy->object_type; // Array of associated post type slugs
                    // Decide how to handle multiple post types
                    // get the FIRST custom post type
                    $post_type = reset($post_types);
                    $post_type_choose = $post_type;
                }
            }
        }                        
    }
    // if post_type is only one item and its auto-detect, make it post

    if (is_array($post_type_choose) && count($post_type_choose) === 1 && $post_type_choose[0] === 'auto-detect') {
        $post_type_choose = array('post','auto-detect');
    } else if($post_type_choose === 'auto-detect') {
        $post_type_choose = array('post','auto-detect');
    }
    if ($disable_products_has_cat == "on" && (is_category() || is_tag() || is_tax())) {
        $queried_object = get_queried_object();
        
        if ($queried_object && isset($queried_object->term_id) && isset($queried_object->taxonomy)) {
            $term_id = $queried_object->term_id;
            $taxonomy = $queried_object->taxonomy;
            
            $child_terms = get_terms(array(
                'taxonomy' => $taxonomy,
                'parent' => $term_id,
                'hide_empty' => false,
            ));
            
            if (!empty($child_terms) && !is_wp_error($child_terms)) {
                return;
            }
        }
    }
    if (is_array($post_type_choose) && in_array('attachment', $post_type_choose)) {
        $post_status = array('inherit',$post_status);
    }
    $args = array(
        'post_type' => $post_type_choose,
        'post_status' => $post_status,
        'posts_per_page' => $posts_number,
        'orderby' => $sort_order,
        'order' => $order_asc_desc,
    );

    $args = apply_filters('divi_ajax_filter_postloop_query_args_offset', $args, $post_offset);

    $post_type_from_url = divi_ajax_filter_get_public_get_param( 'post_type' );
    if ( '' !== $post_type_from_url && 'linked_post' !== $post_display_type ) {
        $args['post_type']      = $post_type_from_url;
        $post_type_choose       = array( $args['post_type'] );
    }

    if ( is_array($post_type_choose) && in_array('product_variation', $post_type_choose) ) {
        $args['post_type'] = array( 'product', 'product_variation' );
    }
    
    $current_post_type = get_post_type( $post_id );
    $initial_query_vars = $wp_query->query_vars;
    $current_taxonomy = '';
    $current_tax_term = '';
    if ( !empty($initial_query_vars['taxonomy'] ) && !empty( $initial_query_vars['term'] ) ) {
        $current_taxonomy = $initial_query_vars['taxonomy'];
        $current_tax_term = $initial_query_vars['term'];
    }

    $page_from_get = divi_ajax_filter_get_public_get_param( 'page' );
    $et_paged      = is_front_page() ? get_query_var( 'page' ) : ( get_query_var( 'paged' ) ? get_query_var( 'paged' ) : ( '' !== $page_from_get ? absint( $page_from_get ) : 1 ) );

    if ( $is_main_loop == 'off' || !$et_paged ){
        $et_paged = 1;
    }
    global $paged;
    if ( $post_type_choose == 'product_variation' ) {
        $cpt_taxonomies = get_object_taxonomies('product');
    } else {
        $cpt_taxonomies = get_object_taxonomies($post_type_choose);
    }

    $default_taxonomy_existing = false;

    // Set default tax_query relation
    $args['tax_query']['relation'] = 'AND';

    // === INCLUDE & EXCLUDE TERMS ===
    // Implement AND/OR logic for included terms in tax_query
    // Only for include_cats (categories) as example, can be extended for tags/taxonomies
    if ((is_string($include_cats) && $include_cats !== "") || (is_array($include_cats) && !empty($include_cats))) {
        $cat_terms = is_array($include_cats) ? $include_cats : explode(',', $include_cats);
        $cat_terms = array_map('trim', $cat_terms);
        // Remove empty values
        $cat_terms = array_filter($cat_terms, function($v) { return $v !== ''; });
        // Remove any previous category tax_query to avoid duplicates
        if (isset($args['tax_query'])) {
            $existing_relation = $args['tax_query']['relation'] ?? 'AND';
            $new_tax_query = array('relation' => $existing_relation);
            foreach ($args['tax_query'] as $k => $v) {
                if ('relation' === $k) {
                    continue;
                }
                if (is_array($v) && isset($v['taxonomy']) && $v['taxonomy'] === 'category') {
                    continue;
                }
                $new_tax_query[] = $v;
            }
            $args['tax_query'] = $new_tax_query;
        }
        $and_logic_enabled = ($include_terms_and_logic === true || $include_terms_and_logic === 'on' || $include_terms_and_logic === 1);
        $include_categories = include_category_query($post_type_choose, $cpt_taxonomies, $cat_terms, $and_logic_enabled);

        if (!empty($include_categories)) {
            foreach($include_categories as $ic_key => $include_category){
                if($ic_key !== 'relation'){
                    $args['tax_query'][] = $include_category;
                } elseif ('relation' === $ic_key) {
                    $args['tax_query']['relation'] = $include_category;
                }
            }
        }
    }

    
    // === INCLUDE & EXCLUDE TERMS ===
    // Include and exclude terms from the query
    if ( $post_display_type == "linked_post" || ($post_display_type == "post_object" && $relationship_direction == "reverse")) {
        $args = apply_filters(
            'divi_ajax_filter_al_linked_post_query_args',
            $args,
            $acf_linked_acf,
            $current_post_type,
            $include_cats,
            $post_type_choose,
            $cpt_taxonomies,
            $acf_name,
            $acf_value,
            $show_current_post,
            $post,
            $post_id,
            $exclude_cats,
            $include_tags,
            $exclude_tags,
            $include_taxonomy,
            $custom_tax_choose,
            $include_taxonomy_term,
            $exclude_products,
            $onload_cats,
            $onload_tags,
            $onload_taxomony,
            $onload_tax_choose
        );
   	} else if ($post_display_type == "related" || $post_display_type == "post_object" || $post_display_type == "taxonomy" || $post_display_type == "categories" || $post_display_type == "tags" || $post_display_type == "custom_taxonomy" || $post_display_type == "acf_field") {
        
        $args = apply_filters(
            'divi_ajax_filter_al_related_post_query_args',
            $args,
            $post,
            $related_exclude_cats,
            $related_exclude_tags,
            $post_type_choose,
            $related_content,
            $acf_name_related,
            $specific_post_objects,
            $include_taxonomy,
            $related_acf_field,
            $acf_name,
            $acf_value,
            $show_current_post,
            $post_id,
            $related_content_categories,
            $include_cats,
            $exclude_cats,
            $include_tags,
            $exclude_tags,
            $custom_tax_choose,
            $include_taxonomy_term,
            $exclude_products,
            $onload_cats,
            $onload_tags,
            $onload_tax_choose,
            $onload_taxomony,
            $cpt_taxonomies
        );
    } else if ($post_display_type == "wishlist") {
       $wishlist_posts = wishlist_posts($post_type_choose, $post_display_type, $args, $saved_type); 
       $args = array_merge($args, $wishlist_posts);

        if ((is_string($include_cats) && $include_cats !== "") || (is_array($include_cats) && !empty($include_cats))) {
            $include_categories = include_category_query($post_type_choose, $cpt_taxonomies, $include_cats, $include_terms_and_logic);
            if (!empty($include_categories)) {
                foreach($include_categories as $ic_key => $include_category){
                    if($ic_key != 'relation'){
                        $args['tax_query'][] = $include_category;
                    }
                    else if($ic_key == 'relation'){
                        $args['tax_query']['relation'] = $include_category;
                    }
                }
            }
        }

        if ((is_string($exclude_cats) && $exclude_cats !== "") || (is_array($exclude_cats) && !empty($exclude_cats))) {
            $exclude_categories = exclude_category_query($post_type_choose, $cpt_taxonomies, $exclude_cats, $exclude_terms_and_logic);
            if (!empty($exclude_categories)) {
                foreach($exclude_categories as $ec_key => $exclude_category){
                    if($ec_key != 'relation'){
                        $args['tax_query'][] = $exclude_category;
                    }
                    else if($ec_key == 'relation'){
                        $args['tax_query']['relation'] = $exclude_category;
                    }
                }
            }
        }

        if ((is_string($include_tags) && $include_tags !== "") || (is_array($include_tags) && !empty($include_tags))) {
            $include_tags = include_tag_query($post_type_choose, $include_tags, $include_terms_and_logic);
            if (!empty($include_tags)) {
                foreach($include_tags as $it_key => $include_tag){
                    if($it_key != 'relation'){
                        $args['tax_query'][] = $include_tag;
                    }
                    else if($it_key == 'relation'){
                        $args['tax_query']['relation'] = $include_tag;
                    }
                }
            }
        }

        if ((is_string($exclude_tags) && $exclude_tags !== "") || (is_array($exclude_tags) && !empty($exclude_tags))) {
            $exclude_tags = exclude_tag_query($post_type_choose, $exclude_tags, $exclude_terms_and_logic);
            if (!empty($exclude_tags)) {
                foreach($exclude_tags as $et_key => $exclude_tag){
                    if($et_key != 'relation'){
                        $args['tax_query'][] = $exclude_tag;
                    }
                    else if($et_key == 'relation'){
                        $args['tax_query']['relation'] = $exclude_tag;
                    }
                }
            }
        }

        if (!empty($include_taxonomy || $include_taxonomy != "") && $custom_tax_choose != "none") {
            $include_taxonomies = include_taxonomy_query($custom_tax_choose, $include_taxonomy_term);
            $args['tax_query'][] = $include_taxonomies;
        }

        if (!empty($exclude_taxonomy_term) && $exclude_tax_choose != "none") {
            $exclude_taxonomies = exclude_taxonomy_query($exclude_tax_choose, $exclude_taxonomy_term, $exclude_terms_and_logic);
            if (!empty($exclude_taxonomies)) {
                foreach ($exclude_taxonomies as $etx_key => $exclude_taxonomy_clause) {
                    if ($etx_key != 'relation') {
                        $args['tax_query'][] = $exclude_taxonomy_clause;
                    } else if ($etx_key == 'relation') {
                        $args['tax_query']['relation'] = $exclude_taxonomy_clause;
                    }
                }
            }
        }

        if(!empty($exclude_products)){
            if (!is_array($exclude_products)) {
                $exclude_products = explode(',', $exclude_products);
            }

            $args['post__not_in'] = array_merge($args['post__not_in'] ?? [], $exclude_products);
        }

        if ($onload_cats != "" && !empty($onload_tags)) {
            $onload_categories = onload_categories_query($post_type_choose, $cpt_taxonomies, $onload_cats);
            if (!empty($onload_categories)) {
                foreach($onload_categories as $oc_key => $onload_category){
                    if($oc_key != 'relation'){
                        $args['tax_query'][] = $onload_category;
                    }
                    else if($oc_key == 'relation'){
                        $args['tax_query']['relation'] = $onload_category;
                    }
                }
            }
        }

        if ($onload_tags != "" && !empty($onload_tags)) {
            $onload_tags = onload_tags_query($post_type_choose, $onload_tags);
            if (!empty($onload_tags)) {
                foreach($onload_tags as $ot_key => $onload_tag){
                    if($ot_key != 'relation'){
                        $args['tax_query'][] = $onload_tag;
                    }
                    else if($ot_key == 'relation'){
                        $args['tax_query']['relation'] = $onload_tag;
                    }
                }
            }
        }

        if ( $onload_taxomony != "" && !empty($onload_taxomony) && (!isset($_GET['filter']) || !isset( $_GET[$onload_tax_choose] ) ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
            if ($onload_tax_choose != "none") {
                $onload_taxonomies = onload_taxonomy_query($onload_tax_choose, $onload_taxomony);
                $args['tax_query'][] = $onload_taxonomies;
            }
        }

        if ($acf_name != "none" || $acf_name != "") {
            $args['meta_query'][] = apply_filters(
                'divi_ajax_filter_al_related_post_include_acf_meta_query',
                isset($args['meta_query']) ? $args['meta_query'] : array(),
                $acf_name,
                $acf_value
            );
        }

        if (($exclude_acf_name ?? 'none') !== 'none' && ($exclude_acf_name ?? '') !== '') {
            $exclude_acf_meta = divi_ajax_filter_exclude_acf_query($exclude_acf_name, $exclude_acf_value);
            if (!empty($exclude_acf_meta)) {
                $args['meta_query'] = array_merge(
                    isset($args['meta_query']) ? $args['meta_query'] : array(),
                    $exclude_acf_meta
                );
            }
        }

    } else {
        // if exclude_products is not an array, make it an array
        if (empty($exclude_products)) {
            $exclude_products = [];
        } elseif (!is_array($exclude_products)) {
            $exclude_products = explode(',', $exclude_products);
        }
        
        $args['post__not_in'] = array_merge($args['post__not_in'] ?? [], $exclude_products);

        $meta_query = array('relation' => 'AND');

        $current_post = 0;
        if ( $wp_query->is_main_query() && $wp_query->is_singular() && $wp_query->is_single() && in_array( $wp_query->post->post_type,  $post_type_choose ) ){
            $current_post = $wp_query->post->ID;
        }

        if ( $current_post != 0 && $show_current_post == "off"){
            $args['post__not_in'][] = $current_post;
        }
        if ( isset( $stock_status ) && $stock_status != '' ) {  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
            $stock_status = sanitize_text_field( $stock_status ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
            $args['meta_query'][] = array(
                'key' => '_stock_status',
                'value' => $stock_status,
                'type'  => 'CHAR',
            );
        }
        
        if (!empty($recently_purchased) && filter_var($recently_purchased, FILTER_VALIDATE_BOOLEAN)) {
            $is_product_loop = false;
            if (is_array($post_type_choose)) {
                $is_product_loop = in_array('product', $post_type_choose) || in_array('product_variation', $post_type_choose);
            } elseif (is_string($post_type_choose)) {
                $is_product_loop = ($post_type_choose === 'product' || $post_type_choose === 'product_variation');
            }
            
            if ($is_product_loop && class_exists('WooCommerce')) {
                $days = absint($recently_purchased_days);
                if ($days <= 0) {
                    $days = 30;
                }
                
                $date_after = gmdate('Y-m-d H:i:s', strtotime('-' . $days . ' days'));
                
                $order_args = array(
                    'limit'        => -1,
                    'status'       => array('wc-completed', 'wc-processing'),
                    'date_created' => '>' . $date_after,
                    'return'       => 'ids',
                );
                
                $orders = wc_get_orders($order_args);
                
                $product_ids = array();
                
                if (!empty($orders)) {
                    $include_variations = is_array($post_type_choose) && in_array('product_variation', $post_type_choose);
                    $include_products = is_array($post_type_choose) && in_array('product', $post_type_choose);
                    
                    foreach ($orders as $order_id) {
                        $order = wc_get_order($order_id);
                        if (!$order) {
                            continue;
                        }
                        
                        foreach ($order->get_items() as $item) {
                            if ($include_products) {
                                $product_id = $item->get_product_id();
                                if ($product_id) {
                                    $product_ids[] = $product_id;
                                }
                            }
                            
                            if ($include_variations) {
                                $variation_id = $item->get_variation_id();
                                if ($variation_id) {
                                    $product_ids[] = $variation_id;
                                }
                            }
                        }
                    }
                }
                
                $product_ids = array_unique($product_ids);
                
                if (empty($product_ids)) {
                    $args['post__in'] = array(0);
                } else {
                    if (isset($args['post__in']) && !empty($args['post__in'])) {
                        $args['post__in'] = array_values(array_intersect($args['post__in'], $product_ids));
                    } else {
                        $args['post__in'] = $product_ids;
                    }
                }
                
                $args['_recently_purchased_applied'] = true;
            }
        }
        
        $args = apply_filters('divi_ajax_filter_postloop_query_recently_purchased', $args, $recently_purchased, $recently_purchased_days, $post_type_choose);
        
        // Filter by WooCommerce product type
        if ( isset( $product_type ) && $product_type != '' && $product_type != 'all' ) {
            $product_type = sanitize_text_field( $product_type );
            
            if ( $product_type === 'virtual' ) {
                $args['meta_query'][] = array(
                    'key' => '_virtual',
                    'value' => 'yes',
                    'compare' => '=',
                );
            } elseif ( $product_type === 'downloadable' ) {
                $args['meta_query'][] = array(
                    'key' => '_downloadable',
                    'value' => 'yes',
                    'compare' => '=',
                );
            } else {
                $args['tax_query'][] = array(
                    'taxonomy' => 'product_type',
                    'field'    => 'slug',
                    'terms'    => $product_type,
                );
            }
        }
        
        if (!empty($author_filter)) {
            // Always urldecode first, then json_decode if string
            if (is_string($author_filter)) {
                $decoded = urldecode($author_filter);
                $json = json_decode($decoded, true);
                if (json_last_error() === JSON_ERROR_NONE && is_array($json)) {
                    $author_filter = $json;
                } else {
                    $author_filter = [];
                }
            }
            if (is_array($author_filter) && count($author_filter) > 0) {
                $args['author__in'] = array_map('intval', $author_filter);
            } 
        }
                
        $args = apply_filters('divi_ajax_filter_postloop_query_author_filter', $args, $author_filter);
        
        if ( filter_var( $on_sale_toggle, FILTER_VALIDATE_BOOLEAN ) ) {
            if ( function_exists( 'wc_get_product_ids_on_sale' ) ) {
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
            }
        }

        if ( filter_var( $featured_products_only, FILTER_VALIDATE_BOOLEAN ) ) {
            if ( ! isset( $args['tax_query'] ) ) {
                $args['tax_query'] = array();
            }
            $args['tax_query'][] = array(
                'taxonomy' => 'product_visibility',
                'field'    => 'name',
                'terms'    => 'featured',
                'operator' => 'IN',
            );
        }

        $is_product_loop = false;
        if ( is_array( $post_type_choose ) ) {
            $is_product_loop = in_array( 'product', $post_type_choose, true ) || in_array( 'product_variation', $post_type_choose, true );
        } elseif ( is_string( $post_type_choose ) ) {
            $is_product_loop = in_array( $post_type_choose, array( 'product', 'product_variation' ), true );
        }

        if ( $is_product_loop && filter_var( $popular_only, FILTER_VALIDATE_BOOLEAN ) ) {
            $args['meta_key'] = 'total_sales';
            $args['orderby']  = 'meta_value_num';
        }

        if ( $is_product_loop && filter_var( $out_of_stock_only, FILTER_VALIDATE_BOOLEAN ) ) {
            if ( ! isset( $args['meta_query'] ) || ! is_array( $args['meta_query'] ) ) {
                $args['meta_query'] = array();
            }
            $args['meta_query'][] = array(
                'key'   => '_stock_status',
                'value' => 'outofstock',
            );
        }

        if ( $is_product_loop && filter_var( $new_only, FILTER_VALIDATE_BOOLEAN ) ) {
            $days = absint( $new_only_days );
            if ( $days < 1 ) {
                $days = 30;
            }
            $args['date_query'] = array(
                array(
                    'after'  => '-' . $days . ' days',
                    'column' => 'post_date',
                ),
            );
        }

        // D4 show_hidden_prod default off: exclude catalog/search-hidden (+ Woo hide OOS when enabled).
        $show_hidden_on = (
            true === $show_hidden_products
            || 1 === $show_hidden_products
            || '1' === $show_hidden_products
            || 'true' === $show_hidden_products
            || 'on' === $show_hidden_products
        );
        if ( $is_product_loop && ! $show_hidden_on && function_exists( 'wc_get_product_visibility_term_ids' ) ) {
            $product_visibility_terms  = wc_get_product_visibility_term_ids();
            $product_visibility_not_in = array(
                is_search()
                    ? ( $product_visibility_terms['exclude-from-search'] ?? 0 )
                    : ( $product_visibility_terms['exclude-from-catalog'] ?? 0 ),
            );
            if ( 'yes' === get_option( 'woocommerce_hide_out_of_stock_items' ) && ! empty( $product_visibility_terms['outofstock'] ) && ! filter_var( $out_of_stock_only, FILTER_VALIDATE_BOOLEAN ) ) {
                $product_visibility_not_in[] = $product_visibility_terms['outofstock'];
            }
            $product_visibility_not_in = array_filter( array_map( 'absint', $product_visibility_not_in ) );
            if ( ! empty( $product_visibility_not_in ) ) {
                if ( ! isset( $args['tax_query'] ) || ! is_array( $args['tax_query'] ) ) {
                    $args['tax_query'] = array();
                }
                $args['tax_query'][] = array(
                    'taxonomy' => 'product_visibility',
                    'field'    => 'term_taxonomy_id',
                    'terms'    => $product_visibility_not_in,
                    'operator' => 'NOT IN',
                );
            }
        }

         // Filter products by minimum rating
        $args = apply_filters('divi_ajax_filter_postloop_query_rating_min', $args, $rating_min);
        
        $price_range_min = is_string($price_range_min) ? urldecode($price_range_min) : null;
        $price_range_max = is_string($price_range_max) ? urldecode($price_range_max) : null;

        if (!empty($price_range_min) || !empty($price_range_max)) {
            if (!isset($args['meta_query'])) {
                $args['meta_query'] = [];
            }
            
            if (!empty($price_range_min) && !empty($price_range_max)) {
                $args['meta_query'][] = [
                    'key'     => '_price',
                    'value'   => [floatval($price_range_min), floatval($price_range_max)],
                    'compare' => 'BETWEEN',
                    'type'    => 'NUMERIC',
                ];
            } elseif (!empty($price_range_min)) {
                $args['meta_query'][] = [
                    'key'     => '_price',
                    'value'   => floatval($price_range_min),
                    'compare' => '>=',
                    'type'    => 'NUMERIC',
                ];
            } elseif (!empty($price_range_max)) {
                $args['meta_query'][] = [
                    'key'     => '_price',
                    'value'   => floatval($price_range_max),
                    'compare' => '<=',
                    'type'    => 'NUMERIC',
                ];
            }
        }
        
        if ( !empty( $brand_filter ) ) {
            if ( is_array( $brand_filter ) ) {
                $brand_filter = array_map( 'sanitize_text_field', $brand_filter );
            } elseif ( is_string( $brand_filter ) ) {
                $brand_filter = array_map( 'sanitize_text_field', explode( ',', $brand_filter ) );
            }
            
            if ( !empty( $brand_filter ) ) {
                $args['tax_query'][] = array(
                    'taxonomy' => 'product_brand',
                    'field'    => 'slug',
                    'terms'    => $brand_filter,
                    'operator' => 'IN',
                );
            }
        }
        $current_product_attributes = array();
        $wc_product_attributes = array();
        if ( is_array($post_type_choose) && ( (in_array('product', $post_type_choose)) || (in_array('product_variation', $post_type_choose)) ) && function_exists( 'wc_get_attribute_taxonomies' ) ) {
            $attribute_taxonomies = wc_get_attribute_taxonomies();
            if ( $attribute_taxonomies ) {
                foreach ( $attribute_taxonomies as $tax ) {
                    $wc_product_attributes[]  = 'pa_' . $tax->attribute_name;
                }
            }
        }
        
        if ( is_array($post_type_choose) && ( (in_array('product', $post_type_choose)) || (in_array('product_variation', $post_type_choose)) ) && $is_main_loop == 'on' ) {
            foreach ( $cpt_taxonomies as $tax_name ) {
                if ( !empty($_GET[$tax_name]) && is_array( $wc_product_attributes ) && in_array( $tax_name, $wc_product_attributes ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- Public filter parameter, no nonce needed
                    $current_product_attributes[] = array( 'attr_name' => $tax_name, 'attr_val' => sanitize_text_field( wp_unslash( $_GET[$tax_name] ) ) );  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                }
            }
        }

        if ( !empty( $current_product_attributes ) ) { 

            if ( (in_array('product', $post_type_choose)) || (in_array('product_variation', $post_type_choose)) ) { 
                $sql = " 
                    SELECT child_posts.ID as post_parent 
                      FROM {$wpdb->posts} as child_posts             
                "; 
     
                foreach ( $current_product_attributes as $ind => $attr ) { 
                    // Sanitize attribute name and value
                    $attr_name = sanitize_key( $attr['attr_name'] );
                    $attr_val = esc_sql( sanitize_text_field( $attr['attr_val'] ) );
                    $meta_key = 'attribute_' . esc_sql( $attr_name );
                    
                    $sql .= "  
                        INNER JOIN {$wpdb->postmeta} AS child_meta{$ind} ON child_meta{$ind}.post_id = child_posts.id AND child_meta{$ind}.meta_key = '{$meta_key}' AND child_meta{$ind}.meta_value='{$attr_val}'  
                    "; 

                    if ( isset($stock_status) && $stock_status != '' ) { 
                        $stock_status_escaped = esc_sql( sanitize_text_field( $stock_status ) );
                        $sql .= "  
                            INNER JOIN {$wpdb->postmeta} AS child_stock{$ind} ON child_stock{$ind}.post_id = child_posts.id AND child_stock{$ind}.meta_key = '_stock_status' AND child_stock{$ind}.meta_value != '{$stock_status_escaped}' 
                        "; 
                    } 
                } 
     
                $sql .= " WHERE child_posts.post_type = 'product_variation'"; 

                $cache_key = 'unavailable_posts_' . md5( $sql );
                $cache_group = 'divi_ajax_filter_postloop_cache';
                $unavailable_posts = wp_cache_get( $cache_key, $cache_group );

                if ( false === $unavailable_posts ) {
                    // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.NotPrepared -- Sanitized values; cached via wp_cache above
                    $unavailable_posts = $wpdb->get_results( $sql, ARRAY_A );
                    wp_cache_set( $cache_key, $unavailable_posts, $cache_group, HOUR_IN_SECONDS );
                }

            } else { 
                $sql = " 
                    SELECT child_posts.post_parent 
                      FROM {$wpdb->posts} as child_posts             
                "; 
     
                foreach ( $current_product_attributes as $ind => $attr ) { 
                    $attr_name = sanitize_key( $attr['attr_name'] );
                    $attr_val = esc_sql( sanitize_text_field( $attr['attr_val'] ) );
                    $meta_key = 'attribute_' . esc_sql( $attr_name );
                    
                    $sql .= "  
                        INNER JOIN {$wpdb->postmeta} AS child_meta{$ind} ON child_meta{$ind}.post_id = child_posts.id AND child_meta{$ind}.meta_key = '{$meta_key}' AND child_meta{$ind}.meta_value='{$attr_val}' 
                    "; 
                    if ( $stock_status != '' ) { 
                        $stock_status_escaped = esc_sql( sanitize_text_field( $stock_status ) );
                        $sql .= "  
                            INNER JOIN {$wpdb->postmeta} AS child_stock{$ind} ON child_stock{$ind}.post_id = child_posts.id AND child_stock{$ind}.meta_key = '_stock_status' AND child_stock{$ind}.meta_value != '{$stock_status_escaped}' 
                        "; 
                    } 
                } 
     
                $sql .= " WHERE child_posts.post_type = 'product_variation'"; 

                $cache_key = 'unavailable_posts_' . md5( $sql );
                $cache_group = 'divi_ajax_filter_postloop_cache';
                $unavailable_posts = wp_cache_get( $cache_key, $cache_group );

                if ( false === $unavailable_posts ) {
                    // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.NotPrepared -- Sanitized values; cached via wp_cache above
                    $unavailable_posts = $wpdb->get_results( $sql, ARRAY_A );
                    wp_cache_set( $cache_key, $unavailable_posts, $cache_group, HOUR_IN_SECONDS );
                }
                
            } 
     
            if ( !empty( $unavailable_posts ) ) { 
                $unavailable_posts = array_column($unavailable_posts, 'post_parent'); 
                $args['post__not_in'] = $unavailable_posts; 
            } 
        }
        $args['tax_query']['relation'] = 'AND';
        
        if ((is_string($include_cats) && $include_cats !== "") || (is_array($include_cats) && !empty($include_cats))) {
            $include_categories = include_category_query($post_type_choose, $cpt_taxonomies, $include_cats, $include_terms_and_logic);
            if (!empty($include_categories)) {
                foreach($include_categories as $ic_key => $include_category) {
                    if($ic_key != 'relation') {
                        $args['tax_query'][] = $include_category;
                    }
                    else if($ic_key == 'relation') {
                        $args['tax_query']['relation'] = $include_category;
                    }
                }
            }
        }
        
        if ((is_string($exclude_cats) && $exclude_cats !== "") || (is_array($exclude_cats) && !empty($exclude_cats))) {
            $exc_terms_logic = ($exclude_terms_and_logic === true || $exclude_terms_and_logic === 'on' || $exclude_terms_and_logic === 1);
            $exclude_categories = exclude_category_query($post_type_choose, $cpt_taxonomies, $exclude_cats, $exc_terms_logic);

            if (!empty($exclude_categories)) {
                foreach($exclude_categories as $ec_key => $exclude_category){
                    if($ec_key !== 'relation'){
                        $args['tax_query'][] = $exclude_category;
                    } elseif ('relation' === $ec_key) {
                        $args['tax_query']['relation'] = $exclude_category;
                    }
                }
            }
        }

        if ((is_string($include_tags) && $include_tags !== "") || (is_array($include_tags) && !empty($include_tags))) {
            $include_tags = include_tag_query($post_type_choose, $include_tags, $include_terms_and_logic);
            if (!empty($include_tags)) {

                foreach($include_tags as $it_key => $include_tag) {
                    if($it_key != 'relation') {
                        $args['tax_query'][] = $include_tag;
                    }
                    else if($it_key == 'relation') {
                        $args['tax_query']['relation'] = $include_tag;
                    }
                }
            }
        }

        if ((is_string($exclude_tags) && $exclude_tags !== "") || (is_array($exclude_tags) && !empty($exclude_tags))) {
            $exclude_tags = exclude_tag_query($post_type_choose, $exclude_tags, $exclude_terms_and_logic);
            $args['tax_query'][] = $exclude_tags;
        }

        // if include_taxomony is not empty or array is not empty
         if (!empty($include_taxonomy_term) && $include_taxonomy_term != "" && $custom_tax_choose != "none") {
            $include_taxonomies = include_taxonomy_query($custom_tax_choose, $include_taxonomy_term);
            $args['tax_query'][] = $include_taxonomies;
        }

        if (!empty($exclude_taxonomy_term) && $exclude_taxonomy_term != "" && $exclude_tax_choose != "none") {
            $exclude_taxonomies = exclude_taxonomy_query($exclude_tax_choose, $exclude_taxonomy_term, $exclude_terms_and_logic);
            if (!empty($exclude_taxonomies)) {
                foreach ($exclude_taxonomies as $etx_key => $exclude_taxonomy_clause) {
                    if ($etx_key !== 'relation') {
                        $args['tax_query'][] = $exclude_taxonomy_clause;
                    } elseif ('relation' === $etx_key) {
                        $args['tax_query']['relation'] = $exclude_taxonomy_clause;
                    }
                }
            }
        }

        if ($acf_name != "none" || $acf_name != "") {
            $include_acf = apply_filters(
                'divi_ajax_filter_al_related_post_include_acf_meta_query',
                isset($args['meta_query']) ? $args['meta_query'] : array(),
                $acf_name,
                $acf_value
            );
            $args['meta_query'] = array_merge(
                isset($args['meta_query']) ? $args['meta_query'] : array(),
                $include_acf
            );
        }

        if (($exclude_acf_name ?? 'none') !== 'none' && ($exclude_acf_name ?? '') !== '') {
            $exclude_acf_meta = divi_ajax_filter_exclude_acf_query($exclude_acf_name, $exclude_acf_value);
            if (!empty($exclude_acf_meta)) {
                $args['meta_query'] = array_merge(
                    isset($args['meta_query']) ? $args['meta_query'] : array(),
                    $exclude_acf_meta
                );
            }
        }

        // === ON LOAD TERMS ===
        // On load terms for the query

        if ((is_string($onload_cats) && $onload_cats !== "") || (is_array($onload_cats) && !empty($onload_cats))) {
             $onload_categories = onload_categories_query($post_type_choose, $cpt_taxonomies, $onload_cats);
            if (!empty($onload_categories)) {
                foreach($onload_categories as $oc_key => $onload_category){
                    if($oc_key != 'relation'){
                        $args['tax_query'][] = $onload_category;
                    }
                    else if($oc_key == 'relation'){
                        $args['tax_query']['relation'] = $onload_category;
                    }
                }
            }
        }

        if ((is_string($onload_tags) && $onload_tags !== "") || (is_array($onload_tags) && !empty($onload_tags))) {
            $onload_tags = onload_tags_query($post_type_choose, $onload_tags);
            $args['tax_query'][] = $onload_tags;
        }
       
        if ( $onload_taxomony != "" && (!isset($_GET['filter']) || !isset( $_GET[$onload_tax_choose] ) ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
            if ($onload_tax_choose != "none") {
                $onload_taxonomies = onload_taxonomy_query($onload_tax_choose, $onload_taxomony);
                $args['tax_query'][] = $onload_taxonomies;
            }
        }

        // === INCLUDE WP_QUERY ===
        // Include the WP query - include_current_terms setting
        
        $args['tax_query']['relation'] = 'AND';
        $args['paged'] = $et_paged;

        if ( $include_current_terms == 'on' ) {

            if ( $wp_query->is_main_query() && $wp_query->is_archive() && !empty( $wp_query->query_vars['taxonomy'] ) && in_array( $wp_query->query_vars['taxonomy'], $cpt_taxonomies ) ){
                
                $GLOBALS['my_query_filters']['tax_query'] = $wp_query->query_vars['taxonomy'];
                $default_taxonomy_existing = true;
        
            }            

            $include_wp_query = divi_ajax_filter_include_wp_query($wp_query, $args, $cpt_taxonomies, $post_type_choose);
            $args = array_merge($args, $include_wp_query);

        }

        // === CATEGORY LOOP ===
        // When Category Loop setting is enabled

        if ($is_category_loop == 'on') {

            global $de_categoryloop_term;
            $include_is_category_loop = include_is_category_loop($de_categoryloop_term);
            $args['tax_query'][] = $include_is_category_loop;

        }

        // === IS MAIN LOOP ===
        // When main loop setting is enabled

        if ( isset( $is_main_loop ) && $is_main_loop == 'on' ) {

            // Effected by the Ajax Filter
            $include_main_loop = include_main_loop($args, $post_type_choose);
            $args = array_merge($args, $include_main_loop['args']);
            $post_acf_fields = $include_main_loop['post_acf_fields'];

        }

        // if post_acf_fields is not defined, define it
        if (!isset($post_acf_fields)) {
            $post_acf_fields = '';
        }

        // === INCLUDE BY ACF REPEATER FIELD ===
        // Filter the posts when the Filter has been applied and the ACF Repeater Field is set

        $include_acf_repeater = include_acf_repeater($post_acf_fields, $args);
        $args = array_merge($args, $include_acf_repeater);

        // === SET VARIABLES BASED ON WP_QUERY ===
        // Set variables based on the WP query
        if ($wp_query) {
            $curernt_custom_cat = "";
            $set_variables_wp_query = divi_ajax_filter_set_variables_wp_query($wp_query, $curernt_custom_cat);
            $curernt_custom_cat = $set_variables_wp_query['curernt_custom_cat'];
            $curernt_custom_cat_terms = $set_variables_wp_query['curernt_custom_cat_terms'];
            $authorname = $set_variables_wp_query['authorname'];
        }

    }

    // === INCLUDE TAXONOMIES BASED ON URL GET PARAMS ===
    // Must run for every display type when Main Loop is on. Previously this only ran in the
    // default branch, so displayType=custom_taxonomy (related-style branch) ignored ?marca=bmw.
    if ( isset( $is_main_loop ) && $is_main_loop == 'on' && function_exists( 'include_tax_query_params' ) ) {
        $args = include_tax_query_params( $post_type_choose, $is_main_loop, $args, $cpt_taxonomies );
    }

    // Set meta query for product rating filter
    if (isset( $is_main_loop ) && $is_main_loop == 'on' && isset($_GET['product_rating'])) {  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
        $args['meta_query'][] = divi_ajax_filter_include_product_rating_query($args);
    }

    // === SORTING ===
    // Now we define the sorting for the query

    $meta_query = array();

    if ($sort_order == 'acf_date_picker') {

        $args = apply_filters(
            'divi_ajax_filter_postloop_query_sorting_acf_date_picker',
            $args,
            $acf_date_picker_field,
            $acf_date_picker_method,
            $acf_date_picker_custom_day,
            $order_asc_desc,
            isset( $acf_date_picker_end_field ) ? $acf_date_picker_end_field : ''
        );

    } else if ( $sort_order == "acf_field") {

       $args = apply_filters(
            'divi_ajax_filter_postloop_query_sorting_acf_field',
            $args,
            $acf_sort_field,
            $acf_sort_type,
            $order_asc_desc
        );

    }
    
    if ($sort_order === 'custom_field' && !empty($custom_field_meta_key)) {
        $custom_field_meta_key = is_string($custom_field_meta_key) ? urldecode($custom_field_meta_key) : $custom_field_meta_key;
        $custom_field_sort_type = is_string($custom_field_sort_type) ? urldecode($custom_field_sort_type) : $custom_field_sort_type;
        
        $args['meta_key'] = sanitize_key($custom_field_meta_key);
        
        if ($custom_field_sort_type === 'numeric') {
            $args['orderby'] = 'meta_value_num';
        } else {
            $args['orderby'] = 'meta_value';
        }
        
        $args['order'] = $order_asc_desc;
    }
    
    $args = apply_filters('divi_ajax_filter_postloop_query_custom_field_sorting', $args, $custom_field_meta_key, $custom_field_sort_type);
    
    if ( $sort_order == "rand") {

        $args['orderby'] = array('rand(' . wp_rand() . ')' => $order_asc_desc);

    } else if ( ! isset($args['orderby']) && $sort_order !== 'custom_field' ) {

        if ($post_display_type == "wishlist") {
        } else {
            // Standard WordPress orderby keys
            $standard_orderby_keys = array(
                'date', 'title', 'name', 'ID', 'author', 'modified', 
                'menu_order', 'relevance', 'comment_count', 'none'
            );
            
            if($sort_order == 'post__in'){
                $args['orderby'] = $sort_order;    
            } else if ( in_array( $sort_order, $standard_orderby_keys ) ) {
                // Standard WordPress orderby - use directly
                unset($args['order']);
                $args['orderby'] = array( $sort_order => $order_asc_desc );
            } else {
                // Treat as meta key (ACF field or custom field from OrderBy module)
                $meta_value_type = 'meta_value';
                if ( isset($sort_type) && in_array( $sort_type, array( 'range', 'num', 'number', 'numeric' ) ) ) {
                    $meta_value_type = 'meta_value_num';
                }
                $args['meta_key'] = $sort_order;
                $args['orderby'] = $meta_value_type;
                $args['order'] = $order_asc_desc;
            }
            
        }
    }
    // === SECONDARY SORTING ===
    // Secondary sorting for the query

    $sort_secondary = sorting_secondary($sort_order, $sec_sort_order, $sec_acf_date_picker_field, $sec_acf_sort_field, $sec_acf_sort_type, $sec_order_asc_desc, $args, $meta_query, $post_display_type, $secondary_custom_field_meta_key, $secondary_custom_field_sort_type);
    $args = array_merge($args, $sort_secondary);
    
    $args = apply_filters('divi_ajax_filter_postloop_query_published_date_method', $args, $sort_order_published_date_method, $sort_order_published_date_custom_day);
    
    if ( isset($_GET['orderby']) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
        $orderby_parts = preg_split('/[_\s]+/', trim(sanitize_text_field(wp_unslash($_GET['orderby'])))); // phpcs:ignore WordPress.Security.NonceVerification.Recommended

        // Default values
        $sort_key = 'date';
        $sort_dir = 'DESC';

        if (count($orderby_parts) === 2) {
            $key = strtolower($orderby_parts[0]);
            $dir = strtoupper($orderby_parts[1]);

            // Allowed orderby keys
            $allowed_keys = ['date', 'title'];
            // Allowed directions
            $allowed_dirs = ['ASC', 'DESC'];

            if (in_array($key, $allowed_keys)) {
                $sort_key = $key;
            }

            if (in_array($dir, $allowed_dirs)) {
                $sort_dir = $dir;
            }
        }

        $args['orderby'] = $sort_key;
        $args['order']   = $sort_dir;
    }

    // Ensure filter is applied only on the main query and if filter parameter is set.
    if (!is_admin() && isset($_GET['filter']) && $_GET['filter'] == true) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
        if ( function_exists( 'acf_get_field_groups' ) ) {
            $acf_field_groups = acf_get_field_groups();
        } else {
            $acf_field_groups = array();
        }
        if ($acf_field_groups) {
            foreach ($acf_field_groups as $acf_field_group) {
                // Ensure the ACF custom table feature is enabled
                if (!empty($acf_field_group['acf_ct_enable']) && !empty($acf_field_group['acf_ct_table_name'])) {
                    
                    $custom_table = $wpdb->prefix . esc_sql($acf_field_group['acf_ct_table_name']);
                    $fields = acf_get_fields($acf_field_group['key']);
                    
                    foreach ($fields as $field) {
                        foreach ($GLOBALS['my_query_filters'] as $key => $name) {
                            if ( is_array( $name ) ) {
                                if ( isset( $name['name'] ) && is_string( $name['name'] ) ) {
                                    $name = $name['name'];
                                } else {
                                    continue;
                                }
                            }

                            if ( ! is_string( $name ) || '' === $name || empty( $field['name'] ) || ! is_string( $field['name'] ) ) {
                                continue;
                            }

                            if ( ! isset( $_GET[ $name ] ) && is_array( $_GET ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                                foreach ( $_GET as $request_key => $request_value ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                                    if ( is_string( $request_key ) && 0 === strcasecmp( $request_key, $name ) ) {
                                        $_GET[ $name ] = $request_value; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                                        break;
                                    }
                                }
                            }

                            if ( $field['name'] === $name && isset( $_GET[ $name ] ) && $_GET[ $name ] != "" ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                                global $wpdb; // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Legacy query; TODO: review caching
                                unset($args['meta_query']);
                                
                                // Unique alias for each table join
                                $acf_table_alias = "acf_table_" . $name;

                                $raw_value = isset($_GET[$name]) ? sanitize_text_field( wp_unslash( $_GET[$name] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                                $separator = (strpos($raw_value, '|') !== false) ? '|' : ',';

                                // Split values by "|" and escape them
                                $values = array_map(function($val) use ($wpdb) {
                                    return "%" . $wpdb->esc_like(trim($val)) . "%";
                                }, explode($separator, $raw_value)); // phpcs:ignore WordPress.Security.NonceVerification.Recommended

                                // Append INNER JOIN condition
                                $join_condition = " INNER JOIN {$custom_table} AS {$acf_table_alias} ON {$acf_table_alias}.post_id = {$wpdb->posts}.ID";
                                // $args['join'] .= $join_condition;
                                // $wp_query->set('join', $wp_query->get('join') . $join_condition);
                                 // Add filters for the query
                                add_filter('posts_join', function($join) use ($join_condition) {
                                    return $join . $join_condition;
                                });
                                $alias  = esc_sql($acf_table_alias);
                                $column = esc_sql($name);

                                // Create multiple LIKE conditions using OR
                                $where_clauses = array_map(
                                    function( $val ) use ( $wpdb, $alias, $column ) {
                                        $prepared_val = $wpdb->prepare( '%s', $val );
                                        // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared -- $alias and $column are escaped via esc_sql
                                        return "{$alias}.{$column} LIKE {$prepared_val}";
                                    },
                                    $values
                                );
                                
                                // Apply filter using OR if delimiter is ',' and AND if delimiter is '|'
                                $logical_operator = $separator === '|' ? 'AND' : 'OR';

                                $where_condition = " AND (" . implode(" {$logical_operator} ", $where_clauses) . ")";
                                // $args['where'] .= $where_condition;
                                // $wp_query->set('where', $wp_query->get('where') . $where_condition);
                                add_filter('posts_where', function($where) use ($where_condition) {
                                    return $where . $where_condition;
                                }); 
                            }
                        }
                    }
                }
            }
        }
    }
    // === User Posts //
    // If post display type is user posts, then include user posts

    if ($post_display_type == "users_posts") {
        $args = apply_filters(
            'divi_ajax_filter_postloop_query_users_posts_args',
            $args
        );
    }

    // === Sticky Posts ===
    // If sticky posts are enabled or disabled

    $args = apply_filters('divi_ajax_filter_postloop_query_sticky_posts_behavior', $args, $sticky_posts_behavior, $disable_sticky_posts, $include_sticky_posts, $include_sticky_posts_only);

    // === GROUPING POST OBJECT ===
    // If grouping posts by the taxonomy


    if (apply_filters('divi_ajax_filter_postloop_query_grouping_post_object_filter', false, $groupping_post_object)) {
        $args = apply_filters('divi_ajax_filter_postloop_query_grouping_posts_args', $args, $groupping_taxonomy);
    }

    // Apply filters
    if(isset($args)){
        $args = apply_filters('dmach_archive_post_args', $args);
    }

    $args['relevanssi'] = "true";

    if ($suppress_filters == "ignore") {
        // phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.SuppressFilters_suppress_filters -- User-configurable setting to prevent WPML/Polylang from modifying the loop query.
        $args['suppress_filters'] = true;
    }
    // === OFFSET POSTS ===
    // Offset posts for the query
    if ( isset( $args['offset'] ) && $args['offset'] == 0 ){
        unset( $args['offset'] );
    }
    $offset_posts = divi_ajax_filter_offset_posts($args);
    $args = array_merge($args, $offset_posts);
    if ( !isset( $offset_posts['offset'] ) ){
        unset( $args['offset'] );
    }
    // === FINISHING TOUCHES ===
    // Finishing touches for the query - just things that do not fit in the other categories

    if (apply_filters('divi_ajax_filter_postloop_query_grouping_post_object_filter', false, $groupping_post_object)) {
        remove_filter( 'posts_clauses', 728 );
    }

    if ( !empty( $args['repeater_meta_key'] ) ) {
        remove_all_filters( 'posts_where', 209 );
        unset( $args['repeater_meta_key'] );
        unset($wp_query->query_vars['repeater_meta_key']);
    }

    if ( empty( $args['cat']) && !empty( $wp_query->query_vars['cat'] ) ) {
        unset( $wp_query->query_vars['cat'] );
    }

    if ( empty( $args['category']) && !empty( $wp_query->query_vars['category'] ) ) {
        unset( $wp_query->query_vars['category'] );
    }

    // if post_type_choose is not an array, convert it to an array
    if ( !is_array($post_type_choose) ) {
        $post_type_choose = $post_type_choose ? explode(',', $post_type_choose) : [];
    }

    if ( in_array( 'post', $post_type_choose ) ) {
        if ( !is_array( $include_cats ) ) {
            $include_cats = $include_cats ? explode(',', $include_cats) : [];
        } else {
            $include_cats = $include_cats;
        }
        if ( !empty( $include_cats ) && count( $include_cats ) > 1 ) {
            $wp_query->query_vars['category_name'] = '';
            $wp_query->query_vars['cat'] = '';
        }

        // if include_tags is an array, leave it, else explode
        if ( !is_array( $include_tags ) ) {
            $include_tags = $include_tags ? explode(',', $include_tags) : [];
        } else {
            $include_tags = $include_tags;
        }


        if ( !empty( $include_tags ) && count( $include_tags ) > 1 ){
            $wp_query->query_vars['tag_id'] = '';
        }
    }

    if ( $default_taxonomy_existing == false && !empty( $wp_query->query_vars['taxonomy'] ) ) {
        $wp_query->query_vars['taxonomy'] = '';
        $wp_query->query_vars['term'] = '';
    }

    $address_filter_var['is_filter']  = false;

    // Do not mutate main-query taxonomy flags here.
    // This helper is used during frontend render too, and forcing is_tax false
    // can break Theme Builder footer/template condition evaluation.

    if (!isset($curernt_custom_cat)) {
        $curernt_custom_cat = "";
    }

    if (!isset($curernt_custom_cat_terms)) {
        $curernt_custom_cat_terms = "";
    }

    $get_current_tax = get_query_var('taxonomy');
    $get_current_term = get_query_var( 'term' );

    global $current_in_archive_loop;

    $current_in_archive_loop = '';

    if ( !isset( $wp_archive_query) ) {
        $wp_archive_query = $wp_query;
    }

    $wp_query_var = $wp_query->query_vars;

    // if $wp_query_var['orderby'] exists, set it to $orderby_param
    if ( isset( $wp_query_var['orderby'] ) ) {
        $orderby_param = $wp_query_var['orderby'];
    } else {
        $orderby_param = 'date';
    }

    if ( is_array( $orderby_param ) ) {
        $orderby_param = json_encode( $orderby_param );
    }

    $sorttype = 'string';

    if ( strpos( $orderby_param, 'meta_value_num') !== false ){
        $sorttype = 'num';
    }

    if ( strpos( $orderby_param, 'meta_value') === 0 ) {
        $orderby_param = $wp_query_var['meta_key'];
    }

    if ( isset( $wp_query_var['search_orderby_title'] ) ) {
        unset( $wp_query_var['search_orderby_title'] );
    }
        
    // Inform the builder if the current query are posts (Divi Dynamic Data to show in the loop layout).
    // Snapshot/restore so we do not leave et_pb_blog_query on the main query for the rest of the request
    // (Theme Builder header/footer CSS can fail to print when this flag lingers through Archive Loop render).
    $had_et_pb_blog_query = ( $wp_query instanceof WP_Query ) && property_exists( $wp_query, 'et_pb_blog_query' );
    $original_et_pb_blog_query = $had_et_pb_blog_query ? $wp_query->et_pb_blog_query : null;
    if ( $wp_query instanceof WP_Query ) {
        $wp_query->et_pb_blog_query = true;
    }


    // === NOW WE QUERY THE POSTS FINALLY :D  ===
    // Query the posts

    if ( in_array('product_variation', $post_type_choose) ) {
        if (!empty($current_product_attributes)) {
            $args['product_attrs'] = $current_product_attributes;
        }
        if ( empty($stock_status) ) {
            $stock_status = '';
        }
        $args['product_attrs'] = $current_product_attributes;
        $args['stock_status'] = $stock_status;

        add_filter('posts_clauses', 'divi_ajax_filter_join_variations_filter', 129, 2);
    }
    
    // Apply WooCommerce default catalog ordering when custom loop is not enabled
    // Only apply if user hasn't manually changed sort order/orderby (still using defaults: date/ASC)
    if ($custom_loop != 'on') {
        // Check if user is using default sort order (date) and orderby (ASC)
        // If they've changed it, respect their choice and don't apply WooCommerce ordering
        $is_using_default_sort = ($sort_order === 'date' || $sort_order === '');
        $is_using_default_order = ($order_asc_desc === 'ASC' || $order_asc_desc === '');
        
        // Only apply WooCommerce ordering if using defaults
        if ($is_using_default_sort && $is_using_default_order) {
            $orderby_value = apply_filters('woocommerce_default_catalog_orderby', get_option('woocommerce_default_catalog_orderby', 'menu_order'));
            
            $orderby_value = is_array($orderby_value) ? $orderby_value : ($orderby_value ? explode('-', $orderby_value) : []);
            $orderby = esc_attr($orderby_value[0]);
            $order = !empty($orderby_value[1]) ? $orderby_value[1] : '';
            if (function_exists('WC')) {
                $orderby_args = WC()
                    ->query
                    ->get_catalog_ordering_args($orderby, $order);
                // Override to ensure menu_order only (not menu_order title)
                if ($orderby === 'menu_order') {
                    $orderby_args['orderby'] = 'menu_order';
                }
            } else {
                $orderby_args = array(
                    'orderby' => $orderby,
                    'order' => $order
                );
            }
            $args = array_merge($args, $orderby_args);
        }
    }
    // send the array 
    $loop_query->args = $args;

    if ( $wp_query instanceof WP_Query ) {
        if ( $had_et_pb_blog_query ) {
            $wp_query->et_pb_blog_query = $original_et_pb_blog_query;
        } elseif ( property_exists( $wp_query, 'et_pb_blog_query' ) ) {
            unset( $wp_query->et_pb_blog_query );
        }
    }
    
    if ($data['call_from'] !== 'server') {
        return new WP_REST_Response($loop_query, 200);
    } else {
        return $loop_query;
    }
}

function divi_ajax_filter_join_variations_filter($clauses, $w_query) {
    global $wpdb; // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Legacy query; TODO: review caching

    $clauses['fields'] = "IFNULL(child_posts.ID, {$wpdb->posts}.ID) ID,
        IF(ISNULL(child_posts.ID), {$wpdb->posts}.post_date, child_posts.post_date) post_date, 
        IF(ISNULL(child_posts.ID), {$wpdb->posts}.post_author, child_posts.post_author) post_author, 
        IF(ISNULL(child_posts.ID), {$wpdb->posts}.post_content, child_posts.post_content) post_content, 
        IF(ISNULL(child_posts.ID), {$wpdb->posts}.post_title, child_posts.post_title) post_title, 
        IF(ISNULL(child_posts.ID), {$wpdb->posts}.post_name, child_posts.post_name) post_name, 
        IF(ISNULL(child_posts.ID), {$wpdb->posts}.post_parent, child_posts.post_parent) post_parent,  
        IF(ISNULL(child_posts.ID), {$wpdb->posts}.guid, child_posts.guid) guid, 
        IF(ISNULL(child_posts.ID), {$wpdb->posts}.menu_order, child_posts.menu_order) menu_order, 
        IF(ISNULL(child_posts.ID), {$wpdb->posts}.post_type, child_posts.post_type) post_type"; 

    if (isset($w_query->query_vars['stock_status']) && $w_query->query_vars['stock_status'] != '') {
        $clauses['fields'] .= ", 
            IF(ISNULL(child_posts.ID), meta_parent.meta_value, meta_child.meta_value) stock_status"; 
    }

    $clauses['join'] .= " 
        LEFT JOIN {$wpdb->posts} AS child_posts 
        ON ({$wpdb->posts}.ID = child_posts.post_parent AND child_posts.post_type = 'product_variation') 
    ";

    if (isset($w_query->query_vars['stock_status']) && $w_query->query_vars['stock_status'] != '') {
        $clauses['join'] .= "
            LEFT JOIN {$wpdb->postmeta} AS meta_parent 
                ON ({$wpdb->posts}.ID = meta_parent.post_id AND meta_parent.meta_key = '_stock_status') 
            LEFT JOIN {$wpdb->postmeta} AS meta_child 
                ON (child_posts.ID = meta_child.post_id AND meta_child.meta_key = '_stock_status')
        ";
        $stock_status_escaped = esc_sql( sanitize_text_field( $w_query->query_vars['stock_status'] ) );
        $clauses['where'] .= " AND IF(ISNULL(child_posts.ID), meta_parent.meta_value, meta_child.meta_value) = '{$stock_status_escaped}'";
    }

    if ( !empty( $w_query->query_vars['post__not_in'] ) ) {
        $ids = array_filter(array_map('intval', $w_query->query_vars['post__not_in']));
        if (!empty($ids)) {
            $clauses['where'] .= " AND child_posts.ID NOT IN (" . implode(',', $ids) . ")";
        }
    }

    if (!empty($w_query->query_vars['product_attrs'])) {
        $product_attrs = $w_query->query_vars['product_attrs'];
        foreach ($product_attrs as $ind => $attr) {
            // Sanitize attribute name
            $attr_name = sanitize_key( $attr['attr_name'] );
            $meta_key = 'attribute_' . esc_sql( $attr_name );
            
            $clauses['join'] .= " 
                LEFT JOIN {$wpdb->postmeta} AS child_meta{$ind} 
                    ON child_meta{$ind}.post_id = child_posts.id AND child_meta{$ind}.meta_key = '{$meta_key}'
            ";

            if ($attr['attr_val'] != '') {
                if (strpos($attr['attr_val'], ',') !== false) {
                    $attr_vals = explode(',', $attr['attr_val']);
                    // Sanitize and escape each value
                    $attr_vals = array_map( 'sanitize_text_field', $attr_vals );
                    $attr_vals = array_map( 'esc_sql', $attr_vals );
                    // Use first value directly since it's already sanitized and escaped
                    $first_val = $attr_vals[0];
                    $values_list = "'" . implode( "','", $attr_vals ) . "'";
                    
                    $clauses['where'] .= "
                        AND IF(ISNULL(child_posts.ID), '{$first_val}', child_meta{$ind}.meta_value) IN ({$values_list})
                    ";
                } else {
                    // Sanitize and escape single value
                    $attr_val = esc_sql( sanitize_text_field( $attr['attr_val'] ) );
                    $clauses['where'] .= "
                        AND IF(ISNULL(child_posts.ID), '{$attr_val}', child_meta{$ind}.meta_value) = '{$attr_val}'
                    ";
                }
            }
        }
    }

    $clauses['groupby'] = "ID";
    $clauses['orderby'] = str_ireplace($wpdb->posts . ".", "", $clauses['orderby']);

    return $clauses;
}

}

if (!function_exists('exclude_taxonomy_query')) {
    function exclude_taxonomy_query($taxonomy_name, $exclude_terms, $use_and_logic = false) {
        $exclude_terms = is_array($exclude_terms) ? $exclude_terms : explode(',', (string) $exclude_terms);
        $exclude_terms = array_values(array_filter(array_map('trim', $exclude_terms)));

        if (empty($taxonomy_name) || 'none' === $taxonomy_name || empty($exclude_terms)) {
            return [];
        }

        $relation = $use_and_logic ? 'AND' : 'OR';
        $tax_query = array('relation' => $relation);

        if ($use_and_logic) {
            foreach ($exclude_terms as $term) {
                $tax_query[] = array(
                    'taxonomy' => $taxonomy_name,
                    'field'    => 'slug',
                    'terms'    => array($term),
                    'operator' => 'NOT IN',
                );
            }
        } else {
            $tax_query[] = array(
                'taxonomy' => $taxonomy_name,
                'field'    => 'slug',
                'terms'    => $exclude_terms,
                'operator' => 'NOT IN',
            );
        }

        return $tax_query;
    }
}

if (!function_exists('divi_ajax_filter_exclude_acf_query')) {
    function divi_ajax_filter_exclude_acf_query($acf_name, $acf_value = '') {
        $meta_query = array();

        if (!function_exists('get_field_object') || empty($acf_name) || 'none' === $acf_name) {
            return $meta_query;
        }

        $acf_field = get_field_object($acf_name);
        if (!$acf_field) {
            return $meta_query;
        }

        $acf_key = $acf_field['name'];
        if (!empty($acf_field['parent'])) {
            $parent_object = get_post($acf_field['parent']);
            if ($parent_object && 'acf-field' === $parent_object->post_type) {
                $acf_parent = get_field_object($parent_object->post_name);
                if ($acf_parent && isset($acf_parent['type']) && 'group' === $acf_parent['type']) {
                    $acf_key = $acf_parent['name'] . '_' . $acf_field['name'];
                }
            }
        }

        if ('' === (string) $acf_value) {
            $meta_query[] = array(
                'key'     => $acf_key,
                'value'   => '',
                'compare' => '=',
            );
            return $meta_query;
        }

        $acf_type = $acf_field['type'] ?? '';
        if ('range' === $acf_type) {
            $range_values = explode(';', (string) $acf_value);
            if (count($range_values) === 1) {
                $meta_query[] = array(
                    'key'     => $acf_key,
                    'value'   => $range_values[0],
                    'type'    => 'NUMERIC',
                    'compare' => '>',
                );
            } else {
                $meta_query[] = array(
                    'key'     => $acf_key,
                    'value'   => $range_values,
                    'compare' => 'NOT BETWEEN',
                    'type'    => 'NUMERIC',
                );
            }
            return $meta_query;
        }

        $values = array_values(array_filter(array_map('trim', explode(',', (string) $acf_value)), static function ($item) {
            return '' !== $item;
        }));
        if (empty($values)) {
            $values = array((string) $acf_value);
        }

        $is_multi = !empty($acf_field['multiple']);
        $is_checkbox_like = in_array($acf_type, array('checkbox', 'radio'), true) || $is_multi;

        if (count($values) > 1) {
            $query_arr = array('relation' => 'AND');
            foreach ($values as $meta_val) {
                if ($is_checkbox_like) {
                    $query_arr[] = array(
                        'key'     => $acf_key,
                        'value'   => '"' . $meta_val . '"',
                        'compare' => 'NOT LIKE',
                    );
                } else {
                    $query_arr[] = array(
                        'key'     => $acf_key,
                        'value'   => $meta_val,
                        'compare' => '!=',
                    );
                }
            }
            $meta_query[] = $query_arr;
            return $meta_query;
        }

        $single_value = $values[0];
        if ($is_checkbox_like) {
            $meta_query[] = array(
                'key'     => $acf_key,
                'value'   => '"' . $single_value . '"',
                'compare' => 'NOT LIKE',
            );
        } else {
            $meta_query[] = array(
                'key'     => $acf_key,
                'value'   => $single_value,
                'compare' => '!=',
            );
        }

        return $meta_query;
    }
}
