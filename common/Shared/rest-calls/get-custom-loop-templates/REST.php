<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

require_once DIVI_AJAX_FILTER_PATH . 'includes/restcalls/shared/rest-utilities.php';

if ( ! function_exists( 'divi_ajax_filter_get_custom_post_loop_templates' ) ) {

// create rest end point to get the post title from the first post
add_action( 'rest_api_init', function () {
    if ( ! defined( 'DIVI_MACHINE_REST_NAMESPACE' ) ) {
        define( 'DIVI_MACHINE_REST_NAMESPACE', 'divi-machine/v1' );
    }
    $args = array(
        'methods'             => 'GET',
        'callback'            => 'divi_ajax_filter_get_custom_post_loop_templates',
        'permission_callback' => 'daf_rest_editor_permission',
    );
    register_rest_route( 'divi-ajax-filter/v1', '/get-custom-loop-templates', $args );
    register_rest_route( DIVI_MACHINE_REST_NAMESPACE, '/get-custom-loop-templates', $args );
} );

function divi_ajax_filter_get_custom_post_loop_templates( $data ) {

  
  $get_custom_loop_templates = array();

  $child_theme_directory = get_stylesheet_directory();
  $template_directory = $child_theme_directory . '/divi-ajax-filter/loop-templates/'; 

  if (is_dir($template_directory)) {

    $get_custom_loop_templates['none'] = array('label' => 'None');

    // Get a list of template files in the directory
    $files = scandir($template_directory);
    // Filter out directories and non-template files
    foreach($files as $file) {
        // Check if it's a file and not a directory
        if(is_file("$template_directory/$file")) {
            $file = str_replace('...', '', $file);
            $file_name = str_replace(' ', '-', $file);
            $get_custom_loop_templates[$file_name] = array('label' => $file);
        }
    }

  } else {
    $get_custom_loop_templates['none'] = array('label' => 'None');
    $get_custom_loop_templates['custom-template.php'] = array('label' => 'custom-template.php');
  }

  // return 

  return new WP_REST_Response($get_custom_loop_templates, 200); // Ensure a proper REST response
}

}
