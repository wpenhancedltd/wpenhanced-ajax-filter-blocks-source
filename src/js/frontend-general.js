

function nitroThumb(e) {
    return (
      '<img src="' + document.getElementById(e).getAttribute("data-thumb") + '" alt="' + document.getElementById(e).getAttribute("data-thumbalt") + '">'
      ).replace("ID", e) + '<a href="#" class="et_pb_video_play"></a>'
  }
  
  function machineYoutubeFrame(event) {
    event.preventDefault();
    var iframe = document.createElement("iframe");
    // Check if unmuted is enabled
    var isUnmuted = this.dataset.unmuted === "1";
    var muteParam = isUnmuted ? "&mute=0" : "&mute=1";
    iframe.setAttribute(
      "src",
      "https://www.youtube.com/embed/" + this.dataset.id + "?autoplay=1" + muteParam + "&enablejsapi=1"
    );
    iframe.setAttribute("frameborder", "0");
    iframe.setAttribute("allowfullscreen", "1");
    iframe.setAttribute("allow", "autoplay; fullscreen");
  
    // Create wrapper just like fitVids
    var wrapper = document.createElement("div");
    wrapper.className = "fluid-width-video-wrapper";
    wrapper.style.paddingTop = "56.25%";
  
    // Style iframe like fitVids does
    iframe.style.position = "absolute";
    iframe.style.top = "0";
  
    wrapper.appendChild(iframe);
  
    // Replace the thumbnail container with the wrapped iframe
    this.parentNode.replaceWith(wrapper);
  }
  
  function machineVimeoFrame(event) {
    event.preventDefault();    

    var e = document.createElement("iframe");
    var videoId = this.dataset.id;
    // Check if unmuted is enabled
    var isUnmuted = this.dataset.unmuted === "1";
    var mutedParam = isUnmuted ? "" : "&muted=1";

    e.setAttribute("src", "https://player.vimeo.com/video/" + videoId + "?autoplay=1" + mutedParam);
    e.setAttribute("frameborder", "0");
    e.setAttribute("allow", "autoplay; fullscreen");
    e.setAttribute("allowfullscreen", "1");

    this.parentNode.replaceChild(e, this);    
  }
  
  function initializeVideoListeners() {
    var e, t, r = document.getElementsByClassName("de_demach_youtube_listener");
    for (t = 0; t < r.length; t++) {
        // Skip if already initialized
        if (r[t].classList.contains('de_video_initialized')) continue;
        r[t].classList.add('de_video_initialized');
        
        e = document.createElement("div");
        e.setAttribute("data-id", r[t].dataset.id);
        // Copy unmuted attribute if present
        if (r[t].dataset.unmuted) {
          e.setAttribute("data-unmuted", r[t].dataset.unmuted);
        }
        e.innerHTML = nitroThumb(r[t].dataset.id);
        e.onclick = machineYoutubeFrame;
        r[t].appendChild(e);
    }
  
    r = document.getElementsByClassName("de_demach_vimeo_listener");
    for (t = 0; t < r.length; t++) {
        // Skip if already initialized
        if (r[t].classList.contains('de_video_initialized')) continue;
        r[t].classList.add('de_video_initialized');
        
        e = document.createElement("div");
        e.setAttribute("data-id", r[t].dataset.id);
        // Copy unmuted attribute if present
        if (r[t].dataset.unmuted) {
          e.setAttribute("data-unmuted", r[t].dataset.unmuted);
        }
        e.innerHTML = nitroThumb(r[t].dataset.id);
        e.onclick = machineVimeoFrame;
        r[t].appendChild(e);
    }
  }
  
  document.addEventListener("DOMContentLoaded", function() {
    initializeVideoListeners();
  });
  
  // Reinitialize listeners when the AJAX filter completes
  jQuery(document).on('divi_filter_completed', function() {
    initializeVideoListeners();
  });

  // Reinitialize listeners when modal content loads
  jQuery(document).on('divi_machine_modal_loaded', function() {
    initializeVideoListeners();
  });
  
  // Function to pause all videos in a modal
  function pauseAllVideosInModal($modal) {
    if (!$modal || !$modal.length) {
      console.log('pauseAllVideosInModal: No modal found');
      return;
    }
    
    // Also check inside post-modal-cont and other nested containers
    var $searchContainer = $modal.find('.post-modal-cont').length ? $modal.find('.post-modal-cont') : $modal;
    
    var videoCount = $searchContainer.find('video').length;
    var youtubeCount = $searchContainer.find('iframe[src*="youtube.com"], iframe[src*="youtu.be"]').length;
    var vimeoCount = $searchContainer.find('iframe[src*="vimeo.com"]').length;
    
    console.log('pauseAllVideosInModal: Found', videoCount, 'HTML5 videos,', youtubeCount, 'YouTube iframes,', vimeoCount, 'Vimeo iframes');
    
    // Pause HTML5 video elements
    $searchContainer.find('video').each(function() {
      try {
        if (this.pause) {
          this.pause();
        }
      } catch (e) {
        console.log('Could not pause HTML5 video:', e);
      }
    });
    
    // Pause YouTube iframes (check in modal and nested containers)
    $searchContainer.find('iframe[src*="youtube.com"], iframe[src*="youtu.be"]').each(function() {
      var iframe = this;
      var originalSrc = iframe.src;
      
      if (!originalSrc) {
        console.log('pauseAllVideosInModal: YouTube iframe has no src');
        return;
      }
      
      console.log('pauseAllVideosInModal: Attempting to pause YouTube video:', originalSrc);
      
      try {
        // Method 1: Try postMessage API (works if enablejsapi=1 is in URL)
        if (iframe.contentWindow && originalSrc.indexOf('enablejsapi=1') !== -1) {
          console.log('pauseAllVideosInModal: Using postMessage for YouTube');
          iframe.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
          // Also try stopVideo for good measure
          iframe.contentWindow.postMessage('{"event":"command","func":"stopVideo","args":""}', '*');
        } else {
          console.log('pauseAllVideosInModal: enablejsapi not found, modifying src');
          // Method 2: For videos without enablejsapi, we need to modify src to stop playback
          // Extract video ID and rebuild URL without autoplay
          var videoIdMatch = originalSrc.match(/(?:youtube\.com\/embed\/|youtu\.be\/)([^?&]+)/);
          if (videoIdMatch && videoIdMatch[1]) {
            var videoId = videoIdMatch[1];
            // Rebuild URL with autoplay=0 to stop the video
            var newSrc = 'https://www.youtube.com/embed/' + videoId + '?autoplay=0&enablejsapi=1';
            iframe.src = newSrc;
            console.log('pauseAllVideosInModal: Modified YouTube src to:', newSrc);
          } else {
            // Fallback: just remove autoplay
            var modifiedSrc = originalSrc.replace(/[?&]autoplay=\d+/gi, '');
            modifiedSrc += (modifiedSrc.indexOf('?') === -1 ? '?' : '&') + 'autoplay=0';
            iframe.src = modifiedSrc;
            console.log('pauseAllVideosInModal: Modified YouTube src (fallback) to:', modifiedSrc);
          }
        }
      } catch (e) {
        console.log('Could not pause YouTube video:', e);
        // Last resort: try to stop by rebuilding src
        try {
          var videoIdMatch = originalSrc.match(/(?:youtube\.com\/embed\/|youtu\.be\/)([^?&]+)/);
          if (videoIdMatch && videoIdMatch[1]) {
            iframe.src = 'https://www.youtube.com/embed/' + videoIdMatch[1] + '?autoplay=0';
          }
        } catch (e2) {
          console.log('Failed to stop YouTube video:', e2);
        }
      }
    });
    
    // Pause Vimeo iframes (check in modal and nested containers)
    $searchContainer.find('iframe[src*="vimeo.com"]').each(function() {
      var iframe = this;
      var originalSrc = iframe.src;
      
      if (!originalSrc) {
        console.log('pauseAllVideosInModal: Vimeo iframe has no src');
        return;
      }
      
      console.log('pauseAllVideosInModal: Attempting to pause Vimeo video:', originalSrc);
      
      try {
        // Method 1: Try postMessage API
        if (iframe.contentWindow) {
          console.log('pauseAllVideosInModal: Using postMessage for Vimeo');
          iframe.contentWindow.postMessage('{"method":"pause"}', '*');
        }
        
        // Method 2: Modify src to remove autoplay (rebuild URL to ensure it stops)
        var videoIdMatch = originalSrc.match(/vimeo\.com\/video\/([^?&]+)/);
        if (videoIdMatch && videoIdMatch[1]) {
          var videoId = videoIdMatch[1];
          // Rebuild URL with autoplay=0 to stop the video
          var newSrc = 'https://player.vimeo.com/video/' + videoId + '?autoplay=0';
          if (originalSrc.indexOf('muted') !== -1) {
            newSrc += '&muted=1';
          }
          iframe.src = newSrc;
          console.log('pauseAllVideosInModal: Modified Vimeo src to:', newSrc);
        } else {
          // Fallback: just modify autoplay
          var modifiedSrc = originalSrc.replace(/[?&]autoplay=\d+/gi, '');
          modifiedSrc += (modifiedSrc.indexOf('?') === -1 ? '?' : '&') + 'autoplay=0';
          iframe.src = modifiedSrc;
          console.log('pauseAllVideosInModal: Modified Vimeo src (fallback) to:', modifiedSrc);
        }
      } catch (e) {
        console.log('Could not pause Vimeo video:', e);
        // Last resort: try to stop by rebuilding src
        try {
          var videoIdMatch = originalSrc.match(/vimeo\.com\/video\/([^?&]+)/);
          if (videoIdMatch && videoIdMatch[1]) {
            iframe.src = 'https://player.vimeo.com/video/' + videoIdMatch[1] + '?autoplay=0';
          }
        } catch (e2) {
          console.log('Failed to stop Vimeo video:', e2);
        }
      }
    });
  }
    
    jQuery(document).ready(function ($) {
    
      /*$(document.body).on('click', '.et_pb_de_mach_search_posts .et_pb_button', function () {
        $(this).closest(".et_pb_de_mach_search_posts").find("#dmach-search-form").submit();
      });*/
    
    
    
      /*  $(document).on('click', '.show_modal', function(e){
          e.preventDefault();
          e.stopPropagation();
          var srcContent = $($(this).attr('data-mfp-src')).html();
          $.magnificPopup.open({
          items: {
            src: srcContent, // can be a HTML string, jQuery object, or CSS selector
            type: 'inline'
          }
        });
        });*/
    
      if (typeof jQuery.fn.magnificPopup !== 'undefined') {
          $('.et_pb_de_mach_gallery_trigger').magnificPopup({
              type:'inline',
              midClick: true // Allow opening popup on middle mouse click. Always set it to true if you don't provide alternative source in href.
          });
      }
    
      $(document.body).on('click', '.dmach-link-whole-grid-card', function () {
        var url = $(this).data("link-url");
        window.location.href = url;
      });
    
    
    
      main_count = Number(0);
    
      $('.dmach-search-items').each(function (i, obj) {
        main_count = Number(0);
        $(this).children('.et_pb_de_mach_search_posts_item').each(function (i, obj) {
          var count = Number($(this).find(".search_filter_cont").attr("data-count"));
          main_count = main_count + count;
          if (main_count >= "100") {
            $(this).addClass("last-item");
            main_count = Number(0);
          }
    
        });
      });
    
    
      $(".search_filter_cont").removeClass("hidden");
      $(".button_container").removeClass("hidden");
    
      $('#select_post_types').on('change', function () {
        var post_type_change = this.value;
        $("#search_post_type").val(post_type_change);
    
      });
    
      // end
    
      var columns = $(".filtered-posts").attr("data-columns");
      $(".filtered-posts").find(".et_pb_column").addClass(columns)
    
      $(window).click(function () {
        $(".et_pb_de_mach_search_posts_item").removeClass("visible");
      });
    
      $('.et_pb_de_mach_search_posts_item').click(function (event) {
        event.stopPropagation();
      });
    
      $(".dmach-filer-toggle .et_pb_contact_field_options_title ").click(function (e) {
    
        if ($(this).closest(".et_pb_de_mach_search_posts_item").hasClass("visible")) {
          $(".et_pb_de_mach_search_posts_item").removeClass("visible");
        } else {
          $(".et_pb_de_mach_search_posts_item").removeClass("visible");
          $(this).closest(".et_pb_de_mach_search_posts_item").addClass("visible");
        }
    
      });
    
      $('.dmach-tag-cloud a').click(function (e) {
    
        var theClass = $(this).attr("class").match(/tag-link-[\w-]*\b/);
    
        $(this).closest(".dmach-tag-cloud").find("select").val(theClass);
        $(this).closest(".dmach-tag-cloud").find("select").trigger("change");
    
      });
    
    
      get_post_popup();
    
    });

