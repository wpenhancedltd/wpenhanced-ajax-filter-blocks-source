<?php
// Prevent direct access.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'daf_offset_posts' ) ) {

function daf_offset_posts( $args ) {
	if ( isset( $args['offset'] ) && $args['offset'] > 0 ) {
		$manual_offset = (int) $args['offset'];

		// Copy and adjust arguments for the offset query.
		$offset_args = $args;
		$offset_args['posts_per_page'] = $manual_offset;

		unset( $offset_args['offset'], $offset_args['paged'] );

		// Ignore sticky posts so order isn't affected.
		$offset_args['ignore_sticky_posts'] = true;

		// Run the offset query.
		$offset_query = new WP_Query( $offset_args );

		$offset_ids = wp_list_pluck( $offset_query->posts, 'ID' );

		wp_reset_postdata();

		if ( ! empty( $offset_ids ) ) {
			if ( empty( $args['post__not_in'] ) || ! is_array( $args['post__not_in'] ) ) {
				$args['post__not_in'] = array();
			}
			$args['post__not_in'] = array_merge( $args['post__not_in'], $offset_ids );
		}

		unset( $args['offset'] );
	}

	// Ensure main query also ignores sticky posts.
	$args['ignore_sticky_posts'] = true;

	return $args;
}

}

