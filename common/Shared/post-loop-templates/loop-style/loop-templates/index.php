<?php 
// if accessed directly, exit

if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'display_loop_templates' ) ) {

function display_loop_templates($loop_templates, $shortcodeName, $show_featured_image, $show_read_more, $read_more_text, $show_author, $show_date, $date_format, $show_categories, $show_categories_count, $show_tags, $show_content, $excerpt_length, $excerpt_more, $show_comments, $meta_separator, $show_add_to_cart, $show_excerpt, $show_variations, $gridStyle, $contentVisibility, $loopTemplatesCustom, $buttonIcon = '', $buttonPlace = '', $buttonBgVideo = '', $show_title = 'on', $button_fullwidth = 'off', $card_border_width = '0px', $card_border_style = 'solid', $card_border_color = '#000000', $card_border_side = 'all', $card_border_radius_top_left = '0px', $card_border_radius_top_right = '0px', $card_border_radius_bottom_left = '0px', $card_border_radius_bottom_right = '0px', $card_box_shadow_type = 'none', $card_box_shadow_h = '0em', $card_box_shadow_v = '0em', $card_box_shadow_blur = '0.3em', $card_box_shadow_spread = '0', $card_box_shadow_color = '#000000', $card_box_shadow_position = 'outerShadow', $card_spacing_margin_top = '0', $card_spacing_margin_right = '0', $card_spacing_margin_bottom = '0', $card_spacing_margin_left = '0', $card_spacing_padding_top = '0', $card_spacing_padding_right = '0', $card_spacing_padding_bottom = '0', $card_spacing_padding_left = '0', $image_border_width = '0px', $image_border_style = 'solid', $image_border_color = '#000000', $image_border_side = 'all', $image_border_radius_top_left = '0px', $image_border_radius_top_right = '0px', $image_border_radius_bottom_left = '0px', $image_border_radius_bottom_right = '0px', $image_box_shadow_type = 'none', $image_box_shadow_h = '0em', $image_box_shadow_v = '0em', $image_box_shadow_blur = '0.3em', $image_box_shadow_spread = '0', $image_box_shadow_color = '#000000', $image_box_shadow_position = 'outerShadow', $image_spacing_margin_top = '0', $image_spacing_margin_right = '0', $image_spacing_margin_bottom = '0', $image_spacing_margin_left = '0', $image_spacing_padding_top = '0', $image_spacing_padding_right = '0', $image_spacing_padding_bottom = '0', $image_spacing_padding_left = '0', $featured_image_size = 'full', $excerpt_functionality = 'expand') {
    ob_start();
    if ($loop_templates == 'custom-template') {

      if (file_exists(get_stylesheet_directory() . '/divi-ajax-filter/loop-templates/' . $loopTemplatesCustom)) {
          include(get_stylesheet_directory() . '/divi-ajax-filter/loop-templates/' . $loopTemplatesCustom);
      } else if (file_exists(get_stylesheet_directory() . '/divi-ajax-filter/loop-templates/custom-template.php')) {
          include(get_stylesheet_directory() . '/divi-ajax-filter/loop-templates/custom-template.php');
      } else {
          // if not, include the file from the plugin
          include(DIVI_AJAX_FILTER_PATH . 'lib/loop-templates/'.$loopTemplatesCustom);
      }

    } else {

      // if $loop_templates != 'custom-template', include the file from the plugin
      include(DIVI_AJAX_FILTER_PATH . 'lib/loop-templates/'.$loop_templates.'.php');

    }

    $layout = ob_get_clean();

    return $layout;
    
}

}

