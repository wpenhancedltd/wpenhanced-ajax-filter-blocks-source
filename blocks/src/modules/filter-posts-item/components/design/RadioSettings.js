import { __ } from '@wordpress/i18n';
import { PanelBody, RangeControl, Tooltip } from '@wordpress/components';
import { 
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';

import Font from '../../../global/Font';
import Border from '../../../global/Border';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';
import { applyFilters } from '@wordpress/hooks';

export default function RadioSettings({ attributes, setAttributes }) {
    const {
        radioApperance,
        radioLimitHeight,
        radioBackgroundColor,
        radioCheckedBackgroundColor,
        inputCheckedTickColor,
        radioIconSize,
        radioIconPositionTop,
        radioIconPositionRight,
        radioFontStyles,
        radioTextAlign,
        radioTextColor,
        radioFontSize,
        radioFontWeight,
        radioLetterSpacing,
        radioLineHeight,
        radioTextShadowType,
        radioTextShadowH,
        radioTextShadowV,
        radioTextShadowBlur,
        radioTextShadowColor,
        radioCheckedFontStyles,
        radioCheckedTextAlign,
        radioCheckedTextColor,
        radioCheckedFontSize,
        radioCheckedFontWeight,
        radioCheckedLetterSpacing,
        radioCheckedLineHeight,
        radioCheckedTextShadowType,
        radioCheckedTextShadowH,
        radioCheckedTextShadowV,
        radioCheckedTextShadowBlur,
        radioCheckedTextShadowColor,
        radioButtonBorder,
        radioCheckedButtonBorder,
    } = attributes;

    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;

    const toggleRadioFontStyles = (key) => {
        let newStyles = {
            ...radioFontStyles,
            [key]: !radioFontStyles?.[key],
        };
        if (key === 'uppercase' && newStyles.uppercase) {
            newStyles.capitalize = false;
        }
        if (key === 'capitalize' && newStyles.capitalize) {
            newStyles.uppercase = false;
        }
        setAttributes({
            radioFontStyles: newStyles,
        });
    };

    const toggleRadioCheckedFontStyles = (key) => {
        let newStyles = {
            ...radioCheckedFontStyles,
            [key]: !radioCheckedFontStyles?.[key],
        };
        if (key === 'uppercase' && newStyles.uppercase) {
            newStyles.capitalize = false;
        }
        if (key === 'capitalize' && newStyles.capitalize) {
            newStyles.uppercase = false;
        }
        setAttributes({
            radioCheckedFontStyles: newStyles,
        });
    };

    const resetSettings = () => {
        setAttributes({
            radioBackgroundColor:
                blockJSON.attributes.radioBackgroundColor.default,
            radioCheckedBackgroundColor:
                blockJSON.attributes.radioCheckedBackgroundColor.default,
            inputCheckedTickColor:
                blockJSON.attributes.inputCheckedTickColor.default,
            radioButtonBorder:
                blockJSON.attributes.radioButtonBorder.default,
            radioCheckedButtonBorder:
                blockJSON.attributes.radioCheckedButtonBorder.default,
            radioIconSize: blockJSON.attributes.radioIconSize.default,
            radioIconPositionTop:
                blockJSON.attributes.radioIconPositionTop.default,
            radioIconPositionRight:
                blockJSON.attributes.radioIconPositionRight.default,
            radioFontStyles: blockJSON.attributes.radioFontStyles.default,
            radioTextAlign: blockJSON.attributes.radioTextAlign.default,
            radioTextColor: blockJSON.attributes.radioTextColor.default,
            radioFontSize: blockJSON.attributes.radioFontSize.default,
            radioFontWeight: blockJSON.attributes.radioFontWeight.default,
            radioLetterSpacing: blockJSON.attributes.radioLetterSpacing.default,
            radioLineHeight: blockJSON.attributes.radioLineHeight.default,
            radioTextShadowType:
                blockJSON.attributes.radioTextShadowType.default,
            radioTextShadowH: blockJSON.attributes.radioTextShadowH.default,
            radioTextShadowV: blockJSON.attributes.radioTextShadowV.default,
            radioTextShadowBlur:
                blockJSON.attributes.radioTextShadowBlur.default,
            radioTextShadowColor:
                blockJSON.attributes.radioTextShadowColor.default,
            radioCheckedFontStyles:
                blockJSON.attributes.radioCheckedFontStyles.default,
            radioCheckedTextAlign:
                blockJSON.attributes.radioCheckedTextAlign.default,
            radioCheckedTextColor:
                blockJSON.attributes.radioCheckedTextColor.default,
            radioCheckedFontSize:
                blockJSON.attributes.radioCheckedFontSize.default,
            radioCheckedFontWeight:
                blockJSON.attributes.radioCheckedFontWeight.default,
            radioCheckedLetterSpacing:
                blockJSON.attributes.radioCheckedLetterSpacing.default,
            radioCheckedLineHeight:
                blockJSON.attributes.radioCheckedLineHeight.default,
            radioCheckedTextShadowType:
                blockJSON.attributes.radioCheckedTextShadowType.default,
            radioCheckedTextShadowH:
                blockJSON.attributes.radioCheckedTextShadowH.default,
            radioCheckedTextShadowV:
                blockJSON.attributes.radioCheckedTextShadowV.default,
            radioCheckedTextShadowBlur:
                blockJSON.attributes.radioCheckedTextShadowBlur.default,
            radioCheckedTextShadowColor:
                blockJSON.attributes.radioCheckedTextShadowColor.default,
        });
    };

    const isDifferentFromDefault = () => {
        return (
            radioBackgroundColor !==
                blockJSON.attributes.radioBackgroundColor.default ||
            radioCheckedBackgroundColor !==
                blockJSON.attributes.radioCheckedBackgroundColor.default ||
            inputCheckedTickColor !==
                blockJSON.attributes.inputCheckedTickColor.default ||
            radioIconSize !== blockJSON.attributes.radioIconSize.default ||
            radioIconPositionTop !==
                blockJSON.attributes.radioIconPositionTop.default ||
            radioIconPositionRight !==
                blockJSON.attributes.radioIconPositionRight.default ||
            radioFontStyles.uppercase !==
                blockJSON.attributes.radioFontStyles.default.uppercase ||
            radioFontStyles.italic !==
                blockJSON.attributes.radioFontStyles.default.italic ||
            radioFontStyles.underline !==
                blockJSON.attributes.radioFontStyles.default.underline ||
            radioFontStyles.capitalize !==
                blockJSON.attributes.radioFontStyles.default.capitalize ||
            radioFontStyles.strikethrough !==
                blockJSON.attributes.radioFontStyles.default.strikethrough ||
            radioTextAlign !== blockJSON.attributes.radioTextAlign.default ||
            radioTextColor !== blockJSON.attributes.radioTextColor.default ||
            radioFontSize !== blockJSON.attributes.radioFontSize.default ||
            radioFontWeight !== blockJSON.attributes.radioFontWeight.default ||
            radioButtonBorder?.width !==
                blockJSON.attributes.radioButtonBorder.default.width ||
            radioButtonBorder?.style !==
                blockJSON.attributes.radioButtonBorder.default.style ||
            radioButtonBorder?.color !==
                blockJSON.attributes.radioButtonBorder.default.color ||
            radioButtonBorder?.side !==
                blockJSON.attributes.radioButtonBorder.default.side ||
            radioButtonBorder?.radius?.topLeft !==
                blockJSON.attributes.radioButtonBorder.default.radius.topLeft ||
            radioButtonBorder?.radius?.topRight !==
                blockJSON.attributes.radioButtonBorder.default.radius
                    .topRight ||
            radioButtonBorder?.radius?.bottomLeft !==
                blockJSON.attributes.radioButtonBorder.default.radius
                    .bottomLeft ||
            radioButtonBorder?.radius?.bottomRight !==
                blockJSON.attributes.radioButtonBorder.default.radius
                    .bottomRight ||
            radioCheckedButtonBorder?.width !==
                blockJSON.attributes.radioCheckedButtonBorder.default.width ||
            radioCheckedButtonBorder?.style !==
                blockJSON.attributes.radioCheckedButtonBorder.default.style ||
            radioCheckedButtonBorder?.color !==
                blockJSON.attributes.radioCheckedButtonBorder.default.color ||
            radioCheckedButtonBorder?.side !==
                blockJSON.attributes.radioCheckedButtonBorder.default.side ||
            radioCheckedButtonBorder?.radius?.topLeft !==
                blockJSON.attributes.radioCheckedButtonBorder.default.radius
                    .topLeft ||
            radioCheckedButtonBorder?.radius?.topRight !==
                blockJSON.attributes.radioCheckedButtonBorder.default.radius
                    .topRight ||
            radioCheckedButtonBorder?.radius?.bottomLeft !==
                blockJSON.attributes.radioCheckedButtonBorder.default.radius
                    .bottomLeft ||
            radioCheckedButtonBorder?.radius?.bottomRight !==
                blockJSON.attributes.radioCheckedButtonBorder.default.radius
                    .bottomRight ||
            radioLetterSpacing !==
                blockJSON.attributes.radioLetterSpacing.default ||
            radioLineHeight !== blockJSON.attributes.radioLineHeight.default ||
            radioTextShadowType !==
                blockJSON.attributes.radioTextShadowType.default ||
            radioTextShadowH !==
                blockJSON.attributes.radioTextShadowH.default ||
            radioTextShadowV !==
                blockJSON.attributes.radioTextShadowV.default ||
            radioTextShadowBlur !==
                blockJSON.attributes.radioTextShadowBlur.default ||
            radioTextShadowColor !==
                blockJSON.attributes.radioTextShadowColor.default ||
            radioCheckedFontStyles.uppercase !==
                blockJSON.attributes.radioCheckedFontStyles.default.uppercase ||
            radioCheckedFontStyles.italic !==
                blockJSON.attributes.radioCheckedFontStyles.default.italic ||
            radioCheckedFontStyles.underline !==
                blockJSON.attributes.radioCheckedFontStyles.default.underline ||
            radioCheckedFontStyles.capitalize !==
                blockJSON.attributes.radioCheckedFontStyles.default
                    .capitalize ||
            radioCheckedFontStyles.strikethrough !==
                blockJSON.attributes.radioCheckedFontStyles.default
                    .strikethrough ||
            radioCheckedTextAlign !==
                blockJSON.attributes.radioCheckedTextAlign.default ||
            radioCheckedTextColor !==
                blockJSON.attributes.radioCheckedTextColor.default ||
            radioCheckedFontSize !==
                blockJSON.attributes.radioCheckedFontSize.default ||
            radioCheckedFontWeight !==
                blockJSON.attributes.radioCheckedFontWeight.default ||
            radioCheckedLetterSpacing !==
                blockJSON.attributes.radioCheckedLetterSpacing.default ||
            radioCheckedLineHeight !==
                blockJSON.attributes.radioCheckedLineHeight.default ||
            radioCheckedTextShadowType !==
                blockJSON.attributes.radioCheckedTextShadowType.default ||
            radioCheckedTextShadowH !==
                blockJSON.attributes.radioCheckedTextShadowH.default ||
            radioCheckedTextShadowV !==
                blockJSON.attributes.radioCheckedTextShadowV.default ||
            radioCheckedTextShadowBlur !==
                blockJSON.attributes.radioCheckedTextShadowBlur.default ||
            radioCheckedTextShadowColor !==
                blockJSON.attributes.radioCheckedTextShadowColor.default
        );
    };

    return (
        <PanelBody
            title={__('Radio / Checkbox Settings', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            {(radioApperance === 'tick_box' ||
                radioApperance === 'buttons') && (
                <>
                    <PanelCGS
                        title={__('Radio / Checkbox Colors', 'divi-ajax-filter')}
                        settings={[
                            {
                                colorValue: radioBackgroundColor,
                                onColorChange: (val) =>
                                    setAttributes({ radioBackgroundColor: val }),
                                label: __('Background Color', 'divi-ajax-filter'),
                            },
                            {
                                colorValue: radioCheckedBackgroundColor,
                                onColorChange: (val) =>
                                    setAttributes({ radioCheckedBackgroundColor: val }),
                                label: __('Checked Background Color', 'divi-ajax-filter'),
                            },
                            ...(radioApperance !== 'buttons' ? [{
                                colorValue: inputCheckedTickColor,
                                onColorChange: (val) =>
                                    setAttributes({ inputCheckedTickColor: val }),
                                label: __('Checked Tickmark Color', 'divi-ajax-filter'),
                            }] : []),
                        ]}
                        colorSettings={[
                            {
                                value: radioBackgroundColor,
                                onChange: (val) =>
                                    setAttributes({ radioBackgroundColor: val }),
                                label: __('Background Color', 'divi-ajax-filter'),
                            },
                            {
                                value: radioCheckedBackgroundColor,
                                onChange: (val) =>
                                    setAttributes({ radioCheckedBackgroundColor: val }),
                                label: __('Checked Background Color', 'divi-ajax-filter'),
                            },
                            ...(radioApperance !== 'buttons' ? [{
                                value: inputCheckedTickColor,
                                onChange: (val) =>
                                    setAttributes({ inputCheckedTickColor: val }),
                                label: __('Checked Tickmark Color', 'divi-ajax-filter'),
                            }] : []),
                        ]}
                    />
                </>
            )}

            {applyFilters('divi_ajax_filter_fpi_icon_size_position', null, {
                radioLimitHeight,
                radioIconSize,
                radioIconPositionTop,
                radioIconPositionRight,
                setAttributes,
            })}

            <PanelBody
                title={__('Radio / Checkbox Font', 'divi-ajax-filter')}
                initialOpen={false}
            >
                <Font
                    fontStyles={radioFontStyles}
                    toggleStyle={toggleRadioFontStyles}
                    fontTextAlign={radioTextAlign}
                    onTextAlignChange={(val) =>
                        setAttributes({ radioTextAlign: val })
                    }
                    textColor={radioTextColor}
                    onTextColorChange={(val) =>
                        setAttributes({ radioTextColor: val })
                    }
                    fontSize={radioFontSize}
                    onFontSizeChange={(val) =>
                        setAttributes({ radioFontSize: val })
                    }
                    fontWeight={radioFontWeight}
                    onFontWeightChange={(val) =>
                        setAttributes({ radioFontWeight: val })
                    }
                    letterSpacing={radioLetterSpacing}
                    onLetterSpacingChange={(val) =>
                        setAttributes({ radioLetterSpacing: val })
                    }
                    lineHeight={radioLineHeight}
                    onLineHeightChange={(val) =>
                        setAttributes({ radioLineHeight: val })
                    }
                    textShadowType={radioTextShadowType}
                    onTextShadowTypeChange={(val) =>
                        setAttributes({ radioTextShadowType: val })
                    }
                    textShadowH={radioTextShadowH}
                    onTextShadowHChange={(val) =>
                        setAttributes({ radioTextShadowH: val })
                    }
                    textShadowV={radioTextShadowV}
                    onTextShadowVChange={(val) =>
                        setAttributes({ radioTextShadowV: val })
                    }
                    textShadowBlur={radioTextShadowBlur}
                    onTextShadowBlurChange={(val) =>
                        setAttributes({ radioTextShadowBlur: val })
                    }
                    textShadowColor={radioTextShadowColor}
                    onTextShadowColorChange={(val) =>
                        setAttributes({ radioTextShadowColor: val })
                    }
                />
                <Border
                    value={radioButtonBorder}
                    onChange={(newVal) =>
                        setAttributes({
                            radioButtonBorder: newVal || {},
                        })
                    }
                />
            </PanelBody>

            <PanelBody
                title={__('Radio / Checkbox Checked Font', 'divi-ajax-filter')}
                initialOpen={false}
            >
                <Font
                    fontStyles={radioCheckedFontStyles}
                    toggleStyle={toggleRadioCheckedFontStyles}
                    fontTextAlign={radioCheckedTextAlign}
                    onTextAlignChange={(val) =>
                        setAttributes({ radioCheckedTextAlign: val })
                    }
                    textColor={radioCheckedTextColor}
                    onTextColorChange={(val) =>
                        setAttributes({ radioCheckedTextColor: val })
                    }
                    fontSize={radioCheckedFontSize}
                    onFontSizeChange={(val) =>
                        setAttributes({ radioCheckedFontSize: val })
                    }
                    fontWeight={radioCheckedFontWeight}
                    onFontWeightChange={(val) =>
                        setAttributes({ radioCheckedFontWeight: val })
                    }
                    letterSpacing={radioCheckedLetterSpacing}
                    onLetterSpacingChange={(val) =>
                        setAttributes({ radioCheckedLetterSpacing: val })
                    }
                    lineHeight={radioCheckedLineHeight}
                    onLineHeightChange={(val) =>
                        setAttributes({ radioCheckedLineHeight: val })
                    }
                    textShadowType={radioCheckedTextShadowType}
                    onTextShadowTypeChange={(val) =>
                        setAttributes({ radioCheckedTextShadowType: val })
                    }
                    textShadowH={radioCheckedTextShadowH}
                    onTextShadowHChange={(val) =>
                        setAttributes({ radioCheckedTextShadowH: val })
                    }
                    textShadowV={radioCheckedTextShadowV}
                    onTextShadowVChange={(val) =>
                        setAttributes({ radioCheckedTextShadowV: val })
                    }
                    textShadowBlur={radioCheckedTextShadowBlur}
                    onTextShadowBlurChange={(val) =>
                        setAttributes({ radioCheckedTextShadowBlur: val })
                    }
                    textShadowColor={radioCheckedTextShadowColor}
                    onTextShadowColorChange={(val) =>
                        setAttributes({ radioCheckedTextShadowColor: val })
                    }
                />
                <Border
                    value={radioCheckedButtonBorder}
                    onChange={(newVal) =>
                        setAttributes({
                            radioCheckedButtonBorder: newVal || {},
                        })
                    }
                />
            </PanelBody>
        </PanelBody>
    );
}
