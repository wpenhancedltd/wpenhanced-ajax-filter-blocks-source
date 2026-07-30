import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    SelectControl,
    ToggleControl,
    TextControl,
    Tooltip,
    Flex,
    FlexItem,
    Disabled,
} from '@wordpress/components';
import { useEffect } from '@wordpress/element';

import localeOptions from '../../../../../../divi/divi-5/server/Modules/FilterPostsItem/languages.json';
import blockJSON from './../../block.json';
import ResetPanel from '../../../global/ResetPanel';
import { applyFilters } from '@wordpress/hooks';
import UpgradeToPro from '../../../global/UpgradeToPro';

export default function LayoutOptions({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        filter,
        filterType,
        filterValueType,
        dateSingle,
        dateFormat,
        datePlaceholder,
        dateDisable,
        dateIncludePresets,
        dateLocale,
        rangeType,
        swatches,
        minPrice,
        maxPrice,
        showParamaters,
        showLabel,
        customLabel,
        filterWidth,
    } = attributes;
    const selectOptions = [
        { label: __('None', 'divi-ajax-filter'), value: 'none' },
        { label: __('Select', 'divi-ajax-filter'), value: 'select' },
        {
            label: __('Checkbox / Radio Buttons', 'divi-ajax-filter'),
            value: 'radio',
        },
    ];
    if (filter === 'published_date') {
        selectOptions.length = 0;
        selectOptions.push({
            label: __('Date/Date Range Picker', 'divi-ajax-filter'),
            value: 'date_range',
        });
    }
    if (
        filter !== 'published_date' &&
        filter !== 'search' &&
        filter !== 'posttypes' &&
        filter !== 'acf_map' &&
        filter !== 'tags' &&
        filter !== 'category' &&
        filter !== 'productrating' &&
        filter !== 'stock_status'
    ) {
        selectOptions.push({
            label: __('Number / Range', 'divi-ajax-filter'),
            value: 'number_range',
        });
    }

    if (filter === 'acf' || filter === 'custom_meta') {
        selectOptions.push({
            label: __('Date/Date Range Picker', 'divi-ajax-filter'),
            value: 'date_range',
        });
    }

    useEffect(() => {
        if (filter === 'published_date' && filterType !== 'date_range') {
            setAttributes({ filterType: 'date_range' });
        }
    }, [filter, filterType, setAttributes]);

    const localeOptionsParse = (localeOptions) => {
        return Object.entries(localeOptions).map(([key, value]) => ({
            value: key,
            label: value.languageName,
        }));
    };

    const isDifferentFromDefault = () => {
        return (
            filterType !== blockJSON.attributes.filterType.default ||
            filterValueType !== blockJSON.attributes.filterValueType.default ||
            dateSingle !== blockJSON.attributes.dateSingle.default ||
            dateFormat !== blockJSON.attributes.dateFormat.default ||
            datePlaceholder !== blockJSON.attributes.datePlaceholder.default ||
            dateDisable !== blockJSON.attributes.dateDisable.default ||
            dateIncludePresets !==
                blockJSON.attributes.dateIncludePresets.default ||
            dateLocale !== blockJSON.attributes.dateLocale.default ||
            rangeType !== blockJSON.attributes.rangeType.default ||
            swatches !== blockJSON.attributes.swatches.default ||
            minPrice !== blockJSON.attributes.minPrice.default ||
            maxPrice !== blockJSON.attributes.maxPrice.default ||
            showParamaters !== blockJSON.attributes.showParamaters.default ||
            showLabel !== blockJSON.attributes.showLabel.default ||
            customLabel !== blockJSON.attributes.customLabel.default ||
            filterWidth !== blockJSON.attributes.filterWidth.default
        );
    };

    const resetSettings = () => {
        setAttributes({
            filterType: blockJSON.attributes.filterType.default,
            filterValueType: blockJSON.attributes.filterValueType.default,
            dateSingle: blockJSON.attributes.dateSingle.default,
            dateFormat: blockJSON.attributes.dateFormat.default,
            datePlaceholder: blockJSON.attributes.datePlaceholder.default,
            dateDisable: blockJSON.attributes.dateDisable.default,
            dateIncludePresets:
                blockJSON.attributes.dateIncludePresets.default,
            dateLocale: blockJSON.attributes.dateLocale.default,
            rangeType: blockJSON.attributes.rangeType.default,
            swatches: blockJSON.attributes.swatches.default,
            minPrice: blockJSON.attributes.minPrice.default,
            maxPrice: blockJSON.attributes.maxPrice.default,
            showParamaters: blockJSON.attributes.showParamaters.default,
            showLabel: blockJSON.attributes.showLabel.default,
            customLabel: blockJSON.attributes.customLabel.default,
            filterWidth: blockJSON.attributes.filterWidth.default,
        });
    };

    return (
        <PanelBody
            title={__('Layout Options', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            {filter !== 'search' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Filter Type', 'divi-ajax-filter')}</strong>
                        <Tooltip
                            text={__(
                                'Choose how you want the filter to be displayed.',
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
                        value={filterType}
                        options={selectOptions}
                        onChange={(value) =>
                            setAttributes({ filterType: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            {((filter !== 'productprice' &&
                filter !== 'search' &&
                filter !== 'acf_map') ||
                swatches) &&
                filterType !== 'date_range' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Filter Value Type', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Select the type of filter you are using - for example if it is a select or radio filter - it should be a string. If you are using a range or number filter, you need to choose either numeric or with decimal depending on how you have your numbers formatted.',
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
                        value={filterValueType}
                        options={[
                            {
                                label: __('String', 'divi-ajax-filter'),
                                value: 'string',
                            },
                            {
                                label: __('Numeric', 'divi-ajax-filter'),
                                value: 'numeric',
                            },
                            {
                                label: __(
                                    'Numeric with decimal',
                                    'divi-ajax-filter'
                                ),
                                value: 'decimal',
                            },
                        ]}
                        onChange={(value) =>
                            setAttributes({ filterValueType: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            {filterType === 'date_range' && (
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
                                    {__('Single Date?', 'divi-ajax-filter')}
                                </span>
                                <Tooltip
                                    text={__(
                                        'Enable this setting to indicate that the date is a single date, not a date range.',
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
                                checked={dateSingle}
                                onChange={onChangeToggleControl('dateSingle')}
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
                                        'Include Presets?',
                                        'divi-ajax-filter'
                                    )}
                                </span>
                                <Tooltip
                                    text={__(
                                        'Enable this to show quick preset ranges like Today, Last 7 days, This month, and All time in the date picker.',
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
                                checked={dateIncludePresets}
                                onChange={onChangeToggleControl(
                                    'dateIncludePresets'
                                )}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                    </Flex>

                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Date Format', 'divi-ajax-filter')}</strong>
                        <Tooltip
                            text={__(
                                'Choose the date format for the date picker. Full Year format is YYYY.',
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
                        value={dateFormat}
                        onChange={(value) =>
                            setAttributes({ dateFormat: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Date Field placeholder', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Enter the placeholder text for the date field.',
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
                        value={datePlaceholder}
                        onChange={(value) =>
                            setAttributes({ datePlaceholder: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Disable Dates', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Select the way you want to disable dates in the picker',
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
                        value={dateDisable}
                        options={[
                            {
                                label: __('None', 'divi-ajax-filter'),
                                value: 'none',
                            },
                            {
                                label: __(
                                    'Disable Past Days',
                                    'divi-ajax-filter'
                                ),
                                value: 'disable_past',
                            },
                            {
                                label: __(
                                    'Disable Future Days',
                                    'divi-ajax-filter'
                                ),
                                value: 'disable_future',
                            },
                        ]}
                        onChange={(value) =>
                            setAttributes({ dateDisable: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__(
                                'Date & Time Picker Language',
                                'divi-ajax-filter'
                            )}
                        </strong>
                        <Tooltip
                            text={__(
                                'Select the language for your datepicker',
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
                        value={dateLocale}
                        options={localeOptionsParse(localeOptions)}
                        onChange={(value) =>
                            setAttributes({ dateLocale: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            {filterType === 'number_range' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Range Type', 'divi-ajax-filter')}</strong>
                        <Tooltip
                            text={__(
                                'Choose the type of range you want to filter.',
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
                        value={rangeType}
                        options={[
                            {
                                label: __('None', 'divi-ajax-filter'),
                                value: 'none',
                            },
                            {
                                label: __('Single', 'divi-ajax-filter'),
                                value: 'single',
                            },
                            {
                                label: __('Double', 'divi-ajax-filter'),
                                value: 'double',
                            },
                        ]}
                        onChange={(value) =>
                            setAttributes({ rangeType: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            {(filter === 'productattr' || filter === 'productrating') && (
                <Flex
                    direction='column'
                    gap='8px'
                    style={{ marginBottom: '16px' }}
                    justify='flex-start'
                >
                    <FlexItem isBlock={true}>
                        <Flex justify='space-between' align='center'>
                            <span>
                                {filter === 'productattr'
                                    ? __(
                                          'Display Attributes as Swatches?',
                                          'divi-ajax-filter'
                                      )
                                    : __(
                                          'Display Ratings as Stars?',
                                          'divi-ajax-filter'
                                      )}
                            </span>
                            <Tooltip
                                text={
                                    filter === 'productattr'
                                        ? __(
                                              'Enable this option if you want to show the product attributes as swatches.',
                                              'divi-ajax-filter'
                                          )
                                        : __(
                                              'Enable this option if you want to show the ratings as stars.',
                                              'divi-ajax-filter'
                                          )
                                }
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
                            checked={swatches}
                            onChange={onChangeToggleControl('swatches')}
                            __nextHasNoMarginBottom={true}
                        />
                    </FlexItem>
                </Flex>
            )}

            {filter === 'productprice' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Min Price Setting', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose how you want the get min price in price range.',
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
                        value={minPrice}
                        options={[
                            {
                                label: __('Min of Store', 'divi-ajax-filter'),
                                value: 'store',
                            },
                            {
                                label: __(
                                    'Min of current category (Category Page Only)',
                                    'divi-ajax-filter'
                                ),
                                value: 'category',
                            },
                            {
                                label: __(
                                    'Custom (Specify in Range Filter Options Tab Below)',
                                    'divi-ajax-filter'
                                ),
                                value: 'custom',
                            },
                        ]}
                        onChange={(value) => setAttributes({ minPrice: value })}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Max Price Setting', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose how you want the get max price in price range.',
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
                        value={maxPrice}
                        options={[
                            {
                                label: __('Max of Store', 'divi-ajax-filter'),
                                value: 'store',
                            },
                            {
                                label: __(
                                    'Max of current category (Category Page Only)',
                                    'divi-ajax-filter'
                                ),
                                value: 'category',
                            },
                            {
                                label: __(
                                    'Custom (Specify in Range Filter Options Tab Below)',
                                    'divi-ajax-filter'
                                ),
                                value: 'custom',
                            },
                        ]}
                        onChange={(value) => setAttributes({ maxPrice: value })}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            <p className='customize-control-title-wrapper'>
                <strong>
                    {__('Show Filter Parameters', 'divi-ajax-filter')}
                </strong>
                <div>
                    {applyFilters(
                        'divi_ajax_filter_upgrade_to_pro_control',
                        <UpgradeToPro
                            title={__(
                                'Show Filter Parameters',
                                'divi-ajax-filter'
                            )}
                        />
                    )}
                    <Tooltip
                        text={__(
                            'If you want to have the filter selections show up above the archive loop so the customer can see and remove them, enable this.',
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
                'divi_ajax_filter_fpi_show_filter_parameters_control',
                <SelectControl
                    value={showParamaters}
                    options={[
                        {
                            label: __('No', 'divi-ajax-filter'),
                            value: 'showParamaters_pro',
                        },
                        {
                            label: __('Yes with Title', 'divi-ajax-filter'),
                            value: 'showParamaters_pro',
                        },
                        {
                            label: __(
                                'Yes without Title, just the Value',
                                'divi-ajax-filter'
                            ),
                            value: 'showParamaters_pro',
                        },
                    ]}
                    onChange={(value) =>
                        setAttributes({ showParamaters: value })
                    }
                    disabled={true}
                    __nextHasNoMarginBottom={true}
                    __next40pxDefaultSize={true}
                />,
                { showParamaters, setAttributes }
            )}

            <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem isBlock={true}>
                    <Flex justify='space-between' align='center'>
                        <span>{__('Show Label', 'divi-ajax-filter')}</span>
                        <Tooltip
                            text={__(
                                'Enable this option if you want to show the label.',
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
                        checked={showLabel}
                        onChange={onChangeToggleControl('showLabel')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {showLabel && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Custom Label', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Enter the custom label or leave it blank for the default label',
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
                        value={customLabel}
                        onChange={(value) =>
                            setAttributes({ customLabel: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Filter Width', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Choose the width of the filter.',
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
                value={filterWidth}
                options={[
                    {
                        label: __('Full', 'divi-ajax-filter'),
                        value: 'et_pb_column_4_4',
                    },
                    {
                        label: __('Three Quarter', 'divi-ajax-filter'),
                        value: 'et_pb_column_3_4',
                    },
                    {
                        label: __('Two Thirds', 'divi-ajax-filter'),
                        value: 'et_pb_column_2_3',
                    },
                    {
                        label: __('Half', 'divi-ajax-filter'),
                        value: 'et_pb_column_1_2',
                    },
                    {
                        label: __('Third', 'divi-ajax-filter'),
                        value: 'et_pb_column_1_3',
                    },
                    {
                        label: __('Quarter', 'divi-ajax-filter'),
                        value: 'et_pb_column_1_4',
                    },
                ]}
                onChange={(value) => setAttributes({ filterWidth: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />
        </PanelBody>
    );
}
