<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

require_once DIVI_AJAX_FILTER_PATH . 'includes/restcalls/shared/rest-utilities.php';

if ( ! function_exists( 'divi_ajax_filter_get_products' ) ) {

// create rest end point to get the post title from the first post
add_action( 'rest_api_init', function () {
    if ( ! defined( 'DIVI_MACHINE_REST_NAMESPACE' ) ) {
        define( 'DIVI_MACHINE_REST_NAMESPACE', 'divi-machine/v1' );
    }

    $args = array(
        'methods'             => 'GET',
        'callback'            => 'divi_ajax_filter_get_products',
        'permission_callback' => 'daf_rest_editor_permission',
    );

    register_rest_route( 'divi-ajax-filter/v1', '/get-products', $args );
    register_rest_route( DIVI_MACHINE_REST_NAMESPACE, '/get-products', $args );
} );

function divi_ajax_filter_get_products( $data ) {

  
  $products = array();

  $args = array(
    'post_type' => 'product',
    'posts_per_page' => -1,
  );

  $query = new WP_Query( $args );

  if ( $query->have_posts() ) {
    while ( $query->have_posts() ) {
      $query->the_post();
      // get post slug
      $post_id = $query->post->ID;
      $post_title = $query->post->post_title;

      
      $products[] = array(
        'label' => $post_title,
        'value' => $post_id,
      );
    }
  }

  wp_reset_postdata();


  // return 

  return new WP_REST_Response($products, 200); // Ensure a proper REST response
}

}
