<?php
/**
 * Plugin Name: SABAKO site refresh
 * Description: Tells sabako.id to refresh its cached pages whenever a post or work is saved, published, unpublished or deleted.
 *
 * Install: copy this file to wp-content/mu-plugins/sabako-revalidate.php (must-use plugins load automatically).
 * Configure in wp-config.php, above "That's all, stop editing!":
 *   define( 'SABAKO_REVALIDATE_URL', 'https://sabako.id/api/revalidate' );
 *   define( 'SABAKO_REVALIDATE_SECRET', 'same value as REVALIDATE_SECRET in Vercel' );
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const SABAKO_REVALIDATE_POST_TYPES = array( 'post', 'work' );

/** Queued once per request so a save that fires several hooks sends one call. */
function sabako_revalidate_queue( $post ) {
	static $queued = false;
	$post = get_post( $post );
	if ( $queued || ! $post || ! in_array( $post->post_type, SABAKO_REVALIDATE_POST_TYPES, true ) ) {
		return;
	}
	if ( wp_is_post_revision( $post ) || wp_is_post_autosave( $post ) ) {
		return;
	}
	$queued = true;
	$type   = $post->post_type;
	$slug   = $post->post_name;
	add_action(
		'shutdown',
		static function () use ( $type, $slug ) {
			sabako_revalidate_send( $type, $slug );
		}
	);
}

function sabako_revalidate_send( $type, $slug ) {
	if ( ! defined( 'SABAKO_REVALIDATE_URL' ) || ! defined( 'SABAKO_REVALIDATE_SECRET' ) ) {
		return;
	}
	$response = wp_remote_post(
		SABAKO_REVALIDATE_URL,
		array(
			'timeout' => 5,
			'headers' => array(
				'Authorization' => 'Bearer ' . SABAKO_REVALIDATE_SECRET,
				'Content-Type'  => 'application/json',
			),
			'body'    => wp_json_encode( array( 'type' => $type, 'slug' => $slug ) ),
		)
	);
	if ( is_wp_error( $response ) || 200 !== wp_remote_retrieve_response_code( $response ) ) {
		error_log( 'sabako-revalidate failed: ' . ( is_wp_error( $response ) ? $response->get_error_message() : wp_remote_retrieve_response_code( $response ) ) );
	}
}

// Publish, update, unpublish, trash: a status change or an edit of a published item
add_action(
	'transition_post_status',
	static function ( $new_status, $old_status, $post ) {
		if ( 'publish' === $new_status || 'publish' === $old_status ) {
			sabako_revalidate_queue( $post );
		}
	},
	10,
	3
);
// Featured image, ACF fields and other meta saved after the status hook
add_action(
	'save_post',
	static function ( $post_id, $post ) {
		if ( 'publish' === $post->post_status ) {
			sabako_revalidate_queue( $post );
		}
	},
	99,
	2
);
add_action( 'before_delete_post', 'sabako_revalidate_queue' );
