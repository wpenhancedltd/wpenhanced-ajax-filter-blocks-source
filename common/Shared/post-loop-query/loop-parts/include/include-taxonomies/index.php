<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'include_taxonomy_query' ) ) {

/**
 * Build tax_query for included custom taxonomy terms, with optional explicit exclusions.
 *
 * Include list = posts must match at least one included term (IN).
 * Exclude list = posts must not have any excluded term (NOT IN).
 * Does not treat non-included terms as forbidden — multi-term posts stay visible.
 *
 * @param string       $custom_tax_choose Taxonomy slug.
 * @param string|array $include_taxomony  Comma-separated or array of term slugs to include.
 * @param string|array $exclude_taxomony  Optional comma-separated or array of term slugs to exclude.
 * @return array tax_query clause or empty array.
 */
function include_taxonomy_query( $custom_tax_choose, $include_taxomony, $exclude_taxomony = '' ) {
    $custom_tax_choose = is_string( $custom_tax_choose ) ? trim( $custom_tax_choose ) : '';

    if ( '' === $custom_tax_choose || 'none' === $custom_tax_choose ) {
        return array();
    }

    $normalize_terms = static function ( $terms ) {
        $terms = is_array( $terms ) ? $terms : explode( ',', (string) $terms );
        return array_values(
            array_filter(
                array_map(
                    static function ( $term ) {
                        return trim( str_replace( ' ', '', (string) $term ) );
                    },
                    $terms
                )
            )
        );
    };

    $include_terms = $normalize_terms( $include_taxomony );
    $exclude_terms = $normalize_terms( $exclude_taxomony );

    if ( empty( $include_terms ) && empty( $exclude_terms ) ) {
        return array();
    }

    $tax_query = array( 'relation' => 'AND' );

    if ( ! empty( $include_terms ) ) {
        $tax_query[] = array(
            'taxonomy' => $custom_tax_choose,
            'field'    => 'slug',
            'terms'    => $include_terms,
            'operator' => 'IN',
        );
    }

    if ( ! empty( $exclude_terms ) ) {
        $tax_query[] = array(
            'taxonomy' => $custom_tax_choose,
            'field'    => 'slug',
            'terms'    => $exclude_terms,
            'operator' => 'NOT IN',
        );
    }

    if ( count( $tax_query ) === 1 ) {
        return $tax_query[0];
    }

    return $tax_query;
}

}
