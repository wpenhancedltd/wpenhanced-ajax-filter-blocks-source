<?php

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

require_once DIVI_AJAX_FILTER_PATH . 'includes/restcalls/shared/rest-utilities.php';

if ( ! function_exists( 'divi_ajax_filter_get_loop_shortcode_template' ) ) {

// create rest endpoint to get the custom loop layout for posts
add_action( 'rest_api_init', function () {
  if ( ! defined( 'DIVI_MACHINE_REST_NAMESPACE' ) ) {
    define( 'DIVI_MACHINE_REST_NAMESPACE', 'divi-machine/v1' );
  }
  $args = array(
    'methods'             => 'POST',
    'callback'            => 'divi_ajax_filter_get_loop_shortcode_template',
    'permission_callback' => 'daf_rest_editor_permission',
  );
  register_rest_route( 'divi-ajax-filter/v1', '/get-loop-shortcode-template', $args );
  register_rest_route( DIVI_MACHINE_REST_NAMESPACE, '/get-loop-shortcode-template', $args );
} );

function divi_ajax_filter_get_loop_shortcode_template( $data ) {
  $shortcodeName = $data->get_param('shortcodeName');
  $postQuery = $data->get_param('postQuery');
  $output = '';

  ob_start();

  $the_query = new WP_Query($postQuery['args']);
    
  if ($the_query->have_posts()) {
    while ($the_query->have_posts()) {
      $the_query->the_post();
      $current_post_id = get_the_ID();
      $current_post_type = get_post_type( $current_post_id );
      
      // Get terms for filtering classes
      $terms = wp_get_object_terms( $current_post_id, get_object_taxonomies( $current_post_type ) );
      $terms_array = array();
      if ( ! empty( $terms ) && ! is_wp_error( $terms ) ) {
        foreach ( $terms as $term_obj ) {
          $terms_array[] = $term_obj->taxonomy . '-' . $term_obj->slug;
        }
      }
      $terms_string = implode( " ", $terms_array );

      ?>
        <li class="grid-col dmach-grid-item <?php echo esc_attr( $terms_string ); ?> post_id_<?php echo esc_attr( $current_post_id ); ?>" data-id="<?php echo esc_attr( $current_post_id ); ?>" data-posttype="<?php echo esc_attr( $current_post_type ); ?>">
      <?php 
        echo display_loop_shortcode($shortcodeName); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
      ?>
        </li>
      <?php
    }
  }

  wp_reset_postdata();
  
      
  $output = ob_get_clean(); 

  return new WP_REST_Response(array('html' => $output), 200);
}

}
