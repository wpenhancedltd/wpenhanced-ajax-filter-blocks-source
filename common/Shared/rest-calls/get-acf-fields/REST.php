<?php
/**
 * get-acf-fields REST — canonical in common/Shared/rest-calls.
 * With FieldProvider: acf_get_fields nesting, contexts (post/term/user/option), Meta Box repeater/gallery, get-gallery-group-fields.
 * Without FieldProvider: ajax-filter ACF field-group CPT listing (divi-ajax-filter standalone).
 *
 * @package DiviMachine
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action(
	'rest_api_init',
	function () {
		if ( ! defined( 'DIVI_MACHINE_REST_NAMESPACE' ) ) {
			define( 'DIVI_MACHINE_REST_NAMESPACE', 'divi-machine/v1' );
		}

		$permission_callback = 'dmach_rest_permission_visual_builder';
		if ( ! function_exists( $permission_callback ) ) {
			if ( function_exists( 'daf_rest_editor_permission' ) ) {
				$permission_callback = 'daf_rest_editor_permission';
			} else {
				$permission_callback = function ( $request ) {
					$user_id = get_current_user_id();
					if ( $user_id > 0 ) {
						$user = wp_get_current_user();
						if ( $user && ( $user->has_cap( 'edit_posts' ) || $user->has_cap( 'manage_options' ) ) ) {
							return true;
						}
					}
					$nonce = $request->get_header( 'X-WP-Nonce' );
					if ( $nonce && wp_verify_nonce( $nonce, 'wp_rest' ) ) {
						if ( current_user_can( 'edit_posts' ) || current_user_can( 'manage_options' ) ) {
							return true;
						}
					}
					return false;
				};
			}
		}

		$acf_fields_args = array(
			'methods'             => 'GET',
			'callback'            => 'dmach_get_acf_fields_rest_dispatch',
			'permission_callback' => $permission_callback,
			'args'                => array(
				'context'  => array(
					'description'       => __( 'Field location context.', 'divi-ajax-filter' ),
					'type'              => 'string',
					'default'           => 'post',
					'sanitize_callback' => function ( $value ) {
						$value   = is_string( $value ) ? $value : 'post';
						$allowed = array( 'post', 'term', 'user', 'option' );
						return in_array( $value, $allowed, true ) ? $value : 'post';
					},
				),
				'purpose'  => array(
					'description'       => __( 'Response variant (e.g. gallery_group, repeater).', 'divi-ajax-filter' ),
					'type'              => 'string',
					'default'           => '',
					'sanitize_callback' => function ( $value ) {
						return is_string( $value ) ? $value : '';
					},
				),
				'repeater' => array(
					'description'       => __( 'Repeater field name when purpose is repeater_subfields.', 'divi-ajax-filter' ),
					'type'              => 'string',
					'default'           => '',
					'sanitize_callback' => function ( $value ) {
						return is_string( $value ) ? $value : '';
					},
				),
			),
		);
		register_rest_route( 'divi-ajax-filter/v1', '/get-acf-fields', $acf_fields_args );
		register_rest_route( DIVI_MACHINE_REST_NAMESPACE, '/get-acf-fields', $acf_fields_args );

		$gallery_group_args = array(
			'methods'             => 'GET',
			'callback'            => 'dmach_rest_get_gallery_group_fields_dispatch',
			'permission_callback' => $permission_callback,
		);
		register_rest_route( 'divi-ajax-filter/v1', '/get-gallery-group-fields', $gallery_group_args );
		register_rest_route( DIVI_MACHINE_REST_NAMESPACE, '/get-gallery-group-fields', $gallery_group_args );
	},
	10
);

if ( ! function_exists( 'dmach_get_acf_fields_rest_dispatch' ) ) {

/**
 * FieldProvider path: full handler. Else: ajax-filter CPT listing.
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response
 */
function dmach_get_acf_fields_rest_dispatch( $request ) {
	if ( class_exists( '\DiviMachine\Classes\FieldProvider', false ) ) {
		return de_dmach_rest_get_acf_fields_handle( $request );
	}
	return divi_ajax_filter_get_acf_fields( $request );
}

