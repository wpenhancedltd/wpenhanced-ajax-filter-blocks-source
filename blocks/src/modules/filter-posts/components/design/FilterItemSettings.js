import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    RangeControl,
    Tooltip,
    Flex,
    Button,
} from '@wordpress/components';
import { 
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';
import { applyFilters } from '@wordpress/hooks';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';

import IconSelector from '../../../global/IconSelector';
import Font from '../../../global/Font';
import BoxShadow from '../../../global/BoxShadow';
import Spacing from '../../../global/Spacing';

export default function FilterItemSettings({ attributes, setAttributes }) {
    const {
        appearance,
        filterItemTop,
        itemBackgroundColor,
        labelPaddingTop,
        itemPaddingTop,
        itemPaddingRight,
        itemPaddingBottom,
        itemPaddingLeft,
        itemSpacing,
        filterToggleIcon,
        filterToggleCloseIcon,
        toggleDropdownPaddingTop,
        toggleDropdownPaddingRight,
        toggleDropdownPaddingBottom,
        toggleDropdownPaddingLeft,
        toggleDropdownSpacing,
        itemFontStyles,
        itemFontTextAlign,
        itemFontTextColor,
        itemFontSize,
        itemFontWeight,
        itemFontLetterSpacing,
        itemFontLineHeight,
        itemFontTextShadowType,
        itemFontTextShadowH,
        itemFontTextShadowV,
        itemFontTextShadowBlur,
        itemFontTextShadowColor,
        itemBoxShadowType,
        itemBoxShadowH,
        itemBoxShadowV,
        itemBoxShadowBlur,
        itemBoxShadowSpread,
        itemBoxShadowColor,
        itemBoxShadowPosition,
    } = attributes;

    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;

    const toggleItemFontStyles = (key) => {
        // setAttributes({
        //   itemFontStyles: {
        //     ...itemFontStyles,
        //     [key]: !itemFontStyles?.[key],
        //   },
        // });
    };
    const resetSettings = () => {
        setAttributes({
            filterItemTop: blockJSON.attributes.filterItemTop.default,
            itemBackgroundColor:
                blockJSON.attributes.itemBackgroundColor.default,
            labelPaddingTop: blockJSON.attributes.labelPaddingTop.default,
            itemPaddingTop: blockJSON.attributes.itemPaddingTop.default,
            itemPaddingRight: blockJSON.attributes.itemPaddingRight.default,
            itemPaddingBottom: blockJSON.attributes.itemPaddingBottom.default,
            itemPaddingLeft: blockJSON.attributes.itemPaddingLeft.default,
            itemSpacing: blockJSON.attributes.itemSpacing.default,
            filterToggleIcon: blockJSON.attributes.filterToggleIcon.default,
            filterToggleCloseIcon:
                blockJSON.attributes.filterToggleCloseIcon.default,
            toggleDropdownPaddingTop:
                blockJSON.attributes.toggleDropdownPaddingTop.default,
            toggleDropdownPaddingRight:
                blockJSON.attributes.toggleDropdownPaddingRight.default,
            toggleDropdownPaddingBottom:
                blockJSON.attributes.toggleDropdownPaddingBottom.default,
            toggleDropdownPaddingLeft:
                blockJSON.attributes.toggleDropdownPaddingLeft.default,
            toggleDropdownSpacing: blockJSON.attributes.toggleDropdownSpacing.default,
            // itemFontStyles: blockJSON.attributes.itemFontStyles.default,
            itemFontTextAlign: blockJSON.attributes.itemFontTextAlign.default,
            itemFontTextColor: blockJSON.attributes.itemFontTextColor.default,
            itemFontSize: blockJSON.attributes.itemFontSize.default,
            itemFontWeight: blockJSON.attributes.itemFontWeight.default,
            itemFontLetterSpacing:
                blockJSON.attributes.itemFontLetterSpacing.default,
            itemFontLineHeight: blockJSON.attributes.itemFontLineHeight.default,
            itemFontTextShadowType:
                blockJSON.attributes.itemFontTextShadowType.default,
            itemFontTextShadowH:
                blockJSON.attributes.itemFontTextShadowH.default,
            itemFontTextShadowV:
                blockJSON.attributes.itemFontTextShadowV.default,
            itemFontTextShadowBlur:
                blockJSON.attributes.itemFontTextShadowBlur.default,
            itemFontTextShadowColor:
                blockJSON.attributes.itemFontTextShadowColor.default,
            itemBoxShadowType: blockJSON.attributes.itemBoxShadowType.default,
            itemBoxShadowH: blockJSON.attributes.itemBoxShadowH.default,
            itemBoxShadowV: blockJSON.attributes.itemBoxShadowV.default,
            itemBoxShadowBlur: blockJSON.attributes.itemBoxShadowBlur.default,
            itemBoxShadowSpread:
                blockJSON.attributes.itemBoxShadowSpread.default,
            itemBoxShadowColor: blockJSON.attributes.itemBoxShadowColor.default,
            itemBoxShadowPosition:
                blockJSON.attributes.itemBoxShadowPosition.default,
        });
    };

    const isDifferentFromDefault = () => {
        return (
            filterItemTop !== blockJSON.attributes.filterItemTop.default ||
            itemBackgroundColor !==
                blockJSON.attributes.itemBackgroundColor.default ||
            labelPaddingTop !== blockJSON.attributes.labelPaddingTop.default ||
            itemPaddingTop !== blockJSON.attributes.itemPaddingTop.default ||
            itemPaddingRight !==
                blockJSON.attributes.itemPaddingRight.default ||
            itemPaddingBottom !==
                blockJSON.attributes.itemPaddingBottom.default ||
            itemPaddingLeft !== blockJSON.attributes.itemPaddingLeft.default ||
            itemSpacing?.margin?.top !==
                blockJSON.attributes.itemSpacing.default.margin.top ||
            itemSpacing?.margin?.right !==
                blockJSON.attributes.itemSpacing.default.margin.right ||
            itemSpacing?.margin?.bottom !==
                blockJSON.attributes.itemSpacing.default.margin.bottom ||
            itemSpacing?.margin?.left !==
                blockJSON.attributes.itemSpacing.default.margin.left ||
            itemSpacing?.padding?.top !==
                blockJSON.attributes.itemSpacing.default.padding.top ||
            itemSpacing?.padding?.right !==
                blockJSON.attributes.itemSpacing.default.padding.right ||
            itemSpacing?.padding?.bottom !==
                blockJSON.attributes.itemSpacing.default.padding.bottom ||
            itemSpacing?.padding?.left !==
                blockJSON.attributes.itemSpacing.default.padding.left ||
            JSON.stringify(filterToggleIcon) !== JSON.stringify(blockJSON.attributes.filterToggleIcon.default) ||
            JSON.stringify(filterToggleCloseIcon) !== JSON.stringify(blockJSON.attributes.filterToggleCloseIcon.default) ||
            toggleDropdownPaddingTop !==
                blockJSON.attributes.toggleDropdownPaddingTop.default ||
            toggleDropdownPaddingRight !==
                blockJSON.attributes.toggleDropdownPaddingRight.default ||
            toggleDropdownPaddingBottom !==
                blockJSON.attributes.toggleDropdownPaddingBottom.default ||
            toggleDropdownPaddingLeft !==
                blockJSON.attributes.toggleDropdownPaddingLeft.default ||
            toggleDropdownSpacing?.margin?.top !==
                blockJSON.attributes.toggleDropdownSpacing.default.margin.top ||
            toggleDropdownSpacing?.margin?.right !==
                blockJSON.attributes.toggleDropdownSpacing.default.margin.right ||
            toggleDropdownSpacing?.margin?.bottom !==
                blockJSON.attributes.toggleDropdownSpacing.default.margin.bottom ||
            toggleDropdownSpacing?.margin?.left !==
                blockJSON.attributes.toggleDropdownSpacing.default.margin.left ||
            toggleDropdownSpacing?.padding?.top !==
                blockJSON.attributes.toggleDropdownSpacing.default.padding.top ||
            toggleDropdownSpacing?.padding?.right !==
                blockJSON.attributes.toggleDropdownSpacing.default.padding.right ||
            toggleDropdownSpacing?.padding?.bottom !==
                blockJSON.attributes.toggleDropdownSpacing.default.padding.bottom ||
            toggleDropdownSpacing?.padding?.left !==
                blockJSON.attributes.toggleDropdownSpacing.default.padding.left ||
            // itemFontStyles.uppercase !==
            //     blockJSON.attributes.itemFontStyles.default.uppercase ||
            // itemFontStyles.italic !==
            //     blockJSON.attributes.itemFontStyles.default.italic ||
            // itemFontStyles.underline !==
            //     blockJSON.attributes.itemFontStyles.default.underline ||
            // itemFontStyles.capitalize !==
            //     blockJSON.attributes.itemFontStyles.default.capitalize ||
            // itemFontStyles.strikethrough !==
            //     blockJSON.attributes.itemFontStyles.default.strikethrough ||
            itemFontTextAlign !==
                blockJSON.attributes.itemFontTextAlign.default ||
            itemFontTextColor !==
                blockJSON.attributes.itemFontTextColor.default ||
            itemFontSize !== blockJSON.attributes.itemFontSize.default ||
            itemFontWeight !== blockJSON.attributes.itemFontWeight.default ||
            itemFontLetterSpacing !==
                blockJSON.attributes.itemFontLetterSpacing.default ||
            itemFontLineHeight !==
                blockJSON.attributes.itemFontLineHeight.default ||
            itemFontTextShadowType !==
                blockJSON.attributes.itemFontTextShadowType.default ||
            itemFontTextShadowH !==
                blockJSON.attributes.itemFontTextShadowH.default ||
            itemFontTextShadowV !==
                blockJSON.attributes.itemFontTextShadowV.default ||
            itemFontTextShadowBlur !==
                blockJSON.attributes.itemFontTextShadowBlur.default ||
            itemFontTextShadowColor !==
                blockJSON.attributes.itemFontTextShadowColor.default ||
            itemBoxShadowType !==
                blockJSON.attributes.itemBoxShadowType.default ||
            itemBoxShadowH !== blockJSON.attributes.itemBoxShadowH.default ||
            itemBoxShadowV !== blockJSON.attributes.itemBoxShadowV.default ||
            itemBoxShadowBlur !==
                blockJSON.attributes.itemBoxShadowBlur.default ||
            itemBoxShadowSpread !==
                blockJSON.attributes.itemBoxShadowSpread.default ||
            itemBoxShadowColor !==
                blockJSON.attributes.itemBoxShadowColor.default ||
            itemBoxShadowPosition !==
                blockJSON.attributes.itemBoxShadowPosition.default
        );
    };

    return (
        <PanelBody
            title={__('Filter Item', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p className='customize-control-title-wrapper'>
                <strong>
                    {__('Filter Item From Top', 'divi-ajax-filter')}
                </strong>
                <Tooltip
                    text={__(
                        'Set the distance from the top of the filter item.',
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
                value={parseInt(filterItemTop)}
                onChange={(val) => setAttributes({ filterItemTop: val })}
                min={0}
                max={300}
                step={1}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <PanelCGS
                title={__('Filter Item Background Color', 'divi-ajax-filter')}
                settings={[
                    {
                        colorValue: itemBackgroundColor,
                        onColorChange: (val) => setAttributes({ itemBackgroundColor: val }),
                        label: __('Filter Item Background Color', 'divi-ajax-filter'),
                    },
                ]}
                colorSettings={[
                    {
                        value: itemBackgroundColor,
                        onChange: (val) => setAttributes({ itemBackgroundColor: val }),
                        label: __('Filter Item Background Color', 'divi-ajax-filter'),
                    },
                ]}
            />

            <p className='customize-control-title-wrapper'>
                <strong>{__('Space Above Item', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Set the space above the label.',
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
                value={parseInt(labelPaddingTop)}
                onChange={(val) => setAttributes({ labelPaddingTop: val })}
                min={0}
                max={300}
                step={1}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <Spacing
                value={itemSpacing}
                onChange={(newSpacing) =>
                    setAttributes({ itemSpacing: newSpacing })
                }
            />

            {applyFilters(
                'divi_ajax_filter_fp_appearance_toggle_item_icon_design_settings',
                null,
                {
                    appearance,
                    filterToggleIcon,
                    filterToggleCloseIcon,
                    setAttributes,
                    toggleDropdownPaddingTop,
                    toggleDropdownPaddingLeft,
                    toggleDropdownPaddingRight,
                    toggleDropdownPaddingBottom,
                    toggleDropdownSpacing,
                    IconSelector,
                    Spacing,
                }
            )}

            {/* <Font
                fontStyles={itemFontStyles}
                toggleStyle={toggleItemFontStyles}
                fontTextAlign={itemFontTextAlign}
                onTextAlignChange={(val) =>
                    setAttributes({ itemFontTextAlign: val })
                }
                textColor={itemFontTextColor}
                onTextColorChange={(val) =>
                    setAttributes({ itemFontTextColor: val })
                }
                fontSize={itemFontSize}
                onFontSizeChange={(val) => setAttributes({ itemFontSize: val })}
                fontWeight={itemFontWeight}
                onFontWeightChange={(val) =>
                    setAttributes({ itemFontWeight: val })
                }
                letterSpacing={itemFontLetterSpacing}
                onLetterSpacingChange={(val) =>
                    setAttributes({ itemFontLetterSpacing: val })
                }
                lineHeight={itemFontLineHeight}
                onLineHeightChange={(val) =>
                    setAttributes({ itemFontLineHeight: val })
                }
                textShadowType={itemFontTextShadowType}
                onTextShadowTypeChange={(val) =>
                    setAttributes({ itemFontTextShadowType: val })
                }
                textShadowH={itemFontTextShadowH}
                onTextShadowHChange={(val) =>
                    setAttributes({ itemFontTextShadowH: val })
                }
                textShadowV={itemFontTextShadowV}
                onTextShadowVChange={(val) =>
                    setAttributes({ itemFontTextShadowV: val })
                }
                textShadowBlur={itemFontTextShadowBlur}
                onTextShadowBlurChange={(val) =>
                    setAttributes({ itemFontTextShadowBlur: val })
                }
                textShadowColor={itemFontTextShadowColor}
                onTextShadowColorChange={(val) =>
                    setAttributes({ itemFontTextShadowColor: val })
                }
            /> */}

            <BoxShadow
                shadowType={itemBoxShadowType}
                setShadowType={(val) =>
                    setAttributes({ itemBoxShadowType: val })
                }
                shadowH={itemBoxShadowH}
                setShadowH={(val) => setAttributes({ itemBoxShadowH: val })}
                shadowV={itemBoxShadowV}
                setShadowV={(val) => setAttributes({ itemBoxShadowV: val })}
                shadowBlur={itemBoxShadowBlur}
                setShadowBlur={(val) =>
                    setAttributes({ itemBoxShadowBlur: val })
                }
                shadowSpread={itemBoxShadowSpread}
                setShadowSpread={(val) =>
                    setAttributes({ itemBoxShadowSpread: val })
                }
                shadowColor={itemBoxShadowColor}
                setShadowColor={(val) =>
                    setAttributes({ itemBoxShadowColor: val })
                }
                shadowPosition={itemBoxShadowPosition}
                setShadowPosition={(val) =>
                    setAttributes({ itemBoxShadowPosition: val })
                }
            />
        </PanelBody>
    );
}
