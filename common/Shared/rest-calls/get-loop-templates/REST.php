<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'divi_ajax_filter_get_post_loop_templates' ) ) {

// create rest end point to get the post title from the first post
add_action( 'rest_api_init', function () {
    if ( ! defined( 'DIVI_MACHINE_REST_NAMESPACE' ) ) {
        define( 'DIVI_MACHINE_REST_NAMESPACE', 'divi-machine/v1' );
    }
    $args = array(
        'methods' => 'GET',
        'callback' => 'divi_ajax_filter_get_post_loop_templates',
        'permission_callback' => function($request) {
            // WordPress REST API automatically authenticates via cookies
            // Ensure we check the user after WordPress has processed authentication
            // Get the current user - WordPress will have authenticated from cookies if present
            $user_id = get_current_user_id();
            
            // If user is authenticated (has valid user ID from cookies)
            if ($user_id > 0) {
                // Check user capabilities
                $user = wp_get_current_user();
                if ($user && ($user->has_cap('edit_posts') || $user->has_cap('manage_options'))) {
                    return true;
                }
            }
            
            // Fallback: Verify nonce if provided (for cases where cookies might not work)
            $nonce = $request->get_header('X-WP-Nonce');
            if ($nonce && wp_verify_nonce($nonce, 'wp_rest')) {
                // Nonce is valid, check user capabilities again
                if (current_user_can('edit_posts') || current_user_can('manage_options')) {
                    return true;
                }
            }
            
            return false;
        },
    );
    register_rest_route( 'divi-ajax-filter/v1', '/get-loop-templates', $args );
    register_rest_route( DIVI_MACHINE_REST_NAMESPACE, '/get-loop-templates', $args );
} );

function divi_ajax_filter_get_post_loop_templates( $data ) {

  
  $loop_template_options = array();

  $loop_template_options['divi-blog'] = array('label' => 'Divi Blog Style');
  $loop_template_options['minimal-list'] = array('label' => 'Minimal List');
  $loop_template_options['image-background'] = array('label' => 'Background Image');
  if ( class_exists( 'WooCommerce' ) ) {
    $loop_template_options['product-default'] = array('label' => 'Divi Shop Style');
  }
  $loop_template_options['custom-template'] = array('label' => 'Custom Template (Advanced Users or Developers)');

  // return 

  return new WP_REST_Response($loop_template_options, 200); // Ensure a proper REST response
}

}
