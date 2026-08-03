<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'onload_tags_query' ) ) {

function onload_tags_query($post_type_choose, $onload_tags) {

    // if onload_cats is not an array
    if ( !is_array( $onload_tags ) ) {
        $onload_tags_arr = explode(',', $onload_tags);
    } else {
        $onload_tags_arr = $onload_tags;
    }

    $tax_query = array( 'relation' => 'OR' );

    foreach ($post_type_choose as $key => $post_type ) {
          $ending = "_tag";
          $cat_key = $post_type . $ending;

          if ( !isset($_GET['filter'] ) || !isset( $_GET[$cat_key] ) ) {  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
              $tax_query[] = array(
              'taxonomy'  => $cat_key,
              'field'     => 'slug',
              'terms'     => $onload_tags_arr,
              'operator' => 'IN'
              );
          }
      }
    
    return $tax_query;

}

}
