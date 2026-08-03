<?php

// get taxonomy terms of the chosen taxonomy

if (!defined('ABSPATH')) {
    exit;
}

require_once DIVI_AJAX_FILTER_PATH . 'includes/restcalls/shared/rest-utilities.php';

if ( ! function_exists( 'divi_ajax_filter_get_saved_types' ) ) {

add_action('rest_api_init', function () {
    if ( ! defined( 'DIVI_MACHINE_REST_NAMESPACE' ) ) {
        define( 'DIVI_MACHINE_REST_NAMESPACE', 'divi-machine/v1' );
    }
    $args = [
        'methods' => 'GET',
        'callback' => 'divi_ajax_filter_get_saved_types',
        'permission_callback' => 'daf_rest_editor_permission',
    ];
    register_rest_route('divi-ajax-filter/v1', '/get-saved-types', $args);
    register_rest_route(DIVI_MACHINE_REST_NAMESPACE, '/get-saved-types', $args);
});

function divi_ajax_filter_get_saved_types($data) {


    $dmach_acc_types_saved_array = array();
    $saved_types = [];
    if (class_exists('DMACHACC_DiviMachineAccount')) {
        $raw_saved = de_get_option_value('divi-machine-acc', 'dmach_acc_types_saved');
        if (is_array($raw_saved)) {
            $dmach_acc_types_saved_array = $raw_saved;
        }
    }
    foreach ($dmach_acc_types_saved_array as $item) { 

        $saved_types[] = [
            'label' => $item,
            'value' => $item,
        ];
    }
        
        usort($saved_types, function($a, $b) {
            return strcmp($a['label'], $b['label']);
        });

    return new WP_REST_Response($saved_types, 200);
}

}
