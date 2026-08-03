<?php

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

$loop_parts = glob( DIVI_AJAX_FILTER_PATH . 'common/Shared/post-loop-templates/loop-style/*/*.php' );

foreach ( (array) $loop_parts as $loop_part ) {
  if ( $loop_part ) {
    require_once $loop_part;
  }
}

