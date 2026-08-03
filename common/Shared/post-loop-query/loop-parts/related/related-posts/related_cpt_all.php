<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'daf_related_cpt_all' ) ) {

function daf_related_cpt_all($post, $args, $related_exclude_cats_arr, $related_exclude_tags_arr, $post_type_choose, $related_content, $acf_name_related, $specific_post_objects, $tax_name_related, $related_acf_field, $post_id, $related_content_categories) {

    $cpt = "all";
    $tax_array = array();
    if ($related_content == "categories"){
        $tax_query = array( 'relation' => 'OR' );        
        foreach ( $post_type_choose as $key => $type ){
            if ($related_content_categories == "post_cats") {
                $category_name = 'category';
            } else {
                $category_name = $type . '_category';

                if ( $category_name == "product_category" ) {
                    $category_name = "product_cat";
                }
            }

            $cats = wp_get_post_terms( $post->ID, $category_name );

            if(!empty($related_exclude_cats_arr)){
                $term_ids = array();

                foreach ( $cats as $cat ) {
                    if ( $cat->term_id != 0 && !in_array( $cat->term_id, $related_exclude_cats_arr ) ) {
                        $term_ids[] = $cat->term_id;
                    }
                }

                if ( !empty( $term_ids ) ) {
                    $tax_query[] = array(
                        'taxonomy' => $category_name,
                        'field'    => 'id',
                        'terms'    => $term_ids
                    );
                }
            }
        }


        $args['tax_query'] = array(
            'relation' => 'AND',
            ...$tax_query
        );

    } else if ( $related_content == 'tags') {

        $tax_query = array( 'relation' => 'OR' );
        foreach ( $post_type_choose as $key => $type ){
            $category_name = $type . '_tag';

            $tags = wp_get_post_terms( $post->ID, $category_name );

            $term_ids = array();

            foreach ( $tags as $tag ) {
                if ( $tag->term_id != 0 && !in_array( $tag->term_id, $related_exclude_tags_arr ) ) {
                    $term_ids[] = $tag->term_id;
                }
            }

            if ( !empty( $term_ids ) ) {
                $tax_query[] = array(
                    'taxonomy' => $category_name,
                    'field'    => 'id',
                    'terms'    => $term_ids
                );
            }
        }
        if ( count( $tax_query ) > 1 ) {
            $args['tax_query'] = array(
            'relation' => 'AND',
            ...$tax_query
            );
        }
        
    } else if ($related_content == "post_object") {

        $related_post_object_args = include_related_post_object_query($post, $args, $related_exclude_cats_arr, $related_exclude_tags_arr, $post_type_choose, $related_content, $acf_name_related, $specific_post_objects, $tax_name_related, $related_acf_field, $cpt);
        $args = array_merge($args, $related_post_object_args);

    } else if ( $related_content == 'taxonomy' ) {
        if (is_array($tax_name_related) && isset($tax_name_related[0])) {
            $tax_name_related = $tax_name_related[0];
        }

        $terms = wp_get_post_terms($post->ID, $tax_name_related);

        $tax_array = array();
        foreach ($terms as $term) {
            if (!empty($term->term_id)) {
                $tax_array[] = $term->term_id;
            }
        }

        if (!empty($tax_array)) {
            if (!isset($args['tax_query']) || !is_array($args['tax_query'])) {
                $args['tax_query'] = array();
            }

            if (!isset($args['tax_query']['relation'])) {
                $args['tax_query']['relation'] = 'AND';
            }

            $args['tax_query'][] = array(
                'taxonomy' => $tax_name_related,
                'field'    => 'id',
                'terms'    => $tax_array
            );
        }
        
    } else if ( $related_content == 'acf_field' && ( $related_acf_field  != '' ) ) {
        
        $related_post_acf_args = divi_ajax_filter_include_related_post_acf_query($post_id, $args, $related_acf_field);
        $args = array_merge($args, $related_post_acf_args);

    } else {

    }
    
    return $args;
}

}

