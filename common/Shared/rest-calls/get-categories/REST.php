<?php

if (!defined('ABSPATH')) {
    exit;
}

if ( ! function_exists( 'divi_ajax_filter_get_categories' ) ) {

add_action('rest_api_init', function () {
    if ( ! defined( 'DIVI_MACHINE_REST_NAMESPACE' ) ) {
        define( 'DIVI_MACHINE_REST_NAMESPACE', 'divi-machine/v1' );
    }

    $args = [
        'methods'             => 'GET',
        'callback'            => 'divi_ajax_filter_get_categories',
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

    register_rest_route( 'divi-ajax-filter/v1', '/get-categories', $args );
    // Divi Machine Visual Builder uses divi-machine/v1 (same handlers as Ajax Filter).
    register_rest_route( DIVI_MACHINE_REST_NAMESPACE, '/get-categories', $args );
});

function divi_ajax_filter_get_categories($data) {

    $registered_post_types = get_post_types([
        'public' => true,
        '_builtin' => false,
    ], 'names');

    $registered_post_types = is_array($registered_post_types) ? $registered_post_types : [];

    // Add built-in types like 'post' or 'page' if needed
    $registered_post_types = array_merge(['post', 'page'], $registered_post_types);

    $registered_post_types = array_combine($registered_post_types, $registered_post_types);

    $categories = [];

    $componentType = $data->get_param('componentType');

    foreach ($registered_post_types as $key => $post_type ) {
        if($key === 'dmach_tax' || $key === 'dmach_post'){
              continue;  
        }
        $post_taxonomies = get_object_taxonomies( $key, 'objects' );

        foreach( $post_taxonomies as $tax_key => $tax_obj ) {

            // if the slug has "cateory" in it, add to the list
            if ((strpos($tax_key, 'category') !== false) || (strpos($tax_key, 'product_cat') !== false)){

                // get all the terms for this taxonomy
                $terms = get_terms( array(
                    'taxonomy' => $tax_key,
                    'hide_empty' => false,
                ) );

                // add the terms to the categories array
                foreach ($terms as $term) {
                    $category_slug = $term->slug;
                    if ($tax_key == 'product_cat') {
                        $full_label = $term->name;
                        if ($term->parent) {
                            $parent_term = get_term($term->parent, $tax_key);
                            if (!is_wp_error($parent_term) && $parent_term) {
                                $full_label = $parent_term->name . ' - ' . $term->name;
                            }
                        }

                        $prefix = ($tax_key == 'product_cat') ? 'Product Category' : $tax_obj->labels->singular_name;

                        $categories[] = [
                            'label' => $prefix . ' - ' . $full_label,
                            'value' => $category_slug,
                            'taxonomy' => $tax_key,
                            'object_type' => array_values($tax_obj->object_type),
                        ];
                    } else {
                        $categories[] = [
                            'label' => $tax_obj->labels->singular_name . ' - ' . $term->name,
                            'value' => $category_slug,
                            'taxonomy' => $tax_key,
                            'object_type' =>  array_values($tax_obj->object_type),
                        ];
                    }
                }
            }
        }
      
    }
    
    usort($categories, function($a, $b) {
        return strcmp($a['label'], $b['label']);
    });

    return new WP_REST_Response($categories, 200);
}

}
