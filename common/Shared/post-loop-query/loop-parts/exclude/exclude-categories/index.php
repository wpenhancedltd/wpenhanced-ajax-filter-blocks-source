<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'exclude_category_query' ) ) {

function exclude_category_query($post_type_choose, $cpt_taxonomies, $exclude_cats, $use_and_logic = false) {
    if (is_array($exclude_cats)) {
        $exclude_cats_arr = array_filter($exclude_cats, static function($value) {
            return '' !== trim($value);
        });
    } else {
        $exclude_cats_arr = array_filter(array_map('trim', explode(',', $exclude_cats)));
    }

    if (empty($exclude_cats_arr)) {
        return [];
    }
    
    $relation = $use_and_logic ? 'AND' : 'OR';
    $tax_query = array( 'relation' => $relation );
    $target_taxonomies = array();

    foreach ((array) $post_type_choose as $post_type) {
        if (in_array($post_type, array('product', 'product_variation'), true)) {
            $target_taxonomies[] = 'product_cat';
            continue;
        }

        if ('post' === $post_type) {
            $target_taxonomies[] = 'category';
            continue;
        }

        $cat_key = $post_type . '_category';
        if ('product_category' === $cat_key) {
            $cat_key = 'product_cat';
        }

        if ( ! empty( $cpt_taxonomies ) && in_array( $cat_key, $cpt_taxonomies, true ) ) {
            $target_taxonomies[] = $cat_key;
        } elseif (taxonomy_exists($cat_key)) {
            $target_taxonomies[] = $cat_key;
        } elseif ( ! empty( $cpt_taxonomies ) && in_array( 'category', $cpt_taxonomies, true ) ) {
            $target_taxonomies[] = 'category';
        } else {
            // Fallback: CPT uses a custom-named category taxonomy (neither `category` nor
            // `{post_type}_category`). Mirror Archive Loop's first-paint behaviour so exclude still
            // constrains the query (e.g. on filter reset). Only target registered taxonomies that
            // actually contain one of the excluded terms, so we never inject an empty clause. (SUP-25624 reset)
            $fallback_taxonomies = ! empty( $cpt_taxonomies ) ? $cpt_taxonomies : get_object_taxonomies( $post_type );
            foreach ( (array) $fallback_taxonomies as $fallback_taxonomy ) {
                foreach ( $exclude_cats_arr as $term_slug ) {
                    if ( term_exists( $term_slug, $fallback_taxonomy ) ) {
                        $target_taxonomies[] = $fallback_taxonomy;
                        break;
                    }
                }
            }
        }
    }

    $target_taxonomies = array_unique($target_taxonomies);

    foreach ($target_taxonomies as $taxonomy) {
        if ($use_and_logic) {
            foreach ($exclude_cats_arr as $single_term) {
                $tax_query[] = array(
                    'taxonomy' => $taxonomy,
                    'field'    => 'slug',
                    'terms'    => array( $single_term ),
                    'operator' => 'NOT IN',
                );
            }
        } else {
            $tax_query[] = array(
                'taxonomy' => $taxonomy,
                'field'    => 'slug',
                'terms'    => $exclude_cats_arr,
                'operator' => 'NOT IN',
            );
        }
    }

    return $tax_query;

}

}
