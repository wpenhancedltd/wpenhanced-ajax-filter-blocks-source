<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'include_related_post_query' ) ) {

function include_related_post_query($post, $args, $related_exclude_cats, $related_exclude_tags, $post_type_choose, $related_content, $acf_name_related, $specific_post_objects, $tax_name_related, $related_acf_field, $acf_name, $acf_value, $show_current_post, $post_id, $related_content_categories) {
    
    $tax_array = array();
    $related_exclude_cats_arr = $related_exclude_cats;
    $related_exclude_tags_arr = $related_exclude_tags;

    // if we are on the single page, then we need to get the related posts
    if (isset($post->ID)) {
      
      // if we have cpt post
      if ( in_array( "post", $post_type_choose ) ) {
        
        $related_cpt_post = divi_ajax_filter_related_cpt_post($post, $args, $related_exclude_cats_arr, $related_exclude_tags_arr, $post_type_choose, $related_content, $acf_name_related, $specific_post_objects, $tax_name_related, $related_acf_field, $post_id, $related_content_categories);
        $args = array_merge($args, $related_cpt_post);

        
      } else {

        $realted_cpt_all = divi_ajax_filter_related_cpt_all($post, $args, $related_exclude_cats_arr, $related_exclude_tags_arr, $post_type_choose, $related_content, $acf_name_related, $specific_post_objects, $tax_name_related, $related_acf_field, $post_id, $related_content_categories);
        $args = array_merge($args, $realted_cpt_all);

      }

    } 

    $meta_query = array();
    
    if ($acf_name != "none") {
      $args['meta_query'][] = apply_filters(
        'divi_ajax_filter_al_related_post_include_acf_meta_query',
        isset($args['meta_query']) ? $args['meta_query'] : array(),
        $acf_name,
        $acf_value
      );
    }


    if ($show_current_post == "off" && isset($post->ID)) {
      $args['post__not_in'] = array($post->ID);
      if ( !empty( $args['post__in'] ) ) {
        if ( in_array( $post->ID, $args['post__in'] ) ) {
          $args['post__in'] = array_diff( $args['post__in'], array( $post->ID ) );
          unset( $args['post__not_in'] );
        } else {
          $post_exclude[] = $post->ID;
        }
      } else {
        $post_exclude[] = $post->ID;
      }
    }


    return $args;
}

}

