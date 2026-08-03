<?php
/**
 * Public (unauthenticated) query helpers for filter URLs.
 *
 * @package Divi_Ajax_Filter
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Read a public GET query argument using filter_input, then sanitize.
 * Used for shareable filter URLs where a nonce is not applicable.
 *
 * @param string $key Query parameter name.
 * @return string Sanitized value or empty string.
 */
function divi_ajax_filter_get_public_get_param( $key ) {
	$key = sanitize_key( (string) $key );
	if ( '' === $key ) {
		return '';
	}

	// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Public shareable filter URLs.
	if ( ! isset( $_GET[ $key ] ) ) {
		return '';
	}

	// phpcs:ignore WordPress.Security.NonceVerification.Recommended, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- Sanitized below.
	$raw = wp_unslash( $_GET[ $key ] );
	if ( ! is_scalar( $raw ) || '' === $raw ) {
		return '';
	}

	return sanitize_text_field( (string) $raw );
}
