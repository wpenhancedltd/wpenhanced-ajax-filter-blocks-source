<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

require_once dirname( __DIR__, 2 ) . '/daf-field-compat.php';

if ( ! function_exists( 'sorting_acf_date_picker' ) ) {

/**
 * Build WP_Query sorting/filter args for an ACF date picker field.
 *
 * @param string $acf_date_picker_field       Start (primary) ACF date field key/name.
 * @param string $acf_date_picker_method      Date method key.
 * @param int|string $acf_date_picker_custom_day Custom day count for today_30 / past_30.
 * @param string $order_asc_desc              ASC or DESC.
 * @param string $acf_date_picker_end_field   Optional end-date ACF field for today_future_ongoing.
 * @return array
 */
function sorting_acf_date_picker($acf_date_picker_field, $acf_date_picker_method, $acf_date_picker_custom_day, $order_asc_desc, $acf_date_picker_end_field = '') {
  $meta_query = [];
  $acf_get = daf_loop_get_field_object( $acf_date_picker_field );
  if ( empty( $acf_get ) || ! is_array( $acf_get ) || empty( $acf_get['name'] ) ) {
    return array();
  }
  $field_orderby = 'meta_value_num';
  $meta_type = 'DATE';
  if ( $acf_get['type'] == 'date_time_picker' ) {
    $field_orderby = 'meta_value';
    $meta_type = 'DATETIME';
  }

  $today = gmdate( 'Y-m-d' );

  if ($acf_date_picker_method == 'today') {

    $args['meta_key'] = $acf_get['name'];
    $args['orderby'] = array( $field_orderby => $order_asc_desc );

    $meta_query[] = array(
      'key' => $acf_get['name'],
      'compare' => '=',
      'value' => $today,
      'type' => 'DATE'
    );

  } elseif ($acf_date_picker_method == 'today_future') {

    $args['meta_key'] = $acf_get['name'];
    $args['orderby'] = array( $field_orderby => $order_asc_desc );

    $meta_query[] = array(
      'key' => $acf_get['name'],
      'compare' => '>=',
      'value' => $today,
      'type' => $meta_type
    );
    if ($acf_get['type'] == 'date_time_picker') {
      $args['meta_type'] = 'DATETIME';
    }
  } elseif ($acf_date_picker_method == 'today_future_ongoing') {

    $args['meta_key'] = $acf_get['name'];
    $args['orderby'] = array( $field_orderby => $order_asc_desc );

    $end_field = is_string( $acf_date_picker_end_field ) ? trim( $acf_date_picker_end_field ) : '';
    $end_get = ( $end_field !== '' && $end_field !== 'none' )
      ? daf_loop_get_field_object( $end_field )
      : null;
    $end_meta_key = ( ! empty( $end_get ) && is_array( $end_get ) && ! empty( $end_get['name'] ) )
      ? $end_get['name']
      : '';

    if ( $end_meta_key === '' ) {
      // No end field configured — same as Today and Future on the start field.
      $meta_query[] = array(
        'key' => $acf_get['name'],
        'compare' => '>=',
        'value' => $today,
        'type' => $meta_type
      );
    } else {
      $end_meta_type = $meta_type;
      if ( ! empty( $end_get['type'] ) && $end_get['type'] === 'date_time_picker' ) {
        $end_meta_type = 'DATETIME';
      }

      // Upcoming (start today/future) OR still running (end today/future).
      // Keep as one nested OR clause so callers that append meta_query items stay valid.
      $meta_query[] = array(
        'relation' => 'OR',
        array(
          'key' => $acf_get['name'],
          'compare' => '>=',
          'value' => $today,
          'type' => $meta_type,
        ),
        array(
          'key' => $end_meta_key,
          'compare' => '>=',
          'value' => $today,
          'type' => $end_meta_type,
        ),
      );
    }

    if ($acf_get['type'] == 'date_time_picker') {
      $args['meta_type'] = 'DATETIME';
    }
  } elseif ($acf_date_picker_method == 'today_30') {

            $args['meta_key'] = $acf_get['name'];
    $args['orderby'] = array( $field_orderby => $order_asc_desc );

    $meta_query[] = array(
    'key' => $acf_get['name'],
    'compare' => '>=',
    'value' => $today,
    'type' => $meta_type
    );

            $meta_query[] = array(
      'key' => $acf_get['name'],
      'compare' => '<=',
      'value' => gmdate("Y-m-d", strtotime("+".$acf_date_picker_custom_day." days")),
      'type' => $meta_type
            );
    if ($acf_get['type'] == 'date_time_picker') {
      $args['meta_type'] = 'DATETIME';
    }
  } elseif ($acf_date_picker_method == 'before_today') {
        
    $args['meta_key'] = $acf_get['name'];
    $args['orderby'] = array( $field_orderby => $order_asc_desc );

    $meta_query[] = array(
      'key' => $acf_get['name'],
      'compare' => '<',
      'value' => $today,
      'type' => $meta_type
    );
  } elseif ($acf_date_picker_method == 'last_week') {
        
    $args['meta_key'] = $acf_get['name'];
    $args['orderby'] = array( $field_orderby => $order_asc_desc );

    $meta_query[] = array(
      'key' => $acf_get['name'],
      'compare' => 'BETWEEN',
      'value' => array(gmdate("Y-m-d", strtotime("-7 days")), $today),
      'type' => $meta_type
    );
    if ($acf_get['type'] == 'date_time_picker') {
      $args['meta_type'] = 'DATETIME';
    }
  } elseif ($acf_date_picker_method == 'past_30') {
        
    $args['meta_key'] = $acf_get['name'];
    $args['orderby'] = array( $field_orderby => $order_asc_desc );

    $meta_query[] = array(
      'key' => $acf_get['name'],
      'compare' => 'BETWEEN',
      'value' => array(gmdate("Y-m-d", strtotime("-".$acf_date_picker_custom_day." days")), gmdate('Y-m-d',strtotime("-1 days"))),
      'type' => $meta_type
    );
    if ($acf_get['type'] == 'date_time_picker') {
      $args['meta_type'] = 'DATETIME';
    }
  } else {

    if ($acf_get['type'] == 'date_time_picker') {
                $args['orderby'] = array( 'meta_value' => $order_asc_desc );
      $args['meta_type'] = 'DATETIME';
    } else if ( $acf_get['type'] == 'date_picker' ) {
              $args['orderby'] = array( 'meta_value_num' => $order_asc_desc );
    } else {
                $args['orderby'] = array( 'meta_value' => $order_asc_desc );
    }
    $args['meta_key'] = $acf_get['name'];

  }

  $args['meta_query'] = $meta_query;

  return ($args);

}

}