/**
 * FieldProvider path: gallery group list. Else: base selector rows only.
 *
 * @return WP_REST_Response
 */
function dmach_rest_get_gallery_group_fields_dispatch() {
	if ( class_exists( '\DiviMachine\Classes\FieldProvider', false ) ) {
		return de_dmach_rest_get_gallery_group_fields_handle();
	}
	return new WP_REST_Response( de_dmach_get_acf_fields_base_prefix(), 200 );
}

/**
 * Fallback: recursive ACF field children (synced ajax-filter shape).
 *
 * @param int $parent_id Parent post ID.
 * @return array
 */
function divi_ajax_filter_get_acf_children_fields( $parent_id ) {
	$fields_posts = get_posts(
		array(
			'posts_per_page' => -1,
			'post_type'      => 'acf-field',
			'post_status'    => 'publish',
			'post_parent'    => $parent_id,
		)
	);

	$fields = array();

	foreach ( $fields_posts as $p ) {
		$field_data = array(
			'label' => $p->post_title,
			'value' => $p->post_excerpt,
		);
		$children = divi_ajax_filter_get_acf_children_fields( $p->ID );
		if ( $children ) {
			$field_data['options'] = $children;
		}
		$fields[ $p->post_name ] = $field_data;
	}

	return $fields;
}

/**
 * Fallback: ajax-filter get-acf-fields (ACF field-group CPT tree only).
 *
 * @param WP_REST_Request $data Request.
 * @return WP_REST_Response
 */
function divi_ajax_filter_get_acf_fields( $data ) {

	$response = array(
		'none' => array(
			'label' => esc_html__( 'Please select an ACF field', 'divi-ajax-filter' ),
		),
	);

	$groups_posts = get_posts(
		array(
			'posts_per_page' => -1,
			'post_type'      => 'acf-field-group',
			'post_status'    => 'publish',
		)
	);

	foreach ( $groups_posts as $p ) {
		$group_data = array(
			'label'      => $p->post_title,
			'value'      => $p->post_name,
			'options'    => divi_ajax_filter_get_acf_children_fields( $p->ID ),
			'post_types' => array(),
		);

		$settings = @unserialize( $p->post_content ) ?: array(); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.serialize_unserialize_unserialize
		if ( ! empty( $settings['location'] ) ) {
			foreach ( $settings['location'] as $group_location ) {
				$location_post_types = array_values(
					array_map(
						function ( $sm ) {
							return $sm['value'];
						},
						array_filter(
							$group_location,
							function ( $sf ) {
								return isset( $sf['param'], $sf['operator'] ) && 'post_type' === $sf['param'] && '==' === $sf['operator'];
							}
						)
					)
				);
				if ( $location_post_types ) {
					$group_data['post_types'] = array_merge( $group_data['post_types'], $location_post_types );
				}
			}
		}

		if ( $group_data['options'] ) {
			$response[ $p->post_name ] = $group_data;
		}
	}

	uksort(
		$response,
		function ( $a, $b ) {
			if ( 'none' === $a ) {
				return -1;
			}
			if ( 'none' === $b ) {
				return 1;
			}
			return strcmp( $a, $b );
		}
	);

	return new WP_REST_Response( $response, 200 );
}

/**
 * Base options every selector should include.
 *
 * @return array<string, array{label: string}>
 */
function de_dmach_get_acf_fields_base_prefix() {
	return array(
		'none'               => array(
			'label' => esc_html__( 'Please select a custom field', 'divi-ajax-filter' ),
		),
		'custom_acf_name_de' => array(
			'label' => esc_html__( 'Custom ID (you specify)', 'divi-ajax-filter' ),
		),
	);
}

/**
 * Extract post types from an ACF field group location rules.
 *
 * @param array<string, mixed> $group ACF field group array.
 * @return string[]
 */
