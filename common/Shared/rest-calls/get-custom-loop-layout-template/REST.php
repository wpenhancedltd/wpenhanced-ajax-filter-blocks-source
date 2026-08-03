<?php

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}
require_once DE_DF_PATH . 'includes/restcalls/shared/rest-utilities.php';
require_once DE_DF_PATH . 'common/Shared/helpers/divi-blocks-renderer.php';

if ( ! function_exists( 'divi_ajax_filter_get_custom_loop_layout' ) ) {

// create rest endpoint to get the custom loop layout for posts
add_action( 'rest_api_init', function () {
    if ( ! defined( 'DIVI_MACHINE_REST_NAMESPACE' ) ) {
        define( 'DIVI_MACHINE_REST_NAMESPACE', 'divi-machine/v1' );
    }
    $args = array(
        'methods'             => 'POST',
        'callback'            => 'divi_ajax_filter_get_custom_loop_layout',
        'permission_callback' => 'daf_rest_editor_permission',
    );
    register_rest_route( 'divi-ajax-filter/v1', '/get-custom-loop-layout', $args );
    register_rest_route( DIVI_MACHINE_REST_NAMESPACE, '/get-custom-loop-layout', $args );
} );

function divi_ajax_filter_get_custom_loop_layout( $data ) {
  $postQuery = $data->get_param('postQuery');
  $loopLayout = $data->get_param('loopLayout');
  $noResultsText = $data->get_param('noResultsText');
  $noResultsLayout = $data->get_param('noResultsLayout');
  $posts = false;
  $output = '';
  $styles_output = '';

  ob_start();

  $the_query = new WP_Query($postQuery['args']);
    
  if ($the_query->have_posts()) {
    if($loopLayout !== 'none') {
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

      $loop_layout_content_id = $loopLayout;
      $rendered = daf_render_custom_loop_layout_vb_item( $loop_layout_content_id, $current_post_id );
      if ( ! empty( $rendered['html'] ) ) {
        echo wp_kses_post( $rendered['html'] );
      }
      if ( ! empty( $rendered['styles'] ) ) {
        $styles_output .= $rendered['styles'];
      }
      ?>
        </li>
      <?php

    }
    } else {
      echo "No layout has been selected.";
    }
    $posts=true;
  } else {
    $posts=false;
    if( $noResultsLayout !== 'none') {
        $rendered = daf_render_custom_loop_layout_vb_item( $noResultsLayout, 0 );
        if ( ! empty( $rendered['html'] ) ) {
          echo wp_kses_post( $rendered['html'] );
        }
        if ( ! empty( $rendered['styles'] ) ) {
          $styles_output .= $rendered['styles'];
        }
    } else {
        echo '<div class="divi-filter-loop-container default-layout">
                    <div class="no-results-layout no-results-text">
                    '.wp_kses_post($noResultsText).'
                    </div>
                </div>';
    }
  }

  wp_reset_postdata();
  
      
  $output = ob_get_clean();

  return new WP_REST_Response(
    array(
      'html'   => $output,
      'posts'  => $posts,
      'styles' => $styles_output,
    ),
    200
  );
}

}
