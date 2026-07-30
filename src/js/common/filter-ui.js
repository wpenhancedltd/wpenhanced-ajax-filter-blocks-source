/**
 * Divi Ajax Filter - Shared UI Components
 * 
 * This module contains common UI functionality shared between:
 * - divi-filter.js (Archive Loop + Filter Posts)
 * - divi-loop-filter.js (Divi Loop Builder + Filter Posts)
 * 
 * Each file maintains its own debugging system - this module only contains
 * UI interaction code that needs to work identically in both contexts.
 */

/**
 * Initialize toggle filter mode (.divi-filer-toggle, .divi-filer-toggle-mob)
 * Handles clicking filter titles to expand/collapse, auto-close behavior, and first-visible init
 * 
 * @param {jQuery|HTMLElement} filterRoot - The filter module container (optional, defaults to document)
 */
export function initToggleFilterMode(filterRoot = null) {
  const $ = window.jQuery;
  if (!$) return;

  const $root = filterRoot ? $(filterRoot) : $(document);
  
  // The toggle class (.divi-filer-toggle) is on the OUTER module wrapper, which may be an ancestor of filterRoot.
  // We need to find the toggle container either within $root OR as an ancestor of $root.
  let $toggleContainers;
  if (filterRoot) {
    // If filterRoot is provided, check if it or its ancestors have the toggle class
    const $toggleParent = $root.closest('.divi-filer-toggle, .divi-filer-toggle-mob');
    if ($toggleParent.length > 0) {
      $toggleContainers = $toggleParent;
    } else {
      // Fallback to finding within $root (in case structure varies)
      $toggleContainers = $root.find('.divi-filer-toggle, .divi-filer-toggle-mob');
    }
  } else {
    $toggleContainers = $(document).find('.divi-filer-toggle, .divi-filer-toggle-mob');
  }
  
  if ($toggleContainers.length === 0) return;
  
  // Click handler for toggle mode filter titles
  $toggleContainers.find(".et_pb_contact_field_options_title").off('click.filterUI').on('click.filterUI', function (e) {
    // Skip if in block editor
    if ($('.admin-filter-post-block-editor').length > 0) return;
    
    const $clickedItem = $(this).closest(".et_pb_de_mach_search_posts_item");
    const isVisible = $clickedItem.hasClass("visible");
    
    // Find the filter module container
    const $filterModule = $(this).closest(".divi-filer-toggle, .divi-filer-toggle-mob");
    const isAutoClose = $filterModule.hasClass("auto_close_filter");
    
    if (isVisible) {
      // Clicking on an already visible filter - close it (toggle behavior)
      $clickedItem.removeClass("visible");
    } else {
      // Clicking on a non-visible filter
      if (isAutoClose) {
        // Auto-close is ON: close all others within the same filter module, then open clicked
        $filterModule.find(".et_pb_de_mach_search_posts_item").removeClass("visible");
      }
      // Open the clicked filter
      $clickedItem.addClass("visible");
    }
  });
  
  // Initialize toggle visibility on load: data-toggle-start-state (first_open | all_closed | all_open), fallback to data-toggle-start-closed
  $toggleContainers.each(function() {
    const $container = $(this);
    const $diviFilter = $container.find('#divi_filter').length ? $container.find('#divi_filter') : $(document).find('#divi_filter');
    if (!$diviFilter.length) return;
    const state = $diviFilter.attr('data-toggle-start-state') ||
      ($diviFilter.attr('data-toggle-start-closed') === 'on' ? 'all_closed' : 'first_open');
    if (state === 'all_closed') return;
    const $items = $container.find('.et_pb_de_mach_search_posts_item');
    if (state === 'all_open') {
      $items.each(function() {
        const $el = $(this);
        if ($el.css('display') !== 'none' && !$el.is(':hidden')) $el.addClass('visible');
      });
      return;
    }
    // first_open: make first visible item open
    const $first = $container.find('.et_pb_de_mach_search_posts_item:first');
    if ($first.length && $first.css('display') !== 'none' && !$first.is(':hidden')) {
      $first.addClass('visible');
    }
  });
}