function de_dmach_acf_group_location_post_types( array $group ) {
	$post_types = array();
	if ( empty( $group['location'] ) || ! is_array( $group['location'] ) ) {
		return $post_types;
	}
	foreach ( $group['location'] as $group_location ) {
		if ( ! is_array( $group_location ) ) {
			continue;
		}
		foreach ( $group_location as $rule ) {
			if ( ! is_array( $rule ) ) {
				continue;
			}
			if ( isset( $rule['param'], $rule['operator'], $rule['value'] )
				&& 'post_type' === $rule['param']
				&& '==' === $rule['operator']
				&& '' !== $rule['value'] ) {
				$post_types[] = $rule['value'];
			}
		}
	}
	return array_values( array_unique( $post_types ) );
}

/**
 * Build nested options from ACF field definitions (recursive sub_fields).
 *
 * Keys match legacy acf-field CPT `post_name` (ACF field key, e.g. field_…). Labels are plain field titles.
 * Each row includes `value` = field name for meta / get_field resolution.
 *
 * @param array<int, array<string, mixed>> $fields Field definitions.
 * @return array<string, array{label: string, value: string, options?: array}>
 */
function de_dmach_acf_build_nested_options_from_fields( array $fields ) {
	$options = array();
	foreach ( $fields as $field ) {
		if ( ! is_array( $field ) ) {
			continue;
		}
		$name = isset( $field['name'] ) ? (string) $field['name'] : '';
		if ( '' === $name ) {
			continue;
		}
		$fkey  = isset( $field['key'] ) && is_string( $field['key'] ) && '' !== $field['key'] ? (string) $field['key'] : '';
		$key   = '' !== $fkey ? $fkey : $name;
		$label = isset( $field['label'] ) ? (string) $field['label'] : $name;
		$entry = array(
			'label' => $label,
			'value' => $name,
		);
		if ( ! empty( $field['sub_fields'] ) && is_array( $field['sub_fields'] ) ) {
			$nested = de_dmach_acf_build_nested_options_from_fields( $field['sub_fields'] );
			if ( ! empty( $nested ) ) {
				$entry['options'] = $nested;
			}
		}
		$options[ $key ] = $entry;
	}
	return $options;
}

/**
 * ACF/SCF response: field groups with nested options (matches legacy get-acf-fields shape).
 *
 * @return array<string, array<string, mixed>>
 */
function de_dmach_acf_nested_groups_response() {
	$out = array();
	if ( ! \DiviMachine\Classes\FieldProvider::is_acf_api_available() || ! function_exists( 'acf_get_field_groups' ) || ! function_exists( 'acf_get_fields' ) ) {
		return $out;
	}
	$groups = acf_get_field_groups();
	if ( ! is_array( $groups ) ) {
		return $out;
	}
	foreach ( $groups as $group ) {
		if ( ! is_array( $group ) ) {
			continue;
		}
		$key = isset( $group['key'] ) ? (string) $group['key'] : '';
		if ( '' === $key ) {
			continue;
		}
		$fields = acf_get_fields( $key );
		if ( ! is_array( $fields ) || array() === $fields ) {
			continue;
		}
		$group_post_name = '';
		if ( ! empty( $group['ID'] ) ) {
			$slug = get_post_field( 'post_name', (int) $group['ID'] );
			if ( is_string( $slug ) && '' !== $slug ) {
				$group_post_name = $slug;
			}
		}
		if ( '' === $group_post_name ) {
			$group_post_name = $key;
		}
		$title = isset( $group['title'] ) ? (string) $group['title'] : '';
		$opts  = de_dmach_acf_build_nested_options_from_fields( $fields );
		if ( array() === $opts ) {
			continue;
		}
		$out[ $group_post_name ] = array(
			'label'      => $title,
			'value'      => $group_post_name,
			'options'    => $opts,
			'post_types' => de_dmach_acf_group_location_post_types( $group ),
		);
	}
	return $out;
}

/**
 * Recursively collect repeater fields for purpose=repeater (keys = ACF field keys when present).
 *
 * @param array<int, array<string, mixed>> $fields Field definitions.
 * @return array<string, array{label: string, value: string}>
 */
