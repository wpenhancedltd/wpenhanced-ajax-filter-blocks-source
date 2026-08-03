<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'daf_is_bodycommerce_wishlist_enabled' ) ) {
	/**
	 * Whether Divi BodyCommerce wishlist is enabled.
	 * Matches D4 checks and legacy checkbox values (1, on).
	 *
	 * @return bool
	 */
	function daf_is_bodycommerce_wishlist_enabled() {
		if ( ! defined( 'DE_DB_WOO_VERSION' ) || ! function_exists( 'get_bodycommerce_option' ) ) {
			return false;
		}

		$value = get_bodycommerce_option( 'wishlist_enable' );

		return $value == '1' || $value === 'on' || $value === true || $value === 1;
	}
}
