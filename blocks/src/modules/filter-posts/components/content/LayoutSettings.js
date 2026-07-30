import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    SelectControl,
    RangeControl,
    TextControl,
    ToggleControl,
    Tooltip,
    Flex,
    FlexItem,
    Button,
    __experimentalUnitControl as UnitControl,
} from '@wordpress/components';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';
import { applyFilters } from '@wordpress/hooks';

export default function LayoutSettings({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        inlineButtons,
        location,
        columns,
        columnsTablet,
        columnsMobile,
        columnMinWidth,
        columnGap,
        appearance,
        toggleStartState,
        stockVisibilityMode,
        toggleSlideElementID,
        toggleSlideCloseText,
        hideReset,
        alignReset,
        showResetOnUpdate,
        filterParamContainer,
    } = attributes;
    // Reset function to restore default values
    const resetSettings = () => {
        setAttributes({
            location: blockJSON?.attributes?.location?.default,
            columnsTablet: blockJSON?.attributes?.columnsTablet?.default,
            columnsMobile: blockJSON?.attributes?.columnsMobile?.default,
            columns: blockJSON?.attributes?.columns?.default,
            columnMinWidth: blockJSON?.attributes?.columnMinWidth?.default,
            columnGap: blockJSON?.attributes?.columnGap?.default,
            appearance: blockJSON?.attributes?.appearance?.default,
            toggleStartState: blockJSON?.attributes?.toggleStartState?.default,
            stockVisibilityMode: blockJSON?.attributes?.stockVisibilityMode?.default,
            toggleSlideElementID:
                blockJSON?.attributes?.toggleSlideElementID?.default,
            toggleSlideCloseText:
                blockJSON?.attributes?.toggleSlideCloseText?.default,
            hideReset: blockJSON?.attributes?.hideReset?.default,
            alignReset: blockJSON?.attributes?.alignReset?.default,
            filterParamContainer: blockJSON?.attributes?.filterParamContainer?.default,
        });
    };

    // Check if attributes differ from default values
    const isDifferentFromDefault = () => {
        return (
            location !== blockJSON?.attributes?.location?.default ||
            columnsTablet !== blockJSON?.attributes?.columnsTablet?.default ||
            columnsMobile !== blockJSON?.attributes?.columnsMobile?.default ||
            columns !== blockJSON?.attributes?.columns?.default ||
            columnMinWidth !== blockJSON?.attributes?.columnMinWidth?.default ||
            columnGap !== blockJSON?.attributes?.columnGap?.default ||
            appearance !== blockJSON?.attributes?.appearance?.default ||
            toggleStartState !== blockJSON?.attributes?.toggleStartState?.default ||
            stockVisibilityMode !== blockJSON?.attributes?.stockVisibilityMode?.default ||
            toggleSlideElementID !==
                blockJSON?.attributes?.toggleSlideElementID?.default ||
            toggleSlideCloseText !==
                blockJSON?.attributes?.toggleSlideCloseText?.default ||
            hideReset !== blockJSON?.attributes?.hideReset?.default ||
            alignReset !== blockJSON?.attributes?.alignReset?.default ||
            filterParamContainer !== blockJSON?.attributes?.filterParamContainer?.default
        );
    };
    return (
        <PanelBody
            title={__('Layout Settings', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p className='customize-control-title-wrapper'>
                <strong>{__('Filter Location', 'divi-ajax-filter')}</strong>

                <Tooltip
                    text={__(
                        'Choose where you are placing the filter, this will change the appearance and the settings in the design tab.',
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
                value={location}
                options={[
                    {
                        label: __('Sidebar (Vertical Filters)', 'divi-ajax-filter'),
                        value: 'side',
                    },
                    {
                        label: __('Fullwidth (Horizontal Filters)', 'divi-ajax-filter'),
                        value: 'fullwidth',
                    },
                ]}
                onChange={(value) => setAttributes({ location: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            {location === 'fullwidth' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Columns Desktop', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Select the number of columns to display on desktop.',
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
                        value={columns}
                        options={[
                            {
                                label: __('Auto', 'divi-ajax-filter'),
                                value: 'auto',
                            },
                            {
                                label: __('1 Column', 'divi-ajax-filter'),
                                value: '1',
                            },
                            {
                                label: __('2 Columm', 'divi-ajax-filter'),
                                value: '2',
                            },
                            {
                                label: __('3 Column', 'divi-ajax-filter'),
                                value: '3',
                            },
                            {
                                label: __('4 Columm', 'divi-ajax-filter'),
                                value: '4',
                            },
                            {
                                label: __('5 Column', 'divi-ajax-filter'),
                                value: '5',
                            },
                            {
                                label: __('6 Columm', 'divi-ajax-filter'),
                                value: '6',
                            },
                            {
                                label: __('7 Column', 'divi-ajax-filter'),
                                value: '7',
                            },
                            {
                                label: __('8 Columm', 'divi-ajax-filter'),
                                value: '8',
                            },
                            {
                                label: __('9 Column', 'divi-ajax-filter'),
                                value: '9',
                            },
                            {
                                label: __('10 Columm', 'divi-ajax-filter'),
                                value: '10',
                            },
                        ]}
                        onChange={(value) => setAttributes({ columns: value })}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Columns Tablet', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Select the number of columns to display on tablet.',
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
                        value={columnsTablet}
                        options={[
                            {
                                label: __('Auto', 'divi-ajax-filter'),
                                value: 'auto',
                            },
                            {
                                label: __('1 Column', 'divi-ajax-filter'),
                                value: '1',
                            },
                            {
                                label: __('2 Columm', 'divi-ajax-filter'),
                                value: '2',
                            },
                            {
                                label: __('3 Column', 'divi-ajax-filter'),
                                value: '3',
                            },
                            {
                                label: __('4 Columm', 'divi-ajax-filter'),
                                value: '4',
                            },
                            {
                                label: __('5 Column', 'divi-ajax-filter'),
                                value: '5',
                            },
                            {
                                label: __('6 Columm', 'divi-ajax-filter'),
                                value: '6',
                            },
                        ]}
                        onChange={(value) =>
                            setAttributes({ columnsTablet: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Columns Mobile', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Select the number of columns to display on mobile.',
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
                        value={columnsMobile}
                        options={[
                            {
                                label: __('Auto', 'divi-ajax-filter'),
                                value: 'auto',
                            },
                            {
                                label: __('1 Column', 'divi-ajax-filter'),
                                value: '1',
                            },
                            {
                                label: __('2 Columm', 'divi-ajax-filter'),
                                value: '2',
                            },
                            {
                                label: __('3 Column', 'divi-ajax-filter'),
                                value: '3',
                            },
                        ]}
                        onChange={(value) =>
                            setAttributes({ columnsMobile: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Column Min Width', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Set the minimum width for the columns.',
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
                    <UnitControl
                        value={columnMinWidth ? `${columnMinWidth}px` : '0px'}
                        onChange={(value) => {
                            const match = value.match(/^([\d.]+)([a-z%]+)?$/);
                            if (match) {
                                const numValue = parseFloat(match[1]) || 0;
                                setAttributes({ columnMinWidth: numValue });
                            } else {
                                setAttributes({ columnMinWidth: 0 });
                            }
                        }}
                        units={[
                            { value: 'px', label: 'px' }
                        ]}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Columns Gap', 'divi-ajax-filter')}</strong>
                        <Tooltip
                            text={__(
                                'Set the gap between the columns.',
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
                        value={parseInt(columnGap)}
                        onChange={(val) => setAttributes({ columnGap: val })}
                        min={0}
                        max={300}
                        step={1}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Appearance', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Choose the appearance style of your filters.',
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
                'daf_fp_appearance_control',
                <SelectControl
                    value={appearance}
                    options={[
                        {
                            label: __('Normal', 'divi-ajax-filter'),
                            value: 'normal',
                        },
                        {
                            label: __('Toggle [PRO]', 'divi-ajax-filter'),
                            value: 'appearance_pro',
                            disabled: true,
                        },
                        {
                            label: __('Slide [PRO]', 'divi-ajax-filter'),
                            value: 'appearance_pro',
                            disabled: true,
                        },
                    ]}
                    onChange={(value) => setAttributes({ appearance: value })}
                    __nextHasNoMarginBottom={true}
                    __next40pxDefaultSize={true}
                />,
                { appearance, setAttributes }
            )}

            {appearance === 'toggle' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Toggle start state', 'divi-ajax-filter')}</strong>
                        <Tooltip
                            text={__(
                                'Choose whether the first filter starts open, all start closed, or all start open.',
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{ cursor: 'pointer', marginLeft: '5px' }}
                            />
                        </Tooltip>
                    </p>
                    <SelectControl
                        value={toggleStartState}
                        options={[
                            { label: __('First Option Open', 'divi-ajax-filter'), value: 'first_open' },
                            { label: __('All Closed', 'divi-ajax-filter'), value: 'all_closed' },
                            { label: __('All Open', 'divi-ajax-filter'), value: 'all_open' },
                        ]}
                        onChange={(value) => setAttributes({ toggleStartState: value })}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            <p className='customize-control-title-wrapper'>
                <strong>
                    {__('Out-of-stock products in filtered results', 'divi-ajax-filter')}
                </strong>
                <Tooltip
                    text={__(
                        'Choose whether out-of-stock products should follow WooCommerce defaults, always hide, or always show in AJAX-filtered results.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    />
                </Tooltip>
            </p>
            <SelectControl
                value={stockVisibilityMode}
                options={[
                    { label: __('Inherit WooCommerce setting', 'divi-ajax-filter'), value: 'inherit' },
                    { label: __('Always hide', 'divi-ajax-filter'), value: 'hide' },
                    { label: __('Always show', 'divi-ajax-filter'), value: 'show' },
                ]}
                onChange={(value) => setAttributes({ stockVisibilityMode: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            {applyFilters('daf_fp_appearance_settings', null, {
                toggleSlideCloseText,
                setAttributes,
                appearance,
                toggleSlideElementID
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
                            {__('Hide Reset Button?', 'divi-ajax-filter')}
                        </span>
                        <Tooltip
                            text={__(
                                'Enable this setting to hide the reset button.',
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
                        checked={hideReset}
                        onChange={onChangeToggleControl('hideReset')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {!inlineButtons && !hideReset && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Align Reset Button', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Select the alignment of the reset button.',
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
                        value={alignReset}
                        options={[
                            {
                                label: __('None', 'divi-ajax-filter'),
                                value: 'none',
                            },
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
                            setAttributes({ alignReset: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}
            { hideReset && (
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
                                'Show Reset button only after filter change?',
                                'divi-ajax-filter'
                            )}
                        </span>
                        <Tooltip
                            text={__(
                                'Enable this setting to show the reset button only after a filter has been changed.',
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
                        checked={showResetOnUpdate}
                        onChange={onChangeToggleControl('showResetOnUpdate')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>
            </>
            )}

            <p className='customize-control-title-wrapper'>
                <strong>
                    {__('Filter Parameter Container', 'divi-ajax-filter')}
                </strong>
                <Tooltip
                    text={__(
                        'Enter a CSS selector (class or ID) where the active filter tags should be displayed. For example: ".filter-tags-container" or "#my-filter-tags". Leave empty to use the default location (below filter buttons for Loop Builder, or in the loop container for Archive Loop). Add this class to any section on your page where you want the filter tags to appear. This allows you to control where filter parameter tags are placed to avoid layout conflicts.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    />
                </Tooltip>
            </p>
            {applyFilters(
                'daf_fp_filter_param_container_control',
                <TextControl
                    value={filterParamContainer}
                    onChange={(value) =>
                        setAttributes({ filterParamContainer: value })
                    }
                    placeholder={__('#param-cont', 'divi-ajax-filter')}
                    __nextHasNoMarginBottom={true}
                    __next40pxDefaultSize={true}
                />,
                { filterParamContainer, setAttributes }
            )}
        </PanelBody>
    );
}
