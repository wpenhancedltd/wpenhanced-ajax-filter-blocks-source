import { __ } from '@wordpress/i18n';
import { useState, useEffect, useRef } from '@wordpress/element';
import '../shared/store';
import './editor.scss';
import {
    InspectorControls,
    useBlockProps,
    store as blockEditorStore,
} from '@wordpress/block-editor';
import { useSelect, useDispatch } from '@wordpress/data';
import { Spinner } from '@wordpress/components';

import ContentSetting from './components/content/ContentSetting';
import DesignSetting from './components/design/DesignSetting';
import { loadExternalResources } from './utils/common';
import { isPro } from './../shared/isPro';
import blockJSON from './block.json';

export default function Edit({ attributes, setAttributes, clientId, name }) {
    const {
        blockSelectorId,
        selectEnableSelect2,
        filterType,
        rangeBreakPointer,
        rangePrettify,
        rangePrettifySeparator,
        showParamaters,
        filterTaxonomyType,
        filter,
    } = attributes;

    const [activeTab, setActiveTab] = useState('content');
    const [renderedContent, setRenderedContent] = useState(null);
    const containerRef = useRef();

    const { setShowFilterParameters, setFilterPostItemsAttributes } = useDispatch('divi-ajax-filter/shared');

    useEffect(() => {
        if (showParamaters === 'no' || !showParamaters)
            setShowFilterParameters(null);
    }, [showParamaters]);

    useEffect(() => {
        setFilterPostItemsAttributes(attributes)
    }, [attributes]);

    // Initialize script tags from rendered content, to container.ref
    const initRenderScriptTags = () => {
        const scripts = containerRef.current.querySelectorAll('script');
        scripts.forEach((script) => {
            const newScript = document.createElement('script');
            // Copy attributes
            for (let attr of script.attributes) {
                newScript.setAttribute(attr.name, attr.value);
            }
            // Copy inline script content
            newScript.text = script.text;
            // Append <script> so it executes
            containerRef.current.appendChild(newScript);
        });
    };

    const onChangeToggleControl = (attributeName) => (newVal) => {
        setAttributes({ [attributeName]: newVal });
    };

    const parentPostType = useSelect(
        (select) => {
            const { getBlockParentsByBlockName, getBlock } =
                select(blockEditorStore);
            const parents = getBlockParentsByBlockName(
                clientId,
                'divi-ajax-filter/filter-posts'
            );
            if (parents.length > 0) {
                const parentBlock = getBlock(parents[0]);
                return parentBlock?.attributes?.postType;
            }
            return null;
        },
        [clientId]
    );

    const blockProps = useBlockProps();
    const blockPropsId = blockProps.id;
    
    if (!isPro()) {
        if (filterTaxonomyType !== 'all_cat_sub') {
            setAttributes({
                filterTaxonomyType:
                    blockJSON?.attributes?.filterTaxonomyType?.default,
            });
        }
    }
    
    useEffect(() => {
        if (!blockSelectorId && blockPropsId) {
            setAttributes({ blockSelectorId: blockPropsId });
        }
    }, [blockSelectorId, blockPropsId]);

    useEffect(() => {
        if (parentPostType && attributes.postType !== parentPostType) {
            setAttributes({ postType: parentPostType });
        }
    }, [parentPostType]);
    
    
    useEffect(() => {
        if ((filter === 'productprice' || filter === 'productweight') && filterType !== 'number_range') {
            setAttributes({ filterType: 'number_range' });
        } else if (filter === 'published_date' && filterType !== 'date_range') {
            setAttributes({ filterType: 'date_range' });
        }
    }, [filter, filterType, setAttributes]);

    useEffect(() => {
        if (typeof diviFilter === 'undefined' || !containerRef?.current) {
            return;
        }
        // Load Select2 resources dynamically
        if (
            selectEnableSelect2 &&
            diviFilter.de_df_select2_js_url &&
            diviFilter.de_df_select2_css_url
        ) {
            loadExternalResources(
                containerRef.current,
                diviFilter.de_df_select2_js_url,
                diviFilter.de_df_select2_css_url
            );
        }
        // Load Date Range Picker resources dynamically
        if (
            filterType == 'date_range' &&
            diviFilter.de_df_daterangepicker_js_url &&
            diviFilter.de_df_daterangepicker_css_url &&
            diviFilter.de_df_moment_js_url
        ) {
            loadExternalResources(
                containerRef.current,
                diviFilter.de_df_moment_js_url
            );
            loadExternalResources(
                containerRef.current,
                diviFilter.de_df_daterangepicker_js_url,
                diviFilter.de_df_daterangepicker_css_url
            );
        }
        // Load Ion Range Slider resources dynamically
        if (
            filterType == 'number_range' &&
            diviFilter.de_df_ion_rangeSlider_js_url &&
            diviFilter.de_df_ion_rangeSlider_css_url
        ) {
            loadExternalResources(
                containerRef.current,
                diviFilter.de_df_ion_rangeSlider_js_url,
                diviFilter.de_df_ion_rangeSlider_css_url
            );
        }
    }, [selectEnableSelect2, renderedContent, filterType]);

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

                const result = await res.json();
                const modifiedHtml = result.rendered.replace(
                    /href="[^"]*"/g,
                    'href="javascript:void(0);"'
                );
                setRenderedContent(modifiedHtml);

                setTimeout(() => {
                    initRenderScriptTags();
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
                            containerRef.current.appendChild(script);

                            // Loop through each filter container
                            containerRef.current
                                .querySelectorAll('.search_filter_cont')
                                .forEach(function (filterElement) {
                                    // Skip any block with 'no_filter_params'
                                    if (
                                        filterElement.closest(
                                            '.no_filter_params'
                                        )
                                    )
                                        return;

                                    // Handle checkbox or radio inputs
                                    const inputs =
                                        filterElement.querySelectorAll(
                                            'input[type="checkbox"], input[type="radio"]'
                                        );
                                    let firstValidInput = null;

                                    for (let input of inputs) {
                                        if (
                                            input.value &&
                                            input.value.toLowerCase() !== 'all'
                                        ) {
                                            firstValidInput = input;
                                            break;
                                        }
                                    }

                                    if (firstValidInput) {
                                        const dataName =
                                            firstValidInput.getAttribute(
                                                'data-name'
                                            ) || 'unknown';
                                        const value = firstValidInput.value;
                                        const labelEl =
                                            filterElement.querySelector(
                                                `label[for="${firstValidInput.id}"]`
                                            );
                                        const labelText = labelEl
                                            ? labelEl.textContent.trim()
                                            : value;

                                        const tag = document.createElement('p');
                                        tag.className = `filter-param-item param-${dataName}`;
                                        tag.setAttribute(
                                            'data-filter',
                                            dataName
                                        );
                                        tag.setAttribute(
                                            'data-type',
                                            firstValidInput.type
                                        );
                                        tag.setAttribute('data-value', value);
                                        tag.innerHTML = `${capitalize(
                                            dataName
                                        )}: ${labelText}<span class="remove-filter"></span>`;

                                        setShowFilterParameters(tag);
                                    }

                                    // Handle select dropdown
                                    const select =
                                        filterElement.querySelector('select');
                                    if (select) {
                                        let validOption = null;
                                        for (let option of select.options) {
                                            const val = option.value
                                                .trim()
                                                .toLowerCase();
                                            if (val && val !== 'all') {
                                                validOption = option;
                                                break;
                                            }
                                        }

                                        if (validOption) {
                                            const value = validOption.value;
                                            const labelText =
                                                validOption.textContent.trim();
                                            const dataName =
                                                select.getAttribute(
                                                    'data-name'
                                                ) || 'unknown';

                                            const tag =
                                                document.createElement('p');
                                            tag.className = `filter-param-item param-${dataName}`;
                                            tag.setAttribute(
                                                'data-filter',
                                                dataName
                                            );
                                            tag.setAttribute(
                                                'data-type',
                                                'select'
                                            );
                                            tag.setAttribute(
                                                'data-value',
                                                value
                                            );
                                            tag.innerHTML = `${capitalize(
                                                dataName
                                            )}: ${labelText}<span class="remove-filter"></span>`;

                                            setShowFilterParameters(tag);
                                        }
                                    }
                                });
                            function capitalize(str) {
                                return (
                                    str.charAt(0).toUpperCase() + str.slice(1)
                                );
                            }
                        }
                    }
                }, 500);

                } catch (error) {
                    console.error('Block render fetch error:', error);
                }
            };
            fetchRenderedContent();
        }, 300); // 300ms debounce
        return () => clearTimeout(fetchTimeout.current);
    }, [attributes, name]);

    if (!renderedContent) {
        return (
            <div {...blockProps}>
                <Spinner />
            </div>
        );
    }

    const { selectBlock } = useDispatch(blockEditorStore);

    const selectBlockInEditor = (id) => {
        selectBlock(id);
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
                        clientId={clientId}
                        attributes={attributes}
                        setAttributes={setAttributes}
                        onChangeToggleControl={onChangeToggleControl}
                        parentPostType={parentPostType}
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
                ref={containerRef}
                onClick={() => {
                    selectBlockInEditor(clientId);
                }}
                dangerouslySetInnerHTML={{ __html: renderedContent }}
            />
        </>
    );
}