function dmachParsePostModalId(modalId) {
  if (!modalId || modalId.indexOf('post-modal-') !== 0) {
    return null;
  }
  var rest = modalId.substring('post-modal-'.length);
  var lastDash = rest.lastIndexOf('-');
  if (lastDash < 1) {
    return null;
  }
  return {
    layout: rest.substring(0, lastDash),
    dataId: rest.substring(lastDash + 1),
  };
}

function syncViewPostModalTriggersExpanded(modalLayout, dataId, expanded) {
  var v = expanded ? 'true' : 'false';
  jQuery('.show_modal').filter(function () {
    return jQuery(this).attr('data-modal-layout') === modalLayout && String(jQuery(this).attr('data-id')) === String(dataId);
  }).attr('aria-expanded', v);
}

function enhanceDmachViewPostModalA11y() {
  var o = typeof filter_ajax_object !== 'undefined' ? filter_ajax_object : {};
  var closeLabel = o.dmachDialogClose || 'Close dialog';
  var prevLabel = o.dmachDialogPrev || 'Previous';
  var nextLabel = o.dmachDialogNext || 'Next';
  var dialogLabel = o.dmachDialogLabel || 'Post details';
  jQuery('#dmach-modal-wrapper .dmach-popup[id^="post-modal-"]').each(function () {
    var $d = jQuery(this);
    if ($d.attr('data-dmach-a11y-dialog') === '1') {
      return;
    }
    $d.attr('data-dmach-a11y-dialog', '1');
    $d.attr({ role: 'dialog', 'aria-modal': 'true', 'aria-label': dialogLabel });
  });
  jQuery('#dmach-modal-wrapper .post-modal-cont > .modal-close').each(function () {
    var $c = jQuery(this);
    if ($c.attr('data-dmach-a11y-close') === '1') {
      return;
    }
    $c.attr('data-dmach-a11y-close', '1');
    $c.attr({ role: 'button', tabindex: 0, 'aria-label': closeLabel });
  });
  jQuery('#dmach-modal-wrapper .dmach-prev-post').attr('aria-label', prevLabel);
  jQuery('#dmach-modal-wrapper .dmach-next-post').attr('aria-label', nextLabel);
}
    
    jQuery(document).on('click', '.dmach-popup .modal-close', function (e) {
      e.preventDefault();
      var $modal = jQuery(this).closest('.dmach-popup');
      var parsedClose = dmachParsePostModalId($modal.attr('id'));
      if (parsedClose) {
        syncViewPostModalTriggersExpanded(parsedClose.layout, parsedClose.dataId, false);
      }
      pauseAllVideosInModal($modal);
      $modal.removeClass('open');
      jQuery('html').css('overflow', 'auto');
      jQuery('a').css('pointer-events','none');
      setTimeout(
        function() 
        {
          jQuery('a').css('pointer-events','');
        }, 100);
    });
    
    jQuery(document).on('touchstart click', '.dmach-popup', function () {
      var $modal = jQuery(this).closest('.dmach-popup');
      var parsedBackdrop = dmachParsePostModalId($modal.attr('id'));
      if (parsedBackdrop) {
        syncViewPostModalTriggersExpanded(parsedBackdrop.layout, parsedBackdrop.dataId, false);
      }
      pauseAllVideosInModal($modal);
      $modal.removeClass('open');
      jQuery('html').css('overflow', 'auto');
      jQuery('a').css('pointer-events','none');
      setTimeout(
        function() 
        {
          jQuery('a').css('pointer-events','');
        }, 100);
    });
    
    
    jQuery(document).on('touchstart click', '.post-modal-cont', function (event) {
      event.stopPropagation();
    });
    
    jQuery(document).on('touchstart click', '.dmach-next-post', function () {
      var $cur = jQuery(this).closest('.dmach-popup, .dmach_content_update');
      if (!$cur.length) return;
      var upd = $cur.hasClass('dmach_content_update');
      var $next = upd ? $cur.next('.dmach_content_update') : $cur.next('.dmach-popup');
      if ($next.length) {
        pauseAllVideosInModal($cur);
        $cur.removeClass('open');
        $next.addClass('open');
      } else {
        pauseAllVideosInModal($cur);
        $cur.removeClass('open');
        if (!upd) jQuery('html').css('overflow', 'auto');
        var parsedNx = dmachParsePostModalId($cur.attr('id'));
        if (parsedNx && !upd) {
          syncViewPostModalTriggersExpanded(parsedNx.layout, parsedNx.dataId, false);
        }
      }
    });

    jQuery(document).on('touchstart click', '.dmach-prev-post', function () {
      var $cur = jQuery(this).closest('.dmach-popup, .dmach_content_update');
      if (!$cur.length) return;
      var upd = $cur.hasClass('dmach_content_update');
      var $prev = upd ? $cur.prev('.dmach_content_update') : $cur.prev('.dmach-popup');
      if ($prev.length) {
        pauseAllVideosInModal($cur);
        $cur.removeClass('open');
        $prev.addClass('open');
      } else {
        pauseAllVideosInModal($cur);
        $cur.removeClass('open');
        if (!upd) jQuery('html').css('overflow', 'auto');
        var parsedPv = dmachParsePostModalId($cur.attr('id'));
        if (parsedPv && !upd) {
          syncViewPostModalTriggersExpanded(parsedPv.layout, parsedPv.dataId, false);
        }
      }
    });
    
    
    function get_post_popup() {
      jQuery('.dmach-popup').remove();
      /**
       * Nearest Archive Loop / Carousel for View Post "Update content" mode.
       * Ajax Filter loops use .divi-filter-archive-loop (not .et_pb_de_mach_archive_loop).
       */
      var updateContentLoopSelector = '.et_pb_de_mach_archive_loop, .et_pb_de_mach_carousel, .divi-filter-archive-loop';

      /**
       * Read modal/update-content attrs. WordPress/Divi sanitizers often strip non-data attributes
       * (e.g. modal_type); data-dmach-* mirrors are kept on the anchor.
       */
      function readViewPostModalDataAttr($btn, dataAttr, legacyAttr) {
        var v = $btn.attr(dataAttr);
        if (v !== undefined && v !== null && v !== '') {
          return v;
        }
        return $btn.attr(legacyAttr);
      }

      /**
       * Turn a bare name (e.g. my-target) into a CSS selector (# or .).
       * Full selectors (already #/. or contain space/combinators) are left unchanged.
       *
       * @param {string} raw
       * @returns {string}
       */
      function normalizeContentWrapperSelector(raw) {
        var s = jQuery.trim(String(raw));
        if (s === '') {
          return '';
        }
        var first = s.charAt(0);
        if (first === '#' || first === '.' || first === '*' || first === '[') {
          return s;
        }
        if (/[\s,>+~[:(]/.test(s)) {
          return s;
        }
        if (!/^[a-zA-Z0-9_-]+$/.test(s)) {
          return s;
        }
        try {
          if (jQuery('#' + s).length) {
            return '#' + s;
          }
        } catch (e1) {}
        try {
          if (jQuery('.' + s).length) {
            return '.' + s;
          }
        } catch (e2) {}
        return '#' + s;
      }

      /**
       * @param {JQuery} $btn .show_modal anchor
       * @param {string} position "above" | "below" | "content_wrapper"
       * @returns {JQuery} mount element, or empty jQuery if unresolved
       */
      function resolveUpdateContentMount($btn, position) {
        if (position === 'content_wrapper') {
          var sel = readViewPostModalDataAttr($btn, 'data-dmach-update-content-wrapper-selector', 'update_content_wrapper_selector');
          if (sel === undefined || sel === null) {
            return jQuery();
          }
          sel = normalizeContentWrapperSelector(sel);
          if (sel === '') {
            return jQuery();
          }
          console.log("sel - ", sel);
          var $found;
          try {
            $found = jQuery(sel).first();
          } catch (err) {
            return jQuery();
          }
          return $found.length ? $found : jQuery();
        }

        var $loop = $btn.closest(updateContentLoopSelector);
        if (!$loop.length) {
          return jQuery();
        }
        $loop.addClass('update_content_loop');
        var mountClass = position === 'above' ? 'dmach-before-posts' : 'dmach-after-posts';
        var $mount = $loop.find('.' + mountClass).first();
        if (!$mount.length) {
          $mount = jQuery('<div class="' + mountClass + '"></div>');
          if (position === 'above') {
            $loop.prepend($mount);
          } else {
            $loop.append($mount);
          }
        }
        return $mount;
      }

      if (jQuery('.show_modal').length > 0) {
    
        var modal_style = jQuery('.show_modal').eq(0).attr('data-modal-style');
    
        var post_ids = [];
        var modal_layouts = [];
        var modal_posttypes = [];
        // FIX: Get post_type from archive loop, fallback to button's data-modal-postype for single page usage
        var post_type = jQuery('.show_modal').eq(0).closest('.divi-filter-archive-loop').attr('data-posttype');
        if (!post_type || post_type === 'auto') {
          post_type = jQuery('.show_modal').eq(0).attr('data-modal-postype');
        }
        jQuery('.show_modal').each(function () {
          var post_id = jQuery(this).attr('data-id');
          var modal_layout = jQuery(this).attr('data-modal-layout');
          var modal_postype = jQuery(this).attr('data-modal-postype');
          var m_index = modal_layouts.indexOf( modal_layout );
          if ( m_index !== -1 ) {
            post_ids[m_index].push( post_id );
          } else {
            modal_layouts.push( modal_layout );
            modal_posttypes.push( modal_postype );
            post_ids.push([post_id]);
          }
        });
    
        if (jQuery(".et-l--body").length) {
          jQuery('.et-l--body').append('<div id="dmach-modal-wrapper" class="' + modal_style + ' loading"><div id="loading-modal" modallayout-id="" modaldata-id="" class="dmach-popup"><div class="post-modal-cont"><div class="modal-close"></div><div class="et_pb_section"><div class="et_pb_row"><div class="et_pb_column et_pb_column_4_4"><div class="filtered-posts-loading load-3"><span class="line"></span><span class="line"></span><span class="line"></span></div></div></div></div></div></div></div>');
        } else {
          jQuery('#page-container').append('<div id="dmach-modal-wrapper" class="' + modal_style + ' loading"><div id="loading-modal" modallayout-id="" modaldata-id="" class="dmach-popup"><div class="post-modal-cont"><div class="modal-close"></div><div class="et_pb_section"><div class="et_pb_row"><div class="et_pb_column et_pb_column_4_4"><div class="filtered-posts-loading load-3"><span class="line"></span><span class="line"></span><span class="line"></span></div></div></div></div></div></div></div>');
        }
    
        var data = {
          'action': 'divi_filter_get_post_modal_ajax_handler',
          'security': filter_ajax_object.security,
          'post_ids': JSON.stringify(post_ids),
          'post_type': post_type,
          'modal_layout': JSON.stringify(modal_layouts),
          'modal_postype': JSON.stringify(modal_posttypes)
        };
    
        jQuery("body").addClass("hide_update_content_modal");
    
        jQuery('.show_modal').click(function (event) {
          event.preventDefault();
          event.stopPropagation();

          var data_id = jQuery(this).attr('data-id');
          var loading_animation_color = readViewPostModalDataAttr(jQuery(this), 'data-dmach-loading-animation-color', 'loading_animation_color');
          var modal_type = readViewPostModalDataAttr(jQuery(this), 'data-dmach-modal-type', 'modal_type');
          var modal_layout = jQuery(this).attr('data-modal-layout');
    
          if (modal_type === "update_content") {
              // .hide_update_content_modal hides .dmach_content_update_cont (see style.min.css); remove so inline content can show.
              jQuery("body").removeClass("hide_update_content_modal");

              jQuery('.dmach_content_update').each(function() {
                  pauseAllVideosInModal(jQuery(this));
                  // Do not use .hide() — inline display would beat .open { display: block } in CSS.
                  jQuery(this).removeClass('open');
              });

              if (jQuery('#post-modal-' + modal_layout + '-' + data_id).length) {
                  jQuery('#post-modal-' + modal_layout + '-' + data_id).addClass('open');
              } else {
                  jQuery('#loading-modal').attr('modaldata-id', data_id);
                  jQuery('#loading-modal').attr('modallayout-id', modal_layout);
                  jQuery('#loading-modal').addClass('open');
              }

              var scrollto_fine_tune = '0px';
              var scrollto_fine_tune_dis = parseInt(scrollto_fine_tune, 10) || 0;
              var updatePosClick = readViewPostModalDataAttr(jQuery(this), 'data-dmach-update-content-pos', 'update_content_pos');
              var mountPosClick = updatePosClick === 'content_wrapper' ? 'content_wrapper' : (updatePosClick === 'above' ? 'above' : 'below');
              var $scrolltosection;
              if (mountPosClick === 'content_wrapper') {
                var $wrapMount = resolveUpdateContentMount(jQuery(this), 'content_wrapper');
                if ($wrapMount.length) {
                  var $innerCont = $wrapMount.find('.dmach_content_update_cont').first();
                  $scrolltosection = $innerCont.length ? $innerCont : $wrapMount;
                }
              } else {
                var $loopScroll = jQuery(this).closest(updateContentLoopSelector);
                $scrolltosection = $loopScroll.find('.dmach_content_update_cont').first();
                if (!$scrolltosection.length) {
                  $scrolltosection = $loopScroll.find('.dmach-before-posts, .dmach-after-posts').first();
                }
                if (!$scrolltosection.length) {
                  $scrolltosection = $loopScroll;
                }
              }
              if ($scrolltosection.length && typeof $scrolltosection.offset === 'function' && $scrolltosection.offset()) {
                jQuery('html, body').animate({
                  scrollTop: $scrolltosection.offset().top - scrollto_fine_tune_dis
                }, 500);
              }

          } else {
              if (loading_animation_color !== undefined && loading_animation_color !== null && loading_animation_color !== "") {
                  jQuery('#loading-modal .line').each(function (i, obj) {
                      jQuery(this).css('background-color', loading_animation_color);
                  });
              }
    
              if (jQuery('#post-modal-' + modal_layout + '-' + data_id).length) {
                  jQuery('#post-modal-' + modal_layout + '-' + data_id).addClass('open');
              } else {
                  jQuery('#loading-modal').attr('modaldata-id', data_id);
                  jQuery('#loading-modal').attr('modallayout-id', modal_layout);
                  jQuery('#loading-modal').addClass('open');
              }
              jQuery('html').css('overflow', 'hidden');
          }
          syncViewPostModalTriggersExpanded(modal_layout, data_id, true);
        });
    
        jQuery.ajax({
          url: filter_ajax_object.ajax_url, // AJAX handler
          data: data,
          type: 'POST',
          dataType: 'JSON',
          success: function (data) {
              jQuery('.dmach_content_update').remove();

              // FIX: Save loading modal attributes BEFORE removing it
              var pending_modal_data_id = jQuery('#loading-modal').attr('modaldata-id');
              var pending_modal_layout_id = jQuery('#loading-modal').attr('modallayout-id');
              var was_loading = jQuery("#dmach-modal-wrapper").hasClass('loading');

              jQuery('body').find('#dmach-modal-wrapper:not(.loading)').remove();
              jQuery('#loading-modal').remove();
    
              if (jQuery("#dmach-modal-wrapper.loading").length) {
              } else {
                if (jQuery(".et-l--body").length) {
                    jQuery('.et-l--body').append('<div id="dmach-modal-wrapper" class="' + modal_style + '"></div>');
                } else {
                    jQuery('#page-container').append('<div id="dmach-modal-wrapper" class="' + modal_style + '"></div>');
                }
              }
    
              var firstUpdateContentAutoShown = false;

              jQuery('.show_modal').each(function () {

                var data_id = jQuery(this).attr('data-id');
                var modal_type = readViewPostModalDataAttr(jQuery(this), 'data-dmach-modal-type', 'modal_type');
                var update_content_pos = readViewPostModalDataAttr(jQuery(this), 'data-dmach-update-content-pos', 'update_content_pos');
                var cur_modal_layout = jQuery(this).attr('data-modal-layout');
                if (modal_type === "update_content") {
                    var pos = update_content_pos === "content_wrapper"
                      ? "content_wrapper"
                      : (update_content_pos === "above" ? "above" : "below");
                    var $mount = resolveUpdateContentMount(jQuery(this), pos);
                    if ($mount.length) {
                        $mount.addClass('dmach_content_update_cont');
                        var fragmentKey = 'show_modal_' + cur_modal_layout + '_' + data_id;
                        var htmlChunk = data['content'][fragmentKey];
                        if (htmlChunk === undefined || htmlChunk === null) {
                          htmlChunk = '';
                        }
                        $mount.append('<div id="post-modal-' + cur_modal_layout + '-' + data_id + '" class="dmach_content_update"><div class="post-modal-cont">' + htmlChunk + '<div class="dmach-nextprev-post"><div class="dmach-prev-post"></div><div class="dmach-next-post"></div></div></div></div>');
                        var showStart = readViewPostModalDataAttr(jQuery(this), 'data-dmach-update-content-show-start', 'update_content_show_start');
                        if (showStart === 'on' && !firstUpdateContentAutoShown) {
                          jQuery('body').removeClass('hide_update_content_modal');
                          jQuery('#post-modal-' + cur_modal_layout + '-' + data_id).addClass('open');
                          firstUpdateContentAutoShown = true;
                        }
                    }
                } else {
                    jQuery('#dmach-modal-wrapper').append('<div id="post-modal-' + cur_modal_layout + '-' + data_id + '" class="dmach-popup"><div class="post-modal-cont"><div class="modal-close"></div>' + data['content']['show_modal_' + cur_modal_layout + '_' + data_id] + '<div class="dmach-nextprev-post"><div class="dmach-prev-post"></div><div class="dmach-next-post"></div></div></div></div>');
                }
    
          // FIX: Fixed map initialization - use local variables instead of nested object access
          if (jQuery('#post-modal-' + cur_modal_layout + '-' + data_id).find('.et_pb_map_container').length > 0) {
            jQuery('#post-modal-' + cur_modal_layout + '-' + data_id).find('.et_pb_map_container').each(function () {
              var $mapContainer = jQuery(this);
              if (typeof et_pb_map_init !== "function") {
                var mapInterval = setInterval(function () {
                  if (typeof et_pb_map_init === "function") {
                    et_pb_map_init($mapContainer);
                    clearInterval(mapInterval);
                  }
                }, 1000);
              } else {
                et_pb_map_init($mapContainer);
              }
            });
          }
              });
    
        // FIX: Use saved attributes instead of reading from removed element
        if (was_loading && pending_modal_data_id && pending_modal_layout_id) {
          jQuery('#dmach-modal-wrapper').removeClass('loading');
          var $pendingPost = jQuery('#post-modal-' + pending_modal_layout_id + '-' + pending_modal_data_id);
          if ($pendingPost.length && $pendingPost.hasClass('dmach_content_update')) {
            jQuery('body').removeClass('hide_update_content_modal');
          }
          $pendingPost.addClass('open');
        }
    
            jQuery('#dmach-modal-wrapper').append(data.css_output);

            enhanceDmachViewPostModalA11y();
    
            jQuery(".dmach-popup").each(function () {
              var $popup = jQuery(this);
              
              $popup.find(".et_pb_de_mach_acf_slider_containter").each(function () {
                var $sliderContainer = jQuery(this);
                var sliderID = $sliderContainer.attr("id"); // Get the ID of the container
                
                if (sliderID) {
                  // Find gallery vars associated with this popup
                  var $galleryVarsElement = $popup.find(".gallery_vars");
                  
                  if ($galleryVarsElement.length > 0) {
                    var galleryVars = $galleryVarsElement.attr("data-gallery_vars");
                    var galleryType = $galleryVarsElement.attr("data-gallery_type");
            
                    if (galleryVars) {
                      // Clean and parse gallery_vars
                      galleryVars = galleryVars.replace(/,\s*$/, "");
                      galleryVars = galleryVars.replace(/,/g, ", ");
                      galleryVars = galleryVars.replace(/'/g, '"');
                      galleryVars = "{" + galleryVars + "}";
                      galleryVars = JSON.parse(galleryVars);
            
                      // Apply Slick to the container
                      if ($sliderContainer.hasClass("slick-initialized")) {
                        $sliderContainer.slick("unslick");
                      }
                      $sliderContainer.slick(galleryVars);
                    }
            
                    // If gallery_type is 'gallery', handle the navigation slider
                    if (galleryType === "gallery") {
                      var galleryNavVars = $galleryVarsElement.attr("data-gallery_nav");
            
                      if (galleryNavVars) {
                        // Clean and parse gallery_nav_vars
                        galleryNavVars = galleryNavVars.replace(/,\s*$/, "");
                        galleryNavVars = galleryNavVars.replace(/,/g, ", ");
                        galleryNavVars = galleryNavVars.replace(/'/g, '"');
                        galleryNavVars = "{" + galleryNavVars + "}";
                        galleryNavVars = JSON.parse(galleryNavVars);
            
                        // Set navigation-specific properties
                        galleryNavVars.asNavFor = "#" + sliderID;
                        galleryNavVars.focusOnSelect = true;
            
                        // Find the navigation container and apply Slick
                        var $navContainer = $popup.find(".et_pb_de_mach_acf_slider_containter_nav");
            
                        if ($navContainer.length > 0) {
                          if ($navContainer.hasClass("slick-initialized")) {
                            $navContainer.slick("unslick");
                          }
                          $navContainer.slick(galleryNavVars);
                        }
                      }
                    }
                  }
                }
              });
            });
    
            jQuery('#dmach-modal-wrapper .dmach-popup').each(function (i, obj) {
              if (jQuery(this).find('.wpcf7-form').length > 0) {
                wpcf7.init(jQuery(this).find('.wpcf7-form'));
              }
            });
    
            if ( typeof wc_add_to_cart_variation_params !== "undefined" ) {
              jQuery(".variations_form").each(function() {
                  jQuery(this).wc_variation_form();
              });
            } 
  
            if (typeof jQuery.fn.magnificPopup !== 'undefined') {
              if (jQuery('.et_pb_de_mach_gallery_item').length > 0) {
                // reinitalize magnific popup
                jQuery('.et_pb_gallery_image a').magnificPopup({ 
                  type: 'image'
                });
              }
            } else {
            }
    
            jQuery.event.trigger({
              type: "divi_machine_modal_loaded",
            });
    
          }
        })
      }
    }

    window.get_post_popup = get_post_popup;

    function same_height_cards() {
      jQuery('.same-height-cards .filtered-posts').each(function () {
    
        // Cache the highest
        var highestBox = 0;
    
        // Select and loop the elements you want to equalise
        jQuery('.grid-col', this).each(function () {
          // If this box is higher than the cached highest then store it
          if (jQuery(this).height() > highestBox) {
            highestBox = jQuery(this).height();
          }
        });
    
        var margin_bottom = jQuery(this).find(".et_pb_section").css("marginBottom");
    
        // Set the height of all those children to whichever was highest
        jQuery('.grid-col', this).height(highestBox);
        jQuery('.grid-col', this).css("margin-bottom", margin_bottom);
      });
    }
    
    jQuery(document).ready(function($){
      $('span.hidethis').each(function(){
        var hide_option = $(this).attr('data-hide_option');
        if ( typeof hide_option !== "undefined" ) {
          if ( hide_option === "hide_parent_row" ) {
              if ($(this).parents('.et_section_specialty').length) {
                  $(this).closest('.et_pb_row_inner').hide();
                  $(this).closest('.et_pb_row_inner').addClass('hidethis');
              } else {
                  $(this).closest('.et_pb_row').hide();
                  $(this).closest('.et_pb_row').addClass('hidethis');
              }
          } else if ( hide_option === "hide_parent_section") {
              $(this).closest(".et_pb_section").hide();
              $(this).closest(".et_pb_section").addClass('hidethis');
          } else if ( hide_option === "hide_element" ) {
              var target_selector = $(this).attr('data-hide_target');
              var target_in_section = $(this).attr('data-hide_target_in_section');
      
              if ( typeof target_in_section !== 'undefined' && target_in_section === "on" ) {
                  $(this).closest('.et_pb_section').find(target_selector).hide();
                  $(this).closest('.et_pb_section').find(target_selector).addClass('hidethis');
      
                  // Check if target_selector includes 'grid-item' or 'grid-col'
                  if ( target_selector.indexOf('grid-item') > -1 || target_selector.indexOf('grid-col') > -1 || target_selector.indexOf('dmach-grid-item') > -1 ) {
                      $(this).closest('.grid-item, .grid-col, .dmach-grid-item').hide();
                      $(this).closest('.grid-item, .grid-col, .dmach-grid-item').addClass('hidethis');
                  }
      
              } else {
                  $(target_selector).hide();
                  $(target_selector).addClass('hidethis');
              }
          }
        }
      
      });
      jQuery(document).on('divi_filter_completed', function(){
        jQuery('span.hidethis').each(function(){
          var hide_option = jQuery(this).attr('data-hide_option');
          if ( typeof hide_option !== "undefined" ) {
            if ( hide_option === "hide_parent_row" ) {
                if ($(this).parents('.et_section_specialty').length) {
                    $(this).closest('.et_pb_row_inner').hide();
                    $(this).closest('.et_pb_row_inner').addClass('hidethis');
                } else {
                    $(this).closest('.et_pb_row').hide();
                    $(this).closest('.et_pb_row').addClass('hidethis');
                }
            } else if ( hide_option === "hide_parent_section") {
                $(this).closest(".et_pb_section").hide();
                $(this).closest(".et_pb_section").addClass('hidethis');
            } else if ( hide_option === "hide_element" ) {
                var target_selector = $(this).attr('data-hide_target');
                var target_in_section = $(this).attr('data-hide_target_in_section');
        
                if ( typeof target_in_section !== 'undefined' && target_in_section === "on" ) {
                    $(this).closest('.et_pb_section').find(target_selector).hide();
                    $(this).closest('.et_pb_section').find(target_selector).addClass('hidethis');
        
                    // Check if target_selector includes 'grid-item' or 'grid-col'
                    if ( target_selector.indexOf('grid-item') > -1 || target_selector.indexOf('grid-col') > -1 || target_selector.indexOf('dmach-grid-item') > -1 ) {
                        $(this).closest('.grid-item, .grid-col, .dmach-grid-item').hide();
                        $(this).closest('.grid-item, .grid-col, .dmach-grid-item').addClass('hidethis');
                    }
        
                } else {
                    $(target_selector).hide();
                    $(target_selector).addClass('hidethis');
                }
            }
          }
        });
      });
    });
    
    
    
    
    
    
    jQuery(document).ready(function ($) {
    var $et_pb_countdown_timer = $( '.et_pb_countdown_timer' );   
        window.et_countdown_timer = function( timer ) {
                    var end_date = parseInt( timer.attr( 'data-end-timestamp') ),
                        current_date = new Date().getTime() / 1000,
                        seconds_left = ( end_date - current_date );
    
                    days = parseInt(seconds_left / 86400);
                    days = days > 0 ? days : 0;
                    seconds_left = seconds_left % 86400;
    
                    hours = parseInt(seconds_left / 3600);
                    hours = hours > 0 ? hours : 0;
    
                    seconds_left = seconds_left % 3600;
    
                    minutes = parseInt(seconds_left / 60);
                    minutes = minutes > 0 ? minutes : 0;
    
                    seconds = parseInt(seconds_left % 60);
                    seconds = seconds > 0 ? seconds : 0;
    
                    var $days_section = timer.find('.days > .value').parent('.section'),
                        $hours_section = timer.find('.hours > .value').parent('.section'),
                        $minutes_section = timer.find('.minutes > .value').parent('.section'),
                        $seconds_section = timer.find('.seconds > .value').parent('.section');
    
    
                    if ( days === 0 ) {
                        if ( ! $days_section.hasClass('zero') ) {
                            timer.find('.days > .value').html( '000' ).parent('.section').addClass('zero').next().addClass('zero');
                        }
                    } else {
                        days_slice = days.toString().length >= 3 ? days.toString().length : 3;
                        timer.find('.days > .value').html( ('000' + days).slice(-days_slice) );
    
                        if ( $days_section.hasClass('zero') ) {
                            $days_section.removeClass('zero').next().removeClass('zero');
                        }
                    }
    
                    if ( days === 0 && hours === 0 ) {
                        if ( ! $hours_section.hasClass('zero') ) {
                            timer.find('.hours > .value').html('00').parent('.section').addClass('zero').next().addClass('zero');
                        }
                    } else {
                        timer.find('.hours > .value').html( ( '0' + hours ).slice(-2) );
    
                        if ( $hours_section.hasClass('zero') ) {
                            $hours_section.removeClass('zero').next().removeClass('zero');
                        }
                    }
    
                    if ( days === 0 && hours === 0 && minutes === 0 ) {
                        if ( ! $minutes_section.hasClass('zero') ) {
                            timer.find('.minutes > .value').html('00').parent('.section').addClass('zero').next().addClass('zero');
                        }
                    } else {
                        timer.find('.minutes > .value').html( ( '0' + minutes ).slice(-2) );
    
                        if ( $minutes_section.hasClass('zero') ) {
                            $minutes_section.removeClass('zero').next().removeClass('zero');
                        }
                    }
    
                    if ( days === 0 && hours === 0 && minutes === 0 && seconds === 0 ) {
                        if ( ! $seconds_section.hasClass('zero') ) {
                            timer.find('.seconds > .value').html('00').parent('.section').addClass('zero');
                        }
                    } else {
                        timer.find('.seconds > .value').html( ( '0' + seconds ).slice(-2) );
    
                        if ( $seconds_section.hasClass('zero') ) {
                            $seconds_section.removeClass('zero').next().removeClass('zero');
                        }
                    }
                }
    
                window.et_countdown_timer_labels = function( timer ) {
                    if ( timer.closest( '.et_pb_column_3_8' ).length || timer.closest( '.et_pb_column_1_4' ).length || timer.children('.et_pb_countdown_timer_container').width() <= 400 ) {
                        timer.find('.days .label').html( timer.find('.days').data('short') );
                        timer.find('.hours .label').html( timer.find('.hours').data('short') );
                        timer.find('.minutes .label').html( timer.find('.minutes').data('short') );
                        timer.find('.seconds .label').html( timer.find('.seconds').data('short') );
                    } else {
                        timer.find('.days .label').html( timer.find('.days').data('full') );
                        timer.find('.hours .label').html( timer.find('.hours').data('full') );
                        timer.find('.minutes .label').html( timer.find('.minutes').data('full') );
                        timer.find('.seconds .label').html( timer.find('.seconds').data('full') );
                    }
                }
    
                if ( $et_pb_countdown_timer.length ) {
                    window.et_pb_countdown_timer_init = function( $et_pb_countdown_timer ) {
                        $et_pb_countdown_timer.each(function(){
                            var timer = $(this);
                            et_countdown_timer_labels( timer );
                            et_countdown_timer( timer );
                            setInterval(function(){
                                et_countdown_timer( timer );
                            }, 1000);
                        });
                    }
                    et_pb_countdown_timer_init( $et_pb_countdown_timer );
                }
    });
    
    
    /* Refresh countdown after ajax return; tabs init on load (was only inside divi_filter_completed). */
    jQuery(document).ready(function ($) {
      window.et_pb_tabs_init = function( $et_pb_tabs ) {
        if ( !$et_pb_tabs || !$et_pb_tabs.length ) {
          return;
        }
        $et_pb_tabs = $et_pb_tabs.filter(function() {
          return !$(this).data('dmachTabsBound');
        });
        if ( !$et_pb_tabs.length ) {
          return;
        }
        $et_pb_tabs.each(function() {
          $(this).data('dmachTabsBound', true);
        });
        var $et_pb_tabs_li = $et_pb_tabs.find( '.et_pb_tabs_controls li' );

        if ( typeof $.fn.et_pb_simple_slider === 'function' ) {
          $et_pb_tabs.et_pb_simple_slider( {
            use_controls   : false,
            use_arrows     : false,
            slide          : '.et_pb_all_tabs > div',
            tabs_animation : true
          } ).on('et_hashchange', function( event ){
            var params = event.params;
            var $the_tabs = $( '#' + event.target.id );
            var active_tab = params[0];
            if ( !$the_tabs.find( '.et_pb_tabs_controls li' ).eq( active_tab ).hasClass('et_pb_tab_active') ) {
              $the_tabs.find( '.et_pb_tabs_controls li' ).eq( active_tab ).click();
            }
          });

          $et_pb_tabs_li.on('click.dmachEtTabs', function( e ) {
            e.preventDefault();
            var $this_el        = $(this),
              $tabs_container = $this_el.closest( '.et_pb_tabs' ).data('et_pb_simple_slider');

            if ( !$tabs_container || $tabs_container.et_animation_running ) return false;

            $this_el.addClass( 'et_pb_tab_active' ).siblings().removeClass( 'et_pb_tab_active' );

            $tabs_container.data('et_pb_simple_slider').et_slider_move_to( $this_el.index() );

            if ( $this_el.closest( '.et_pb_tabs' ).attr('id') && typeof et_set_hash === 'function' && typeof et_hash_module_param_seperator !== 'undefined' ) {
              var tab_state = [];
              tab_state.push( $this_el.closest( '.et_pb_tabs' ).attr('id') );
              tab_state.push( $this_el.index() );
              tab_state = tab_state.join( et_hash_module_param_seperator );
              et_set_hash( tab_state );
            }

            return false;
          } );
        } else {
          $et_pb_tabs_li.on('click.dmachEtTabs', function( e ) {
            e.preventDefault();
            var $this_el = $(this);
            var $root = $this_el.closest('.et_pb_tabs');
            var idx = $this_el.index();
            $this_el.addClass('et_pb_tab_active').siblings().removeClass('et_pb_tab_active');
            $root.find('.et_pb_all_tabs > .et_pb_tab').removeClass('et_pb_active_content').eq(idx).addClass('et_pb_active_content');
            return false;
          });
        }
      };

      var $et_pb_tabs_on_load = $( '.et_pb_tabs' ),
        is_frontend_builder_tabs = $('body').hasClass('et-fb');
      if ( $et_pb_tabs_on_load.length || is_frontend_builder_tabs ) {
        window.et_pb_tabs_init( $et_pb_tabs_on_load );
      }

      jQuery(document).on('divi_filter_completed', function(){
        var $et_pb_countdown_timer = $( '.et_pb_countdown_timer' );
        if ( $et_pb_countdown_timer.length ) {
          window.et_countdown_timer_init = function( $et_pb_countdown_timer ) {
            $et_pb_countdown_timer.each(function(){
              var timer = $(this);
              et_countdown_timer_labels( timer );
              et_countdown_timer( timer );
              setInterval(function(){
                et_countdown_timer( timer );
              }, 1000);
            });
          }
          et_pb_countdown_timer_init( $et_pb_countdown_timer );
        }
        window.et_pb_tabs_init( $( '.et_pb_tabs' ) );
      });
    });

    // load more gallery 
    jQuery(document).ready(function ($) {
    
      function ajax_load_more_gallery($this, is_popup) {
    
          
          // if has the class loading, then stop
          if ($this.hasClass('loading')) {
              return false;
          }
    
          // Invalid selector ".et_pb_de_mach_acf_slider " (trailing space) broke closest(); jQuery then omitted undefined POST fields.
          var $galleryRoot = $this.closest('.et_pb_gallery');
          if (!$galleryRoot.length) {
              $galleryRoot = $this.closest('.et_pb_de_mach_acf_slider');
          }
          var $dataHost = $galleryRoot.find('[data-grid-image-ids]').first();
          var data_grid_image_ids = $dataHost.attr('data-grid-image-ids');
          var data_load_more_num = $dataHost.attr('data-load-more-num');
          var enable_lightbox = $dataHost.attr('data-enable_lightbox');
          var show_title_and_caption = $dataHost.attr('data-show_title_and_caption');
    
          var loading_text = $this.attr('data-loading_text');
          var original_text = $this.text();
    
          var data = {
              'action': 'divi_filter_load_more_gallery_ajax_handler',
              'nonce': (typeof dmach_ajax !== 'undefined' && dmach_ajax.nonce) ? dmach_ajax.nonce : '',
              'data_grid_image_ids': data_grid_image_ids,
              'data_load_more_num': data_load_more_num,
              'enable_lightbox': enable_lightbox,
              'show_title_and_caption': show_title_and_caption
          };
    
          jQuery.ajax({
              url: filter_ajax_object.ajax_url, // AJAX handler
              data: data,
              type: 'POST',
              dataType: 'JSON',
              beforeSend: function () {
                  $this.addClass('loading');
                  $this.attr('disabled', 'disabled');
                  $this.text(loading_text);
              },
              success: function (data) {

                    $this.removeClass('loading');
                    $dataHost.attr('data-grid-image-ids', data['ids']);
                    // $dataHost.attr('data-load-more-num', data['data_load_more_num']);
                    $galleryRoot.find('.grid-posts').first().append(data['content']);
                    $this.text(original_text);
                    
                    if (data['data_load_more_num'] === 0) {
                        $this.hide();
                    }
                    
                    if (typeof jQuery.fn.magnificPopup !== 'undefined' && data['gallery_image_urls'] !== '' && is_popup === true) {
                        // get instance (after popup was opened)
                        var mfp = jQuery.magnificPopup.instance;
                        jQuery.each(data['gallery_image_urls'], function( index, value ) {
                        mfp.items.push({
                            src: value
                        });
                        });
        
                        // call update method to refresh counters (if required)
                        mfp.updateItemHTML();
        
                    } else {
                    }

                  

                    // if gallery root find grid-item has the class "masonry", console log "masonry"
                    if ($galleryRoot.find('.grid-item').hasClass('masonry')) {
                        let classes = $galleryRoot.find('.grid-item').first().attr('class');

                        // Match col-desk-4, col-tab-2, col-mob-1 and extract the colNumbers
                        let matches = classes.match(/col-(?:desk|tab|mob)-(\d+)/g);

                        // Extract only the digits
                        let colNumbers = matches.map(m => m.match(/\d+/)[0]);

                        var macyInstance = Macy({
                            container: $galleryRoot.find('.grid-posts')[0],
                            trueOrder: false,
                            waitForImages: true,
                            margin: {
                                x: 25,
                                y: 25  
                            },
                            columns:  colNumbers[0],
                            breakAt: {
                                1200: colNumbers[0],
                                980: colNumbers[1],
                                767: colNumbers[2]
                            }
                            }); 

                            macyInstance.recalculate();
                            $galleryRoot.find('.masonry.et_pb_gallery_grid').addClass('loaded');
                    }

              }
          });
          
      }
    
    
      $(document.body).on('click', '.et_pb_de_mach_load_more_button_link', function (e) {
          e.preventDefault();
    
          var $this = $(this);
          var is_popup = false;
          ajax_load_more_gallery($this, is_popup);
    
      });
    
      // on .mfp-arrow click
      $(document.body).on('click', '.mfp-arrow', function (e) {
          // get the current image src
          var current_src = $('.mfp-img').attr('src');
          // get the 2nd to last gallery item image src - .et_pb_gallery_items .grid-item:nth-last-child(2) img
          var second_last_src = $('.et_pb_gallery_items .grid-item:nth-last-child(2) img').attr('src');
          
          // if the current image src is the same as the 2nd to last gallery item image src, ajax load more
          if (current_src === second_last_src) {
              var $this = $('.et_pb_de_mach_load_more_button_link');
              var is_popup = true;
              ajax_load_more_gallery($this, is_popup);
          }
      });
    
      // on keyboard arrow press
      $(document).keydown(function(e) {
          switch(e.which) {
      
              case 39: // right
                  // get the current image src
                  var current_src = $('.mfp-img').attr('src');
                  // get the 2nd to last gallery item image src - .et_pb_gallery_items .grid-item:nth-last-child(2) img
                  var second_last_src = $('.et_pb_gallery_items .grid-item:nth-last-child(2) img').attr('src');
                  
                  // if the current image src is the same as the 2nd to last gallery item image src, ajax load more
                  if (current_src === second_last_src) {
                      var $this = $('.et_pb_de_mach_load_more_button_link');
                      var is_popup = true;
                      ajax_load_more_gallery($this, is_popup);
                  }
              break;
          }
        });
    
    
    
    });
