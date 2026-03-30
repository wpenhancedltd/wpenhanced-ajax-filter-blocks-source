import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    SelectControl,
    TextControl,
    ToggleControl,
    RangeControl,
    Tooltip,
    Flex,
    FlexItem,
} from '@wordpress/components';
import blockJSON from '../../block.json';
import ResetPanel from '../../../global/ResetPanel';
export default function LoopTemplateSettings({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        loopStyle,
        loopTemplates,
        gridStyle,
        loopTemplatesEnableOverlay,
        loopTemplatesEnablePrice,
        loopTemplatesEnableRating,
        loopTemplatesEnableExcerpt,
        loopTemplatesShowExcerptListView,
        loopTemplatesEnableAddToCart,
        loopTemplatesFeaturedImage,
        loopTemplatesFeaturedImageSize,
        loopTemplatesPostTitle,
        loopTemplatesEnableVariations,
        loopTemplatesReadMore,
        loopTemplatesReadMoreText,
        loopTemplatesButtonFullwidth,
        loopTemplatesAuthor,
        loopTemplatesDate,
        loopTemplatesDateFormat,
        loopTemplatesCategories,
        loopTemplatesCategoriesCount,
        loopTemplatesTags,
        loopTemplatesContentDisplay,
        loopTemplatesExcerptLength,
        loopTemplatesExcerptMoreText,
        loopTemplatesExcerptFunctionality,
        loopTemplatesCommentCount,
        loopTemplatesMetaSeparator,
        loopTemplatesContentVisibility,
        loopTemplatesImageHoverAnimation,
        loopTemplatesContentAlignment,
        loopTemplatesColorTheme,
    } = attributes;

    const isDifferentFromDefault = () => {
        return (
            // loopStyle !== blockJSON.attributes.loopStyle.default ||
            loopTemplatesEnableOverlay !==
                blockJSON.attributes.loopTemplatesEnableOverlay.default ||
            loopTemplatesEnablePrice !==
                blockJSON.attributes.loopTemplatesEnablePrice.default ||
            loopTemplatesEnableRating !==
                blockJSON.attributes.loopTemplatesEnableRating.default ||
            loopTemplatesEnableExcerpt !==
                blockJSON.attributes.loopTemplatesEnableExcerpt.default ||
            loopTemplatesShowExcerptListView !==
                blockJSON.attributes.loopTemplatesShowExcerptListView.default ||
            loopTemplatesEnableAddToCart !==
                blockJSON.attributes.loopTemplatesEnableAddToCart.default ||
            loopTemplatesFeaturedImage !==
                blockJSON.attributes.loopTemplatesFeaturedImage.default ||
            loopTemplatesFeaturedImageSize !==
                blockJSON.attributes.loopTemplatesFeaturedImageSize.default ||
            loopTemplatesPostTitle !==
                blockJSON.attributes.loopTemplatesPostTitle.default ||
            loopTemplatesEnableVariations !==
                blockJSON.attributes.loopTemplatesEnableVariations.default ||
            loopTemplatesReadMore !==
                blockJSON.attributes.loopTemplatesReadMore.default ||
            loopTemplatesReadMoreText !==
                blockJSON.attributes.loopTemplatesReadMoreText.default ||
            loopTemplatesButtonFullwidth !==
                blockJSON.attributes.loopTemplatesButtonFullwidth.default ||
            loopTemplatesAuthor !==
                blockJSON.attributes.loopTemplatesAuthor.default ||
            loopTemplatesDate !==
                blockJSON.attributes.loopTemplatesDate.default ||
            loopTemplatesDateFormat !==
                blockJSON.attributes.loopTemplatesDateFormat.default ||
            loopTemplatesCategories !==
                blockJSON.attributes.loopTemplatesCategories.default ||
            loopTemplatesCategoriesCount !==
                blockJSON.attributes.loopTemplatesCategoriesCount.default ||
            loopTemplatesTags !==
                blockJSON.attributes.loopTemplatesTags.default ||
            loopTemplatesContentDisplay !==
                blockJSON.attributes.loopTemplatesContentDisplay.default ||
            loopTemplatesExcerptLength !==
                blockJSON.attributes.loopTemplatesExcerptLength.default ||
            loopTemplatesExcerptMoreText !==
                blockJSON.attributes.loopTemplatesExcerptMoreText.default ||
            loopTemplatesExcerptFunctionality !==
                blockJSON.attributes.loopTemplatesExcerptFunctionality.default ||
            loopTemplatesCommentCount !==
                blockJSON.attributes.loopTemplatesCommentCount.default ||
            loopTemplatesMetaSeparator !==
                blockJSON.attributes.loopTemplatesMetaSeparator.default ||
            loopTemplatesContentVisibility !==
                blockJSON.attributes.loopTemplatesContentVisibility.default ||
            loopTemplatesImageHoverAnimation !==
                blockJSON.attributes.loopTemplatesImageHoverAnimation.default ||
            loopTemplatesContentAlignment !==
                blockJSON.attributes.loopTemplatesContentAlignment.default ||
            loopTemplatesColorTheme !==
                blockJSON.attributes.loopTemplatesColorTheme.default
        );
    };
    const resetSettings = () => {
        setAttributes({
            // loopStyle: blockJSON.attributes.loopStyle.default,
            loopTemplatesEnableOverlay:
                blockJSON.attributes.loopTemplatesEnableOverlay.default,
            loopTemplatesEnablePrice:
                blockJSON.attributes.loopTemplatesEnablePrice.default,
            loopTemplatesEnableRating:
                blockJSON.attributes.loopTemplatesEnableRating.default,
            loopTemplatesEnableExcerpt:
                blockJSON.attributes.loopTemplatesEnableExcerpt.default,
            loopTemplatesShowExcerptListView:
                blockJSON.attributes.loopTemplatesShowExcerptListView.default,
            loopTemplatesEnableAddToCart:
                blockJSON.attributes.loopTemplatesEnableAddToCart.default,
            loopTemplatesFeaturedImage:
                blockJSON.attributes.loopTemplatesFeaturedImage.default,
            loopTemplatesFeaturedImageSize:
                blockJSON.attributes.loopTemplatesFeaturedImageSize.default,
            loopTemplatesPostTitle:
                blockJSON.attributes.loopTemplatesPostTitle.default,
            loopTemplatesEnableVariations:
                blockJSON.attributes.loopTemplatesEnableVariations.default,
            loopTemplatesReadMore:
                blockJSON.attributes.loopTemplatesReadMore.default,
            loopTemplatesReadMoreText:
                blockJSON.attributes.loopTemplatesReadMoreText.default,
            loopTemplatesButtonFullwidth:
                blockJSON.attributes.loopTemplatesButtonFullwidth.default,
            loopTemplatesAuthor:
                blockJSON.attributes.loopTemplatesAuthor.default,
            loopTemplatesDate: blockJSON.attributes.loopTemplatesDate.default,
            loopTemplatesDateFormat:
                blockJSON.attributes.loopTemplatesDateFormat.default,
            loopTemplatesCategories:
                blockJSON.attributes.loopTemplatesCategories.default,
            loopTemplatesCategoriesCount:
                blockJSON.attributes.loopTemplatesCategoriesCount.default,
            loopTemplatesTags: blockJSON.attributes.loopTemplatesTags.default,
            loopTemplatesContentDisplay:
                blockJSON.attributes.loopTemplatesContentDisplay.default,
            loopTemplatesExcerptLength:
                blockJSON.attributes.loopTemplatesExcerptLength.default,
            loopTemplatesExcerptMoreText:
                blockJSON.attributes.loopTemplatesExcerptMoreText.default,
            loopTemplatesExcerptFunctionality:
                blockJSON.attributes.loopTemplatesExcerptFunctionality.default,
            loopTemplatesCommentCount:
                blockJSON.attributes.loopTemplatesCommentCount.default,
            loopTemplatesMetaSeparator:
                blockJSON.attributes.loopTemplatesMetaSeparator.default,
            loopTemplatesContentVisibility:
                blockJSON.attributes.loopTemplatesContentVisibility.default,
            loopTemplatesImageHoverAnimation:
                blockJSON.attributes.loopTemplatesImageHoverAnimation.default,
            loopTemplatesContentAlignment:
                blockJSON.attributes.loopTemplatesContentAlignment.default,
            loopTemplatesColorTheme:
                blockJSON.attributes.loopTemplatesColorTheme.default,
        });
    };
    return (
        <PanelBody
            title={__('Loop Template Settings', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            {loopStyle === 'on' &&
                loopTemplates === 'product-default' && (
                    <>
                        <Flex
                            direction='column'
                            gap='8px'
                            style={{ marginBottom: '16px' }}
                            justify='flex-start'
                        >
                            <FlexItem isBlock={true}>
                                <Flex justify='space-between' align='center'>
                                    <span>
                                        {__(
                                            'Enable Overlay',
                                            'divi-ajax-filter'
                                        )}
                                    </span>
                                    <Tooltip
                                        text={__(
                                            'Enable this setting to show the overlay.',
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
                                </Flex>
                            </FlexItem>
                            <FlexItem style={{ maxWidth: '32px' }}>
                                <ToggleControl
                                    checked={loopTemplatesEnableOverlay}
                                    onChange={onChangeToggleControl(
                                        'loopTemplatesEnableOverlay'
                                    )}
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
                            <FlexItem isBlock={true}>
                                <Flex justify='space-between' align='center'>
                                    <span>
                                        {__('Enable Price', 'divi-ajax-filter')}
                                    </span>
                                    <Tooltip
                                        text={__(
                                            'Enable this setting to show the price.',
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
                                </Flex>
                            </FlexItem>
                            <FlexItem style={{ maxWidth: '32px' }}>
                                <ToggleControl
                                    checked={loopTemplatesEnablePrice}
                                    onChange={onChangeToggleControl(
                                        'loopTemplatesEnablePrice'
                                    )}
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
                            <FlexItem isBlock={true}>
                                <Flex justify='space-between' align='center'>
                                    <span>
                                        {__(
                                            'Enable Rating',
                                            'divi-ajax-filter'
                                        )}
                                    </span>
                                    <Tooltip
                                        text={__(
                                            'Enable this setting to show the rating.',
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
                                </Flex>
                            </FlexItem>
                            <FlexItem style={{ maxWidth: '32px' }}>
                                <ToggleControl
                                    checked={loopTemplatesEnableRating}
                                    onChange={onChangeToggleControl(
                                        'loopTemplatesEnableRating'
                                    )}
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
                            <FlexItem isBlock={true}>
                                <Flex justify='space-between' align='center'>
                                    <span>
                                        {__(
                                            'Enable Excerpt',
                                            'divi-ajax-filter'
                                        )}
                                    </span>
                                    <Tooltip
                                        text={__(
                                            'Enable this setting to show the excerpt.',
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
                                </Flex>
                            </FlexItem>
                            <FlexItem style={{ maxWidth: '32px' }}>
                                <ToggleControl
                                    checked={loopTemplatesEnableExcerpt}
                                    onChange={onChangeToggleControl(
                                        'loopTemplatesEnableExcerpt'
                                    )}
                                    __nextHasNoMarginBottom={true}
                                />
                            </FlexItem>
                        </Flex>

                        {gridStyle === 'grid_list' &&
                            loopTemplatesEnableExcerpt && (
                                <>
                                    <Flex
                                        direction='column'
                                        gap='8px'
                                        style={{ marginBottom: '16px' }}
                                        justify='flex-start'
                                    >
                                        <FlexItem isBlock={true}>
                                            <Flex
                                                justify='space-between'
                                                align='center'
                                            >
                                                <span>
                                                    {__(
                                                        'Show Excerpt in List View Only',
                                                        'divi-ajax-filter'
                                                    )}
                                                </span>
                                                <Tooltip
                                                    text={__(
                                                        'Show product short description on product loop when on list view.',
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
                                            </Flex>
                                        </FlexItem>
                                        <FlexItem style={{ maxWidth: '32px' }}>
                                            <ToggleControl
                                                checked={
                                                    loopTemplatesShowExcerptListView
                                                }
                                                onChange={onChangeToggleControl(
                                                    'loopTemplatesShowExcerptListView'
                                                )}
                                                __nextHasNoMarginBottom={true}
                                            />
                                        </FlexItem>
                                    </Flex>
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
                                    <span>
                                        {__(
                                            'Enable Add To Cart Button',
                                            'divi-ajax-filter'
                                        )}
                                    </span>
                                    <Tooltip
                                        text={__(
                                            'Enable this setting to show the add to cart button.',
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
                                </Flex>
                            </FlexItem>
                            <FlexItem style={{ maxWidth: '32px' }}>
                                <ToggleControl
                                    checked={loopTemplatesEnableAddToCart}
                                    onChange={onChangeToggleControl(
                                        'loopTemplatesEnableAddToCart'
                                    )}
                                    __nextHasNoMarginBottom={true}
                                />
                            </FlexItem>
                        </Flex>

                        {loopTemplatesEnableAddToCart && (
                            <>
                                <Flex
                                    direction='column'
                                    gap='8px'
                                    style={{ marginBottom: '16px' }}
                                    justify='flex-start'
                                >
                                    <FlexItem isBlock={true}>
                                        <Flex
                                            justify='space-between'
                                            align='center'
                                        >
                                            <span>
                                                {__(
                                                    'Enable Variations',
                                                    'divi-ajax-filter'
                                                )}
                                            </span>
                                            <Tooltip
                                                text={__(
                                                    'Enable this setting to show the variations.',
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
                                        </Flex>
                                    </FlexItem>
                                    <FlexItem style={{ maxWidth: '32px' }}>
                                        <ToggleControl
                                            checked={
                                                loopTemplatesEnableVariations
                                            }
                                            onChange={onChangeToggleControl(
                                                'loopTemplatesEnableVariations'
                                            )}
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
                                    <FlexItem isBlock={true}>
                                        <Flex
                                            justify='space-between'
                                            align='center'
                                        >
                                            <span>
                                                {__(
                                                    'Fullwidth Button',
                                                    'divi-ajax-filter'
                                                )}
                                            </span>
                                            <Tooltip
                                                text={__(
                                                    'Enable this setting to make the button fullwidth.',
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
                                        </Flex>
                                    </FlexItem>
                                    <FlexItem style={{ maxWidth: '32px' }}>
                                        <ToggleControl
                                            checked={
                                                loopTemplatesButtonFullwidth
                                            }
                                            onChange={onChangeToggleControl(
                                                'loopTemplatesButtonFullwidth'
                                            )}
                                            __nextHasNoMarginBottom={true}
                                        />
                                    </FlexItem>
                                </Flex>
                            </>
                        )}
                    </>
                )}

            {loopStyle === 'on' &&
                (loopTemplates === 'product-default' ||
                    loopTemplates === 'divi-blog' ||
                    loopTemplates === 'image-background' ||
                    loopTemplates === 'minimal-list') && (
                    <>
                        <Flex
                            direction='column'
                            gap='8px'
                            style={{ marginBottom: '16px' }}
                            justify='flex-start'
                        >
                            <FlexItem isBlock={true}>
                                <Flex justify='space-between' align='center'>
                                    <span>
                                        {__(
                                            'Enable Post Title',
                                            'divi-ajax-filter'
                                        )}
                                    </span>
                                    <Tooltip
                                        text={__(
                                            'Enable this setting to show the post title.',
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
                                </Flex>
                            </FlexItem>
                            <FlexItem style={{ maxWidth: '32px' }}>
                                <ToggleControl
                                    checked={loopTemplatesPostTitle}
                                    onChange={onChangeToggleControl(
                                        'loopTemplatesPostTitle'
                                    )}
                                    __nextHasNoMarginBottom={true}
                                />
                            </FlexItem>
                        </Flex>
                    </>
                )}

            {loopStyle === 'on' &&
                (loopTemplates === 'product-default' ||
                    loopTemplates === 'divi-blog' ||
                    loopTemplates === 'image-background' ||
                    loopTemplates === 'minimal-list') && (
                    <>
                        <Flex
                            direction='column'
                            gap='8px'
                            style={{ marginBottom: '16px' }}
                            justify='flex-start'
                        >
                            <FlexItem isBlock={true}>
                                <Flex justify='space-between' align='center'>
                                    <span>
                                        {__(
                                            'Enable Featured Image',
                                            'divi-ajax-filter'
                                        )}
                                    </span>
                                    <Tooltip
                                        text={__(
                                            'Enable this setting to show the featured image.',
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
                                </Flex>
                            </FlexItem>
                            <FlexItem style={{ maxWidth: '32px' }}>
                                <ToggleControl
                                    checked={loopTemplatesFeaturedImage}
                                    onChange={onChangeToggleControl(
                                        'loopTemplatesFeaturedImage'
                                    )}
                                    __nextHasNoMarginBottom={true}
                                />
                            </FlexItem>
                        </Flex>

                        {loopTemplatesFeaturedImage && (
                            <>
                                <p className='customize-control-title-wrapper'>
                                    <strong>
                                        {__(
                                            'Featured Image Size',
                                            'divi-ajax-filter'
                                        )}
                                    </strong>
                                    <Tooltip
                                        text={__(
                                            'Choose the image size to use for the featured image.',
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
                                    value={loopTemplatesFeaturedImageSize}
                                    options={[
                                        {
                                            label: __(
                                                'Thumbnail',
                                                'divi-ajax-filter'
                                            ),
                                            value: 'thumbnail',
                                        },
                                        {
                                            label: __(
                                                'Medium',
                                                'divi-ajax-filter'
                                            ),
                                            value: 'medium',
                                        },
                                        {
                                            label: __(
                                                'Medium Large',
                                                'divi-ajax-filter'
                                            ),
                                            value: 'medium_large',
                                        },
                                        {
                                            label: __(
                                                'Large',
                                                'divi-ajax-filter'
                                            ),
                                            value: 'large',
                                        },
                                        {
                                            label: __(
                                                'Full Size',
                                                'divi-ajax-filter'
                                            ),
                                            value: 'full',
                                        },
                                    ]}
                                    onChange={(value) =>
                                        setAttributes({
                                            loopTemplatesFeaturedImageSize:
                                                value,
                                        })
                                    }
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
                                    <span>
                                        {__(
                                            'Enable Categories',
                                            'divi-ajax-filter'
                                        )}
                                    </span>
                                    <Tooltip
                                        text={__(
                                            'Enable this setting to show the categories.',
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
                                </Flex>
                            </FlexItem>
                            <FlexItem style={{ maxWidth: '32px' }}>
                                <ToggleControl
                                    checked={loopTemplatesCategories}
                                    onChange={onChangeToggleControl(
                                        'loopTemplatesCategories'
                                    )}
                                    __nextHasNoMarginBottom={true}
                                />
                            </FlexItem>
                        </Flex>

                        {loopTemplatesCategories && (
                            <>
                                <Flex
                                    direction='column'
                                    gap='8px'
                                    style={{ marginBottom: '16px' }}
                                    justify='flex-start'
                                >
                                    <FlexItem isBlock={true}>
                                        <Flex
                                            justify='space-between'
                                            align='center'
                                        >
                                            <span>
                                                {__(
                                                    'Enable Categories Count',
                                                    'divi-ajax-filter'
                                                )}
                                            </span>
                                            <Tooltip
                                                text={__(
                                                    'Enable this setting to show the categories Count.',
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
                                        </Flex>
                                    </FlexItem>
                                    <FlexItem style={{ maxWidth: '32px' }}>
                                        <ToggleControl
                                            checked={
                                                loopTemplatesCategoriesCount
                                            }
                                            onChange={onChangeToggleControl(
                                                'loopTemplatesCategoriesCount'
                                            )}
                                            __nextHasNoMarginBottom={true}
                                        />
                                    </FlexItem>
                                </Flex>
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
                                    <span>
                                        {__('Enable Tags', 'divi-ajax-filter')}
                                    </span>
                                    <Tooltip
                                        text={__(
                                            'Enable this setting to show the tags.',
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
                                </Flex>
                            </FlexItem>
                            <FlexItem style={{ maxWidth: '32px' }}>
                                <ToggleControl
                                    checked={loopTemplatesTags}
                                    onChange={onChangeToggleControl(
                                        'loopTemplatesTags'
                                    )}
                                    __nextHasNoMarginBottom={true}
                                />
                            </FlexItem>
                        </Flex>
                        <p className='customize-control-title-wrapper'>
                                    <strong>
                                        {__(
                                            'Read More Text',
                                            'divi-ajax-filter'
                                        )}
                                    </strong>
                                    <Tooltip
                                        text={__(
                                            'Enter the text to display on the read more link.',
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
                                <TextControl
                                    
                                    value={loopTemplatesReadMoreText}
                                    onChange={(value) =>
                                        setAttributes({
                                            loopTemplatesReadMoreText:
                                                value,
                                        })
                                    }
                                    __nextHasNoMarginBottom={true}
                                    __next40pxDefaultSize={true}
                                />
                    </>
                )}

            {loopStyle === 'on' &&
                (loopTemplates === 'divi-blog' ||
                    loopTemplates === 'minimal-list') && (
                    <>
                        {loopTemplatesContentDisplay === 'off' && (
                            <>
                                <Flex
                                    direction='column'
                                    gap='8px'
                                    style={{ marginBottom: '16px' }}
                                    justify='flex-start'
                                >
                                    <FlexItem isBlock={true}>
                                        <Flex
                                            justify='space-between'
                                            align='center'
                                        >
                                            <span>
                                                {__(
                                                    'Enable Read More Button',
                                                    'divi-ajax-filter'
                                                )}
                                            </span>
                                            <Tooltip
                                                text={__(
                                                    'Enable this setting to show the read more link.',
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
                                        </Flex>
                                    </FlexItem>
                                    <FlexItem style={{ maxWidth: '32px' }}>
                                        <ToggleControl
                                            checked={loopTemplatesReadMore}
                                            onChange={onChangeToggleControl(
                                                'loopTemplatesReadMore'
                                            )}
                                            __nextHasNoMarginBottom={true}
                                        />
                                    </FlexItem>
                                </Flex>
                                            
                                {loopTemplatesReadMore && (
                                    <>
                                        
                                        <Flex
                                            direction='column'
                                            gap='8px'
                                            style={{ marginBottom: '16px' }}
                                            justify='flex-start'
                                        >
                                            <FlexItem isBlock={true}>
                                                <Flex
                                                    justify='space-between'
                                                    align='center'
                                                >
                                                    <span>
                                                        {__(
                                                            'Fullwidth Button',
                                                            'divi-ajax-filter'
                                                        )}
                                                    </span>
                                                    <Tooltip
                                                        text={__(
                                                            'Enable this setting to make the button fullwidth.',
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
                                                </Flex>
                                            </FlexItem>
                                            <FlexItem
                                                style={{ maxWidth: '32px' }}
                                            >
                                                <ToggleControl
                                                    checked={
                                                        loopTemplatesButtonFullwidth
                                                    }
                                                    onChange={onChangeToggleControl(
                                                        'loopTemplatesButtonFullwidth'
                                                    )}
                                                    __nextHasNoMarginBottom={
                                                        true
                                                    }
                                                />
                                            </FlexItem>
                                        </Flex>
                                    </>
                                )}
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
                                    <span>
                                        {__(
                                            'Enable Author',
                                            'divi-ajax-filter'
                                        )}
                                    </span>
                                    <Tooltip
                                        text={__(
                                            'Enable this setting to show the author.',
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
                                </Flex>
                            </FlexItem>
                            <FlexItem style={{ maxWidth: '32px' }}>
                                <ToggleControl
                                    checked={loopTemplatesAuthor}
                                    onChange={onChangeToggleControl(
                                        'loopTemplatesAuthor'
                                    )}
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
                            <FlexItem isBlock={true}>
                                <Flex justify='space-between' align='center'>
                                    <span>
                                        {__('Enable Date', 'divi-ajax-filter')}
                                    </span>
                                    <Tooltip
                                        text={__(
                                            'Enable this setting to show the date.',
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
                                </Flex>
                            </FlexItem>
                            <FlexItem style={{ maxWidth: '32px' }}>
                                <ToggleControl
                                    checked={loopTemplatesDate}
                                    onChange={onChangeToggleControl(
                                        'loopTemplatesDate'
                                    )}
                                    __nextHasNoMarginBottom={true}
                                />
                            </FlexItem>
                        </Flex>

                        {loopTemplatesDate && (
                            <>
                                <p className='customize-control-title-wrapper'>
                                    <strong>
                                        {__('Date Format', 'divi-ajax-filter')}
                                    </strong>
                                    <Tooltip
                                        text={__(
                                            'Choose the date format to display.',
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
                                <TextControl
                                    value={loopTemplatesDateFormat}
                                    onChange={(value) =>
                                        setAttributes({
                                            loopTemplatesDateFormat: value,
                                        })
                                    }
                                    __nextHasNoMarginBottom={true}
                                    __next40pxDefaultSize={true}
                                />
                            </>
                        )}

                        <p className='customize-control-title-wrapper'>
                            <strong>
                                {__('Content Display', 'divi-ajax-filter')}
                            </strong>
                            <Tooltip
                                text={__(
                                    'Choose the content display. Showing the content will not truncate, showing the excerpt will only display your excerpt text.',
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
                            value={loopTemplatesContentDisplay}
                            options={[
                                {
                                    label: __('Excerpt', 'divi-ajax-filter'),
                                    value: 'off',
                                },
                                {
                                    label: __('Content', 'divi-ajax-filter'),
                                    value: 'on',
                                },
                                {
                                    label: __('No Content', 'divi-ajax-filter'),
                                    value: 'none',
                                },
                            ]}
                            onChange={(value) =>
                                setAttributes({
                                    loopTemplatesContentDisplay: value,
                                })
                            }
                            __nextHasNoMarginBottom={true}
                            __next40pxDefaultSize={true}
                        />

                        {loopTemplatesContentDisplay == 'off' && (
                            <>
                                <p className='customize-control-title-wrapper'>
                                    <strong>
                                        {__(
                                            'Excerpt Length (words)',
                                            'divi-ajax-filter'
                                        )}
                                    </strong>
                                    <Tooltip
                                        text={__(
                                            'Enter how many words in the excerpt you want displayed.',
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
                                <RangeControl
                                    value={loopTemplatesExcerptLength}
                                    onChange={(value) =>
                                        setAttributes({
                                            loopTemplatesExcerptLength: value,
                                        })
                                    }
                                    min={1}
                                    max={1000}
                                    step={1}
                                    __nextHasNoMarginBottom={true}
                                    __next40pxDefaultSize={true}
                                />

                                <p className='customize-control-title-wrapper'>
                                    <strong>
                                        {__(
                                            'Excerpt More Text',
                                            'divi-ajax-filter'
                                        )}
                                    </strong>
                                    <Tooltip
                                        text={__(
                                            'Enter the text to display for expanding the excerpt when clicked.',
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
                                <TextControl
                                    value={loopTemplatesExcerptMoreText}
                                    onChange={(value) =>
                                        setAttributes({
                                            loopTemplatesExcerptMoreText: value,
                                        })
                                    }
                                    __nextHasNoMarginBottom={true}
                                    __next40pxDefaultSize={true}
                                />

                                <p className='customize-control-title-wrapper'>
                                    <strong>
                                        {__(
                                            'Excerpt Click Action',
                                            'divi-ajax-filter'
                                        )}
                                    </strong>
                                    <Tooltip
                                        text={__(
                                            'Choose what happens when the excerpt more text is clicked.',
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
                                    value={loopTemplatesExcerptFunctionality}
                                    options={[
                                        {
                                            label: __(
                                                'Expand Text',
                                                'divi-ajax-filter'
                                            ),
                                            value: 'expand',
                                        },
                                        {
                                            label: __(
                                                'Go to Post',
                                                'divi-ajax-filter'
                                            ),
                                            value: 'link',
                                        },
                                        {
                                            label: __(
                                                'No Action',
                                                'divi-ajax-filter'
                                            ),
                                            value: 'nothing',
                                        },
                                    ]}
                                    onChange={(value) =>
                                        setAttributes({
                                            loopTemplatesExcerptFunctionality: value,
                                        })
                                    }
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
                                    <span>
                                        {__(
                                            'Enable Comment Count',
                                            'divi-ajax-filter'
                                        )}
                                    </span>
                                    <Tooltip
                                        text={__(
                                            'Enable this setting to show the comments.',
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
                                </Flex>
                            </FlexItem>
                            <FlexItem style={{ maxWidth: '32px' }}>
                                <ToggleControl
                                    checked={loopTemplatesCommentCount}
                                    onChange={onChangeToggleControl(
                                        'loopTemplatesCommentCount'
                                    )}
                                    __nextHasNoMarginBottom={true}
                                />
                            </FlexItem>
                        </Flex>

                        <p className='customize-control-title-wrapper'>
                            <strong>
                                {__('Meta Separator', 'divi-ajax-filter')}
                            </strong>
                            <Tooltip
                                text={__(
                                    'Enter the separator for the meta.',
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
                        <TextControl
                            value={loopTemplatesMetaSeparator}
                            onChange={(value) =>
                                setAttributes({
                                    loopTemplatesMetaSeparator: value,
                                })
                            }
                            __nextHasNoMarginBottom={true}
                            __next40pxDefaultSize={true}
                        />
                    </>
                )}

            {loopStyle === 'on' &&
                loopTemplates === 'image-background' && (
                    <>
                        <p className='customize-control-title-wrapper'>
                            <strong>
                                {__(
                                    'Post Content Visibility',
                                    'divi-ajax-filter'
                                )}
                            </strong>
                            <Tooltip
                                text={__(
                                    'Choose the post content visibility.',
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
                            value={loopTemplatesContentVisibility}
                            options={[
                                {
                                    label: __(
                                        'Show on Hover',
                                        'divi-ajax-filter'
                                    ),
                                    value: 'hover',
                                },
                                {
                                    label: __(
                                        'Always Show',
                                        'divi-ajax-filter'
                                    ),
                                    value: 'always',
                                },
                                {
                                    label: __('Never Show', 'divi-ajax-filter'),
                                    value: 'never',
                                },
                            ]}
                            onChange={(value) =>
                                setAttributes({
                                    loopTemplatesContentVisibility: value,
                                })
                            }
                            __nextHasNoMarginBottom={true}
                            __next40pxDefaultSize={true}
                        />

                        <p className='customize-control-title-wrapper'>
                            <strong>
                                {__(
                                    'Image Hover Animation',
                                    'divi-ajax-filter'
                                )}
                            </strong>
                            <Tooltip
                                text={__(
                                    'Image Hover Animation',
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
                            value={loopTemplatesImageHoverAnimation}
                            options={[
                                {
                                    label: __('None', 'divi-ajax-filter'),
                                    value: 'None',
                                },
                                {
                                    label: __('Zoom In', 'divi-ajax-filter'),
                                    value: 'zoomIn',
                                },
                                {
                                    label: __('Never Show', 'divi-ajax-filter'),
                                    value: 'never',
                                },
                            ]}
                            onChange={(value) =>
                                setAttributes({
                                    loopTemplatesImageHoverAnimation: value,
                                })
                            }
                            __nextHasNoMarginBottom={true}
                            __next40pxDefaultSize={true}
                        />

                        <p className='customize-control-title-wrapper'>
                            <strong>
                                {__('Content Alignment', 'divi-ajax-filter')}
                            </strong>
                            <Tooltip
                                text={__(
                                    'Choose the content alignment.',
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
                            value={loopTemplatesContentAlignment}
                            options={[
                                {
                                    label: __('None', 'divi-ajax-filter'),
                                    value: 'None',
                                },
                                {
                                    label: __(
                                        'Center Center',
                                        'divi-ajax-filter'
                                    ),
                                    value: 'center_center',
                                },
                            ]}
                            onChange={(value) =>
                                setAttributes({
                                    loopTemplatesContentAlignment: value,
                                })
                            }
                            __nextHasNoMarginBottom={true}
                            __next40pxDefaultSize={true}
                        />

                        <p className='customize-control-title-wrapper'>
                            <strong>
                                {__('Color Theme', 'divi-ajax-filter')}
                            </strong>
                            <Tooltip
                                text={__(
                                    'Choose the color theme.',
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
                            value={loopTemplatesColorTheme}
                            options={[
                                {
                                    label: __('Light', 'divi-ajax-filter'),
                                    value: 'light',
                                },
                                {
                                    label: __('Dark', 'divi-ajax-filter'),
                                    value: 'dark',
                                },
                            ]}
                            onChange={(value) =>
                                setAttributes({
                                    loopTemplatesColorTheme: value,
                                })
                            }
                            __nextHasNoMarginBottom={true}
                            __next40pxDefaultSize={true}
                        />
                    </>
                )}
        </PanelBody>
    );
}