if ( ! function_exists( 'daf_apply_sorting_acf_date_picker' ) ) {
  /**
   * Default handler for daf_postloop_query_sorting_acf_date_picker.
   *
   * @param array  $args Query args.
   * @param string $acf_date_picker_field Start date field.
   * @param string $acf_date_picker_method Method key.
   * @param mixed  $acf_date_picker_custom_day Custom day count.
   * @param string $order_asc_desc ASC|DESC.
   * @param string $acf_date_picker_end_field Optional end date field.
   * @return array
   */
  function daf_apply_sorting_acf_date_picker( $args, $acf_date_picker_field, $acf_date_picker_method, $acf_date_picker_custom_day, $order_asc_desc, $acf_date_picker_end_field = '' ) {
    if ( ! function_exists( 'sorting_acf_date_picker' ) ) {
      return $args;
    }
    $sort_date_picker = sorting_acf_date_picker(
      $acf_date_picker_field,
      $acf_date_picker_method,
      $acf_date_picker_custom_day,
      $order_asc_desc,
      $acf_date_picker_end_field
    );
    if ( empty( $sort_date_picker ) || ! is_array( $sort_date_picker ) ) {
      return $args;
    }

    $new_meta = isset( $sort_date_picker['meta_query'] ) && is_array( $sort_date_picker['meta_query'] )
      ? $sort_date_picker['meta_query']
      : array();
    unset( $sort_date_picker['meta_query'] );

    $args = array_merge( $args, $sort_date_picker );

    if ( ! empty( $new_meta ) ) {
      $existing = isset( $args['meta_query'] ) && is_array( $args['meta_query'] ) ? $args['meta_query'] : array();
      $existing_items = array();
      foreach ( $existing as $key => $item ) {
        if ( $key === 'relation' ) {
          continue;
        }
        if ( is_array( $item ) && ! empty( $item ) ) {
          $existing_items[] = $item;
        }
      }
      if ( ! empty( $existing_items ) ) {
        $args['meta_query'] = array_merge(
          array( 'relation' => 'AND' ),
          $existing_items,
          $new_meta
        );
      } else {
        $args['meta_query'] = $new_meta;
      }
    }

    return $args;
  }
}

if ( ! has_filter( 'daf_postloop_query_sorting_acf_date_picker', 'daf_apply_sorting_acf_date_picker' ) ) {
  add_filter( 'daf_postloop_query_sorting_acf_date_picker', 'daf_apply_sorting_acf_date_picker', 10, 6 );
}
