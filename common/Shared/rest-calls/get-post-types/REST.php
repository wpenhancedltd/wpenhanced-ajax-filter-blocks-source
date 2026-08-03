<?php

if (!defined('ABSPATH')) {
    exit;
}

if ( ! function_exists( 'divi_ajax_filter_get_post_types' ) ) {

add_action('rest_api_init', function () {
    if ( ! defined( 'DIVI_MACHINE_REST_NAMESPACE' ) ) {
        define( 'DIVI_MACHINE_REST_NAMESPACE', 'divi-machine/v1' );
    }

    $get_post_types_args = [
        'methods'             => 'GET',
        'callback'            => 'divi_ajax_filter_get_post_types',
        'permission_callback' => function () {
            // Allow logged-in users (needed for visual builder)
            // Also allow if in visual builder context or if user can edit
            return is_user_logged_in() || ( defined( 'ET_BUILDER_PLUGIN_ACTIVE' ) && ET_BUILDER_PLUGIN_ACTIVE ) || current_user_can( 'edit_posts' );
        },
    ];

    register_rest_route( 'divi-ajax-filter/v1', '/get-post-types', $get_post_types_args );
    register_rest_route( DIVI_MACHINE_REST_NAMESPACE, '/get-post-types', $get_post_types_args );

    // Endpoint to get taxonomies for a specific post type
    $get_taxonomy_args = array(
        'methods'             => 'GET',
        'callback'            => 'divi_ajax_filter_get_taxonomies_by_post_type',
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
        'args'                => array(
            'post_type' => array(
                'required' => true,
                'type'     => 'string',
            ),
        ),
    );

    register_rest_route( 'divi-ajax-filter/v1', '/get-taxonomy', $get_taxonomy_args );
    register_rest_route( DIVI_MACHINE_REST_NAMESPACE, '/get-taxonomy', $get_taxonomy_args );
});

function divi_ajax_filter_get_post_types($data) {
    $args = [
        'public' => true,
        '_builtin' => false,
    ];

    // get param "type"
    $type = $data->get_param('type');
    $post_params = $data->get_param('postParams');

    $custom_post_types = get_post_types($args, 'objects');

    $post_types = [];

    if ($type === 'select') {

        $post_types['post'] = ['label' => 'Posts'];

        foreach ($custom_post_types as $post_type) {
            if($key === 'dmach_tax' || $key === 'dmach_post'){
              continue;  
            }
            $post_types[$post_type->name] = array('label' => $post_type->labels->singular_name);
        }

    } else {


        foreach ($custom_post_types as $key=>$post_type) {
            if($key === 'dmach_tax' || $key === 'dmach_post'){
              continue;  
            }
            $post_types[] = [
                'label' => $post_type->labels->singular_name,
                'value' => $post_type->name,
            ];
        }
    
        $include_builtin_types = ['post']; // Add other built-in types if needed.
        foreach ($include_builtin_types as $builtin_type) {
            $post_type_obj = get_post_type_object($builtin_type);
            if ($post_type_obj && $post_type_obj->public) {
                $post_types[] = [
                    'label' => $post_type_obj->labels->singular_name,
                    'value' => $post_type_obj->name,
                ];
            }
        }
        if (class_exists('WooCommerce')) {
            if ($post_params == 'post_item') {
                $post_types[] = [
                    'label' => esc_html__('Product Variation', 'divi-ajax-filter'),
                    'value' => 'product_variation',
                ];
            } else {
                $post_types[] = [
                    'label' => esc_html__('Variable Products as Single Products', 'divi-ajax-filter'),
                    'value' => 'product_variation',
                ];
            }
        }

        $post_types[] = [
            'label' => 'Auto Detect',
            'value' => 'auto-detect',
        ];
    
        usort($post_types, function($a, $b) {
            return strcmp($a['label'], $b['label']);
        });

    }

    return new WP_REST_Response($post_types, 200);
}

/**
 * Callback function to get taxonomies for a specific post type.
 *
 * @param WP_REST_Request $request The REST API request.
 *
 * @return WP_REST_Response List of taxonomies for the specified post type.
 */
function divi_ajax_filter_get_taxonomies_by_post_type(WP_REST_Request $request) {
    $post_type_param = $request->get_param('post_type');

    if (empty($post_type_param)) {
        return new WP_Error('invalid_post_type', __('Post type is required.', 'divi-ajax-filter'), array('status' => 400));
    }

    // Handle multiple post types via comma-separated string
    $post_types = explode(',', $post_type_param);
    $taxonomies[] = [
        'label' => esc_html__('Select Taxonomy', 'divi-ajax-filter'),
        'name' => 'none'
    ];
    $response = [];

    foreach ($post_types as $post_type) {
        $type_taxonomies = get_object_taxonomies($post_type, 'objects');

        foreach ($type_taxonomies as $taxonomy) {
            $key = $post_type . '|' . $taxonomy->name;
            if (!isset($taxonomies[$key])) {
                $taxonomies[$key] = [
                    'name'  => $taxonomy->name,
                    'label' => ucfirst($post_type) . ' - ' . $taxonomy->label,
                ];
            }
        }
    }

    return rest_ensure_response(array_values($taxonomies));
}

}
