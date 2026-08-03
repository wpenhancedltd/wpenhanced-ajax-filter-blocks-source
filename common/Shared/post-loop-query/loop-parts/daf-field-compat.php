<?php
/**
 * Shared post-loop-query: resolve field definitions without assuming Divi Machine FieldProvider.
 *
 * - When \DiviMachine\Classes\FieldProvider is available (Divi Machine D5), use it (ACF/SCF/Pods/Toolset/Meta Box, etc.).
 * - Otherwise fall back to ACF/SCF-style get_field_object() / get_sub_field_object() when those functions exist
 *   (e.g. Ajax Filter-only installs).
 *
 * @package DiviAjaxFilter
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'daf_loop_get_field_object' ) ) {
	/**
	 * @param string      $field_name Field key or name.
	 * @param int|false|null $post_id  Optional post ID for context (false omits second arg for ACF fallback).
	 * @return array|false|null Field object array or empty/false when unknown.
	 */
	function daf_loop_get_field_object( $field_name, $post_id = null ) {
		if ( class_exists( '\DiviMachine\Classes\FieldProvider' ) ) {
			return \DiviMachine\Classes\FieldProvider::get_field_object( $field_name, $post_id );
		}
		if ( ! function_exists( 'get_field_object' ) ) {
			return false;
		}
		if ( null === $post_id || false === $post_id || '' === $post_id ) {
			return get_field_object( $field_name );
		}
		return get_field_object( $field_name, $post_id );
	}
}

if ( ! function_exists( 'daf_loop_get_sub_field_object' ) ) {
	/**
	 * @param string $field_name Field key or name.
	 * @return array|false|null
	 */
	function daf_loop_get_sub_field_object( $field_name ) {
		if ( class_exists( '\DiviMachine\Classes\FieldProvider' ) ) {
			return \DiviMachine\Classes\FieldProvider::get_sub_field_object( $field_name );
		}
		if ( ! function_exists( 'get_sub_field_object' ) ) {
			return false;
		}
		return get_sub_field_object( $field_name );
	}
}
