<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'wishlist_posts' ) ) {

function wishlist_posts($post_type_choose, $post_display_type, $args, $saved_type = 'wishlist') {
    $user_id = get_current_user_id();
    $wishlist_ids = array();

    if ( empty( $saved_type ) ) {
        $saved_type = 'wishlist';
    }

    if ( $user_id != 0 ) {
        if ( class_exists( 'DMACHACC_DiviMachineAccount' ) ) {
            $saved_type_settings = get_user_meta( $user_id, 'machine_' . $saved_type, true );
            if ( is_array( $saved_type_settings ) ) {
                foreach ( $post_type_choose as $type ) {
                    if ( ! empty( $saved_type_settings[ $type ] ) ) {
                        $wishlist_ids = array_merge( $wishlist_ids, (array) $saved_type_settings[ $type ] );
                    }
                }
            }
        } elseif ( function_exists( 'daf_is_bodycommerce_wishlist_enabled' ) && daf_is_bodycommerce_wishlist_enabled() ) {
            $get_wishlist_settings = get_user_meta( $user_id, 'bc_wishlist_compare_' . $post_display_type, true );
            if ( is_array( $get_wishlist_settings ) ) {
                foreach ( $post_type_choose as $type ) {
                    if ( ! empty( $get_wishlist_settings[ $type ] ) ) {
                        $wishlist_ids = array_merge( $wishlist_ids, (array) $get_wishlist_settings[ $type ] );
                    }
                }
            }
        }
    }

    $wishlist_ids = array_unique( array_filter( $wishlist_ids ) );

    if ( ! empty( $wishlist_ids ) ) {
        $args['post__in'] = $wishlist_ids;
    } else {
        $args['post__in'] = array( '9824139842183412321348912' );
    }

    return $args;
}

}
