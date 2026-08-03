<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'daf_normalize_loop_style' ) ) {
	/**
	 * Map legacy Machine Loop loop_style values to Archive Loop equivalents.
	 *
	 * Machine Loop (D4): custom_loop_layout | loop_templates | shortcode
	 * Archive Loop (D4/D5): off | on | shortcode
	 *
	 * @param string $loop_style  Raw loop style from module attrs or AJAX payload.
	 * @param string $loop_layout   Optional custom layout post ID.
	 * @return string Normalized loop style: off, on, or shortcode.
	 */
	function daf_normalize_loop_style( $loop_style, $loop_layout = '' ) {
		$loop_style = is_string( $loop_style ) ? trim( $loop_style ) : (string) $loop_style;

		if ( 'custom_loop_layout' === $loop_style ) {
			return 'off';
		}
		if ( 'loop_templates' === $loop_style ) {
			return 'on';
		}
		if ( in_array( $loop_style, array( 'off', 'on', 'shortcode' ), true ) ) {
			return $loop_style;
		}

		$layout = is_string( $loop_layout ) ? trim( $loop_layout ) : (string) $loop_layout;
		if ( '' !== $layout && 'none' !== strtolower( $layout ) ) {
			return 'off';
		}

		return '' !== $loop_style ? $loop_style : 'on';
	}
}

if ( ! function_exists( 'post_loop_templates' ) ) {

function post_loop_templates(
    $loop_style,
    $loop_templates,
    $shortcodeName,
    $show_featured_image,
    $show_read_more,
    $read_more_text,
    $show_author,
    $show_date,
    $date_format,
    $show_categories,
    $show_categories_count,
    $show_tags,
    $show_content,
    $excerpt_length,
    $excerpt_more,
    $show_comments,
    $meta_separator,
    $loop_layout,
    $show_add_to_cart,
    $show_excerpt,
    $show_variations,
    $gridStyle,
    $contentVisibility,
    $loopTemplatesCustom,
    $post_type_choose,
    $buttonIcon = '',
    $buttonPlace = '',
    $buttonBgVideo = '',
    $show_title = 'on',
    $button_fullwidth = 'off',
    $card_border_width = '0px',
    $card_border_style = 'solid',
    $card_border_color = '#000000',
    $card_border_side = 'all',
    $card_border_radius_top_left = '0px',
    $card_border_radius_top_right = '0px',
    $card_border_radius_bottom_left = '0px',
    $card_border_radius_bottom_right = '0px',
    $card_box_shadow_type = 'none',
    $card_box_shadow_h = '0em',
    $card_box_shadow_v = '0em',
    $card_box_shadow_blur = '0.3em',
    $card_box_shadow_spread = '0',
    $card_box_shadow_color = '#000000',
    $card_box_shadow_position = 'outerShadow',
    $card_spacing_margin_top = '0',
    $card_spacing_margin_right = '0',
    $card_spacing_margin_bottom = '0',
    $card_spacing_margin_left = '0',
    $card_spacing_padding_top = '0',
    $card_spacing_padding_right = '0',
    $card_spacing_padding_bottom = '0',
    $card_spacing_padding_left = '0',
    $image_border_width = '0px',
    $image_border_style = 'solid',
    $image_border_color = '#000000',
    $image_border_side = 'all',
    $image_border_radius_top_left = '0px',
    $image_border_radius_top_right = '0px',
    $image_border_radius_bottom_left = '0px',
    $image_border_radius_bottom_right = '0px',
    $image_box_shadow_type = 'none',
    $image_box_shadow_h = '0em',
    $image_box_shadow_v = '0em',
    $image_box_shadow_blur = '0.3em',
    $image_box_shadow_spread = '0',
    $image_box_shadow_color = '#000000',
    $image_box_shadow_position = 'outerShadow',
    $image_spacing_margin_top = '0',
    $image_spacing_margin_right = '0',
    $image_spacing_margin_bottom = '0',
    $image_spacing_margin_left = '0',
    $image_spacing_padding_top = '0',
    $image_spacing_padding_right = '0',
    $image_spacing_padding_bottom = '0',
    $image_spacing_padding_left = '0',
    $featured_image_size = 'full',
    $excerpt_functionality = 'expand'
) {
    $get_template = '';

    if ( function_exists( 'daf_normalize_loop_style' ) ) {
        $loop_style = daf_normalize_loop_style( $loop_style, $loop_layout );
    }

    if ($loop_style == 'off') {

        $get_template = display_loop_layout($loop_layout, $post_type_choose); 

    } else if ($loop_style == 'on') {

        $get_template = display_loop_templates($loop_templates, $shortcodeName, $show_featured_image, $show_read_more, $read_more_text, $show_author, $show_date, $date_format, $show_categories, $show_categories_count, $show_tags, $show_content, $excerpt_length, $excerpt_more, $show_comments, $meta_separator, $show_add_to_cart, $show_excerpt, $show_variations, $gridStyle, $contentVisibility, $loopTemplatesCustom, $buttonIcon, $buttonPlace, $buttonBgVideo, $show_title, $button_fullwidth, $card_border_width, $card_border_style, $card_border_color, $card_border_side, $card_border_radius_top_left, $card_border_radius_top_right, $card_border_radius_bottom_left, $card_border_radius_bottom_right, $card_box_shadow_type, $card_box_shadow_h, $card_box_shadow_v, $card_box_shadow_blur, $card_box_shadow_spread, $card_box_shadow_color, $card_box_shadow_position, $card_spacing_margin_top, $card_spacing_margin_right, $card_spacing_margin_bottom, $card_spacing_margin_left, $card_spacing_padding_top, $card_spacing_padding_right, $card_spacing_padding_bottom, $card_spacing_padding_left, $image_border_width, $image_border_style, $image_border_color, $image_border_side, $image_border_radius_top_left, $image_border_radius_top_right, $image_border_radius_bottom_left, $image_border_radius_bottom_right, $image_box_shadow_type, $image_box_shadow_h, $image_box_shadow_v, $image_box_shadow_blur, $image_box_shadow_spread, $image_box_shadow_color, $image_box_shadow_position, $image_spacing_margin_top, $image_spacing_margin_right, $image_spacing_margin_bottom, $image_spacing_margin_left, $image_spacing_padding_top, $image_spacing_padding_right, $image_spacing_padding_bottom, $image_spacing_padding_left, $featured_image_size, $excerpt_functionality);

    } else if ($loop_style== 'shortcode') {
        
        $get_template = display_loop_shortcode($shortcodeName);
        
    }

    return $get_template;

}

}
