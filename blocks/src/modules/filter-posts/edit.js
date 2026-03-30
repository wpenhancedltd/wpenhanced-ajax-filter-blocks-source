import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
    InspectorControls,
    InnerBlocks,
    useInnerBlocksProps,
} from '@wordpress/block-editor';
import { useState, useEffect } from '@wordpress/element';
import { useDispatch, useSelect } from '@wordpress/data';
import { Plus } from 'lucide-react';
import './editor.scss';
import { moduleClassnames } from './ModuleClassNames';

import ContentSetting from './components/content/ContentSetting';
import DesignSetting from './components/design/DesignSetting';
import { isPro } from './../shared/isPro';
import blockJSON from './block.json';

// Helper function to format spacing values - add px only if value is numeric
const formatSpacingValue = (value) => {
    if (value === undefined || value === null || value === '') {
        return '';
    }
    // If value is already a string with units (contains letters), return as is
    if (typeof value === 'string' && /[a-zA-Z%]/.test(value)) {
        return value;
    }
    // If value is numeric or string number, add px
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    if (!isNaN(numValue)) {
        return `${numValue}px`;
    }
    return value;
};

export default function Edit({ attributes, setAttributes, clientId }) {
    const {
        blockSelectorId,
        columns,
        updateCount,
        resetText,
        buttonText,
        toggle,
        toggleStyle,
        filterToggleIcon,
        filterToggleCloseIcon,
        toggleCloseText,
        toggleSlideCloseText,
        toggleText,
        appearance,
        toggleStartState,
        toggleSlideElementID,
        filterParamContainer,
        toggleStickyPosition,
        toggleIcon,
        mobileButtonsIcon,
        textAlign,
        filterParamButtonsIconVisibility,
    } = attributes;

    const effectiveToggleStartState = (toggleStartState && ['first_open', 'all_closed', 'all_open'].includes(toggleStartState))
        ? toggleStartState
        : (attributes.toggleStartClosed === true || attributes.toggleStartClosed === 'on' ? 'all_closed' : 'first_open');

    const [activeTab, setActiveTab] = useState('content');
    const [searchButtonText, setSearchButtonText] = useState(
        __('Search', 'divi-ajax-filter')
    );
    const [resetButtonText, setResetButtonText] = useState(
        __('Reset', 'divi-ajax-filter')
    );
    const [toggleBtnText, setToggleBtnText] = useState(
        toggleText || 'Show Filters'
    );
    const [toggleBtnClass, setToggleBtnClass] = useState('hide-filter');
    const [togglebtnicon, setToggleIcon] = useState(mobileButtonsIcon?.svg || null);

    const showFilterParameters = useSelect(
        (select) => select('divi-ajax-filter/shared').getShowFilterParameters(),
        []
    );

    const filterPostItemsAttributes = useSelect(
        (select) =>
            select('divi-ajax-filter/shared').getFilterPostItemsAttributes(),
        []
    );

    useEffect(() => {
        if (buttonText) {
            setSearchButtonText(buttonText);
        }
        if (resetText) {
            setResetButtonText(resetText);
        }
    }, [buttonText, resetText]);

    if (!isPro()) {
        // Reset appearance to default if not pro, since other appearances are a pro feature
        if (appearance !== 'normal') {
            setAttributes({
                appearance: blockJSON?.attributes?.appearance?.default,
            });
        }
    }

    useEffect(() => {
        if (!filterParamButtonsIconVisibility) {
            setAttributes({ filterParamButtonsIcon: blockJSON?.attributes?.filterParamButtonsIcon?.default });
            setAttributes({ filterParamButtonsIconColor: blockJSON?.attributes?.filterParamButtonsIconColor?.default });
            setAttributes({ filterParamButtonsIconPlacement: blockJSON?.attributes?.filterParamButtonsIconPlacement?.default });
            setAttributes({ filterParamButtonsIconShowOnHover: blockJSON?.attributes?.filterParamButtonsIconShowOnHover?.default });
        }
    }, [filterParamButtonsIconVisibility]);

    const onChangeToggleControl = (attributeName) => (newVal) => {
        setAttributes({ [attributeName]: newVal });
    };

    const blockProps = useBlockProps({
        'data-filter-param-container': filterParamContainer || '',
    });
    const blockPropsId = blockProps.id;

    useEffect(() => {
        if (!blockSelectorId && blockPropsId) {
            setAttributes({ blockSelectorId: blockPropsId });
        }
    }, [blockSelectorId, blockPropsId]);

    // Custom add filter item logic
    const { insertBlock } = useDispatch('core/block-editor');
    const filterPostsItemBlock = wp.blocks.createBlock(
        'divi-ajax-filter/filter-posts-item'
    );
    const addFilterItem = () => {
        insertBlock(filterPostsItemBlock, undefined, clientId);
    };

    // Count child blocks to optionally hide the default inserter
    const childBlocksCount = useSelect(
        (select) => select('core/block-editor').getBlockOrder(clientId).length,
        [clientId]
    );

    // Dynamic grid classes and styles (Divi-style)
    let gridClass = 'divi-filter-container';
    const gridColumns = columns || 'auto';
    const gridColumnsTablet = attributes.columnsTablet || 'auto';
    const gridColumnsMobile = attributes.columnsMobile || 'auto';
    const columnGap = attributes.columnGap || 20;
    const columnMinWidth = attributes.columnMinWidth ?? 0;
    const updateType = attributes.updateType || 'update_button';
    const alignReset = attributes.alignReset || 'none';
    const inlineButtons = attributes.inlineButtons ? 'on' : 'off';
    // Normalize for backward compat: old boolean true->on, false->off; new string on/off/none pass through
    const countself =
        typeof updateCount === 'boolean'
            ? updateCount
                ? 'on'
                : 'off'
            : ['on', 'off', 'none'].includes(updateCount)
              ? updateCount
              : 'on';

    // Mobile setting
    const mobileToggle = toggle ? 'on' : 'off';
    const mobileToggleStyle = toggleStyle ?? 'button';
    const mobileToggleHideText = toggleCloseText ?? 'Hide Filters';
    const mobileToggleShowText = toggleText ?? 'Show Filters';

    if (gridColumns !== 'auto') gridClass += ` grid_column_${gridColumns}`;
    if (gridColumnsTablet !== 'auto')
        gridClass += ` grid_tablet_column_${gridColumnsTablet}`;
    if (gridColumnsMobile !== 'auto')
        gridClass += ` grid_mobile_column_${gridColumnsMobile}`;

    let alignSearchClass = '';
    let alignResetClass = '';
    if (updateType === 'update_button' && inlineButtons === 'off') {
        alignSearchClass =
            alignReset === 'left' ? 'align_reset_right' : 'align_reset_left';
    }
    if (alignReset !== 'none' && inlineButtons === 'off') {
        alignResetClass = 'align_reset_' + alignReset;
    }

    let style = { columnGap };
    if (columnMinWidth) {
        style = {
            ...style,
            gridTemplateColumns: `repeat(auto-fit, minmax(${columnMinWidth}px, 1fr))`,
        };
    } else {
        style = {
            ...style,
            gridTemplateColumns:
                gridColumns === 'auto' ? '1fr' : `repeat(${gridColumns}, 1fr)`,
        };
        // Remove gridTemplateColumns property
        delete style.gridTemplateColumns;
    }

    // Custom appender button for adding filter items
    const CustomAppenderButton = () => (
        <button
            type='button'
            className='block-editor-button-block-appender custom-appender-button wp-block-button__link'
            onClick={addFilterItem}
        >
            <Plus className='custom-appender-icon' />
            <span>Add filter Item</span>
        </button>
    );

    const innerBlocksProps = useInnerBlocksProps(
        {
            className: gridClass,
            style: style,
        },
        {
            allowedBlocks: ['divi-ajax-filter/filter-posts-item'],
            renderAppender: () => <CustomAppenderButton />,
            // renderAppender: InnerBlocks.ButtonBlockAppender,
        }
    );

    const moduleClasses = moduleClassnames({ attrs: attributes });

    function renderIconFromProps(icon) {
        if (!icon || typeof icon !== 'object' || !icon.props) return '';

        const { xmlns, viewBox, children } = icon.props;
        const childProps = children?.props || {};
        return `<svg xmlns="${xmlns}" viewBox="${viewBox}"><path d="${childProps.d}"/></svg>`;
    }

    useEffect(() => {
        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        if (!iframe) return;

        let timeout;
        let handleTitleToggle;
        let handleSlideToggle;

        if (appearance === 'toggle') {
            timeout = setTimeout(() => {
                const doc = iframe.contentDocument;
                const titles = doc.querySelectorAll(
                    '.et_pb_contact_field_options_title'
                );
                if (!titles || titles.length === 0) return;

                const state = (effectiveToggleStartState === 'all_closed' || effectiveToggleStartState === 'all_open')
                ? effectiveToggleStartState
                : 'first_open';
                const items = doc.querySelectorAll('.et_pb_de_mach_search_posts_item, .de_ajax_filter_filter_posts_item');

                titles.forEach((title, index) => {
                    title.classList.add('admin-filter-post-block-editor');
                    const parent = title.closest(
                        '.de_ajax_filter_filter_posts_item'
                    ) || title.closest('.et_pb_de_mach_search_posts_item');

                    // Apply initial visibility from toggleStartState
                    if (parent && items.length) {
                        if (state === 'all_closed') {
                            parent.classList.remove('visible');
                        } else if (state === 'all_open') {
                            parent.classList.add('visible');
                        } else {
                            const isFirst = (index === 0);
                            if (isFirst) {
                                parent.classList.add('visible');
                            } else {
                                parent.classList.remove('visible');
                            }
                        }
                    }

                    // Remove existing toggle icon
                    const existing = title.querySelector('.toggle-icon');
                    if (existing) existing.remove();

                    // Append initial icon (open icon when closed, close icon when open)
                    const iconSpan = document.createElement('span');
                    iconSpan.className = 'toggle-icon';
                    const isVisible = parent?.classList.contains('visible');
                    iconSpan.innerHTML = renderIconFromProps(
                        isVisible ? filterToggleCloseIcon.svg : filterToggleIcon.svg
                    );
                    title.appendChild(iconSpan);

                    // stable handler
                    handleTitleToggle = () => {
                        const nowVisible = parent?.classList.contains('visible');
                        parent?.classList.toggle('visible');

                        const icon = title.querySelector('.toggle-icon');
                        if (icon) icon.remove();

                        const newIcon = document.createElement('span');
                        newIcon.className = 'toggle-icon';
                        newIcon.innerHTML = nowVisible
                            ? renderIconFromProps(filterToggleIcon.svg)
                            : renderIconFromProps(filterToggleCloseIcon.svg);

                        title.appendChild(newIcon);
                    };

                    title.addEventListener('click', handleTitleToggle);
                });
            }, 1500);

            return () => {
                clearTimeout(timeout);
                // cleanup listeners
                const titles = iframe.contentDocument.querySelectorAll(
                    '.et_pb_contact_field_options_title'
                );
                titles.forEach((title) => {
                    if (handleTitleToggle) {
                        title.removeEventListener('click', handleTitleToggle);
                    }
                    const icon = title.querySelector('.toggle-icon');
                    if (icon) icon.remove();
                });
            };
        }

        if (appearance === 'slide' && toggleSlideElementID) {
            const slideButtonId = toggleSlideElementID;
            timeout = setTimeout(() => {
                const toggleBtn =
                    iframe.contentDocument.getElementById(slideButtonId);
                    console.log('Toggle Button:', toggleBtn);
                    console.log('Slide Button ID:', slideButtonId);
                    console.log('Iframe Document:', iframe.contentDocument);
                if (!toggleBtn) return;

                const filterContainer = iframe.contentDocument.querySelector(
                    '#divi_filter[data-slide_toggler="' + slideButtonId + '"]'
                );
                if (!filterContainer) return;

                // Set initial state
                const slideColumn = filterContainer.closest('.et_pb_column');
                if (slideColumn) {
                    filterContainer.closest('.et_pb_row')?.classList.add('has-slide-filter');
                    slideColumn.classList.add('slide', 'slide-close');
                }

                handleSlideToggle = (e) => {
                    
                    e.preventDefault();
                    console.log('Slide toggle clicked');
                    const currentBtn = e.target;
                    const temp = currentBtn.textContent || currentBtn.innerText;
                    const hideText = toggleSlideCloseText || 'Hide Filter';
                    
                    // Swap button text with hide text
                    currentBtn.textContent = filterContainer.getAttribute('data-slide_hide_text') || hideText;
                    filterContainer.setAttribute('data-slide_hide_text', temp);

                    // Toggle slide classes
                    const column = filterContainer.closest('.et_pb_column');
                    if (column) {
                        column.classList.toggle('slide-close');
                        column.classList.toggle('slide-open');
                    }
                };

                toggleBtn.addEventListener('click', handleSlideToggle);
            }, 1000);

            return () => {
                clearTimeout(timeout);
                const toggleBtn =
                    iframe.contentDocument.getElementById(slideButtonId);
                if (toggleBtn && handleSlideToggle) {
                    toggleBtn.removeEventListener('click', handleSlideToggle);
                }
            };
        }

        if (appearance === 'normal') {
            timeout = setTimeout(() => {
                // Remove toggle icons and listeners
                const titles = iframe.contentDocument.querySelectorAll(
                    '.et_pb_contact_field_options_title'
                );
                titles.forEach((title) => {
                    const icon = title.querySelector('.toggle-icon');
                    if (icon) icon.remove();
                    if (handleTitleToggle) {
                        title.removeEventListener('click', handleTitleToggle);
                    }
                });

                // Remove slide toggle button if present
                if (toggleSlideElementID) {
                    const slideBtn = iframe.contentDocument.querySelector(
                        `#${toggleSlideElementID}`
                    );
                    if (slideBtn) {
                        const parentRow = slideBtn.closest('.et_pb_row');
                        if (parentRow) parentRow.remove();
                    }
                }
            }, 1000);

            return () => clearTimeout(timeout);
        }
    }, [
        filterPostItemsAttributes,
        appearance,
        effectiveToggleStartState,
        toggleSlideElementID,
        toggleSlideCloseText,
        blockSelectorId,
        filterToggleIcon,
        filterToggleCloseIcon,
        toggleText,
        toggleCloseText,
        mobileToggle,
        mobileToggleStyle,
    ]);

    let hasSlideFilter = '';
    let slideDefaultClass = '';
    var showClass = '';

    if (appearance === 'slide') {
        hasSlideFilter = 'has-slide-filter';
        slideDefaultClass = 'slide slide-close';
    }

    function renderIconFromPropsNew(icon) {
        if (!icon || typeof icon !== 'object' || !icon.props) return '';

        const { xmlns, viewBox, children } = icon.props;
        const childProps = children?.props || {};

        return (
            <svg xmlns={xmlns} viewBox={viewBox}>
                <path d={childProps.d} />
            </svg>
        );
    }

    const handleMobileToggleClick = (e) => {
        e.preventDefault();
        document.body.classList.toggle('mobile-filter-open');
        const isOpen =
            document.body.classList.contains('mobile-filter-open');
        const text = isOpen
            ? toggleCloseText || 'Hide Filter'
            : toggleText || 'Show Filter';
        setToggleBtnClass(isOpen ? 'show-filter' : 'hide-filter');
        const iconComponent = togglebtnicon ? renderIconFromPropsNew(togglebtnicon) : null;
        setToggleBtnText(
            <>
                {text}{iconComponent ? ' ' : ''}
                {iconComponent}
            </>
        );
    };

    useEffect(() => {
        if (mobileButtonsIcon && mobileButtonsIcon.svg) {
            setToggleIcon(mobileButtonsIcon.svg);
        }
    }, [mobileButtonsIcon]);

    useEffect(() => {
        if (mobileToggle === 'on' && mobileToggleStyle === 'button') {
            const iconComponent = togglebtnicon ? renderIconFromPropsNew(togglebtnicon) : null;
            setToggleBtnText(
                <>
                    {toggleText || 'Show Filter'}{iconComponent ? ' ' : ''}
                    {iconComponent}
                </>
            );
        }
    }, [mobileToggle, mobileToggleStyle, togglebtnicon, toggleText, toggleCloseText]);

    useEffect(() => {
        const rawId = attributes.blockSelectorId;
        const blockId =
            typeof rawId === 'string' && rawId.trim().length > 0
                ? rawId.trim()
                : null;
        if (!blockId) return;

        const selector = `#${blockId}`;

        const styleBlockId = `${blockId}-design-style`;

        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        const targetDocument = iframe?.contentDocument || document;

        const el = targetDocument.querySelector(selector);
        if (!el) {
            return;
        }

        // Clean up any old styles
        const old = targetDocument.getElementById(styleBlockId);
        if (old) old.remove();

        const styleBlock = targetDocument.createElement('style');
        styleBlock.id = styleBlockId;

        let css = '';

        // 1. Text alignment
        const effectiveTextAlign = attributes.textAlign;
        if (effectiveTextAlign && String(effectiveTextAlign).trim() !== '') {
            if (!attributes.FilterHeadingTextFontTextAlign) {
                css += `
                   #${blockId} legend.et_pb_contact_field_options_title {
                       text-align: ${effectiveTextAlign};
                   }
               `;
            }
            css += `
                #${blockId} >*, 
                #${blockId} .de_ajax_filter_filter_posts_item, 
                #${blockId} .de_ajax_filter_filter_posts_item .divi-filter-item
                {
                    text-align: ${effectiveTextAlign};
                }
            `;

            if (effectiveTextAlign === 'left')
                css += `#${blockId} .et_pb_button { margin: left; }`;
            else if (effectiveTextAlign === 'right')
                css += `#${blockId} .et_pb_button { text-align: right; }`;
            else if (effectiveTextAlign === 'center')
                css += `#${blockId} .et_pb_button { text-align: center; }`;
        }

        // 2. Text Shadow
        const {
            textShadowType,
            textShadowH,
            textShadowV,
            textShadowBlur,
            textShadowColor,
        } = attributes;
        if (
            textShadowType !== 'none' &&
            (textShadowH || textShadowV || textShadowBlur || textShadowColor)
        ) {
            css += `#${blockId} .de_ajax_filter_filter_posts_item, 
                    #${blockId} .de_ajax_filter_filter_posts_item .divi-filter-item {
                text-shadow: ${textShadowH || 0} ${textShadowV || 0} ${
                    textShadowBlur || 0
                } ${textShadowColor || 'transparent'} !important;
            }`;
        }

        // 3. Filter item top spacing
        if (attributes.filterItemTop) {
            css += `#${blockId} .divi-filter-item {
                margin-top: ${attributes.filterItemTop}px;
            }`;
        }

        // 4. Background color
        if (attributes.itemBackgroundColor) {
            css += `#${blockId} .de_ajax_filter_filter_posts_item {
                background-color: ${attributes.itemBackgroundColor} !important;
            }`;
        }

        // 5. Label padding top
        if (attributes.labelPaddingTop) {
            css += `#${blockId} .et_pb_contact_field_options_title {
                padding-top: ${attributes.labelPaddingTop}px;
            }`;
        }
        const {
            FilterHeadingTextFontStyles,
            FilterHeadingTextFontTextAlign,
            FilterHeadingTextFontTextColor,
            FilterHeadingTextFontSize,
            FilterHeadingTextFontWeight,
            FilterHeadingTextFontLetterSpacing,
            FilterHeadingTextFontLineHeight,
            FilterHeadingTextFontTextShadowType,
            FilterHeadingTextFontTextShadowH,
            FilterHeadingTextFontTextShadowV,
            FilterHeadingTextFontTextShadowBlur,
            FilterHeadingTextFontTextShadowColor,
        } = attributes;
        // added style for the Filter Heading Text
        if (FilterHeadingTextFontTextColor && String(FilterHeadingTextFontTextColor).trim() !== '') {
            css += `#${blockId} legend.et_pb_contact_field_options_title {
                color: ${attributes.FilterHeadingTextFontTextColor} !important;
            }`;
        }
        if (FilterHeadingTextFontSize && FilterHeadingTextFontSize.toString().trim() !== '') {
            css += `#${blockId} legend.et_pb_contact_field_options_title {
                font-size: ${attributes.FilterHeadingTextFontSize} !important;
            }`;
        }
        if (FilterHeadingTextFontWeight && FilterHeadingTextFontWeight.toString().trim() !== '') {
            css += `#${blockId} legend.et_pb_contact_field_options_title {
                font-weight: ${attributes.FilterHeadingTextFontWeight} !important;
            }`;
        }
        if (FilterHeadingTextFontLetterSpacing && FilterHeadingTextFontLetterSpacing.toString().trim() !== '' && /\d/.test(FilterHeadingTextFontLetterSpacing.toString())) {
            css += `#${blockId} legend.et_pb_contact_field_options_title {
                letter-spacing: ${attributes.FilterHeadingTextFontLetterSpacing} !important;
            }`;
        }
        if (FilterHeadingTextFontLineHeight && FilterHeadingTextFontLineHeight.toString().trim() !== '') {
            css += `#${blockId} legend.et_pb_contact_field_options_title {
                line-height: ${attributes.FilterHeadingTextFontLineHeight} !important;
            }`;
        }
        if (FilterHeadingTextFontTextAlign && String(FilterHeadingTextFontTextAlign).trim() !== '') {
            css += `#${blockId} legend.et_pb_contact_field_options_title {
                text-align: ${attributes.FilterHeadingTextFontTextAlign};
            }`;
        }
        if (FilterHeadingTextFontStyles) {
            if (FilterHeadingTextFontStyles.italic) {
                css += `#${blockId} legend.et_pb_contact_field_options_title {
                  font-style: italic;
              }`;
            }
            if (FilterHeadingTextFontStyles.uppercase) {
                css += `#${blockId} legend.et_pb_contact_field_options_title {
                        text-transform: uppercase;
                    }`;
            }
            if (FilterHeadingTextFontStyles.underline) {
                css += `#${blockId} legend.et_pb_contact_field_options_title {
                        text-decoration: underline;
                    }`;
            }
            if (FilterHeadingTextFontStyles.lineThrough) {
                css += `#${blockId} legend.et_pb_contact_field_options_title {
                        text-decoration: line-through;
                    }`;
            }
        }
        if (
            FilterHeadingTextFontTextShadowType !== 'none' &&
            (FilterHeadingTextFontTextShadowH ||
                FilterHeadingTextFontTextShadowV ||
                FilterHeadingTextFontTextShadowBlur ||
                FilterHeadingTextFontTextShadowColor)
        ) {
            css += `#${blockId} legend.et_pb_contact_field_options_title {
                text-shadow: ${FilterHeadingTextFontTextShadowH || 0} ${
                    FilterHeadingTextFontTextShadowV || 0
                } ${FilterHeadingTextFontTextShadowBlur || 0} ${
                    FilterHeadingTextFontTextShadowColor || 'transparent'
                } !important;}`;
        }

        // 6. Item padding (individual sides)
        const {
            itemPaddingTop,
            itemPaddingRight,
            itemPaddingBottom,
            itemPaddingLeft,
        } = attributes;
        if (
            itemPaddingTop ||
            itemPaddingRight ||
            itemPaddingBottom ||
            itemPaddingLeft
        ) {
            css += `#${blockId} .de_ajax_filter_filter_posts_item {
                ${itemPaddingTop ? `padding-top: ${itemPaddingTop}px;` : ''}
                ${
                    itemPaddingRight
                        ? `padding-right: ${itemPaddingRight}px;`
                        : ''
                }
                ${
                    itemPaddingBottom
                        ? `padding-bottom: ${itemPaddingBottom}px;`
                        : ''
                }
                ${itemPaddingLeft ? `padding-left: ${itemPaddingLeft}px;` : ''}
            }`;
        }

        // 6.5. Item spacing (margin and padding from BoxControl)
        // Only output if values are meaningful (not null, not '0', not '0px')
        const itemSpacing = attributes.itemSpacing;
        if (itemSpacing) {
            const itemMargin = itemSpacing.margin || {};
            const itemPadding = itemSpacing.padding || {};
            
            // Helper to check if a value is meaningful (not null/undefined and not '0' or '0px')
            const isMeaningfulValue = (val) => {
                if (val === undefined || val === null || val === '') return false;
                const formatted = formatSpacingValue(val);
                return formatted !== '0px' && formatted !== '0' && formatted !== '';
            };
            
            // Check if any margin value is meaningful
            const hasMeaningfulMargin = 
                isMeaningfulValue(itemMargin.top) ||
                isMeaningfulValue(itemMargin.right) ||
                isMeaningfulValue(itemMargin.bottom) ||
                isMeaningfulValue(itemMargin.left);
            
            // Check if any padding value is meaningful
            const hasMeaningfulPadding = 
                isMeaningfulValue(itemPadding.top) ||
                isMeaningfulValue(itemPadding.right) ||
                isMeaningfulValue(itemPadding.bottom) ||
                isMeaningfulValue(itemPadding.left);
            
            if (hasMeaningfulMargin || hasMeaningfulPadding) {
                css += `#${blockId} .de_ajax_filter_filter_posts_item {`;
                
                if (hasMeaningfulMargin) {
                    const marginTop = isMeaningfulValue(itemMargin.top) ? formatSpacingValue(itemMargin.top) : '0';
                    const marginRight = isMeaningfulValue(itemMargin.right) ? formatSpacingValue(itemMargin.right) : '0';
                    const marginBottom = isMeaningfulValue(itemMargin.bottom) ? formatSpacingValue(itemMargin.bottom) : '0';
                    const marginLeft = isMeaningfulValue(itemMargin.left) ? formatSpacingValue(itemMargin.left) : '0';
                    css += `margin: ${marginTop} ${marginRight} ${marginBottom} ${marginLeft};`;
                }
                
                if (hasMeaningfulPadding) {
                    const paddingTop = isMeaningfulValue(itemPadding.top) ? formatSpacingValue(itemPadding.top) : '0';
                    const paddingRight = isMeaningfulValue(itemPadding.right) ? formatSpacingValue(itemPadding.right) : '0';
                    const paddingBottom = isMeaningfulValue(itemPadding.bottom) ? formatSpacingValue(itemPadding.bottom) : '0';
                    const paddingLeft = isMeaningfulValue(itemPadding.left) ? formatSpacingValue(itemPadding.left) : '0';
                    css += `padding: ${paddingTop} ${paddingRight} ${paddingBottom} ${paddingLeft};`;
                }
                
                css += `}`;
            }
        }

        // 7. Dropdown toggle padding
        const {
            toggleDropdownPaddingTop,
            toggleDropdownPaddingRight,
            toggleDropdownPaddingBottom,
            toggleDropdownPaddingLeft,
        } = attributes;

        if (
            toggleDropdownPaddingTop ||
            toggleDropdownPaddingRight ||
            toggleDropdownPaddingBottom ||
            toggleDropdownPaddingLeft
        ) {
            css += `#${blockId} .et_pb_contact_field_options_title {
                ${
                    toggleDropdownPaddingTop
                        ? `padding-top: ${toggleDropdownPaddingTop}px;`
                        : ''
                }
                ${
                    toggleDropdownPaddingRight
                        ? `padding-right: ${toggleDropdownPaddingRight}px;`
                        : ''
                }
                ${
                    toggleDropdownPaddingBottom
                        ? `padding-bottom: ${toggleDropdownPaddingBottom}px;`
                        : ''
                }
                ${
                    toggleDropdownPaddingLeft
                        ? `padding-left: ${toggleDropdownPaddingLeft}px;`
                        : ''
                }
            }`;
        }

        // 8. Box shadow
        const {
            itemBoxShadowType,
            itemBoxShadowH,
            itemBoxShadowV,
            itemBoxShadowBlur,
            itemBoxShadowSpread,
            itemBoxShadowColor,
            itemBoxShadowPosition,
        } = attributes;

        if (itemBoxShadowType !== 'none') {
            const shadow = `${itemBoxShadowH || 0} ${itemBoxShadowV || 0} ${
                itemBoxShadowBlur || 0
            } ${itemBoxShadowSpread || 0} ${
                itemBoxShadowColor || 'transparent'
            }`;
            const boxShadow = `${
                itemBoxShadowPosition === 'inset' ? 'inset ' : ''
            }${shadow}`;
            css += `#${blockId} .de_ajax_filter_filter_posts_item {
                box-shadow: ${boxShadow} !important;
            }`;
        }

        styleBlock.innerHTML = css;
        targetDocument.head.appendChild(styleBlock);

        return () => {
            const cleanup = targetDocument.getElementById(styleBlockId);
            if (cleanup) cleanup.remove();
        };
    }, [
        attributes.blockSelectorId,
        attributes.fieldsTextAlign,
        attributes.textAlign,
        attributes.textShadowType,
        attributes.textShadowH,
        attributes.textShadowV,
        attributes.textShadowBlur,
        attributes.textShadowColor,
        attributes.filterItemTop,
        attributes.itemBackgroundColor,
        attributes.labelPaddingTop,
        attributes.itemPaddingTop,
        attributes.itemPaddingRight,
        attributes.itemPaddingBottom,
        attributes.itemPaddingLeft,
        attributes.itemSpacing,
        attributes.toggleDropdownPaddingTop,
        attributes.toggleDropdownPaddingRight,
        attributes.toggleDropdownPaddingBottom,
        attributes.toggleDropdownPaddingLeft,
        attributes.itemBoxShadowType,
        attributes.itemBoxShadowH,
        attributes.itemBoxShadowV,
        attributes.itemBoxShadowBlur,
        attributes.itemBoxShadowSpread,
        attributes.itemBoxShadowColor,
        attributes.itemBoxShadowPosition,
        attributes.FilterHeadingTextFontStyles,
        attributes.FilterHeadingTextFontTextAlign,
        attributes.FilterHeadingTextFontTextColor,
        attributes.FilterHeadingTextFontSize,
        attributes.FilterHeadingTextFontWeight,
        attributes.FilterHeadingTextFontLetterSpacing,
        attributes.FilterHeadingTextFontLineHeight,
        attributes.FilterHeadingTextFontTextShadowType,
        attributes.FilterHeadingTextFontTextShadowH,
        attributes.FilterHeadingTextFontTextShadowV,
        attributes.FilterHeadingTextFontTextShadowBlur,
        attributes.FilterHeadingTextFontTextShadowColor,
    ]);

    // Dynamic styles for filter fields
    useEffect(() => {
        const rawId = attributes.blockSelectorId;
        const blockId =
            typeof rawId === 'string' && rawId.trim().length > 0
                ? rawId.trim()
                : null;
        if (!blockId) return;
        let selector = `#${blockId}`;
        const styleBlockId = `${blockId}-fields-style`;

        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        const targetDocument = iframe?.contentDocument || document;

        const el = targetDocument.querySelector(selector);
        if (!el) {
            return;
        }
        // Clean up any old styles
        const prev = targetDocument.getElementById(styleBlockId);
        if (prev) prev.remove();

        const styleBlock = targetDocument.createElement('style');
        styleBlock.id = styleBlockId;

        let css = '';

        selector = `#${blockId} .de_ajax_filter_filter_posts_item select,
                  #${blockId} .de_ajax_filter_filter_posts_item input,
                  #${blockId} .de_ajax_filter_filter_posts_item textarea,
                  #${blockId} .de_ajax_filter_filter_posts_item input[type="checkbox"],
                  #${blockId} .de_ajax_filter_filter_posts_item input[type="radio"]`;

        // 1. Base Field Colors
        if (attributes.fieldBackgroundColor) {
            css += `${selector} {
                background-color: ${attributes.fieldBackgroundColor} !important;
            }`;
        }
        if (attributes.fieldTextColor) {
            css += `${selector} {
                color: ${attributes.fieldTextColor} !important;
            }`;
        }

        // 2. Focus Styles
        if (
            attributes.fieldFocusBackgroundColor ||
            attributes.fieldFocusTextColor
        ) {
            css += `#${blockId} .de_ajax_filter_filter_posts_item select:focus,
                  #${blockId} .de_ajax_filter_filter_posts_item input:focus,
                  #${blockId} .de_ajax_filter_filter_posts_item textarea:focus,
                  #${blockId} .de_ajax_filter_filter_posts_item input[type="checkbox"]:focus,
                  #${blockId} .de_ajax_filter_filter_posts_item input[type="radio"]:focus {
                ${
                    attributes.fieldFocusBackgroundColor
                        ? `background-color: ${attributes.fieldFocusBackgroundColor} !important;`
                        : ''
                }
                ${
                    attributes.fieldFocusTextColor
                        ? `color: ${attributes.fieldFocusTextColor} !important;`
                        : ''
                }
            }`;
        }

        // 3. Spacing (margin)
        if (attributes.fieldSpacing) {
            const margin = attributes.fieldSpacing.margin || {};
            const padding = attributes.fieldSpacing.padding || {};

            css += `${selector} {
                ${
                     margin.top !== null
                        ? `margin-top: ${margin.top};`
                        : ''
                }
                ${
                     margin.right !== null
                        ? `margin-right: ${margin.right};`
                        : ''
                }
                ${
                     margin.bottom !== null
                        ? `margin-bottom: ${margin.bottom};`
                        : ''
                }
                ${
                     margin.left !== null
                        ? `margin-left: ${margin.left};`
                        : ''
                }
                ${
                     padding.top !== null
                        ? `padding-top: ${padding.top};`
                        : ''
                }
                ${
                     padding.right !== null
                        ? `padding-right: ${padding.right};`
                        : ''
                }
                ${
                     padding.bottom !== null
                        ? `padding-bottom: ${padding.bottom} !important;`
                        : ''
                }
                ${
                     padding.left !== null
                        ? `padding-left: ${padding.left};`
                        : ''
                }
            }`;
        }

        // 4. Font Styling
        if (attributes.fieldFontTextColor && String(attributes.fieldFontTextColor).trim() !== '') {
            css += `#${blockId} .de_ajax_filter_filter_posts_item .divi-filter-item {
                color: ${attributes.fieldFontTextColor} !important;
            }`;

            css += `${selector} {
                color: ${attributes.fieldFontTextColor} !important;
            }`;
        }

        if (attributes.fieldFontSize && attributes.fieldFontSize.toString().trim() !== '') {
            css += `#${blockId} .de_ajax_filter_filter_posts_item .divi-filter-item {
                font-size: ${attributes.fieldFontSize} ;
            }`;

            css += `${selector} {
                font-size: ${attributes.fieldFontSize} ;
            }`;
        }

        if (attributes.fieldFontWeight && attributes.fieldFontWeight.toString().trim() !== '') {
            css += `#${blockId} .de_ajax_filter_filter_posts_item .divi-filter-item {
                font-weight: ${attributes.fieldFontWeight} !important;
            }`;

            css += `${selector} {
                font-weight: ${attributes.fieldFontWeight} !important;
            }`;
        }

        if (attributes.fieldFontLetterSpacing && attributes.fieldFontLetterSpacing.toString().trim() !== '' && /\d/.test(attributes.fieldFontLetterSpacing.toString())) {
            css += `#${blockId} .de_ajax_filter_filter_posts_item .divi-filter-item {
                letter-spacing: ${attributes.fieldFontLetterSpacing} !important;
            }`;

            css += `${selector} {
               letter-spacing: ${attributes.fieldFontLetterSpacing} !important;
            }`;
        }

        if (attributes.fieldFontLineHeight && attributes.fieldFontLineHeight.toString().trim() !== '') {
            css += `#${blockId} .de_ajax_filter_filter_posts_item .divi-filter-item {
                line-height: ${attributes.fieldFontLineHeight} !important;
            }`;

            css += `${selector} {
                line-height: ${attributes.fieldFontLineHeight} !important;
            }`;
        }

        if (attributes.fieldFontTextAlign && String(attributes.fieldFontTextAlign).trim() !== '') {
            css += `#${blockId} .de_ajax_filter_filter_posts_item .divi-filter-item {
                text-align: ${attributes.fieldFontTextAlign} ;
            }`;

            css += `${selector} {
                text-align: ${attributes.fieldFontTextAlign} !important;
            }`;
        }

        // 5. Text Shadow
        const {
            fieldFontTextShadowType,
            fieldFontTextShadowH,
            fieldFontTextShadowV,
            fieldFontTextShadowBlur,
            fieldFontTextShadowColor,
        } = attributes;

        if (
            fieldFontTextShadowType !== 'none' &&
            (fieldFontTextShadowH ||
                fieldFontTextShadowV ||
                fieldFontTextShadowBlur ||
                fieldFontTextShadowColor)
        ) {
            const h = fieldFontTextShadowH || '0';
            const v = fieldFontTextShadowV || '0';
            const blur = fieldFontTextShadowBlur || '0';
            const color = fieldFontTextShadowColor || 'transparent';

            css += `#${blockId} .de_ajax_filter_filter_posts_item .divi-filter-item {
                text-shadow: ${h} ${v} ${blur} ${color} !important;
            }`;

            css += `${selector} {
                text-shadow: ${h} ${v} ${blur} ${color} !important;
            }`;
        }

        if (attributes.fieldFontStyles) {
            const styles = attributes.fieldFontStyles;
            const fontTarget = `#${blockId} .de_ajax_filter_filter_posts_item .divi-filter-item`;

            css += `${fontTarget} , ${selector} {`;
            if (styles.italic) css += `font-style: italic;`;

            if (styles.uppercase) {
                css += `text-transform: uppercase;`;
            } else if (styles.capitalize) {
                css += `text-transform: capitalize;`;
            }

            if (styles.underline) css += `text-decoration: underline;`;
            if (styles.strikethrough) css += `text-decoration: line-through;`;
            css += `}`;
        }

        styleBlock.innerHTML = css;
        targetDocument.head.appendChild(styleBlock);

        return () => {
            const cleanup = targetDocument.getElementById(styleBlockId);
            if (cleanup) cleanup.remove();
        };
    }, [
        attributes.blockSelectorId,
        attributes.fieldBackgroundColor,
        attributes.fieldTextColor,
        attributes.fieldFocusBackgroundColor,
        attributes.fieldFocusTextColor,
        attributes.fieldSpacing,
        attributes.fieldFontTextAlign,
        attributes.fieldFontTextColor,
        attributes.fieldFontSize,
        attributes.fieldFontWeight,
        attributes.fieldFontLetterSpacing,
        attributes.fieldFontLineHeight,
        attributes.fieldFontTextShadowType,
        attributes.fieldFontTextShadowH,
        attributes.fieldFontTextShadowV,
        attributes.fieldFontTextShadowBlur,
        attributes.fieldFontStyles,
        attributes.fieldFontTextShadowColor,
    ]);

    // All Buttons Styling
    useEffect(() => {
        const rawId = attributes.blockSelectorId;
        const blockId =
            typeof rawId === 'string' && rawId.trim().length > 0
                ? rawId.trim()
                : null;
        if (!blockId || !attributes.allButtonsVisibility) return;

        const selector = `#${blockId} .et_pb_button`;

        const styleBlockId = `${blockId}-all-buttons-style`;

        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        const targetDocument = iframe?.contentDocument || document;

        const el = targetDocument.querySelector(selector);
        if (!el) {
            return;
        }

        // Clean up any old styles
        const prev = targetDocument.getElementById(styleBlockId);
        if (prev) prev.remove();

        const styleBlock = targetDocument.createElement('style');
        styleBlock.id = styleBlockId;

        let css = '';

        const {
            allButtonsBackgroundType,
            allButtonsBackgroundColor,
            allButtonsGradientPrimary,
            allButtonsGradientSecondary,
            allButtonsGradientType,
            allButtonsBackgroundImage,
            allButtonsBackgroundVideo,
            allButtonsBorder,
            allButtonsFontStyles,
            allButtonsTextAlign,
            allButtonsTextColor,
            allButtonsFontSize,
            allButtonsFontWeight,
            allButtonsLetterSpacing,
            allButtonsLineHeight,
            allButtonsTextShadowType,
            allButtonsTextShadowH,
            allButtonsTextShadowV,
            allButtonsTextShadowBlur,
            allButtonsTextShadowColor,
            allButtonsSpacing,
            allButtonsBoxShadowType,
            allButtonsBoxShadowH,
            allButtonsBoxShadowV,
            allButtonsBoxShadowBlur,
            allButtonsBoxShadowSpread,
            allButtonsBoxShadowColor,
            allButtonsBoxShadowPosition,
            allButtonsAlign,
        } = attributes;

        // 1. Background
        if (allButtonsBackgroundType === 'color' && allButtonsBackgroundColor) {
            css += `${selector} {
                background-color: ${allButtonsBackgroundColor} !important;
            }`;
        } else if (
            allButtonsBackgroundType === 'gradient' &&
            allButtonsGradientPrimary &&
            allButtonsGradientSecondary
        ) {
            let gradientCSS = '';
            switch (allButtonsGradientType) {
                case 'linear':
                    gradientCSS = `linear-gradient(to right, ${allButtonsGradientPrimary}, ${allButtonsGradientSecondary})`;
                    break;
                case 'radial':
                    gradientCSS = `radial-gradient(circle, ${allButtonsGradientPrimary}, ${allButtonsGradientSecondary})`;
                    break;
                case 'elliptical':
                    gradientCSS = `radial-gradient(ellipse at center, ${allButtonsGradientPrimary}, ${allButtonsGradientSecondary})`;
                    break;
                case 'conic':
                    gradientCSS = `conic-gradient(from 180deg at center, ${allButtonsGradientPrimary}, ${allButtonsGradientSecondary})`;
                    break;
                default:
                    break;
            }
            if (gradientCSS) {
                css += `${selector} {
                    background-image: ${gradientCSS} !important;
                }`;
            }
        } else if (
            allButtonsBackgroundType === 'image' &&
            allButtonsBackgroundImage
        ) {
            css += `${selector} {
                background-image: url(${allButtonsBackgroundImage}) !important;
                background-size: cover;
                background-repeat: no-repeat;
                background-position: center;
            }`;
        } else if (
            allButtonsBackgroundType === 'video' &&
            allButtonsBackgroundVideo
        ) {
            css += `${selector} {
                position: relative;
                overflow: hidden;
            }`;

            css += `#${blockId} .et_pb_button::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: url('${allButtonsBackgroundVideo}') no-repeat center center / cover;
                z-index: 0;
            }`;

            css += `${selector} {
                position: relative;
                z-index: 1;
            }`;
        }

        // 2. Border
        if (allButtonsBorder) {
            const { style, width, color, side, radius } = allButtonsBorder;

            if (side && width !== undefined) {
                const sides = {
                    top: 'border-top-width',
                    right: 'border-right-width',
                    bottom: 'border-bottom-width',
                    left: 'border-left-width',
                };

                css += `${selector} {
                    ${sides[side]}: ${width}px;
                }`;
            }

            if (side === 'all' && width !== undefined) {
                css += `${selector} {
                    border-width: ${width}px;
                }`;
            }

            css += `${selector} {
                ${style ? `border-style: ${style};` : ''}
                ${color ? `border-color: ${color};` : ''}
            }`;

            if (radius) {
                css += `${selector} {
                    ${
                        radius.topLeft !== undefined
                            ? `border-top-left-radius: ${radius.topLeft}px;`
                            : ''
                    }
                    ${
                        radius.topRight !== undefined
                            ? `border-top-right-radius: ${radius.topRight}px;`
                            : ''
                    }
                    ${
                        radius.bottomRight !== undefined
                            ? `border-bottom-right-radius: ${radius.bottomRight}px;`
                            : ''
                    }
                    ${
                        radius.bottomLeft !== undefined
                            ? `border-bottom-left-radius: ${radius.bottomLeft}px;`
                            : ''
                    }
                }`;
            }
        }

        // 3. Font Styles
        css += `${selector} {`;
        // Font - only apply if values differ from default
        const allButtonsDefaults = {
            textColor: blockJSON.attributes.allButtonsTextColor.default,
            fontSize: blockJSON.attributes.allButtonsFontSize.default,
            fontWeight: blockJSON.attributes.allButtonsFontWeight.default,
            letterSpacing: blockJSON.attributes.allButtonsLetterSpacing.default,
            lineHeight: blockJSON.attributes.allButtonsLineHeight.default,
        };
        
        if (allButtonsTextColor && String(allButtonsTextColor).trim() !== '' && allButtonsTextColor !== allButtonsDefaults.textColor)
            css += `color: ${allButtonsTextColor} !important;`;
        if (allButtonsFontSize && allButtonsFontSize.toString().trim() !== '' && allButtonsFontSize !== allButtonsDefaults.fontSize)
            css += `font-size: ${allButtonsFontSize} !important;`;
        if (allButtonsFontWeight && allButtonsFontWeight.toString().trim() !== '' && allButtonsFontWeight !== allButtonsDefaults.fontWeight)
            css += `font-weight: ${allButtonsFontWeight} !important;`;
        if (allButtonsLetterSpacing && allButtonsLetterSpacing.toString().trim() !== '' && allButtonsLetterSpacing !== allButtonsDefaults.letterSpacing)
            css += `letter-spacing: ${allButtonsLetterSpacing} !important;`;
        if (allButtonsLineHeight && allButtonsLineHeight.toString().trim() !== '' && allButtonsLineHeight !== allButtonsDefaults.lineHeight)
            css += `line-height: ${allButtonsLineHeight} !important;`;
        if (allButtonsFontStyles) {
            if (allButtonsFontStyles.italic) css += `font-style: italic;`;
            if (allButtonsFontStyles.uppercase)
                css += `text-transform: uppercase;`;
            if (allButtonsFontStyles.capitalize)
                css += `text-transform: capitalize;`;
            if (allButtonsFontStyles.underline)
                css += `text-decoration: underline;`;
            if (allButtonsFontStyles.strikethrough)
                css += `text-decoration: line-through;`;
        }
        if (
            allButtonsTextShadowType !== 'none' &&
            (allButtonsTextShadowH ||
                allButtonsTextShadowV ||
                allButtonsTextShadowBlur ||
                allButtonsTextShadowColor)
        ) {
            const h = allButtonsTextShadowH || '0';
            const v = allButtonsTextShadowV || '0';
            const blur = allButtonsTextShadowBlur || '0';
            const color = allButtonsTextShadowColor || 'transparent';
            css += `text-shadow: ${h} ${v} ${blur} ${color} !important;`;
        }
        css += `}`;

        // 4. Text Align
        if (allButtonsTextAlign && String(allButtonsTextAlign).trim() !== '') {
            css += `${selector} {
                text-align: ${allButtonsTextAlign};
            }`;
        }

        // 5. Spacing - only apply if values differ from default
        const allButtonsDefaultSpacing = blockJSON.attributes.allButtonsSpacing.default;
        if (allButtonsSpacing) {
            const margin = allButtonsSpacing.margin || {};
            const padding = allButtonsSpacing.padding || {};
            
            // Check if spacing differs from default
            const isAllButtonsMarginDifferent = 
                (margin.top !== undefined && margin.top !== allButtonsDefaultSpacing.margin.top) ||
                (margin.right !== undefined && margin.right !== allButtonsDefaultSpacing.margin.right) ||
                (margin.bottom !== undefined && margin.bottom !== allButtonsDefaultSpacing.margin.bottom) ||
                (margin.left !== undefined && margin.left !== allButtonsDefaultSpacing.margin.left);
            
            const isAllButtonsPaddingDifferent =
                (padding.top !== undefined && padding.top !== allButtonsDefaultSpacing.padding.top) ||
                (padding.right !== undefined && padding.right !== allButtonsDefaultSpacing.padding.right) ||
                (padding.bottom !== undefined && padding.bottom !== allButtonsDefaultSpacing.padding.bottom) ||
                (padding.left !== undefined && padding.left !== allButtonsDefaultSpacing.padding.left);
            
            // Only apply spacing CSS if values differ from default
            if (isAllButtonsMarginDifferent || isAllButtonsPaddingDifferent) {
                css += `${selector} {
                    ${
                        margin.top !== undefined && margin.top !== allButtonsDefaultSpacing.margin.top
                            ? `margin-top: ${formatSpacingValue(margin.top)};`
                            : ''
                    }
                    ${
                        margin.right !== undefined && margin.right !== allButtonsDefaultSpacing.margin.right
                            ? `margin-right: ${formatSpacingValue(margin.right)};`
                            : ''
                    }
                    ${
                        margin.bottom !== undefined && margin.bottom !== allButtonsDefaultSpacing.margin.bottom
                            ? `margin-bottom: ${formatSpacingValue(margin.bottom)};`
                            : ''
                    }
                    ${
                        margin.left !== undefined && margin.left !== allButtonsDefaultSpacing.margin.left
                            ? `margin-left: ${formatSpacingValue(margin.left)};`
                            : ''
                    }
                    ${
                        padding.top !== undefined && padding.top !== allButtonsDefaultSpacing.padding.top
                            ? `padding-top: ${formatSpacingValue(padding.top)};`
                            : ''
                    }
                    ${
                        padding.right !== undefined && padding.right !== allButtonsDefaultSpacing.padding.right
                            ? `padding-right: ${formatSpacingValue(padding.right)};`
                            : ''
                    }
                    ${
                        padding.bottom !== undefined && padding.bottom !== allButtonsDefaultSpacing.padding.bottom
                            ? `padding-bottom: ${formatSpacingValue(padding.bottom)};`
                            : ''
                    }
                    ${
                        padding.left !== undefined && padding.left !== allButtonsDefaultSpacing.padding.left
                            ? `padding-left: ${formatSpacingValue(padding.left)};`
                            : ''
                    }
                }`;
            }
        }

        // 6. Box Shadow
        if (allButtonsBoxShadowType !== 'none') {
            const shadow = `${allButtonsBoxShadowH || 0} ${
                allButtonsBoxShadowV || 0
            } ${allButtonsBoxShadowBlur || 0} ${
                allButtonsBoxShadowSpread || 0
            } ${allButtonsBoxShadowColor || 'transparent'}`;
            const boxShadow = `${
                allButtonsBoxShadowPosition === 'inset' ? 'inset ' : ''
            }${shadow}`;
            css += `${selector} {
                box-shadow: ${boxShadow} !important;
            }`;
        }
        // 7. Alignment - only apply if alignment differs from default
        const allButtonsDefaultAlign = blockJSON.attributes.allButtonsAlign.default;
        if (allButtonsAlign && allButtonsAlign !== allButtonsDefaultAlign) {
            switch (allButtonsAlign) {
                case 'left':
                    css += `#${blockId} .et_pb_button {
                    margin-left: 0; margin-right: auto; display: flex; align-items:center;";
                        }`;
                    break;
                case 'right':
                    css += `#${blockId} .et_pb_button {
                        margin-left: auto; margin-right: 0; display: flex; align-items:center;";
                    }`;
                    break;
                case 'center':
                default:
                    css += `#${blockId} .et_pb_button {
                    margin-left: auto; margin-right: auto; display: flex; align-items:center;";
                    }`;
                    break;
            }
        }

        styleBlock.innerHTML = css;
        targetDocument.head.appendChild(styleBlock);

        return () => {
            const cleanup = targetDocument.getElementById(styleBlockId);
            if (cleanup) cleanup.remove();
        };
    }, Object.values(attributes));

    useEffect(() => {
        const blockId = attributes.blockSelectorId;
        const { allButtonsBackgroundType, allButtonsBackgroundVideo } =
            attributes;

        if (!blockId) return;

        //  Always cleanup existing video background
        const buttons = document.querySelectorAll(`#${blockId} .et_pb_button`);
        buttons.forEach((button) => {
            const video = button.querySelector('video.video-bg');
            if (video) video.remove();
        });

        if (allButtonsBackgroundType !== 'video' || !allButtonsBackgroundVideo)
            return;

        // Then proceed to add <video> if needed
        const timeout = setTimeout(() => {
            buttons.forEach((button) => {
                if (!button || button.querySelector('video.video-bg')) return;

                const video = document.createElement('video');
                video.className = 'video-bg';
                video.src = allButtonsBackgroundVideo;
                video.autoplay = true;
                video.loop = true;
                video.muted = true;
                video.playsInline = true;

                video.style.cssText = `
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    z-index: 0;
                    pointer-events: none;
                `;

                button.style.position = 'relative';
                button.style.zIndex = '1';

                button.prepend(video);
            });
        }, 500);

        return () => clearTimeout(timeout);
    }, [
        attributes.blockSelectorId,
        attributes.allButtonsBackgroundType,
        attributes.allButtonsBackgroundVideo,
    ]);
    // all buttons icon
    useEffect(() => {
        const rawId = attributes.blockSelectorId;
        const blockId =
            typeof rawId === 'string' && rawId.trim().length > 0
                ? rawId.trim()
                : null;

        const {
            allButtonsIcon,
            allButtonsIconColor,
            allButtonsIconPlacement,
            allButtonsIconVisibility,
            allButtonsIconShowOnHover,
        } = attributes;

        if (!blockId || !allButtonsIcon || !allButtonsIconVisibility) return;
        const selector = `#${blockId}`;

        // const styleId = `${blockId}-design-style`;
        const styleId = 'force-visible-icon-style';
        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        const targetDocument = iframe?.contentDocument || document;

        const el = targetDocument.querySelector(selector);
        if (!el) {
            return;
        }

        // Clean up any old styles
        const old = targetDocument.getElementById(styleId);
        if (old) old.remove();

        if (!targetDocument.getElementById(styleId)) {
            const style = targetDocument.createElement('style');
            style.id = styleId;
            style.innerHTML = `
                .all-buttons-icon-wrapper {
                    opacity: 1;
                    visibility: visible;
                    display: inline-flex;
                    transition: opacity 0.3s ease;
                    align-items: center;
                    justify-content: center;
                    pointer-events: none;
                }
                .all-buttons-icon-wrapper svg {
                    display: inline !important;
                    width: 25px !important;
                    height: 25px;
                    vertical-align: middle;
                }
                .all-buttons-icon-wrapper svg path {
                    fill: inherit !important;
                }

                /* Hide icon by default if hover enabled */
                .et_pb_button .all-buttons-icon-wrapper.hover-only {
                    opacity: 0;
                }
                .et_pb_button:hover .all-buttons-icon-wrapper.hover-only {
                    opacity: 1;
                }
            `;
            targetDocument.head.appendChild(style);
        }

        const buttons = targetDocument.querySelectorAll(
            `#${blockId} .et_pb_button`
        );
        if (!buttons.length) return;

        buttons.forEach((btn) => {
            // Remove existing icon
            const existingIcon = btn.querySelector('.all-buttons-icon-wrapper');
            if (existingIcon) existingIcon.remove();

            // Remove previous hover handlers
            if (btn._iconHoverHandlers) {
                btn.removeEventListener(
                    'mouseenter',
                    btn._iconHoverHandlers.handleEnter
                );
                btn.removeEventListener(
                    'mouseleave',
                    btn._iconHoverHandlers.handleLeave
                );
                delete btn._iconHoverHandlers;
            }

            // Create icon wrapper
            const iconWrapper = targetDocument.createElement('span');
            iconWrapper.className = 'all-buttons-icon-wrapper';
            iconWrapper.style.margin = '0 0.3em';

            // If hover-only is enabled, add class for CSS
            if (allButtonsIconShowOnHover) {
                iconWrapper.classList.add('hover-only');
            }

            // Create SVG
            const svg = targetDocument.createElementNS(
                'http://www.w3.org/2000/svg',
                'svg'
            );

            if (allButtonsIcon.svg && allButtonsIcon.svg.props) {
                const { viewBox, xmlns, children } = allButtonsIcon.svg.props;
                if (viewBox) svg.setAttribute('viewBox', viewBox);
                if (xmlns) svg.setAttribute('xmlns', xmlns);

                // Handle children (can be array or object)
                if (children) {
                    const childArray = Array.isArray(children)
                        ? children
                        : [children];
                    childArray.forEach((child) => {
                        if (child?.props?.d) {
                            const path = targetDocument.createElementNS(
                                'http://www.w3.org/2000/svg',
                                'path'
                            );
                            path.setAttribute('d', child.props.d);
                            if (child.props.fillRule)
                                path.setAttribute(
                                    'fill-rule',
                                    child.props.fillRule
                                );
                            if (child.props.clipRule)
                                path.setAttribute(
                                    'clip-rule',
                                    child.props.clipRule
                                );
                            // Apply icon color
                            if (allButtonsIconColor) {
                                path.setAttribute('fill', allButtonsIconColor);
                            }
                            svg.appendChild(path);
                        }
                    });
                }
            }

            // Apply icon color to wrapper and SVG
            if (allButtonsIconColor) {
                iconWrapper.style.color = allButtonsIconColor; // used via 'inherit'
                svg.style.fill = allButtonsIconColor;
            }

            iconWrapper.appendChild(svg);

            // Add to button
            if (allButtonsIconPlacement === 'left') {
                btn.insertBefore(iconWrapper, btn.firstChild);
            } else {
                btn.appendChild(iconWrapper);
            }
        });

        // Cleanup
        return () => {
            buttons.forEach((btn) => {
                const icon = btn.querySelector('.all-buttons-icon-wrapper');
                if (icon) icon.remove();

                if (btn._iconHoverHandlers) {
                    btn.removeEventListener(
                        'mouseenter',
                        btn._iconHoverHandlers.handleEnter
                    );
                    btn.removeEventListener(
                        'mouseleave',
                        btn._iconHoverHandlers.handleLeave
                    );
                    delete btn._iconHoverHandlers;
                }
            });
        };
    }, [
        attributes.blockSelectorId,
        attributes.allButtonsIcon,
        attributes.allButtonsIconColor,
        attributes.allButtonsIconPlacement,
        attributes.allButtonsIconVisibility,
        attributes.allButtonsIconShowOnHover,
    ]);

    useEffect(() => {
        const rawId = attributes.blockSelectorId;
        const blockId =
            typeof rawId === 'string' && rawId.trim().length > 0
                ? rawId.trim()
                : null;
        if (!blockId || !attributes.searchButtonsVisibility) return;

        const selector = `#${blockId} #divi_filter_button.et_pb_button`;
        const styleBlockId = `${blockId}-search-button-style`;
        // const styleId = `${blockId}-design-style`;

        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        const targetDocument = iframe?.contentDocument || document;

        const el = targetDocument.querySelector(selector);
        if (!el) {
            return;
        }
        // Clean up any old styles
        const prev = targetDocument.getElementById(styleBlockId);
        if (prev) prev.remove();

        const styleBlock = targetDocument.createElement('style');
        styleBlock.id = styleBlockId;

        let css = '';

        const {
            searchButtonsBackgroundType,
            searchButtonsBackgroundColor,
            searchButtonsGradientPrimary,
            searchButtonsGradientSecondary,
            searchButtonsGradientType,
            searchButtonsBackgroundImage,
            searchButtonsBackgroundVideo,
            searchButtonsBorder,
            searchButtonsFontStyles,
            searchButtonsTextAlign,
            searchButtonsTextColor,
            searchButtonsFontSize,
            searchButtonsFontWeight,
            searchButtonsLetterSpacing,
            searchButtonsLineHeight,
            searchButtonsTextShadowType,
            searchButtonsTextShadowH,
            searchButtonsTextShadowV,
            searchButtonsTextShadowBlur,
            searchButtonsTextShadowColor,
            searchButtonsSpacing,
            searchButtonsBoxShadowType,
            searchButtonsBoxShadowH,
            searchButtonsBoxShadowV,
            searchButtonsBoxShadowBlur,
            searchButtonsBoxShadowSpread,
            searchButtonsBoxShadowColor,
            searchButtonsBoxShadowPosition,
            searchButtonsAlign,
        } = attributes;

        // Background
        if (
            searchButtonsBackgroundType === 'color' &&
            searchButtonsBackgroundColor
        ) {
            css += `${selector} { background-color: ${searchButtonsBackgroundColor} !important; }`;
        } else if (
            searchButtonsBackgroundType === 'gradient' &&
            searchButtonsGradientPrimary &&
            searchButtonsGradientSecondary
        ) {
            const gradientMap = {
                linear: `linear-gradient(to right, ${searchButtonsGradientPrimary}, ${searchButtonsGradientSecondary})`,
                radial: `radial-gradient(circle, ${searchButtonsGradientPrimary}, ${searchButtonsGradientSecondary})`,
                elliptical: `radial-gradient(ellipse at center, ${searchButtonsGradientPrimary}, ${searchButtonsGradientSecondary})`,
                conic: `conic-gradient(from 180deg at center, ${searchButtonsGradientPrimary}, ${searchButtonsGradientSecondary})`,
            };
            const bg = gradientMap[searchButtonsGradientType] || '';
            if (bg) {
                css += `${selector} { background-image: ${bg} !important; }`;
            }
        } else if (
            searchButtonsBackgroundType === 'image' &&
            searchButtonsBackgroundImage
        ) {
            css += `${selector} {
                background-image: url(${searchButtonsBackgroundImage}) !important;
                background-size: cover;
                background-repeat: no-repeat;
                background-position: center;
            }`;
        } else if (
            searchButtonsBackgroundType === 'video' &&
            searchButtonsBackgroundVideo
        ) {
            css += `${selector} {
                position: relative;
                overflow: hidden;
            }
            #${blockId} #divi_filter_button.et_pb_button::before {
                content: '';
                position: absolute;
                inset: 0;
                background: url('${searchButtonsBackgroundVideo}') no-repeat center center / cover;
                z-index: 0;
            }
            ${selector} {
                position: relative;
                z-index: 1;
            }`;
        }

        // Border
        if (searchButtonsBorder) {
            const { style, width, color, side, radius } = searchButtonsBorder;

            if (side && width !== undefined) {
                const sides = {
                    top: 'border-top-width',
                    right: 'border-right-width',
                    bottom: 'border-bottom-width',
                    left: 'border-left-width',
                };
                css += `${selector} { ${sides[side]}: ${width}px; }`;
            }

            if (side === 'all' && width !== undefined) {
                css += `${selector} { border-width: ${width}px; }`;
            }

            css += `${selector} {
                ${style ? `border-style: ${style};` : ''}
                ${color ? `border-color: ${color};` : ''}
            }`;

            if (radius) {
                css += `${selector} {
                    ${
                        radius.topLeft !== undefined
                            ? `border-top-left-radius: ${radius.topLeft}px;`
                            : ''
                    }
                    ${
                        radius.topRight !== undefined
                            ? `border-top-right-radius: ${radius.topRight}px;`
                            : ''
                    }
                    ${
                        radius.bottomRight !== undefined
                            ? `border-bottom-right-radius: ${radius.bottomRight}px;`
                            : ''
                    }
                    ${
                        radius.bottomLeft !== undefined
                            ? `border-bottom-left-radius: ${radius.bottomLeft}px;`
                            : ''
                    }
                }`;
            }
        }

        // Font styles - only apply if values differ from default
        const searchButtonsDefaults = {
            textColor: blockJSON.attributes.searchButtonsTextColor.default,
            fontSize: blockJSON.attributes.searchButtonsFontSize.default,
            fontWeight: blockJSON.attributes.searchButtonsFontWeight.default,
            letterSpacing: blockJSON.attributes.searchButtonsLetterSpacing.default,
            lineHeight: blockJSON.attributes.searchButtonsLineHeight.default,
        };
        
        css += `${selector} {`;
        if (searchButtonsTextColor && String(searchButtonsTextColor).trim() !== '' && searchButtonsTextColor !== searchButtonsDefaults.textColor)
            css += `color: ${searchButtonsTextColor} !important;`;
        if (searchButtonsFontSize && searchButtonsFontSize.toString().trim() !== '' && searchButtonsFontSize !== searchButtonsDefaults.fontSize)
            css += `font-size: ${searchButtonsFontSize} !important;`;
        if (searchButtonsFontWeight && searchButtonsFontWeight.toString().trim() !== '' && searchButtonsFontWeight !== searchButtonsDefaults.fontWeight)
            css += `font-weight: ${searchButtonsFontWeight} !important;`;
        if (searchButtonsLetterSpacing && searchButtonsLetterSpacing.toString().trim() !== '' && searchButtonsLetterSpacing !== searchButtonsDefaults.letterSpacing)
            css += `letter-spacing: ${searchButtonsLetterSpacing} !important;`;
        if (searchButtonsLineHeight && searchButtonsLineHeight.toString().trim() !== '' && searchButtonsLineHeight !== searchButtonsDefaults.lineHeight)
            css += `line-height: ${searchButtonsLineHeight} !important;`;
        if (searchButtonsFontStyles) {
            if (searchButtonsFontStyles.italic) css += `font-style: italic;`;
            if (searchButtonsFontStyles.uppercase)
                css += `text-transform: uppercase;`;
            if (searchButtonsFontStyles.capitalize)
                css += `text-transform: capitalize;`;
            if (searchButtonsFontStyles.underline)
                css += `text-decoration: underline;`;
            if (searchButtonsFontStyles.strikethrough)
                css += `text-decoration: line-through;`;
        }
        if (
            searchButtonsTextShadowType !== 'none' &&
            (searchButtonsTextShadowH ||
                searchButtonsTextShadowV ||
                searchButtonsTextShadowBlur ||
                searchButtonsTextShadowColor)
        ) {
            const h = searchButtonsTextShadowH || '0';
            const v = searchButtonsTextShadowV || '0';
            const blur = searchButtonsTextShadowBlur || '0';
            const color = searchButtonsTextShadowColor || 'transparent';
            css += `text-shadow: ${h} ${v} ${blur} ${color} !important;`;
        }
        css += `}`;

        // Text align
        if (searchButtonsTextAlign && String(searchButtonsTextAlign).trim() !== '') {
            css += `${selector} { text-align: ${searchButtonsTextAlign}; }`;
        }

        // Spacing - only apply if values differ from default
        const searchButtonsDefaultSpacing = blockJSON.attributes.searchButtonsSpacing.default;
        if (searchButtonsSpacing) {
            const { margin = {}, padding = {} } = searchButtonsSpacing;
            
            // Check if spacing differs from default
            const isSearchButtonsMarginDifferent = 
                (margin.top !== undefined && margin.top !== searchButtonsDefaultSpacing.margin.top) ||
                (margin.right !== undefined && margin.right !== searchButtonsDefaultSpacing.margin.right) ||
                (margin.bottom !== undefined && margin.bottom !== searchButtonsDefaultSpacing.margin.bottom) ||
                (margin.left !== undefined && margin.left !== searchButtonsDefaultSpacing.margin.left);
            
            const isSearchButtonsPaddingDifferent =
                (padding.top !== undefined && padding.top !== searchButtonsDefaultSpacing.padding.top) ||
                (padding.right !== undefined && padding.right !== searchButtonsDefaultSpacing.padding.right) ||
                (padding.bottom !== undefined && padding.bottom !== searchButtonsDefaultSpacing.padding.bottom) ||
                (padding.left !== undefined && padding.left !== searchButtonsDefaultSpacing.padding.left);
            
            // Only apply spacing CSS if values differ from default
            if (isSearchButtonsMarginDifferent || isSearchButtonsPaddingDifferent) {
                css += `${selector} {
                    ${
                        margin.top !== undefined && margin.top !== searchButtonsDefaultSpacing.margin.top
                            ? `margin-top: ${formatSpacingValue(margin.top)};`
                            : ''
                    }
                    ${
                        margin.right !== undefined && margin.right !== searchButtonsDefaultSpacing.margin.right
                            ? `margin-right: ${formatSpacingValue(margin.right)};`
                            : ''
                    }
                    ${
                        margin.bottom !== undefined && margin.bottom !== searchButtonsDefaultSpacing.margin.bottom
                            ? `margin-bottom: ${formatSpacingValue(margin.bottom)};`
                            : ''
                    }
                    ${
                        margin.left !== undefined && margin.left !== searchButtonsDefaultSpacing.margin.left
                            ? `margin-left: ${formatSpacingValue(margin.left)};`
                            : ''
                    }
                    ${
                        padding.top !== undefined && padding.top !== searchButtonsDefaultSpacing.padding.top
                            ? `padding-top: ${formatSpacingValue(padding.top)};`
                            : ''
                    }
                    ${
                        padding.right !== undefined && padding.right !== searchButtonsDefaultSpacing.padding.right
                            ? `padding-right: ${formatSpacingValue(padding.right)};`
                            : ''
                    }
                    ${
                        padding.bottom !== undefined && padding.bottom !== searchButtonsDefaultSpacing.padding.bottom
                            ? `padding-bottom: ${formatSpacingValue(padding.bottom)};`
                            : ''
                    }
                    ${
                        padding.left !== undefined && padding.left !== searchButtonsDefaultSpacing.padding.left
                            ? `padding-left: ${formatSpacingValue(padding.left)};`
                            : ''
                    }
                }`;
            }
        }

        // Box shadow
        if (searchButtonsBoxShadowType !== 'none') {
            const shadow = `${searchButtonsBoxShadowH || 0} ${
                searchButtonsBoxShadowV || 0
            } ${searchButtonsBoxShadowBlur || 0} ${
                searchButtonsBoxShadowSpread || 0
            } ${searchButtonsBoxShadowColor || 'transparent'}`;
            const boxShadow = `${
                searchButtonsBoxShadowPosition === 'inset' ? 'inset ' : ''
            }${shadow}`;
            css += `${selector} {
                box-shadow: ${boxShadow} !important;
            }`;
        }

        // Button alignment - only apply if alignment differs from default
        const searchButtonsDefaultAlign = blockJSON.attributes.searchButtonsAlign.default;
        if (searchButtonsAlign && searchButtonsAlign !== searchButtonsDefaultAlign) {
            switch (searchButtonsAlign) {
                case 'left':
                    css += `${selector} {
                    margin-left: 0; margin-right: auto; display: flex; align-items:center;";
                        }`;
                    break;
                case 'right':
                    css += `${selector} {
                        margin-left: auto; margin-right: 0; display: flex; align-items:center;";
                    }`;
                    break;
                case 'center':
                default:
                    css += `${selector} {
                    margin-left: auto; margin-right: auto; display: flex; align-items:center;";
                    }`;
                    break;
            }
        }

        styleBlock.innerHTML = css;
        targetDocument.head.appendChild(styleBlock);

        return () => {
            const cleanup = targetDocument.getElementById(styleBlockId);
            if (cleanup) cleanup.remove();
        };
    }, Object.values(attributes));

    useEffect(() => {
        const blockId = attributes.blockSelectorId;
        const {
            searchButtonsVisibility,
            searchButtonsBackgroundType,
            searchButtonsBackgroundVideo,
        } = attributes;

        if (!blockId) return; // Important fix to prevent invalid selector

        const selector = `#${blockId} #divi_filter_button.et_pb_button`;

        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        const targetDocument = iframe?.contentDocument || document;
        
        // Always remove video if hidden or not 'video' background
        if (
            !blockId ||
            !searchButtonsVisibility ||
            searchButtonsBackgroundType !== 'video'
        ) {
            const buttons = targetDocument.querySelectorAll(selector);
            buttons.forEach((button) => {
                const video = button.querySelector('video.video-bg');
                if (video) video.remove();
            });
            return;
        }

        // Proceed only if visibility is ON, type is 'video' and URL is provided
        if (!searchButtonsBackgroundVideo) return;

        // Add <video> with delay
        const timeout = setTimeout(() => {
            const buttons = targetDocument.querySelectorAll(selector);
            if (!buttons.length) return;
            
            buttons.forEach((button) => {
                if (button.querySelector('video.video-bg')) return;

                const video = document.createElement('video');
                video.className = 'video-bg';
                video.src = searchButtonsBackgroundVideo;
                video.autoplay = true;
                video.loop = true;
                video.muted = true;
                video.playsInline = true;

                video.style.cssText = `
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    z-index: 0;
                    pointer-events: none;
                `;

                button.style.position = 'relative';
                button.style.zIndex = '1';

                button.prepend(video);
            });
        }, 500);

        return () => clearTimeout(timeout);
    }, [
        attributes.blockSelectorId,
        attributes.searchButtonsVisibility,
        attributes.searchButtonsBackgroundType,
        attributes.searchButtonsBackgroundVideo,
    ]);

    useEffect(() => {
        const rawId = attributes.blockSelectorId;
        const blockId =
            typeof rawId === 'string' && rawId.trim().length > 0
                ? rawId.trim()
                : null;

        const {
            searchButtonsIcon,
            searchButtonsIconColor,
            searchButtonsIconPlacement,
            searchButtonsIconVisibility,
            searchButtonsIconShowOnHover,
            searchButtonsVisibility,
        } = attributes;

        // Bail if required settings are missing
        if (
            !blockId ||
            !searchButtonsVisibility ||
            !searchButtonsIcon ||
            !searchButtonsIconVisibility ||
            !searchButtonsIcon.svg ||
            !searchButtonsIcon.svg.props
        )
            return;
        const selector = `#${blockId}`;

        const styleId = 'force-visible-search-icon-style';
        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        const targetDocument = iframe?.contentDocument || document;

        const el = targetDocument.querySelector(selector);
        if (!el) {
            return;
        }

        // Clean up any old styles
        const old = targetDocument.getElementById(styleId);
        if (old) old.remove();

        if (!targetDocument.getElementById(styleId)) {
            const style = targetDocument.createElement('style');
            style.id = styleId;
            style.innerHTML = `
                  .search-button-icon-wrapper {
                    opacity: 1;
                    visibility: visible;
                    display: inline-flex;
                    transition: opacity 0.3s ease;
                    align-items: center;
                    justify-content: center;
                    pointer-events: none;
                }
                .search-button-icon-wrapper svg {
                    display: inline !important;
                    width: 25px !important;
                    height: auto !important;
                    vertical-align: middle;
                }
                .search-button-icon-wrapper svg path {
                    fill: inherit !important;
                }
                #divi_filter_button.et_pb_button .search-button-icon-wrapper.hover-only {
                    opacity: 0;
                    display: none ;
                }
                #divi_filter_button.et_pb_button:hover .search-button-icon-wrapper.hover-only {
                    opacity: 1;
                    display: inline-flex;
                    align-items: center;

                }
                #divi_filter_button.et_pb_button.align_reset_left{
                    display: flex;
                }
            `;
            targetDocument.head.appendChild(style);
        }

        const buttons = targetDocument.querySelectorAll(
            `#${blockId} #divi_filter_button.et_pb_button`
        );
        if (!buttons.length) return;

        buttons.forEach((btn) => {
            // Remove existing icon
            const existingIcon = btn.querySelector(
                '.search-button-icon-wrapper'
            );
            if (existingIcon) existingIcon.remove();

            // Create icon wrapper
            const iconWrapper = targetDocument.createElement('span');
            iconWrapper.className = 'search-button-icon-wrapper';
            iconWrapper.style.margin = '0px 0px 0px 8px';

            // If hover-only is enabled, add class for CSS
            if (searchButtonsIconShowOnHover) {
                iconWrapper.classList.add('hover-only');
            }

            // Create SVG
            const svg = targetDocument.createElementNS(
                'http://www.w3.org/2000/svg',
                'svg'
            );

            if (searchButtonsIcon.svg && searchButtonsIcon.svg.props) {
                const { viewBox, xmlns, children } =
                    searchButtonsIcon.svg.props;
                if (viewBox) svg.setAttribute('viewBox', viewBox);
                if (xmlns) svg.setAttribute('xmlns', xmlns);

                // Handle children (can be array or object)
                if (children) {
                    const childArray = Array.isArray(children)
                        ? children
                        : [children];
                    childArray.forEach((child) => {
                        if (child?.props?.d) {
                            const path = targetDocument.createElementNS(
                                'http://www.w3.org/2000/svg',
                                'path'
                            );
                            path.setAttribute('d', child.props.d);
                            if (child.props.fillRule)
                                path.setAttribute(
                                    'fill-rule',
                                    child.props.fillRule
                                );
                            if (child.props.clipRule)
                                path.setAttribute(
                                    'clip-rule',
                                    child.props.clipRule
                                );
                            // Apply icon color
                            if (searchButtonsIconColor) {
                                path.setAttribute(
                                    'fill',
                                    searchButtonsIconColor
                                );
                            }
                            svg.appendChild(path);
                        }
                    });
                }
            }

            // Apply icon color to wrapper and SVG
            if (searchButtonsIconColor) {
                iconWrapper.style.color = searchButtonsIconColor; // used via 'inherit'
                svg.style.fill = searchButtonsIconColor;
            }

            iconWrapper.appendChild(svg);

            // Add to button
            if (searchButtonsIconPlacement === 'left') {
                btn.insertBefore(iconWrapper, btn.firstChild);
            } else {
                btn.appendChild(iconWrapper);
            }
        });

        // Cleanup
        return () => {
            buttons.forEach((btn) => {
                const icon = btn.querySelector('.search-button-icon-wrapper');
                if (icon) icon.remove();
            });
        };
    }, [
        attributes.blockSelectorId,
        attributes.searchButtonsIcon,
        attributes.searchButtonsIconColor,
        attributes.searchButtonsIconPlacement,
        attributes.searchButtonsIconVisibility,
        attributes.searchButtonsIconShowOnHover,
        attributes.searchButtonsVisibility,
    ]);

    //reset button style
    useEffect(() => {
        const rawId = attributes.blockSelectorId;
        const blockId =
            typeof rawId === 'string' && rawId.trim().length > 0
                ? rawId.trim()
                : null;
        if (!blockId) return;

        const {
            resetButtonsVisibility,
            resetButtonsBackgroundType,
            resetButtonsBackgroundColor,
            resetButtonsGradientPrimary,
            resetButtonsGradientSecondary,
            resetButtonsGradientType,
            resetButtonsBackgroundImage,
            resetButtonsBackgroundVideo,
            resetButtonsBorder,
            resetButtonsFontStyles,
            resetButtonsTextAlign,
            resetButtonsTextColor,
            resetButtonsFontSize,
            resetButtonsFontWeight,
            resetButtonsLetterSpacing,
            resetButtonsLineHeight,
            resetButtonsTextShadowType,
            resetButtonsTextShadowH,
            resetButtonsTextShadowV,
            resetButtonsTextShadowBlur,
            resetButtonsTextShadowColor,
            resetButtonsSpacing,
            resetButtonsBoxShadowType,
            resetButtonsBoxShadowH,
            resetButtonsBoxShadowV,
            resetButtonsBoxShadowBlur,
            resetButtonsBoxShadowSpread,
            resetButtonsBoxShadowColor,
            resetButtonsBoxShadowPosition,
            resetButtonsAlign,
            resetButtonsIcon,
        } = attributes;

        if (!blockId || !resetButtonsVisibility) return;
        const styleBlockId = `${blockId}-reset-button-style`;
        const selector = `#${blockId} .reset-filters.et_pb_button`;
        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        const targetDocument = iframe?.contentDocument || document;

        const el = targetDocument.querySelector(selector);
        if (!el) {
            return;
        }

        const prev = targetDocument.getElementById(styleBlockId);
        if (prev) prev.remove();
        const style = targetDocument.createElement('style');
        style.id = styleBlockId;
        let css = '';
        console.log('resetButtonsIcon', resetButtonsIcon);
        
        if (resetButtonsIcon && resetButtonsIcon.length > 0) {
            css += `${selector} svg path {
                    fill: inherit !important;
                }`;
        css += `${selector} svg  {
                    display: inline !important;
                    width: 20px !important;
                    height: auto !important;
                    vertical-align: middle;
                }`;
        }
        
        css += `.reset-filters.et_pb_button .reset-filters.hover-only {
                    opacity: 0;
                    display: none !important;
                }`;
               css += `.reset-filters.et_pb_button:hover .reset-filters.hover-only {
                    opacity: 1;
                    display: inline-flex !important;
                }`;

        // Background
        if (
            resetButtonsBackgroundType === 'color' &&
            resetButtonsBackgroundColor
        ) {
            css += `${selector} { background-color: ${resetButtonsBackgroundColor} !important; }`;
        } else if (
            resetButtonsBackgroundType === 'gradient' &&
            resetButtonsGradientPrimary &&
            resetButtonsGradientSecondary
        ) {
            let gradientCSS = '';
            switch (resetButtonsGradientType) {
                case 'linear':
                    gradientCSS = `linear-gradient(to right, ${resetButtonsGradientPrimary}, ${resetButtonsGradientSecondary})`;
                    break;
                case 'radial':
                    gradientCSS = `radial-gradient(circle, ${resetButtonsGradientPrimary}, ${resetButtonsGradientSecondary})`;
                    break;
                case 'elliptical':
                    gradientCSS = `radial-gradient(ellipse at center, ${resetButtonsGradientPrimary}, ${resetButtonsGradientSecondary})`;
                    break;
                case 'conic':
                    gradientCSS = `conic-gradient(from 180deg at center, ${resetButtonsGradientPrimary}, ${resetButtonsGradientSecondary})`;
                    break;
                default:
                    break;
            }
            css += `${selector} { background-image: ${gradientCSS} !important; }`;
        } else if (
            resetButtonsBackgroundType === 'image' &&
            resetButtonsBackgroundImage
        ) {
            css += `${selector} {
            background-image: url(${resetButtonsBackgroundImage});
            background-size: cover;
            background-repeat: no-repeat;
            background-position: center;
        }`;
        }

        // Border
        if (resetButtonsBorder) {
            const {
                style: borderStyle,
                width,
                color,
                side,
                radius,
            } = resetButtonsBorder;

            const sides = {
                top: 'border-top-width',
                right: 'border-right-width',
                bottom: 'border-bottom-width',
                left: 'border-left-width',
            };

            if (side && width !== undefined) {
                css += `${selector} { ${sides[side]}: ${width}px; }`;
            }

            if (side === 'all' && width !== undefined) {
                css += `${selector} { border-width: ${width}px; }`;
            }

            css += `${selector} {
            ${borderStyle ? `border-style: ${borderStyle};` : ''}
            ${color ? `border-color: ${color};` : ''}
            }`;

            if (radius) {
                css += `${selector} {
                ${
                    radius.topLeft !== undefined
                        ? `border-top-left-radius: ${radius.topLeft}px;`
                        : ''
                }
                ${
                    radius.topRight !== undefined
                        ? `border-top-right-radius: ${radius.topRight}px;`
                        : ''
                }
                ${
                    radius.bottomRight !== undefined
                        ? `border-bottom-right-radius: ${radius.bottomRight}px;`
                        : ''
                }
                ${
                    radius.bottomLeft !== undefined
                        ? `border-bottom-left-radius: ${radius.bottomLeft}px;`
                        : ''
                }
            }`;
            }
        }

        // Font - only apply if values differ from default
        const resetButtonsDefaults = {
            textColor: blockJSON.attributes.resetButtonsTextColor.default,
            fontSize: blockJSON.attributes.resetButtonsFontSize.default,
            fontWeight: blockJSON.attributes.resetButtonsFontWeight.default,
            letterSpacing: blockJSON.attributes.resetButtonsLetterSpacing.default,
            lineHeight: blockJSON.attributes.resetButtonsLineHeight.default,
        };
        
        css += `${selector} {`;
        if (resetButtonsTextColor && String(resetButtonsTextColor).trim() !== '' && resetButtonsTextColor !== resetButtonsDefaults.textColor)
            css += `color: ${resetButtonsTextColor} !important;`;
        if (resetButtonsFontSize && resetButtonsFontSize.toString().trim() !== '' && resetButtonsFontSize !== resetButtonsDefaults.fontSize)
            css += `font-size: ${resetButtonsFontSize} !important;`;
        if (resetButtonsFontWeight && resetButtonsFontWeight.toString().trim() !== '' && resetButtonsFontWeight !== resetButtonsDefaults.fontWeight)
            css += `font-weight: ${resetButtonsFontWeight} !important;`;
        if (resetButtonsLetterSpacing && resetButtonsLetterSpacing.toString().trim() !== '' && resetButtonsLetterSpacing !== resetButtonsDefaults.letterSpacing)
            css += `letter-spacing: ${resetButtonsLetterSpacing} !important;`;
        if (resetButtonsLineHeight && resetButtonsLineHeight.toString().trim() !== '' && resetButtonsLineHeight !== resetButtonsDefaults.lineHeight)
            css += `line-height: ${resetButtonsLineHeight} !important;`;
        if (resetButtonsFontStyles) {
            if (resetButtonsFontStyles.italic) css += `font-style: italic;`;
            if (resetButtonsFontStyles.uppercase)
                css += `text-transform: uppercase;`;
            if (resetButtonsFontStyles.capitalize)
                css += `text-transform: capitalize;`;
            if (resetButtonsFontStyles.underline)
                css += `text-decoration: underline;`;
            if (resetButtonsFontStyles.strikethrough)
                css += `text-decoration: line-through;`;
        }
        if (
            resetButtonsTextShadowType !== 'none' &&
            (resetButtonsTextShadowH ||
                resetButtonsTextShadowV ||
                resetButtonsTextShadowBlur ||
                resetButtonsTextShadowColor)
        ) {
            const h = resetButtonsTextShadowH || '0';
            const v = resetButtonsTextShadowV || '0';
            const blur = resetButtonsTextShadowBlur || '0';
            const color = resetButtonsTextShadowColor || 'transparent';
            css += `text-shadow: ${h} ${v} ${blur} ${color} !important;`;
        }
        css += `}`;

        // Text Align
        if (resetButtonsTextAlign) {
            css += `${selector} {
            text-align: ${resetButtonsTextAlign};
        }`;
        }

        // Spacing - only apply if values differ from default
        const defaultSpacing = blockJSON.attributes.resetButtonsSpacing.default;
        if (resetButtonsSpacing) {
            const margin = resetButtonsSpacing.margin || {};
            const padding = resetButtonsSpacing.padding || {};
            
            // Check if spacing differs from default
            const isMarginDifferent = 
                (margin.top !== undefined && margin.top !== defaultSpacing.margin.top) ||
                (margin.right !== undefined && margin.right !== defaultSpacing.margin.right) ||
                (margin.bottom !== undefined && margin.bottom !== defaultSpacing.margin.bottom) ||
                (margin.left !== undefined && margin.left !== defaultSpacing.margin.left);
            
            const isPaddingDifferent =
                (padding.top !== undefined && padding.top !== defaultSpacing.padding.top) ||
                (padding.right !== undefined && padding.right !== defaultSpacing.padding.right) ||
                (padding.bottom !== undefined && padding.bottom !== defaultSpacing.padding.bottom) ||
                (padding.left !== undefined && padding.left !== defaultSpacing.padding.left);
            
            // Only apply spacing CSS if values differ from default
            if (isMarginDifferent || isPaddingDifferent) {
                css += `${selector} {
                ${margin.top !== undefined && margin.top !== defaultSpacing.margin.top ? `margin-top: ${formatSpacingValue(margin.top)};` : ''}
                ${
                    margin.right !== undefined && margin.right !== defaultSpacing.margin.right
                        ? `margin-right: ${formatSpacingValue(margin.right)};`
                        : ''
                }
                ${
                    margin.bottom !== undefined && margin.bottom !== defaultSpacing.margin.bottom
                        ? `margin-bottom: ${formatSpacingValue(margin.bottom)};`
                        : ''
                }
                ${margin.left !== undefined && margin.left !== defaultSpacing.margin.left ? `margin-left: ${formatSpacingValue(margin.left)};` : ''}
                ${padding.top !== undefined && padding.top !== defaultSpacing.padding.top ? `padding-top: ${formatSpacingValue(padding.top)};` : ''}
                ${
                    padding.right !== undefined && padding.right !== defaultSpacing.padding.right
                        ? `padding-right: ${formatSpacingValue(padding.right)};`
                        : ''
                }
                ${
                    padding.bottom !== undefined && padding.bottom !== defaultSpacing.padding.bottom
                        ? `padding-bottom: ${formatSpacingValue(padding.bottom)};`
                        : ''
                }
                ${
                    padding.left !== undefined && padding.left !== defaultSpacing.padding.left
                        ? `padding-left: ${formatSpacingValue(padding.left)};`
                        : ''
                }
            }`;
            }
        }

        // Box Shadow
        if (resetButtonsBoxShadowType !== 'none') {
            const shadow = `${resetButtonsBoxShadowH || 0} ${
                resetButtonsBoxShadowV || 0
            } ${resetButtonsBoxShadowBlur || 0} ${
                resetButtonsBoxShadowSpread || 0
            } ${resetButtonsBoxShadowColor || 'transparent'}`;
            const boxShadow = `${
                resetButtonsBoxShadowPosition === 'inset' ? 'inset ' : ''
            }${shadow}`;
            css += `${selector} {
            box-shadow: ${boxShadow} !important;
        }`;
        }

        // Button Alignment - only apply if alignment differs from default
        const resetButtonsDefaultAlign = blockJSON.attributes.resetButtonsAlign.default;
        if (resetButtonsAlign && resetButtonsAlign !== resetButtonsDefaultAlign) {
            switch (resetButtonsAlign) {
                case 'left':
                    css += `${selector} {
                    margin-left: 0; margin-right: auto; display: flex; align-items:center;";
                        }`;
                    break;
                case 'right':
                    css += `${selector} {
                        margin-left: auto; margin-right: 0; display: flex; align-items:center;";
                    }`;
                    break;
                case 'center':
                default:
                    css += `${selector} {
                    margin-left: auto; margin-right: auto; display: flex; align-items:center;";
                    }`;
                    break;
            }
        }

        style.innerHTML = css;
        targetDocument.head.appendChild(style);

        return () => {
            const cleanup = targetDocument.getElementById(styleBlockId);
            if (cleanup) cleanup.remove();
        };
    }, Object.values(attributes));

    //reset button video background
    useEffect(() => {
        const rawId = attributes.blockSelectorId;
        const blockId =
            typeof rawId === 'string' && rawId.trim().length > 0
                ? rawId.trim()
                : null;
        if (!blockId) return;
        const {
            resetButtonsVisibility,
            resetButtonsBackgroundType,
            resetButtonsBackgroundVideo,
        } = attributes;

        const selector = `#${blockId} .reset-filters.et_pb_button`;

        // Always remove video if hidden or not 'video' background
        if (
            !blockId ||
            !resetButtonsVisibility ||
            resetButtonsBackgroundType !== 'video'
        ) {
            const button = document.querySelector(selector);
            if (button) {
                const video = button.querySelector('video.video-bg');
                if (video) video.remove();
            }
            return;
        }

        // Proceed only if visibility is ON, type is 'video' and URL is provided
        if (!resetButtonsBackgroundVideo) return;

        // Add <video> with delay
        const timeout = setTimeout(() => {
            const button = document.querySelector(selector);
            if (!button || button.querySelector('video.video-bg')) return;

            const video = document.createElement('video');
            video.className = 'video-bg';
            video.src = resetButtonsBackgroundVideo;
            video.autoplay = true;
            video.loop = true;
            video.muted = true;
            video.playsInline = true;

            video.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            z-index: 0;
            pointer-events: none;
        `;

            button.style.position = 'relative';
            button.style.zIndex = '1';

            button.prepend(video);
        }, 500);

        return () => clearTimeout(timeout);
    }, [
        attributes.blockSelectorId,
        attributes.resetButtonsVisibility,
        attributes.resetButtonsBackgroundType,
        attributes.resetButtonsBackgroundVideo,
    ]);

    //reset icon code
    useEffect(() => {
        const rawId = attributes.blockSelectorId;
        const blockId =
            typeof rawId === 'string' && rawId.trim().length > 0
                ? rawId.trim()
                : null;
        if (!blockId) return;
        const {
            resetButtonsVisibility,
            resetButtonsIconVisibility,
            resetButtonsIcon,
            resetButtonsIconColor,
            resetButtonsIconPlacement,
            resetButtonsIconShowOnHover,
        } = attributes;

        if (!blockId || !resetButtonsIconVisibility || !resetButtonsVisibility)
            return;
        const selector = `#${blockId} a.reset-filters.et_pb_button`;
        // const styleId = `${blockId}-design-style`;
        const styleId = 'force-visible-icon-style';
        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        const targetDocument = iframe?.contentDocument || document;

        const el = targetDocument.querySelector(selector);
        if (!el) {
            return;
        }

        // Clean up any old styles
        const old = targetDocument.getElementById(styleId);
        if (old) old.remove();

        const buttons = targetDocument.querySelectorAll('.reset-filters');
        if (!buttons.length) return;

        buttons.forEach((btn) => {
            // Remove existing icon
            const existingIcon = btn.querySelector('.reset-filters');
            if (existingIcon) existingIcon.remove();

            // Remove previous hover handlers
            if (btn._iconHoverHandlers) {
                btn.removeEventListener(
                    'mouseenter',
                    btn._iconHoverHandlers.handleEnter
                );
                btn.removeEventListener(
                    'mouseleave',
                    btn._iconHoverHandlers.handleLeave
                );
                delete btn._iconHoverHandlers;
            }

            // Create icon wrapper
            const iconWrapper = targetDocument.createElement('span');
            iconWrapper.className = 'reset-filters';
            iconWrapper.style.margin = '0 0.3em';
            iconWrapper.style.display = resetButtonsIconShowOnHover
                ? 'none'
                : 'inline-block';
            iconWrapper.style.marginLeft =
                resetButtonsIconPlacement === 'right' ? '8px' : '0';
            iconWrapper.style.marginRight =
                resetButtonsIconPlacement === 'left' ? '8px' : '0';

            // If hover-only is enabled, add class for CSS
            if (resetButtonsIconShowOnHover) {
                iconWrapper.classList.add('hover-only');
            }
// console.log('resetButtonsIconShowOnHover ', resetButtonsIconShowOnHover );

            // Create SVG
            const svg = targetDocument.createElementNS(
                'http://www.w3.org/2000/svg',
                'svg'
            );

            if (resetButtonsIcon.svg && resetButtonsIcon.svg.props) {
                const { viewBox, xmlns, children } = resetButtonsIcon.svg.props;
                if (viewBox) svg.setAttribute('viewBox', viewBox);
                if (xmlns) svg.setAttribute('xmlns', xmlns);

                // Handle children (can be array or object)
                if (children) {
                    const childArray = Array.isArray(children)
                        ? children
                        : [children];
                    childArray.forEach((child) => {
                        if (child?.props?.d) {
                            const path = targetDocument.createElementNS(
                                'http://www.w3.org/2000/svg',
                                'path'
                            );
                            path.setAttribute('d', child.props.d);
                            if (child.props.fillRule)
                                path.setAttribute(
                                    'fill-rule',
                                    child.props.fillRule
                                );
                            if (child.props.clipRule)
                                path.setAttribute(
                                    'clip-rule',
                                    child.props.clipRule
                                );
                            // Apply icon color
                            if (resetButtonsIconColor) {
                                path.setAttribute(
                                    'fill',
                                    resetButtonsIconColor
                                );
                            }
                            svg.appendChild(path);
                        }
                    });
                }
            }

            // Apply icon color to wrapper and SVG
            if (resetButtonsIconColor) {
                iconWrapper.style.color = resetButtonsIconColor; // used via 'inherit'
                svg.style.fill = resetButtonsIconColor;
            }

            iconWrapper.appendChild(svg);

            // Add to button
            if (resetButtonsIconPlacement === 'left') {
                btn.insertBefore(iconWrapper, btn.firstChild);
            } else {
                btn.appendChild(iconWrapper);
            }
        });

        // Cleanup
        return () => {
            buttons.forEach((btn) => {
                const icon = btn.querySelector('.reset-filters');
                if (icon) icon.remove();

                if (btn._iconHoverHandlers) {
                    btn.removeEventListener(
                        'mouseenter',
                        btn._iconHoverHandlers.handleEnter
                    );
                    btn.removeEventListener(
                        'mouseleave',
                        btn._iconHoverHandlers.handleLeave
                    );
                    delete btn._iconHoverHandlers;
                }
            });
        };
    }, [
        attributes.blockSelectorId,
        attributes.resetButtonsVisibility,
        attributes.resetButtonsIconVisibility,
        attributes.resetButtonsIcon,
        attributes.resetButtonsIconColor,
        attributes.resetButtonsIconPlacement,
        attributes.resetButtonsIconShowOnHover,
    ]);

    // Filter parameters

    useEffect(() => {
        const rawId = attributes.blockSelectorId;
        const blockId =
            typeof rawId === 'string' && rawId.trim().length > 0
                ? rawId.trim()
                : null;
        if (!blockId || !attributes.filterParamButtonsVisibility) return;

        const selector = `.filter-param-tags .filter-param-item`;
        const styleBlockId = `filter-parameters-button-style`;
        // const styleId = `${blockId}-design-style`;

        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        const targetDocument = iframe?.contentDocument || document;
        const timeoutId = setTimeout(() => {
            const el = targetDocument.querySelector(selector);
            if (!el) {
                return;
            }
            // Clean up any old styles
            const prev = targetDocument.getElementById(styleBlockId);
            if (prev) prev.remove();

            const styleBlock = targetDocument.createElement('style');
            styleBlock.id = styleBlockId;

            let css = '';

            const {
                filterParamButtonsBackgroundType,
                filterParamButtonsBackgroundColor,
                filterParamButtonsGradientPrimary,
                filterParamButtonsGradientSecondary,
                filterParamButtonsGradientType,
                filterParamButtonsBackgroundImage,
                filterParamButtonsBackgroundVideo,
                filterParamButtonsBorder,
                filterParamButtonsFontStyles,
                filterParamButtonsTextAlign,
                filterParamButtonsTextColor,
                filterParamButtonsFontSize,
                filterParamButtonsFontWeight,
                filterParamButtonsLetterSpacing,
                filterParamButtonsLineHeight,
                filterParamButtonsTextShadowType,
                filterParamButtonsTextShadowH,
                filterParamButtonsTextShadowV,
                filterParamButtonsTextShadowBlur,
                filterParamButtonsTextShadowColor,
                filterParamButtonsSpacing,
                filterParamButtonsBoxShadowType,
                filterParamButtonsBoxShadowH,
                filterParamButtonsBoxShadowV,
                filterParamButtonsBoxShadowBlur,
                filterParamButtonsBoxShadowSpread,
                filterParamButtonsBoxShadowColor,
                filterParamButtonsBoxShadowPosition,
                filterParamButtonsAlign,
            } = attributes;

            // Background
            if (
                filterParamButtonsBackgroundType === 'color' &&
                filterParamButtonsBackgroundColor
            ) {
                css += `${selector} { background-color: ${filterParamButtonsBackgroundColor} !important; }`;
            } else if (
                filterParamButtonsBackgroundType === 'gradient' &&
                filterParamButtonsGradientPrimary &&
                filterParamButtonsGradientSecondary
            ) {
                const gradientMap = {
                    linear: `linear-gradient(to right, ${filterParamButtonsGradientPrimary}, ${filterParamButtonsGradientSecondary})`,
                    radial: `radial-gradient(circle, ${filterParamButtonsGradientPrimary}, ${filterParamButtonsGradientSecondary})`,
                    elliptical: `radial-gradient(ellipse at center, ${filterParamButtonsGradientPrimary}, ${filterParamButtonsGradientSecondary})`,
                    conic: `conic-gradient(from 180deg at center, ${filterParamButtonsGradientPrimary}, ${filterParamButtonsGradientSecondary})`,
                };
                const bg = gradientMap[filterParamButtonsGradientType] || '';
                if (bg) {
                    css += `${selector} { background-image: ${bg} !important; }`;
                }
            } else if (
                filterParamButtonsBackgroundType === 'image' &&
                filterParamButtonsBackgroundImage
            ) {
                css += `${selector} {
                background-image: url(${filterParamButtonsBackgroundImage}) !important;
                background-size: cover;
                background-repeat: no-repeat;
                background-position: center;
            }`;
            } else if (
                filterParamButtonsBackgroundType === 'video' &&
                filterParamButtonsBackgroundVideo
            ) {
                css += `${selector} {
                position: relative;
                overflow: hidden;
            }
            #${blockId} #divi_filter_button.et_pb_button::before {
                content: '';
                position: absolute;
                inset: 0;
                background: url('${filterParamButtonsBackgroundVideo}') no-repeat center center / cover;
                z-index: 0;
            }
            ${selector} {
                position: relative;
                z-index: 1;
            }`;
            }

            // Border
            if (filterParamButtonsBorder) {
                const { style, width, color, side, radius } =
                    filterParamButtonsBorder;

                if (side && width !== undefined) {
                    const sides = {
                        top: 'border-top-width',
                        right: 'border-right-width',
                        bottom: 'border-bottom-width',
                        left: 'border-left-width',
                    };
                    css += `${selector} { ${sides[side]}: ${width}px; }`;
                }

                if (side === 'all' && width !== undefined) {
                    css += `${selector} { border-width: ${width}px; }`;
                }

                css += `${selector} {
                ${style ? `border-style: ${style};` : ''}
                ${color ? `border-color: ${color};` : ''}
            }`;

                if (radius) {
                    css += `${selector} {
                    ${
                        radius.topLeft !== undefined
                            ? `border-top-left-radius: ${radius.topLeft}px;`
                            : ''
                    }
                    ${
                        radius.topRight !== undefined
                            ? `border-top-right-radius: ${radius.topRight}px;`
                            : ''
                    }
                    ${
                        radius.bottomRight !== undefined
                            ? `border-bottom-right-radius: ${radius.bottomRight}px;`
                            : ''
                    }
                    ${
                        radius.bottomLeft !== undefined
                            ? `border-bottom-left-radius: ${radius.bottomLeft}px;`
                            : ''
                    }
                }`;
                }
            }

            // Font styles
            css += `${selector} {`;
            // Font - only apply if values differ from default
            const filterParamButtonsDefaults = {
                textColor: blockJSON.attributes.filterParamButtonsTextColor.default,
                fontSize: blockJSON.attributes.filterParamButtonsFontSize.default,
                fontWeight: blockJSON.attributes.filterParamButtonsFontWeight.default,
                letterSpacing: blockJSON.attributes.filterParamButtonsLetterSpacing.default,
                lineHeight: blockJSON.attributes.filterParamButtonsLineHeight.default,
            };
            
            if (filterParamButtonsTextColor && String(filterParamButtonsTextColor).trim() !== '' && filterParamButtonsTextColor !== filterParamButtonsDefaults.textColor)
                css += `color: ${filterParamButtonsTextColor} !important;`;
            if (filterParamButtonsFontSize && filterParamButtonsFontSize.toString().trim() !== '' && filterParamButtonsFontSize !== filterParamButtonsDefaults.fontSize)
                css += `font-size: ${filterParamButtonsFontSize} !important;`;
            if (filterParamButtonsFontWeight && filterParamButtonsFontWeight.toString().trim() !== '' && filterParamButtonsFontWeight !== filterParamButtonsDefaults.fontWeight)
                css += `font-weight: ${filterParamButtonsFontWeight} !important;`;
            if (filterParamButtonsLetterSpacing && filterParamButtonsLetterSpacing.toString().trim() !== '' && filterParamButtonsLetterSpacing !== filterParamButtonsDefaults.letterSpacing)
                css += `letter-spacing: ${filterParamButtonsLetterSpacing} !important;`;
            if (filterParamButtonsLineHeight && filterParamButtonsLineHeight.toString().trim() !== '' && filterParamButtonsLineHeight !== filterParamButtonsDefaults.lineHeight)
                css += `line-height: ${filterParamButtonsLineHeight} !important;`;
            if (filterParamButtonsFontStyles) {
                if (filterParamButtonsFontStyles.italic)
                    css += `font-style: italic;`;
                if (filterParamButtonsFontStyles.uppercase)
                    css += `text-transform: uppercase;`;
                if (filterParamButtonsFontStyles.capitalize)
                    css += `text-transform: capitalize;`;
                if (filterParamButtonsFontStyles.underline)
                    css += `text-decoration: underline;`;
                if (filterParamButtonsFontStyles.strikethrough)
                    css += `text-decoration: line-through;`;
            }
            if (
                filterParamButtonsTextShadowType !== 'none' &&
                (filterParamButtonsTextShadowH ||
                    filterParamButtonsTextShadowV ||
                    filterParamButtonsTextShadowBlur ||
                    filterParamButtonsTextShadowColor)
            ) {
                const h = filterParamButtonsTextShadowH || '0';
                const v = filterParamButtonsTextShadowV || '0';
                const blur = filterParamButtonsTextShadowBlur || '0';
                const color =
                    filterParamButtonsTextShadowColor || 'transparent';
                css += `text-shadow: ${h} ${v} ${blur} ${color} !important;`;
            }
            css += `}`;

            // Text align
            if (filterParamButtonsTextAlign && String(filterParamButtonsTextAlign).trim() !== '') {
                css += `${selector} { text-align: ${filterParamButtonsTextAlign}; }`;
            }

            // Spacing - only apply if values differ from default
            const filterParamButtonsDefaultSpacing = blockJSON.attributes.filterParamButtonsSpacing.default;
            if (filterParamButtonsSpacing) {
                const { margin = {}, padding = {} } = filterParamButtonsSpacing;
                
                // Check if spacing differs from default
                const isFilterParamButtonsMarginDifferent = 
                    (margin.top !== undefined && margin.top !== filterParamButtonsDefaultSpacing.margin.top) ||
                    (margin.right !== undefined && margin.right !== filterParamButtonsDefaultSpacing.margin.right) ||
                    (margin.bottom !== undefined && margin.bottom !== filterParamButtonsDefaultSpacing.margin.bottom) ||
                    (margin.left !== undefined && margin.left !== filterParamButtonsDefaultSpacing.margin.left);
                
                const isFilterParamButtonsPaddingDifferent =
                    (padding.top !== undefined && padding.top !== filterParamButtonsDefaultSpacing.padding.top) ||
                    (padding.right !== undefined && padding.right !== filterParamButtonsDefaultSpacing.padding.right) ||
                    (padding.bottom !== undefined && padding.bottom !== filterParamButtonsDefaultSpacing.padding.bottom) ||
                    (padding.left !== undefined && padding.left !== filterParamButtonsDefaultSpacing.padding.left);
                
                // Only apply spacing CSS if values differ from default
                if (isFilterParamButtonsMarginDifferent || isFilterParamButtonsPaddingDifferent) {
                    css += `${selector} {
                    ${
                        margin.top !== undefined && margin.top !== filterParamButtonsDefaultSpacing.margin.top
                            ? `margin-top: ${formatSpacingValue(margin.top)};`
                            : ''
                    }
                    ${
                        margin.right !== undefined && margin.right !== filterParamButtonsDefaultSpacing.margin.right
                            ? `margin-right: ${formatSpacingValue(margin.right)};`
                            : ''
                    }
                    ${
                        margin.bottom !== undefined && margin.bottom !== filterParamButtonsDefaultSpacing.margin.bottom
                            ? `margin-bottom: ${formatSpacingValue(margin.bottom)};`
                            : ''
                    }
                    ${
                        margin.left !== undefined && margin.left !== filterParamButtonsDefaultSpacing.margin.left
                            ? `margin-left: ${formatSpacingValue(margin.left)};`
                            : ''
                    }
                    ${
                        padding.top !== undefined && padding.top !== filterParamButtonsDefaultSpacing.padding.top
                            ? `padding-top: ${formatSpacingValue(padding.top)};`
                            : ''
                    }
                    ${
                        padding.right !== undefined && padding.right !== filterParamButtonsDefaultSpacing.padding.right
                            ? `padding-right: ${formatSpacingValue(padding.right)};`
                            : ''
                    }
                    ${
                        padding.bottom !== undefined && padding.bottom !== filterParamButtonsDefaultSpacing.padding.bottom
                            ? `padding-bottom: ${formatSpacingValue(padding.bottom)};`
                            : ''
                    }
                    ${
                        padding.left !== undefined && padding.left !== filterParamButtonsDefaultSpacing.padding.left
                            ? `padding-left: ${formatSpacingValue(padding.left)};`
                            : ''
                    }
                }`;
                }
            }

            // Box shadow
            if (filterParamButtonsBoxShadowType !== 'none') {
                const shadow = `${filterParamButtonsBoxShadowH || 0} ${
                    filterParamButtonsBoxShadowV || 0
                } ${filterParamButtonsBoxShadowBlur || 0} ${
                    filterParamButtonsBoxShadowSpread || 0
                } ${filterParamButtonsBoxShadowColor || 'transparent'}`;
                const boxShadow = `${
                    filterParamButtonsBoxShadowPosition === 'inset'
                        ? 'inset '
                        : ''
                }${shadow}`;
                css += `${selector} {
                box-shadow: ${boxShadow} !important;
            }`;
            }

            // Button alignment - only apply if alignment differs from default
            const filterParamButtonsDefaultAlign = blockJSON.attributes.filterParamButtonsAlign.default;
            if (filterParamButtonsAlign && filterParamButtonsAlign !== filterParamButtonsDefaultAlign) {
                switch (filterParamButtonsAlign) {
                    case 'left':
                        css += `${selector} {
                    margin-left: 0; margin-right: auto; display: flex; align-items:center;";
                        }`;
                        break;
                    case 'right':
                        css += `${selector} {
                        margin-left: auto; margin-right: 0; display: flex; align-items:center;";
                    }`;
                        break;
                    case 'center':
                    default:
                        css += `${selector} {
                    margin-left: auto; margin-right: auto; display: flex; align-items:center;";
                    }`;
                        break;
                }
            }

            styleBlock.innerHTML = css;
            targetDocument.head.appendChild(styleBlock);
        }, 500);
        return () => {
            const cleanup = targetDocument.getElementById(styleBlockId);
            if (cleanup) cleanup.remove();
        };
    }, [...Object.values(attributes), showFilterParameters]);

    // Filter parameters icon
    useEffect(() => {
        const {
            filterParamButtonsIcon,
            filterParamButtonsIconColor,
            filterParamButtonsIconPlacement,
            filterParamButtonsIconShowOnHover,
        } = attributes;

        // Bail if required settings are missing
        if (
            !filterParamButtonsIcon ||
            !filterParamButtonsIcon.svg ||
            !filterParamButtonsIcon.svg.props
        )
            return;

        const selector = `.filter-param-tags .filter-param-item`;

        const styleId = 'force-visible-filter-param-icon-style';
        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        const targetDocument = iframe?.contentDocument || document;
        // Define buttons here so it's available for cleanup
        let buttons = [];
        const timeoutId = setTimeout(() => {
            const el = targetDocument.querySelector(selector);

            if (!el) {
                return;
            }

            // Clean up any old styles
            const old = targetDocument.getElementById(styleId);
            if (old) old.remove();

            if (!targetDocument.getElementById(styleId)) {
                const style = targetDocument.createElement('style');
                style.id = styleId;
                style.innerHTML = `
                  .filter-param-button-icon-wrapper {
                    opacity: 1;
                    visibility: visible;
                    display: inline-flex;
                    transition: opacity 0.3s ease;
                    align-items: center;
                    justify-content: center;
                    pointer-events: none;
                }
                .filter-param-button-icon-wrapper svg {
                    display: inline !important;
                    width: 20px !important;
                    height: auto !important;
                    vertical-align: middle;
                }
                .filter-param-button-icon-wrapper svg path {
                    fill: inherit !important;
                }
                .filter-param-tags .filter-param-item .filter-param-button-icon-wrapper.hover-only {
                    opacity: 0;
                }
                .filter-param-tags .filter-param-item:hover .filter-param-button-icon-wrapper.hover-only {
                    opacity: 1;
                }
            `;
                targetDocument.head.appendChild(style);
            }

            const buttons = targetDocument.querySelectorAll(
                `.filter-param-item .remove-filter`
            );

            if (!buttons.length) return;

            buttons.forEach((btn) => {
                // Remove existing icon
                const existingIcon = btn.querySelector(
                    '.filter-param-button-icon-wrapper'
                );
                if (existingIcon) existingIcon.remove();

                // Create icon wrapper
                const iconWrapper = targetDocument.createElement('span');
                iconWrapper.className = 'filter-param-button-icon-wrapper';
                iconWrapper.style.margin = '0 0.3em';

                // If hover-only is enabled, add class for CSS
                if (filterParamButtonsIconShowOnHover) {
                    iconWrapper.classList.add('hover-only');
                }

                // Create SVG
                const svg = targetDocument.createElementNS(
                    'http://www.w3.org/2000/svg',
                    'svg'
                );

                if (
                    filterParamButtonsIcon.svg &&
                    filterParamButtonsIcon.svg.props
                ) {
                    const { viewBox, xmlns, children } =
                        filterParamButtonsIcon.svg.props;
                    if (viewBox) svg.setAttribute('viewBox', viewBox);
                    if (xmlns) svg.setAttribute('xmlns', xmlns);

                    // Handle children (can be array or object)
                    if (children) {
                        const childArray = Array.isArray(children)
                            ? children
                            : [children];
                        childArray.forEach((child) => {
                            if (child?.props?.d) {
                                const path = targetDocument.createElementNS(
                                    'http://www.w3.org/2000/svg',
                                    'path'
                                );
                                path.setAttribute('d', child.props.d);
                                if (child.props.fillRule)
                                    path.setAttribute(
                                        'fill-rule',
                                        child.props.fillRule
                                    );
                                if (child.props.clipRule)
                                    path.setAttribute(
                                        'clip-rule',
                                        child.props.clipRule
                                    );
                                // Apply icon color
                                if (filterParamButtonsIconColor) {
                                    path.setAttribute(
                                        'fill',
                                        filterParamButtonsIconColor
                                    );
                                }
                                svg.appendChild(path);
                            }
                        });
                    }
                }
                console.log('filterParamButtonsIconColor ', filterParamButtonsIconColor);

                // Apply icon color to wrapper and SVG
                if (filterParamButtonsIconColor) {
                    iconWrapper.style.color = filterParamButtonsIconColor; // used via 'inherit'
                    svg.style.fill = filterParamButtonsIconColor;
                }

                iconWrapper.appendChild(svg);

                // Add to button
                if (filterParamButtonsIconPlacement === 'left') {
                    btn.insertBefore(iconWrapper, btn.firstChild);
                } else {
                    btn.appendChild(iconWrapper);
                }
            });
        }, 500);
        // Cleanup
        return () => {
            buttons.forEach((btn) => {
                const icon = btn.querySelector(
                    '.filter-param-button-icon-wrapper'
                );
                if (icon) icon.remove();
            });
        };
    }, [
        attributes.blockSelectorId,
        attributes.filterParamButtonsIcon,
        attributes.filterParamButtonsIconColor,
        attributes.filterParamButtonsIconPlacement,
        attributes.filterParamButtonsIconVisibility,
        attributes.filterParamButtonsIconShowOnHover,
        attributes.filterParamButtonsVisibility,
        showFilterParameters,
    ]);
    useEffect(() => {
    const rawId = attributes.blockSelectorId;
    const blockId =
        typeof rawId === 'string' && rawId.trim().length > 0
            ? rawId.trim()
            : null;
    if (!blockId) return;

    const { mobileButtonsIconColor } = attributes;
    if (!mobileButtonsIconColor) return;

    const styleBlockId = `${blockId}-mobile-icon-color-style`;
    const selector = `#${blockId} #divi_filter_mobile_trigger svg path`;
    const iframe = document.querySelector('iframe[name="editor-canvas"]');
    const targetDocument = iframe?.contentDocument || document;

    let retryCount = 0;
    const maxRetries = 10;
    const retryDelay = 500;

    const applyStyle = () => {
        // remove previous style
        const prev = targetDocument.getElementById(styleBlockId);
        if (prev) prev.remove();

        // create and apply new style
        const style = targetDocument.createElement('style');
        style.id = styleBlockId;
        style.innerHTML = `${selector} { fill: ${mobileButtonsIconColor}; }`;
        targetDocument.head.appendChild(style);
    };

    const checkAndApply = () => {
        const el = targetDocument.querySelector(selector);
        if (el) {
            applyStyle();
        } else if (retryCount < maxRetries) {
            retryCount++;
            setTimeout(checkAndApply, retryDelay);
        }
    };

    // If element is already loaded → apply instantly
    const existingEl = targetDocument.querySelector(selector);
    if (existingEl) {
        applyStyle();
    } else {
        // Element not ready yet → wait and retry
        setTimeout(checkAndApply, retryDelay);
    }

    return () => {
        const cleanup = targetDocument.getElementById(styleBlockId);
        if (cleanup) cleanup.remove();
    };
}, [attributes.blockSelectorId, attributes.mobileButtonsIconColor]);

   
    useEffect(() => {
        const rawId = attributes.blockSelectorId;
        const blockId =
            typeof rawId === 'string' && rawId.trim().length > 0
                ? rawId.trim()
                : null;
        if (!blockId) return;

        const { filterPostsBorder } = attributes;
        if (!filterPostsBorder) return;

        const { style, width, color, side, radius = {} } = filterPostsBorder;
        const selector = `#${blockId} .wrap_divi_filter_post`;
        const styleId = `${blockId}-wrapper-border-style`;

        // Remove old style block if exists
        const old = document.getElementById(styleId);
        if (old) old.remove();

        const styleTag = document.createElement('style');
        styleTag.id = styleId;

        let css = `${selector} {`;

        if (style && style !== 'none') css += `border-style: ${style};`;
        if (color) css += `border-color: ${color};`;

        if (typeof width === 'number') {
            if (side && side !== 'all') {
                const map = {
                    top: 'border-top-width',
                    right: 'border-right-width',
                    bottom: 'border-bottom-width',
                    left: 'border-left-width',
                };
                if (map[side]) css += `${map[side]}: ${width}px;`;
            } else {
                css += `border-width: ${width}px;`;
            }
        }

        css += `}`;

        // Border radius
        const radiusCSS = [];
        if (radius.topLeft !== undefined)
            radiusCSS.push(`border-top-left-radius: ${radius.topLeft}px;`);
        if (radius.topRight !== undefined)
            radiusCSS.push(`border-top-right-radius: ${radius.topRight}px;`);
        if (radius.bottomRight !== undefined)
            radiusCSS.push(
                `border-bottom-right-radius: ${radius.bottomRight}px;`
            );
        if (radius.bottomLeft !== undefined)
            radiusCSS.push(
                `border-bottom-left-radius: ${radius.bottomLeft}px;`
            );

        if (radiusCSS.length) {
            css += `${selector} { ${radiusCSS.join(' ')} }`;
        }

        styleTag.innerHTML = css;
        document.head.appendChild(styleTag);

        return () => {
            const cleanup = document.getElementById(styleId);
            if (cleanup) cleanup.remove();
        };
    }, [attributes.blockSelectorId, attributes.filterPostsBorder]);

    // style Spacing settings
    useEffect(() => {
        const rawId = attributes.blockSelectorId;
        const blockId =
            typeof rawId === 'string' && rawId.trim().length > 0
                ? rawId.trim()
                : null;
        if (!blockId) return;

        const spacing = attributes.filterPostsSpacing;
        const sizing = attributes.filterPostsSizingGroup;
        if (!spacing) return;

        const { margin = {}, padding = {} } = spacing;
        const { Align } = sizing || {};

        const selector = `#${blockId} .wrap_divi_filter_post`;
        const styleId = `${blockId}-wrapper-spacing-style`;

        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        const targetDocument = iframe?.contentDocument || document;

        const el = targetDocument.querySelector(selector);
        if (!el) {
            return;
        }

        // Check if user has changed any margin or padding
        const spacingIsTouched =
            Object.values(margin).some(
                (val) => val !== undefined && Number(val) !== 0
            ) ||
            Object.values(padding).some(
                (val) => val !== undefined && Number(val) !== 0
            );
        const alignmentNeeded = !spacingIsTouched && Align;

        // Only add style tag if needed
        if (!spacingIsTouched && !alignmentNeeded) return;

        // Clean up any old styles
        const old = targetDocument.getElementById(styleId);
        if (old) old.remove();

        const styleTag = targetDocument.createElement('style');
        styleTag.id = styleId;

        let css = `${selector} { display: block !important;`;

        // Only output spacing that is non-zero
        if (margin.top !== undefined && margin.top !== 0)
            css += `margin-top: ${margin.top}px !important;`;
        if (margin.right !== undefined && margin.right !== 0)
            css += `margin-right: ${margin.right}px !important;`;
        if (margin.bottom !== undefined && margin.bottom !== 0)
            css += `margin-bottom: ${margin.bottom}px !important;`;
        if (margin.left !== undefined && margin.left !== 0)
            css += `margin-left: ${margin.left}px !important;`;

        if (padding.top !== undefined && padding.top !== 0)
            css += `padding-top: ${padding.top}px !important;`;
        if (padding.right !== undefined && padding.right !== 0)
            css += `padding-right: ${padding.right}px !important;`;
        if (padding.bottom !== undefined && padding.bottom !== 0)
            css += `padding-bottom: ${padding.bottom}px !important;`;
        if (padding.left !== undefined && padding.left !== 0)
            css += `padding-left: ${padding.left}px !important;`;

        // Alignment fallback (only if no margins defined)
        if (!margin.left && !margin.right && Align) {
            if (Align === 'center') {
                css += `margin-left: auto !important; margin-right: auto !important;`;
            } else if (Align === 'right') {
                css += `margin-left: auto !important; margin-right: 0 !important;`;
            } else if (Align === 'left') {
                css += `margin-left: 0 !important; margin-right: auto !important;`;
            }
        }

        css += `}`;

        styleTag.innerHTML = css;
        targetDocument.head.appendChild(styleTag);

        return () => {
            const cleanup = targetDocument.getElementById(styleId);
            if (cleanup) cleanup.remove();
        };
    }, [
        attributes.blockSelectorId,
        attributes.filterPostsSpacing,
        attributes.filterPostsSizingGroup,
    ]);

    //Sizing Settings
    useEffect(() => {
        const rawId = attributes.blockSelectorId;
        const blockId =
            typeof rawId === 'string' && rawId.trim().length > 0
                ? rawId.trim()
                : null;
        if (!blockId) return;

        const sizing = attributes.filterPostsSizingGroup;
        if (!sizing) return;

        const { Width, MaxWidth, Height, MinHeight, MaxHeight, Align } = sizing;

        const selector = `#${blockId}`;
        const styleId = `${blockId}-wrapper-sizing-style`;

        // Detect iframe-safe editor head
        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        const targetDocument = iframe?.contentDocument || document;

        const el = targetDocument.querySelector(selector);
        if (!el) {
            return;
        }

        // Remove previous style if any
        const old = targetDocument.getElementById(styleId);
        if (old) old.remove();

        const styleTag = targetDocument.createElement('style');
        styleTag.id = styleId;

        let css = `${selector} { display: block !important;`;

        if ( Width)
            css += `width: ${Width} !important;`;
        if ( MaxWidth )
            css += `max-width: ${MaxWidth} !important;`;
        if ( Height )
            css += `height: ${Height} !important;`;
        if ( MinHeight && MinHeight.toString().trim() !== '' && /\d/.test(MinHeight.toString()) )
            css += `min-height: ${MinHeight} !important;`;
        if ( MaxHeight && MaxHeight.toString().trim() !== '' && /\d/.test(MaxHeight.toString()) )
            css += `max-height: ${MaxHeight} !important;`;

        // Handle horizontal alignment via margin
        if (Align === 'center') {
            css += `margin-left: auto !important; margin-right: auto !important;`;
        } else if (Align === 'right') {
            css += `margin-left: auto !important; margin-right: 0 !important;`;
        } else if (Align === 'left') {
            css += `margin-left: 0 !important; margin-right: auto !important;`;
        }

        css += `}`;

        styleTag.innerHTML = css;
        targetDocument.head.appendChild(styleTag);

        return () => {
            const cleanup = targetDocument.getElementById(styleId);
            if (cleanup) cleanup.remove();
        };
    }, [attributes.blockSelectorId, attributes.filterPostsSizingGroup]);

    //Box Shadow
    useEffect(() => {
        const rawId = attributes.blockSelectorId;
        const blockId =
            typeof rawId === 'string' && rawId.trim().length > 0
                ? rawId.trim()
                : null;
        if (!blockId) return;

        const {
            filterPostsBoxShadowType,
            filterPostsBoxShadowH,
            filterPostsBoxShadowV,
            filterPostsBoxShadowBlur,
            filterPostsBoxShadowSpread,
            filterPostsBoxShadowColor,
            filterPostsBoxShadowPosition,
        } = attributes;

        // Don't apply if no type is defined or 'none'
        if (!filterPostsBoxShadowType || filterPostsBoxShadowType === 'none')
            return;

        const selector = `#${blockId} .wrap_divi_filter_post`;
        const styleId = `${blockId}-wrapper-boxshadow-style`;

        // Get iframe-safe document
        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        const targetDocument = iframe?.contentDocument || document;

        const el = targetDocument.querySelector(selector);
        if (!el) {
            return;
        }

        // Remove old style
        const old = targetDocument.getElementById(styleId);
        if (old) old.remove();

        const styleTag = targetDocument.createElement('style');
        styleTag.id = styleId;

        const h = filterPostsBoxShadowH || '0';
        const v = filterPostsBoxShadowV || '0';
        const blur = filterPostsBoxShadowBlur || '0';
        const spread = filterPostsBoxShadowSpread || '0';
        const color = filterPostsBoxShadowColor || 'rgba(0,0,0,0.2)';
        const inset =
            filterPostsBoxShadowPosition === 'innerShadow' ? 'inset ' : '';

        const boxShadow = `${inset}${h} ${v} ${blur} ${spread} ${color}`;

        const css = `${selector} {
        box-shadow: ${boxShadow} !important;
    }`;

        styleTag.innerHTML = css;
        targetDocument.head.appendChild(styleTag);

        return () => {
            const cleanup = targetDocument.getElementById(styleId);
            if (cleanup) cleanup.remove();
        };
    }, [
        attributes.blockSelectorId,
        attributes.filterPostsBoxShadowType,
        attributes.filterPostsBoxShadowH,
        attributes.filterPostsBoxShadowV,
        attributes.filterPostsBoxShadowBlur,
        attributes.filterPostsBoxShadowSpread,
        attributes.filterPostsBoxShadowColor,
        attributes.filterPostsBoxShadowPosition,
    ]);

    // Background (Color, Image, Gradient)
    useEffect(() => {
        const rawId = attributes.blockSelectorId;
        const blockId =
            typeof rawId === 'string' && rawId.trim().length > 0
                ? rawId.trim()
                : null;
        if (!blockId) return;

        const {
            backgroundType,
            backgroundColor,
            backgroundImage,
            gradientPrimary,
            gradientSecondary,
            gradientType,
        } = attributes;

        if (!backgroundType) return;

        const selector = `#${blockId}`;
        const styleId = `${blockId}-wrapper-bg-style`;

        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        const targetDocument = iframe?.contentDocument || document;

        const el = targetDocument.querySelector(selector);
        if (!el) {
            return;
        }

        const old = targetDocument.getElementById(styleId);
        if (old) old.remove();

        const styleTag = targetDocument.createElement('style');
        styleTag.id = styleId;

        let css = `${selector} {`;

        if (backgroundType === 'color' && backgroundColor) {
            css += `background-color: ${backgroundColor} !important;`;
        } else if (
            backgroundType === 'gradient' &&
            gradientPrimary &&
            gradientSecondary
        ) {
            let gradientCSS = '';
            switch (gradientType) {
                case 'linear':
                    gradientCSS = `linear-gradient(to right, ${gradientPrimary}, ${gradientSecondary})`;
                    break;
                case 'radial':
                    gradientCSS = `radial-gradient(circle, ${gradientPrimary}, ${gradientSecondary})`;
                    break;
                case 'elliptical':
                    gradientCSS = `radial-gradient(ellipse at center, ${gradientPrimary}, ${gradientSecondary})`;
                    break;
                case 'conic':
                    gradientCSS = `conic-gradient(from 180deg at center, ${gradientPrimary}, ${gradientSecondary})`;
                    break;
                default:
                    break;
            }
            if (gradientCSS) {
                css += `background-image: ${gradientCSS} !important;`;
            }
        } else if (backgroundType === 'image' && backgroundImage) {
            css += `
            background-image: url(${backgroundImage});
            background-size: cover;
            background-repeat: no-repeat;
            background-position: center;
        `;
        }

        css += `}`;

        styleTag.innerHTML = css;
        targetDocument.head.appendChild(styleTag);

        return () => {
            const cleanup = targetDocument.getElementById(styleId);
            if (cleanup) cleanup.remove();
        };
    }, [
        attributes.blockSelectorId,
        attributes.backgroundType,
        attributes.backgroundColor,
        attributes.backgroundImage,
        attributes.gradientPrimary,
        attributes.gradientSecondary,
        attributes.gradientType,
    ]);

    //Background Video
    useEffect(() => {
        const rawId = attributes.blockSelectorId;
        const blockId =
            typeof rawId === 'string' && rawId.trim().length > 0
                ? rawId.trim()
                : null;
        if (!blockId) return;

        const { backgroundType, backgroundVideo } = attributes;
        if (backgroundType !== 'video' || !backgroundVideo) return;

        const selector = `#${blockId}`;
        const iframe = document.querySelector('iframe[name="editor-canvas"]');
        const targetDocument = iframe?.contentDocument || document;

        const el = targetDocument.querySelector(selector);
        if (!el) {
            return;
        }

        // Remove existing video if any
        const oldVideo = el.querySelector('video.wrapper-video-bg');
        if (oldVideo) oldVideo.remove();

        // Create and style video element
        const video = document.createElement('video');
        video.className = 'wrapper-video-bg';
        video.src = backgroundVideo;
        video.autoplay = true;
        video.loop = true;
        video.muted = true;
        video.playsInline = true;

        video.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        z-index: 0;
        pointer-events: none;
    `;

        // Ensure wrapper is positioned
        el.style.position = 'relative';
        el.style.zIndex = '1';

        // Insert video
        el.prepend(video);

        return () => {
            const wrapper = targetDocument.querySelector(selector);
            const cleanupVideo = wrapper?.querySelector(
                'video.wrapper-video-bg'
            );
            if (cleanupVideo) cleanupVideo.remove();
        };
    }, [
        attributes.blockSelectorId,
        attributes.backgroundType,
        attributes.backgroundVideo,
    ]);

    return (
        <>
            <div 
                {...blockProps}
                id={blockSelectorId}
                className={blockProps.className || ''}
            >
                {mobileToggle === 'on' && mobileToggleStyle === 'button' && (
                    <a
                        id='divi_filter_mobile_trigger'
                        className={`admin-filter-post-block-editor mobile_toggle_trigger et_pb_button ${toggleStickyPosition}`}
                        data-toggle_text={mobileToggleHideText}
                        onClick={handleMobileToggleClick}
                    >
                        {toggleBtnText}
                    </a>
                )}


                {/* Filter container */}
                <div
                    className={`et_pb_row wrap_divi_filter_post ${hasSlideFilter}`}
                >
                    <div className={`et_pb_column ${slideDefaultClass}`}>
                        <div className={moduleClasses}>
                            <div className='et_pb_module_inner'>
                                <div
                                    id='divi_filter'
                                    className={`et_pb_contact divi_filter_module ${toggleBtnClass}`}
                                    data-countself={countself}
                                    {...(appearance === 'slide' && toggleSlideElementID
                                        ? {
                                              'data-slide_toggler': toggleSlideElementID,
                                              ...(toggleSlideCloseText
                                                  ? {
                                                        'data-slide_hide_text':
                                                            toggleSlideCloseText,
                                                    }
                                                  : {}),
                                          }
                                        : {})}
                                >
                                    <form>
                                        <div className='ajax-filter-results'></div>
                                        <div>
                                            <div {...innerBlocksProps} />
                                        </div>
                                    </form>

                                    <div
                                        className={`button_container ${alignResetClass}`}
                                    >
                                        {updateType === 'update_button' && (
                                            <button
                                                id='divi_filter_button'
                                                className={`et_pb_button ${alignSearchClass}`}
                                                type='button'
                                            >
                                                {buttonText}
                                            </button>
                                        )}
                                        <a
                                            className='reset-filters et_pb_button'
                                            href=''
                                        >
                                            {resetText}
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <InspectorControls key='setting'>
                    <div className='custom-tab-header'>
                        <button
                            className={activeTab === 'content' ? 'active' : ''}
                            onClick={() => setActiveTab('content')}
                        >
                            {__('Content', 'divi-ajax-filter')}
                        </button>
                        <button
                            className={activeTab === 'design' ? 'active' : ''}
                            onClick={() => setActiveTab('design')}
                        >
                            {__('Design', 'divi-ajax-filter')}
                        </button>
                    </div>

                    {activeTab === 'content' && (
                        <ContentSetting
                            attributes={attributes}
                            setAttributes={setAttributes}
                            onChangeToggleControl={onChangeToggleControl}
                        />
                    )}

                    {activeTab === 'design' && (
                        <DesignSetting
                            attributes={attributes}
                            setAttributes={setAttributes}
                            onChangeToggleControl={onChangeToggleControl}
                        />
                    )}
                </InspectorControls>
        </>
    );
}
