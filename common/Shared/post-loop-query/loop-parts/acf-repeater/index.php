<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'include_acf_repeater' ) ) {

function include_acf_repeater($post_acf_fields, $args) {

    // check if Post ACF Field is repeater
    if (!empty($post_acf_fields) ) {
        foreach ($post_acf_fields as $field) {
            if ( $field['type'] == 'repeater' ) {
                if ( !empty( $field['sub_fields'] ) ) { 
                    foreach ( $field['sub_fields'] as $sub_key => $sub_field ) { 
                        if ( isset( $_GET[$sub_field['name']] ) && sanitize_text_field( wp_unslash( $_GET[$sub_field['name']] ) ) != '' ) {  // phpcs:ignore WordPress.Security.NonceVerification.Recommended 
                            $acf_type = $sub_field['type']; 
                            if ( $acf_type == 'select' && $sub_field['multiple'] == '1' ) { 
                                $acf_type = 'checkbox'; 
                            } 

                            $acf_val_type = 'string'; 
                            if ( $acf_type == 'number' || $acf_type == 'range' ) { 
                                $acf_val_type = 'decimal'; 
                            } 

                            $repeater_meta_key[$field['name']][$sub_field['name']] = array( 
                                'key'   => $sub_field['name'], 
                                'value' => sanitize_text_field( wp_unslash( $_GET[$sub_field['name']] ) ), // phpcs:ignore WordPress.Security.NonceVerification.Recommended 
                                'type'  => $acf_val_type, 
                                'acf_type' => $acf_type 
                            ); 
                        } 
                    } 
                } 
            }
        }
    }

    // if there is acf repeater field, filter
    if ( !empty( $repeater_meta_key ) ) {

        foreach ( $repeater_meta_key as $key => $meta_subkey ) {
            if ( count( $meta_subkey ) == 1 ) {
                $subkey_value = array_values( $meta_subkey );

                $new_key = $key . '_$_' . $subkey_value[0]['key'];

                if ( $subkey_value[0]['type'] != 'string' ) {
                    $type = strtoupper( $subkey_value[0]['type'] );
                } else {
                    $type = 'CHAR';
                }

                if ( $type == 'DECIMAL' ) {
                    if ( strpos($subkey_value[0]['value'], ';' )  !== FALSE ) {
                        $values = explode(';', $subkey_value[0]['value'] );
                        $meta_query[] = array(
                            'key'       => $key . '_$_' . $subkey_value[0]['key'],
                            'value'     => $values,
                            'type'      => $type,
                            'compare'   => 'BETWEEN'
                        );        
                    } else {
                        $meta_query[] = array(
                            'key'       => $key . '_$_' . $subkey_value[0]['key'],
                            'value'     => $subkey_value[0]['value'],
                            'type'      => $type,
                            'compare'   => '<='
                        );
                    }
                } else {

                    $meta_value = $subkey_value[0]['value'];
                    $val_array = explode(',', $meta_value);

                    if ( $subkey_value[0]['acf_type'] == 'checkbox') {

                        $val_and_array = explode( '|', $meta_value );

                        if (is_array($val_and_array) && count($val_and_array) > 1) {
                            $query_arr = array(
                                'relation' => 'AND'
                            );
                            foreach ($val_and_array as $key => $or_value) {
                                $val_array = explode(',', $or_value);
                                if ( is_array( $val_array ) && count( $val_array ) > 1 ){
                                    $query_sub_arr = array( 'relation' => 'OR' );
                                    foreach ( $val_array as $meta_val ) {
                                        $query_sub_arr[] = array(
                                            'key' => $key . '_$_' . $subkey_value[0]['key'],
                                            'value' => '"' . $meta_val . '"',
                                            'type' => $type,
                                            'compare' => 'LIKE',
                                        );
                                    }
                                    $query_arr[] = $query_sub_arr;
                                } else {
                                    $query_arr[] = array(
                                        'key' => $key . '_$_' . $subkey_value[0]['key'],
                                        'value' => '"' . $or_value . '"',
                                        'type' => $type,
                                        'compare' => 'LIKE',
                                    );
                                }
                            }
                            $meta_query[] = $query_arr;
                        } else {
                            $val_array = explode( ',', $meta_value );
                            if ( is_array( $val_array ) && count( $val_array ) > 1 ){
                                $query_arr = array( 'relation' => 'OR' );
                                foreach ( $val_array as $meta_val ) {
                                    $query_arr[] = array(
                                        'key' => $key . '_$_' . $subkey_value[0]['key'],
                                        'value' => '"' . $meta_val . '"',
                                        'type' => $type,
                                        'compare' => 'LIKE',
                                    );
                                }
                                $meta_query[] = $query_arr;
                            } else {
                                $meta_query[] = array(
                                    'key' => $key . '_$_' . $subkey_value[0]['key'],
                                    'value' => '"' . $meta_value . '"',
                                    'type' => $type,
                                    'compare' => 'LIKE',
                                );
                            }
                        }
                    } else {
                        if (is_array($val_array) && count($val_array) > 1) {
                            $meta_query[] = array(
                                'key' => $key . '_$_' . $subkey_value[0]['key'],
                                'value' => $val_array,
                                'type' => $type,
                                'compare' => 'IN',
                            );
                        } else {
                            $meta_query[] = array(
                                'key' => $key . '_$_' . $subkey_value[0]['key'],
                                'value' => $meta_value,
                                'type' => $type,
                            );
                        }
                    }
                }
                if ( !empty( $meta_query ) ) {
                    $args['meta_query'][] = $meta_query;
                }
                
            }
        }

        $args['repeater_meta_key'] = $repeater_meta_key;

        add_filter( 'posts_clauses', function( $clauses, $w_query ) {
            global $wpdb; // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Legacy query; TODO: review caching
            $repeater_meta_key = isset($w_query->query_vars['repeater_meta_key'])?$w_query->query_vars['repeater_meta_key']:array();
            if ( !empty( $repeater_meta_key ) ) {
                foreach ($repeater_meta_key as $key => $meta_subkey) {

                    if ( count( $meta_subkey ) > 1 ) {
                        $field_index = 0;
                        foreach ($meta_subkey as $sub_key => $field_arr) {
                            $tbl_alias = "repeater_". $key . "_" . $field_index;
                            $meta_key_field = $key . "_%_" . $sub_key;

                            if ( $field_index == 0 ) {
                                $first_tbl_alias = $tbl_alias;
                                $first_sub_key = $sub_key;
                                $clauses['join'] = $clauses['join'] . " INNER JOIN {$wpdb->postmeta} AS {$tbl_alias} ON ( {$wpdb->posts}.ID = {$tbl_alias}.post_id ) AND {$tbl_alias}.meta_key LIKE '{$meta_key_field}'";

                                if ( $field_arr['type'] == 'decimal' ) {
                                    if ( strpos($field_arr['value'], ';' )  !== FALSE ) {
                                        $values = explode(';', $field_arr['value'] );
                                        $clauses['join'] = $clauses['join'] . " AND CAST({$tbl_alias}.meta_value AS DECIMAL(10,3)) BETWEEN '{$values[0]}' AND '{$values[1]}'";
                                    } else {
                                        $clauses['join'] = $clauses['join'] . " AND CAST({$tbl_alias}.meta_value AS DECIMAL(10,3))='{$field_arr['value']}'";
                                    }
                                } else {
                                        $meta_value = $field_arr['value'];
                                        if ( $field_arr['acf_type'] == 'checkbox' ) {
                                            $val_and_array = explode('|', $meta_value);

                                            if ( is_array( $val_array ) ) {
                                                $temp = '';
                                                foreach( $val_and_array as $key => $or_value ) {
                                                    if ( $key != 0 ) {
                                                        $temp = $temp . ' AND ';
                                                    }
                                                    $val_array = explode(',', $or_value);
                                                    if ( is_array( $val_array ) ) {
                                                        foreach ( $val_array as $o_key => $o_val ) {
                                                            if ( $o_key == 0 ) {
                                                                $temp = $temp . " (";
                                                            }
                                                            $temp = $temp . " {$tbl_alias}.meta_value LIKE '%" . $o_val . "%'";

                                                            if ( count( $val_array ) == $o_key + 1 ) {
                                                                $temp = $temp . ")";
                                                            } else {
                                                                $temp = $temp . " OR ";
                                                            }
                                                        }
                                                    } else {
                                                        $temp = $temp . " {$tbl_alias}.meta_value LIKE '%" . $o_val . "%'";
                                                    }
                                                }
                                            } else {
                                                $val_array = explode(',', $meta_value);
                                                $temp = '';
                                                if ( is_array( $val_array ) ) {
                                                    foreach ( $val_array as $o_key => $o_val ) {
                                                        if ( $o_key == 0 ) {
                                                            $temp = $temp . " (";
                                                        }
                                                        $temp = $temp . " {$tbl_alias}.meta_value LIKE '%" . $o_val . "%'";

                                                        if ( count( $val_array ) == $o_key + 1 ) {
                                                            $temp = $temp . ")";
                                                        } else {
                                                            $temp = $temp . " OR ";
                                                        }
                                                    }
                                                } else {
                                                    $temp = $temp . " {$tbl_alias}.meta_value LIKE '%" . $o_val . "%'";
                                                }
                                            }

                                            $clauses['join'] = $clauses['join'] . " AND " . $temp;
                                        } else {
                                            $clauses['join'] = $clauses['join'] . " AND {$tbl_alias}.meta_value='{$field_arr['value']}'";
                                        }
                                }
                            } else {
                                $clauses['join'] = $clauses['join'] . " INNER JOIN {$wpdb->postmeta} AS {$tbl_alias} ON ( {$wpdb->posts}.ID = {$tbl_alias}.post_id ) AND REPLACE({$first_tbl_alias}.meta_key, '_{$first_sub_key}', '_{$sub_key}')={$tbl_alias}.meta_key";
                                if ( $field_arr['type'] == 'decimal' ) {
                                    if ( strpos($field_arr['value'], ';' )  !== FALSE ) {
                                        $values = explode(';', $field_arr['value'] );
                                        $clauses['where'] = $clauses['where'] . " AND CAST({$tbl_alias}.meta_value AS DECIMAL(10,3)) BETWEEN '{$values[0]}' AND '{$values[1]}'";
                                    } else {
                                        $clauses['where'] = $clauses['where'] . " AND CAST({$tbl_alias}.meta_value AS DECIMAL(10,3))='{$field_arr['value']}'";
                                    }
                                } else {
                                    $clauses['where'] = $clauses['where'] . " AND {$tbl_alias}.meta_value='{$field_arr['value']}'";
                                }
                            }

                            $field_index++;
                        }
                    }
                    $clauses['where'] = str_replace("meta_key = '" . $key . "_$", "meta_key LIKE '" . $key . "_%", $clauses['where']);
                }
            }

            return $clauses;
        }, 209, 2);
    }

    return $args;
 
}

}

