<?php

if (!defined('ABSPATH')) {
    exit;
}

use ET\Builder\FrontEnd\Module\Style;
require_once DIVI_AJAX_FILTER_PATH . 'includes/restcalls/shared/rest-utilities.php';
add_action('rest_api_init', function () {
    register_rest_route('divi-ajax-filter/v1', '/get-archive-posts', [
        'methods' => 'POST',
        'callback' => 'divi_ajax_filter_get_archive_loop',
        'permission_callback' => 'divi_ajax_filter_rest_editor_permission',
    ]);

    // Get Authors endpoint
    register_rest_route('divi-ajax-filter/v1', '/get-authors', [
        'methods' => 'GET',
        'callback' => function () {
            $authors = get_users([
                'who' => 'authors',
                'fields' => ['ID', 'display_name'],
                'number' => 100
            ]);
            $options = [];
            foreach ($authors as $author) {
                $options[] = [
                    'value' => strval($author->ID),
                    'label' => $author->display_name
                ];
            }
            return $options;
        },
        'permission_callback' => 'divi_ajax_filter_rest_editor_permission',
    ]);
});

if ( ! function_exists( 'divi_ajax_filter_get_archive_loop' ) ) {

function divi_ajax_filter_get_archive_loop($request) {
    $body = json_decode($request->get_body(), true);

    if (!is_array($body) || empty($body)) {
        return new WP_REST_Response('No valid query parameters provided', 400);
    }

    $query_payload = isset( $body['args'] ) && is_array( $body['args'] ) ? $body['args'] : array();
    $query_args = isset( $query_payload['args'] ) && is_array( $query_payload['args'] ) ? $query_payload['args'] : $query_payload;
    $loop_style = $body['loop']['loopStyle'] ?? ''; 
    $no_results_text = $body['noResultsText'] ?? 'Sorry, No posts.';
    $no_results_layout = $body['noResultsLayout'] ?? 'none';
    $excerpt_length = $body['excerptLength'] ?? 270;
    $excerpt_more = $body['excerptMoreText'] ?? '...';
    $read_more_text = $body['readMoreText'] ?? 'Read More';
    $groupping_taxonomy = $query_args['groupping_taxonomy'] ?? '';
    $styles_output = '';
    
    if ( $groupping_taxonomy != '' &&  $groupping_taxonomy != 'none') {
        $grouping_posts = grouping_posts($groupping_taxonomy);
        $query_args = array_merge($query_args, $grouping_posts);
    }

    $posts=false;
    // Make sure 'post_type' is always an array
    $post_types = (array) ($query_args['post_type'] ?? []);

    // If both product and variation are requested
    if (
        in_array('product_variation', $post_types, true) &&
        in_array('product', $post_types, true)
    ) {
        // Exclude variable parent products using tax_query
        $query_args['tax_query'] = array(
            array(
                'taxonomy' => 'product_type',
                'field'    => 'slug',
                'terms'    => array('variable'),
                'operator' => 'NOT IN',
            )
        );
    }
    $the_query = new WP_Query($query_args);
    
    if ($the_query->have_posts()) {
        $postData = array();
        $posts=true;
        while ($the_query->have_posts()) {
            $the_query->the_post();
            $custom_post_id = get_the_ID();
            $thumbnail_id = get_post_thumbnail_id($custom_post_id);
            $add_to_cart_button = '';
            $class = '';

            // get the post type of the current post
            $post_type = get_post_type($custom_post_id);
            // get excerpt
            $excerpt = get_the_excerpt();
            // get excerpt
            $excerpt = str_replace(" [&hellip;]", "", $excerpt);
            // Check if post is a product variation without its own thumbnail
            if ($post_type === 'product_variation' && !$thumbnail_id) {
                // Get parent product ID
                $parent_id = wp_get_post_parent_id($custom_post_id);
                if ($parent_id) {
                    $thumbnail_id = get_post_thumbnail_id($parent_id);
                }
            }
            $taxonomy = divi_ajax_filter_get_category_taxonomy( get_post_type( $custom_post_id ));

            if ( $taxonomy ) {
                $terms = get_the_terms( $custom_post_id, $taxonomy );
                if ( ! empty( $terms ) && ! is_wp_error( $terms ) ) {
                    $categories_data = [];
                    foreach ( $terms as $term ) {
                        $categories_data[] = [
                            'name' => esc_html( $term->name ),
                            'slug' => $term->slug,
                            'count' => $term->count,
                            'link' => esc_url( get_term_link( $term ) ),
                        ];
                    }
                }
            }
            
            if ($post_type == 'post') {
                //$categories_data = $categories = divi_ajax_filter_get_the_term_list( ', ', $show_categories_count );
                $tags = get_the_tag_list('', ', ');
            } else {
                // if post type is woo product
                if ($post_type == 'product') {
                    global $product;
                    if ( ! ( $product instanceof WC_Product ) ) {
                        $product = function_exists( 'wc_get_product' ) ? wc_get_product( $custom_post_id ) : null;
                    }
                    if ( ! ( $product instanceof WC_Product ) ) {
                        continue;
                    }
                    $categories = get_the_terms($custom_post_id, 'product_cat');
                    $tags = get_the_terms($custom_post_id, 'product_tag');
                    $price = $product->get_price_html(get_the_ID());
                    $excerpt = $product->get_short_description() ?:get_the_excerpt();
                    //$excerpt = wp_trim_words( $excerpt, $excerpt_length, $excerpt_more );
                    $excerpt = str_replace(" [&hellip;]", "", $excerpt);
                    $onsale  = $product->is_on_sale();
                    $class = 'daf-template-loop daf-product-template daf-product-template-default grid-item';

                    if ( $product->get_type() == 'variation' ) {
                        // get parent product id
                        $main_product_id = $product->get_parent_id();   
                    }else {
                        $main_product_id = get_the_ID();
                    }
                    $class = wc_get_product_class( $class, $main_product_id);
                    $rating = wc_get_rating_html( $product->get_average_rating() );
                    
                    $args = array(
                        'quantity'   => 1,
                        'class'      => implode(
                            ' ',
                            array_filter(
                                array(
                                    'button',
                                    'product_type_' . $product->get_type(),
                                    $product->supports( 'ajax_add_to_cart' ) ? 'add_to_cart_button ajax_add_to_cart' : '',
                                )
                            )
                        ),
                        'attributes' => array(
                            'data-product_id'  => $product->get_id(),
                            'data-product_sku' => $product->get_sku(),
                            'aria-label'       => $product->add_to_cart_description(),
                            'aria-describedby' => 'woocommerce_loop_add_to_cart_link_describedby_' . $product->get_id(),
                            'rel'              => 'nofollow',
                        ),
                    );
                   
                    if ( ! $product->is_purchasable() || ! $product->is_in_stock() ) {
                        $url     = esc_url( get_permalink( $product->get_id() ) );
                        $classes = 'button product_type_simple et_pb_button';
                        

                        $button_html = sprintf(
                            '<a href="%1$s" class="%2$s" rel="nofollow" style="position: relative;">%3$s</a>',
                            $url,
                            esc_attr( $classes ),
                            esc_html( $read_more_text )
                        );
                    } else {
                         $button_html = apply_filters(
                            'woocommerce_loop_add_to_cart_link',
                            sprintf(
                                '<a href="%s" data-quantity="%s" class="%s" %s>%s</a>',
                                esc_url( $product->add_to_cart_url() ),
                                esc_attr( $args['quantity'] ),
                                esc_attr( $args['class'] ),
                                wc_implode_html_attributes( $args['attributes'] ),
                                esc_html( $product->add_to_cart_text() )
                            ),
                            $product,
                            $args
                        );
                        // Add <span> for aria-describedby
                        $button_html .= sprintf(
                            '<span id="%s" class="screen-reader-text">%s</span>',
                            esc_attr( $args['attributes']['aria-describedby'] ),
                            esc_html( $product->add_to_cart_description() )
                        );
                    }                     
                    ob_start();
                    woocommerce_template_single_add_to_cart();
                    $add_to_cart_button = ob_get_clean();

                } else {

                    if ($post_type == 'product_variation') {
                        $variation = new WC_Product_Variation($custom_post_id);
                        $product_id = $custom_post_id;
                        $url = get_permalink( $product_id );
                        $price = $variation->get_price_html();
                        $button_text = $variation->add_to_cart_text();
                        $button_html = '<a href="' . esc_url( $url ) . '" 
                          data-quantity="1" 
                          class="button add_to_cart_button" 
                          data-product_id="' . esc_attr( $product_id ) . '" 
                          data-product_sku="' . esc_attr( $variation->get_sku() ) . '" 
                          aria-label="' . esc_attr( $button_text ) . '" 
                          rel="nofollow">'
                          . esc_html( $button_text ) .
                        '</a>';
                        $class = 'daf-template-loop daf-product-template daf-product-template-default grid-item';
                        $term_product_id = $custom_post_id;
                        $parent_id = wp_get_post_parent_id($custom_post_id);
                        if ($parent_id) {
                            $term_product_id = $parent_id;
                        }
                        $class = wc_get_product_class( $class, $term_product_id);
                        $categories = get_the_terms($term_product_id, 'product_cat');
                        $tags = get_the_terms($term_product_id, 'product_tag');
                    } else {
                        $categories = get_the_terms($custom_post_id, $post_type . '_category');
                        $tags = get_the_terms($custom_post_id, $post_type . '_tag');
                    }
                }
                if ($categories && !is_wp_error($categories)) {
                    $categories_data = [];
                    foreach ($categories as $category) {
                        $categories_data[] = [
                            'name' => $category->name,
                            'slug' => $category->slug,
                            'count' => $category->count,
                            'link' => get_term_link($category),
                        ];
                    }
                }

            }


            /* translators: %s: number of comments */
            $post_comment_count = et_core_maybe_convert_to_utf_8( sprintf( esc_html( _nx( '%s Comment', '%s Comments', get_comments_number(), 'number of comments', 'divi-ajax-filter' ) ), number_format_i18n( get_comments_number() ) ) );
            // Find this post's grouping term(s)
            $terms = get_the_terms($custom_post_id, $groupping_taxonomy);
            $group_name = 'Ungrouped';

            if (!empty($terms) && !is_wp_error($terms)) {
                // Take the first term name for grouping
                $group_name = $terms[0]->name;
            }
            $has_wc = function_exists( 'wc_placeholder_img' ) && function_exists( 'wc_placeholder_img_src' );

            $tags_out = isset( $tags ) ? $tags : array();
            if ( false === $tags_out || is_wp_error( $tags_out ) ) {
                $tags_out = array();
            } elseif ( is_array( $tags_out ) && ! empty( $tags_out ) ) {
                $first_tag = reset( $tags_out );
                if ( is_object( $first_tag ) && isset( $first_tag->term_id ) ) {
                    $tags_normalized = array();
                    foreach ( $tags_out as $tag_term ) {
                        if ( ! is_object( $tag_term ) || ! isset( $tag_term->term_id ) ) {
                            continue;
                        }
                        $tlink = get_term_link( $tag_term );
                        $tags_normalized[] = array(
                            'name' => $tag_term->name,
                            'slug' => $tag_term->slug,
                            'link' => ! is_wp_error( $tlink ) ? esc_url( $tlink ) : '',
                        );
                    }
                    $tags_out = $tags_normalized;
                }
            }

            $post_array = array(
                'post_type' => $post_type,
                'id' => $custom_post_id,
                'product_class' => is_array($class) ? implode(' ', $class) : (string) $class,
                'permalink' => get_permalink($custom_post_id),
                'title' => get_the_title($custom_post_id),
                'author' => get_the_author(),
                'price' => isset($price) ? $price : null,
                'rating' => isset($rating) ? $rating : null,
                'button' => isset($button_html) ? $button_html : null,
                'onsale' => isset($onsale) ? $onsale : false,
                'author_link' => get_author_posts_url(get_the_author_meta('ID')),
                'date' => get_the_date(),
                'categories' => isset($categories_data) ? $categories_data : [],
                'tags' => $tags_out,
                'content' => (get_post_type() === 'page') ? get_the_excerpt() : get_the_content(),
                'excerpt' => html_entity_decode($excerpt),
                'comment_count' => $post_comment_count,
                'thumbnail'       => $thumbnail_id
                    ? wp_get_attachment_image( $thumbnail_id, 'full' )
                    : ( $has_wc ? wc_placeholder_img( 'full' ) : '' ),

                'thumbnail_url'   => $thumbnail_id
                    ? wp_get_attachment_url( $thumbnail_id )
                    : ( $has_wc ? wc_placeholder_img_src( 'full' ) :'' ),

                'thumbnail_src'   => $thumbnail_id
                    ? wp_get_attachment_image_src( $thumbnail_id, 'full' )
                    : [ $has_wc ? wc_placeholder_img_src( 'full' ) : '' ],

                'thumbnail_srcset'=> $thumbnail_id
                    ? wp_get_attachment_image_srcset( $thumbnail_id, 'full' )
                    : '',

                'thumbnail_sizes' => $thumbnail_id
                    ? wp_get_attachment_image_sizes( $thumbnail_id, 'full' )
                    : '',

                'thumbnail_alt'   => $thumbnail_id
                    ? get_post_meta( $thumbnail_id, '_wp_attachment_image_alt', true )
                    : '',
                'variation' => $add_to_cart_button,
            );
            if (!isset($postData[$group_name])) {
                $postData[$group_name] = array();
            }
            $postData[$group_name][] = $post_array;
        }
    } else {
        $posts=false;
        if( $no_results_layout !== 'none') {
        $loop_layout_content_id = $no_results_layout; 
        $layout_post = get_post($loop_layout_content_id);
        if ( ! ( $layout_post instanceof WP_Post ) ) {
            $postData = '<div class="divi-filter-loop-container default-layout"><div class="no-results-layout no-results-text">' . wp_kses_post($no_results_text) . '</div></div>';
            $styles_output = '';
            return new WP_REST_Response(
                array(
                    'html'   => $postData,
                    'posts'  => $posts,
                    'styles' => $styles_output,
                ),
                200
            );
        }
        
        // Render the layout using the helper function (without Divi styles for REST API)
        $rendered = divi_ajax_filter_render_divi_layout($layout_post->post_content, false);
        
        $postData = $rendered['html'];
        $styles_output = !empty($rendered['styles']) ? $rendered['styles'] : '';
        } else {
            $postData = '<div class="divi-filter-loop-container default-layout">
                        <div class="no-results-layout no-results-text">
                        '.wp_kses_post($no_results_text).'
                        </div>
                    </div>';
            $styles_output = '';
        }
    }

    return new WP_REST_Response(
        array(
            'html'   => $postData,
            'posts'  => $posts,
            'styles' => $styles_output,
        ),
        200
    );
}

}

