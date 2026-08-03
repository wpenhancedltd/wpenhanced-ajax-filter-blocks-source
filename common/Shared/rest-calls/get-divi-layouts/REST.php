<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'divi_ajax_filter_get_divi_layouts' ) ) {

// create rest end point to get the post title from the first post
add_action( 'rest_api_init', function () {
    if ( ! defined( 'DIVI_MACHINE_REST_NAMESPACE' ) ) {
        define( 'DIVI_MACHINE_REST_NAMESPACE', 'divi-machine/v1' );
    }

    $args = array(
        'methods'             => 'GET',
        'callback'            => 'divi_ajax_filter_get_divi_layouts',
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
    );

    register_rest_route( 'divi-ajax-filter/v1', '/get-divi-layouts', $args );
    register_rest_route( DIVI_MACHINE_REST_NAMESPACE, '/get-divi-layouts', $args );
} );

function divi_ajax_filter_get_divi_layouts( $data ) {

  
  $divi_layout_options = array();

  $layout_query = array(
    'post_type'=>'et_pb_layout'
    , 'posts_per_page'=>-1
    , 'meta_query' => array(
        array(
            'key' => '_et_pb_predefined_layout',
            'compare' => 'NOT EXISTS',
        ),
    )
  );

  $divi_layout_options['none'] = array('label' => 'None');
  if ($layouts = get_posts($layout_query)) {
    foreach ($layouts as $layout) {
      $divi_layout_options[$layout->ID] = array('label' => $layout->post_title);
    }
  }


  // return 

  return new WP_REST_Response($divi_layout_options, 200); // Ensure a proper REST response
}

}
