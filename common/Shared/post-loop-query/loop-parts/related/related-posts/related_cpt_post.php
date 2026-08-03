<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'daf_related_cpt_post' ) ) {

function daf_related_cpt_post($post, $args, $related_exclude_cats_arr, $related_exclude_tags_arr, $post_type_choose, $related_content, $acf_name_related, $specific_post_objects, $tax_name_related, $related_acf_field, $post_id, $related_content_categories) {

    $cpt = "post";
            
    $args['meta_query'] = array(
        'relation' => 'AND'
    );
    
    $tax_array = [];

    if ($related_content == "categories"){
        if ( !is_array( $related_exclude_cats_arr ) ) {
            $related_exclude_cats_arr = array();
        }
        
        $cats = wp_get_post_terms( $post->ID, 'category' );
        if ( !is_wp_error( $cats ) ) {
            foreach ( $cats as $cat ) {
                if( !in_array( $cat->term_id ,$related_exclude_cats_arr ) )
                {
                    $tax_array[] = $cat->term_id;
                }
            }

            $args['cat'] = $tax_array;
        }
    } else if ( $related_content == 'tags') {
        
        if ( !is_array( $related_exclude_tags_arr ) ) {
            $related_exclude_tags_arr = array_filter( array_map( 'intval', explode( ',', $related_exclude_tags_arr ) ) );
        }

        $cats = wp_get_post_terms( $post->ID, 'post_tag' );
        if ( !is_wp_error( $cats ) ) {
            foreach ( $cats as $cat ) {
                if ( !in_array( $cat->term_id, $related_exclude_tags_arr ) ) {
                    $tax_array[] = $cat->term_id;	
                }		                            
            }

            

            if (
                ( is_array( $post_type_choose ) && in_array( 'post', $post_type_choose, true ) ) ||
                ( ! is_array( $post_type_choose ) && $post_type_choose === 'post' )
            ) {
                $args['tag__in'] = $tax_array;
            } else {
                $args['tag'] = $tax_array;
            }
        }
        
    } else if ($related_content == "post_object") {

        $related_post_object_args = include_related_post_object_query($post, $args, $related_exclude_cats_arr, $related_exclude_tags_arr, $post_type_choose, $related_content, $acf_name_related, $specific_post_objects, $tax_name_related, $related_acf_field, $cpt);
        $args = array_merge($args, $related_post_object_args);

    } else if ( $related_content == 'taxonomy' ) {

        $pt_raw  = is_array( $post_type_choose ) ? $post_type_choose : array( $post_type_choose );
        $pt_norm = array();
        foreach ( $pt_raw as $pt ) {
            if ( ! is_string( $pt ) ) { continue; }
            $pt = strtolower( trim( $pt ) );
            if ( $pt === '' || $pt === 'auto-detect' ) { continue; }
            if ( post_type_exists( $pt ) ) { $pt_norm[] = $pt; }
        }
        $pt_norm = array_values( array_unique( $pt_norm ) );
        if ( empty( $pt_norm ) ) { $pt_norm = array( 'post' ); }
        $args['post_type'] = $pt_norm;

        // 1) Clean taxonomy names (as on my intall the first 4 entries were: n,o,n,e)
        $tax_name_related = array_values( array_unique( array_filter(
            (array) $tax_name_related,
            static function( $t ) {
                return is_string( $t ) && strlen( $t ) > 1 && $t !== 'none';
            }
        ) ) );

        // 2) Keep only taxonomies that exist AND are attached to the chosen post types
        $valid_taxes = array();
        foreach ( $tax_name_related as $tx ) {
            if ( ! taxonomy_exists( $tx ) ) { continue; }
            // ensure taxonomy is registered to at least one of the selected post types
            foreach ( $pt_norm as $pt ) {
                $attached = get_object_taxonomies( $pt, 'names' );
                if ( in_array( $tx, $attached, true ) ) {
                    $valid_taxes[] = $tx;
                    break;
                }
            }
        }
        $valid_taxes = array_values( array_unique( $valid_taxes ) );
        if ( empty( $valid_taxes ) ) {
        } else {
            // 3) Collect current post's term IDs per taxonomy
            $terms_by_tax = array();
            foreach ( $valid_taxes as $tx ) {
                $ids = wp_get_post_terms( $post->ID, $tx, array( 'fields' => 'ids' ) );
                if ( ! is_wp_error( $ids ) && ! empty( $ids ) ) {
                    $ids = array_values( array_unique( array_map( 'intval', $ids ) ) );
                    if ( ! empty( $ids ) ) {
                        $terms_by_tax[ $tx ] = $ids;
                    }
                }
            }

            if ( ! empty( $terms_by_tax ) ) {
                if ( empty( $args['tax_query'] ) || ! is_array( $args['tax_query'] ) ) {
                    $args['tax_query'] = array();
                }
                if ( ! isset( $args['tax_query']['relation'] ) ) {
                    $args['tax_query']['relation'] = 'AND';
                }

                // 4) Grouped OR across the selected taxonomies (matches any shared term)
                $group = array( 'relation' => 'OR' );
                foreach ( $terms_by_tax as $tx => $ids ) {
                    $group[] = array(
                        'taxonomy' => $tx,
                        'field'    => 'term_id',
                        'terms'    => $ids,
                        'operator' => 'IN',
                    );
                }
                $args['tax_query'][] = $group;

            }
        }

    } else if ( $related_content == 'acf_field' && ( $related_acf_field  != '' ) ) {
        
        $related_post_acf_args = divi_ajax_filter_include_related_post_acf_query($post_id, $args, $related_acf_field);
        $args = array_merge($args, $related_post_acf_args);

    } else {

    }

    return $args;
}

}

