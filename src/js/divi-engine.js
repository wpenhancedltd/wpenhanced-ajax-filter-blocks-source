jQuery(document).ready(function ($) {
    $('#flushAllCache').on('click', function () {
        if (!confirm('Are you sure you want to flush all cache?')) {
            return;
        }

        $.ajax({
            url: dafAjax.ajaxurl,
            type: 'POST',
            data: {
                action: 'divi_ajax_filter_flush_cache',
            },
            beforeSend: function () {
                $('#flushAllCache').text('Flushing Cache...').prop('disabled', true);
            },
            success: function (response) {
                $('#flushAllCache').text('Flush All Cache').prop('disabled', false);
            },
            error: function () {
                alert('Failed to clear cache. Please try again.');
            },
            complete: function () {
                $('#flushAllCache').text('Flush All Cache').prop('disabled', false);
            }
        });
    });

    // Connection checj status function
    $('#checkConnectionStatus').on('click', function () {
        var divi_ajax_filter_cache_type = $("#divi_ajax_filter_cache_type").val();
        var divi_ajax_filter_cache_ip = $("#divi_ajax_filter_cache_ip").val();
        var divi_ajax_filter_cache_port = $("#divi_ajax_filter_cache_port").val();
       
        $.ajax({
            url: dafAjax.ajaxurl,
            type: 'POST',
            data: {
                action: 'divi_ajax_filter_check_connection_status',
                divi_ajax_filter_cache_type: divi_ajax_filter_cache_type,
                nonce: dafAjax.nonce,
                divi_ajax_filter_cache_ip:divi_ajax_filter_cache_ip,
                divi_ajax_filter_cache_port:divi_ajax_filter_cache_port

            },
            beforeSend: function () {
               // $('#flushAllCache').text('Flushing Cache...').prop('disabled', true);
            },
            success: function (response) {
                if( response.success == true){
                    $(".connection-status-msg").addClass("pass");
                    $(".connection-status-msg").removeClass("fail");
                    $('#checkConnectionStatus').addClass("disabled");
                    $('#checkConnectionStatus').prop('disabled', true);
                    $(".connection-status-msg").html("<li class='pass'>"+response.data.message+"</li>");
                }
                else if( response.success == false ){
                    $(".connection-status-msg").removeClass("pass");
                    $(".connection-status-msg").addClass("fail");
                    $('#checkConnectionStatus').prop('disabled', false);
                    $('#checkConnectionStatus').removeClass("disabled");
                    $(".connection-status-msg").html("<li class='fail'>"+response.data.message+"</li>");
                    
                }

            },
            
        });
    });

    if (!$('#divi_ajax_filter_cache').prop('checked')) {
        $('#divi_ajax_filter_cache_expiry').closest('.et-epanel-box').hide();
        $('#flushAllCache').closest('.et-epanel-box').hide();
        $('#daf-cache-notice').closest('.et-epanel-box').hide();
        $('#divi_ajax_filter_cache_type').closest('.et-epanel-box').hide();
        $('#divi_ajax_filter_cache_ip').closest('.et-epanel-box').hide();
        $('#divi_ajax_filter_cache_port').closest('.et-epanel-box').hide();
        $("#checkConnectionStatus").closest('.et-epanel-box').hide();
    }

    $('.et_pb_yes_no_button').on('click', function() {
        var cache_type = $('#divi_ajax_filter_cache_type').val();
        let $button = $(this);
        let $parent = $button.parent();
        let $checkbox = $parent.find('#divi_ajax_filter_cache');

        if($button.hasClass('et_pb_on_state') && $checkbox.length > 0){
            $('#divi_ajax_filter_cache_expiry').closest('.et-epanel-box').hide();
            $('#flushAllCache').closest('.et-epanel-box').hide();
            $('#daf-cache-notice').closest('.et-epanel-box').hide();
            $('#divi_ajax_filter_cache_type').closest('.et-epanel-box').hide();
            $('#divi_ajax_filter_cache_ip').closest('.et-epanel-box').hide();
            $('#divi_ajax_filter_cache_port').closest('.et-epanel-box').hide();
            $('#divi_ajax_filter_cache_ip').val('');
            $('#divi_ajax_filter_cache_port').val('');
            $("#checkConnectionStatus").closest('.et-epanel-box').hide();
           

        }
        else if($button.hasClass('et_pb_off_state') && $checkbox.length > 0){
            $('#divi_ajax_filter_cache_expiry').closest('.et-epanel-box').show();
            $('#flushAllCache').closest('.et-epanel-box').show();
            $('#divi_ajax_filter_cache_type').closest('.et-epanel-box').show();
            if( cache_type === "Redis" || cache_type === "Memcached" ){
                $("#checkConnectionStatus").closest('.et-epanel-box').show();
            }
            divi_ajax_filter_cache_notice_check();
        }
    });

    $('#divi_ajax_filter_cache_type').on('change', function(){
            var cache_type = $('#divi_ajax_filter_cache_type').val();
            if( cache_type === "Redis" || cache_type === "Memcached" ){
                $('#checkConnectionStatus').prop('disabled', false);
                $('#checkConnectionStatus').removeClass("disabled");
                $('#divi_ajax_filter_cache_ip').closest('.et-epanel-box').show();
                 $('#divi_ajax_filter_cache_port').closest('.et-epanel-box').show();
                 $("#checkConnectionStatus").closest('.et-epanel-box').show();
            }else{
                $('#divi_ajax_filter_cache_ip').closest('.et-epanel-box').hide();
                $('#divi_ajax_filter_cache_port').closest('.et-epanel-box').hide();
                $('#divi_ajax_filter_cache_ip').val('');
                $('#divi_ajax_filter_cache_port').val('');
                $("#checkConnectionStatus").closest('.et-epanel-box').hide();
            }   
           
    });
    var cache_type = $('#divi_ajax_filter_cache_type').val();
    if( cache_type !== "Redis" && cache_type !== "Memcached" ){
        $('#divi_ajax_filter_cache_ip').closest('.et-epanel-box').hide();
        $('#divi_ajax_filter_cache_port').closest('.et-epanel-box').hide();
        $("#checkConnectionStatus").closest('.et-epanel-box').hide();
    }


    $('.daf-cache-read-more').on('click', function(){
        $( 'body' ).append( "<div id='custom-lbox'><div class='et-box-desc'><div class='et-box-desc-top'>Cache</div><div class='et-box-desc-content'><h3>What is Transient Caching?</h3>Transient caching makes your website faster by temporarily saving filtered results, so the database does not have to do the same work over and over. When someone uses filters on your site, the plugin stores the results for a short time. If someone else uses the same filters, the cached results load instantly, which means less work for your server and a better experience for your visitors. The cache updates automatically, but you can also clear it anytime in the plugin settings.<div class='et-lightbox-close'></div> </div> <div class='et-box-desc-bottom'></div>   </div></div>" );

        divi_ajax_filter_pb_center_modal( $( '.et-box-desc' ) );

        $('.et-lightbox-close').on('click', function(){
            divi_ajax_filter_pb_close_modal( $( '#custom-lbox' ) );
        });
    });

    function divi_ajax_filter_pb_center_modal( $modal ) {
        var modal_height            = $modal.outerHeight();
        var modal_height_adjustment = (0 - (modal_height / 2)) + 'px';

        $modal.css( {
            top:       '50%',
            bottom:    'auto',
            marginTop: modal_height_adjustment
        } );
    }

    function divi_ajax_filter_pb_close_modal( $overlay, no_overlay_remove ) {
        var $modal_container = $overlay;

        // add class to apply the closing animation to modal
        $modal_container.addClass( 'et_pb_modal_closing' );

        //remove the modal with overlay when animation complete
        setTimeout( function() {
            if ( 'no_remove' !== no_overlay_remove ) {
                $modal_container.remove();
            }
        }, 600 );
    }

    function divi_ajax_filter_cache_notice_check(){
        const $existingNotice = jQuery('#daf-cache-notice');
        var $save_message = $( "#epanel-ajax-saving" );

        $.ajax({
            url: dafAjax.ajaxurl,
            method: 'POST',
            data: {
                action: 'divi_ajax_filter_theme_option_save_callback',
            },
            beforeSend: function () {
                $save_message.removeAttr( 'class' ).fadeIn( 'fast' );
            },
            success: function (response) {
                if (response.success) {
                    if (response.data.notice_html && $existingNotice.length > 0) {
                        $('#daf-cache-notice').closest('.et-epanel-box').show();
                    }

                    if (!response.data.notice_html && $existingNotice.length > 0) {
                        $('#daf-cache-notice').closest('.et-epanel-box').hide();
                    }

                    $save_message.addClass( 'success-animation' );

                    setTimeout( function() {
                        $save_message.fadeOut();
                    }, 500 );
                }
            }
        });
    }
});
