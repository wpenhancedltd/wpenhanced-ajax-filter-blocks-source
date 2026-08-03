<?php

if (!defined('ABSPATH')) {
    exit;
}

if ( ! function_exists( 'divi_ajax_filter_get_taxonomies' ) ) {

add_action('rest_api_init', function () {
    if ( ! defined( 'DIVI_MACHINE_REST_NAMESPACE' ) ) {
        define( 'DIVI_MACHINE_REST_NAMESPACE', 'divi-machine/v1' );
    }

    $args = [
        'methods'             => 'GET',
        'callback'            => 'divi_ajax_filter_get_taxonomies',
        'permission_callback' => function ( $request ) {
            // WordPress REST API automatically authenticates via cookies
            // Ensure we check the user after WordPress has processed authentication
            // Get the current user - WordPress will have authenticated from cookies if present
            $user_id = get_current_user_id();

            // If user is authenticated (has valid user ID from cookies)
            if ( $user_id > 0 ) {
                // Check user capabilities
                $user = wp_get_current_user();
                if ( $user && ( $user->has_cap( 'edit_posts' ) || $user->has_cap( 'manage_options' ) ) ) {
                    return true;
                }
            }

            // Fallback: Verify nonce if provided (for cases where cookies might not work)
            $nonce = $request->get_header( 'X-WP-Nonce' );
            if ( $nonce && wp_verify_nonce( $nonce, 'wp_rest' ) ) {
                // Nonce is valid, check user capabilities again
                if ( current_user_can( 'edit_posts' ) || current_user_can( 'manage_options' ) ) {
                    return true;
                }
            }

            return false;
        },
    ];

    register_rest_route( 'divi-ajax-filter/v1', '/get-taxonomies', $args );
    register_rest_route( DIVI_MACHINE_REST_NAMESPACE, '/get-taxonomies', $args );
});

function divi_ajax_filter_get_taxonomies($data) {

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
            $taxonomies[$taxonomy_slug] = [
                'label' => $post_type . ' - ' . $tax_obj->labels->singular_name,
                'value' => $taxonomy_slug,
                'object_type' => array_values($tax_obj->object_type),
            ];
        }

    }
    uksort($taxonomies, function($a, $b) {
        return strcmp($a, $b);
    });
    $taxonomies = ['none' => [
        'label' => 'Select Taxonomy',
        'value' => 'none'
    ]] + $taxonomies;

    return new WP_REST_Response($taxonomies, 200);
}

}
