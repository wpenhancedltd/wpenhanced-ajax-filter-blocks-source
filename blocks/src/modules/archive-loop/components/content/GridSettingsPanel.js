import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    SelectControl,
    ToggleControl,
    RangeControl,
    __experimentalUnitControl as UnitControl,
    Tooltip,
    Flex,
    FlexItem,
} from '@wordpress/components';
import blockJSON from '../../block.json';
import ResetPanel from '../../../global/ResetPanel';
import { applyFilters } from '@wordpress/hooks';
import { usePreviewDeviceType } from '../../../global/UsePreviewDeviceType';

export default function GridSettingsPanel({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        gridStyle,
        masonryAjaxBuffer,
        equalHeight,
        alignLastModule,
        columns,
        columnsTablet,
        columnsMobile,
        customGutter,
        customGutterGap,
        customGutterGapUnit,
        customGutterColumns,
        customGutterColumnsUnit,
        listPosition,
        defaultState,
        listCookieTime,
    } = attributes;

    const deviceType = usePreviewDeviceType();

    const isDifferentFromDefault = () => {
        return (
            gridStyle !== blockJSON.attributes.gridStyle.default ||
            masonryAjaxBuffer !==
                blockJSON.attributes.masonryAjaxBuffer.default ||
            equalHeight !== blockJSON.attributes.equalHeight.default ||
            alignLastModule !== blockJSON.attributes.alignLastModule.default ||
            columns !== blockJSON.attributes.columns.default ||
            columnsTablet !== blockJSON.attributes.columnsTablet.default ||
            columnsMobile !== blockJSON.attributes.columnsMobile.default ||
            customGutter !== blockJSON.attributes.customGutter.default ||
            customGutterGap !== blockJSON.attributes.customGutterGap.default ||
            customGutterGapUnit !==
                blockJSON.attributes.customGutterGapUnit.default ||
            customGutterColumns !==
                blockJSON.attributes.customGutterColumns.default ||
            customGutterColumnsUnit !==
                blockJSON.attributes.customGutterColumnsUnit.default ||
            listPosition !== blockJSON.attributes.listPosition.default ||
            defaultState !== blockJSON.attributes.defaultState.default ||
            listCookieTime !== blockJSON.attributes.listCookieTime.default
        );
    };
    const resetSettings = () => {
        setAttributes({
            gridStyle: blockJSON.attributes.gridStyle.default,
            masonryAjaxBuffer: blockJSON.attributes.masonryAjaxBuffer.default,
            equalHeight: blockJSON.attributes.equalHeight.default,
            alignLastModule: blockJSON.attributes.alignLastModule.default,
            columns: blockJSON.attributes.columns.default,
            columnsTablet: blockJSON.attributes.columnsTablet.default,
            columnsMobile: blockJSON.attributes.columnsMobile.default,
            customGutter: blockJSON.attributes.customGutter.default,
            customGutterGap: blockJSON.attributes.customGutterGap.default,
            customGutterGapUnit:
                blockJSON.attributes.customGutterGapUnit.default,
            customGutterColumns:
                blockJSON.attributes.customGutterColumns.default,
            customGutterColumnsUnit:
                blockJSON.attributes.customGutterColumnsUnit.default,
            listPosition: blockJSON.attributes.listPosition.default,
            defaultState: blockJSON.attributes.defaultState.default,
            listCookieTime: blockJSON.attributes.listCookieTime.default,
        });
    };

    return (
        <PanelBody
            title={__('Grid Settings', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p className='customize-control-title-wrapper'>
                <strong>{__('Grid Style', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__('Choose the grid style.', 'divi-ajax-filter')}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            {applyFilters(
                'divi_ajax_filter_al_grid_style_control',
                <SelectControl
                    value={gridStyle}
                    options={[
                        {
                            label: __('Grid', 'divi-ajax-filter'),
                            value: 'grid',
                        },
                        {
                            label: __('List [PRO]', 'divi-ajax-filter'),
                            value: 'gridStyle_pro',
                            disabled: true,
                        },
                        {
                            label: __('Masonry', 'divi-ajax-filter'),
                            value: 'masonry',
                        },
                        {
                            label: __(
                                'Grid / List View Switch [PRO]',
                                'divi-ajax-filter'
                            ),
                            value: 'gridStyle_pro',
                            disabled: true,
                        },
                    ]}
                    onChange={(value) => setAttributes({ gridStyle: value })}
                    __nextHasNoMarginBottom={true}
                    __next40pxDefaultSize={true}
                />,
                { gridStyle, setAttributes }
            )}

            {gridStyle === 'masonry' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Masonry Ajax Delay', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'When using masonry, after ajax we need to re-sort the posts and create the masonry structure. Depending on your site you might need to increase this to run our code after the posts are loaded.',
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
                        value={masonryAjaxBuffer}
                        onChange={(value) =>
                            setAttributes({ masonryAjaxBuffer: value })
                        }
                        min={0}
                        max={5000}
                        step={1}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            {gridStyle !== 'masonry' && (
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
                                        'Equal Height Posts',
                                        'divi-ajax-filter'
                                    )}
                                </span>
                                <Tooltip
                                    text={__(
                                        'Enable this if you have the grid layout and want all your cards to be the same height.',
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
                                checked={equalHeight}
                                onChange={onChangeToggleControl('equalHeight')}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                    </Flex>
                </>
            )}

            {(gridStyle === 'grid' ||
                gridStyle === 'list' ||
                gridStyle === 'grid_list') &&
                equalHeight && (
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
                                            'Align last Module at the Bottom',
                                            'divi-ajax-filter'
                                        )}
                                    </span>
                                    <Tooltip
                                        text={__(
                                            'Enable this if you want the last module to be aligned at the bottom of the container.',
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
                                    checked={alignLastModule}
                                    onChange={onChangeToggleControl(
                                        'alignLastModule'
                                    )}
                                    __nextHasNoMarginBottom={true}
                                />
                            </FlexItem>
                        </Flex>
                    </>
                )}

            {gridStyle !== 'list' && (
                <>
                    {deviceType === 'Desktop' && (
                        <>
                            <p className='customize-control-title-wrapper'>
                                <strong>
                                    {__(
                                        'Columns on Desktop',
                                        'divi-ajax-filter'
                                    )}
                                </strong>
                                <Tooltip
                                    text={__(
                                        'Choose the number of columns.',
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
                                value={columns}
                                onChange={(value) =>
                                    setAttributes({ columns: value })
                                }
                                min={1}
                                max={6}
                                step={1}
                                __nextHasNoMarginBottom={true}
                                __next40pxDefaultSize={true}
                            />
                        </>
                    )}

                    {deviceType === 'Tablet' && (
                        <>
                            <p className='customize-control-title-wrapper'>
                                <strong>
                                    {__(
                                        'Columns on Tablet',
                                        'divi-ajax-filter'
                                    )}
                                </strong>
                                <Tooltip
                                    text={__(
                                        'Choose the number of columns on tablet.',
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
                                value={columnsTablet}
                                onChange={(value) =>
                                    setAttributes({ columnsTablet: value })
                                }
                                min={1}
                                max={4}
                                step={1}
                                __nextHasNoMarginBottom={true}
                                __next40pxDefaultSize={true}
                            />
                        </>
                    )}

                    {deviceType === 'Mobile' && (
                        <>
                            <p className='customize-control-title-wrapper'>
                                <strong>
                                    {__(
                                        'Columns on Mobile',
                                        'divi-ajax-filter'
                                    )}
                                </strong>
                                <Tooltip
                                    text={__(
                                        'Choose the number of columns on mobile.',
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
                                value={columnsMobile}
                                onChange={(value) =>
                                    setAttributes({ columnsMobile: value })
                                }
                                min={1}
                                max={2}
                                step={1}
                                __nextHasNoMarginBottom={true}
                                __next40pxDefaultSize={true}
                            />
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
                            {__('Custom Gutter Gaps', 'divi-ajax-filter')}
                        </span>
                        <Tooltip
                            text={__(
                                'Enable this if you want to set custom gutter gaps.',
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
                        checked={customGutter}
                        onChange={onChangeToggleControl('customGutter')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {customGutter && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Gutter Row Gap', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose the row gap (the distance between each grid item horizontally).',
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
                        value={customGutterGap}
                        onChange={(value) =>
                            setAttributes({ customGutterGap: value })
                        }
                        min={0}
                        max={100}
                        step={1}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                    {gridStyle !== 'list' && (
                        <>
                            <p className='customize-control-title-wrapper'>
                                <strong>
                                    {__('Gutter Column Gap', 'divi-ajax-filter')}
                                </strong>
                                <Tooltip
                                    text={__(
                                        'Choose the column gap (the distance between each grid item vertically).',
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
                                value={customGutterColumns}
                                onChange={(value) =>
                                    setAttributes({ customGutterColumns: value })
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

            {gridStyle === 'grid_list' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Grid List Position', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose the position of the grid list switch.',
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
                        value={listPosition}
                        options={[
                            {
                                label: __('Left', 'divi-ajax-filter'),
                                value: 'left',
                            },
                            {
                                label: __('Right', 'divi-ajax-filter'),
                                value: 'right',
                            },
                        ]}
                        onChange={(value) =>
                            setAttributes({ listPosition: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Default State', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose the default state of the grid list switch.',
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
                        value={defaultState}
                        options={[
                            {
                                label: __('Grid', 'divi-ajax-filter'),
                                value: 'grid',
                            },
                            {
                                label: __('List', 'divi-ajax-filter'),
                                value: 'list',
                            },
                        ]}
                        onChange={(value) =>
                            setAttributes({ defaultState: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Cookie Time (in days)', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose the time in days to store the grid list switch cookie.',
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
                        value={listCookieTime}
                        onChange={(value) =>
                            setAttributes({ listCookieTime: value })
                        }
                        min={0}
                        max={365}
                        step={1}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}
        </PanelBody>
    );
}
