<?php

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
} 

$loop_parts = glob( DIVI_AJAX_FILTER_PATH . 'common/Shared/post-loop-query/loop-parts/*/*/*.php' );
$loop_parts_2 = glob( DIVI_AJAX_FILTER_PATH . 'common/Shared/post-loop-query/loop-parts/*/*.php' );

$loop_parts = array_merge( $loop_parts, $loop_parts_2 );

foreach ( (array) $loop_parts as $loop_part ) {
  if ( $loop_part ) {
    require_once $loop_part;
  }
}