function de_dmach_collect_repeater_field_names( array $fields ) {
	$names = array();
	foreach ( $fields as $field ) {
		if ( ! is_array( $field ) || empty( $field['name'] ) ) {
			continue;
		}
		if ( isset( $field['type'] ) && 'repeater' === $field['type'] ) {
			$name       = (string) $field['name'];
			$fkey       = isset( $field['key'] ) && is_string( $field['key'] ) && '' !== $field['key'] ? (string) $field['key'] : '';
			$option_key = '' !== $fkey ? $fkey : $name;
			$label      = isset( $field['label'] ) ? (string) $field['label'] : $name;
			$names[ $option_key ] = array(
				'label' => $label,
				'value' => $name,
			);
		}
		if ( ! empty( $field['sub_fields'] ) && is_array( $field['sub_fields'] ) ) {
			$names = array_merge( $names, de_dmach_collect_repeater_field_names( $field['sub_fields'] ) );
		}
	}
	return $names;
}

/**
 * @return array<string, array<string, mixed>>
 */
function de_dmach_get_acf_fields_repeater_only() {
	$response  = de_dmach_get_acf_fields_base_prefix();
	$repeaters = array();

	if ( \DiviMachine\Classes\FieldProvider::is_acf_api_available() && function_exists( 'acf_get_field_groups' ) && function_exists( 'acf_get_fields' ) ) {
		foreach ( acf_get_field_groups() as $group ) {
			if ( ! is_array( $group ) ) {
				continue;
			}
			$key = isset( $group['key'] ) ? (string) $group['key'] : '';
			if ( '' === $key ) {
				continue;
			}
			$fields = acf_get_fields( $key );
			if ( ! is_array( $fields ) ) {
				continue;
			}
			$group_title = isset( $group['title'] ) ? (string) $group['title'] : '';
			foreach ( de_dmach_collect_repeater_field_names( $fields ) as $opt_key => $data ) {
				$repeaters[ $opt_key ] = array(
					'label' => ( '' !== $group_title ? $group_title . ' - ' : '' ) . $data['label'],
					'value' => isset( $data['value'] ) ? (string) $data['value'] : '',
				);
			}
		}
	}

	if ( \DiviMachine\Classes\FieldProvider::is_provider_active( 'metabox' ) ) {
		$mb_repeaters = \DiviMachine\Classes\FieldProvider::list_metabox_repeater_like_fields_for_selector( 'post' );
		if ( is_array( $mb_repeaters ) ) {
			foreach ( $mb_repeaters as $fid => $row ) {
				if ( ! is_array( $row ) || ! isset( $row['label'] ) ) {
					continue;
				}
				$repeaters[ (string) $fid ] = array(
					'label' => (string) $row['label'],
				);
			}
		}
	}

	return de_dmach_sort_acf_fields_response( array_merge( $response, $repeaters ) );
}

/**
 * Collect ACF/SCF field definitions whose type is `group` only (recurses into sub_fields).
 *
 * @param array<int, array<string, mixed>> $fields       Field list from acf_get_fields().
 * @param string                           $prefix_title Label prefix (field group title or path).
 * @return array<string, array{label: string}>
 */
function de_dmach_collect_acf_group_type_fields_recursive( array $fields, $prefix_title = '' ) {
	$out = array();
	foreach ( $fields as $field ) {
		if ( ! is_array( $field ) || empty( $field['name'] ) ) {
			continue;
		}
		$name  = (string) $field['name'];
		$label = isset( $field['label'] ) ? (string) $field['label'] : $name;
		$ftype = isset( $field['type'] ) ? (string) $field['type'] : '';

		$display = '' !== $prefix_title ? $prefix_title . ' - ' . $label : $label;

		if ( 'group' === $ftype ) {
			$out[ $name ] = array(
				'label' => $display,
			);
			if ( ! empty( $field['sub_fields'] ) && is_array( $field['sub_fields'] ) ) {
				$nested = de_dmach_collect_acf_group_type_fields_recursive( $field['sub_fields'], $display );
				$out    = array_merge( $out, $nested );
			}
		} elseif ( ! empty( $field['sub_fields'] ) && is_array( $field['sub_fields'] ) ) {
			$child_prefix = '' !== $prefix_title ? $prefix_title . ' - ' . $label : $label;
			$nested       = de_dmach_collect_acf_group_type_fields_recursive( $field['sub_fields'], $child_prefix );
			$out          = array_merge( $out, $nested );
		}
	}
	return $out;
}

