export const moduleClassnames = ({ attrs }) => {
    const classes = ['de_ajax_filter_archive_loop' , 'clearfix', 'et_pb_module'];
    const loopStyle = attrs?.loopStyle ?? 'on';
    const linkWholeGrid = attrs?.linkWholeGrid ?? false;
    const mainLoop = attrs?.mainLoop ?? true;
    const buttonAlignment = attrs?.buttonLoopTemplateAlign ?? 'justified';
    const equalHeight = attrs?.equalHeight ?? false;
    const alignLastModule = attrs?.alignLastModule ?? false;
    const enableLoadMore = attrs?.loadMoreEnable ?? false;
    const listPosition = attrs?.listPosition ?? 'left';
    const enableOverlay = attrs?.loopTemplatesEnableOverlay ?? false;
  
    if (linkWholeGrid === true) {
      classes.push('link_whole_new_tab');
    }
    
    if (enableOverlay === true) {
      classes.push('et_pb_has_overlay');
    }
  
    if (mainLoop === true) {
      classes.push('main-loop');
      classes.push('main-archive-loop');
    }
  
    classes.push(`loadmore-align-${buttonAlignment}`);
  
    if (equalHeight === true) {
      classes.push('same-height-cards');
    }
  
    if (alignLastModule === true) {
      classes.push('align-last-module');
    }
  
    if (enableLoadMore === true) {
      classes.push('loadmore-enabled');
    }
  
    classes.push(`load_more_${enableLoadMore}`);
  
    if (loopStyle === 'on') {
      const loopTemplates = attrs?.loopTemplates ?? 'divi-blog';
      const variationImageChange = attrs?.loopTemplatesContentVisibility ?? 'hover';
      const sameHeight = attrs?.loopTemplatesSameHeight ?? true;
      const contentAlignment = attrs?.loopTemplatesContentAlignment ?? 'center_center';
  
      classes.push(`content_visibility_${variationImageChange}`);
  
      if (sameHeight === true) {
        classes.push('loop_template_same_height');
      }
  
      if (loopTemplates === 'divi-blog') {
        classes.push('et_pb_blog_grid');
      }
  
      classes.push(`de_loop_${loopTemplates}`);
      classes.push(`loop_template_content_alignment_${contentAlignment}`);
    }
  
    const gridStyle = attrs?.gridStyle ?? 'grid';
    classes.push(`grid-layout-${gridStyle}`);
    
    if (gridStyle === 'grid_list') {
      classes.push('grid-layout-grid');
  
      const gridListDefault = attrs?.defaultState ?? 'grid';
      let gridListView = gridListDefault;
      
      if (document.cookie.includes('divi_engine_grid_list_view')) {
        const cookies = document.cookie.split(';').reduce((acc, cookie) => {
          const [name, value] = cookie.split('=').map(c => c.trim());
          acc[name] = value;
          return acc;
        }, {});
        gridListView = cookies['divi_engine_grid_list_view'] ?? gridListDefault;
      }
  
      classes.push(`de-${gridListView}-view`);
      classes.push(`de-position-${listPosition}-view`);
    }

    return classes.join(' ');
};
