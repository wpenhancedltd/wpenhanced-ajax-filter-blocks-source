<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

require_once dirname( __DIR__ ) . '/daf-field-compat.php';

if ( ! function_exists( 'include_main_loop' ) ) {

function include_main_loop($args, $post_type_choose) {
    global $address_filter_var;
    $address_filter_var['is_filter'] = false;
    // if post_type_choose is not an array, make it an array
    if ( !is_array($post_type_choose) ) {
        $post_type_choose = array($post_type_choose);
    }

    // get $GLOBALS['my_query_filters'] from global
    global $my_query_filters;
    
    $field_keys = array();
    $post_acf_fields = array();

    if ( function_exists('acf_get_field_groups' ) ) {
        foreach( $post_type_choose as $post_type ) {
            $groups = acf_get_field_groups(array('post_type' => $post_type ) );
            if ( !empty( $groups ) ) {
                foreach ( $groups as $field_group) {
                    $fields = acf_get_fields($field_group);
                    foreach ($fields as $field) {
                          $post_acf_fields[] = $field;
                          $field_keys[] = $field['key'];
                    }
                }
            }
        }
    }

    // SUP-23387: On WPML-translated pages $GLOBALS['my_query_filters'] may be
    // empty or incomplete because daf-gutenberg.php ran in a different language
    // context. Auto-register any post-type ACF fields whose names match a
    // non-empty $_GET param so the filter loop below can process them.
    if ( ! empty( $post_acf_fields ) && ! empty( $_GET ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
        if ( ! is_array( $GLOBALS['my_query_filters'] ) ) {
            $GLOBALS['my_query_filters'] = array();
        }
        $registered_keys = array_keys( $GLOBALS['my_query_filters'] );
        foreach ( $post_acf_fields as $acf_field ) {
            if ( in_array( $acf_field['key'], $registered_keys, true ) ) {
                continue;
            }
            $field_name = $acf_field['name'];
            foreach ( $_GET as $get_key => $get_val ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                if ( is_string( $get_key ) && 0 === strcasecmp( $get_key, $field_name ) && '' !== (string) $get_val ) {
                    $GLOBALS['my_query_filters'][ $acf_field['key'] ] = $field_name;
                    if ( ! in_array( $acf_field['key'], $field_keys, true ) ) {
                        $field_keys[] = $acf_field['key'];
                    }
                    if ( $get_key !== $field_name ) {
                        $_GET[ $field_name ] = $get_val; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                    }
                    break;
                }
            }
        }
    }

    $meta_query = array();

    // if $GLOBALS['my_query_filters'] is not an array, return
    if ( is_array($GLOBALS['my_query_filters']) ) {
        // loop over filters
        foreach( $GLOBALS['my_query_filters'] as $key => $name ) {
            if ( !in_array( $key, $field_keys ) ) {
                continue;
            }

            // WPML/Polylang and translated links can surface filter params with different key casing.
            // Normalize by resolving a case-insensitive GET key match before reading the value.
            if ( ! isset( $_GET[ $name ] ) && is_array( $_GET ) ) {  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                foreach ( $_GET as $request_key => $request_value ) {  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                    if ( is_string( $request_key ) && 0 === strcasecmp( $request_key, $name ) ) {
                        $_GET[ $name ] = $request_value;  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                        break;
                    }
                }
            }

            if ( isset($_GET[ $name ]) && $_GET[ $name ] != "" ) {  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                if ( $key == 'tax_query') {
                    continue;
                }

                $is_repeater_field = false;

                if ( !empty( $post_acf_fields ) ) {
                    foreach ($post_acf_fields as $field) {
                        if ( $field['type'] == 'repeater' ) {
                            foreach ( $field['sub_fields'] as $sub_key => $sub_field ) {
                                if ( $sub_field['name'] == $name ) {
                                    $is_repeater_field = true;
                                    break;
                                }
                            }
                        }
                    }
                }

                if ( $is_repeater_field ) {
                    continue;
                }

                $acf_get = daf_loop_get_field_object( $key );
                if ( empty( $acf_get ) || ! is_array( $acf_get ) || empty( $acf_get['type'] ) ) {
                    continue;
                }
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- Public filter parameter, no nonce needed
                $acf_type = $acf_get['type'];
                $_GET[$name] = stripslashes(urldecode(sanitize_text_field(wp_unslash($_GET[$name]))));  // phpcs:ignore WordPress.Security.NonceVerification.Recommended

                // append meta query
                if ($acf_type == 'range') {
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- Public filter parameter, no nonce needed

                    $value_between = str_replace("%3B",";", sanitize_text_field( wp_unslash( $_GET[ $name ] ) ) );  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                    $value = ( explode( ";", $value_between ) );

                    if ( count( $value ) == 1 ) {
                        $meta_query[] = array(
                            'key' => $name,
                            'value' => $value[0],
                            'type' => 'NUMERIC',
                            'compare' => '<='
                        );
                    }else{
                        $meta_query[] = array(
                            'key' => $name,
                            'value' => $value,
                            'compare' => 'BETWEEN',
                            'type' => 'NUMERIC'
                        );
                    }
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- Public filter parameter, no nonce needed
                } else if ($acf_type == "checkbox" ) {
                    $range_values = explode(';', sanitize_text_field( wp_unslash( $_GET[ $name ] ) ) );  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                    if ( is_array( $range_values ) && count($range_values) > 1 ){
                        $sub_query = array();
                        foreach( $acf_get['choices'] as $choice_val => $choice_label ) {
                            if ( ( floatval($choice_val) >= floatval($range_values[0] ) )
                                && ( floatval($choice_val) <= floatval($range_values[1] ) ) ) {
                                $sub_query[] = array(
                                    'key' => $name,
                                    'value' => '"' . $choice_val . '"',
                                    'type'  => 'CHAR',
                                    'compare' => 'LIKE'
                                );
                            }
                        }
                        if ( !empty( $sub_query ) ) {
                            $sub_query['relation'] = 'OR';
                            $meta_query[] = $sub_query;
                        } else {
                            $meta_query[] = array(
                                'key' => $name,
                                'value' => null,
                                'compare' => 'IN'
                            );
                        }
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- Public filter parameter, no nonce needed
                    } else {
                        $val_and_array = explode('|', sanitize_text_field( wp_unslash( $_GET[ $name ] ) ) );  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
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
                                            'key' => $name,
                                            'value' => '"' . $meta_val . '"',
                                            'type' => 'CHAR',
                                            'compare' => 'LIKE',
                                        );
                                    }
                                    $query_arr[] = $query_sub_arr;
                                } else {
                                    $query_arr[] = array(
                                        'key' => $name,
                                        'value' => '"' . $or_value . '"',
                                        'type' => 'CHAR',
                                        'compare' => 'LIKE',
                                    );
                                }
                            }
                            $meta_query[] = $query_arr;
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- Public filter parameter, no nonce needed
                        } else {
                            $val_array = explode( ',',  sanitize_text_field( wp_unslash( $_GET[ $name ] ) ) );  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                            if ( is_array( $val_array ) && count( $val_array ) > 1 ){
                                $query_arr = array( 'relation' => 'OR' );
                                foreach ( $val_array as $meta_val ) {
                                    $query_arr[] = array(
                                        'key' => $name,
                                        'value' => '"' . $meta_val . '"',
                                        'type' => 'CHAR',
                                        'compare' => 'LIKE',
                                    );
                                }
                                $meta_query[] = $query_arr;
                            } else {
                                $meta_query[] = array(
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- Public filter parameter, no nonce needed
                                    'key' => $name,
                                    'value' => '"' . sanitize_text_field( wp_unslash( $_GET[ $name ] ) ) . '"',  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                                    'type' => 'CHAR',
                                    'compare' => 'LIKE',
                                );
                            }
                        }
                        
                    }
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- Public filter parameter, no nonce needed
                } else if ( $acf_type == "google_map" ) {
                    $address = urldecode( sanitize_text_field( wp_unslash( $_GET[ $name ] ) ) );  // phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized 
                    $address = str_replace(" ", "+", $address);

                    $et_google_api_settings = get_option( 'et_google_api_settings' );
                    if ( isset( $et_google_api_settings['api_key'] ) ) {
                        $key = $et_google_api_settings['api_key'];
                        $geocode_url = "https://maps.google.com/maps/api/geocode/json?address=$address&sensor=false&key=" . rawurlencode( $key );
                        $response = wp_remote_get(
                            $geocode_url,
                            array(
                                'timeout' => 10,
                            )
                        );

                        if ( ! is_wp_error( $response ) ) {
                            $body = wp_remote_retrieve_body( $response );
                            $json = json_decode( $body );

                            if (
                                isset( $json->results[0]->geometry->location->lat ) &&
                                isset( $json->results[0]->geometry->location->lng )
                            ) {
                                $lat = $json->results[0]->geometry->location->lat;
                                $lng = $json->results[0]->geometry->location->lng;

                                $address_filter_var['is_filter']  = true;
                                $address_filter_var['lat']  = $lat;
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- Public filter parameter, no nonce needed
                                $address_filter_var['lng']  = $lng;
                                $address_filter_var['radius']  = !empty($_GET['map_radius']) ? sanitize_text_field( wp_unslash( $_GET['map_radius'] ) ) : 30;  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                                $address_filter_var['radius_unit']  = !empty($_GET['map_radius_unit']) ? sanitize_text_field( wp_unslash( $_GET['map_radius_unit'] ) ) : 'km';  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                                $address_filter_var['address_field']  = $name;
                            }
                        }
                    }
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- Public filter parameter, no nonce needed
                } else {
                    $value = array_values( array_filter( array_map( 'trim', explode( ',', sanitize_text_field( wp_unslash( $_GET[ $name ] ) ) ) ), 'strlen' ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                    $range_values = explode(';', sanitize_text_field( wp_unslash( $_GET[ $name ] ) ) );  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                    $acf_multi_or_url_csv = ! empty( $acf_get['multiple'] )
                        || (
                            count( $value ) > 1
                            && isset( $acf_get['type'] )
                            && 'select' === $acf_get['type']
                        );
                    if ( $acf_multi_or_url_csv ) {
                        if ( is_array( $range_values ) && count($range_values) > 1 ){
                            $sub_query = array();
                            foreach( $acf_get['choices'] as $choice_val => $choice_label ) {
                                if ( ( floatval($choice_val) >= floatval($range_values[0] ) )
                                    && ( floatval($choice_val) <= floatval($range_values[1] ) ) ) {
                                    $sub_query[] = array(
                                        'key' => $name,
                                        'value' => '"' . $choice_val . '"',
                                        'type'  => 'CHAR',
                                        'compare' => 'LIKE'
                                    );
                                }
                            }
                            if ( !empty( $sub_query ) ) {
                                $sub_query['relation'] = 'OR';
                                $meta_query[] = $sub_query;
                            }
                        } else {
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- Public filter parameter, no nonce needed
                            $val_and_array = explode('|', sanitize_text_field( wp_unslash( $_GET[ $name ] ) ) );  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                            if (is_array($val_and_array) && count($val_and_array) > 1) {
                                $query_arr = array(
                                    'relation' => 'AND'
                                );
                                foreach ($val_and_array as $key => $or_value) {
                                    $val_array = explode(',', $or_value);
                                    if ( is_array( $val_array ) && count( $val_array ) > 1 ){
                                        $query_sub_arr = array( 'relation' => 'OR' );
                                        foreach ( $val_array as $meta_val ) {
                                            if ( !empty( $acf_get ) && $acf_get['type'] == 'post_object' ) {
                                                $post_object_type = $acf_get['post_type'];

                                                // Get all taxonomies for $post_object_type
                                                $taxonomies = get_object_taxonomies( $post_object_type, 'objects' );

                                                // try to get term by slug for taxonomies
                                                if ( !empty( $taxonomies ) ) {
                                                    foreach ( $taxonomies as $post_object_taxonomy ) {
                                                        $tax_term = get_term_by( 'slug', $meta_val, $post_object_taxonomy->name );
                                                        if ( $tax_term ) {
                                                            break;
                                                        }
                                                    }
                                                }

                                                if ( $tax_term ) {
                                                    // Get all post ids with this term
                                                    $post_ids = get_objects_in_term( $tax_term->term_id, $tax_term->taxonomy );
                                                    if ( !empty( $post_ids ) ) {
                                                        foreach ( $post_ids as $term_post_id ) {
                                                            $query_sub_arr[] = array(
                                                                'key' => $name,
                                                                'value' => '"' . $term_post_id . '"',
                                                                'type' => 'CHAR',
                                                                'compare' => 'LIKE',
                                                            );
                                                        }
                                                    }
                                                } else {
                                            $query_sub_arr[] = array(
                                                'key' => $name,
                                                'value' => '"' . $meta_val . '"',
                                                'type' => 'CHAR',
                                                'compare' => 'LIKE',
                                            );
                                        }
                                            } else {
                                                $query_sub_arr[] = array(
                                                    'key' => $name,
                                                    'value' => '"' . $meta_val . '"',
                                                    'type' => 'CHAR',
                                                    'compare' => 'LIKE',
                                                );
                                            }   
                                        }
                                        $query_arr[] = $query_sub_arr;
                                    } else {
                                        if ( !empty( $acf_get ) && $acf_get['type'] == 'post_object' ) {
                                            $post_object_type = $acf_get['post_type'];
                                            // Get all taxonomies for $post_object_type
                                            $taxonomies = get_object_taxonomies( $post_object_type, 'objects' );

                                            // try to get term by slug for taxonomies
                                            if ( !empty( $taxonomies ) ) {
                                                foreach ( $taxonomies as $post_object_taxonomy ) {
                                                    $tax_term = get_term_by( 'slug', $or_value, $post_object_taxonomy->name );
                                                    if ( $tax_term ) {
                                                        break;
                                                    }
                                                }
                                            }

                                            if ( $tax_term ) {
                                                // Get all post ids with this term
                                                $post_ids = get_objects_in_term( $tax_term->term_id, $tax_term->taxonomy );
                                                if ( !empty( $post_ids ) ) {
                                                    $sub_query = array(
                                                        'relation' => 'OR'
                                                    );
                                                    foreach ( $post_ids as $term_post_id ) {
                                                        $sub_query[] = array(
                                                            'key' => $name,
                                                            'value' => '"' . $term_post_id . '"',
                                                            'type' => 'CHAR',
                                                            'compare' => 'LIKE',
                                                        );
                                                    }
                                                    $query_arr[] = $sub_query;
                                                }
                                            } else {
                                                $query_arr[] = array(
                                                    'key' => $name,
                                                    'value' => '"' . $or_value . '"',
                                                    'type' => 'CHAR',
                                                    'compare' => 'LIKE',
                                                );
                                            }
                                        } else {
                                        $query_arr[] = array(
                                            'key' => $name,
                                            'value' => '"' . $or_value . '"',
                                            'type' => 'CHAR',
                                            'compare' => 'LIKE',
                                        );
                                        }                                                       
                                    }
                                }
                                $meta_query[] = $query_arr;
                            } else {
                                if ( is_array( $value ) && count( $value ) > 1 ){
                                    $query_arr = array( 'relation' => 'OR' );
                                    foreach ( $value as $meta_val ) {
                                        if ( !empty( $acf_get ) && $acf_get['type'] == 'post_object' ) {
                                            $post_object_type = $acf_get['post_type'];

                                            // Get all taxonomies for $post_object_type
                                            $taxonomies = get_object_taxonomies( $post_object_type, 'objects' );

                                            // try to get term by slug for taxonomies
                                            if ( !empty( $taxonomies ) ) {
                                                foreach ( $taxonomies as $post_object_taxonomy ) {
                                                    $tax_term = get_term_by( 'slug', $meta_val, $post_object_taxonomy->name );
                                                    if ( $tax_term ) {
                                                        break;
                                                    }
                                                }
                                            }

                                            if ( $tax_term ) {
                                                // Get all post ids with this term
                                                $post_ids = get_objects_in_term( $tax_term->term_id, $tax_term->taxonomy );
                                                if ( !empty( $post_ids ) ) {
                                                    foreach ( $post_ids as $term_post_id ) {
                                                        $query_arr[] = array(
                                                            'key' => $name,
                                                            'value' => '"' . $term_post_id . '"',
                                                            'type' => 'CHAR',
                                                            'compare' => 'LIKE',
                                                        );
                                                    }
                                                }
                                            } else {
                                                $query_arr[] = array(
                                                    'key' => $name,
                                                    'value' => '"' . $meta_val . '"',
                                                    'type' => 'CHAR',
                                                    'compare' => 'LIKE',
                                                );
                                            }
                                        } else {
                                        $query_arr[] = array(
                                            'key' => $name,
                                            'value' => '"' . $meta_val . '"',
                                            'type' => 'CHAR',
                                            'compare' => 'LIKE',
                                        );
                                        }                                                       
                                    }
                                    $meta_query[] = $query_arr;
                                } else {
                                    if ( !empty( $acf_get ) && $acf_get['type'] == 'post_object' ) {
                                        $post_object_type = $acf_get['post_type'];
                                        // Get all taxonomies for $post_object_type
                                        $taxonomies = get_object_taxonomies( $post_object_type, 'objects' );

                                        // try to get term by slug for taxonomies
                                        if ( !empty( $taxonomies ) ) {
                                            foreach ( $taxonomies as $post_object_taxonomy ) {
                                                $tax_term = get_term_by( 'slug', sanitize_text_field( wp_unslash( $_GET[ $name ] ) ), $post_object_taxonomy->name );  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                                                if ( $tax_term ) {
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- Public filter parameter, no nonce needed
                                                    break;
                                                }
                                            }
                                        }

                                        //$tax_term = get_term_by( 'slug',  $value['val'] );
                                        if ( $tax_term ) {
                                            // Get all post ids with this term
                                            $post_ids = get_objects_in_term( $tax_term->term_id, $tax_term->taxonomy );
                                            if ( !empty( $post_ids ) ) {
                                                $sub_query = array(
                                                    'relation' => 'OR'
                                                );
                                                foreach ( $post_ids as $term_post_id ) {
                                                    $sub_query[] = array(
                                                        'key' => $name,
                                                        'value' => '"' . $term_post_id . '"',
                                                        'type' => 'CHAR',
                                                        'compare' => 'LIKE',
                                                    );
                                                }
                                                $meta_query[] = $sub_query;
                                            }
                                        } else {
                                            $meta_query[] = array(
                                                'key' => $name,
                                                'value' => '"' . sanitize_text_field( wp_unslash( $_GET[ $name ] ) ) . '"',  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                                                'type' => 'CHAR',
                                                'compare' => 'LIKE',
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- Public filter parameter, no nonce needed
                                            );
                                        }
                                    } else {
                                    $meta_query[] = array(
                                        'key' => $name,
                                        'value' => '"' . sanitize_text_field( wp_unslash( $_GET[ $name ] ) ) . '"',  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                                        'type' => 'CHAR',
                                        'compare' => 'LIKE',
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- Public filter parameter, no nonce needed
                                    );
                                    }                                                   
                                }
                            }
                        }
                    } else{
                        if ( is_array( $range_values ) && count($range_values) > 1 ){
                            $meta_query[] = array(
                                'key' => $name,
                                'value' => $range_values,
                                'compare' => 'BETWEEN',
                            );
                        } else {
                            $val_and_array = explode('|', sanitize_text_field( wp_unslash( $_GET[ $name ] ) ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                            if (is_array($val_and_array) && count($val_and_array) > 1) {
                                $query_arr = array(
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- Public filter parameter, no nonce needed
                                    'relation' => 'AND'
                                );
                                foreach ($val_and_array as $key => $or_value) {
                                    $val_array = array_values( array_filter( array_map( 'trim', explode( ',', $or_value ) ), 'strlen' ) );

                                    if ( isset( $acf_get['type'] ) && 'select' === $acf_get['type'] ) {
                                        if ( count( $val_array ) > 1 ) {
                                            $query_sub_arr = array( 'relation' => 'OR' );
                                            foreach ( $val_array as $mv ) {
                                                $query_sub_arr[] = array(
                                                    'key'     => $name,
                                                    'value'   => '"' . $mv . '"',
                                                    'type'    => 'CHAR',
                                                    'compare' => 'LIKE',
                                                );
                                            }
                                            $query_arr[] = $query_sub_arr;
                                        } elseif ( count( $val_array ) === 1 ) {
                                            $query_arr[] = array(
                                                'key'     => $name,
                                                'value'   => '"' . $val_array[0] . '"',
                                                'type'    => 'CHAR',
                                                'compare' => 'LIKE',
                                            );
                                        }
                                    } else {
                                        $query_arr[] = array(
                                            'key' => $name,
                                            'value' => $val_array,
                                            'compare' => 'IN',
                                        );
                                    }
                                }
                                $meta_query[] = $query_arr;
                            } else {
                                if ( isset( $acf_get['type'] ) && 'select' === $acf_get['type'] ) {
                                    if ( count( $value ) > 1 ) {
                                        $query_arr = array( 'relation' => 'OR' );
                                        foreach ( $value as $meta_val ) {
                                            $query_arr[] = array(
                                                'key'     => $name,
                                                'value'   => '"' . $meta_val . '"',
                                                'type'    => 'CHAR',
                                                'compare' => 'LIKE',
                                            );
                                        }
                                        $meta_query[] = $query_arr;
                                    } elseif ( count( $value ) === 1 ) {
                                        $meta_query[] = array(
                                            'key'     => $name,
                                            'value'   => '"' . $value[0] . '"',
                                            'type'    => 'CHAR',
                                            'compare' => 'LIKE',
                                        );
                                    }
                                } else {
                                    $meta_query[] = array(
                                        'key'       => $name,
                                        'value'     => $value,
                                        'compare' => 'IN'
                                    );
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    
    if ( !empty( $meta_query ) ) {
        $args['meta_query'] = $meta_query;
    }

    if ( !empty( $_GET['s'] ) ){  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
        $args['s'] = sanitize_text_field( wp_unslash( $_GET['s'] ) );  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
    }

			// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.MissingUnslash -- Public filter parameter, no nonce needed
    // return args & $post_acf_fields
    return array(
        'args' => $args,
        'post_acf_fields' => $post_acf_fields
    );

}

}
