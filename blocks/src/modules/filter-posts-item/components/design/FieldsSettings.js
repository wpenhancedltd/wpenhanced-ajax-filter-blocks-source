import { __ } from '@wordpress/i18n';
import { PanelBody, Tooltip } from '@wordpress/components';
import { 
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';

import Spacing from '../../../global/Spacing';
import Font from '../../../global/Font';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';

export default function FieldsSettings({ attributes, setAttributes }) {
    const {
        fieldBackgroundColor,
        fieldTextColor,
        fieldFocusBackgroundColor,
        fieldFocusTextColor,
        fieldSpacing,
        fieldsFontStyles,
        fieldsTextAlign,
        fieldsTextColor,
        fieldsFontSize,
        fieldsFontWeight,
        fieldsLetterSpacing,
        fieldsLineHeight,
        fieldsTextShadowType,
        fieldsTextShadowH,
        fieldsTextShadowV,
        fieldsTextShadowBlur,
        fieldsTextShadowColor,
    } = attributes;

    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;

    const togglefieldsFontStyles = (key) => {
        let newStyles = {
            ...fieldsFontStyles,
            [key]: !fieldsFontStyles?.[key],
        };

        // If enabling uppercase, disable capitalize
        if (key === 'uppercase' && newStyles.uppercase) {
            newStyles.capitalize = false;
        }
        // If enabling capitalize, disable uppercase
        if (key === 'capitalize' && newStyles.capitalize) {
            newStyles.uppercase = false;
        }

        setAttributes({
            fieldsFontStyles: newStyles,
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
            fieldsFontStyles: blockJSON.attributes.fieldsFontStyles.default,
            fieldsTextAlign: blockJSON.attributes.fieldsTextAlign.default,
            fieldsTextColor: blockJSON.attributes.fieldsTextColor.default,
            fieldsFontSize: blockJSON.attributes.fieldsFontSize.default,
            fieldsFontWeight: blockJSON.attributes.fieldsFontWeight.default,
            fieldsLetterSpacing:
                blockJSON.attributes.fieldsLetterSpacing.default,
            fieldsLineHeight: blockJSON.attributes.fieldsLineHeight.default,
            fieldsTextShadowType:
                blockJSON.attributes.fieldsTextShadowType.default,
            fieldsTextShadowH: blockJSON.attributes.fieldsTextShadowH.default,
            fieldsTextShadowV: blockJSON.attributes.fieldsTextShadowV.default,
            fieldsTextShadowBlur:
                blockJSON.attributes.fieldsTextShadowBlur.default,
            fieldsTextShadowColor:
                blockJSON.attributes.fieldsTextShadowColor.default,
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
            fieldsFontStyles.uppercase !==
                blockJSON.attributes.fieldsFontStyles.default.uppercase ||
            fieldsFontStyles.italic !==
                blockJSON.attributes.fieldsFontStyles.default.italic ||
            fieldsFontStyles.underline !==
                blockJSON.attributes.fieldsFontStyles.default.underline ||
            fieldsFontStyles.capitalize !==
                blockJSON.attributes.fieldsFontStyles.default.capitalize ||
            fieldsFontStyles.strikethrough !==
                blockJSON.attributes.fieldsFontStyles.default.strikethrough ||
            fieldsTextAlign !== blockJSON.attributes.fieldsTextAlign.default ||
            fieldsTextColor !== blockJSON.attributes.fieldsTextColor.default ||
            fieldsFontSize !== blockJSON.attributes.fieldsFontSize.default ||
            fieldsFontWeight !==
                blockJSON.attributes.fieldsFontWeight.default ||
            fieldsLetterSpacing !==
                blockJSON.attributes.fieldsLetterSpacing.default ||
            fieldsLineHeight !==
                blockJSON.attributes.fieldsLineHeight.default ||
            fieldsTextShadowType !==
                blockJSON.attributes.fieldsTextShadowType.default ||
            fieldsTextShadowH !==
                blockJSON.attributes.fieldsTextShadowH.default ||
            fieldsTextShadowV !==
                blockJSON.attributes.fieldsTextShadowV.default ||
            fieldsTextShadowBlur !==
                blockJSON.attributes.fieldsTextShadowBlur.default ||
            fieldsTextShadowColor !==
                blockJSON.attributes.fieldsTextShadowColor.default
        );
    };

    return (
        <PanelBody title={__('Field', 'divi-ajax-filter')} initialOpen={false}>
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
                        onColorChange: (val) => setAttributes({ fieldFocusBackgroundColor: val }),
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
                        onChange: (val) => setAttributes({ fieldFocusBackgroundColor: val }),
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
                fontStyles={fieldsFontStyles}
                toggleStyle={togglefieldsFontStyles}
                fontTextAlign={fieldsTextAlign}
                onTextAlignChange={(val) =>
                    setAttributes({ fieldsTextAlign: val })
                }
                textColor={fieldsTextColor}
                onTextColorChange={(val) =>
                    setAttributes({ fieldsTextColor: val })
                }
                fontSize={fieldsFontSize}
                onFontSizeChange={(val) =>
                    setAttributes({ fieldsFontSize: val })
                }
                fontWeight={fieldsFontWeight}
                onFontWeightChange={(val) =>
                    setAttributes({ fieldsFontWeight: val })
                }
                letterSpacing={fieldsLetterSpacing}
                onLetterSpacingChange={(val) =>
                    setAttributes({ fieldsLetterSpacing: val })
                }
                lineHeight={fieldsLineHeight}
                onLineHeightChange={(val) =>
                    setAttributes({ fieldsLineHeight: val })
                }
                textShadowType={fieldsTextShadowType}
                onTextShadowTypeChange={(val) =>
                    setAttributes({ fieldsTextShadowType: val })
                }
                textShadowH={fieldsTextShadowH}
                onTextShadowHChange={(val) =>
                    setAttributes({ fieldsTextShadowH: val })
                }
                textShadowV={fieldsTextShadowV}
                onTextShadowVChange={(val) =>
                    setAttributes({ fieldsTextShadowV: val })
                }
                textShadowBlur={fieldsTextShadowBlur}
                onTextShadowBlurChange={(val) =>
                    setAttributes({ fieldsTextShadowBlur: val })
                }
                textShadowColor={fieldsTextShadowColor}
                onTextShadowColorChange={(val) =>
                    setAttributes({ fieldsTextShadowColor: val })
                }
            />
        </PanelBody>
    );
}
