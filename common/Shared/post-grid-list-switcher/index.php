<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'grid_list_switcher' ) ) {

function grid_list_switcher($grid_list_cookie_time, $grid_class, $list_class, $gutenberg = false, $gridViewIcon = '', $listViewIcon = '') {
    ob_start();
    ?>
    <div class="divi-engine-grid-list-view-switcher no-results-layout" data-cookie-time="<?php echo esc_attr( $grid_list_cookie_time ) ?>">
        <?php if($gutenberg){ ?>
          <button type="button" data-grid-list-type="grid" class="divi-engine-grid-view <?php echo esc_attr( $grid_class ) ?>" aria-label="<?php echo esc_attr__( 'Switch to grid view', 'divi-ajax-filter' ); ?>"><?php echo render_svg_from_array($gridViewIcon); //phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></button>
          <button type="button" data-grid-list-type="list" class="divi-engine-list-view <?php echo esc_attr( $list_class ) ?>" aria-label="<?php echo esc_attr__( 'Switch to list view', 'divi-ajax-filter' ); ?>"><?php echo render_svg_from_array($listViewIcon); //phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></button> 
        <?php } else{ ?>
          <button type="button" data-grid-list-type="grid" class="divi-engine-grid-view <?php echo esc_attr( $grid_class ) ?>" aria-label="<?php echo esc_attr__( 'Switch to grid view', 'divi-ajax-filter' ); ?>"></button>
          <button type="button" data-grid-list-type="list" class="divi-engine-list-view <?php echo esc_attr( $list_class ) ?>" aria-label="<?php echo esc_attr__( 'Switch to list view', 'divi-ajax-filter' ); ?>"></button>
        <?php } ?>
    </div>    
    <?php
    $output = ob_get_clean();
    return $output;
}

function camel_to_kebab( $string ) {
  return strtolower( preg_replace( '/([a-z])([A-Z])/', '$1-$2', $string ) );
}

function render_svg_from_array( $svg_array ) {
  if ( ! is_array( $svg_array ) || empty( $svg_array['props'] ) ) {
      return '';
  }

  $svg_props = $svg_array['props'];
  $path_props = $svg_props['children']['props'] ?? [];

  // Build <svg> attributes
  $svg_attr_string = '';
  foreach ( $svg_props as $attr => $value ) {
      if ( $attr !== 'children' ) {
          $attr_name = camel_to_kebab( $attr );
          $svg_attr_string .= esc_attr( $attr_name ) . '="' . esc_attr( $value ) . '" ';
      }
  }

  // Build <path> attributes
  $path_attr_string = '';
  foreach ( $path_props as $attr => $value ) {
      $attr_name = camel_to_kebab( $attr );
      $path_attr_string .= esc_attr( $attr_name ) . '="' . esc_attr( $value ) . '" ';
  }

  return '<svg ' . trim( $svg_attr_string ) . ' width="24" height="24"><path ' . trim( $path_attr_string ) . ' /></svg>';
}

}