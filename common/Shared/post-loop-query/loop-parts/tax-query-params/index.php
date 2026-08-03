<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'include_tax_query_params' ) ) {

function include_tax_query_params($post_type_choose, $is_main_loop, $args, $cpt_taxonomies) {

    $post_type_categories = array();

    // if post_type_choose is not an array, convert it to an array
    if ( !is_array($post_type_choose) ) {
        $post_type_choose = explode(',', $post_type_choose);
    }

    foreach ( $post_type_choose as $key => $type ) {
        if ( $type != 'post' ) {
            if ( $type == 'product' ) {
              $post_type_categories[] = 'product_cat';
            } else {
              $post_type_categories[] = $type . '_category';
            }
        } else {
            $post_type_categories[] = 'category';
        }
        $post_type_categories[] = $type . '_tag';
    }

    $sanitize_term_slugs = static function ( $raw ) {
        $parts = array_map( 'trim', explode( ',', (string) $raw ) );
        $parts = array_map( 'sanitize_title', $parts );
        return array_values( array_filter( $parts ) );
    };

    if ( $is_main_loop == 'on' ) {
        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Public shareable filter URLs.
        $get_keys = isset( $_GET ) && is_array( $_GET ) ? array_keys( wp_unslash( $_GET ) ) : array();

        foreach ( $get_keys as $raw_key ) {
            $key = sanitize_key( (string) $raw_key );
            if ( '' === $key ) {
                continue;
            }

            $value = function_exists( 'divi_ajax_filter_get_public_get_param' )
                ? divi_ajax_filter_get_public_get_param( $key )
                : ( isset( $_GET[ $key ] ) ? sanitize_text_field( wp_unslash( $_GET[ $key ] ) ) : '' ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended

            if ( in_array( $key, $post_type_categories ) ||
                ( in_array( 'post', $post_type_choose ) && $key == 'category') ||
                ( $key == 'category' && !empty( $cpt_taxonomies ) && in_array( 'category', $cpt_taxonomies ) ) ){
                if ( $value != 'all' && $value != '' ) {
                    $val_and_array = explode( '|', $value );
                    if ( is_array( $val_and_array ) && count( $val_and_array ) > 1 ) {
                        $sub_tax_query = array(
                            'relation' => 'AND'
                        );
                        foreach ($val_and_array as $sub_key => $or_value) {
                            $terms = $sanitize_term_slugs( $or_value );
                            if ( empty( $terms ) ) {
                                continue;
                            }
                            $sub_tax_query[] = array(
                                'taxonomy'  => $key,
                                'field'     => 'slug',
                                'terms'     => $terms,
                                'operator' => 'IN'
                            );
                        }
                        if ( count( $sub_tax_query ) > 1 ) {
                            $args['tax_query'][] = $sub_tax_query;
                        }
                    } else {
                        $terms = $sanitize_term_slugs( $value );
                        if ( ! empty( $terms ) ) {
                            $args['tax_query'][] = array(
                                'taxonomy'  => $key,
                                'field'     => 'slug',
                                'terms'     => $terms,
                                'operator' => 'IN'
                            );
                        }
                    }

                    $GLOBALS['my_query_filters']['tax_query'] = $post_type_categories;
                }
            }

            if ( !in_array( $key, $post_type_categories ) && !( in_array( 'post', $post_type_choose ) && $key == 'category' ) && !( $key == 'category' && !empty( $cpt_taxonomies ) && in_array( 'category', $cpt_taxonomies ) ) && in_array( $key, $cpt_taxonomies ) ) {
                if ( $value != '' && $value != 'all'){
                    $val_and_array = explode( '|', $value );
                    if ( is_array( $val_and_array ) && count( $val_and_array ) > 1 ) {
                        $sub_tax_query = array(
                            'relation' => 'AND'
                        );
                        foreach ($val_and_array as $sub_key => $or_value) {
                            $terms = $sanitize_term_slugs( $or_value );
                            if ( empty( $terms ) ) {
                                continue;
                            }
                            $sub_tax_query[] = array(
                                'taxonomy'  => $key,
                                'field'     => 'slug',
                                'terms'     => $terms,
                                'operator' => 'IN'
                            );
                        }
                        if ( count( $sub_tax_query ) > 1 ) {
                            $args['tax_query'][] = $sub_tax_query;
                        }
                    } else {
                        $terms = $sanitize_term_slugs( $value );
                        if ( ! empty( $terms ) ) {
                            $args['tax_query'][] = array(
                                'taxonomy'  => $key,
                                'field'     => 'slug',
                                'terms'     => $terms,
                                'operator' => 'IN'
                            );
                        }
                    }
                }
            }
        }
    }

    return $args;
 
}

}
