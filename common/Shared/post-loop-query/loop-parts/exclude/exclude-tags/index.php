<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'exclude_tag_query' ) ) {

function exclude_tag_query($post_type_choose, $exclude_tags, $use_and_logic = false) {
    
    $relation = $use_and_logic ? 'AND' : 'OR';
    $tax_query = array( 'relation' => $relation );
    $exclude_tags = is_array($exclude_tags) ? $exclude_tags : explode(',', $exclude_tags);
    if ($exclude_tags && count($exclude_tags) > 0) {
        foreach ($post_type_choose as $key => $post_type ) {
            $ending = "_tag";
            $cat_key = $post_type . $ending;

            $tax_query[] = array(
                'taxonomy'  => $cat_key,
                'field'     => 'slug',
                'terms'     => $exclude_tags,
                'operator' => 'NOT IN'
            );
        }
    }
    return $tax_query;
}

}
