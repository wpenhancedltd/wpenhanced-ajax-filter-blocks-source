import { __ } from '@wordpress/i18n';
import { PanelBody, Tooltip } from '@wordpress/components';
import {
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';

import Font from '../../../global/Font';
import Border from '../../../global/Border';
import blockJSON from '../../block.json';
import ResetPanel from '../../../global/ResetPanel';

export default function NoResultsTextSetting({ attributes, setAttributes }) {
    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;

    const {
        noResultsFontStyles,
        noResultsTextAlign,
        noResultsTextColor,
        noResultsFontSize,
        noResultsFontWeight,
        noResultsLetterSpacing,
        noResultsLineHeight,
        noResultsTextShadowType,
        noResultsTextShadowH,
        noResultsTextShadowV,
        noResultsTextShadowBlur,
        noResultsTextShadowColor,
        noResultsBgColor,
        noResultsBorder,
    } = attributes;

    const toggleNoResultsFontStyles = (key) => {
        let newStyles = {
            ...noResultsFontStyles,
            [key]: !noResultsFontStyles?.[key],
        };
        if (key === 'uppercase' && newStyles.uppercase) {
            newStyles.capitalize = false;
        }
        if (key === 'capitalize' && newStyles.capitalize) {
            newStyles.uppercase = false;
        }
        setAttributes({
            noResultsFontStyles: newStyles,
        });
    };

    const isDifferentFromDefault = () => {
        return (
            noResultsFontStyles?.uppercase !==
                blockJSON.attributes.noResultsFontStyles.default.uppercase ||
            noResultsFontStyles?.italic !==
                blockJSON.attributes.noResultsFontStyles.default.italic ||
            noResultsFontStyles?.underline !==
                blockJSON.attributes.noResultsFontStyles.default.underline ||
            noResultsFontStyles?.capitalize !==
                blockJSON.attributes.noResultsFontStyles.default.capitalize ||
            noResultsFontStyles?.strikethrough !==
                blockJSON.attributes.noResultsFontStyles.default
                    .strikethrough ||
            noResultsTextAlign !==
                blockJSON.attributes.noResultsTextAlign.default ||
            noResultsTextColor !==
                blockJSON.attributes.noResultsTextColor.default ||
            noResultsFontSize !==
                blockJSON.attributes.noResultsFontSize.default ||
            noResultsFontWeight !==
                blockJSON.attributes.noResultsFontWeight.default ||
            noResultsLetterSpacing !==
                blockJSON.attributes.noResultsLetterSpacing.default ||
            noResultsLineHeight !==
                blockJSON.attributes.noResultsLineHeight.default ||
            noResultsTextShadowType !==
                blockJSON.attributes.noResultsTextShadowType.default ||
            noResultsTextShadowH !==
                blockJSON.attributes.noResultsTextShadowH.default ||
            noResultsTextShadowV !==
                blockJSON.attributes.noResultsTextShadowV.default ||
            noResultsTextShadowBlur !==
                blockJSON.attributes.noResultsTextShadowBlur.default ||
            noResultsTextShadowColor !==
                blockJSON.attributes.noResultsTextShadowColor.default ||
            noResultsBgColor !==
                blockJSON.attributes.noResultsBgColor.default ||
            noResultsBorder?.width !==
                blockJSON.attributes.noResultsBorder.default.width ||
            noResultsBorder?.style !==
                blockJSON.attributes.noResultsBorder.default.style ||
            noResultsBorder?.color !==
                blockJSON.attributes.noResultsBorder.default.color ||
            noResultsBorder?.side !==
                blockJSON.attributes.noResultsBorder.default.side ||
            noResultsBorder?.radius?.topLeft !==
                blockJSON.attributes.noResultsBorder.default.radius.topLeft ||
            noResultsBorder?.radius?.topRight !==
                blockJSON.attributes.noResultsBorder.default.radius.topRight ||
            noResultsBorder?.radius?.bottomLeft !==
                blockJSON.attributes.noResultsBorder.default.radius
                    .bottomLeft ||
            noResultsBorder?.radius?.bottomRight !==
                blockJSON.attributes.noResultsBorder.default.radius.bottomRight
        );
    };

    const resetSettings = () => {
        setAttributes({
            noResultsFontStyles:
                blockJSON.attributes.noResultsFontStyles.default,
            noResultsTextAlign:
                blockJSON.attributes.noResultsTextAlign.default,
            noResultsTextColor:
                blockJSON.attributes.noResultsTextColor.default,
            noResultsFontSize: blockJSON.attributes.noResultsFontSize.default,
            noResultsFontWeight:
                blockJSON.attributes.noResultsFontWeight.default,
            noResultsLetterSpacing:
                blockJSON.attributes.noResultsLetterSpacing.default,
            noResultsLineHeight:
                blockJSON.attributes.noResultsLineHeight.default,
            noResultsTextShadowType:
                blockJSON.attributes.noResultsTextShadowType.default,
            noResultsTextShadowH:
                blockJSON.attributes.noResultsTextShadowH.default,
            noResultsTextShadowV:
                blockJSON.attributes.noResultsTextShadowV.default,
            noResultsTextShadowBlur:
                blockJSON.attributes.noResultsTextShadowBlur.default,
            noResultsTextShadowColor:
                blockJSON.attributes.noResultsTextShadowColor.default,
            noResultsBgColor: blockJSON.attributes.noResultsBgColor.default,
            noResultsBorder: blockJSON.attributes.noResultsBorder.default,
        });
    };

    return (
        <PanelBody
            title={__('No Posts Text', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <Font
                fontStyles={noResultsFontStyles}
                toggleStyle={toggleNoResultsFontStyles}
                fontTextAlign={noResultsTextAlign}
                onTextAlignChange={(val) =>
                    setAttributes({ noResultsTextAlign: val })
                }
                textColor={noResultsTextColor}
                onTextColorChange={(val) =>
                    setAttributes({ noResultsTextColor: val })
                }
                fontSize={noResultsFontSize}
                onFontSizeChange={(val) =>
                    setAttributes({ noResultsFontSize: val })
                }
                fontWeight={noResultsFontWeight}
                onFontWeightChange={(val) =>
                    setAttributes({ noResultsFontWeight: val })
                }
                letterSpacing={noResultsLetterSpacing}
                onLetterSpacingChange={(val) =>
                    setAttributes({ noResultsLetterSpacing: val })
                }
                lineHeight={noResultsLineHeight}
                onLineHeightChange={(val) =>
                    setAttributes({ noResultsLineHeight: val })
                }
                textShadowType={noResultsTextShadowType}
                onTextShadowTypeChange={(val) =>
                    setAttributes({ noResultsTextShadowType: val })
                }
                textShadowH={noResultsTextShadowH}
                onTextShadowHChange={(val) =>
                    setAttributes({ noResultsTextShadowH: val })
                }
                textShadowV={noResultsTextShadowV}
                onTextShadowVChange={(val) =>
                    setAttributes({ noResultsTextShadowV: val })
                }
                textShadowBlur={noResultsTextShadowBlur}
                onTextShadowBlurChange={(val) =>
                    setAttributes({ noResultsTextShadowBlur: val })
                }
                textShadowColor={noResultsTextShadowColor}
                onTextShadowColorChange={(val) =>
                    setAttributes({ noResultsTextShadowColor: val })
                }
            />

            <PanelCGS
                title={__('Background Color', 'divi-ajax-filter')}
                settings={[
                    {
                        colorValue: noResultsBgColor,
                        onColorChange: (val) =>
                            setAttributes({ noResultsBgColor: val }),
                        label: __('Background Color', 'divi-ajax-filter'),
                    },
                ]}
                colorSettings={[
                    {
                        value: noResultsBgColor,
                        onChange: (val) =>
                            setAttributes({ noResultsBgColor: val }),
                        label: __('Background Color', 'divi-ajax-filter'),
                    },
                ]}
            />

            <p className="customize-control-title-wrapper">
                <strong>{__('No Posts Text Border', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Set border and border radius for the no posts message.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className="dashicons dashicons-editor-help"
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <Border
                value={noResultsBorder}
                onChange={(newVal) =>
                    setAttributes({ noResultsBorder: newVal || {} })
                }
            />
        </PanelBody>
    );
}
