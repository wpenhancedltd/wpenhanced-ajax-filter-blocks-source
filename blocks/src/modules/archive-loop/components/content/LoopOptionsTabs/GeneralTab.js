import { __ } from '@wordpress/i18n';
import {
    SelectControl,
    TextControl,
    ToggleControl,
    Tooltip,
    Flex,
    FlexItem,
} from '@wordpress/components';
import { applyFilters } from '@wordpress/hooks';
import blockJSON from '../../../block.json';
import ResetPanel from '../../../../global/ResetPanel';
import UpgradeToPro from '../../../../global/UpgradeToPro';
export default function GeneralTab({
    attributes,
    setAttributes,
    selectedPostTypes,
    taxonomies,
    onChangeToggleControl,
    renderSelect,
}) {
    const isWooActive = window.divi_ajax_filter_global_data?.isWooActive || false;
    
    const {
        postStatus,
        postIncludeCurrentPost,
        postCount,
        stockStatus,
        recentlyPurchased,
        recentlyPurchasedDays,
        productType,
        authorFilter,
        onSaleToggle,
        featuredProductsOnly,
        ratingMin,
        priceRangeMin,
        priceRangeMax,
        postOffset,
        loopStyle,
        loopTemplates,
        displayType,
        relatedPostContent,
        relatedPostCategories,
        relatedContentTags,
        relatedTaxonomy,
        relatedPostObject,
        specificPostObject,
        relatedACF,
        linkedPostACF,
        excludeSticky,
        relationshipDirection,
        stickyPostsBehavior,
    } = attributes;

    const isDifferentFromDefault = () => {
        return (
            postStatus !== blockJSON.attributes.postStatus.default ||
            postIncludeCurrentPost !==
                blockJSON.attributes.postIncludeCurrentPost.default ||
            postCount !== blockJSON.attributes.postCount.default ||
            stockStatus !== blockJSON.attributes.stockStatus.default ||
            onSaleToggle !== blockJSON.attributes.onSaleToggle.default ||
            featuredProductsOnly !== blockJSON.attributes.featuredProductsOnly.default ||
            ratingMin !== blockJSON.attributes.ratingMin.default ||
            priceRangeMin !== blockJSON.attributes.priceRangeMin.default ||
            priceRangeMax !== blockJSON.attributes.priceRangeMax.default ||
            postOffset !== blockJSON.attributes.postOffset.default ||
            displayType !== blockJSON.attributes.displayType.default ||
            relatedPostContent !==
                blockJSON.attributes.relatedPostContent.default ||
            relatedPostCategories !==
                blockJSON.attributes.relatedPostCategories.default ||
            relatedContentTags !==
                blockJSON.attributes.relatedContentTags.default ||
            JSON.stringify(authorFilter) !== JSON.stringify(blockJSON.attributes.authorFilter.default) ||
            JSON.stringify(relatedTaxonomy) !== JSON.stringify(blockJSON.attributes.relatedTaxonomy.default) ||
            relatedPostObject !==
                blockJSON.attributes.relatedPostObject.default ||
            specificPostObject !==
                blockJSON.attributes.specificPostObject.default ||
            relatedACF !== blockJSON.attributes.relatedACF.default ||
            linkedPostACF !== blockJSON.attributes.linkedPostACF.default
        );
    };
    const resetSettings = () => {
        setAttributes({
            postStatus: blockJSON.attributes.postStatus.default,
            postIncludeCurrentPost:
                blockJSON.attributes.postIncludeCurrentPost.default,
            postCount: blockJSON.attributes.postCount.default,
            stockStatus: blockJSON.attributes.stockStatus.default,
            onSaleToggle: blockJSON.attributes.onSaleToggle.default,
            featuredProductsOnly: blockJSON.attributes.featuredProductsOnly.default,
            ratingMin: blockJSON.attributes.ratingMin.default,
            priceRangeMin: blockJSON.attributes.priceRangeMin.default,
            priceRangeMax: blockJSON.attributes.priceRangeMax.default,
            postOffset: blockJSON.attributes.postOffset.default,
            displayType: blockJSON.attributes.displayType.default,
            relatedPostContent: blockJSON.attributes.relatedPostContent.default,
            relatedPostCategories:
                blockJSON.attributes.relatedPostCategories.default,
            relatedContentTags: blockJSON.attributes.relatedContentTags.default,
            authorFilter: blockJSON.attributes.authorFilter.default,
            relatedTaxonomy: blockJSON.attributes.relatedTaxonomy.default,
            relatedPostObject: blockJSON.attributes.relatedPostObject.default,
            specificPostObject: blockJSON.attributes.specificPostObject.default,
            relatedACF: blockJSON.attributes.relatedACF.default,
            linkedPostACF: blockJSON.attributes.linkedPostACF.default,
        });
    };
    return (
        <>
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p className='customize-control-title-wrapper'>
                <strong>{__('Post Status', 'divi-ajax-filter')}</strong>

                <Tooltip
                    text={__(
                        'Choose the post status you want to display.',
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
                value={postStatus}
                options={[
                    {
                        label: __('Published', 'divi-ajax-filter'),
                        value: 'publish',
                    },
                    {
                        label: __('Pending', 'divi-ajax-filter'),
                        value: 'pending',
                    },
                    { label: __('Draft', 'divi-ajax-filter'), value: 'draft' },
                    {
                        label: __('Private', 'divi-ajax-filter'),
                        value: 'private',
                    },
                    {
                        label: __('Future', 'divi-ajax-filter'),
                        value: 'future',
                    },
                ]}
                onChange={(value) => setAttributes({ postStatus: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <p className='customize-control-title-wrapper'>
                <strong>{__('Query Filters', 'divi-ajax-filter')}</strong>

                <Tooltip
                    text={__(
                        'Choose whether this module should respect global WordPress query filters.',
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
                value={postStatus}
                options={[
                    {
                        label: __('Default', 'divi-ajax-filter'),
                        value: 'auto',
                    },
                    {
                        label: __('Ignore', 'divi-ajax-filter'),
                        value: 'ignore',
                    },
                ]}
                onChange={(value) => setAttributes({ postStatus: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem isBlock={true}>
                    <Flex justify='space-between' align='center'>
                        <span>
                            {__('Include Current Post', 'divi-ajax-filter')}
                        </span>
                        <Tooltip
                            text={__(
                                'Include the current post in the loop.',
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
                        checked={postIncludeCurrentPost}
                        onChange={onChangeToggleControl(
                            'postIncludeCurrentPost'
                        )}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            <p className='customize-control-title-wrapper'>
                <strong>
                    {__('Post Count', 'divi-ajax-filter')}
                </strong>
                <Tooltip
                    text={__(
                        'Choose the number of posts to display.',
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
                value={postCount}
                onChange={(value) =>
                    setAttributes({ postCount: parseInt(value) || 0 })
                }
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            {isWooActive && (selectedPostTypes.includes('product') ||
                selectedPostTypes.includes('product_variation')) &&
                loopStyle === 'on' &&
                loopTemplates === 'product-default' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Stock Status', 'divi-ajax-filter')}</strong>
                        <Tooltip
                            text={__(
                                'Select the stock status of the product.',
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
                        value={stockStatus}
                        options={[
                            {
                                label: __('Please Select', 'divi-ajax-filter'),
                                value: '',
                            },
                            {
                                label: __('In Stock', 'divi-ajax-filter'),
                                value: 'instock',
                            },
                            {
                                label: __('Out of Stock', 'divi-ajax-filter'),
                                value: 'outofstock',
                            },
                            {
                                label: __('On Backorder', 'divi-ajax-filter'),
                                value: 'onbackorder',
                            },
                        ]}
                        onChange={(value) => setAttributes({ stockStatus: value })}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    {applyFilters(
                        'divi_ajax_filter_al_on_sale_control',
                        <Flex direction='column' gap='8px' style={{ marginBottom: '16px' }}>
                            <FlexItem style={{ maxWidth: '100%' }}>
                                <Flex justify='space-between' align='center'>
                                    <span>{__('Show Only On Sale Products', 'divi-ajax-filter')}</span>
                                    <div>
                                        {applyFilters(
                                            'divi_ajax_filter_upgrade_to_pro_control',
                                            <UpgradeToPro title={__('On Sale Filter', 'divi-ajax-filter')} />
                                        )}
                                        <Tooltip text={__('Display only products currently on sale.', 'divi-ajax-filter')}>
                                            <span className='dashicons dashicons-editor-help' style={{ cursor: 'pointer' }} />
                                        </Tooltip>
                                    </div>
                                </Flex>
                            </FlexItem>
                            <FlexItem style={{ maxWidth: '32px' }}>
                                <ToggleControl
                                    checked={false}
                                    onChange={() => {}}
                                    disabled={true}
                                    __nextHasNoMarginBottom={true}
                                />
                            </FlexItem>
                        </Flex>,
                        { onSaleToggle, setAttributes }
                    )}

                    {applyFilters(
                        'divi_ajax_filter_al_featured_products_control',
                        <Flex direction='column' gap='8px' style={{ marginBottom: '16px' }}>
                            <FlexItem style={{ maxWidth: '100%' }}>
                                <Flex justify='space-between' align='center'>
                                    <span>{__('Show Only Featured Products', 'divi-ajax-filter')}</span>
                                    <div>
                                        {applyFilters(
                                            'divi_ajax_filter_upgrade_to_pro_control',
                                            <UpgradeToPro title={__('Featured Products Filter', 'divi-ajax-filter')} />
                                        )}
                                        <Tooltip text={__('Display only products marked as featured.', 'divi-ajax-filter')}>
                                            <span className='dashicons dashicons-editor-help' style={{ cursor: 'pointer' }} />
                                        </Tooltip>
                                    </div>
                                </Flex>
                            </FlexItem>
                            <FlexItem style={{ maxWidth: '32px' }}>
                                <ToggleControl
                                    checked={false}
                                    onChange={() => {}}
                                    disabled={true}
                                    __nextHasNoMarginBottom={true}
                                />
                            </FlexItem>
                        </Flex>,
                        { featuredProductsOnly, setAttributes }
                    )}

                    <p>
                        <strong>
                            {__('Minimum Rating', 'divi-ajax-filter')}
                            <Tooltip
                                text={__(
                                    'Show products with at least this rating.',
                                    'divi-ajax-filter'
                                )}
                            >
                                <span
                                    className='dashicons dashicons-editor-help'
                                    style={{ cursor: 'pointer', marginLeft: '5px' }}
                                ></span>
                            </Tooltip>
                            {applyFilters(
                                'divi_ajax_filter_upgrade_to_pro_control',
                                <UpgradeToPro
                                    title={__('Minimum Rating', 'divi-ajax-filter')}
                                />
                            )}
                        </strong>
                    </p>
                    {applyFilters(
                        'divi_ajax_filter_al_rating_min_control',
                        <SelectControl
                            value="pro_only"
                            options={[
                                {
                                    label: __('Upgrade to PRO to unlock', 'divi-ajax-filter'),
                                    value: 'pro_only',
                                },
                            ]}
                            onChange={() => {}}
                            disabled={true}
                            __nextHasNoMarginBottom={true}
                            __next40pxDefaultSize={true}
                        />,
                        { ratingMin, setAttributes }
                    )}

                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Min Price', 'divi-ajax-filter')}</strong>
                        <div>
                            {applyFilters(
                                'divi_ajax_filter_upgrade_to_pro_control',
                                <UpgradeToPro
                                    title={__('Min Price', 'divi-ajax-filter')}
                                />
                            )}
                            <Tooltip
                                text={__(
                                    'Filter products with price greater than or equal to this value. Leave empty for no minimum.',
                                    'divi-ajax-filter'
                                )}
                            >
                                <span
                                    className='dashicons dashicons-editor-help'
                                    style={{ cursor: 'pointer', marginLeft: '5px' }}
                                ></span>
                            </Tooltip>
                        </div>
                    </p>
                    {applyFilters(
                        'divi_ajax_filter_al_price_range_min_control',
                        <TextControl
                            value={priceRangeMin}
                            onChange={() => {}}
                            disabled={true}
                            type="number"
                            __nextHasNoMarginBottom={true}
                            __next40pxDefaultSize={true}
                        />,
                        { priceRangeMin, setAttributes }
                    )}

                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Max Price', 'divi-ajax-filter')}</strong>
                        <div>
                            {applyFilters(
                                'divi_ajax_filter_upgrade_to_pro_control',
                                <UpgradeToPro
                                    title={__('Max Price', 'divi-ajax-filter')}
                                />
                            )}
                            <Tooltip
                                text={__(
                                    'Filter products with price less than or equal to this value. Leave empty for no maximum.',
                                    'divi-ajax-filter'
                                )}
                            >
                                <span
                                    className='dashicons dashicons-editor-help'
                                    style={{ cursor: 'pointer', marginLeft: '5px' }}
                                ></span>
                            </Tooltip>
                        </div>
                    </p>
                    {applyFilters(
                        'divi_ajax_filter_al_price_range_max_control',
                        <TextControl
                            value={priceRangeMax}
                            onChange={() => {}}
                            disabled={true}
                            type="number"
                            __nextHasNoMarginBottom={true}
                            __next40pxDefaultSize={true}
                        />,
                        { priceRangeMax, setAttributes }
                    )}
                </>
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Filter by Authors', 'divi-ajax-filter')}</strong>
                <div>
                    {applyFilters(
                        'divi_ajax_filter_upgrade_to_pro_control',
                        <UpgradeToPro
                            title={__('Filter by Authors', 'divi-ajax-filter')}
                        />
                    )}
                    <Tooltip
                        text={__(
                            'Select specific authors to filter posts. Leave empty to show posts from all authors.',
                            'divi-ajax-filter'
                        )}
                    >
                        <span
                            className='dashicons dashicons-editor-help'
                            style={{ cursor: 'pointer', marginLeft: '5px' }}
                        ></span>
                    </Tooltip>
                </div>
            </p>
            {applyFilters(
                'divi_ajax_filter_al_author_filter_control',
                <SelectControl
                    value="pro_only"
                    options={[
                        { label: __('Upgrade to PRO to unlock', 'divi-ajax-filter'), value: 'pro_only' },
                    ]}
                    onChange={() => {}}
                    disabled={true}
                    __nextHasNoMarginBottom={true}
                    __next40pxDefaultSize={true}
                />,
                { authorFilter, setAttributes }
            )}

            {isWooActive && (selectedPostTypes.includes('product') ||
                selectedPostTypes.includes('product_variation')) &&
                loopStyle === 'on' &&
                loopTemplates === 'product-default' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Product Type', 'divi-ajax-filter')}</strong>
                        <div>
                            {applyFilters(
                                'divi_ajax_filter_upgrade_to_pro_control',
                                <UpgradeToPro
                                    title={__('Product Type', 'divi-ajax-filter')}
                                />
                            )}
                            <Tooltip
                                text={__(
                                    'Filter by WooCommerce product type.',
                                    'divi-ajax-filter'
                                )}
                            >
                                <span
                                    className='dashicons dashicons-editor-help'
                                    style={{ cursor: 'pointer', marginLeft: '5px' }}
                                ></span>
                            </Tooltip>
                        </div>
                    </p>
                    {applyFilters(
                        'divi_ajax_filter_al_product_type_control',
                        <SelectControl
                            value="pro_only"
                            options={[
                                { label: __('Upgrade to PRO to unlock', 'divi-ajax-filter'), value: 'pro_only' },
                            ]}
                            onChange={() => {}}
                            disabled={true}
                            __nextHasNoMarginBottom={true}
                            __next40pxDefaultSize={true}
                        />,
                        { productType, setAttributes }
                    )}

                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Recently Purchased', 'divi-ajax-filter')}</strong>
                        <div>
                            {applyFilters(
                                'divi_ajax_filter_upgrade_to_pro_control',
                                <UpgradeToPro
                                    title={__('Recently Purchased', 'divi-ajax-filter')}
                                />
                            )}
                            <Tooltip
                                text={__(
                                    'Show only products purchased in the last N days',
                                    'divi-ajax-filter'
                                )}
                            >
                                <span
                                    className='dashicons dashicons-editor-help'
                                    style={{ cursor: 'pointer', marginLeft: '5px' }}
                                ></span>
                            </Tooltip>
                        </div>
                    </p>
                    {applyFilters(
                        'divi_ajax_filter_al_recently_purchased_control',
                        <ToggleControl
                            checked={recentlyPurchased}
                            onChange={() => {}}
                            disabled={true}
                            __nextHasNoMarginBottom={true}
                        />,
                        { recentlyPurchased, setAttributes }
                    )}

                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Days', 'divi-ajax-filter')}</strong>
                        <div>
                            {applyFilters(
                                'divi_ajax_filter_upgrade_to_pro_control',
                                <UpgradeToPro
                                    title={__('Days', 'divi-ajax-filter')}
                                />
                            )}
                            <Tooltip
                                text={__(
                                    'Number of days to look back for recent purchases',
                                    'divi-ajax-filter'
                                )}
                            >
                                <span
                                    className='dashicons dashicons-editor-help'
                                    style={{ cursor: 'pointer', marginLeft: '5px' }}
                                ></span>
                            </Tooltip>
                        </div>
                    </p>
                    {applyFilters(
                        'divi_ajax_filter_al_recently_purchased_days_control',
                        <TextControl
                            value={recentlyPurchasedDays}
                            onChange={() => {}}
                            disabled={true}
                            __nextHasNoMarginBottom={true}
                            __next40pxDefaultSize={true}
                        />,
                        { recentlyPurchasedDays, setAttributes }
                    )}
                </>
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Offset', 'divi-ajax-filter')}</strong>
                <div>
                    {applyFilters(
                        'divi_ajax_filter_upgrade_to_pro_control',
                        <UpgradeToPro
                            title={__('Offset', 'divi-ajax-filter')}
                        />
                    )}
                    <Tooltip
                        text={__(
                            'Choose the number of posts to offset.',
                            'divi-ajax-filter'
                        )}
                    >
                        <span
                            className='dashicons dashicons-editor-help'
                            style={{ cursor: 'pointer', marginLeft: '5px' }}
                        ></span>
                    </Tooltip>
                </div>
            </p>
            {applyFilters(
                'divi_ajax_filter_al_post_offset_control',
                <TextControl
                    value={postOffset}
                    onChange={(value) =>
                        setAttributes({ postOffset: parseInt(value) || 0 })
                    }
                    disabled={true}
                    __nextHasNoMarginBottom={true}
                    __next40pxDefaultSize={true}
                />,
                { postOffset, setAttributes }
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Sticky Posts', 'divi-ajax-filter')}</strong>
                <div>
                    {applyFilters(
                        'divi_ajax_filter_upgrade_to_pro_control',
                        <UpgradeToPro
                            title={__('Sticky Posts', 'divi-ajax-filter')}
                        />
                    )}
                    <Tooltip
                        text={__(
                            'Choose how sticky posts behave in this loop',
                            'divi-ajax-filter'
                        )}
                    >
                        <span
                            className='dashicons dashicons-editor-help'
                            style={{ cursor: 'pointer', marginLeft: '5px' }}
                        ></span>
                    </Tooltip>
                </div>
            </p>
            {applyFilters(
                'divi_ajax_filter_al_sticky_posts_behavior_control',
                <SelectControl
                    value="pro_only"
                    options={[
                        { label: __('Upgrade to PRO to unlock', 'divi-ajax-filter'), value: 'pro_only' },
                    ]}
                    onChange={() => {}}
                    disabled={true}
                    __nextHasNoMarginBottom={true}
                    __next40pxDefaultSize={true}
                />,
                { stickyPostsBehavior, setAttributes }
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Relationship Type', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Choose how posts should be related to the current post.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            {applyFilters(
                'divi_ajax_filter_al_display_type_control',
                <SelectControl
                    value={displayType}
                    options={[
                        {
                            label: __('None', 'divi-ajax-filter'),
                            value: 'default',
                        },
                        {
                            label: __(
                                'Categories [PRO]',
                                'divi-ajax-filter'
                            ),
                            value: 'displayType_pro',
                            disabled: true,
                        },
                        {
                            label: __(
                                'Tags [PRO]',
                                'divi-ajax-filter'
                            ),
                            value: 'displayType_pro',
                            disabled: true,
                        },
                        {
                            label: __(
                                'Custom Taxonomy [PRO]',
                                'divi-ajax-filter'
                            ),
                            value: 'displayType_pro',
                            disabled: true,
                        },
                        {
                            label: __(
                                'Post Object / Relationship [PRO]',
                                'divi-ajax-filter'
                            ),
                            value: 'displayType_pro',
                            disabled: true,
                        },
                        {
                            label: __(
                                'ACF Field Match [PRO]',
                                'divi-ajax-filter'
                            ),
                            value: 'displayType_pro',
                            disabled: true,
                        },
                        {
                            label: __(
                                "Current User's Posts [PRO]",
                                'divi-ajax-filter'
                            ),
                            value: 'displayType_pro',
                            disabled: true,
                        },
                    ]}
                    onChange={(value) => setAttributes({ displayType: value })}
                    __nextHasNoMarginBottom={true}
                    __next40pxDefaultSize={true}
                />,
                { displayType, setAttributes }
            )}

            {applyFilters('divi_ajax_filter_al_related_post_content_control', null, {
                displayType,
                relatedPostContent,
                setAttributes,
                relatedPostCategories,
                relatedContentTags,
                relatedTaxonomy,
                taxonomies,
                renderSelect,
                relatedPostObject,
                specificPostObject,
                relatedACF,
                linkedPostACF,
                relationshipDirection,
            })}
        </>
    );
}