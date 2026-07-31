import { __ } from '@wordpress/i18n';
import '../shared/store';
import {
    useBlockProps,
    InspectorControls,
    store as blockEditorStore,
} from '@wordpress/block-editor';
import { useState, useEffect, useRef } from '@wordpress/element';
import { useDispatch, useSelect } from '@wordpress/data';
import './editor.scss';

import ContentSetting from './components/content/ContentSetting';
import DesignSetting from './components/design/DesignSetting';
import TemplatePickerModal from './components/TemplatePickerModal';

import { 
    getAllDesignTemplates, 
    getAllQueryTemplates,
    isWooCommerceActive 
} from '../../../../includes/shared/utils/template-utils';
import AjaxFilterStorage from '../../../../includes/shared/helpers/ajax-filter-storage';

const STORAGE_KEY = 'divi-ajax-filter-template-picker-dismissed-forever';

const toPascalCase = (value = '') => {
    if (!value) return '';
    return value
        .replace(/[_-]+/g, ' ')
        .split(' ')
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');
};

const resolveBlockAttributeKey = (groupName, baseKey, currentAttrs) => {
    if (!baseKey) return null;
    const has = (key) => Object.prototype.hasOwnProperty.call(currentAttrs, key);
    const pascal = toPascalCase(baseKey);

    const groupCandidates = {
        post: [
            baseKey,
            `post${pascal}`,
        ],
        loopTemplate: [
            baseKey,
            `loop${pascal}`,
        ],
        grid: [
            baseKey,
            `grid${pascal}`,
        ],
        listGrid: [
            baseKey,
            `listGrid${pascal}`,
        ],
        preloader: [
            `preloader${pascal}`,
            baseKey,
        ],
        noResults: [
            `noResults${pascal}`,
            baseKey,
        ],
        loadMore: [
            `loadMore${pascal}`,
            baseKey,
        ],
        showSortingMenu: [
            baseKey === 'enable' ? 'showSortingMenu' : `showSortingMenu${pascal}`,
            baseKey,
        ],
        resultCount: [
            `resultCount${pascal}`,
            baseKey,
        ],
        map: [
            `map${pascal}`,
            baseKey,
        ],
        elements: [
            baseKey,
            `loopTemplates${pascal}`,
        ],
        productLoopTitle: [baseKey],
        productLoopPrice: [baseKey],
        loopMetaLinks: [baseKey],
        buttonLoopTemplate: [baseKey],
        cartButtonLoopTemplate: [baseKey],
    };

    const candidates = groupCandidates[groupName] || [baseKey];
    const match = candidates.find((candidate) => has(candidate));
    return match || null;
};

const normalizeTemplateValue = (incomingValue, currentValue) => {
    if (currentValue === undefined) return incomingValue;

    if (typeof currentValue === 'boolean') {
        if (incomingValue === 'on') return true;
        if (incomingValue === 'off') return false;
        return Boolean(incomingValue);
    }

    if (typeof currentValue === 'number') {
        const next = Number(incomingValue);
        return Number.isNaN(next) ? currentValue : next;
    }

    if (Array.isArray(currentValue)) {
        if (Array.isArray(incomingValue)) return incomingValue;
        if (incomingValue === '' || incomingValue === null || incomingValue === undefined) return [];
        if (typeof incomingValue === 'string') {
            return incomingValue
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean);
        }
        return [incomingValue];
    }

    if (typeof currentValue === 'string') {
        if (Array.isArray(incomingValue)) {
            return incomingValue.join(',');
        }
        if (incomingValue === null || incomingValue === undefined) return '';
        if (typeof incomingValue === 'object') return currentValue;
        return String(incomingValue);
    }

    return incomingValue;
};

const applyTemplateSettingsToBlockAttrs = (templateObj, attrs) => {
    if (!templateObj?.settings) {
        return { ...attrs };
    }

    const nextAttrs = { ...attrs };
    Object.entries(templateObj.settings).forEach(([groupName, settings]) => {
        if (!Array.isArray(settings)) return;

        settings.forEach((setting) => {
            if (!setting?.path?.diviPath) return;
            const targetKey = resolveBlockAttributeKey(
                groupName,
                setting.path.gutenbergPath,
                nextAttrs
            );

            if (!targetKey) return;

            let valueToUse = setting.value;
            if (setting.gutenbergValue !== undefined) {
                valueToUse = setting.gutenbergValue;
            }

            nextAttrs[targetKey] = normalizeTemplateValue(
                valueToUse,
                nextAttrs[targetKey]
            );
        });
    });

    return nextAttrs;
};

