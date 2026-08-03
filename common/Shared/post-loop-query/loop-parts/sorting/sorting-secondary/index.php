<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

require_once dirname( __DIR__, 2 ) . '/daf-field-compat.php';

if ( ! function_exists( 'sorting_secondary' ) ) {

function sorting_secondary($sort_order, $sec_sort_order, $sec_acf_date_picker_field, $sec_acf_sort_field, $sec_acf_sort_type, $sec_order_asc_desc, $args, $meta_query, $post_display_type, $secondary_custom_field_meta_key = '', $secondary_custom_field_sort_type = 'string') {

  if ( ( $sort_order == 'acf_date_picker' || $sort_order == 'acf_field' ) && ( $sec_sort_order == 'acf_date_picker' || $sec_sort_order == 'acf_field' ) ) {
    if ( !isset($args['meta_type']) ) {
      $args['meta_type'] = 'CHAR';
    }
    $meta_query[ $args['meta_key'] . '_clause' ] = array(
      'key'	=> $args['meta_key'],
      'compare'	=> 'EXISTS',
      'type'		=> $args['meta_type']
    );
    $args['orderby']	= array( $args['meta_key'] . '_clause' => $order_asc_desc );
    unset( $args['meta_key'] );
    unset( $args['meta_type']);
  }

  // Secondary Setting
  if ($sec_sort_order == 'acf_date_picker') {

    $sec_acf_get = daf_loop_get_field_object( $sec_acf_date_picker_field );
    if ( empty( $sec_acf_get ) || ! is_array( $sec_acf_get ) || empty( $sec_acf_get['name'] ) ) {
      return $args;
    }
    $field_orderby = 'meta_value_num';
    $meta_type = 'DATE';

    if ( $sort_order == 'acf_date_picker' && $sec_sort_order == 'acf_date_picker' ) { 
						 
      // set orderby to meta_value 
      $args['orderby'] = 'meta_value'; 
      $args['meta_key'] = $sec_acf_get['name']; 
      $args['order'] = $order_asc_desc; 
       
    } else if ( $sort_order == 'acf_date_picker' || $sort_order == 'acf_field' ) { 
       
      if ($sec_acf_get['type'] == 'date_time_picker') { 
        $meta_query[ $sec_acf_get['name'] . '_clause' ] = array( 
          'key'	=> $sec_acf_get['name'], 
          'compare'	=> 'EXISTS', 
          'type'		=> 'DATETIME' 
        ); 
      } else { 
        $meta_query[ $sec_acf_get['name'] . '_clause' ] = array( 
          'key'	=> $sec_acf_get['name'], 
          'compare'	=> 'EXISTS' 
        ); 
      } 
       
      $args['orderby'][$sec_acf_get['name'] . '_clause']	= $sec_order_asc_desc; 
    } else {
      if ($sec_acf_get['type'] == 'date_time_picker') {
        $args['orderby']['meta_value'] = $sec_order_asc_desc;
        $args['meta_type'] = 'DATETIME';
      } else if ( $sec_acf_get['type'] == 'date_picker' ) {
        $args['orderby']['meta_value_num'] = $sec_order_asc_desc;
      } else {
        $args['orderby']['meta_value'] = $sec_order_asc_desc;
      }
      
      $args['meta_key'] = $sec_acf_get['name'];
    }
    //$args['order'] = $order_asc_desc;

  } else if ( $sec_sort_order == "acf_field") {

    $sec_acf_get = daf_loop_get_field_object( $sec_acf_sort_field );
    if ( empty( $sec_acf_get ) || ! is_array( $sec_acf_get ) || empty( $sec_acf_get['name'] ) ) {
      return $args;
    }

    if ( $sort_order == 'acf_date_picker' || $sort_order == 'acf_field' ) {
      if ($sec_acf_sort_type == 'string') {
        $meta_query[ $sec_acf_get['name'] . '_clause' ] = array(
          'key'	=> $sec_acf_get['name'],
          'compare'	=> 'EXISTS'
        );
      } else {
        $meta_query[ $sec_acf_get['name'] . '_clause' ] = array(
          'key'	=> $sec_acf_get['name'],
          'compare'	=> 'EXISTS',
          'type'		=> 'NUMERIC'
        );
      }
      
      $args['orderby'][$sec_acf_get['name'] . '_clause']	= $sec_order_asc_desc;
    } else {
      if ( $sec_acf_sort_type == 'string' ) {
        $args['orderby']['meta_value'] = $sec_order_asc_desc;
      } else if ( $sec_acf_sort_type == 'numeric') {
        $args['orderby']['meta_value_num'] = $sec_order_asc_desc;
        //$args['orderby'] = 'meta_value_num';
      }

      $args['meta_key'] = $sec_acf_get['name'];
    }
  } else if ( $sec_sort_order == 'custom_field' && !empty($secondary_custom_field_meta_key) ) {

    $secondary_custom_field_meta_key = urldecode($secondary_custom_field_meta_key);
    $secondary_custom_field_sort_type = urldecode($secondary_custom_field_sort_type);

    if ( $sort_order == 'acf_date_picker' || $sort_order == 'acf_field' || $sort_order == 'custom_field' ) {
      if ($secondary_custom_field_sort_type == 'string') {
        $meta_query[ $secondary_custom_field_meta_key . '_clause' ] = array(
          'key'	=> sanitize_key($secondary_custom_field_meta_key),
          'compare'	=> 'EXISTS'
        );
      } else {
        $meta_query[ $secondary_custom_field_meta_key . '_clause' ] = array(
          'key'	=> sanitize_key($secondary_custom_field_meta_key),
          'compare'	=> 'EXISTS',
          'type'		=> 'NUMERIC'
        );
      }
      
      $args['orderby'][$secondary_custom_field_meta_key . '_clause']	= $sec_order_asc_desc;
    } else {
      if ( $secondary_custom_field_sort_type == 'string' ) {
        $args['orderby']['meta_value'] = $sec_order_asc_desc;
      } else if ( $secondary_custom_field_sort_type == 'numeric') {
        $args['orderby']['meta_value_num'] = $sec_order_asc_desc;
      }

      $args['meta_key'] = sanitize_key($secondary_custom_field_meta_key);
    }
  } else if ( $sec_sort_order != '' && $sec_sort_order != 'none' ) {

    if ($post_display_type == "wishlist") {
    } else {
      // Same orderby key as primary: do not overwrite primary direction with secondaryOrderBy.
      if ( (string) $sec_sort_order !== (string) $sort_order ) {
        if ( ! isset( $args['orderby'] ) || ! is_array( $args['orderby'] ) ) {
          $args['orderby'] = array();
        }
        if ( $sec_sort_order !== '' ) {
          $args['orderby'][ $sec_sort_order ] = $sec_order_asc_desc;
        } else {
          $args['order']   = $sec_order_asc_desc;
          $args['orderby'] = $sec_sort_order;
        }
      }
    }
  }
  if ( !empty( $meta_query ) ) {
    $args['meta_query'] = $meta_query;
  }

  return ($args);
    
}

}