/**
 * Flat list of group-type fields only (Gallery module "Custom Field Group Name").
 *
 * @return array<string, array<string, mixed>>
 */
function de_dmach_get_acf_fields_gallery_groups() {
	$response = de_dmach_get_acf_fields_base_prefix();
	if ( \DiviMachine\Classes\FieldProvider::is_acf_api_available() && function_exists( 'acf_get_field_groups' ) && function_exists( 'acf_get_fields' ) ) {
		foreach ( acf_get_field_groups() as $group ) {
			if ( ! is_array( $group ) ) {
				continue;
			}
			$key = isset( $group['key'] ) ? (string) $group['key'] : '';
			if ( '' === $key ) {
				continue;
			}
			$fields = acf_get_fields( $key );
			if ( ! is_array( $fields ) ) {
				continue;
			}
			$group_title = isset( $group['title'] ) ? (string) $group['title'] : '';
			$collected   = de_dmach_collect_acf_group_type_fields_recursive( $fields, $group_title );
			foreach ( $collected as $fname => $row ) {
				$response[ $fname ] = array(
					'label' => $row['label'],
				);
			}
		}
	}
	if ( \DiviMachine\Classes\FieldProvider::is_provider_active( 'metabox' ) ) {
		$mb_groups = \DiviMachine\Classes\FieldProvider::list_metabox_group_fields_for_selector( 'post' );
		if ( is_array( $mb_groups ) ) {
			foreach ( $mb_groups as $fid => $row ) {
				if ( ! is_array( $row ) || ! isset( $row['label'] ) ) {
					continue;
				}
				$response[ (string) $fid ] = array(
					'label' => (string) $row['label'],
				);
			}
		}
	}
	return de_dmach_sort_acf_fields_response( $response );
}

/**
 * REST: Gallery group-field list only.
 *
 * @return WP_REST_Response
 */
function de_dmach_rest_get_gallery_group_fields_handle() {
	return new WP_REST_Response( de_dmach_get_acf_fields_gallery_groups(), 200 );
}

/**
 * @param string $repeater Field name or key.
 * @return array<string, array{label: string, value?: string}>
 */
function de_dmach_get_acf_fields_repeater_subfields( $repeater ) {
	$response = array(
		'none' => array(
			'label' => esc_html__( 'Please select a custom field', 'divi-ajax-filter' ),
		),
	);
	$repeater = is_string( $repeater ) ? trim( $repeater ) : '';
	if ( '' === $repeater || 'none' === $repeater ) {
		return $response;
	}
	$fo = \DiviMachine\Classes\FieldProvider::get_field_object( $repeater );
	if ( empty( $fo ) || empty( $fo['sub_fields'] ) || ! is_array( $fo['sub_fields'] ) ) {
		return $response;
	}
	foreach ( $fo['sub_fields'] as $sub ) {
		if ( ! is_array( $sub ) || empty( $sub['name'] ) ) {
			continue;
		}
		$n    = (string) $sub['name'];
		$sk   = isset( $sub['key'] ) && is_string( $sub['key'] ) && '' !== $sub['key'] ? (string) $sub['key'] : '';
		$skey = '' !== $sk ? $sk : $n;
		$response[ $skey ] = array(
			'label' => isset( $sub['label'] ) ? (string) $sub['label'] : $n,
			'value' => $n,
		);
	}
	return $response;
}

/**
 * @param array<string, mixed> $response Response map.
 * @return array<string, mixed>
 */
function de_dmach_sort_acf_fields_response( array $response ) {
	uksort(
		$response,
		function ( $a, $b ) {
			if ( 'none' === $a ) {
				return -1;
			}
			if ( 'none' === $b ) {
				return 1;
			}
			if ( 'custom_acf_name_de' === $a ) {
				return -1;
			}
			if ( 'custom_acf_name_de' === $b ) {
				return 1;
			}
			return strcmp( (string) $a, (string) $b );
		}
	);
	return $response;
}