/**
 * Check if a collapsible filter item has any checked children (including grandchildren)
 * Used for hierarchical category filters
 * 
 * @param {jQuery} $obj - The collapsible filter item
 * @returns {boolean} - True if any child/grandchild is checked
 */
export function hasCheckedChild($obj) {
  const $ = window.jQuery;
  if (!$) return false;
  
  const cat_id = $obj.attr('data_cat_id');
  let has_checked = ($('.et_pb_contact_field_radio[data_parent_cat_id="' + cat_id + '"]').find(':checked').length > 0);
  
  if (has_checked) {
    return true;
  } else {
    const has_grandchild = ($('.et_pb_contact_field_radio.is-collapsible[data_parent_cat_id="' + cat_id + '"]').length > 0);
    if (has_grandchild) {
      $('.et_pb_contact_field_radio.is-collapsible[data_parent_cat_id="' + cat_id + '"]').each(function() {
        if (hasCheckedChild($(this))) {
          has_checked = true;
          return false; // break
        }
      });
    }
    return has_checked;
  }
}

/**
 * Handle collapsible filter click event
 * Manages the expand/collapse behavior for hierarchical category filters
 *
 * @param {Event} evt - The click event
 */
export function filterCollapsibleClick(evt) {
  const $ = window.jQuery;
  if (!$) return;

  const $this = $(evt.target);
  const $collapseItem = $this.hasClass('et_pb_contact_field_radio')
    ? $this
    : $this.closest('.et_pb_contact_field_radio');

  if (!$collapseItem.length || !$collapseItem.hasClass('is-collapsible')) {
    return;
  }

  const preventdefault = $collapseItem.attr('data_prevent_collapse');

  // Label click with parent filtering enabled should filter, not expand/collapse.
  if ($this.is('label') && preventdefault !== 'on') {
    return false;
  }

  $collapseItem.toggleClass('open');

  if (preventdefault === 'on') {
    evt.preventDefault();
    evt.stopPropagation();
  }

  const cat_id = $collapseItem.attr('data_cat_id');
  if (!cat_id) {
    return;
  }

  $('.et_pb_contact_field_radio[data_parent_cat_id="' + cat_id + '"]').each(function () {
    if ($(this).hasClass('daf-empty-hidden')) {
      return;
    }
    if ($(this).hasClass('open')) {
      $(this).trigger('click');
    }
    $(this).toggle('slow');
  });
}

/**
 * Re-apply collapsed state for hierarchical category filters (Search Posts Item).
 * get_count and similar updates call .show() on options with counts, which reveals
 * sub-categories that should stay hidden until the parent is expanded.
 *
 * @param {jQuery|HTMLElement|string} filterRoot - Filter container (#divi_filter) or document
 */
export function applyCollapsibleInitialState(filterRoot = null) {
  const $ = window.jQuery;
  if (!$) return;

  const $scope = filterRoot ? $(filterRoot) : $(document);

  $scope.find('.et_pb_contact_field_radio.is-collapsible').each(function () {
    const $parent = $(this);
    const cat_id = $parent.attr('data_cat_id');
    if (!cat_id) {
      return;
    }

    if (hasCheckedChild($parent)) {
      // Keep children visible and mark parent open so the arrow matches state.
      $parent.addClass('open');
      return;
    }

    if ($parent.hasClass('open')) {
      return;
    }

    $scope.find('.et_pb_contact_field_radio[data_parent_cat_id="' + cat_id + '"]').hide();
  });
}

/**
 * Initialize collapsible filter functionality
 * Sets up event handlers for hierarchical category expand/collapse
 *
 * @param {jQuery|HTMLElement} filterRoot - The filter module container (optional, defaults to document)
 */
export function initCollapsibleFilters(filterRoot = null) {
  const $ = window.jQuery;
  if (!$) return;

  const $root = filterRoot ? $(filterRoot) : $(document);

  applyCollapsibleInitialState($root);

  // Single delegated handler (survives AJAX option list rebuilds). Remove legacy
  // dual A+B bindings that toggled "open" twice per click (children stayed open,
  // arrow class did not).
  $(document).off('click.collapsibleA', '.et_pb_contact_field_radio.is-collapsible');
  $(document).off('click.collapsibleB', '.et_pb_contact_field_radio.is-collapsible');
  $root.find('.et_pb_contact_field_radio.is-collapsible').off('click.collapsibleB');

  $(document).on('click.collapsibleA', '.et_pb_contact_field_radio.is-collapsible', function (event) {
    const $target = $(event.target);

    if (!$target.is('label') || $target.closest('.et_pb_contact_field_radio').attr('data_prevent_collapse') === 'on') {
      filterCollapsibleClick(event);
    }
  });
}

