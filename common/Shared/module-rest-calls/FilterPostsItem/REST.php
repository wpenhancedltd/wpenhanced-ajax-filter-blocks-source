<?php

if (!defined('ABSPATH')) {
    exit;
}

require_once DE_DF_PATH . 'includes/restcalls/shared/rest-utilities.php';
require_once DE_DF_PATH . 'includes/dmach-filter-posts-item-helpers.php';

add_action('rest_api_init', function () {
    register_rest_route('divi-ajax-filter/v1', '/get-filter-options', [
        'methods' => 'GET',
        'callback' => 'divi_ajax_filter_get_filter_options',
        'permission_callback' => 'divi_ajax_filter_rest_editor_permission'
    ]);
});

add_action('rest_api_init', function () {
    register_rest_route('divi-ajax-filter/v1', '/get-product-attributes', [
        'methods' => 'GET',
        'callback' => 'divi_ajax_filter_get_filter_product_attribute_options',
        'permission_callback' => 'divi_ajax_filter_rest_editor_permission'
    ]);
});

add_action('rest_api_init', function () {
    register_rest_route('divi-ajax-filter/v1', '/get-filter-chosen', [
        'methods' => 'POST',
        'callback' => 'divi_ajax_filter_get_filter_chosen',
        'permission_callback' => 'divi_ajax_filter_rest_editor_permission'
    ]);
});

if ( ! function_exists( 'divi_ajax_filter_get_filter_chosen' ) ) {

function divi_ajax_filter_get_filter_chosen($data) {

  return \DEAF\Modules\FilterPostsItem\Renderer::getChildrenData($data->get_param('attrs')); 
}

function divi_ajax_filter_get_filter_options($data) {

    $filterOptions = dmach_get_filter_options_for_vb();

    // Directly use json_encode with JSON_UNESCAPED_SLASHES
    return new WP_REST_Response(json_decode(json_encode($filterOptions, JSON_UNESCAPED_SLASHES)), 200);
}

function divi_ajax_filter_get_filter_product_attribute_options($data) {

  $filterOptions = array();

  if ( class_exists('WooCommerce') ){

    $daf_rest_ctx = 'Divi Ajax Filter - Filter Posts Item';
    $filterOptions['none'] = array(
      'label' => de_daf_wpml_register_and_translate(
        $daf_rest_ctx,
        'rest.product_attribute.placeholder',
        'Please select an Product Attribute'
      ),
    );

    $attribute_taxonomies = wc_get_attribute_taxonomies();

    if ( !empty($attribute_taxonomies) ){
      foreach ( $attribute_taxonomies as $tax ){
        $attr_slug = sanitize_key( $tax->attribute_name );
        $filterOptions[$tax->attribute_name] = array(
          'label' => de_daf_wpml_register_and_translate(
            $daf_rest_ctx,
            'rest.product_attribute.' . $attr_slug,
            $tax->attribute_label
          ),
        );
      }
    }

  }

  // Directly use json_encode with JSON_UNESCAPED_SLASHES
  return new WP_REST_Response(json_decode(json_encode($filterOptions, JSON_UNESCAPED_SLASHES)), 200);

}

}

