<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

require_once DIVI_AJAX_FILTER_PATH . 'includes/restcalls/shared/rest-utilities.php';

// create rest end point to get the post title from the first post
add_action( 'rest_api_init', function () {
    register_rest_route( 'divi-ajax-filter/v1', '/post-title', array(
        'methods' => 'GET',
        'callback' => 'divi_ajax_filter_get_post_title',
        'permission_callback' => 'divi_ajax_filter_rest_editor_permission'
    ) );
} );

if ( ! function_exists( 'divi_ajax_filter_get_post_title' ) ) {

function divi_ajax_filter_get_post_title( $data ) {

  $post_id = $data->get_param('postId');

  // get current post title
  $post_title = get_the_title($post_id);

  // if no post title, get the first post title
  if (empty($post_title)) {
    
    $args = array(
      'post_type' => 'post',
      'posts_per_page' => 1,
    );

    $query = new WP_Query( $args );
    $post_title = '';

    if ( $query->have_posts() ) {
      $query->the_post();
      $post_title = get_the_title();
    }

    wp_reset_postdata();

  }

  return new WP_REST_Response($post_title, 200); // Ensure a proper REST response
}

}

