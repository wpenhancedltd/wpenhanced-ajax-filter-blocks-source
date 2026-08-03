<?php

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'daf_include_product_rating_query' ) ) {

function daf_include_product_rating_query($args) {
    foreach ($args['meta_query'] as $key => $meta) {
        if (is_array($meta) && !empty($meta['key']) && ('_wc_average_rating' == $meta['key'])) {
            unset($args['meta_query'][strval($key)]);
        }
        else if (is_array($meta)) {
            foreach ($meta as $subkey => $subMeta) {
                if (is_array($subMeta) && !empty($subMeta['key']) && ('_wc_average_rating' == $subMeta['key'])) {
                    unset($args['meta_query'][strval($key)]);
                }
            }
        }
    }
    $product_rating_raw   = divi_ajax_filter_get_public_get_param( 'product_rating' );
    $product_rating_arr   = $product_rating_raw ? explode( ',', $product_rating_raw ) : array();

    if (is_array($product_rating_arr) && count($product_rating_arr) > 1) {
        $rating_query = array(
            'relation' => 'OR'
        );
        foreach ($product_rating_arr as $key => $p_rating) {
            if ($p_rating == 0) {
                $rating_query[] = array(
                    'key' => '_wc_average_rating',
                    'value' => $p_rating,
                );
            }
            else {
                $rating_query[] = array(
                    'key' => '_wc_average_rating',
                    'value' => array(
                        $p_rating - 1,
                        (int)$p_rating
                    ),
                    'type' => 'DECIMAL(10, 3)',
                    'compare' => 'BETWEEN',
                );
            }
        }
    }
    else {
        $range_value = $product_rating_raw ? explode( ';', $product_rating_raw ) : array();
        if (count($range_value) == 1) {
            if ($range_value[0] == 0) {
                $rating_query = array(
                    'key' => '_wc_average_rating',
                    'value' => $range_value[0],
                );
            }
            else {
                $rating_query = array(
                    'key' => '_wc_average_rating',
                    'value' => array(
                        $range_value[0] - 1,
                        (int)$range_value[0]
                    ),
                    'type' => 'DECIMAL(10, 3)',
                    'compare' => 'BETWEEN'
                );
            }
        }
        else {
            $rating_query = array(
                'key' => '_wc_average_rating',
                'value' => $range_value,
                'compare' => 'BETWEEN',
                'type' => 'DECIMAL(10, 3)'
            );
        }
    }
    return $rating_query;
}

}