/**
 * Initialize mobile toggle trigger functionality
 * Handles the mobile filter show/hide button
 * 
 * @param {jQuery|HTMLElement} filterRoot - The filter module container (optional)
 */
export function initMobileToggle(filterRoot = null) {
  const $ = window.jQuery;
  if (!$) return;

  // Skip if in block editor
  if ($('.admin-filter-post-block-editor').length > 0) return;
  
  // Set z-index for mobile toggle
  if ($('.mobile_toggle_trigger').length > 0) {
    $('.mobile_toggle_trigger').closest('.et_pb_column').css('z-index', '20');
  }
  
  // Mobile toggle button click handler
  $(document).off('click.mobileToggle', '.mobile_toggle_trigger.et_pb_button').on('click.mobileToggle', '.mobile_toggle_trigger.et_pb_button', function (event) {
    if ($('.admin-filter-post-block-editor').length > 0) return;
    
    const toggle_text = $(this).attr('data-toggle_text');
    $(this).attr('data-toggle_text', $(this).text());
    
    const iconSvg = $('#divi_filter_mobile_trigger').find('svg').prop('outerHTML');
    if (iconSvg) {
      const newText = toggle_text + ' ' + iconSvg;
      $(this).html(newText);
    } else {
      $(this).html(toggle_text);
    }
    
    $('body').toggleClass('mobile-filter-open');
    $(this).parent().find('.divi_filter_module').slideToggle();
  });
  
  // Window resize handler - show filters when resizing to desktop (769+; 981+ when whole-filter toggle includes tablet up to 980px)
  $(window).off('resize.mobileToggle').on('resize.mobileToggle', function () {
    const w = $(window).width();
    $('.toggle_mobile #divi_filter').each(function () {
      const $el = $(this);
      const $module = $el.closest('.et_pb_de_mach_filter_posts');
      const includeTablet = $module.hasClass('toggle_mobile_tablet');
      const minDesktop = includeTablet ? 981 : 769;
      if (w >= minDesktop) {
        if ($el.siblings('.mobile_toggle_trigger').length && $el.attr('style')?.includes('display: none')) {
          $el.removeAttr('style');
        }
      }
    });
  });
  
  // Sticky toggle handler
  if ($("#divi_filter").length > 0) {
    $("#divi_filter").find('.mobile_toggle_trigger.sticky-toggle').off('click.stickyToggle').on('click.stickyToggle', function () {
      $(this).closest('#divi_filter').toggleClass('toggle_open');
      $('body').toggleClass('mobile-filter-open');
    });
  }
}

/**
 * Initialize slide filter appearance
 * Handles the slide-in/slide-out filter panel behavior
 * 
 * @param {jQuery|HTMLElement} filterRoot - The filter module container (optional)
 */
export function initSlideAppearance(filterRoot = null) {
  const $ = window.jQuery;
  if (!$) return;
  
  if ($('.divi-filter-slide').length === 0) return;
  
  const toggler_btn_id = $('.divi-filter-slide').find('#divi_filter').data('slide_toggler');
  
  if (!toggler_btn_id) return;
  
  $('.divi-filter-slide').closest('.et_pb_row').addClass('has-slide-filter');
  $('.divi-filter-slide').closest('.et_pb_column').addClass('slide slide-close');
  
  $('#' + toggler_btn_id).off('click.slideFilter').on('click.slideFilter', function (e) {
    e.preventDefault();
    const temp = $(this).text();
    $(this).text($('#divi_filter[data-slide_toggler="' + toggler_btn_id + '"]').attr('data-slide_hide_text'));
    $('#divi_filter[data-slide_toggler="' + toggler_btn_id + '"]').attr('data-slide_hide_text', temp);
    $('#divi_filter[data-slide_toggler="' + toggler_btn_id + '"]').closest('.et_pb_column').toggleClass('slide-close').toggleClass('slide-open');
    
    if (typeof window.same_height === 'function') {
      window.same_height();
    }
  });
}

