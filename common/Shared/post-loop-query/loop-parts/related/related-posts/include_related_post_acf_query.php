<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

require_once dirname( __DIR__, 2 ) . '/daf-field-compat.php';

if ( ! function_exists( 'daf_include_related_post_acf_query' ) ) {

function daf_include_related_post_acf_query($post_id, $args, $related_acf_field) {

    // Divi Machine: FieldProvider; other packages: ACF get_field_object when available.
    $acf_object = daf_loop_get_field_object( $related_acf_field );
    $is_multiple = false;
    $args['meta_query'] = array(
        'relation'  => 'AND'
    );

    if ( ! empty( $acf_object ) && is_array( $acf_object ) ) {
        $meta_key = $acf_object['name'] ?? '';
        if ( ! is_string( $meta_key ) || $meta_key === '' ) {
            return $args;
        }

        $type     = $acf_object['type'] ?? '';
        $multiple = $acf_object['multiple'] ?? 0;

        if ( in_array( $type, array( 'select', 'post_object' ), true ) && (string) $multiple === '1' ) {
            $is_multiple = true;
        } else if ( $type === 'checkbox' || $type === 'relationship' ) {
            $is_multiple = true;
        } 

        if ( $is_multiple ) {
            $current_acf_values = maybe_unserialize( get_post_meta( $post_id, $meta_key, true ) );
            if ( !is_array( $current_acf_values ) ) {
                $current_acf_values = array( $current_acf_values );
            }

            if ( !empty( $current_acf_values ) ) {
                $meta_query = array(
                    'relation'  => 'OR'
                );
                foreach ( $current_acf_values as $cur_val ) {
                    if ( $cur_val === '' || $cur_val === null ) {
                        continue;
                    }
                    $meta_query[] = array(
                        'key' => $meta_key,
                        'value' => '"' . $cur_val . '"',
                        'compare' => 'LIKE'
                    );
                }
                if ( count( $meta_query ) > 1 ) {
                    $args['meta_query'][] = $meta_query;
                }
            }
        } else {
            $current_acf_value = get_post_meta( $post_id, $meta_key, true );
            $args['meta_query'][] = array(
                'key' => $meta_key,
                'value' => $current_acf_value,
            );
        }
    }
    
    
    return $args;
}

}
