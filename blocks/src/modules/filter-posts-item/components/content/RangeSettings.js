import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    ToggleControl,
    SelectControl,
    TextControl,
    RangeControl,
    Tooltip,
    Flex,
    FlexItem,
} from '@wordpress/components';
import blockJSON from './../../block.json';
import ResetPanel from '../../../global/ResetPanel';
import { applyFilters } from '@wordpress/hooks';

export default function RangeSettings({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        rangeHideMinMaxLabels,
        rangeHideFromToLabels,
        rangeValueSource,
        rangeFromNumber,
        rangeToNumber,
        rangeCustomValues,
        rangeBreakPointer,
        rangeStep,
        rangePrettify,
        rangePrettifySeparator,
        rangePrefixText,
        rangeSuffixText,
    } = attributes;

    const resetSettings = () => {
        setAttributes({
            rangeHideMinMaxLabels:
                blockJSON.attributes.rangeHideMinMaxLabels.default,
            rangeHideFromToLabels:
                blockJSON.attributes.rangeHideFromToLabels.default,
            rangeValueSource: blockJSON.attributes.rangeValueSource.default,
            rangeFromNumber: blockJSON.attributes.rangeFromNumber.default,
            rangeToNumber: blockJSON.attributes.rangeToNumber.default,
            rangeCustomValues: blockJSON.attributes.rangeCustomValues.default,
            rangeBreakPointer: blockJSON.attributes.rangeBreakPointer.default,
            rangeStep: blockJSON.attributes.rangeStep.default,
            rangePrettify: blockJSON.attributes.rangePrettify.default,
            rangePrettifySeparator:
                blockJSON.attributes.rangePrettifySeparator.default,
            rangePrefixText: blockJSON.attributes.rangePrefixText.default,
            rangeSuffixText: blockJSON.attributes.rangeSuffixText.default,
        });
    };
    const isDifferentFromDefault = () => {
        return (
            rangeHideMinMaxLabels !==
                blockJSON.attributes.rangeHideMinMaxLabels.default ||
            rangeHideFromToLabels !==
                blockJSON.attributes.rangeHideFromToLabels.default ||
            rangeValueSource !==
                blockJSON.attributes.rangeValueSource.default ||
            rangeFromNumber !== blockJSON.attributes.rangeFromNumber.default ||
            rangeToNumber !== blockJSON.attributes.rangeToNumber.default ||
            rangeCustomValues !==
                blockJSON.attributes.rangeCustomValues.default ||
            rangeBreakPointer !==
                blockJSON.attributes.rangeBreakPointer.default ||
            rangeStep !== blockJSON.attributes.rangeStep.default ||
            rangePrettify !== blockJSON.attributes.rangePrettify.default ||
            rangePrettifySeparator !==
                blockJSON.attributes.rangePrettifySeparator.default ||
            rangePrefixText !== blockJSON.attributes.rangePrefixText.default ||
            rangeSuffixText !== blockJSON.attributes.rangeSuffixText.default
        );
    };
    return (
        <PanelBody
            title={__('Range Settings', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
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
                            {__('Hide Min and Max Labels', 'divi-ajax-filter')}
                        </span>
                        <Tooltip
                            text={__(
                                'Enable this setting to hide the Min and Max labels for the range filter.',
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
                        checked={rangeHideMinMaxLabels}
                        onChange={onChangeToggleControl(
                            'rangeHideMinMaxLabels'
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
                            {__('Hide From and To Labels', 'divi-ajax-filter')}
                        </span>
                        <Tooltip
                            text={__(
                                'Enable this setting to hide the From and To labels for the range filter.',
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
                        checked={rangeHideFromToLabels}
                        onChange={onChangeToggleControl(
                            'rangeHideFromToLabels'
                        )}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            <p className='customize-control-title-wrapper'>
                <strong>{__('Range Value Source', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the source of the range values.',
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
                'divi_ajax_filter_fpi_range_value_source_control',
                <SelectControl
                    value={rangeValueSource}
                    options={[
                        {
                            label: __(
                                'Default (From and To)',
                                'divi-ajax-filter'
                            ),
                            value: 'default',
                        },
                        {
                            label: __(
                                'From ACF Value (From and To) [PRO]',
                                'divi-ajax-filter'
                            ),
                            value: 'range_value_pro',
                            disabled: true,
                        },
                        {
                            label: __('Custom Values', 'divi-ajax-filter'),
                            value: 'custom',
                        },
                    ]}
                    onChange={(value) =>
                        setAttributes({ rangeValueSource: value })
                    }
                    __nextHasNoMarginBottom={true}
                    __next40pxDefaultSize={true}
                />,
                { rangeValueSource, setAttributes }
            )}
            {rangeValueSource === 'default' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>{__('From Number', 'divi-ajax-filter')}</strong>
                        <Tooltip
                            text={__(
                                'Enter the default number for the From value.',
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
                        value={rangeFromNumber}
                        onChange={(value) =>
                            setAttributes({ rangeFromNumber: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>{__('To Number', 'divi-ajax-filter')}</strong>
                        <Tooltip
                            text={__(
                                'Enter the default number for the To value.',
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
                        value={rangeToNumber}
                        onChange={(value) =>
                            setAttributes({ rangeToNumber: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            {rangeValueSource === 'custom' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Set your Custom Values', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Add your custom values steps - comma seperated. BE CAREFUL - You have to have the from and to numbers above as one of these numbers in the comma seperated list for us to add the default values.',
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
                        value={rangeCustomValues}
                        onChange={(value) =>
                            setAttributes({ rangeCustomValues: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Range Breakpointer', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the breakpoint for the range filter. If you add "100" for example it will be something like "100+"',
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
                value={rangeBreakPointer}
                onChange={(value) =>
                    setAttributes({ rangeBreakPointer: value })
                }
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <p className='customize-control-title-wrapper'>
                <strong>{__('Step', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Choose the step value for the range filter.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <RangeControl
                value={rangeStep}
                onChange={(value) => setAttributes({ rangeStep: value })}
                min={0}
                max={1000}
                step={1}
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
                        <span>{__('Prettify Range', 'divi-ajax-filter')}</span>
                        <Tooltip
                            text={__(
                                'Enable this setting to prettify the range filter.',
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
                        checked={rangePrettify}
                        onChange={onChangeToggleControl('rangePrettify')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {rangePrettify && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Prettify Separator', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Enter the separator for the prettify range filter.',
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
                        value={rangePrettifySeparator}
                        onChange={(value) =>
                            setAttributes({ rangePrettifySeparator: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Prefix Text', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Enter the prefix text for the range filter.',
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
                value={rangePrefixText}
                onChange={(value) => setAttributes({ rangePrefixText: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <p className='customize-control-title-wrapper'>
                <strong>{__('Suffix Text', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Enter the suffix text for the range filter.',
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
                value={rangeSuffixText}
                onChange={(value) => setAttributes({ rangeSuffixText: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />
        </PanelBody>
    );
}