/**
 * Default list for the active field provider.
 *
 * @param string $context post|term|user|option.
 * @return array<string, array<string, mixed>>
 */
function de_dmach_get_acf_fields_full_list( $context ) {
	$response = de_dmach_get_acf_fields_base_prefix();
	$provider = \DiviMachine\Classes\FieldProvider::get_active_provider();

	switch ( $provider ) {
		case 'acf':
		case 'scf':
			$merged = de_dmach_acf_nested_groups_response();
			return de_dmach_sort_acf_fields_response( array_merge( $response, $merged ) );

		case 'pods':
			$pods = \DiviMachine\Classes\FieldProvider::pods_list_field_groups_for_selector( $context );
			return de_dmach_sort_acf_fields_response( array_merge( $response, is_array( $pods ) ? $pods : array() ) );

		case 'toolset':
			$ts = \DiviMachine\Classes\FieldProvider::toolset_list_field_groups_for_selector( $context );
			return de_dmach_sort_acf_fields_response( array_merge( $response, is_array( $ts ) ? $ts : array() ) );

		case 'metabox':
			$flat = \DiviMachine\Classes\FieldProvider::get_list_of_fields_for_selector( $context );
			if ( empty( $flat ) || ! is_array( $flat ) ) {
				return de_dmach_sort_acf_fields_response( $response );
			}
			$opts = array();
			foreach ( $flat as $id => $item ) {
				if ( ! is_array( $item ) ) {
					continue;
				}
				$opts[ $id ] = array(
					'label' => isset( $item['label'] ) ? (string) $item['label'] : (string) $id,
					'value' => (string) $id,
				);
			}
			if ( array() === $opts ) {
				return de_dmach_sort_acf_fields_response( $response );
			}
			$response['metabox_all'] = array(
				'label'      => esc_html__( 'Meta Box fields', 'divi-ajax-filter' ),
				'value'      => 'metabox_all',
				'options'    => $opts,
				'post_types' => array(),
			);
			return de_dmach_sort_acf_fields_response( $response );

		default:
			return de_dmach_sort_acf_fields_response( $response );
	}
}

/**
 * REST callback (FieldProvider path).
 *
 * @param WP_REST_Request $request Request.
 * @return WP_REST_Response
 */
function de_dmach_rest_get_acf_fields_handle( $request ) {
	$context = $request->get_param( 'context' );
	if ( ! is_string( $context ) || '' === $context ) {
		$context = 'post';
	}
	$allowed_contexts = array( 'post', 'term', 'user', 'option' );
	if ( ! in_array( $context, $allowed_contexts, true ) ) {
		$context = 'post';
	}

	$purpose = $request->get_param( 'purpose' );
	if ( ! is_string( $purpose ) || '' === $purpose ) {
		$query = $request->get_query_params();
		if ( isset( $query['purpose'] ) && is_string( $query['purpose'] ) ) {
			$purpose = $query['purpose'];
		} else {
			$purpose = '';
		}
	}

	$repeater = $request->get_param( 'repeater' );
	if ( ! is_string( $repeater ) || '' === $repeater ) {
		$query = $request->get_query_params();
		if ( isset( $query['repeater'] ) && is_string( $query['repeater'] ) ) {
			$repeater = $query['repeater'];
		} else {
			$repeater = '';
		}
	}

	if ( 'repeater_subfields' === $purpose && '' !== $repeater ) {
		return new WP_REST_Response( de_dmach_get_acf_fields_repeater_subfields( $repeater ), 200 );
	}
	if ( 'repeater' === $purpose ) {
		return new WP_REST_Response( de_dmach_get_acf_fields_repeater_only(), 200 );
	}
	if ( 'gallery_group' === $purpose ) {
		return new WP_REST_Response( de_dmach_get_acf_fields_gallery_groups(), 200 );
	}

	return new WP_REST_Response( de_dmach_get_acf_fields_full_list( $context ), 200 );
}

}

