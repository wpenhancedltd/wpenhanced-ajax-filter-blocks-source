<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'onload_categories_query' ) ) {

function onload_categories_query($post_type_choose, $cpt_taxonomies, $onload_cats) {
    
    // if onload_cats is not an array
    if ( !is_array( $onload_cats ) ) {
        $onload_cats_arr = explode(',', $onload_cats);
    } else {
        $onload_cats_arr = $onload_cats;
    }

    $tax_query = array( 'relation' => 'OR' );

    foreach ($post_type_choose as $key => $post_type ) {
        if ( $post_type == "post") {
            if ( !isset($_GET['filter'] ) || !isset( $_GET['category'] ) ) {   // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                $tax_query[] = array(
                    'taxonomy'  => 'category',
                    'field'     => 'slug',
                    'terms'     => $onload_cats_arr,
                    'operator' => 'IN'
                );
            }
        } else {

            $ending = "_category";
            $cat_key = $post_type . $ending;
            if ($cat_key == "product_category") {
                $cat_key = "product_cat";
            }

            if ( !empty( $cpt_taxonomies ) && in_array( $cat_key, $cpt_taxonomies ) ){
                if ( !isset($_GET['filter'] ) || !isset( $_GET[ $cat_key] ) ) {   // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                    $tax_query[] = array(
                        'taxonomy'  => $cat_key,
                        'field'     => 'slug',
                        'terms'     => $onload_cats_arr,
                        'operator' => 'IN'
                    );
                }
            }else if ( !empty( $cpt_taxonomies ) && in_array( 'category', $cpt_taxonomies ) ){
                if ( !isset($_GET['filter'] ) || !isset( $_GET['category'] ) ) {  // phpcs:ignore WordPress.Security.NonceVerification.Recommended
                    $tax_query[] = array(
                        'taxonomy'  => 'category',
                        'field'     => 'slug',
                        'terms'     => $onload_cats_arr,
                        'operator' => 'IN'
                    );
                }
                //$GLOBALS['my_query_filters']['tax_query'] = $post_type_choose . '_category';
            }
        }
    }
    
    return $tax_query;

}

}
