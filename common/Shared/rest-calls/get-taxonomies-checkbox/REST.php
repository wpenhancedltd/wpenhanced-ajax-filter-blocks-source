<?php

if (!defined('ABSPATH')) {
    exit;
}

require_once DIVI_AJAX_FILTER_PATH . 'includes/restcalls/shared/rest-utilities.php';

if ( ! function_exists( 'divi_ajax_filter_get_taxonomies_checkbox' ) ) {

add_action('rest_api_init', function () {
    if ( ! defined( 'DIVI_MACHINE_REST_NAMESPACE' ) ) {
        define( 'DIVI_MACHINE_REST_NAMESPACE', 'divi-machine/v1' );
    }

    $args = [
        'methods'             => 'GET',
        'callback'            => 'divi_ajax_filter_get_taxonomies_checkbox',
        'permission_callback' => 'daf_rest_editor_permission',
    ];

    register_rest_route( 'divi-ajax-filter/v1', '/get-taxonomies-checkbox', $args );
    register_rest_route( DIVI_MACHINE_REST_NAMESPACE, '/get-taxonomies-checkbox', $args );
});

function divi_ajax_filter_get_taxonomies_checkbox($data) {

    $registered_post_types = get_post_types([
        'public' => true,
        '_builtin' => false,
    ], 'names');

    $registered_post_types = is_array($registered_post_types) ? $registered_post_types : [];

    // Add built-in types like 'post' or 'page' if needed
    $registered_post_types = array_merge(['post', 'page'], $registered_post_types);

    $registered_post_types = array_combine($registered_post_types, $registered_post_types);

    $taxonomies = [];

    $componentType = $data->get_param('componentType');

    foreach ($registered_post_types as $key => $post_type ) {
        
        $post_taxonomies = get_object_taxonomies( $key, 'objects' );

        foreach( $post_taxonomies as $tax_key => $tax_obj ) {
            $taxonomy_slug = $tax_obj->name;
            $taxonomies[] = [
                'label' => $post_type . ' - ' . $tax_obj->labels->singular_name,
                'value' => $taxonomy_slug,
                'object_type' => array_values($tax_obj->object_type),
            ];
        }
      
    }

        $taxonomies[] = [
            'label' => 'Select Taxonomy',
            'value' => 'none',
        ];
        
        usort($taxonomies, function($a, $b) {
            return strcmp($a['label'], $b['label']);
        });

    return new WP_REST_Response($taxonomies, 200);
}

}