/**
 * Initialize show more/less buttons for filter options
 * Uses delegated handlers plus a capture-phase fallback so clicks are handled even when
 * another script (e.g. parent form/link) calls stopPropagation().
 *
 * @param {jQuery|HTMLElement} filterRoot - The filter module container (optional)
 */
export function initShowMoreLess(filterRoot = null) {
  const $ = window.jQuery;
  if (!$) return;

  function handleShowMoreClick(event) {
    const $ = window.jQuery;
    if (!$) return;
    const target = event.target;
    const $showmore = $(target).closest('.showmore');
    if (!$showmore.length) return;
    event.preventDefault();
    event.stopPropagation();
    const $item = $showmore.closest('.et_pb_de_mach_search_posts_item');
    if ($item.length) {
      $item.addClass('limit_show_all');
    }
  }

  function handleShowLessClick(event) {
    const $ = window.jQuery;
    if (!$) return;
    const target = event.target;
    const $showless = $(target).closest('.showless');
    if (!$showless.length) return;
    event.preventDefault();
    event.stopPropagation();
    const $item = $showless.closest('.et_pb_de_mach_search_posts_item');
    if ($item.length) {
      $item.removeClass('limit_show_all');
    }
  }

  // Show more - delegated (bubble phase)
  $(document).off('click.showMore', '.showmore').on('click.showMore', '.showmore', handleShowMoreClick);

  // Show less - delegated (bubble phase)
  $(document).off('click.showLess', '.showless').on('click.showLess', '.showless', handleShowLessClick);

  // Capture-phase fallback: catch click before any other handler can stopPropagation (e.g. parent form/link)
  if (!document.__dafShowMoreCaptureBound) {
    document.addEventListener('click', function (event) {
      const target = event.target;
      if (!target || !target.closest) return;
      if (target.closest('.showmore')) {
        handleShowMoreClick(event);
      } else if (target.closest('.showless')) {
        handleShowLessClick(event);
      }
    }, true);
    document.__dafShowMoreCaptureBound = true;
  }
}

/**
 * Initialize checkbox select wrapper (fake dropdown) functionality
 * Handles expand/collapse of checkbox select dropdowns
 * 
 * @param {jQuery|HTMLElement} filterRoot - The filter module container (optional)
 */
export function initCheckboxSelectWrapper(filterRoot = null) {
  const $ = window.jQuery;
  if (!$) return;
  
  // Click on wrapper label to expand/collapse - delegated
  $(document).off('click.checkboxWrapper', '.et_pb_checkbox_select_wrapper > span, .et_pb_checkbox_select_wrapper > label')
    .on('click.checkboxWrapper', '.et_pb_checkbox_select_wrapper > span, .et_pb_checkbox_select_wrapper > label', function(e) {
      e.preventDefault();
      e.stopPropagation();
      $(this).closest('.et_pb_checkbox_select_wrapper').toggleClass('checkbox_select_expanded');
    });
  
  // Click outside to close
  $(document).off('click.checkboxWrapperClose').on('click.checkboxWrapperClose', function(e) {
    if (!$(e.target).closest('.et_pb_checkbox_select_wrapper').length) {
      $('.et_pb_checkbox_select_wrapper').removeClass('checkbox_select_expanded');
    }
  });
  
  // Update label when checkbox values change
  $(document).off('change.checkboxWrapperLabel', '.et_pb_checkbox_select_wrapper .et_pb_contact_field_options_list input')
    .on('change.checkboxWrapperLabel', '.et_pb_checkbox_select_wrapper .et_pb_contact_field_options_list input', function() {
      const $wrapper = $(this).closest('.et_pb_checkbox_select_wrapper');
      const label_obj = $wrapper.find(' > span, > label').first();
      
      if (label_obj.length === 0) return;
      
      let origin_label = label_obj.attr('origin-label');
      if (typeof origin_label === 'undefined' || origin_label === '') {
        label_obj.attr('origin-label', label_obj.text());
        origin_label = label_obj.text();
      }
      
      const option_list = $(this).closest('.et_pb_contact_field_options_list');
      const checked_vals = [];
      
      if (option_list.find('input:checked').length > 0) {
        $.each(option_list.find('input:checked'), function() {
          if ($(this).val() !== '') {
            checked_vals.push($(this).parent().find('.radio-label').attr('title'));
          }
        });
        
        if (checked_vals.length > 0) {
          label_obj.text(checked_vals.join(', '));
        } else {
          label_obj.text(origin_label);
        }
      } else {
        label_obj.text(origin_label);
      }
    });
}