add_action('rest_api_init', function () {
    register_rest_route('divi-ajax-filter/v1', '/get-posts/', [
        'methods'  => 'POST',
        'callback' => 'get_paginated_posts',
        'permission_callback' => 'divi_ajax_filter_rest_editor_permission',
    ]);
});

if ( ! function_exists( 'get_paginated_posts' ) ) {

function get_paginated_posts($request) {
    $params = $request->get_params();
    $query_args = ( isset( $params['args'] ) && is_array( $params['args'] ) ) ? $params['args'] : array();

    // Check if 'query' parameter exists with filter parameters (JSON encoded)
    // This happens when pagination is clicked in Visual Builder with active filters
    if (!empty($params['query'])) {
        $decoded_query = json_decode($params['query'], true);
        // Use query from 'query' parameter if valid JSON, otherwise fall back to 'args'
        if (json_last_error() === JSON_ERROR_NONE && is_array($decoded_query)) {
            $query_args = $decoded_query;
        }
    }
    
    $paged = $params['paged'] ?? 1;

    // Ensure post_type is set in query args (required for WP_Query)
    if (empty($query_args['post_type'])) {
        return new WP_REST_Response(['message' => 'No posts found'], 200);
    }

    $query = new WP_Query($query_args);

    if (!$query->have_posts()) {
        return new WP_REST_Response(['message' => 'No posts found'], 200);
    }

    // Get total pages
    $total_pages = $query->max_num_pages;

    return new WP_REST_Response([
        'pagination' => [
            'current_page' => $paged,
            'total_pages'  => $total_pages,
            'total_posts'  => $query->found_posts
        ],
    ], 200);
}

}

