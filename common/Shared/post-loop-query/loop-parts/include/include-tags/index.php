<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'include_tag_query' ) ) {

function include_tag_query($post_type_choose, $include_tags, $use_and_logic = false) {

    // if include_tags is array
    if (is_array($include_tags)) {
        $include_tags_arr = $include_tags;
    } else {
        $include_tags_arr = explode(',', $include_tags);
    }

    $relation = $use_and_logic ? 'AND' : 'OR';
    $tax_query = array( 'relation' => $relation );

    // if post_type_choose is not an array, convert it to an array
    if ( !is_array($post_type_choose) ) {
        $post_type_choose = explode(',', $post_type_choose);
    }
    if ($include_tags_arr && count($include_tags_arr) > 0) {
        foreach ($post_type_choose as $key => $post_type ) {
                $ending = "_tag";
                $cat_key = $post_type . $ending;

                $tax_query[] = array(
                    'taxonomy'  => $cat_key,
                    'field'     => 'slug',
                    'terms'     => $include_tags_arr,
                    'operator' => 'IN'
                );
        }
    }
    return $tax_query;

}

}