export default function Edit({ attributes, setAttributes, name, clientId }) {
    const { blockSelectorId, postType, columns, columnsTablet, columnsMobile, gridStyle, customGutter, customGutterGap, customGutterGapUnit, customGutterColumns, customGutterColumnsUnit } = attributes;

    const archiveLoopContainerRef = useRef();
    const [activeTab, setActiveTab] = useState('content');
    const [renderedContent, setRenderedContent] = useState(null);
    const [showTemplateModal, setShowTemplateModal] = useState(false);
    const hasCheckedModal = useRef(false);
    const showFilterParameters = useSelect(
        (select) => select('divi-ajax-filter/shared').getShowFilterParameters(),
        []
    );

    const blockProps = useBlockProps();
    const blockPropsId = blockProps.id;

    useEffect(() => {
        if (!blockSelectorId && blockPropsId) {
            setAttributes({ blockSelectorId: blockPropsId });
        }
    }, [blockSelectorId, blockPropsId]);

    useEffect(() => {
        if (hasCheckedModal.current) return;
        hasCheckedModal.current = true;

        const storage = new AjaxFilterStorage(STORAGE_KEY, 365 * 24 * 60 * 60);
        const isDismissed = storage.getData();
        const legacyDismissKey = new AjaxFilterStorage('divi-ajax-filter-template-picker-dismissed', 365 * 24 * 60 * 60);
        const isLegacyDismissed = legacyDismissKey.getData();
        const bodyClasses = document.body.className;
        const pageIdMatch = bodyClasses.match(/(?:page-id|postid)-\d+/);
        const pageId = pageIdMatch ? pageIdMatch[0].match(/\d+/)?.[0] : '0';
        const pageKey = `divi-ajax-filter-template-picker-shown-page-${pageId}`;
        const pageStorage = new AjaxFilterStorage(pageKey, 30 * 24 * 60 * 60);
        const shownOnPage = pageStorage.getData();
        
        const isNewBlock = !blockSelectorId || (
            attributes.loopTemplates === 'divi-blog' &&
            attributes.postType === 'post' &&
            attributes.gridStyle === 'grid' &&
            attributes.columns === 4
        );
        
        if (isNewBlock && !isDismissed && !isLegacyDismissed && !shownOnPage) {
            pageStorage.setData(true);
            setShowTemplateModal(true);
        }
    }, [blockSelectorId, attributes.loopTemplates, attributes.postType, attributes.gridStyle, attributes.columns]);

    const onChangeToggleControl = (attributeName) => (newVal) => {
        setAttributes({ [attributeName]: newVal });
    };

    useEffect(() => {
        if (!archiveLoopContainerRef?.current) return;
        const container =
            archiveLoopContainerRef?.current.querySelector(
                '.filter-param-tags'
            );
        if (container && showFilterParameters) {
            container.innerHTML = '';
            container.appendChild(showFilterParameters);
        } else {
            if (container) {
                container.innerHTML = '';
            }
        }
    }, [showFilterParameters, archiveLoopContainerRef, renderedContent]);

    // Update column classes immediately when columns change (without waiting for server render)
    useEffect(() => {
        if (!archiveLoopContainerRef?.current || !renderedContent) return;
        
        // Only update if grid style is not 'list' (list view doesn't use columns)
        if (gridStyle === 'list') return;
        
        // Use requestAnimationFrame to ensure DOM is ready
        const updateColumnClasses = () => {
            const container = archiveLoopContainerRef.current;
            if (!container) return;
            
            const deskCols = columns || 4;
            const tabCols = columnsTablet || 2;
            const mobCols = columnsMobile || 1;
            
            // Update .divi-filter-loop-container elements
            const loopContainers = container.querySelectorAll('.divi-filter-loop-container');
            loopContainers.forEach((loopContainer) => {
                // Remove existing column classes
                loopContainer.classList.remove(
                    'col-desk-1', 'col-desk-2', 'col-desk-3', 'col-desk-4', 'col-desk-5', 'col-desk-6',
                    'col-tab-1', 'col-tab-2', 'col-tab-3', 'col-tab-4', 'col-tab-5', 'col-tab-6',
                    'col-mob-1', 'col-mob-2', 'col-mob-3', 'col-mob-4', 'col-mob-5', 'col-mob-6'
                );
                
                // Add new column classes
                loopContainer.classList.add(
                    `col-desk-${deskCols}`,
                    `col-tab-${tabCols}`,
                    `col-mob-${mobCols}`
                );
            });
            
            // Also update the wrapper container classes if it exists
            const wrapperContainers = container.querySelectorAll('.divi-filter-archive-loop-container');
            wrapperContainers.forEach((wrapperContainer) => {
                // Remove existing column classes
                wrapperContainer.classList.remove(
                    'col-desk-1', 'col-desk-2', 'col-desk-3', 'col-desk-4', 'col-desk-5', 'col-desk-6',
                    'col-tab-1', 'col-tab-2', 'col-tab-3', 'col-tab-4', 'col-tab-5', 'col-tab-6',
                    'col-mob-1', 'col-mob-2', 'col-mob-3', 'col-mob-4', 'col-mob-5', 'col-mob-6'
                );
                
                // Add new column classes
                wrapperContainer.classList.add(
                    `col-desk-${deskCols}`,
                    `col-tab-${tabCols}`,
                    `col-mob-${mobCols}`
                );
            });
        };
        
        // Immediately try to update
        updateColumnClasses();
        
        // Also update after a small delay to catch cases where DOM hasn't fully updated
        const timeoutId = setTimeout(updateColumnClasses, 50);
        
        return () => clearTimeout(timeoutId);
    }, [columns, columnsTablet, columnsMobile, gridStyle, renderedContent]);

    // Update gutter gaps immediately when they change (without waiting for server render)
    useEffect(() => {
        if (!archiveLoopContainerRef?.current || !renderedContent) return;
        
        // Use requestAnimationFrame to ensure DOM is ready
        const updateGutterGaps = () => {
            const container = archiveLoopContainerRef.current;
            if (!container) return;
            
            // Only update if custom gutter is enabled
            if (!customGutter) {
                // If custom gutter is disabled, remove inline styles to revert to default
                const loopContainers = container.querySelectorAll('.divi-filter-archive-loop');
                loopContainers.forEach((loopContainer) => {
                    // Remove from direct children (not .no-results-layout)
                    const directChildren = Array.from(loopContainer.children).filter(
                        child => !child.classList.contains('no-results-layout')
                    );
                    directChildren.forEach((child) => {
                        child.style.rowGap = '';
                        child.style.columnGap = '';
                    });
                    
                    // Remove from .loop-grid elements
                    const loopGrids = loopContainer.querySelectorAll('.loop-grid');
                    loopGrids.forEach((grid) => {
                        grid.style.rowGap = '';
                        grid.style.columnGap = '';
                    });
                });
                return;
            }
            
            const rowGap = customGutterGap || 25;
            const columnGap = customGutterColumns || 25;
            const rowGapUnit = customGutterGapUnit || 'px';
            const columnGapUnit = customGutterColumnsUnit || 'px';
            const rowGapValue = `${rowGap}${rowGapUnit}`;
            const columnGapValue = `${columnGap}${columnGapUnit}`;
            
            // Update styles matching render.php CSS selector:
            // .divi-filter-archive-loop > :not(.no-results-layout)
            // .divi-filter-archive-loop .loop-grid
            const loopContainers = container.querySelectorAll('.divi-filter-archive-loop');
            loopContainers.forEach((loopContainer) => {
                // Update direct children (not .no-results-layout)
                const directChildren = Array.from(loopContainer.children).filter(
                    child => !child.classList.contains('no-results-layout')
                );
                directChildren.forEach((child) => {
                    child.style.rowGap = rowGapValue;
                    child.style.columnGap = columnGapValue;
                });
                
                // Update .loop-grid elements
                const loopGrids = loopContainer.querySelectorAll('.loop-grid');
                loopGrids.forEach((grid) => {
                    grid.style.rowGap = rowGapValue;
                    grid.style.columnGap = columnGapValue;
                });
            });
        };
        
        // Immediately try to update
        updateGutterGaps();
        
        // Also update after a small delay to catch cases where DOM hasn't fully updated
        const timeoutId = setTimeout(updateGutterGaps, 50);
        
        return () => clearTimeout(timeoutId);
    }, [customGutter, customGutterGap, customGutterGapUnit, customGutterColumns, customGutterColumnsUnit, renderedContent]);

    // Debounce fetchRenderedContent to avoid multiple rapid API calls
    const fetchTimeout = useRef();
    useEffect(() => {
        if (fetchTimeout.current) {
            clearTimeout(fetchTimeout.current);
        }
        fetchTimeout.current = setTimeout(() => {
            const fetchRenderedContent = async () => {
            try {
                const res = await fetch(
                    `${window.wpApiSettings.root}wp/v2/block-renderer/${name}`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-WP-Nonce':
                                window.wpApiSettings?.nonce || window._wpNonce,
                        },
                        body: JSON.stringify({
                            attributes,
                            context: 'edit',
                        }),
                    }
                );
                
                if (!res.ok) {
                    const errorText = await res.text();
                    console.error('Block render API error:', res.status, res.statusText);
                    setRenderedContent('<div>Error rendering block preview</div>');
                    return;
                }
                
                const result = await res.json();
                
                if (!result || !result.rendered) {
                    console.error('Invalid block render response:', result);
                    setRenderedContent('<div>Error: Invalid response from server</div>');
                    return;
                }
                
                const modifiedHtml = result.rendered.replace(
                    /href="[^"]*"/g,
                    'href="javascript:void(0);"'
                );
                setRenderedContent(modifiedHtml);
                setTimeout(() => {
                    // Dynamically load divi-filter.min.js just like wp_enqueue_script
                    if (
                        typeof diviFilter !== 'undefined' &&
                        diviFilter.de_df_plugin_url
                    ) {
                        const scriptUrl = diviFilter.de_df_plugin_url;
                        if (
                            !document.querySelector(
                                `script[src="${scriptUrl}"]`
                            )
                        ) {
                            const script = document.createElement('script');
                            script.src = scriptUrl;
                            script.async = true;
                            script.onload = () => {};
                            script.onerror = () => {};
                            archiveLoopContainerRef.current.appendChild(script);       
                        }
                    }
                }, 500);
            
            } catch (error) {
                console.error('Block render fetch error:', error);
                setRenderedContent('<div>Error loading block preview</div>');
            }
        };

        fetchRenderedContent();
        }, 300); // 300ms debounce
        return () => clearTimeout(fetchTimeout.current);
    }, [attributes]);

    const { selectBlock } = useDispatch(blockEditorStore);

    const selectBlockInEditor = (id) => {
        selectBlock(id);
    };

    const handleSelectTemplates = (designTemplate, queryTemplate) => {
        // Keep Gutenberg template mapping separate from Divi 5 path handling.
        // We map template settings onto real Gutenberg block attribute IDs.
        let nextAttrs = { ...attributes };
        nextAttrs = applyTemplateSettingsToBlockAttrs(designTemplate, nextAttrs);
        nextAttrs = applyTemplateSettingsToBlockAttrs(queryTemplate, nextAttrs);
        setAttributes(nextAttrs);
        setShowTemplateModal(false);
    };

    const handleCloseModal = () => {
        setShowTemplateModal(false);
    };

    return (
        <>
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
                        onOpenTemplateModal={() => setShowTemplateModal(true)}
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

            <div
                {...blockProps}
                className={postType === 'product'
                    ? `${blockProps.className || ''} woocommerce-uses-block-theme woocommerce-block-theme-has-button-styles woocommerce-js woocommerce`.trim()
                    : blockProps.className || ''}
                ref={archiveLoopContainerRef}
                onClick={() => {
                    selectBlockInEditor(clientId);
                }}
                dangerouslySetInnerHTML={{ __html: renderedContent }}
            />

            <TemplatePickerModal
                isOpen={showTemplateModal}
                onClose={handleCloseModal}
                onSelectTemplates={handleSelectTemplates}
                designTemplates={getAllDesignTemplates(isWooCommerceActive())}
                queryTemplates={getAllQueryTemplates(isWooCommerceActive())}
                isWooCommerceActive={isWooCommerceActive()}
            />
        </>
    );
}
