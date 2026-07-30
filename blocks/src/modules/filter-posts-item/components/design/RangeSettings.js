import { __ } from '@wordpress/i18n';
import { PanelBody, TabPanel } from '@wordpress/components';

import { SelectControl, Tooltip } from '@wordpress/components';
import RangeSecondaryTab from './RangeTemplateTabs/RangeSecondaryTab';
import RangePrimaryTab from './RangeTemplateTabs/RangePrimaryTab';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';
import { applyFilters } from '@wordpress/hooks';
export default function RangeSettings({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        rangeAppearance,
        rangePrimaryColor,
        rangeSecondaryColor,
        rangePrimaryFontStyles,
        rangeSecondaryFontStyles,
        rangeSecondaryTextAlign,
        rangeSecondaryTextColor,
        rangeSecondaryFontSize,
        rangeSecondaryFontWeight,
        rangeSecondaryLetterSpacing,
        rangeSecondaryLineHeight,
        rangeSecondaryTextShadowType,
        rangePrimaryTextAlign,
        rangePrimaryTextColor,
        rangePrimaryFontSize,
        rangePrimaryFontWeight,
        rangePrimaryLetterSpacing,
        rangePrimaryLineHeight,
        rangePrimaryTextShadowType,
    } = attributes;

    const resetSettings = () => {
        setAttributes({
            rangeAppearance: blockJSON.attributes.rangeAppearance.default,
            rangePrimaryColor: blockJSON.attributes.rangePrimaryColor.default,
            rangeSecondaryColor:
                blockJSON.attributes.rangeSecondaryColor.default,
            rangePrimaryFontStyles:
                blockJSON.attributes.rangePrimaryFontStyles.default,
            rangePrimaryTextAlign:
                blockJSON.attributes.rangePrimaryTextAlign.default,
            rangePrimaryTextColor:
                blockJSON.attributes.rangePrimaryTextColor.default,
            rangePrimaryFontSize:
                blockJSON.attributes.rangePrimaryFontSize.default,
            rangePrimaryFontWeight:
                blockJSON.attributes.rangePrimaryFontWeight.default,
            rangePrimaryLetterSpacing:
                blockJSON.attributes.rangePrimaryLetterSpacing.default,
            rangePrimaryLineHeight:
                blockJSON.attributes.rangePrimaryLineHeight.default,
            rangePrimaryTextShadowType:
                blockJSON.attributes.rangePrimaryTextShadowType.default,
            rangeSecondaryFontStyles:
                blockJSON.attributes.rangeSecondaryFontStyles.default,
            rangeSecondaryTextAlign:
                blockJSON.attributes.rangeSecondaryTextAlign.default,
            rangeSecondaryTextColor:
                blockJSON.attributes.rangeSecondaryTextColor.default,
            rangeSecondaryFontSize:
                blockJSON.attributes.rangeSecondaryFontSize.default,
            rangeSecondaryFontWeight:
                blockJSON.attributes.rangeSecondaryFontWeight.default,
            rangeSecondaryLetterSpacing:
                blockJSON.attributes.rangeSecondaryLetterSpacing.default,
            rangeSecondaryLineHeight:
                blockJSON.attributes.rangeSecondaryLineHeight.default,
            rangeSecondaryTextShadowType:
                blockJSON.attributes.rangeSecondaryTextShadowType.default,
        });
    };

    const isDifferentFromDefault = () => {
        return (
            rangeAppearance !== blockJSON.attributes.rangeAppearance.default ||
            rangePrimaryColor !==
                blockJSON.attributes.rangePrimaryColor.default ||
            rangeSecondaryColor !==
                blockJSON.attributes.rangeSecondaryColor.default ||
            rangePrimaryFontStyles?.uppercase !==
                blockJSON.attributes.rangePrimaryFontStyles.default.uppercase ||
            rangePrimaryFontStyles?.italic !==
                blockJSON.attributes.rangePrimaryFontStyles.default.italic ||
            rangePrimaryFontStyles?.underline !==
                blockJSON.attributes.rangePrimaryFontStyles.default.underline ||
            rangePrimaryFontStyles?.capitalize !==
                blockJSON.attributes.rangePrimaryFontStyles.default.capitalize ||
            rangePrimaryFontStyles?.strikethrough !==
                blockJSON.attributes.rangePrimaryFontStyles.default
                    .strikethrough ||
            rangePrimaryTextAlign !==
                blockJSON.attributes.rangePrimaryTextAlign.default ||
            rangePrimaryTextColor !==
                blockJSON.attributes.rangePrimaryTextColor.default ||
            rangePrimaryFontSize !==
                blockJSON.attributes.rangePrimaryFontSize.default ||
            rangePrimaryFontWeight !==
                blockJSON.attributes.rangePrimaryFontWeight.default ||
            rangePrimaryLetterSpacing !==
                blockJSON.attributes.rangePrimaryLetterSpacing.default ||
            rangePrimaryLineHeight !==
                blockJSON.attributes.rangePrimaryLineHeight.default ||
            rangePrimaryTextShadowType !==
                blockJSON.attributes.rangePrimaryTextShadowType.default ||
            rangeSecondaryFontStyles?.uppercase !==
                blockJSON.attributes.rangeSecondaryFontStyles.default.uppercase ||
            rangeSecondaryFontStyles?.italic !==
                blockJSON.attributes.rangeSecondaryFontStyles.default.italic ||
            rangeSecondaryFontStyles?.underline !==
                blockJSON.attributes.rangeSecondaryFontStyles.default.underline ||
            rangeSecondaryFontStyles?.capitalize !==
                blockJSON.attributes.rangeSecondaryFontStyles.default.capitalize ||
            rangeSecondaryFontStyles?.strikethrough !==
                blockJSON.attributes.rangeSecondaryFontStyles.default
                    .strikethrough ||
            rangeSecondaryTextAlign !==
                blockJSON.attributes.rangeSecondaryTextAlign.default ||
            rangeSecondaryTextColor !==
                blockJSON.attributes.rangeSecondaryTextColor.default ||
            rangeSecondaryFontSize !==
                blockJSON.attributes.rangeSecondaryFontSize.default ||
            rangeSecondaryFontWeight !==
                blockJSON.attributes.rangeSecondaryFontWeight.default ||
            rangeSecondaryLetterSpacing !==
                blockJSON.attributes.rangeSecondaryLetterSpacing.default ||
            rangeSecondaryLineHeight !==
                blockJSON.attributes.rangeSecondaryLineHeight.default ||
            rangeSecondaryTextShadowType !==
                blockJSON.attributes.rangeSecondaryTextShadowType.default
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
            <p className='customize-control-title-wrapper'>
                <strong>{__('Appearance', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the appearance style for the number / range filter.',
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
                'divi_ajax_filter_fpi_range_appearance_control',
                <SelectControl
                    value={rangeAppearance}
                    options={[
                        {
                            label: __('Flat', 'divi-ajax-filter'),
                            value: 'flat',
                        },
                        {
                            label: __('Big [PRO]', 'divi-ajax-filter'),
                            value: 'range_appearance_pro',
                            disabled: true,
                        },
                        {
                            label: __('Modern [PRO]', 'divi-ajax-filter'),
                            value: 'range_appearance_pro',
                            disabled: true,
                        },
                        {
                            label: __('Sharp [PRO]', 'divi-ajax-filter'),
                            value: 'range_appearance_pro',
                            disabled: true,
                        },
                        {
                            label: __('Round [PRO]', 'divi-ajax-filter'),
                            value: 'range_appearance_pro',
                            disabled: true,
                        },
                        {
                            label: __('Square [PRO]', 'divi-ajax-filter'),
                            value: 'range_appearance_pro',
                            disabled: true,
                        },
                    ]}
                    onChange={(value) =>
                        setAttributes({ rangeAppearance: value })
                    }
                    __nextHasNoMarginBottom={true}
                    __next40pxDefaultSize={true}
                />,
                { rangeAppearance, setAttributes }
            )}
            <TabPanel
                className='range-tab-panel'
                activeClass='active-tab'
                tabs={[
                    {
                        name: 'rangePrimary',
                        title: __('Range Primary', 'divi-ajax-filter'),
                        className: 'rangePrimary-tab',
                    },
                    {
                        name: 'rangeSecondary',
                        title: __('Range Secondary', 'divi-ajax-filter'),
                        className: 'rangeSecondary-tab',
                    },
                ]}
            >
                {(tab) => (
                    <>
                        {tab.name === 'rangePrimary' && (
                            <RangePrimaryTab
                                attributes={attributes}
                                setAttributes={setAttributes}
                            />
                        )}

                        {tab.name === 'rangeSecondary' && (
                            <RangeSecondaryTab
                                attributes={attributes}
                                setAttributes={setAttributes}
                            />
                        )}
                    </>
                )}
            </TabPanel>
        </PanelBody>
    );
}