import { __ } from '@wordpress/i18n';
import { PanelBody, Tooltip } from '@wordpress/components';
import { 
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';

import Spacing from '../../../../global/Spacing';
import Font from '../../../../global/Font';
import blockJSON from '../../../block.json';
import ResetPanel from '../../../../global/ResetPanel';
export default function BlogTab({ attributes, setAttributes }) {

    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;
    const {
        loopTemplates,
        loopTemplatesItemSeparatorColor,
        loopTemplatesTitleFontStyles,
        loopTemplatesTitleTextAlign,
        loopTemplatesTitleTextColor,
        loopTemplatesTitleFontSize,
        loopTemplatesTitleFontWeight,
        loopTemplatesTitleLetterSpacing,
        loopTemplatesTitleLineHeight,
        loopTemplatesTitleTextShadowType,
        loopTemplatesTitleTextShadowH,
        loopTemplatesTitleTextShadowV,
        loopTemplatesTitleTextShadowBlur,
        loopTemplatesTitleTextShadowColor,
        loopTemplatesExcerptFontStyles,
        loopTemplatesExcerptTextAlign,
        loopTemplatesExcerptTextColor,
        loopTemplatesExcerptFontSize,
        loopTemplatesExcerptFontWeight,
        loopTemplatesExcerptLetterSpacing,
        loopTemplatesExcerptLineHeight,
        loopTemplatesExcerptTextShadowType,
        loopTemplatesExcerptTextShadowH,
        loopTemplatesExcerptTextShadowV,
        loopTemplatesExcerptTextShadowBlur,
        loopTemplatesExcerptTextShadowColor,
        loopTemplatesMetaFontStyles,
        loopTemplatesMetaTextAlign,
        loopTemplatesMetaTextColor,
        loopTemplatesMetaFontSize,
        loopTemplatesMetaFontWeight,
        loopTemplatesMetaLetterSpacing,
        loopTemplatesMetaLineHeight,
        loopTemplatesMetaTextShadowType,
        loopTemplatesMetaTextShadowH,
        loopTemplatesMetaTextShadowV,
        loopTemplatesMetaTextShadowBlur,
        loopTemplatesMetaTextShadowColor,
        loopTemplatesMetaLinksFontStyles,
        loopTemplatesMetaLinksTextAlign,
        loopTemplatesMetaLinksTextColor,
        loopTemplatesMetaLinksFontSize,
        loopTemplatesMetaLinksFontWeight,
        loopTemplatesMetaLinksLetterSpacing,
        loopTemplatesMetaLinksLineHeight,
        loopTemplatesMetaLinksTextShadowType,
        loopTemplatesMetaLinksTextShadowH,
        loopTemplatesMetaLinksTextShadowV,
        loopTemplatesMetaLinksTextShadowBlur,
        loopTemplatesMetaLinksTextShadowColor,
        loopTemplatesContentLinksFontStyles,
        loopTemplatesContentLinksTextAlign,
        loopTemplatesContentLinksTextColor,
        loopTemplatesContentLinksFontSize,
        loopTemplatesContentLinksFontWeight,
        loopTemplatesContentLinksLetterSpacing,
        loopTemplatesContentLinksLineHeight,
        loopTemplatesContentLinksTextShadowType,
        loopTemplatesContentLinksTextShadowH,
        loopTemplatesContentLinksTextShadowV,
        loopTemplatesContentLinksTextShadowBlur,
        loopTemplatesContentLinksTextShadowColor,
    } = attributes;

    const toggleloopTemplatesTitleFontStyles = (key) => {
        setAttributes({
            loopTemplatesTitleFontStyles: {
                ...loopTemplatesTitleFontStyles,
                [key]: !loopTemplatesTitleFontStyles?.[key],
            },
        });
    };

    const toggleloopTemplatesExcerptFontStyles = (key) => {
        setAttributes({
            loopTemplatesExcerptFontStyles: {
                ...loopTemplatesExcerptFontStyles,
                [key]: !loopTemplatesExcerptFontStyles?.[key],
            },
        });
    };

    const toggleloopTemplatesMetaFontStyles = (key) => {
        setAttributes({
            loopTemplatesMetaFontStyles: {
                ...loopTemplatesMetaFontStyles,
                [key]: !loopTemplatesMetaFontStyles?.[key],
            },
        });
    };

    const toggleloopTemplatesMetaLinksFontStyles = (key) => {
        setAttributes({
            loopTemplatesMetaLinksFontStyles: {
                ...loopTemplatesMetaLinksFontStyles,
                [key]: !loopTemplatesMetaLinksFontStyles?.[key],
            },
        });
    };

    const toggleloopTemplatesContentLinksFontStyles = (key) => {
        setAttributes({
            loopTemplatesContentLinksFontStyles: {
                ...loopTemplatesContentLinksFontStyles,
                [key]: !loopTemplatesContentLinksFontStyles?.[key],
            },
        });
    };

    const isDifferentFromDefault = () => {
        return (
            attributes.loopTemplatesItemSeparatorColor !==
                blockJSON.attributes.loopTemplatesItemSeparatorColor.default ||
            loopTemplatesTitleFontStyles.uppercase !==
                blockJSON.attributes.loopTemplatesTitleFontStyles.default
                    .uppercase ||
            loopTemplatesTitleFontStyles.italic !==
                blockJSON.attributes.loopTemplatesTitleFontStyles.default
                    .italic ||
            loopTemplatesTitleFontStyles.underline !==
                blockJSON.attributes.loopTemplatesTitleFontStyles.default
                    .underline ||
            loopTemplatesTitleFontStyles.capitalize !==
                blockJSON.attributes.loopTemplatesTitleFontStyles.default
                    .capitalize ||
            loopTemplatesTitleFontStyles.strikethrough !==
                blockJSON.attributes.loopTemplatesTitleFontStyles.default
                    .strikethrough ||
            attributes.loopTemplatesTitleTextAlign !==
                blockJSON.attributes.loopTemplatesTitleTextAlign.default ||
            attributes.loopTemplatesTitleTextColor !==
                blockJSON.attributes.loopTemplatesTitleTextColor.default ||
            attributes.loopTemplatesTitleFontSize !==
                blockJSON.attributes.loopTemplatesTitleFontSize.default ||
            attributes.loopTemplatesTitleFontWeight !==
                blockJSON.attributes.loopTemplatesTitleFontWeight.default ||
            attributes.loopTemplatesTitleLetterSpacing !==
                blockJSON.attributes.loopTemplatesTitleLetterSpacing.default ||
            attributes.loopTemplatesTitleLineHeight !==
                blockJSON.attributes.loopTemplatesTitleLineHeight.default ||
            attributes.loopTemplatesTitleTextShadowType !==
                blockJSON.attributes.loopTemplatesTitleTextShadowType.default ||
            attributes.loopTemplatesTitleTextShadowH !==
                blockJSON.attributes.loopTemplatesTitleTextShadowH.default ||
            attributes.loopTemplatesTitleTextShadowV !==
                blockJSON.attributes.loopTemplatesTitleTextShadowV.default ||
            attributes.loopTemplatesTitleTextShadowBlur !==
                blockJSON.attributes.loopTemplatesTitleTextShadowBlur.default ||
            attributes.loopTemplatesTitleTextShadowColor !==
                blockJSON.attributes.loopTemplatesTitleTextShadowColor
                    .default ||
            loopTemplatesExcerptFontStyles.uppercase !==
                blockJSON.attributes.loopTemplatesExcerptFontStyles.default
                    .uppercase ||
            loopTemplatesExcerptFontStyles.italic !==
                blockJSON.attributes.loopTemplatesExcerptFontStyles.default
                    .italic ||
            loopTemplatesExcerptFontStyles.underline !==
                blockJSON.attributes.loopTemplatesExcerptFontStyles.default
                    .underline ||
            loopTemplatesExcerptFontStyles.capitalize !==
                blockJSON.attributes.loopTemplatesExcerptFontStyles.default
                    .capitalize ||
            loopTemplatesExcerptFontStyles.strikethrough !==
                blockJSON.attributes.loopTemplatesExcerptFontStyles.default
                    .strikethrough ||
            attributes.loopTemplatesExcerptTextAlign !==
                blockJSON.attributes.loopTemplatesExcerptTextAlign.default ||
            attributes.loopTemplatesExcerptTextColor !==
                blockJSON.attributes.loopTemplatesExcerptTextColor.default ||
            attributes.loopTemplatesExcerptFontSize !==
                blockJSON.attributes.loopTemplatesExcerptFontSize.default ||
            attributes.loopTemplatesExcerptFontWeight !==
                blockJSON.attributes.loopTemplatesExcerptFontWeight.default ||
            attributes.loopTemplatesExcerptLetterSpacing !==
                blockJSON.attributes.loopTemplatesExcerptLetterSpacing
                    .default ||
            attributes.loopTemplatesExcerptLineHeight !==
                blockJSON.attributes.loopTemplatesExcerptLineHeight.default ||
            attributes.loopTemplatesExcerptTextShadowType !==
                blockJSON.attributes.loopTemplatesExcerptTextShadowType
                    .default ||
            attributes.loopTemplatesExcerptTextShadowH !==
                blockJSON.attributes.loopTemplatesExcerptTextShadowH.default ||
            attributes.loopTemplatesExcerptTextShadowV !==
                blockJSON.attributes.loopTemplatesExcerptTextShadowV.default ||
            attributes.loopTemplatesExcerptTextShadowBlur !==
                blockJSON.attributes.loopTemplatesExcerptTextShadowBlur
                    .default ||
            attributes.loopTemplatesExcerptTextShadowColor !==
                blockJSON.attributes.loopTemplatesExcerptTextShadowColor
                    .default ||
            loopTemplatesMetaFontStyles.uppercase !==
                blockJSON.attributes.loopTemplatesMetaFontStyles.default
                    .uppercase ||
            loopTemplatesMetaFontStyles.italic !==
                blockJSON.attributes.loopTemplatesMetaFontStyles.default
                    .italic ||
            loopTemplatesMetaFontStyles.underline !==
                blockJSON.attributes.loopTemplatesMetaFontStyles.default
                    .underline ||
            loopTemplatesMetaFontStyles.capitalize !==
                blockJSON.attributes.loopTemplatesMetaFontStyles.default
                    .capitalize ||
            loopTemplatesMetaFontStyles.strikethrough !==
                blockJSON.attributes.loopTemplatesMetaFontStyles.default
                    .strikethrough ||
            attributes.loopTemplatesMetaTextAlign !==
                blockJSON.attributes.loopTemplatesMetaTextAlign.default ||
            attributes.loopTemplatesMetaTextColor !==
                blockJSON.attributes.loopTemplatesMetaTextColor.default ||
            attributes.loopTemplatesMetaFontSize !==
                blockJSON.attributes.loopTemplatesMetaFontSize.default ||
            attributes.loopTemplatesMetaFontWeight !==
                blockJSON.attributes.loopTemplatesMetaFontWeight.default ||
            attributes.loopTemplatesMetaLetterSpacing !==
                blockJSON.attributes.loopTemplatesMetaLetterSpacing.default ||
            attributes.loopTemplatesMetaLineHeight !==
                blockJSON.attributes.loopTemplatesMetaLineHeight.default ||
            attributes.loopTemplatesMetaTextShadowType !==
                blockJSON.attributes.loopTemplatesMetaTextShadowType.default ||
            attributes.loopTemplatesMetaTextShadowH !==
                blockJSON.attributes.loopTemplatesMetaTextShadowH.default ||
            attributes.loopTemplatesMetaTextShadowV !==
                blockJSON.attributes.loopTemplatesMetaTextShadowV.default ||
            attributes.loopTemplatesMetaTextShadowBlur !==
                blockJSON.attributes.loopTemplatesMetaTextShadowBlur.default ||
            attributes.loopTemplatesMetaTextShadowColor !==
                blockJSON.attributes.loopTemplatesMetaTextShadowColor.default ||
            loopTemplatesMetaLinksFontStyles.uppercase !==
                blockJSON.attributes.loopTemplatesMetaLinksFontStyles.default
                    .uppercase ||
            loopTemplatesMetaLinksFontStyles.italic !==
                blockJSON.attributes.loopTemplatesMetaLinksFontStyles.default
                    .italic ||
            loopTemplatesMetaLinksFontStyles.underline !==
                blockJSON.attributes.loopTemplatesMetaLinksFontStyles.default
                    .underline ||
            loopTemplatesMetaLinksFontStyles.capitalize !==
                blockJSON.attributes.loopTemplatesMetaLinksFontStyles.default
                    .capitalize ||
            loopTemplatesMetaLinksFontStyles.strikethrough !==
                blockJSON.attributes.loopTemplatesMetaLinksFontStyles.default
                    .strikethrough ||
            attributes.loopTemplatesMetaLinksTextAlign !==
                blockJSON.attributes.loopTemplatesMetaLinksTextAlign.default ||
            attributes.loopTemplatesMetaLinksTextColor !==
                blockJSON.attributes.loopTemplatesMetaLinksTextColor.default ||
            attributes.loopTemplatesMetaLinksFontSize !==
                blockJSON.attributes.loopTemplatesMetaLinksFontSize.default ||
            attributes.loopTemplatesMetaLinksFontWeight !==
                blockJSON.attributes.loopTemplatesMetaLinksFontWeight.default ||
            attributes.loopTemplatesMetaLinksLetterSpacing !==
                blockJSON.attributes.loopTemplatesMetaLinksLetterSpacing
                    .default ||
            attributes.loopTemplatesMetaLinksLineHeight !==
                blockJSON.attributes.loopTemplatesMetaLinksLineHeight.default ||
            attributes.loopTemplatesMetaLinksTextShadowType !==
                blockJSON.attributes.loopTemplatesMetaLinksTextShadowType
                    .default ||
            attributes.loopTemplatesMetaLinksTextShadowH !==
                blockJSON.attributes.loopTemplatesMetaLinksTextShadowH
                    .default ||
            attributes.loopTemplatesMetaLinksTextShadowV !==
                blockJSON.attributes.loopTemplatesMetaLinksTextShadowV
                    .default ||
            attributes.loopTemplatesMetaLinksTextShadowBlur !==
                blockJSON.attributes.loopTemplatesMetaLinksTextShadowBlur
                    .default ||
            attributes.loopTemplatesMetaLinksTextShadowColor !==
                blockJSON.attributes.loopTemplatesMetaLinksTextShadowColor
                    .default ||
            loopTemplatesContentLinksFontStyles.uppercase !==
                blockJSON.attributes.loopTemplatesContentLinksFontStyles.default
                    .uppercase ||
            loopTemplatesContentLinksFontStyles.italic !==
                blockJSON.attributes.loopTemplatesContentLinksFontStyles.default
                    .italic ||
            loopTemplatesContentLinksFontStyles.underline !==
                blockJSON.attributes.loopTemplatesContentLinksFontStyles.default
                    .underline ||
            loopTemplatesContentLinksFontStyles.capitalize !==
                blockJSON.attributes.loopTemplatesContentLinksFontStyles.default
                    .capitalize ||
            loopTemplatesContentLinksFontStyles.strikethrough !==
                blockJSON.attributes.loopTemplatesContentLinksFontStyles.default
                    .strikethrough ||
            attributes.loopTemplatesContentLinksTextAlign !==
                blockJSON.attributes.loopTemplatesContentLinksTextAlign
                    .default ||
            attributes.loopTemplatesContentLinksTextColor !==
                blockJSON.attributes.loopTemplatesContentLinksTextColor
                    .default ||
            attributes.loopTemplatesContentLinksFontSize !==
                blockJSON.attributes.loopTemplatesContentLinksFontSize
                    .default ||
            attributes.loopTemplatesContentLinksFontWeight !==
                blockJSON.attributes.loopTemplatesContentLinksFontWeight
                    .default ||
            attributes.loopTemplatesContentLinksLetterSpacing !==
                blockJSON.attributes.loopTemplatesContentLinksLetterSpacing
                    .default ||
            attributes.loopTemplatesContentLinksLineHeight !==
                blockJSON.attributes.loopTemplatesContentLinksLineHeight
                    .default ||
            attributes.loopTemplatesContentLinksTextShadowType !==
                blockJSON.attributes.loopTemplatesContentLinksTextShadowType
                    .default ||
            attributes.loopTemplatesContentLinksTextShadowH !==
                blockJSON.attributes.loopTemplatesContentLinksTextShadowH
                    .default ||
            attributes.loopTemplatesContentLinksTextShadowV !==
                blockJSON.attributes.loopTemplatesContentLinksTextShadowV
                    .default ||
            attributes.loopTemplatesContentLinksTextShadowBlur !==
                blockJSON.attributes.loopTemplatesContentLinksTextShadowBlur
                    .default ||
            attributes.loopTemplatesContentLinksTextShadowColor !==
                blockJSON.attributes.loopTemplatesContentLinksTextShadowColor
                    .default
        );
    };

    const resetSettings = () => {
        setAttributes({
            loopTemplatesItemSeparatorColor : blockJSON.attributes.loopTemplatesItemSeparatorColor.default,
            loopTemplatesTitleFontStyles : blockJSON.attributes.loopTemplatesTitleFontStyles.default,
            loopTemplatesTitleTextAlign : blockJSON.attributes.loopTemplatesTitleTextAlign.default,
            loopTemplatesTitleTextColor : blockJSON.attributes.loopTemplatesTitleTextColor.default,
            loopTemplatesTitleFontSize : blockJSON.attributes.loopTemplatesTitleFontSize.default,
            loopTemplatesTitleFontWeight : blockJSON.attributes.loopTemplatesTitleFontWeight.default,
            loopTemplatesTitleLetterSpacing : blockJSON.attributes.loopTemplatesTitleLetterSpacing.default,
            loopTemplatesTitleLineHeight : blockJSON.attributes.loopTemplatesTitleLineHeight.default,
            loopTemplatesTitleTextShadowType : blockJSON.attributes.loopTemplatesTitleTextShadowType.default,
            loopTemplatesTitleTextShadowH : blockJSON.attributes.loopTemplatesTitleTextShadowH.default,
            loopTemplatesTitleTextShadowV : blockJSON.attributes.loopTemplatesTitleTextShadowV.default,
            loopTemplatesTitleTextShadowBlur : blockJSON.attributes.loopTemplatesTitleTextShadowBlur.default,
            loopTemplatesTitleTextShadowColor : blockJSON.attributes.loopTemplatesTitleTextShadowColor.default,
            loopTemplatesExcerptFontStyles : blockJSON.attributes.loopTemplatesExcerptFontStyles.default,
            loopTemplatesExcerptTextAlign : blockJSON.attributes.loopTemplatesExcerptTextAlign.default,
            loopTemplatesExcerptTextColor : blockJSON.attributes.loopTemplatesExcerptTextColor.default,
            loopTemplatesExcerptFontSize : blockJSON.attributes.loopTemplatesExcerptFontSize.default,
            loopTemplatesExcerptFontWeight : blockJSON.attributes.loopTemplatesExcerptFontWeight.default,
            loopTemplatesExcerptLetterSpacing : blockJSON.attributes.loopTemplatesExcerptLetterSpacing.default,
            loopTemplatesExcerptLineHeight : blockJSON.attributes.loopTemplatesExcerptLineHeight.default,
            loopTemplatesExcerptTextShadowType : blockJSON.attributes.loopTemplatesExcerptTextShadowType.default,
            loopTemplatesExcerptTextShadowH : blockJSON.attributes.loopTemplatesExcerptTextShadowH.default,
            loopTemplatesExcerptTextShadowV : blockJSON.attributes.loopTemplatesExcerptTextShadowV.default,
            loopTemplatesExcerptTextShadowBlur : blockJSON.attributes.loopTemplatesExcerptTextShadowBlur.default,
            loopTemplatesExcerptTextShadowColor : blockJSON.attributes.loopTemplatesExcerptTextShadowColor.default,
            loopTemplatesMetaFontStyles : blockJSON.attributes.loopTemplatesMetaFontStyles.default,
            loopTemplatesMetaTextAlign : blockJSON.attributes.loopTemplatesMetaTextAlign.default,
            loopTemplatesMetaTextColor : blockJSON.attributes.loopTemplatesMetaTextColor.default,
            loopTemplatesMetaFontSize : blockJSON.attributes.loopTemplatesMetaFontSize.default,
            loopTemplatesMetaFontWeight : blockJSON.attributes.loopTemplatesMetaFontWeight.default,
            loopTemplatesMetaLetterSpacing : blockJSON.attributes.loopTemplatesMetaLetterSpacing.default,
            loopTemplatesMetaLineHeight : blockJSON.attributes.loopTemplatesMetaLineHeight.default,
            loopTemplatesMetaTextShadowType : blockJSON.attributes.loopTemplatesMetaTextShadowType.default,
            loopTemplatesMetaTextShadowH : blockJSON.attributes.loopTemplatesMetaTextShadowH.default,
            loopTemplatesMetaTextShadowV : blockJSON.attributes.loopTemplatesMetaTextShadowV.default,
            loopTemplatesMetaTextShadowBlur : blockJSON.attributes.loopTemplatesMetaTextShadowBlur.default,
            loopTemplatesMetaTextShadowColor : blockJSON.attributes.loopTemplatesMetaTextShadowColor.default,
            loopTemplatesMetaLinksFontStyles : blockJSON.attributes.loopTemplatesMetaLinksFontStyles.default,
            loopTemplatesMetaLinksTextAlign : blockJSON.attributes.loopTemplatesMetaLinksTextAlign.default,
            loopTemplatesMetaLinksTextColor : blockJSON.attributes.loopTemplatesMetaLinksTextColor.default,
            loopTemplatesMetaLinksFontSize : blockJSON.attributes.loopTemplatesMetaLinksFontSize.default,
            loopTemplatesMetaLinksFontWeight : blockJSON.attributes.loopTemplatesMetaLinksFontWeight.default,
            loopTemplatesMetaLinksLetterSpacing : blockJSON.attributes.loopTemplatesMetaLinksLetterSpacing.default,
            loopTemplatesMetaLinksLineHeight : blockJSON.attributes.loopTemplatesMetaLinksLineHeight.default,
            loopTemplatesMetaLinksTextShadowType : blockJSON.attributes.loopTemplatesMetaLinksTextShadowType.default,
            loopTemplatesMetaLinksTextShadowH : blockJSON.attributes.loopTemplatesMetaLinksTextShadowH.default,
            loopTemplatesMetaLinksTextShadowV : blockJSON.attributes.loopTemplatesMetaLinksTextShadowV.default,
            loopTemplatesMetaLinksTextShadowBlur : blockJSON.attributes.loopTemplatesMetaLinksTextShadowBlur.default,
            loopTemplatesMetaLinksTextShadowColor : blockJSON.attributes.loopTemplatesMetaLinksTextShadowColor.default,
            loopTemplatesContentLinksFontStyles : blockJSON.attributes.loopTemplatesContentLinksFontStyles.default,
            loopTemplatesContentLinksTextAlign : blockJSON.attributes.loopTemplatesContentLinksTextAlign.default,
            loopTemplatesContentLinksTextColor : blockJSON.attributes.loopTemplatesContentLinksTextColor.default,
            loopTemplatesContentLinksFontSize : blockJSON.attributes.loopTemplatesContentLinksFontSize.default,
            loopTemplatesContentLinksFontWeight : blockJSON.attributes.loopTemplatesContentLinksFontWeight.default,
            loopTemplatesContentLinksLetterSpacing : blockJSON.attributes.loopTemplatesContentLinksLetterSpacing.default,
            loopTemplatesContentLinksLineHeight : blockJSON.attributes.loopTemplatesContentLinksLineHeight.default,
            loopTemplatesContentLinksTextShadowType : blockJSON.attributes.loopTemplatesContentLinksTextShadowType.default,
            loopTemplatesContentLinksTextShadowH : blockJSON.attributes.loopTemplatesContentLinksTextShadowH.default,
            loopTemplatesContentLinksTextShadowV : blockJSON.attributes.loopTemplatesContentLinksTextShadowV.default,
            loopTemplatesContentLinksTextShadowBlur : blockJSON.attributes.loopTemplatesContentLinksTextShadowBlur.default,
            loopTemplatesContentLinksTextShadowColor : blockJSON.attributes.loopTemplatesContentLinksTextShadowColor.default,
        });
    };

    return (
        <>
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <PanelCGS
                title={__('Item Separator Color', 'divi-ajax-filter')}
                settings={[
                    {
                        colorValue: loopTemplatesItemSeparatorColor,
                        onColorChange: (val) =>
                            setAttributes({ loopTemplatesItemSeparatorColor: val }),
                        label: __('Item Separator Color', 'divi-ajax-filter'),
                    },
                ]}
                colorSettings={[
                    {
                        value: loopTemplatesItemSeparatorColor,
                        onChange: (val) =>
                            setAttributes({ loopTemplatesItemSeparatorColor: val }),
                        label: __('Item Separator Color', 'divi-ajax-filter'),
                    },
                ]}
            />

            {(loopTemplates === 'divi-blog' || loopTemplates === 'minimal-list' || loopTemplates === 'image-background') && (
                <>
                    <PanelBody
                        title={__('Title Font', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Font
                            fontStyles={loopTemplatesTitleFontStyles}
                            toggleStyle={toggleloopTemplatesTitleFontStyles}
                            fontTextAlign={loopTemplatesTitleTextAlign}
                            onTextAlignChange={(val) =>
                                setAttributes({
                                    loopTemplatesTitleTextAlign: val,
                                })
                            }
                            textColor={loopTemplatesTitleTextColor}
                            onTextColorChange={(val) =>
                                setAttributes({
                                    loopTemplatesTitleTextColor: val,
                                })
                            }
                            fontSize={loopTemplatesTitleFontSize}
                            onFontSizeChange={(val) =>
                                setAttributes({
                                    loopTemplatesTitleFontSize: val,
                                })
                            }
                            fontWeight={loopTemplatesTitleFontWeight}
                            onFontWeightChange={(val) =>
                                setAttributes({
                                    loopTemplatesTitleFontWeight: val,
                                })
                            }
                            letterSpacing={loopTemplatesTitleLetterSpacing}
                            onLetterSpacingChange={(val) =>
                                setAttributes({
                                    loopTemplatesTitleLetterSpacing: val,
                                })
                            }
                            lineHeight={loopTemplatesTitleLineHeight}
                            onLineHeightChange={(val) =>
                                setAttributes({
                                    loopTemplatesTitleLineHeight: val,
                                })
                            }
                            textShadowType={loopTemplatesTitleTextShadowType}
                            onTextShadowTypeChange={(val) =>
                                setAttributes({
                                    loopTemplatesTitleTextShadowType: val,
                                })
                            }
                            textShadowH={loopTemplatesTitleTextShadowH}
                            onTextShadowHChange={(val) =>
                                setAttributes({
                                    loopTemplatesTitleTextShadowH: val,
                                })
                            }
                            textShadowV={loopTemplatesTitleTextShadowV}
                            onTextShadowVChange={(val) =>
                                setAttributes({
                                    loopTemplatesTitleTextShadowV: val,
                                })
                            }
                            textShadowBlur={loopTemplatesTitleTextShadowBlur}
                            onTextShadowBlurChange={(val) =>
                                setAttributes({
                                    loopTemplatesTitleTextShadowBlur: val,
                                })
                            }
                            textShadowColor={loopTemplatesTitleTextShadowColor}
                            onTextShadowColorChange={(val) =>
                                setAttributes({
                                    loopTemplatesTitleTextShadowColor: val,
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Excerpt Font', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Font
                            fontStyles={loopTemplatesExcerptFontStyles}
                            toggleStyle={toggleloopTemplatesExcerptFontStyles}
                            fontTextAlign={loopTemplatesExcerptTextAlign}
                            onTextAlignChange={(val) =>
                                setAttributes({
                                    loopTemplatesExcerptTextAlign: val,
                                })
                            }
                            textColor={loopTemplatesExcerptTextColor}
                            onTextColorChange={(val) =>
                                setAttributes({
                                    loopTemplatesExcerptTextColor: val,
                                })
                            }
                            fontSize={loopTemplatesExcerptFontSize}
                            onFontSizeChange={(val) =>
                                setAttributes({
                                    loopTemplatesExcerptFontSize: val,
                                })
                            }
                            fontWeight={loopTemplatesExcerptFontWeight}
                            onFontWeightChange={(val) =>
                                setAttributes({
                                    loopTemplatesExcerptFontWeight: val,
                                })
                            }
                            letterSpacing={loopTemplatesExcerptLetterSpacing}
                            onLetterSpacingChange={(val) =>
                                setAttributes({
                                    loopTemplatesExcerptLetterSpacing: val,
                                })
                            }
                            lineHeight={loopTemplatesExcerptLineHeight}
                            onLineHeightChange={(val) =>
                                setAttributes({
                                    loopTemplatesExcerptLineHeight: val,
                                })
                            }
                            textShadowType={loopTemplatesExcerptTextShadowType}
                            onTextShadowTypeChange={(val) =>
                                setAttributes({
                                    loopTemplatesExcerptTextShadowType: val,
                                })
                            }
                            textShadowH={loopTemplatesExcerptTextShadowH}
                            onTextShadowHChange={(val) =>
                                setAttributes({
                                    loopTemplatesExcerptTextShadowH: val,
                                })
                            }
                            textShadowV={loopTemplatesExcerptTextShadowV}
                            onTextShadowVChange={(val) =>
                                setAttributes({
                                    loopTemplatesExcerptTextShadowV: val,
                                })
                            }
                            textShadowBlur={loopTemplatesExcerptTextShadowBlur}
                            onTextShadowBlurChange={(val) =>
                                setAttributes({
                                    loopTemplatesExcerptTextShadowBlur: val,
                                })
                            }
                            textShadowColor={
                                loopTemplatesExcerptTextShadowColor
                            }
                            onTextShadowColorChange={(val) =>
                                setAttributes({
                                    loopTemplatesExcerptTextShadowColor: val,
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Meta Font', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Font
                            fontStyles={loopTemplatesMetaFontStyles}
                            toggleStyle={toggleloopTemplatesMetaFontStyles}
                            fontTextAlign={loopTemplatesMetaTextAlign}
                            onTextAlignChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaTextAlign: val,
                                })
                            }
                            textColor={loopTemplatesMetaTextColor}
                            onTextColorChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaTextColor: val,
                                })
                            }
                            fontSize={loopTemplatesMetaFontSize}
                            onFontSizeChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaFontSize: val,
                                })
                            }
                            fontWeight={loopTemplatesMetaFontWeight}
                            onFontWeightChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaFontWeight: val,
                                })
                            }
                            letterSpacing={loopTemplatesMetaLetterSpacing}
                            onLetterSpacingChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaLetterSpacing: val,
                                })
                            }
                            lineHeight={loopTemplatesMetaLineHeight}
                            onLineHeightChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaLineHeight: val,
                                })
                            }
                            textShadowType={loopTemplatesMetaTextShadowType}
                            onTextShadowTypeChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaTextShadowType: val,
                                })
                            }
                            textShadowH={loopTemplatesMetaTextShadowH}
                            onTextShadowHChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaTextShadowH: val,
                                })
                            }
                            textShadowV={loopTemplatesMetaTextShadowV}
                            onTextShadowVChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaTextShadowV: val,
                                })
                            }
                            textShadowBlur={loopTemplatesMetaTextShadowBlur}
                            onTextShadowBlurChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaTextShadowBlur: val,
                                })
                            }
                            textShadowColor={loopTemplatesMetaTextShadowColor}
                            onTextShadowColorChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaTextShadowColor: val,
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Meta Links Font', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Font
                            fontStyles={loopTemplatesMetaLinksFontStyles}
                            toggleStyle={toggleloopTemplatesMetaLinksFontStyles}
                            fontTextAlign={loopTemplatesMetaLinksTextAlign}
                            onTextAlignChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaLinksTextAlign: val,
                                })
                            }
                            textColor={loopTemplatesMetaLinksTextColor}
                            onTextColorChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaLinksTextColor: val,
                                })
                            }
                            fontSize={loopTemplatesMetaLinksFontSize}
                            onFontSizeChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaLinksFontSize: val,
                                })
                            }
                            fontWeight={loopTemplatesMetaLinksFontWeight}
                            onFontWeightChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaLinksFontWeight: val,
                                })
                            }
                            letterSpacing={loopTemplatesMetaLinksLetterSpacing}
                            onLetterSpacingChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaLinksLetterSpacing: val,
                                })
                            }
                            lineHeight={loopTemplatesMetaLinksLineHeight}
                            onLineHeightChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaLinksLineHeight: val,
                                })
                            }
                            textShadowType={
                                loopTemplatesMetaLinksTextShadowType
                            }
                            onTextShadowTypeChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaLinksTextShadowType: val,
                                })
                            }
                            textShadowH={loopTemplatesMetaLinksTextShadowH}
                            onTextShadowHChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaLinksTextShadowH: val,
                                })
                            }
                            textShadowV={loopTemplatesMetaLinksTextShadowV}
                            onTextShadowVChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaLinksTextShadowV: val,
                                })
                            }
                            textShadowBlur={
                                loopTemplatesMetaLinksTextShadowBlur
                            }
                            onTextShadowBlurChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaLinksTextShadowBlur: val,
                                })
                            }
                            textShadowColor={
                                loopTemplatesMetaLinksTextShadowColor
                            }
                            onTextShadowColorChange={(val) =>
                                setAttributes({
                                    loopTemplatesMetaLinksTextShadowColor: val,
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Content Links Font', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Font
                            fontStyles={loopTemplatesContentLinksFontStyles}
                            toggleStyle={
                                toggleloopTemplatesContentLinksFontStyles
                            }
                            fontTextAlign={loopTemplatesContentLinksTextAlign}
                            onTextAlignChange={(val) =>
                                setAttributes({
                                    loopTemplatesContentLinksTextAlign: val,
                                })
                            }
                            textColor={loopTemplatesContentLinksTextColor}
                            onTextColorChange={(val) =>
                                setAttributes({
                                    loopTemplatesContentLinksTextColor: val,
                                })
                            }
                            fontSize={loopTemplatesContentLinksFontSize}
                            onFontSizeChange={(val) =>
                                setAttributes({
                                    loopTemplatesContentLinksFontSize: val,
                                })
                            }
                            fontWeight={loopTemplatesContentLinksFontWeight}
                            onFontWeightChange={(val) =>
                                setAttributes({
                                    loopTemplatesContentLinksFontWeight: val,
                                })
                            }
                            letterSpacing={
                                loopTemplatesContentLinksLetterSpacing
                            }
                            onLetterSpacingChange={(val) =>
                                setAttributes({
                                    loopTemplatesContentLinksLetterSpacing: val,
                                })
                            }
                            lineHeight={loopTemplatesContentLinksLineHeight}
                            onLineHeightChange={(val) =>
                                setAttributes({
                                    loopTemplatesContentLinksLineHeight: val,
                                })
                            }
                            textShadowType={
                                loopTemplatesContentLinksTextShadowType
                            }
                            onTextShadowTypeChange={(val) =>
                                setAttributes({
                                    loopTemplatesContentLinksTextShadowType:
                                        val,
                                })
                            }
                            textShadowH={loopTemplatesContentLinksTextShadowH}
                            onTextShadowHChange={(val) =>
                                setAttributes({
                                    loopTemplatesContentLinksTextShadowH: val,
                                })
                            }
                            textShadowV={loopTemplatesContentLinksTextShadowV}
                            onTextShadowVChange={(val) =>
                                setAttributes({
                                    loopTemplatesContentLinksTextShadowV: val,
                                })
                            }
                            textShadowBlur={
                                loopTemplatesContentLinksTextShadowBlur
                            }
                            onTextShadowBlurChange={(val) =>
                                setAttributes({
                                    loopTemplatesContentLinksTextShadowBlur:
                                        val,
                                })
                            }
                            textShadowColor={
                                loopTemplatesContentLinksTextShadowColor
                            }
                            onTextShadowColorChange={(val) =>
                                setAttributes({
                                    loopTemplatesContentLinksTextShadowColor:
                                        val,
                                })
                            }
                        />
                    </PanelBody>
                </>
            )}
        </>
    );
}
