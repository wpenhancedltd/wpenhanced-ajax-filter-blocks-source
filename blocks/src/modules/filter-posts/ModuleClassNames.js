export const moduleClassnames = ({ attrs }) => {
    const classes = [];
    
    const inlineButtons = attrs.inlineButtons ? 'on' : 'off';
    const appearance = attrs.appearance ?? 'normal';
    const hideReset = attrs.hideReset ? 'on' : 'off';
    const showResetOnUpdate = attrs.showResetOnUpdate ? 'on' : 'off';
    const filterLocation = attrs.location ?? 'top';
    
    const toggleAutoClose = attrs.toggleAutoClose ? 'on' : 'off';
    const mobileToggle = attrs.toggle ? 'on' : 'off';
    const mobileToggleStyle = attrs.toggleStyle ?? 'button';
    const mobileToggleIncludeTablet = attrs.toggleIncludeTablet ? 'on' : 'off';
    const mobileToggleIndividual = attrs.toggleIndividualItems ? 'on' : 'off';

    classes.push('divi-location-' + filterLocation);
    if (appearance === "toggle") {
       classes.push( "divi-filer-toggle" );
    }

    if ( appearance === "slide" ) {
       classes.push( "divi-filter-slide" );
    }

    if (showResetOnUpdate === "off") {
       classes.push( "show_reset_always" );
    }else {
      classes.push( "show_reset_after_filter" );
   }
    
    if (mobileToggleIndividual === "on") {
       classes.push( "divi-filer-toggle-mob");
    }

    if (hideReset === "on") {
       classes.push( "hide_reset_btn" );
    }

    if (inlineButtons === "on") {
        classes.push(" side_by_side_btns");
    }

    if (toggleAutoClose === "on" && mobileToggle === "on") {
       classes.push( "auto_close_filter_mobile" );
    }
    
    if(mobileToggle === "on" ) {
      classes.push( "toggle_mobile" );
    }

    if ( mobileToggleIncludeTablet === "on" ) {
      const wholeTablet = mobileToggle === "on" && mobileToggleStyle === "button";
      const individualTablet = mobileToggleIndividual === "on";
      if ( wholeTablet || individualTablet ) {
        classes.push( "toggle_mobile_tablet" );
      }
    }

  
    return classes.join(' ');
};
