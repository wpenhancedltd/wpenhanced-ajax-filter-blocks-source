<?php 
// if accessed directly, exit

if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'display_loop_shortcode' ) ) {

function display_loop_shortcode($shortcode) {

    ob_start();
    $shortcode = '[' . $shortcode . ']';
    echo do_shortcode($shortcode);

    $layout = ob_get_clean();

    return $layout;
    
}

}
