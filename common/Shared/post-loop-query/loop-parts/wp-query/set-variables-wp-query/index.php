<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'daf_set_variables_wp_query' ) ) {

function daf_set_variables_wp_query($wp_query, $curernt_custom_cat ) {

    $curernt_custom_cat_terms = "";

        if (isset($wp_query->query_vars["tax_query"])) {
            foreach($wp_query->query_vars["tax_query"] as $item) {
                if (isset($item['taxonomy'])){
                    if (strpos($item['taxonomy'], '_cat') !== false) {
                        $curernt_custom_cat = $item['taxonomy'];
                        $curernt_custom_cat_terms = $item['terms'];

                        if (is_array($curernt_custom_cat_terms)) {
                            $curernt_custom_cat_terms = implode (", ", $curernt_custom_cat_terms);
                        }
                    } else if (strpos($item['taxonomy'], '_tag') !== false) {
                        $curernt_custom_cat = $item['taxonomy'];
                        $curernt_custom_cat_terms = $item['terms'];

                        if (is_array($curernt_custom_cat_terms)) {
                            $curernt_custom_cat_terms = implode (", ", $curernt_custom_cat_terms);
                        }
                    }
                }
            }
        }

        if (isset($wp_query->query['author_name'])) {
            $authorname = $wp_query->query['author_name'];
        } else {
            $authorname = "";
        }

    return array(
        'curernt_custom_cat' => $curernt_custom_cat,
        'curernt_custom_cat_terms' => $curernt_custom_cat_terms,
        'authorname' => $authorname
    );
 
}

}

