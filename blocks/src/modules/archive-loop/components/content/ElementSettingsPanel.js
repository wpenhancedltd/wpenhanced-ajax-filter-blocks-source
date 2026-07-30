import { __ } from '@wordpress/i18n';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import {
    PanelBody,
    SelectControl,
    TextControl,
    Tooltip,
    ToggleControl,
    RangeControl,
    Button,
    Flex,
    FlexItem,
} from '@wordpress/components';
import { applyFilters } from '@wordpress/hooks';
import blockJSON from '../../block.json';
import ResetPanel from '../../../global/ResetPanel';
export default function ElementSettingsPanel({
    attributes,
    setAttributes,
    onChangeToggleControl,
    onSelectImage,
    onRemoveImage,
    renderSelect,
}) {
    const {
        gridStyle,
        loadMoreEnable,
        paginationPosition,
        loadMoreScrollTo,
        loadMoreScrollToOffset,
        loadMoreText,
        loadMoreTextLoading,
        useCustomPaginationParam,
        customPaginationParam,
        showSortingMenu,
        resultCountEnable,
        resultCountPosition,
        resultCountSingleText,
        resultCountAllText,
        resultCountMultipleText,
        mapHasMap,
        mapApiKey,
        mapDefaultPinAddress,
        mapMouseWheel,
        mapMobileDragging,
        mapDefaultZoom,
        dmachMapAcf,
        mapShowAll,
        mapShowAllCount,
        mapTooltipShortcode,
        infoviewLayoutAjax,
        mapCustomIcon,
        mapHideMarketLabel,
        mapCluster,
        mapCenterFirstPost,
    } = attributes;

    const loadMoreOptions = [
        { label: __('None', 'divi-ajax-filter'), value: 'off' },
        { label: __('Load More [PRO]', 'divi-ajax-filter'), value: 'loadMore_pro', disabled: true },
        { label: __('Pagination', 'divi-ajax-filter'), value: 'pagination' },
        { label: __('Infinite Scroll [PRO]', 'divi-ajax-filter'), value: 'loadMore_pro', disabled: true },
    ];

    const filteredOptions =
        gridStyle === 'masonry'
            ? loadMoreOptions.filter((option) => option.value !== 'pagination')
            : loadMoreOptions;

    const isDifferentFromDefault = () => {
        return (
            loadMoreEnable !== blockJSON.attributes.loadMoreEnable.default ||
            paginationPosition !==
                blockJSON.attributes.paginationPosition.default ||
            loadMoreScrollTo !==
                blockJSON.attributes.loadMoreScrollTo.default ||
            loadMoreScrollToOffset !==
                blockJSON.attributes.loadMoreScrollToOffset.default ||
            loadMoreText !== blockJSON.attributes.loadMoreText.default ||
            loadMoreTextLoading !==
                blockJSON.attributes.loadMoreTextLoading.default ||
            useCustomPaginationParam !==
                blockJSON.attributes.useCustomPaginationParam.default ||
            customPaginationParam !==
                blockJSON.attributes.customPaginationParam.default ||
            showSortingMenu !== blockJSON.attributes.showSortingMenu.default ||
            resultCountEnable !==
                blockJSON.attributes.resultCountEnable.default ||
            resultCountPosition !==
                blockJSON.attributes.resultCountPosition.default ||
            resultCountSingleText !==
                blockJSON.attributes.resultCountSingleText.default ||
            resultCountAllText !==
                blockJSON.attributes.resultCountAllText.default ||
            resultCountMultipleText !==
                blockJSON.attributes.resultCountMultipleText.default ||
            mapHasMap !== blockJSON.attributes.mapHasMap.default ||
            mapApiKey !== blockJSON.attributes.mapApiKey.default ||
            mapDefaultPinAddress !==
                blockJSON.attributes.mapDefaultPinAddress.default ||
            mapMouseWheel !== blockJSON.attributes.mapMouseWheel.default ||
            mapMobileDragging !==
                blockJSON.attributes.mapMobileDragging.default ||
            mapDefaultZoom !== blockJSON.attributes.mapDefaultZoom.default ||
            dmachMapAcf !== blockJSON.attributes.dmachMapAcf.default ||
            mapShowAll !== blockJSON.attributes.mapShowAll.default ||
            mapShowAllCount !== blockJSON.attributes.mapShowAllCount.default ||
            mapTooltipShortcode !==
                blockJSON.attributes.mapTooltipShortcode.default ||
            infoviewLayoutAjax !==
                blockJSON.attributes.infoviewLayoutAjax.default ||
            mapCustomIcon !== blockJSON.attributes.mapCustomIcon.default ||
            mapHideMarketLabel !==
                blockJSON.attributes.mapHideMarketLabel.default ||
            mapCluster !== blockJSON.attributes.mapCluster.default ||
            mapCenterFirstPost !==
                blockJSON.attributes.mapCenterFirstPost.default
        );
    };
    const resetSettings = () => {
        setAttributes({
            loadMoreEnable: blockJSON.attributes.loadMoreEnable.default,
            paginationPosition:
                gridStyle === 'masonry'
                    ? 'off'
                    : blockJSON.attributes.paginationPosition.default,
            loadMoreScrollTo: blockJSON.attributes.loadMoreScrollTo.default,
            loadMoreScrollToOffset:
                blockJSON.attributes.loadMoreScrollToOffset.default,
            loadMoreText: blockJSON.attributes.loadMoreText.default,
            loadMoreTextLoading:
                blockJSON.attributes.loadMoreTextLoading.default,
            useCustomPaginationParam:
                blockJSON.attributes.useCustomPaginationParam.default,
            customPaginationParam:
                blockJSON.attributes.customPaginationParam.default,
            showSortingMenu: blockJSON.attributes.showSortingMenu.default,
            resultCountEnable: blockJSON.attributes.resultCountEnable.default,
            resultCountPosition:
                blockJSON.attributes.resultCountPosition.default,
            resultCountSingleText:
                blockJSON.attributes.resultCountSingleText.default,
            resultCountAllText: blockJSON.attributes.resultCountAllText.default,
            resultCountMultipleText:
                blockJSON.attributes.resultCountMultipleText.default,
            mapHasMap: blockJSON.attributes.mapHasMap.default,
            mapApiKey: blockJSON.attributes.mapApiKey.default,
            mapDefaultPinAddress:
                blockJSON.attributes.mapDefaultPinAddress.default,
            mapMouseWheel: blockJSON.attributes.mapMouseWheel.default,
            mapMobileDragging: blockJSON.attributes.mapMobileDragging.default,
            mapDefaultZoom: blockJSON.attributes.mapDefaultZoom.default,
            dmachMapAcf: blockJSON.attributes.dmachMapAcf.default,
            mapShowAll: blockJSON.attributes.mapShowAll.default,
            mapShowAllCount: blockJSON.attributes.mapShowAllCount.default,
            mapTooltipShortcode:
                blockJSON.attributes.mapTooltipShortcode.default,
            infoviewLayoutAjax: blockJSON.attributes.infoviewLayoutAjax.default,
            mapCustomIcon: blockJSON.attributes.mapCustomIcon.default,
            mapHideMarketLabel: blockJSON.attributes.mapHideMarketLabel.default,
            mapCluster: blockJSON.attributes.mapCluster.default,
            mapCenterFirstPost: blockJSON.attributes.mapCenterFirstPost.default,
        });
    };
    return (
        <PanelBody
            title={__('Element Settings', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p className='customize-control-title-wrapper'>
                <strong className='custom-control-label-wrapper'>
                    {__(
                        'Choose how to display load more posts',
                        'divi-ajax-filter'
                    )}
                </strong>
                <Tooltip
                    text={__(
                        'If you want to show a way for the visitors to get more posts you can choose either Load More or Pagination. If you do not want this option - choose "none".',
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
                'divi_ajax_filter_al_load_more_enable_control',
                <SelectControl
                    value={loadMoreEnable}
                    options={filteredOptions}
                    onChange={(value) =>
                        setAttributes({ loadMoreEnable: value })
                    }
                    __nextHasNoMarginBottom={true}
                    __next40pxDefaultSize={true}
                />,
                { loadMoreEnable, setAttributes }
            )}

            {loadMoreEnable === 'pagination' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Pagination Position', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose the position of the pagination.',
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
                    {applyFilters(
                        'divi_ajax_filter_al_pagination_position_control',
                        <SelectControl
                            value={paginationPosition}
                            options={[
                                {
                                    label: __('Top [PRO]', 'divi-ajax-filter'),
                                    value: 'pagination_position_pro',
                                    disabled: true,
                                },
                                {
                                    label: __('Bottom', 'divi-ajax-filter'),
                                    value: 'bottom',
                                },
                                {
                                    label: __(
                                        'Top and Bottom [PRO]',
                                        'divi-ajax-filter'
                                    ),
                                    value: 'pagination_position_pro',
                                    disabled: true,
                                },
                            ]}
                            onChange={(value) =>
                                setAttributes({ paginationPosition: value })
                            }
                            __nextHasNoMarginBottom={true}
                            __next40pxDefaultSize={true}
                        />,
                        { paginationPosition, setAttributes }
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
                                        'Use Custom Pagination Parameter',
                                        'divi-ajax-filter'
                                    )}
                                </span>
                                <Tooltip
                                    text={__(
                                        'Use your own URL segment before "_page" so this loop does not share the same page number as another archive loop on the page.',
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
                                checked={useCustomPaginationParam}
                                onChange={(value) =>
                                    setAttributes({
                                        useCustomPaginationParam: value,
                                    })
                                }
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                    </Flex>

                    {useCustomPaginationParam && (
                        <TextControl
                            label={__(
                                'Pagination Parameter',
                                'divi-ajax-filter'
                            )}
                            help={__(
                                'Letters, numbers, dashes, and underscores only. The URL will look like ?yourtext_page=2.',
                                'divi-ajax-filter'
                            )}
                            value={customPaginationParam || ''}
                            onChange={(value) =>
                                setAttributes({ customPaginationParam: value })
                            }
                            __nextHasNoMarginBottom={true}
                            __next40pxDefaultSize={true}
                        />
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
                                        'Scroll to Top After Pagination',
                                        'divi-ajax-filter'
                                    )}
                                </span>
                                <Tooltip
                                    text={__(
                                        'Enable this setting to scroll to the top of the page after the posts are updated.',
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
                                checked={loadMoreScrollTo}
                                onChange={onChangeToggleControl(
                                    'loadMoreScrollTo'
                                )}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                    </Flex>

                    {loadMoreScrollTo && (
                        <>
                            <p className='customize-control-title-wrapper'>
                                <strong>
                                    {__(
                                        'Scroll to Top Offset',
                                        'divi-ajax-filter'
                                    )}
                                </strong>
                                <Tooltip
                                    text={__(
                                        'Enter the offset in pixels for the scroll to top action.',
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
                                value={loadMoreScrollToOffset}
                                onChange={(value) =>
                                    setAttributes({
                                        loadMoreScrollToOffset: value,
                                    })
                                }
                                min={0}
                                max={100}
                                step={1}
                                __nextHasNoMarginBottom={true}
                                __next40pxDefaultSize={true}
                            />
                        </>
                    )}
                </>
            )}

            {loadMoreEnable === 'on' &&
                applyFilters('divi_ajax_filter_al_load_more_enable_on_control', null, {
                    loadMoreText,
                    loadMoreTextLoading,
                    setAttributes,
                    Tooltip,
                    TextControl,
                })}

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
                                'Show Default OrderBy Menu',
                                'divi-ajax-filter'
                            )}
                        </span>
                        <Tooltip
                            text={__(
                                'Show/Hide the sorting dropdown menu in the frontend.',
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
                        checked={showSortingMenu}
                        onChange={onChangeToggleControl('showSortingMenu')}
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
                            {__('Show Results Count', 'divi-ajax-filter')}
                        </span>
                        <Tooltip
                            text={__(
                                'Enable this setting to show the results count.',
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
                        checked={resultCountEnable}
                        onChange={onChangeToggleControl('resultCountEnable')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {resultCountEnable && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Results Count Position', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose the position of the results count.',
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
                        value={resultCountPosition}
                        options={[
                            {
                                label: __('Top', 'divi-ajax-filter'),
                                value: 'top',
                            },
                            {
                                label: __('Bottom', 'divi-ajax-filter'),
                                value: 'bottom',
                            },
                        ]}
                        onChange={(value) =>
                            setAttributes({ resultCountPosition: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__(
                                'Results Count Singular Text',
                                'divi-ajax-filter'
                            )}
                        </strong>
                        <Tooltip
                            text={__(
                                'Enter the text to display when there is only one result.',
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
                        value={resultCountSingleText}
                        onChange={(value) =>
                            setAttributes({ resultCountSingleText: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Results Count All Text', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Enter the text that will appear when all results are displayed. Use %d as a placeholder, which will be replaced with the total number of results.',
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
                        value={resultCountAllText}
                        onChange={(value) =>
                            setAttributes({ resultCountAllText: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__(
                                'Results Count Multiple Text',
                                'divi-ajax-filter'
                            )}
                        </strong>
                        <Tooltip
                            text={__(
                                'Enter the text that will appear when multiple results are displayed. Use %d as placeholders: the first %d is the starting number, the second %d is the ending number, and the third %d is the total number of results.',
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
                        value={resultCountMultipleText}
                        onChange={(value) =>
                            setAttributes({ resultCountMultipleText: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            {/* <Flex align="center" justify="flex-start">
                <FlexItem style={{ maxWidth: '32px'}}>
                    <ToggleControl
                        checked={mapHasMap}
                        onChange={onChangeToggleControl('mapHasMap')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
                <FlexItem>
                    <span>
                        {__('Has Map', 'divi-ajax-filter')}
                    </span>
                    <Tooltip text={__('If you are using ACF Map field, enable this setting to show the map with the posts on.', 'divi-ajax-filter')} >
                        <span
                            className="dashicons dashicons-editor-help"
                            style={{ cursor: 'pointer', fontSize: '16px' }}
                        />
                    </Tooltip>
                </FlexItem>
            </Flex>

            {mapHasMap && (
                <>
                    <p>
                        <strong>
                            {__('Google Map API Key', 'divi-ajax-filter')}
                            <Tooltip text={__('The Maps module uses the Google Maps API and requires a valid Google API Key to function. Before using the map module, please make sure you have added your API key here.', 'divi-ajax-filter')}>
                                <span className="dashicons dashicons-editor-help" style={{ cursor: 'pointer', marginLeft: '5px' }}></span>
                            </Tooltip>
                        </strong>
                    </p>
                    <TextControl
                        value={mapApiKey}
                        onChange={(value) => setAttributes({ mapApiKey: value })}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p>
                        <strong>
                            {__('Default Pin Address', 'divi-ajax-filter')}
                            <Tooltip text={__('Enter an address for the map center point, and the address will be geocoded and displayed on the map below.', 'divi-ajax-filter')}>
                                <span className="dashicons dashicons-editor-help" style={{ cursor: 'pointer', marginLeft: '5px' }}></span>
                            </Tooltip>
                        </strong>
                    </p>
                    <TextControl
                        label={__('Default Pin Address', 'divi-ajax-filter')}
                        value={mapDefaultPinAddress}
                        onChange={(value) => setAttributes({ mapDefaultPinAddress: value })}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <Flex align="center" justify="flex-start">
                        <FlexItem style={{ maxWidth: '32px'}}>
                            <ToggleControl
                                checked={mapMouseWheel}
                                onChange={onChangeToggleControl('mapMouseWheel')}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                        <FlexItem>
                            <span>
                                {__('Map Mouse Wheel Scroll', 'divi-ajax-filter')}
                            </span>
                            <Tooltip text={__('Here you can choose whether the zoom level will be controlled by mouse wheel or not.', 'divi-ajax-filter')} >
                                <span
                                    className="dashicons dashicons-editor-help"
                                    style={{ cursor: 'pointer', fontSize: '16px' }}
                                />
                            </Tooltip>
                        </FlexItem>
                    </Flex>

                    <Flex align="center" justify="flex-start">
                        <FlexItem style={{ maxWidth: '32px'}}>
                            <ToggleControl
                                checked={mapMobileDragging}
                                onChange={onChangeToggleControl('mapMobileDragging')}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                        <FlexItem>
                            <span>
                                {__('Map Mobile Dragging', 'divi-ajax-filter')}
                            </span>
                            <Tooltip text={__('Here you can choose whether or not the map will be draggable on mobile devices.', 'divi-ajax-filter')} >
                                <span
                                    className="dashicons dashicons-editor-help"
                                    style={{ cursor: 'pointer', fontSize: '16px' }}
                                />
                            </Tooltip>
                        </FlexItem>
                    </Flex>

                    <p>
                        <strong>
                            {__('Default zoom', 'divi-ajax-filter')}
                            <Tooltip text={__('Here you can choose Default zoom level.', 'divi-ajax-filter')}>
                                <span className="dashicons dashicons-editor-help" style={{ cursor: 'pointer', marginLeft: '5px' }}></span>
                            </Tooltip>
                        </strong>
                    </p>
                    <TextControl
                        label={__('Default zoom', 'divi-ajax-filter')}
                        value={mapDefaultZoom}
                        onChange={(value) => setAttributes({ mapDefaultZoom: value })}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p>
                        <strong>
                            {__('Select Custom Map ACF Field', 'divi-ajax-filter')}
                            <Tooltip text={__('Choose the ACF field name to get Custom Map.', 'divi-ajax-filter')}>
                                <span className="dashicons dashicons-editor-help" style={{ cursor: 'pointer', marginLeft: '5px' }}></span>
                            </Tooltip>
                        </strong>
                    </p>
                    {renderSelect('Select Custom Map ACF Field', dmachMapAcf, (val) => setAttributes({ dmachMapAcf: val }))}

                    <Flex align="center" justify="flex-start">
                        <FlexItem style={{ maxWidth: '32px'}}>
                            <ToggleControl
                                checked={mapShowAll}
                                onChange={onChangeToggleControl('mapShowAll')}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                        <FlexItem>
                            <span>
                                {__('Show all Posts on the Map', 'divi-ajax-filter')}
                            </span>
                            <Tooltip text={__('Enable this setting to show all posts on the map.', 'divi-ajax-filter')} >
                                <span
                                    className="dashicons dashicons-editor-help"
                                    style={{ cursor: 'pointer', fontSize: '16px' }}
                                />
                            </Tooltip>
                        </FlexItem>
                    </Flex>

                    {mapShowAll && (
                        <>
                            <p>
                                <strong>
                                    {__('Number of Posts to Show on the Map', 'divi-ajax-filter')}
                                    <Tooltip text={__('Enter the number of posts to show on the map (when showing all).', 'divi-ajax-filter')}>
                                        <span className="dashicons dashicons-editor-help" style={{ cursor: 'pointer', marginLeft: '5px' }}></span>
                                    </Tooltip>
                                </strong>
                            </p>
                            <TextControl
                                value={mapShowAllCount}
                                onChange={(value) => setAttributes({ mapShowAllCount: value })}
                                __nextHasNoMarginBottom={true}
                                __next40pxDefaultSize={true}
                            />
                        </>
                    )}

                    <p>
                        <strong>
                            {__('Marker Tooltip Shortcode', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip text={__('If you want to create your own HTML and use a shortcode to insert into the tooltip - add the shortcode here (Do not include []) - for example if your shortcode is called [shortcode_name] - just add: shortcode_name.', 'divi-ajax-filter')}>
                            <span className="dashicons dashicons-editor-help" style={{ cursor: 'pointer', marginLeft: '5px' }}></span>
                        </Tooltip>
                    </p>
                    <TextControl
                        value={mapTooltipShortcode}
                        onChange={(value) => setAttributes({ mapTooltipShortcode: value })}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p>
                        <strong>
                            {__('Layout Loading Method', 'divi-ajax-filter')}
                            <Tooltip text={__('Choose the layout to display in the marker tooltip.', 'divi-ajax-filter')}>
                                <span className="dashicons dashicons-editor-help" style={{ cursor: 'pointer', marginLeft: '5px' }}></span>
                            </Tooltip>
                        </strong>
                    </p>
                    <SelectControl
                        value={infoviewLayoutAjax}
                        options={[
                            { label: __('Normal', 'divi-ajax-filter'), value: 'off' },
                            { label: __('Ajax', 'divi-ajax-filter'), value: 'on' },
                        ]}
                        onChange={(value) => setAttributes({ infoviewLayoutAjax: value })}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p>
                        <strong>
                            {__('Custom Marker Icon', 'divi-ajax-filter')}
                            <Tooltip text={__('Select svg file for Marker icon.', 'divi-ajax-filter')}>
                                <span className="dashicons dashicons-editor-help" style={{ cursor: 'pointer', marginLeft: '5px' }}></span>
                            </Tooltip>
                        </strong>
                    </p>
                    <MediaUploadCheck>
                        <MediaUpload
                            onSelect={onSelectImage}
                            allowedTypes={['image']}
                            render={({ open }) => (
                                <div style={{ marginBottom: '10px' }}>
                                    <Button onClick={open} isPrimary>
                                        {mapCustomIcon ? __('Replace Custom Marker Icon', 'divi-ajax-filter') : __('Upload Custom Marker Icon', 'divi-ajax-filter')}
                                    </Button>
                                </div>
                            )}
                        />
                    </MediaUploadCheck>

                    {mapCustomIcon && (
                        <div style={{ marginTop: '10px', marginBottom: '10px' }}>
                            <img
                                src={mapCustomIcon}
                                alt={__('Custom Icon Preview', 'divi-ajax-filter')}
                                style={{ maxWidth: '100%', height: 'auto', border: '1px solid #ccc' }}
                            />

                            <div style={{ marginTop: '10px' }}>
                                <Button
                                    isDestructive
                                    variant="secondary"
                                    onClick={onRemoveImage}
                                >
                                    {__('Remove Custom Marker Icon', 'divi-ajax-filter')}
                                </Button>
                            </div>
                        </div>
                    )}

                    <Flex align="center" justify="flex-start">
                        <FlexItem style={{ maxWidth: '32px'}}>
                            <ToggleControl
                                checked={mapHideMarketLabel}
                                onChange={onChangeToggleControl('mapHideMarketLabel')}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                        <FlexItem>
                            <span>
                                {__('Hide Marker Label', 'divi-ajax-filter')}
                            </span>
                            <Tooltip text={__('Enable this setting to hide the marker label.', 'divi-ajax-filter')} >
                                <span
                                    className="dashicons dashicons-editor-help"
                                    style={{ cursor: 'pointer', fontSize: '16px' }}
                                />
                            </Tooltip>
                        </FlexItem>
                    </Flex>

                    <Flex align="center" justify="flex-start">
                        <FlexItem style={{ maxWidth: '32px'}}>
                            <ToggleControl
                                checked={mapCluster}
                                onChange={onChangeToggleControl('mapCluster')}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                        <FlexItem>
                            <span>
                                {__('Cluster Map', 'divi-ajax-filter')}
                            </span>
                            <Tooltip text={__('Enable this setting to cluster the markers on the map.', 'divi-ajax-filter')} >
                                <span
                                    className="dashicons dashicons-editor-help"
                                    style={{ cursor: 'pointer', fontSize: '16px' }}
                                />
                            </Tooltip>
                        </FlexItem>
                    </Flex>

                    <Flex align="center" justify="flex-start">
                        <FlexItem style={{ maxWidth: '32px'}}>
                            <ToggleControl
                                checked={mapCenterFirstPost}
                                onChange={onChangeToggleControl('mapCenterFirstPost')}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                        <FlexItem>
                            <span>
                                {__('Center Map to First Post', 'divi-ajax-filter')}
                            </span>
                            <Tooltip text={__('Enable this setting to center the map to the first post in the loop. Disable to control the map center in the Divi Builder map module', 'divi-ajax-filter')} >
                                <span
                                    className="dashicons dashicons-editor-help"
                                    style={{ cursor: 'pointer', fontSize: '16px' }}
                                />
                            </Tooltip>
                        </FlexItem>
                    </Flex>
                </>
            )} */}
        </PanelBody>
    );
}
