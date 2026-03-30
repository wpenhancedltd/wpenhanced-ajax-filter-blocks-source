import { __ } from '@wordpress/i18n';
import { PanelBody, Tooltip, Button, Flex } from '@wordpress/components';
import { 
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';

import Spacing from '../../../global/Spacing';
import Font from '../../../global/Font';

export default function FilterFieldsSettings({ attributes, setAttributes }) {
    const {
        fieldBackgroundColor,
        fieldTextColor,
        fieldFocusBackgroundColor,
        fieldFocusTextColor,
        fieldSpacing,
        fieldFontStyles,
        fieldFontTextAlign,
        fieldFontTextColor,
        fieldFontSize,
        fieldFontWeight,
        fieldFontLetterSpacing,
        fieldFontLineHeight,
        fieldFontTextShadowType,
        fieldFontTextShadowH,
        fieldFontTextShadowV,
        fieldFontTextShadowBlur,
        fieldFontTextShadowColor,
    } = attributes;

    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;

    const toggleFieldFontStyles = (key) => {
        setAttributes({
            fieldFontStyles: {
                ...fieldFontStyles,
                [key]: !fieldFontStyles?.[key],
            },
        });
    };
    const resetSettings = () => {
        setAttributes({
            fieldBackgroundColor:
                blockJSON.attributes.fieldBackgroundColor.default,
            fieldTextColor: blockJSON.attributes.fieldTextColor.default,
            fieldFocusBackgroundColor:
                blockJSON.attributes.fieldFocusBackgroundColor.default,
            fieldFocusTextColor:
                blockJSON.attributes.fieldFocusTextColor.default,
            fieldSpacing: blockJSON.attributes.fieldSpacing.default,
            fieldFontStyles: blockJSON.attributes.fieldFontStyles.default,
            fieldFontTextAlign: blockJSON.attributes.fieldFontTextAlign.default,
            fieldFontTextColor: blockJSON.attributes.fieldFontTextColor.default,
            fieldFontSize: blockJSON.attributes.fieldFontSize.default,
            fieldFontWeight: blockJSON.attributes.fieldFontWeight.default,
            fieldFontLetterSpacing:
                blockJSON.attributes.fieldFontLetterSpacing.default,
            fieldFontLineHeight:
                blockJSON.attributes.fieldFontLineHeight.default,
            fieldFontTextShadowType:
                blockJSON.attributes.fieldFontTextShadowType.default,
            fieldFontTextShadowH:
                blockJSON.attributes.fieldFontTextShadowH.default,
            fieldFontTextShadowV:
                blockJSON.attributes.fieldFontTextShadowV.default,
            fieldFontTextShadowBlur:
                blockJSON.attributes.fieldFontTextShadowBlur.default,
            fieldFontTextShadowColor:
                blockJSON.attributes.fieldFontTextShadowColor.default,
        });
    };

    const isDifferentFromDefault = () => {
        return (
            fieldBackgroundColor !==
                blockJSON.attributes.fieldBackgroundColor.default ||
            fieldTextColor !== blockJSON.attributes.fieldTextColor.default ||
            fieldFocusBackgroundColor !==
                blockJSON.attributes.fieldFocusBackgroundColor.default ||
            fieldFocusTextColor !==
                blockJSON.attributes.fieldFocusTextColor.default ||
            fieldSpacing?.margin?.top !==
                blockJSON.attributes.fieldSpacing.default.margin.top ||
            fieldSpacing?.margin?.right !==
                blockJSON.attributes.fieldSpacing.default.margin.right ||
            fieldSpacing?.margin?.bottom !==
                blockJSON.attributes.fieldSpacing.default.margin.bottom ||
            fieldSpacing?.margin?.left !==
                blockJSON.attributes.fieldSpacing.default.margin.left ||
            fieldSpacing?.padding?.top !==
                blockJSON.attributes.fieldSpacing.default.padding.top ||
            fieldSpacing?.padding?.right !==
                blockJSON.attributes.fieldSpacing.default.padding.right ||
            fieldSpacing?.padding?.bottom !==
                blockJSON.attributes.fieldSpacing.default.padding.bottom ||
            fieldSpacing?.padding?.left !==
            blockJSON.attributes.fieldSpacing.default.padding.left ||
            fieldFontStyles.uppercase !==
                blockJSON.attributes.fieldFontStyles.default.uppercase ||
            fieldFontStyles.italic !==
                blockJSON.attributes.fieldFontStyles.default.italic ||
            fieldFontStyles.underline !==
                blockJSON.attributes.fieldFontStyles.default.underline ||
            fieldFontStyles.capitalize !==
                blockJSON.attributes.fieldFontStyles.default.capitalize ||
            fieldFontStyles.strikethrough !==
                blockJSON.attributes.fieldFontStyles.default.strikethrough ||
            fieldFontTextAlign !==
                blockJSON.attributes.fieldFontTextAlign.default ||
            fieldFontTextColor !==
                blockJSON.attributes.fieldFontTextColor.default ||
            fieldFontSize !== blockJSON.attributes.fieldFontSize.default ||
            fieldFontWeight !== blockJSON.attributes.fieldFontWeight.default ||
            fieldFontLetterSpacing !==
                blockJSON.attributes.fieldFontLetterSpacing.default ||
            fieldFontLineHeight !==
                blockJSON.attributes.fieldFontLineHeight.default ||
            fieldFontTextShadowType !==
                blockJSON.attributes.fieldFontTextShadowType.default ||
            fieldFontTextShadowH !==
                blockJSON.attributes.fieldFontTextShadowH.default ||
            fieldFontTextShadowV !==
                blockJSON.attributes.fieldFontTextShadowV.default ||
            fieldFontTextShadowBlur !==
                blockJSON.attributes.fieldFontTextShadowBlur.default ||
            fieldFontTextShadowColor !==
                blockJSON.attributes.fieldFontTextShadowColor.default
        );
    };

    return (
        <PanelBody title={__('Fields', 'divi-ajax-filter')} initialOpen={false}>
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <PanelCGS
                title={__('Field Colors', 'divi-ajax-filter')}
                settings={[
                    {
                        colorValue: fieldBackgroundColor,
                        onColorChange: (val) => setAttributes({ fieldBackgroundColor: val }),
                        label: __('Field Background Color', 'divi-ajax-filter'),
                    },
                    {
                        colorValue: fieldTextColor,
                        onColorChange: (val) => setAttributes({ fieldTextColor: val }),
                        label: __('Field Text Color', 'divi-ajax-filter'),
                    },
                    {
                        colorValue: fieldFocusBackgroundColor,
                        onColorChange: (val) =>
                            setAttributes({ fieldFocusBackgroundColor: val }),
                        label: __('Field Focus Background Color', 'divi-ajax-filter'),
                    },
                    {
                        colorValue: fieldFocusTextColor,
                        onColorChange: (val) => setAttributes({ fieldFocusTextColor: val }),
                        label: __('Field Focus Text Color', 'divi-ajax-filter'),
                    },
                ]}
                colorSettings={[
                    {
                        value: fieldBackgroundColor,
                        onChange: (val) => setAttributes({ fieldBackgroundColor: val }),
                        label: __('Field Background Color', 'divi-ajax-filter'),
                    },
                    {
                        value: fieldTextColor,
                        onChange: (val) => setAttributes({ fieldTextColor: val }),
                        label: __('Field Text Color', 'divi-ajax-filter'),
                    },
                    {
                        value: fieldFocusBackgroundColor,
                        onChange: (val) =>
                            setAttributes({ fieldFocusBackgroundColor: val }),
                        label: __('Field Focus Background Color', 'divi-ajax-filter'),
                    },
                    {
                        value: fieldFocusTextColor,
                        onChange: (val) => setAttributes({ fieldFocusTextColor: val }),
                        label: __('Field Focus Text Color', 'divi-ajax-filter'),
                    },
                ]}
            />

            <Spacing
                value={fieldSpacing}
                onChange={(newSpacing) =>
                    setAttributes({ fieldSpacing: newSpacing })
                }
            />

            <Font
                fontStyles={fieldFontStyles}
                toggleStyle={toggleFieldFontStyles}
                fontTextAlign={fieldFontTextAlign}
                onTextAlignChange={(val) =>
                    setAttributes({ fieldFontTextAlign: val })
                }
                textColor={fieldFontTextColor}
                onTextColorChange={(val) =>
                    setAttributes({ fieldFontTextColor: val })
                }
                fontSize={fieldFontSize}
                onFontSizeChange={(val) =>
                    setAttributes({ fieldFontSize: val })
                }
                fontWeight={fieldFontWeight}
                onFontWeightChange={(val) =>
                    setAttributes({ fieldFontWeight: val })
                }
                letterSpacing={fieldFontLetterSpacing}
                onLetterSpacingChange={(val) =>
                    setAttributes({ fieldFontLetterSpacing: val })
                }
                lineHeight={fieldFontLineHeight}
                onLineHeightChange={(val) =>
                    setAttributes({ fieldFontLineHeight: val })
                }
                textShadowType={fieldFontTextShadowType}
                onTextShadowTypeChange={(val) =>
                    setAttributes({ fieldFontTextShadowType: val })
                }
                textShadowH={fieldFontTextShadowH}
                onTextShadowHChange={(val) =>
                    setAttributes({ fieldFontTextShadowH: val })
                }
                textShadowV={fieldFontTextShadowV}
                onTextShadowVChange={(val) =>
                    setAttributes({ fieldFontTextShadowV: val })
                }
                textShadowBlur={fieldFontTextShadowBlur}
                onTextShadowBlurChange={(val) =>
                    setAttributes({ fieldFontTextShadowBlur: val })
                }
                textShadowColor={fieldFontTextShadowColor}
                onTextShadowColorChange={(val) =>
                    setAttributes({ fieldFontTextShadowColor: val })
                }
            />
        </PanelBody>
    );
}