/**
 * Initialize deselect radio functionality
 * Allows clicking a selected radio button to deselect it
 * 
 * @param {Function} onDeselect - Callback function to run after deselecting (e.g., trigger filter)
 * @param {jQuery|HTMLElement} filterRoot - The filter module container (optional)
 */
export function initDeselectRadio(onDeselect = null, filterRoot = null) {
  const $ = window.jQuery;
  if (!$) return;

  const $root = filterRoot ? $(filterRoot) : $(document);
  
  // Standard radio deselect
  $root.find('.deselect_radio .et_pb_contact_field_radio :radio').off('mousedown.deselectRadio').on('mousedown.deselectRadio', function (e) {
    const $self = $(this);
    
    if ($self.is(':checked')) {
      const uncheck = function () {
        setTimeout(function () {
          $self.removeAttr('checked');
          if (typeof onDeselect === 'function') {
            onDeselect();
          }
        }, 0);
      };
      const unbind = function () {
        $self.unbind('mouseup', up);
      };
      const up = function () {
        uncheck();
        unbind();
      };
      $self.bind('mouseup', up);
      $self.one('mouseout', unbind);
    }
  });
  
  // Swatch radio deselect (icon click)
  $root.find('.divi-swatch .et_pb_contact_field_radio .radio-label i').off('mousedown.deselectSwatch').on('mousedown.deselectSwatch', function (e) {
    const $self = $(this);
    const closestInput = $(this).closest('.et_pb_contact_field_radio').find('input[type="radio"]')[0];
    
    if (typeof closestInput !== 'undefined' && closestInput && closestInput.checked) {
      const uncheck = function () {
        setTimeout(function () {
          closestInput.checked = false;
          if (typeof onDeselect === 'function') {
            onDeselect();
          }
        }, 0);
      };
      const unbind = function () {
        $self.unbind('mouseup', up);
      };
      const up = function () {
        uncheck();
        unbind();
      };
      $self.bind('mouseup', up);
      $self.one('mouseout', unbind);
    }
  });
  
  // Star rating deselect
  $root.find('.divi-swatch .et_pb_contact_field_radio .star-rating').off('mousedown.deselectRating').on('mousedown.deselectRating', function (e) {
    const $self = $(this);
    const closestInput = $(this).closest('.et_pb_contact_field_radio').find('input[type="radio"]')[0];
    
    if (closestInput && closestInput.checked) {
      const uncheck = function () {
        setTimeout(function () {
          closestInput.checked = false;
          if (typeof onDeselect === 'function') {
            onDeselect();
          }
        }, 0);
      };
      const unbind = function () {
        $self.unbind('mouseup', up);
      };
      const up = function () {
        uncheck();
        unbind();
      };
      $self.bind('mouseup', up);
      $self.one('mouseout', unbind);
    }
  });
}

/**
 * When a child checkbox is selected, uncheck ancestor parent terms in the same list.
 * Controlled by data-deselect-parent-on-child="on" on .search_filter_cont.
 * Uses capture-phase listener so parents are cleared before filter collect handlers run.
 * Silent checked=false so we do not re-enter change handlers / double-filter.
 * Also removes Filter Parameter tags for deselected parents (they would otherwise linger).
 *
 * @param {jQuery|HTMLElement} filterRoot - Unused; kept for initAllFilterUI API compatibility
 */
