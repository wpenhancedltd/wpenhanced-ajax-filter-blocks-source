import { __ } from '@wordpress/i18n';
import { PanelBody, Tooltip } from '@wordpress/components';
import { 
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';

import Font from '../../../global/Font';
import blockJSON from '../../block.json';
import ResetPanel from '../../../global/ResetPanel';
export default function ActivePaginationSetting({ attributes, setAttributes }) {

    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;

    const { activePaginationFontStyles, activePaginationTextAlign, activePaginationTextColor, activePaginationFontSize, activePaginationFontWeight, activePaginationLetterSpacing, activePaginationLineHeight, activePaginationTextShadowType, activePaginationTextShadowH, activePaginationTextShadowV, activePaginationTextShadowBlur, activePaginationTextShadowColor, paginationActiveBgColor } = attributes;

    const toggleActivePaginationFontStyles = (key) => {
        let newStyles = {
            ...activePaginationFontStyles,
            [key]: !activePaginationFontStyles?.[key],
        };
        if (key === 'uppercase' && newStyles.uppercase) {
            newStyles.capitalize = false;
        }
        if (key === 'capitalize' && newStyles.capitalize) {
            newStyles.uppercase = false;
        }
        setAttributes({
            activePaginationFontStyles: newStyles,
        });
    };
    const isDifferentFromDefault = () => {
        return (
            activePaginationFontStyles.uppercase !==
                blockJSON.attributes.activePaginationFontStyles.default
                    .uppercase ||
            activePaginationFontStyles.italic !==
                blockJSON.attributes.activePaginationFontStyles.default
                    .italic ||
            activePaginationFontStyles.underline !==
                blockJSON.attributes.activePaginationFontStyles.default
                    .underline ||
            activePaginationFontStyles.capitalize !==
                blockJSON.attributes.activePaginationFontStyles.default
                    .capitalize ||
            activePaginationFontStyles.strikethrough !==
                blockJSON.attributes.activePaginationFontStyles.default
                    .strikethrough ||
            activePaginationTextAlign !==
                blockJSON.attributes.activePaginationTextAlign.default ||
            activePaginationTextColor !==
                blockJSON.attributes.activePaginationTextColor.default ||
            activePaginationFontSize !==
                blockJSON.attributes.activePaginationFontSize.default ||
            activePaginationFontWeight !==
                blockJSON.attributes.activePaginationFontWeight.default ||
            activePaginationLetterSpacing !==
                blockJSON.attributes.activePaginationLetterSpacing.default ||
            activePaginationLineHeight !==
                blockJSON.attributes.activePaginationLineHeight.default ||
            activePaginationTextShadowType !==
                blockJSON.attributes.activePaginationTextShadowType.default ||
            activePaginationTextShadowH !==
                blockJSON.attributes.activePaginationTextShadowH.default ||
            activePaginationTextShadowV !==
                blockJSON.attributes.activePaginationTextShadowV.default ||
            activePaginationTextShadowBlur !==
                blockJSON.attributes.activePaginationTextShadowBlur.default ||
            activePaginationTextShadowColor !==
                blockJSON.attributes.activePaginationTextShadowColor.default ||
            paginationActiveBgColor !==
                blockJSON.attributes.paginationActiveBgColor.default
        );
    };
    const resetSettings = () => {
        setAttributes({
            activePaginationFontStyles:
                blockJSON.attributes.activePaginationFontStyles.default,
            activePaginationTextAlign:
                blockJSON.attributes.activePaginationTextAlign.default,
            activePaginationTextColor:
                blockJSON.attributes.activePaginationTextColor.default,
            activePaginationFontSize:
                blockJSON.attributes.activePaginationFontSize.default,
            activePaginationFontWeight:
                blockJSON.attributes.activePaginationFontWeight.default,
            activePaginationLetterSpacing:
                blockJSON.attributes.activePaginationLetterSpacing.default,
            activePaginationLineHeight:
                blockJSON.attributes.activePaginationLineHeight.default,
            activePaginationTextShadowType:
                blockJSON.attributes.activePaginationTextShadowType.default,
            activePaginationTextShadowH:
                blockJSON.attributes.activePaginationTextShadowH.default,
            activePaginationTextShadowV:
                blockJSON.attributes.activePaginationTextShadowV.default,
            activePaginationTextShadowBlur:
                blockJSON.attributes.activePaginationTextShadowBlur.default,
            activePaginationTextShadowColor:
                blockJSON.attributes.activePaginationTextShadowColor.default,
            paginationActiveBgColor:
                blockJSON.attributes.paginationActiveBgColor.default,
        });
    };
    return (
        <PanelBody
            title={__('Active Pagination', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <Font
                fontStyles={activePaginationFontStyles}
                toggleStyle={toggleActivePaginationFontStyles}
                fontTextAlign={activePaginationTextAlign}
                onTextAlignChange={(val) =>
                    setAttributes({ activePaginationTextAlign: val })
                }
                textColor={activePaginationTextColor}
                onTextColorChange={(val) =>
                    setAttributes({ activePaginationTextColor: val })
                }
                fontSize={activePaginationFontSize}
                onFontSizeChange={(val) =>
                    setAttributes({ activePaginationFontSize: val })
                }
                fontWeight={activePaginationFontWeight}
                onFontWeightChange={(val) =>
                    setAttributes({ activePaginationFontWeight: val })
                }
                letterSpacing={activePaginationLetterSpacing}
                onLetterSpacingChange={(val) =>
                    setAttributes({ activePaginationLetterSpacing: val })
                }
                lineHeight={activePaginationLineHeight}
                onLineHeightChange={(val) =>
                    setAttributes({ activePaginationLineHeight: val })
                }
                textShadowType={activePaginationTextShadowType}
                onTextShadowTypeChange={(val) =>
                    setAttributes({ activePaginationTextShadowType: val })
                }
                textShadowH={activePaginationTextShadowH}
                onTextShadowHChange={(val) =>
                    setAttributes({ activePaginationTextShadowH: val })
                }
                textShadowV={activePaginationTextShadowV}
                onTextShadowVChange={(val) =>
                    setAttributes({ activePaginationTextShadowV: val })
                }
                textShadowBlur={activePaginationTextShadowBlur}
                onTextShadowBlurChange={(val) =>
                    setAttributes({ activePaginationTextShadowBlur: val })
                }
                textShadowColor={activePaginationTextShadowColor}
                onTextShadowColorChange={(val) =>
                    setAttributes({ activePaginationTextShadowColor: val })
                }
            />

            <PanelCGS
                title={__('Background Color', 'divi-ajax-filter')}
                settings={[
                    {
                        colorValue: paginationActiveBgColor,
                        onColorChange: (val) =>
                            setAttributes({ paginationActiveBgColor: val }),
                        label: __('Background Color', 'divi-ajax-filter'),
                    },
                ]}
                colorSettings={[
                    {
                        value: paginationActiveBgColor,
                        onChange: (val) =>
                            setAttributes({ paginationActiveBgColor: val }),
                        label: __('Background Color', 'divi-ajax-filter'),
                    },
                ]}
            />
        </PanelBody>
    );
}
