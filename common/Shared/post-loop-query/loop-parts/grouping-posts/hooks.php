<?php
// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Group-by-taxonomy (initial page load + post-loop-query).
 *
 * These filters existed only in Blocks Pro. The core Archive Loop renderer uses
 * `divi_ajax_filter_get_post_loop_query()` on the server too, so we need the
 * same hooks available to ensure grouped output is ordered deterministically
 * on initial page load (no repeated group headings).
 */

// Enable grouping when module setting is on.
if ( ! has_filter( 'divi_ajax_filter_postloop_query_grouping_post_object_filter' ) ) {
    add_filter(
        'divi_ajax_filter_postloop_query_grouping_post_object_filter',
        function( $default, $groupping_post_object ) {
            return isset( $groupping_post_object ) && $groupping_post_object === 'on';
        },
        10,
        2
    );
}

// Apply grouping SQL/ordering to query args.
if ( ! has_filter( 'divi_ajax_filter_postloop_query_grouping_posts_args' ) ) {
    add_filter(
        'divi_ajax_filter_postloop_query_grouping_posts_args',
        function( $args, $groupping_taxonomy ) {
            if ( empty( $groupping_taxonomy ) || $groupping_taxonomy === 'none' ) {
                return $args;
            }
            if ( ! function_exists( 'grouping_posts' ) ) {
                return $args;
            }

            $grouping_args = grouping_posts( $groupping_taxonomy );
            if ( empty( $grouping_args ) ) {
                return $args;
            }

            return array_merge( $args, $grouping_args );
        },
        10,
        2
    );
}