export function initDeselectParentOnChild(filterRoot = null) {
  if (typeof document === 'undefined' || window.__dafDeselectParentOnChildBound) {
    return;
  }
  window.__dafDeselectParentOnChildBound = true;

  const removeParentFilterParamTag = function (input, row) {
    if (!input || !row || typeof window.jQuery === 'undefined') {
      return;
    }
    const $ = window.jQuery;
    const slug = input.getAttribute('data-name') || '';
    if (!slug) {
      return;
    }
    const label = row.querySelector('.radio-label');
    const value = label
      ? String(label.getAttribute('title') || label.getAttribute('data-value') || label.textContent || '').trim()
      : String(input.value || '').trim();
    if (!value) {
      return;
    }
    const normalize = function (raw) {
      return String(raw || '').replace(/\s+/g, ' ').trim().toLowerCase();
    };
    const valueMatch = normalize(value);
    $('.param-' + slug + ', .filter-param-item[data-filter="' + slug + '"]').filter(function () {
      return normalize($(this).attr('data-value')) === valueMatch;
    }).remove();
  };

  document.addEventListener('change', function (e) {
    const target = e.target;
    if (!target || target.type !== 'checkbox' || target.classList.contains('option-all')) {
      return;
    }
    if (!target.checked) {
      return;
    }

    const cont = target.closest('.search_filter_cont');
    if (!cont || cont.getAttribute('data-deselect-parent-on-child') !== 'on') {
      return;
    }

    const option = target.closest('.et_pb_contact_field_radio');
    const list = target.closest('.et_pb_contact_field_options_list');
    if (!option || !list) {
      return;
    }

    let parentId = option.getAttribute('data_parent_cat_id');
    const seen = {};
    let safety = 0;

    while (parentId && parentId !== '0' && !seen[parentId] && safety < 50) {
      seen[parentId] = true;
      safety += 1;

      const parentRows = list.querySelectorAll('.et_pb_contact_field_radio[data_cat_id="' + parentId + '"]');
      if (!parentRows.length) {
        break;
      }

      let ancestorRow = null;
      parentRows.forEach(function (row) {
        const input = row.querySelector('input[type="checkbox"]');
        if (input) {
          if (input.checked) {
            removeParentFilterParamTag(input, row);
          }
          input.checked = false;
        }
        if (!ancestorRow && row.getAttribute('data_parent_cat_id') !== parentId) {
          ancestorRow = row;
        }
      });
      if (!ancestorRow) {
        ancestorRow = parentRows[0];
      }

      const nextParentId = ancestorRow.getAttribute('data_parent_cat_id') || '';
      if (!nextParentId || nextParentId === parentId || nextParentId === '0') {
        break;
      }
      parentId = nextParentId;
    }
  }, true);
}

/**
 * Initialize subcategory expand/collapse
 * 
 * @param {jQuery|HTMLElement} filterRoot - The filter module container (optional)
 */
export function initSubcategoryToggle(filterRoot = null) {
  const $ = window.jQuery;
  if (!$) return;

  $(document).off('click.subCatToggle', '.post_obj_sub_cat_name').on('click.subCatToggle', '.post_obj_sub_cat_name', function(e) {
    e.preventDefault();
    $(this).closest('.post_obj_sub_cat').toggleClass('expand');
  });
}

/**
 * Initialize all shared filter UI components
 * Call this from both divi-filter.js and divi-loop-filter.js
 * 
 * @param {Object} options - Configuration options
 * @param {Function} options.onDeselectRadio - Callback when radio is deselected
 * @param {jQuery|HTMLElement} options.filterRoot - The filter module container
 */
export function initAllFilterUI(options = {}) {
  const { onDeselectRadio = null, filterRoot = null } = options;
  
  initToggleFilterMode(filterRoot);
  initCollapsibleFilters(filterRoot);
  initMobileToggle(filterRoot);
  initSlideAppearance(filterRoot);
  initShowMoreLess(filterRoot);
  initCheckboxSelectWrapper(filterRoot);
  initDeselectRadio(onDeselectRadio, filterRoot);
  initDeselectParentOnChild(filterRoot);
  initSubcategoryToggle(filterRoot);
}

// Default export for convenience
export default {
  initToggleFilterMode,
  hasCheckedChild,
  filterCollapsibleClick,
  applyCollapsibleInitialState,
  initCollapsibleFilters,
  initMobileToggle,
  initSlideAppearance,
  initShowMoreLess,
  initCheckboxSelectWrapper,
  initDeselectRadio,
  initDeselectParentOnChild,
  initSubcategoryToggle,
  initAllFilterUI
};
