<?php

// get taxonomy terms of the chosen taxonomy

if (!defined('ABSPATH')) {
    exit;
}

require_once DIVI_AJAX_FILTER_PATH . 'includes/restcalls/shared/rest-utilities.php';

if ( ! function_exists( 'divi_ajax_filter_get_chosen_taxonomy_terms' ) ) {

add_action('rest_api_init', function () {
    if ( ! defined( 'DIVI_MACHINE_REST_NAMESPACE' ) ) {
        define( 'DIVI_MACHINE_REST_NAMESPACE', 'divi-machine/v1' );
    }

    $args = [
        'methods'             => 'GET',
        'callback'            => 'divi_ajax_filter_get_chosen_taxonomy_terms',
        'permission_callback' => 'daf_rest_editor_permission',
    ];

    register_rest_route( 'divi-ajax-filter/v1', '/get-taxonomy-terms', $args );
    register_rest_route( DIVI_MACHINE_REST_NAMESPACE, '/get-taxonomy-terms', $args );
});

function divi_ajax_filter_get_chosen_taxonomy_terms($data) {


    $taxonomies = [];

    $chosenTaxonomy = $data->get_param('dynamicData');

    if ($chosenTaxonomy) {
        $terms = get_terms([
            'taxonomy' => $chosenTaxonomy,
            'hide_empty' => false,
        ]);

        if (!is_wp_error($terms) && !empty($terms)) {
            foreach ($terms as $term) {
                if ($term instanceof WP_Term) {
                    $taxonomies[] = [
                        'label' => $term->name,
                        'value' => $term->slug,
                    ];
                }
            }

            // Optional: sort alphabetically
            usort($taxonomies, function($a, $b) {
                return strcmp($a['label'], $b['label']);
            });
        }
    }
    
    return new WP_REST_Response($taxonomies, 200);
}

}
