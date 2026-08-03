<?php
// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'display_loop_layout' ) ) {

/**
 * Render a loop layout and return its HTML.
 *
 * @param int|string $loop_layout      The layout post ID.
 * @param string     $post_type_choose The post type (e.g. 'product').
 *
 * @return string The rendered layout HTML.
 */
function display_loop_layout( $loop_layout, $post_type_choose ) {

	// Bail early if no layout is provided.
	if ( empty( $loop_layout ) ) {
		return '';
	}

	// Determine if we're dealing with a WooCommerce product-type context.
	$is_wc_product = class_exists( 'WooCommerce' ) && in_array(
		$post_type_choose,
		array( 'product', 'product_variation' ),
		true
	);

	ob_start();

	if ( $is_wc_product ) {

		$grid_style = 'grid-col';
		if ( isset( $GLOBALS['gridstyle'] ) && 'masonry' === $GLOBALS['gridstyle'] ) {
			$grid_style = 'grid-item';
		}

		$product_id      = get_the_ID();
		$product_classes = '';

		if ( function_exists( 'wc_get_product_class' ) ) {
			$classes = wc_get_product_class( 'product', $product_id );

			if ( is_array( $classes ) ) {
				// Sanitize each class, just to be safe.
				$classes = array_map( 'sanitize_html_class', $classes );
				$product_classes = implode( ' ', $classes );
			}
		}

		$current_post_type = get_post_type( $product_id );
		
		// Get terms for filtering classes
		$terms = wp_get_object_terms( $product_id, get_object_taxonomies( $current_post_type ) );
		$terms_array = array();
		if ( ! empty( $terms ) && ! is_wp_error( $terms ) ) {
			foreach ( $terms as $term_obj ) {
				$terms_array[] = $term_obj->taxonomy . '-' . $term_obj->slug;
			}
		}
		$terms_string = implode( " ", $terms_array );

		printf(
			'<li class="%1$s dmach-grid-item %2$s %3$s post_id_%4$s" data-id="%4$s" data-posttype="%5$s">',
			esc_attr( $grid_style ),
			esc_attr( $product_classes ),
			esc_attr( $terms_string ),
			esc_attr( $product_id ),
			esc_attr( $current_post_type )
		);
		echo '<div class="grid-item-cont">';

	} else {

		// Non-product wrapper.
		$current_post_id = get_the_ID();
		$current_post_type = get_post_type( $current_post_id );
		
		// Get terms for filtering classes
		$terms = wp_get_object_terms( $current_post_id, get_object_taxonomies( $current_post_type ) );
		$terms_array = array();
		if ( ! empty( $terms ) && ! is_wp_error( $terms ) ) {
			foreach ( $terms as $term_obj ) {
				$terms_array[] = $term_obj->taxonomy . '-' . $term_obj->slug;
			}
		}
		$terms_string = implode( " ", $terms_array );
		
		echo '<div class="grid-col dmach-grid-item ' . esc_attr( $terms_string ) . ' post_id_' . esc_attr( $current_post_id ) . '" data-id="' . esc_attr( $current_post_id ) . '" data-posttype="' . esc_attr( $current_post_type ) . '">';
		echo '<div class="grid-item-cont">';
	}

	// Ensure the layout post exists.
	$loop_layout_post = get_post( $loop_layout );

	if ( $loop_layout_post instanceof WP_Post ) {

		// Get the current post ID for dynamic content context.
		// This ensures Divi 5 dynamic data (ACF fields, etc.) uses the correct post.
		$current_loop_post_id = ! empty( $GLOBALS['daf_loop_post_id'] )
			? (int) $GLOBALS['daf_loop_post_id']
			: get_the_ID();

		// Render the layout using the helper function, passing the current post context.
		$rendered = daf_rest_render_divi_layout( $loop_layout, $current_loop_post_id );
		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Divi/REST output; do not use divi_ajax_filter_esc_previously() here: it runs wp_kses_post and strips the <style> block daf_rest_render_divi_layout() prepends for module/preset CSS.
		echo function_exists( 'divi_ajax_filter_esc_previously' ) ? divi_ajax_filter_esc_previously( $rendered ) : $rendered;
	}

	// Close the wrapper.
	if ( $is_wc_product ) {
		echo '</div></li>';
	} else {
		echo '</div></div>';
	}

	return ob_get_clean();
}

}

