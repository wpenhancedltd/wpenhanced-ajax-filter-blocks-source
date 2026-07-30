import { __, sprintf } from '@wordpress/i18n';
import {
    PanelBody,
    SelectControl,
    TextControl,
    Tooltip,
    ToggleControl,
    Flex,
    FlexItem,
    RadioControl,
    Button,
} from '@wordpress/components';
import { applyFilters } from '@wordpress/hooks';
import blockJSON from '../../block.json';
import ResetPanel from '../../../global/ResetPanel';
import UpgradeToPro from '../../../global/UpgradeToPro';
export default function MainSettingsPanel({
    postTypes,
    selectedPostTypes,
    setSelectedPostTypes,
    togglePostType,
    attributes,
    setAttributes,
    taxonomies,
    onChangeToggleControl,
    loopTemplatesCustomOptions,
}) {
    const {
        loopStyle,
        loopTemplates,
        shortcodeName,
        mainLoop,
        disableProductsHasCat,
        includeCurrentTerms,
        groupPosts,
        groupingTaxonomy,
        showEmptyOnLoad,
        noResultsText,
        inCategoryLoop,
        loopTemplatesCustom,
    } = attributes;

    const getContentNoun = () => {
        if (!selectedPostTypes || selectedPostTypes.length === 0) {
            return __('posts', 'divi-ajax-filter');
        }
        
        if (selectedPostTypes.length > 1 || selectedPostTypes.includes('auto-detect')) {
            return __('posts', 'divi-ajax-filter');
        }
        
        const selectedType = selectedPostTypes[0];
        
        if (selectedType === 'product' || selectedType === 'product_variation') {
            return __('products', 'divi-ajax-filter');
        }
        if (selectedType === 'post') {
            return __('posts', 'divi-ajax-filter');
        }
        
        const postTypeOption = postTypes.find(pt => pt.value === selectedType);
        if (postTypeOption && postTypeOption.label) {
            return postTypeOption.label.toLowerCase();
        }
        
        return __('posts', 'divi-ajax-filter');
    };

    const contentNoun = getContentNoun();

    const resetSettings = () => {
        let defaultPostTypes = blockJSON.attributes.postType.default;
        // Normalize to array
        if (!Array.isArray(defaultPostTypes)) {
            defaultPostTypes = defaultPostTypes ? [defaultPostTypes] : [];
        }

        // Unselect all currently selected post types
        selectedPostTypes.forEach((type) => {
            if (!defaultPostTypes.includes(type)) {
                togglePostType(type); // Unselect types not in default
            }
        });

        // Select only the default post type(s)
        defaultPostTypes.forEach((type) => {
            if (!selectedPostTypes.includes(type)) {
                togglePostType(type); // Select default if not already selected
            }
        });
        setAttributes({
            loopStyle: blockJSON.attributes.loopStyle.default,
            loopTemplates: blockJSON.attributes.loopTemplates.default,
            shortcodeName: blockJSON.attributes.shortcodeName.default,
            mainLoop: blockJSON.attributes.mainLoop.default,
            disableProductsHasCat:
                blockJSON.attributes.disableProductsHasCat.default,
            includeCurrentTerms:
                blockJSON.attributes.includeCurrentTerms.default,
            groupPosts: blockJSON.attributes.groupPosts.default,
            groupingTaxonomy: blockJSON.attributes.groupingTaxonomy.default,
            showEmptyOnLoad: blockJSON.attributes.showEmptyOnLoad.default,
            noResultsText: blockJSON.attributes.noResultsText.default,
            // inCategoryLoop: blockJSON.attributes.inCategoryLoop.default,
        });
    };
    const isDifferentFromDefault = () => {
        let defaultPostTypes = blockJSON.attributes.postType.default || [];
        if (!Array.isArray(defaultPostTypes)) {
            defaultPostTypes = defaultPostTypes ? [defaultPostTypes] : [];
        }

        const selected = selectedPostTypes || [];
        const postTypesDifferent =
            selected.length !== defaultPostTypes.length ||
            selected.some((type) => !defaultPostTypes.includes(type));
        return (
            postTypesDifferent ||
            loopStyle !== blockJSON.attributes.loopStyle.default ||
            loopTemplates !== blockJSON.attributes.loopTemplates.default ||
            shortcodeName !== blockJSON.attributes.shortcodeName.default ||
            mainLoop !== blockJSON.attributes.mainLoop.default ||
            disableProductsHasCat !==
                blockJSON.attributes.disableProductsHasCat.default ||
            includeCurrentTerms !==
                blockJSON.attributes.includeCurrentTerms.default ||
            groupPosts !== blockJSON.attributes.groupPosts.default ||
            groupingTaxonomy !==
                blockJSON.attributes.groupingTaxonomy.default ||
            showEmptyOnLoad !== blockJSON.attributes.showEmptyOnLoad.default ||
            noResultsText !== blockJSON.attributes.noResultsText.default
            // inCategoryLoop !== blockJSON.attributes.inCategoryLoop.default
        );
    };

    return (
        <PanelBody
            title={__('Main Setting', 'divi-ajax-filter')}
            initialOpen={true}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p className='customize-control-title-wrapper'>
                <strong>{__('Post Type', 'divi-ajax-filter')}</strong>
                <div>
                    {applyFilters(
                        'divi_ajax_filter_upgrade_to_pro_control',
                        <UpgradeToPro
                            title={__('Post Type', 'divi-ajax-filter')}
                            description={__(
                                'Multiple post types selection feature is not available with the free version. Please upgrade to pro to get all the advanced features.',
                                'divi-ajax-filter'
                            )}
                        />
                    )}
                    <Tooltip
                        text={__(
                            'Choose the post type/s to display.',
                            'divi-ajax-filter'
                        )}
                    >
                        <span
                            className='dashicons dashicons-editor-help'
                            style={{ cursor: 'pointer' }}
                        ></span>
                    </Tooltip>
                </div>
            </p>
            {postTypes.length > 0 ? (
                applyFilters(
                    'divi_ajax_filter_al_post_type_control',
                    <RadioControl
                        selected={selectedPostTypes[0]}
                        options={postTypes.map(({ label, value }) => ({
                            label,
                            value,
                        }))}
                        onChange={(value) => {
                            setAttributes({ postType: value }); // send as string
                            setSelectedPostTypes([value]);
                        }}
                        __nextHasNoMarginBottom={true}
                    />,
                    {
                        postTypes,
                        selectedPostTypes,
                        togglePostType,
                    }
                )
            ) : (
                <p>{__('Loading post types...', 'divi-ajax-filter')}</p>
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Loop Style', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Choose the style of the loop.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <SelectControl
                value={loopStyle}
                options={[
                    {
                        label: __('Loop Templates', 'divi-ajax-filter'),
                        value: 'on',
                    },
                    {
                        label: __('Custom Layout', 'divi-ajax-filter'),
                        value: 'off',
                    },
                    {
                        label: __('Shortcode', 'divi-ajax-filter'),
                        value: 'shortcode',
                    },
                ]}
                onChange={(value) => setAttributes({ loopStyle: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            {loopStyle === 'on' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Loop Templates', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose the loop template you want to use.',
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{
                                    cursor: 'pointer',
                                    marginLeft: '5px',
                                }}
                            ></span>
                        </Tooltip>
                    </p>
                    <SelectControl
                        value={loopTemplates}
                        options={[
                            {
                                label: __('Blog Style', 'divi-ajax-filter'),
                                value: 'divi-blog',
                            },
                            {
                                label: __('Minimal List', 'divi-ajax-filter'),
                                value: 'minimal-list',
                            },
                            {
                                label: __(
                                    'Background Image',
                                    'divi-ajax-filter'
                                ),
                                value: 'image-background',
                            },
                            ...(selectedPostTypes.includes('product') ||
                            selectedPostTypes.includes('product_variation')
                                ? [
                                      {
                                          label: __(
                                              'Shop Style',
                                              'divi-ajax-filter'
                                          ),
                                          value: 'product-default',
                                      },
                                  ]
                                : []),
                            {
                                label: __(
                                    'Custom Template (Advanced Users or Developers)',
                                    'divi-ajax-filter'
                                ),
                                value: 'custom-template',
                            },
                        ]}
                        onChange={(value) =>
                            setAttributes({ loopTemplates: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            {loopStyle === 'shortcode' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Shortcode', 'divi-ajax-filter')}</strong>
                        <Tooltip
                            text={__(
                                'Enter the shortcode name you want to use (without brackets).',
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{ cursor: 'pointer', marginLeft: '5px' }}
                            ></span>
                        </Tooltip>
                    </p>
                    <TextControl
                        value={shortcodeName}
                        onChange={(value) =>
                            setAttributes({ shortcodeName: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            {loopTemplates === 'custom-template' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Custom Template', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose the custom template you want to use.',
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{
                                    cursor: 'pointer',
                                    marginLeft: '5px',
                                }}
                            ></span>
                        </Tooltip>
                    </p>
                    <SelectControl
                        value={loopTemplatesCustom}
                        options={loopTemplatesCustomOptions}
                        onChange={(value) =>
                            setAttributes({ loopTemplatesCustom: value })
                        }
                        disabled={taxonomies.length === 0}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem isBlock={true}>
                    <Flex justify='space-between' align='center'>
                        <span>{__('Is Main Loop?', 'divi-ajax-filter')}</span>
                        <Tooltip
                            text={__(
                                'Choose if you want to make this loop as main loop on the page – the filter will affect this loop as well as get the query from the page.',
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{ cursor: 'pointer' }}
                            />
                        </Tooltip>
                    </Flex>
                </FlexItem>
                <FlexItem style={{ maxWidth: '32px' }}>
                    <ToggleControl
                        checked={mainLoop}
                        onChange={onChangeToggleControl('mainLoop')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {divi_ajax_filter_global_data?.isWooActive && <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem>
                    <Flex justify='space-between' align='center'>
                        <span className='custom-control-label-wrapper'>
                            {sprintf(
                                __('Disable %s when term has child terms?', 'divi-ajax-filter'),
                                contentNoun
                            )}
                        </span>
                        <Tooltip
                            text={__(
                                'If you are on a taxonomy term page (category, tag, or custom taxonomy) and the term has child terms, you can disable the content from being shown with this setting.',
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{ cursor: 'pointer' }}
                            />
                        </Tooltip>
                    </Flex>
                </FlexItem>
                <FlexItem style={{ minWidth: '32px' }}>
                    <ToggleControl
                        checked={disableProductsHasCat}
                        onChange={onChangeToggleControl(
                            'disableProductsHasCat'
                        )}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex> }

            <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem>
                    <Flex justify='space-between' align='center'>
                        <span>
                            {__(
                                'Show all posts for current term',
                                'divi-ajax-filter'
                            )}
                        </span>
                        <Tooltip
                            text={__(
                                'Enable this setting to show all posts and custom posts that are associated with the current term. For example, if this setting is enabled on a category page, all posts that have been assigned to that category will be displayed.',
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{ cursor: 'pointer' }}
                            />
                        </Tooltip>
                    </Flex>
                </FlexItem>
                <FlexItem style={{ maxWidth: '32px' }}>
                    <ToggleControl
                        checked={includeCurrentTerms}
                        onChange={onChangeToggleControl('includeCurrentTerms')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem>
                    <Flex justify='space-between' align='center'>
                        <span>
                            {__('Group Posts by Taxonomy?', 'divi-ajax-filter')}
                        </span>
                        <div>
                            {applyFilters(
                                'divi_ajax_filter_upgrade_to_pro_control',
                                <UpgradeToPro
                                    title={__(
                                        'Group Posts by Taxonomy?',
                                        'divi-ajax-filter'
                                    )}
                                />
                            )}
                            <Tooltip
                                text={__(
                                    'Enable this setting to group posts by taxonomy. For example, it will group posts by category, taxonomy or tag.',
                                    'divi-ajax-filter'
                                )}
                            >
                                <span
                                    className='dashicons dashicons-editor-help'
                                    style={{
                                        cursor: 'pointer',
                                    }}
                                />
                            </Tooltip>
                        </div>
                    </Flex>
                </FlexItem>
                <FlexItem style={{ maxWidth: '32px' }}>
                    {applyFilters(
                        'divi_ajax_filter_al_group_posts_control',
                        <ToggleControl
                            checked={groupPosts}
                            onChange={onChangeToggleControl('groupPosts')}
                            disabled={true}
                            __nextHasNoMarginBottom={true}
                        />,
                        { groupPosts, onChangeToggleControl }
                    )}
                </FlexItem>
            </Flex>

            {groupPosts && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Grouping Taxonomy', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose the taxonomy to group the posts by.',
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{
                                    cursor: 'pointer',
                                    marginLeft: '5px',
                                }}
                            ></span>
                        </Tooltip>
                    </p>
                    <SelectControl
                        value={groupingTaxonomy}
                        options={taxonomies.map((tax) => ({
                            label: tax.label,
                            value: tax.name,
                        }))}
                        onChange={(value) =>
                            setAttributes({ groupingTaxonomy: value })
                        }
                        disabled={taxonomies.length === 0}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem>
                    <Flex justify='space-between' align='center'>
                        <span>
                            {__('Show Empty on Load', 'divi-ajax-filter')}
                        </span>
                        <div>
                            {applyFilters(
                                'divi_ajax_filter_upgrade_to_pro_control',
                                <UpgradeToPro
                                    title={__(
                                        'Show Empty on Load',
                                        'divi-ajax-filter'
                                    )}
                                />
                            )}
                            <Tooltip
                                text={__(
                                    'Enable this setting to show the empty state when the loop is first loaded. It will only show posts when the filter is applied.',
                                    'divi-ajax-filter'
                                )}
                            >
                                <span
                                    className='dashicons dashicons-editor-help'
                                    style={{
                                        cursor: 'pointer',
                                    }}
                                />
                            </Tooltip>
                        </div>
                    </Flex>
                </FlexItem>
                <FlexItem style={{ maxWidth: '32px' }}>
                    {applyFilters(
                        'divi_ajax_filter_al_show_empty_onload_control',
                        <ToggleControl
                            checked={showEmptyOnLoad}
                            onChange={onChangeToggleControl('showEmptyOnLoad')}
                            disabled={true}
                            __nextHasNoMarginBottom={true}
                        />,
                        { showEmptyOnLoad, onChangeToggleControl }
                    )}
                </FlexItem>
            </Flex>

            <p className='customize-control-title-wrapper'>
                <strong>{__('No Posts Text', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Enter the text to display when there are no posts to show',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <TextControl
                value={noResultsText}
                onChange={(value) => setAttributes({ noResultsText: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            {/* <Flex direction='column' justify='flex-start'>
                <FlexItem style={{ maxWidth: '32px' }}>
                    <ToggleControl
                        checked={inCategoryLoop}
                        onChange={onChangeToggleControl('inCategoryLoop')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
                <FlexItem>
                    <div>
                        <span>
                            {__(
                                'Inside Category Loop Layout?',
                                'divi-ajax-filter'
                            )}
                        </span>
                        <Tooltip
                            text={__(
                                'If you are tring to show posts that are inside in the category and this is inside a category module loop layout, enable this.',
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{ cursor: 'pointer'  }}
                            />
                        </Tooltip>
                    </div>
                </FlexItem>
            </Flex> */}
        </PanelBody>
    );
}
