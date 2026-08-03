<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'daf_include_wp_query' ) ) {

function daf_include_wp_query($wp_query, $args, $cpt_taxonomies, $post_type_choose) {

    if ( $wp_query->is_main_query() && $wp_query->is_archive() ){

        // WordPress taxonomy archives (e.g. product_cat, product_tag) set taxonomy + term.
        // WooCommerce product category pages use this; without it, filtered results would include products from other categories.
        if ( ! empty( $wp_query->query_vars['taxonomy'] ) && ! empty( $wp_query->query_vars['term'] ) ) {
            $tax  = $wp_query->query_vars['taxonomy'];
            $term = $wp_query->query_vars['term'];
            if ( ! isset( $args['tax_query'] ) || ! is_array( $args['tax_query'] ) ) {
                $args['tax_query'] = array();
            }
            $clause = array(
                'taxonomy' => $tax,
                'field'    => 'slug',
                'terms'    => $term,
                'operator' => 'IN',
            );
            $tax_obj = get_taxonomy( $tax );
            if ( $tax_obj && ! empty( $tax_obj->hierarchical ) ) {
                $clause['include_children'] = true;
            }
            $args['tax_query'][] = $clause;
        }

        if ( !empty( $wp_query->query['author_name'] ) ){
            $args['author_name'] = $wp_query->query['author_name'];
        }

        if ( !empty( $wp_query->query_vars['cat'] ) ){
            $args['cat'] = $wp_query->query_vars['cat'];
        }

        if ( !empty( $wp_query->query_vars['category'] ) ){
            $args['category'] = $wp_query->query_vars['category'];
        }

        if ( !empty( $wp_query->query_vars['category_name'] ) ){
            $args['category_name'] = $wp_query->query_vars['category_name'];
        }

        if ( !empty( $wp_query->query_vars['tag'] ) ){
            $args['tag'] = $wp_query->query_vars['tag'];
        }

        if ( !empty( $wp_query->query_vars['year'] ) ){
            $args['year'] = $wp_query->query_vars['year'];
        }

        if ( !empty( $wp_query->query_vars['monthnum'] ) ){
            $args['monthnum'] = $wp_query->query_vars['monthnum'];
        }
        
        if ( !empty( $wp_query->query_vars['day'] ) ){
            $args['day'] = $wp_query->query_vars['day'];
        }

        foreach( $post_type_choose as $key => $type ) {
            if ( !empty( $wp_query->query_vars[$type . '_tag'] ) ){

                $cat_key = $type . '_tag';
                $cus_tag_show = $wp_query->query_vars[$type . '_tag'];
                $args['tax_query'][] = array(
                    'taxonomy'  => $cat_key,
                    'field'     => 'slug',
                    'terms'     => $cus_tag_show,
                    'operator' => 'IN'
                );
            }

            if ( !empty( $wp_query->query_vars[$type . '_category'] ) ){

                $cat_key = $type . '_category';
                $cus_tag_show = $wp_query->query_vars[$type . '_category'];

                if ($cus_tag_show != "all"){

                    $val_and_array = explode( '|', $cus_tag_show );
                    if ( is_array( $val_and_array ) && count( $val_and_array ) > 1 ) {
                        $sub_tax_query = array(
                            'relation' => 'AND'
                        );
                        foreach ($val_and_array as $key => $or_value) {
                            $sub_tax_query[] = array(
                                'taxonomy'  => $cat_key,
                                'field'     => 'slug',
                                'terms'     => explode( ',' , $or_value ),
                                'operator' => 'IN'
                            );
                        }
                        $args['tax_query'][] = $sub_tax_query;
                    } else {
                        $args['tax_query'][] = array(
                            'taxonomy'  => $cat_key,
                            'field'     => 'slug',
                            'terms'     => explode( ',' , $cus_tag_show ),
                            'operator' => 'IN'
                        );
                    }
                }
            }
          }
    }

    // Include search term when on a search results page (e.g. Search Posts module).
    // Without this, the base query sent to the filter endpoint has no 's', so the initial
    // filter request returns all posts and overwrites the correct search results.
    if ( $wp_query->is_main_query() && $wp_query->is_search() ) {
        $search_term = '';
        if ( ! empty( $wp_query->query_vars['s'] ) ) {
            $search_term = $wp_query->query_vars['s'];
        } else {
            $search_term = get_search_query();
        }
        if ( '' !== $search_term ) {
            $args['s'] = $search_term;
        }
    }

    return $args;

}

}

