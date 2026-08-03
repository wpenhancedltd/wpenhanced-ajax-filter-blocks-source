<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

require_once dirname( __DIR__, 2 ) . '/daf-field-compat.php';

if ( ! function_exists( 'daf_include_acf_query' ) ) {

function daf_include_acf_query( $acf_name, $acf_value ) {

  $meta_query = array();
  
  // If ACF is NOT empty
  if ($acf_value != "") {
    
    $acf_name_get = daf_loop_get_field_object( $acf_name );
    if ( empty( $acf_name_get ) || ! is_array( $acf_name_get ) || empty( $acf_name_get['name'] ) ) {
      return $meta_query;
    }
    $parent_object = get_post( $acf_name_get['parent'] ?? 0 );
    $acf_name_arg = $acf_name_get['name'];
    
    if ( $parent_object && $parent_object->post_type == 'acf-field' ) {
      $acf_parent = daf_loop_get_field_object( $parent_object->post_name );
      if ( ! empty( $acf_parent ) && is_array( $acf_parent ) && ( $acf_parent['type'] ?? '' ) === 'group' && ! empty( $acf_parent['name'] ) ) {
        $acf_name_arg = $acf_parent['name'] . '_' . $acf_name_get['name'];
      }
    }

    if ($acf_name_get['type'] == "radio" || $acf_name_get['type'] == "checkbox") {
      $val_array = explode(',', $acf_value);
      if ( is_array( $val_array ) && count( $val_array ) > 1 ){
          $query_arr = array( 'relation' => 'OR' );
          foreach ( $val_array as $meta_val ) {
            if ( isset( $acf_name_get['multiple'] ) && $acf_name_get['multiple'] == 1 ) {
              $query_arr[] = array(
                  'key'       => $acf_name_arg,
                  'value'     => '"' . $meta_val . '"',
                  'compare'   => 'LIKE',
              );
            }else{
              if ( $acf_name_get['type'] == "checkbox" )  {
                $query_arr[] = array(
                  'key'       => $acf_name_arg,
                  'value'     => '"' . $meta_val . '"',
                  'compare'   => 'LIKE',
                );
              }else{
                $query_arr[] = array(
                  'key'       => $acf_name_arg,
                  'value'     => $meta_val,
                );
              }

            }
          }
          $meta_query[] = $query_arr;
      }else{
          if ( isset( $acf_name_get['multiple'] ) && $acf_name_get['multiple'] == 1 ) {
            $meta_query[] = array(
                'key' => $acf_name_arg,
                'value' => '"' . $acf_value . '"',
                'compare' => 'LIKE'
            );
          } else{
            if ( $acf_name_get['type'] == 'checkbox' ) {
              $meta_query[] = array(
                'key' => $acf_name_arg,
                'value' => '"'. $acf_value.'"',
                'compare' => 'LIKE',
              );
            }else{
              $meta_query[] = array(
                'key' => $acf_name_arg,
                'value' => $acf_value,
              );
            }

          }
      }
    } else if (isset($acf_name_get['type']) && $acf_name_get['type'] == "range") {

      $price_value = (explode(";",$acf_value));

      if ( count( $price_value ) == 1 ){
        $meta_query[] = array(
          'key' => $acf_name_arg,
          'value' => $price_value[0],
          'type' => 'NUMERIC',
          'compare' => '<='
        );
      }else{
        $meta_query[] = array(
          'key' => $acf_name_arg,
          'value' => $price_value,
          'compare' => 'BETWEEN',
          'type' => 'NUMERIC'
        );
      }
    } else if (isset($acf_name_get['type']) && $acf_name_get['type'] == "text") {
      
      $meta_query[] = array(
        'key'	=> $acf_name_arg,
        'value'	=> $acf_value
      );
    
    } else {
      if ( isset( $acf_name_get['multiple'] ) && $acf_name_get['multiple'] == true ){
        $meta_query[] = array(
            'key' => $acf_name_arg,
            'value' => $acf_value,
            'compare' => 'LIKE'
        );
      } else{
        $meta_query[] = array(
          'key' => $acf_name_arg,
          'value' => $acf_value,
        );
      }
    }
  
  } else {
    // If ACF is empty

    $acf_name_get = daf_loop_get_field_object( $acf_name );

    // if acf_name_get is empty, return
    if ( empty( $acf_name_get ) || ! is_array( $acf_name_get ) || empty( $acf_name_get['name'] ) ) {
      return $meta_query;
    }

    $parent_object = get_post( $acf_name_get['parent'] ?? 0 );
    $acf_name_arg = $acf_name_get['name'];
    
    if ( $parent_object && $parent_object->post_type == 'acf-field' ) {
      $acf_parent = daf_loop_get_field_object( $parent_object->post_name );

      if ( ! empty( $acf_parent ) && is_array( $acf_parent ) && ( $acf_parent['type'] ?? '' ) == 'group' && ! empty( $acf_parent['name'] ) ) {
        $acf_name_arg = $acf_parent['name'] . '_' . $acf_name_get['name'];
      }
    }

    if ( $acf_name_get ) {
      $meta_query[] = array(
          'key' => $acf_name_arg,
          'value' => '',
          'compare' => '!='
      );

    }

  }

  return $meta_query;

}

}
