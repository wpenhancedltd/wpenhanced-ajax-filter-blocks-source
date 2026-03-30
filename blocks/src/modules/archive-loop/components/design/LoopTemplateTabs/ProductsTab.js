import { __ } from '@wordpress/i18n';
import { PanelBody, Tooltip } from '@wordpress/components';
import {
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';

import BoxShadow from '../../../../global/BoxShadow';
import IconSelector from '../../../../global/IconSelector';
import Font from '../../../../global/Font';
import blockJSON from '../../../block.json';
import ResetPanel from '../../../../global/ResetPanel';

export default function ProductsTab({ attributes, setAttributes }) {
    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;
    const {
        loopTemplates,
        loopTemplatesPostTitle,
        loopTemplatesEnablePrice,
        loopTemplatesEnableExcerpt,
        loopTemplatesCategories,
        loopTemplatesCategoriesCount,
        loopTemplatesTags,
        loopTemplatesEnableOverlay,
        loopTemplatesBoxShadowType,
        loopTemplatesBoxShadowH,
        loopTemplatesBoxShadowV,
        loopTemplatesBoxShadowBlur,
        loopTemplatesBoxShadowSpread,
        loopTemplatesBoxShadowColor,
        loopTemplatesBoxShadowPosition,
        loopTemplatesSaleBadgeColor,
        loopTemplatesRatingStarColor,
        loopTemplatesProductTitleFontStyles,
        loopTemplatesProductExcerptFontStyles,
        loopTemplatesProductExcerptTextAlign,
        loopTemplatesProductExcerptTextColor,
        loopTemplatesProductExcerptFontSize,
        loopTemplatesProductExcerptFontWeight,
        loopTemplatesProductExcerptLetterSpacing,
        loopTemplatesProductExcerptLineHeight,
        loopTemplatesProductExcerptTextShadowType,
        loopTemplatesProductExcerptTextShadowH,
        loopTemplatesProductExcerptTextShadowV,
        loopTemplatesProductExcerptTextShadowBlur,
        loopTemplatesProductExcerptTextShadowColor,
        loopTemplatesProductTitleTextAlign,
        loopTemplatesProductTitleTextColor,
        loopTemplatesProductTitleFontSize,
        loopTemplatesProductTitleFontWeight,
        loopTemplatesProductTitleLetterSpacing,
        loopTemplatesProductTitleLineHeight,
        loopTemplatesProductTitleTextShadowType,
        loopTemplatesProductTitleTextShadowH,
        loopTemplatesProductTitleTextShadowV,
        loopTemplatesProductTitleTextShadowBlur,
        loopTemplatesProductTitleTextShadowColor,
        loopTemplatesPriceFontStyles,
        loopTemplatesPriceTextAlign,
        loopTemplatesPriceTextColor,
        loopTemplatesPriceFontSize,
        loopTemplatesPriceFontWeight,
        loopTemplatesPriceLetterSpacing,
        loopTemplatesPriceLineHeight,
        loopTemplatesPriceTextShadowType,
        loopTemplatesPriceTextShadowH,
        loopTemplatesPriceTextShadowV,
        loopTemplatesPriceTextShadowBlur,
        loopTemplatesPriceTextShadowColor,
        loopTemplatesCategoryFontStyles,
        loopTemplatesCategoryTextAlign,
        loopTemplatesCategoryTextColor,
        loopTemplatesCategoryFontSize,
        loopTemplatesCategoryFontWeight,
        loopTemplatesCategoryLetterSpacing,
        loopTemplatesCategoryLineHeight,
        loopTemplatesCategoryTextShadowType,
        loopTemplatesCategoryTextShadowH,
        loopTemplatesCategoryTextShadowV,
        loopTemplatesCategoryTextShadowBlur,
        loopTemplatesCategoryTextShadowColor,
        loopTemplatesTagFontStyles,
        loopTemplatesTagTextAlign,
        loopTemplatesTagTextColor,
        loopTemplatesTagFontSize,
        loopTemplatesTagFontWeight,
        loopTemplatesTagLetterSpacing,
        loopTemplatesTagLineHeight,
        loopTemplatesTagTextShadowType,
        loopTemplatesTagTextShadowH,
        loopTemplatesTagTextShadowV,
        loopTemplatesTagTextShadowBlur,
        loopTemplatesTagTextShadowColor,
        loopTemplatesCategoryCountFontStyles,
        loopTemplatesCategoryCountTextColor,
        loopTemplatesCategoryCountFontSize,
        loopTemplatesCategoryCountFontWeight,
        loopTemplatesCategoryCountLetterSpacing,
        loopTemplatesCategoryCountLineHeight,
        loopTemplatesCategoryCountTextShadowType,
        loopTemplatesCategoryCountTextShadowH,
        loopTemplatesCategoryCountTextShadowV,
        loopTemplatesCategoryCountTextShadowBlur,
        loopTemplatesCategoryCountTextShadowColor,
        loopTemplatesShopOverlayColor,
        loopTemplatesOverlayIcon,
        loopTemplatesOverlayIconColor,
    } = attributes;

    const toggleloopTemplatesProductTitleFontStyles = (key) => {
        setAttributes({
            loopTemplatesProductTitleFontStyles: {
                ...loopTemplatesProductTitleFontStyles,
                [key]: !loopTemplatesProductTitleFontStyles?.[key],
            },
        });
    };

    const toggleloopTemplatesProductExcerptFontStyles = (key) => {
        setAttributes({
            loopTemplatesProductExcerptFontStyles: {
                ...loopTemplatesProductExcerptFontStyles,
                [key]: !loopTemplatesProductExcerptFontStyles?.[key],
            },
        });
    };

    const toggleloopTemplatesPriceFontStyles = (key) => {
        setAttributes({
            loopTemplatesPriceFontStyles: {
                ...loopTemplatesPriceFontStyles,
                [key]: !loopTemplatesPriceFontStyles?.[key],
            },
        });
    };

    const toggleloopTemplatesCategoryFontStyles = (key) => {
        setAttributes({
            loopTemplatesCategoryFontStyles: {
                ...loopTemplatesCategoryFontStyles,
                [key]: !loopTemplatesCategoryFontStyles?.[key],
            },
        });
    };

    const toggleloopTemplatesCategoryCountFontStyles = (key) => {
        setAttributes({
            loopTemplatesCategoryCountFontStyles: {
                ...loopTemplatesCategoryCountFontStyles,
                [key]: !loopTemplatesCategoryCountFontStyles?.[key],
            },
        });
    };

    const toggleloopTemplatesTagFontStyles = (key) => {
        setAttributes({
            loopTemplatesTagFontStyles: {
                ...loopTemplatesTagFontStyles,
                [key]: !loopTemplatesTagFontStyles?.[key],
            },
        });
    };

    const isDifferentFromDefault = () => {
        return (
            loopTemplatesProductTitleFontStyles.uppercase !==
                blockJSON.attributes.loopTemplatesProductTitleFontStyles.default
                    .uppercase ||
            loopTemplatesProductTitleFontStyles.italic !==
                blockJSON.attributes.loopTemplatesProductTitleFontStyles.default
                    .italic ||
            loopTemplatesProductTitleFontStyles.underline !==
                blockJSON.attributes.loopTemplatesProductTitleFontStyles.default
                    .underline ||
            loopTemplatesProductTitleFontStyles.capitalize !==
                blockJSON.attributes.loopTemplatesProductTitleFontStyles.default
                    .capitalize ||
            loopTemplatesProductTitleFontStyles.strikethrough !==
                blockJSON.attributes.loopTemplatesProductTitleFontStyles.default
                    .strikethrough ||
            loopTemplatesProductExcerptFontStyles.uppercase !==
                blockJSON.attributes.loopTemplatesProductExcerptFontStyles
                    .default.uppercase ||
            loopTemplatesProductExcerptFontStyles.italic !==
                blockJSON.attributes.loopTemplatesProductExcerptFontStyles
                    .default.italic ||
            loopTemplatesProductExcerptFontStyles.underline !==
                blockJSON.attributes.loopTemplatesProductExcerptFontStyles
                    .default.underline ||
            loopTemplatesProductExcerptFontStyles.capitalize !==
                blockJSON.attributes.loopTemplatesProductExcerptFontStyles
                    .default.capitalize ||
            loopTemplatesProductExcerptFontStyles.strikethrough !==
                blockJSON.attributes.loopTemplatesProductExcerptFontStyles
                    .default.strikethrough ||
            loopTemplatesPriceFontStyles.uppercase !==
                blockJSON.attributes.loopTemplatesPriceFontStyles.default
                    .uppercase ||
            loopTemplatesPriceFontStyles.italic !==
                blockJSON.attributes.loopTemplatesPriceFontStyles.default
                    .italic ||
            loopTemplatesPriceFontStyles.underline !==
                blockJSON.attributes.loopTemplatesPriceFontStyles.default
                    .underline ||
            loopTemplatesPriceFontStyles.capitalize !==
                blockJSON.attributes.loopTemplatesPriceFontStyles.default
                    .capitalize ||
            loopTemplatesPriceFontStyles.strikethrough !==
                blockJSON.attributes.loopTemplatesPriceFontStyles.default
                    .strikethrough ||
            loopTemplatesCategoryFontStyles.uppercase !==
                blockJSON.attributes.loopTemplatesCategoryFontStyles.default
                    .uppercase ||
            loopTemplatesCategoryFontStyles.italic !==
                blockJSON.attributes.loopTemplatesCategoryFontStyles.default
                    .italic ||
            loopTemplatesCategoryFontStyles.underline !==
                blockJSON.attributes.loopTemplatesCategoryFontStyles.default
                    .underline ||
            loopTemplatesCategoryFontStyles.capitalize !==
                blockJSON.attributes.loopTemplatesCategoryFontStyles.default
                    .capitalize ||
            loopTemplatesCategoryFontStyles.strikethrough !==
                blockJSON.attributes.loopTemplatesCategoryFontStyles.default
                    .strikethrough ||
            loopTemplatesCategoryCountFontStyles.uppercase !==
                blockJSON.attributes.loopTemplatesCategoryCountFontStyles
                    .default.uppercase ||
            loopTemplatesCategoryCountFontStyles.italic !==
                blockJSON.attributes.loopTemplatesCategoryCountFontStyles
                    .default.italic ||
            loopTemplatesCategoryCountFontStyles.underline !==
                blockJSON.attributes.loopTemplatesCategoryCountFontStyles
                    .default.underline ||
            loopTemplatesCategoryCountFontStyles.capitalize !==
                blockJSON.attributes.loopTemplatesCategoryCountFontStyles
                    .default.capitalize ||
            loopTemplatesCategoryCountFontStyles.strikethrough !==
                blockJSON.attributes.loopTemplatesCategoryCountFontStyles
                    .default.strikethrough ||
            loopTemplatesBoxShadowType !==
                blockJSON.attributes.loopTemplatesBoxShadowType.default ||
            loopTemplatesBoxShadowH !==
                blockJSON.attributes.loopTemplatesBoxShadowH.default ||
            loopTemplatesBoxShadowV !==
                blockJSON.attributes.loopTemplatesBoxShadowV.default ||
            loopTemplatesBoxShadowBlur !==
                blockJSON.attributes.loopTemplatesBoxShadowBlur.default ||
            loopTemplatesBoxShadowSpread !==
                blockJSON.attributes.loopTemplatesBoxShadowSpread.default ||
            loopTemplatesBoxShadowColor !==
                blockJSON.attributes.loopTemplatesBoxShadowColor.default ||
            loopTemplatesBoxShadowPosition !==
                blockJSON.attributes.loopTemplatesBoxShadowPosition.default ||
            loopTemplatesSaleBadgeColor !==
                blockJSON.attributes.loopTemplatesSaleBadgeColor.default ||
            loopTemplatesRatingStarColor !==
                blockJSON.attributes.loopTemplatesRatingStarColor.default ||
            loopTemplatesProductExcerptTextAlign !==
                blockJSON.attributes.loopTemplatesProductExcerptTextAlign
                    .default ||
            loopTemplatesProductExcerptTextColor !==
                blockJSON.attributes.loopTemplatesProductExcerptTextColor
                    .default ||
            loopTemplatesProductExcerptFontSize !==
                blockJSON.attributes.loopTemplatesProductExcerptFontSize
                    .default ||
            loopTemplatesProductExcerptFontWeight !==
                blockJSON.attributes.loopTemplatesProductExcerptFontWeight
                    .default ||
            loopTemplatesProductExcerptLetterSpacing !==
                blockJSON.attributes.loopTemplatesProductExcerptLetterSpacing
                    .default ||
            loopTemplatesProductExcerptLineHeight !==
                blockJSON.attributes.loopTemplatesProductExcerptLineHeight
                    .default ||
            loopTemplatesProductExcerptTextShadowType !==
                blockJSON.attributes.loopTemplatesProductExcerptTextShadowType
                    .default ||
            loopTemplatesProductExcerptTextShadowH !==
                blockJSON.attributes.loopTemplatesProductExcerptTextShadowH
                    .default ||
            loopTemplatesProductExcerptTextShadowV !==
                blockJSON.attributes.loopTemplatesProductExcerptTextShadowV
                    .default ||
            loopTemplatesProductExcerptTextShadowBlur !==
                blockJSON.attributes.loopTemplatesProductExcerptTextShadowBlur
                    .default ||
            loopTemplatesProductExcerptTextShadowColor !==
                blockJSON.attributes.loopTemplatesProductExcerptTextShadowColor
                    .default ||
            loopTemplatesProductTitleTextAlign !==
                blockJSON.attributes.loopTemplatesProductTitleTextAlign
                    .default ||
            loopTemplatesProductTitleTextColor !==
                blockJSON.attributes.loopTemplatesProductTitleTextColor
                    .default ||
            loopTemplatesProductTitleFontSize !==
                blockJSON.attributes.loopTemplatesProductTitleFontSize
                    .default ||
            loopTemplatesProductTitleFontWeight !==
                blockJSON.attributes.loopTemplatesProductTitleFontWeight
                    .default ||
            loopTemplatesProductTitleLetterSpacing !==
                blockJSON.attributes.loopTemplatesProductTitleLetterSpacing
                    .default ||
            loopTemplatesProductTitleLineHeight !==
                blockJSON.attributes.loopTemplatesProductTitleLineHeight
                    .default ||
            loopTemplatesProductTitleTextShadowType !==
                blockJSON.attributes.loopTemplatesProductTitleTextShadowType
                    .default ||
            loopTemplatesProductTitleTextShadowH !==
                blockJSON.attributes.loopTemplatesProductTitleTextShadowH
                    .default ||
            loopTemplatesProductTitleTextShadowV !==
                blockJSON.attributes.loopTemplatesProductTitleTextShadowV
                    .default ||
            loopTemplatesProductTitleTextShadowBlur !==
                blockJSON.attributes.loopTemplatesProductTitleTextShadowBlur
                    .default ||
            loopTemplatesProductTitleTextShadowColor !==
                blockJSON.attributes.loopTemplatesProductTitleTextShadowColor
                    .default ||
            loopTemplatesPriceTextAlign !==
                blockJSON.attributes.loopTemplatesPriceTextAlign.default ||
            loopTemplatesPriceTextColor !==
                blockJSON.attributes.loopTemplatesPriceTextColor.default ||
            loopTemplatesPriceFontSize !==
                blockJSON.attributes.loopTemplatesPriceFontSize.default ||
            loopTemplatesPriceFontWeight !==
                blockJSON.attributes.loopTemplatesPriceFontWeight.default ||
            loopTemplatesPriceLetterSpacing !==
                blockJSON.attributes.loopTemplatesPriceLetterSpacing.default ||
            loopTemplatesPriceLineHeight !==
                blockJSON.attributes.loopTemplatesPriceLineHeight.default ||
            loopTemplatesPriceTextShadowType !==
                blockJSON.attributes.loopTemplatesPriceTextShadowType.default ||
            loopTemplatesPriceTextShadowH !==
                blockJSON.attributes.loopTemplatesPriceTextShadowH.default ||
            loopTemplatesPriceTextShadowV !==
                blockJSON.attributes.loopTemplatesPriceTextShadowV.default ||
            loopTemplatesPriceTextShadowBlur !==
                blockJSON.attributes.loopTemplatesPriceTextShadowBlur.default ||
            loopTemplatesPriceTextShadowColor !==
                blockJSON.attributes.loopTemplatesPriceTextShadowColor
                    .default ||
            loopTemplatesCategoryTextAlign !==
                blockJSON.attributes.loopTemplatesCategoryTextAlign.default ||
            loopTemplatesCategoryTextColor !==
                blockJSON.attributes.loopTemplatesCategoryTextColor.default ||
            loopTemplatesCategoryFontSize !==
                blockJSON.attributes.loopTemplatesCategoryFontSize.default ||
            loopTemplatesCategoryFontWeight !==
                blockJSON.attributes.loopTemplatesCategoryFontWeight.default ||
            loopTemplatesCategoryLetterSpacing !==
                blockJSON.attributes.loopTemplatesCategoryLetterSpacing
                    .default ||
            loopTemplatesCategoryLineHeight !==
                blockJSON.attributes.loopTemplatesCategoryLineHeight.default ||
            loopTemplatesCategoryTextShadowType !==
                blockJSON.attributes.loopTemplatesCategoryTextShadowType
                    .default ||
            loopTemplatesCategoryTextShadowH !==
                blockJSON.attributes.loopTemplatesCategoryTextShadowH.default ||
            loopTemplatesCategoryTextShadowV !==
                blockJSON.attributes.loopTemplatesCategoryTextShadowV.default ||
            loopTemplatesCategoryTextShadowBlur !==
                blockJSON.attributes.loopTemplatesCategoryTextShadowBlur
                    .default ||
            loopTemplatesCategoryTextShadowColor !==
                blockJSON.attributes.loopTemplatesCategoryTextShadowColor
                .default ||
            loopTemplatesTagFontStyles.uppercase !==
                blockJSON.attributes.loopTemplatesTagFontStyles.default
                    .uppercase ||
            loopTemplatesTagFontStyles.italic !==
                blockJSON.attributes.loopTemplatesTagFontStyles.default
                    .italic ||
            loopTemplatesTagFontStyles.underline !==
                blockJSON.attributes.loopTemplatesTagFontStyles.default
                    .underline ||
            loopTemplatesTagFontStyles.capitalize !==
                blockJSON.attributes.loopTemplatesTagFontStyles.default
                    .capitalize ||
            loopTemplatesTagFontStyles.strikethrough !==
                blockJSON.attributes.loopTemplatesTagFontStyles.default
                    .strikethrough ||
            loopTemplatesTagTextAlign !==
                blockJSON.attributes.loopTemplatesTagTextAlign.default ||
            loopTemplatesTagTextColor !==
                blockJSON.attributes.loopTemplatesTagTextColor.default ||
            loopTemplatesTagFontSize !==
                blockJSON.attributes.loopTemplatesTagFontSize.default ||
            loopTemplatesTagFontWeight !==
                blockJSON.attributes.loopTemplatesTagFontWeight.default ||
            loopTemplatesTagLetterSpacing !==
                blockJSON.attributes.loopTemplatesTagLetterSpacing.default ||
            loopTemplatesTagLineHeight !==
                blockJSON.attributes.loopTemplatesTagLineHeight.default ||
            loopTemplatesTagTextShadowType !==
                blockJSON.attributes.loopTemplatesTagTextShadowType.default ||
            loopTemplatesTagTextShadowH !==
                blockJSON.attributes.loopTemplatesTagTextShadowH.default ||
            loopTemplatesTagTextShadowV !==
                blockJSON.attributes.loopTemplatesTagTextShadowV.default ||
            loopTemplatesTagTextShadowBlur !==
                blockJSON.attributes.loopTemplatesTagTextShadowBlur.default ||
            loopTemplatesTagTextShadowColor !==
                blockJSON.attributes.loopTemplatesTagTextShadowColor.default ||
            loopTemplatesCategoryCountTextColor !==
                blockJSON.attributes.loopTemplatesCategoryCountTextColor
                    .default ||
            loopTemplatesCategoryCountFontSize !==
                blockJSON.attributes.loopTemplatesCategoryCountFontSize
                    .default ||
            loopTemplatesCategoryCountFontWeight !==
                blockJSON.attributes.loopTemplatesCategoryCountFontWeight
                    .default ||
            loopTemplatesCategoryCountLetterSpacing !==
                blockJSON.attributes.loopTemplatesCategoryCountLetterSpacing
                    .default ||
            loopTemplatesCategoryCountLineHeight !==
                blockJSON.attributes.loopTemplatesCategoryCountLineHeight
                    .default ||
            loopTemplatesCategoryCountTextShadowType !==
                blockJSON.attributes.loopTemplatesCategoryCountTextShadowType
                    .default ||
            loopTemplatesCategoryCountTextShadowH !==
                blockJSON.attributes.loopTemplatesCategoryCountTextShadowH
                    .default ||
            loopTemplatesCategoryCountTextShadowV !==
                blockJSON.attributes.loopTemplatesCategoryCountTextShadowV
                    .default ||
            loopTemplatesCategoryCountTextShadowBlur !==
                blockJSON.attributes.loopTemplatesCategoryCountTextShadowBlur
                    .default ||
            loopTemplatesCategoryCountTextShadowColor !==
                blockJSON.attributes.loopTemplatesCategoryCountTextShadowColor
                    .default ||
            loopTemplatesShopOverlayColor !==
                blockJSON.attributes.loopTemplatesShopOverlayColor.default ||
            JSON.stringify(loopTemplatesOverlayIcon) !== JSON.stringify(blockJSON.attributes.loopTemplatesOverlayIcon.default) ||
            loopTemplatesOverlayIconColor !==
                blockJSON.attributes.loopTemplatesOverlayIconColor.default
        );
    };

    const resetSettings = () => {
        setAttributes({
            loopTemplatesBoxShadowType:
                blockJSON.attributes.loopTemplatesBoxShadowType.default,
            loopTemplatesBoxShadowH:
                blockJSON.attributes.loopTemplatesBoxShadowH.default,
            loopTemplatesBoxShadowV:
                blockJSON.attributes.loopTemplatesBoxShadowV.default,
            loopTemplatesBoxShadowBlur:
                blockJSON.attributes.loopTemplatesBoxShadowBlur.default,
            loopTemplatesBoxShadowSpread:
                blockJSON.attributes.loopTemplatesBoxShadowSpread.default,
            loopTemplatesBoxShadowColor:
                blockJSON.attributes.loopTemplatesBoxShadowColor.default,
            loopTemplatesBoxShadowPosition:
                blockJSON.attributes.loopTemplatesBoxShadowPosition.default,
            loopTemplatesSaleBadgeColor:
                blockJSON.attributes.loopTemplatesSaleBadgeColor.default,
            loopTemplatesRatingStarColor:
                blockJSON.attributes.loopTemplatesRatingStarColor.default,
            loopTemplatesProductTitleFontStyles:
                blockJSON.attributes.loopTemplatesProductTitleFontStyles
                    .default,
            loopTemplatesProductExcerptFontStyles:
                blockJSON.attributes.loopTemplatesProductExcerptFontStyles
                    .default,
            loopTemplatesProductExcerptTextAlign:
                blockJSON.attributes.loopTemplatesProductExcerptTextAlign
                    .default,
            loopTemplatesProductExcerptTextColor:
                blockJSON.attributes.loopTemplatesProductExcerptTextColor
                    .default,
            loopTemplatesProductExcerptFontSize:
                blockJSON.attributes.loopTemplatesProductExcerptFontSize
                    .default,
            loopTemplatesProductExcerptFontWeight:
                blockJSON.attributes.loopTemplatesProductExcerptFontWeight
                    .default,
            loopTemplatesProductExcerptLetterSpacing:
                blockJSON.attributes.loopTemplatesProductExcerptLetterSpacing
                    .default,
            loopTemplatesProductExcerptLineHeight:
                blockJSON.attributes.loopTemplatesProductExcerptLineHeight
                    .default,
            loopTemplatesProductExcerptTextShadowType:
                blockJSON.attributes.loopTemplatesProductExcerptTextShadowType
                    .default,
            loopTemplatesProductExcerptTextShadowH:
                blockJSON.attributes.loopTemplatesProductExcerptTextShadowH
                    .default,
            loopTemplatesProductExcerptTextShadowV:
                blockJSON.attributes.loopTemplatesProductExcerptTextShadowV
                    .default,
            loopTemplatesProductExcerptTextShadowBlur:
                blockJSON.attributes.loopTemplatesProductExcerptTextShadowBlur
                    .default,
            loopTemplatesProductExcerptTextShadowColor:
                blockJSON.attributes.loopTemplatesProductExcerptTextShadowColor
                    .default,
            loopTemplatesProductTitleTextAlign:
                blockJSON.attributes.loopTemplatesProductTitleTextAlign.default,
            loopTemplatesProductTitleTextColor:
                blockJSON.attributes.loopTemplatesProductTitleTextColor.default,
            loopTemplatesProductTitleFontSize:
                blockJSON.attributes.loopTemplatesProductTitleFontSize.default,
            loopTemplatesProductTitleFontWeight:
                blockJSON.attributes.loopTemplatesProductTitleFontWeight
                    .default,
            loopTemplatesProductTitleLetterSpacing:
                blockJSON.attributes.loopTemplatesProductTitleLetterSpacing
                    .default,
            loopTemplatesProductTitleLineHeight:
                blockJSON.attributes.loopTemplatesProductTitleLineHeight
                    .default,
            loopTemplatesProductTitleTextShadowType:
                blockJSON.attributes.loopTemplatesProductTitleTextShadowType
                    .default,
            loopTemplatesProductTitleTextShadowH:
                blockJSON.attributes.loopTemplatesProductTitleTextShadowH
                    .default,
            loopTemplatesProductTitleTextShadowV:
                blockJSON.attributes.loopTemplatesProductTitleTextShadowV
                    .default,
            loopTemplatesProductTitleTextShadowBlur:
                blockJSON.attributes.loopTemplatesProductTitleTextShadowBlur
                    .default,
            loopTemplatesProductTitleTextShadowColor:
                blockJSON.attributes.loopTemplatesProductTitleTextShadowColor
                    .default,
            loopTemplatesPriceFontStyles:
                blockJSON.attributes.loopTemplatesPriceFontStyles.default,
            loopTemplatesPriceTextAlign:
                blockJSON.attributes.loopTemplatesPriceTextAlign.default,
            loopTemplatesPriceTextColor:
                blockJSON.attributes.loopTemplatesPriceTextColor.default,
            loopTemplatesPriceFontSize:
                blockJSON.attributes.loopTemplatesPriceFontSize.default,
            loopTemplatesPriceFontWeight:
                blockJSON.attributes.loopTemplatesPriceFontWeight.default,
            loopTemplatesPriceLetterSpacing:
                blockJSON.attributes.loopTemplatesPriceLetterSpacing.default,
            loopTemplatesPriceLineHeight:
                blockJSON.attributes.loopTemplatesPriceLineHeight.default,
            loopTemplatesPriceTextShadowType:
                blockJSON.attributes.loopTemplatesPriceTextShadowType.default,
            loopTemplatesPriceTextShadowH:
                blockJSON.attributes.loopTemplatesPriceTextShadowH.default,
            loopTemplatesPriceTextShadowV:
                blockJSON.attributes.loopTemplatesPriceTextShadowV.default,
            loopTemplatesPriceTextShadowBlur:
                blockJSON.attributes.loopTemplatesPriceTextShadowBlur.default,
            loopTemplatesPriceTextShadowColor:
                blockJSON.attributes.loopTemplatesPriceTextShadowColor.default,
            loopTemplatesCategoryFontStyles:
                blockJSON.attributes.loopTemplatesCategoryFontStyles.default,
            loopTemplatesCategoryTextAlign:
                blockJSON.attributes.loopTemplatesCategoryTextAlign.default,
            loopTemplatesCategoryTextColor:
                blockJSON.attributes.loopTemplatesCategoryTextColor.default,
            loopTemplatesCategoryFontSize:
                blockJSON.attributes.loopTemplatesCategoryFontSize.default,
            loopTemplatesCategoryFontWeight:
                blockJSON.attributes.loopTemplatesCategoryFontWeight.default,
            loopTemplatesCategoryLetterSpacing:
                blockJSON.attributes.loopTemplatesCategoryLetterSpacing.default,
            loopTemplatesCategoryLineHeight:
                blockJSON.attributes.loopTemplatesCategoryLineHeight.default,
            loopTemplatesCategoryTextShadowType:
                blockJSON.attributes.loopTemplatesCategoryTextShadowType
                    .default,
            loopTemplatesCategoryTextShadowH:
                blockJSON.attributes.loopTemplatesCategoryTextShadowH.default,
            loopTemplatesCategoryTextShadowV:
                blockJSON.attributes.loopTemplatesCategoryTextShadowV.default,
            loopTemplatesCategoryTextShadowBlur:
                blockJSON.attributes.loopTemplatesCategoryTextShadowBlur
                    .default,
            loopTemplatesCategoryTextShadowColor:
                blockJSON.attributes.loopTemplatesCategoryTextShadowColor
                    .default,
            // Product Tag defaults
            loopTemplatesTagFontStyles:
                blockJSON.attributes.loopTemplatesTagFontStyles?.default,
            loopTemplatesTagTextAlign:
                blockJSON.attributes.loopTemplatesTagTextAlign?.default,
            loopTemplatesTagTextColor:
                blockJSON.attributes.loopTemplatesTagTextColor?.default,
            loopTemplatesTagFontSize:
                blockJSON.attributes.loopTemplatesTagFontSize?.default,
            loopTemplatesTagFontWeight:
                blockJSON.attributes.loopTemplatesTagFontWeight?.default,
            loopTemplatesTagLetterSpacing:
                blockJSON.attributes.loopTemplatesTagLetterSpacing?.default,
            loopTemplatesTagLineHeight:
                blockJSON.attributes.loopTemplatesTagLineHeight?.default,
            loopTemplatesTagTextShadowType:
                blockJSON.attributes.loopTemplatesTagTextShadowType?.default,
            loopTemplatesTagTextShadowH:
                blockJSON.attributes.loopTemplatesTagTextShadowH?.default,
            loopTemplatesTagTextShadowV:
                blockJSON.attributes.loopTemplatesTagTextShadowV?.default,
            loopTemplatesTagTextShadowBlur:
                blockJSON.attributes.loopTemplatesTagTextShadowBlur?.default,
            loopTemplatesTagTextShadowColor:
                blockJSON.attributes.loopTemplatesTagTextShadowColor?.default,
            loopTemplatesCategoryCountFontStyles:
                blockJSON.attributes.loopTemplatesCategoryCountFontStyles
                    .default,
            loopTemplatesCategoryCountTextColor:
                blockJSON.attributes.loopTemplatesCategoryCountTextColor
                    .default,
            loopTemplatesCategoryCountFontSize:
                blockJSON.attributes.loopTemplatesCategoryCountFontSize.default,
            loopTemplatesCategoryCountFontWeight:
                blockJSON.attributes.loopTemplatesCategoryCountFontWeight
                    .default,
            loopTemplatesCategoryCountLetterSpacing:
                blockJSON.attributes.loopTemplatesCategoryCountLetterSpacing
                    .default,
            loopTemplatesCategoryCountLineHeight:
                blockJSON.attributes.loopTemplatesCategoryCountLineHeight
                    .default,
            loopTemplatesCategoryCountTextShadowType:
                blockJSON.attributes.loopTemplatesCategoryCountTextShadowType
                    .default,
            loopTemplatesCategoryCountTextShadowH:
                blockJSON.attributes.loopTemplatesCategoryCountTextShadowH
                    .default,
            loopTemplatesCategoryCountTextShadowV:
                blockJSON.attributes.loopTemplatesCategoryCountTextShadowV
                    .default,
            loopTemplatesCategoryCountTextShadowBlur:
                blockJSON.attributes.loopTemplatesCategoryCountTextShadowBlur
                    .default,
            loopTemplatesCategoryCountTextShadowColor:
                blockJSON.attributes.loopTemplatesCategoryCountTextShadowColor
                    .default,
            loopTemplatesOverlayIcon:
                blockJSON.attributes.loopTemplatesOverlayIcon.default,
            loopTemplatesOverlayIconColor:
                blockJSON.attributes.loopTemplatesOverlayIconColor.default,
            loopTemplatesShopOverlayColor:
                blockJSON.attributes.loopTemplatesShopOverlayColor.default,
        });
    };
    return (
        <>
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            {loopTemplates === 'product-default' && (
                <>
                    <PanelCGS
                        title={__('Product Colors', 'divi-ajax-filter')}
                        settings={[
                            {
                                colorValue: loopTemplatesSaleBadgeColor,
                                onColorChange: (val) =>
                                    setAttributes({
                                        loopTemplatesSaleBadgeColor: val,
                                    }),
                                label: __(
                                    'Sale Badge Color',
                                    'divi-ajax-filter'
                                ),
                            },
                            {
                                colorValue: loopTemplatesRatingStarColor,
                                onColorChange: (val) =>
                                    setAttributes({
                                        loopTemplatesRatingStarColor: val,
                                    }),
                                label: __(
                                    'Rating Stars Color',
                                    'divi-ajax-filter'
                                ),
                            },
                        ]}
                        colorSettings={[
                            {
                                value: loopTemplatesSaleBadgeColor,
                                onChange: (val) =>
                                    setAttributes({
                                        loopTemplatesSaleBadgeColor: val,
                                    }),
                                label: __(
                                    'Sale Badge Color',
                                    'divi-ajax-filter'
                                ),
                            },
                            {
                                value: loopTemplatesRatingStarColor,
                                onChange: (val) =>
                                    setAttributes({
                                        loopTemplatesRatingStarColor: val,
                                    }),
                                label: __(
                                    'Rating Stars Color',
                                    'divi-ajax-filter'
                                ),
                            },
                        ]}
                    />

                    <PanelBody
                        title={__('Box Shadow', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <BoxShadow
                            shadowType={loopTemplatesBoxShadowType}
                            setShadowType={(val) =>
                                setAttributes({
                                    loopTemplatesBoxShadowType: val,
                                })
                            }
                            shadowH={loopTemplatesBoxShadowH}
                            setShadowH={(val) =>
                                setAttributes({ loopTemplatesBoxShadowH: val })
                            }
                            shadowV={loopTemplatesBoxShadowV}
                            setShadowV={(val) =>
                                setAttributes({ loopTemplatesBoxShadowV: val })
                            }
                            shadowBlur={loopTemplatesBoxShadowBlur}
                            setShadowBlur={(val) =>
                                setAttributes({
                                    loopTemplatesBoxShadowBlur: val,
                                })
                            }
                            shadowSpread={loopTemplatesBoxShadowSpread}
                            setShadowSpread={(val) =>
                                setAttributes({
                                    loopTemplatesBoxShadowSpread: val,
                                })
                            }
                            shadowColor={loopTemplatesBoxShadowColor}
                            setShadowColor={(val) =>
                                setAttributes({
                                    loopTemplatesBoxShadowColor: val,
                                })
                            }
                            shadowPosition={loopTemplatesBoxShadowPosition}
                            setShadowPosition={(val) =>
                                setAttributes({
                                    loopTemplatesBoxShadowPosition: val,
                                })
                            }
                        />
                    </PanelBody>

                    {loopTemplatesPostTitle && (
                        <PanelBody
                            title={__('Product Title Font', 'divi-ajax-filter')}
                            initialOpen={false}
                        >
                            <Font
                                fontStyles={loopTemplatesProductTitleFontStyles}
                                toggleStyle={
                                    toggleloopTemplatesProductTitleFontStyles
                                }
                                fontTextAlign={
                                    loopTemplatesProductTitleTextAlign
                                }
                                onTextAlignChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductTitleTextAlign: val,
                                    })
                                }
                                textColor={loopTemplatesProductTitleTextColor}
                                onTextColorChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductTitleTextColor: val,
                                    })
                                }
                                fontSize={loopTemplatesProductTitleFontSize}
                                onFontSizeChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductTitleFontSize: val,
                                    })
                                }
                                fontWeight={loopTemplatesProductTitleFontWeight}
                                onFontWeightChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductTitleFontWeight:
                                            val,
                                    })
                                }
                                letterSpacing={
                                    loopTemplatesProductTitleLetterSpacing
                                }
                                onLetterSpacingChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductTitleLetterSpacing:
                                            val,
                                    })
                                }
                                lineHeight={loopTemplatesProductTitleLineHeight}
                                onLineHeightChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductTitleLineHeight:
                                            val,
                                    })
                                }
                                textShadowType={
                                    loopTemplatesProductTitleTextShadowType
                                }
                                onTextShadowTypeChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductTitleTextShadowType:
                                            val,
                                    })
                                }
                                textShadowH={
                                    loopTemplatesProductTitleTextShadowH
                                }
                                onTextShadowHChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductTitleTextShadowH:
                                            val,
                                    })
                                }
                                textShadowV={
                                    loopTemplatesProductTitleTextShadowV
                                }
                                onTextShadowVChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductTitleTextShadowV:
                                            val,
                                    })
                                }
                                textShadowBlur={
                                    loopTemplatesProductTitleTextShadowBlur
                                }
                                onTextShadowBlurChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductTitleTextShadowBlur:
                                            val,
                                    })
                                }
                                textShadowColor={
                                    loopTemplatesProductTitleTextShadowColor
                                }
                                onTextShadowColorChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductTitleTextShadowColor:
                                            val,
                                    })
                                }
                            />
                        </PanelBody>
                    )}

                    {loopTemplatesEnableExcerpt && (
                        <PanelBody
                            title={__(
                                'Product Excerpt Font',
                                'divi-ajax-filter'
                            )}
                            initialOpen={false}
                        >
                            <Font
                                fontStyles={
                                    loopTemplatesProductExcerptFontStyles
                                }
                                toggleStyle={
                                    toggleloopTemplatesProductExcerptFontStyles
                                }
                                fontTextAlign={
                                    loopTemplatesProductExcerptTextAlign
                                }
                                onTextAlignChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductExcerptTextAlign:
                                            val,
                                    })
                                }
                                textColor={loopTemplatesProductExcerptTextColor}
                                onTextColorChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductExcerptTextColor:
                                            val,
                                    })
                                }
                                fontSize={loopTemplatesProductExcerptFontSize}
                                onFontSizeChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductExcerptFontSize:
                                            val,
                                    })
                                }
                                fontWeight={
                                    loopTemplatesProductExcerptFontWeight
                                }
                                onFontWeightChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductExcerptFontWeight:
                                            val,
                                    })
                                }
                                letterSpacing={
                                    loopTemplatesProductExcerptLetterSpacing
                                }
                                onLetterSpacingChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductExcerptLetterSpacing:
                                            val,
                                    })
                                }
                                lineHeight={
                                    loopTemplatesProductExcerptLineHeight
                                }
                                onLineHeightChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductExcerptLineHeight:
                                            val,
                                    })
                                }
                                textShadowType={
                                    loopTemplatesProductExcerptTextShadowType
                                }
                                onTextShadowTypeChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductExcerptTextShadowType:
                                            val,
                                    })
                                }
                                textShadowH={
                                    loopTemplatesProductExcerptTextShadowH
                                }
                                onTextShadowHChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductExcerptTextShadowH:
                                            val,
                                    })
                                }
                                textShadowV={
                                    loopTemplatesProductExcerptTextShadowV
                                }
                                onTextShadowVChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductExcerptTextShadowV:
                                            val,
                                    })
                                }
                                textShadowBlur={
                                    loopTemplatesProductExcerptTextShadowBlur
                                }
                                onTextShadowBlurChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductExcerptTextShadowBlur:
                                            val,
                                    })
                                }
                                textShadowColor={
                                    loopTemplatesProductExcerptTextShadowColor
                                }
                                onTextShadowColorChange={(val) =>
                                    setAttributes({
                                        loopTemplatesProductExcerptTextShadowColor:
                                            val,
                                    })
                                }
                            />
                        </PanelBody>
                    )}

                    {loopTemplatesEnablePrice && (
                        <PanelBody
                            title={__('Product Price Font', 'divi-ajax-filter')}
                            initialOpen={false}
                        >
                            <Font
                                fontStyles={loopTemplatesPriceFontStyles}
                                toggleStyle={toggleloopTemplatesPriceFontStyles}
                                fontTextAlign={loopTemplatesPriceTextAlign}
                                onTextAlignChange={(val) =>
                                    setAttributes({
                                        loopTemplatesPriceTextAlign: val,
                                    })
                                }
                                textColor={loopTemplatesPriceTextColor}
                                onTextColorChange={(val) =>
                                    setAttributes({
                                        loopTemplatesPriceTextColor: val,
                                    })
                                }
                                fontSize={loopTemplatesPriceFontSize}
                                onFontSizeChange={(val) =>
                                    setAttributes({
                                        loopTemplatesPriceFontSize: val,
                                    })
                                }
                                fontWeight={loopTemplatesPriceFontWeight}
                                onFontWeightChange={(val) =>
                                    setAttributes({
                                        loopTemplatesPriceFontWeight: val,
                                    })
                                }
                                letterSpacing={loopTemplatesPriceLetterSpacing}
                                onLetterSpacingChange={(val) =>
                                    setAttributes({
                                        loopTemplatesPriceLetterSpacing: val,
                                    })
                                }
                                lineHeight={loopTemplatesPriceLineHeight}
                                onLineHeightChange={(val) =>
                                    setAttributes({
                                        loopTemplatesPriceLineHeight: val,
                                    })
                                }
                                textShadowType={
                                    loopTemplatesPriceTextShadowType
                                }
                                onTextShadowTypeChange={(val) =>
                                    setAttributes({
                                        loopTemplatesPriceTextShadowType: val,
                                    })
                                }
                                textShadowH={loopTemplatesPriceTextShadowH}
                                onTextShadowHChange={(val) =>
                                    setAttributes({
                                        loopTemplatesPriceTextShadowH: val,
                                    })
                                }
                                textShadowV={loopTemplatesPriceTextShadowV}
                                onTextShadowVChange={(val) =>
                                    setAttributes({
                                        loopTemplatesPriceTextShadowV: val,
                                    })
                                }
                                textShadowBlur={
                                    loopTemplatesPriceTextShadowBlur
                                }
                                onTextShadowBlurChange={(val) =>
                                    setAttributes({
                                        loopTemplatesPriceTextShadowBlur: val,
                                    })
                                }
                                textShadowColor={
                                    loopTemplatesPriceTextShadowColor
                                }
                                onTextShadowColorChange={(val) =>
                                    setAttributes({
                                        loopTemplatesPriceTextShadowColor: val,
                                    })
                                }
                            />
                        </PanelBody>
                    )}

                    {loopTemplatesCategories && (
                        <PanelBody
                            title={__(
                                'Product Category Font',
                                'divi-ajax-filter'
                            )}
                            initialOpen={false}
                        >
                            <Font
                                fontStyles={loopTemplatesCategoryFontStyles}
                                toggleStyle={
                                    toggleloopTemplatesCategoryFontStyles
                                }
                                fontTextAlign={loopTemplatesCategoryTextAlign}
                                onTextAlignChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryTextAlign: val,
                                    })
                                }
                                textColor={loopTemplatesCategoryTextColor}
                                onTextColorChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryTextColor: val,
                                    })
                                }
                                fontSize={loopTemplatesCategoryFontSize}
                                onFontSizeChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryFontSize: val,
                                    })
                                }
                                fontWeight={loopTemplatesCategoryFontWeight}
                                onFontWeightChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryFontWeight: val,
                                    })
                                }
                                letterSpacing={
                                    loopTemplatesCategoryLetterSpacing
                                }
                                onLetterSpacingChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryLetterSpacing: val,
                                    })
                                }
                                lineHeight={loopTemplatesCategoryLineHeight}
                                onLineHeightChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryLineHeight: val,
                                    })
                                }
                                textShadowType={
                                    loopTemplatesCategoryTextShadowType
                                }
                                onTextShadowTypeChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryTextShadowType:
                                            val,
                                    })
                                }
                                textShadowH={loopTemplatesCategoryTextShadowH}
                                onTextShadowHChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryTextShadowH: val,
                                    })
                                }
                                textShadowV={loopTemplatesCategoryTextShadowV}
                                onTextShadowVChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryTextShadowV: val,
                                    })
                                }
                                textShadowBlur={
                                    loopTemplatesCategoryTextShadowBlur
                                }
                                onTextShadowBlurChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryTextShadowBlur:
                                            val,
                                    })
                                }
                                textShadowColor={
                                    loopTemplatesCategoryTextShadowColor
                                }
                                onTextShadowColorChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryTextShadowColor:
                                            val,
                                    })
                                }
                            />
                        </PanelBody>
                    )}

                    {loopTemplatesCategoriesCount && (
                        <PanelBody
                            title={__(
                                'Product Category Count Font',
                                'divi-ajax-filter'
                            )}
                            initialOpen={false}
                        >
                            <Font
                                fontStyles={
                                    loopTemplatesCategoryCountFontStyles
                                }
                                toggleStyle={
                                    toggleloopTemplatesCategoryCountFontStyles
                                }
                                textColor={loopTemplatesCategoryCountTextColor}
                                onTextColorChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryCountTextColor:
                                            val,
                                    })
                                }
                                fontSize={loopTemplatesCategoryCountFontSize}
                                onFontSizeChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryCountFontSize: val,
                                    })
                                }
                                fontWeight={
                                    loopTemplatesCategoryCountFontWeight
                                }
                                onFontWeightChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryCountFontWeight:
                                            val,
                                    })
                                }
                                letterSpacing={
                                    loopTemplatesCategoryCountLetterSpacing
                                }
                                onLetterSpacingChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryCountLetterSpacing:
                                            val,
                                    })
                                }
                                lineHeight={
                                    loopTemplatesCategoryCountLineHeight
                                }
                                onLineHeightChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryCountLineHeight:
                                            val,
                                    })
                                }
                                textShadowType={
                                    loopTemplatesCategoryCountTextShadowType
                                }
                                onTextShadowTypeChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryCountTextShadowType:
                                            val,
                                    })
                                }
                                textShadowH={
                                    loopTemplatesCategoryCountTextShadowH
                                }
                                onTextShadowHChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryCountTextShadowH:
                                            val,
                                    })
                                }
                                textShadowV={
                                    loopTemplatesCategoryCountTextShadowV
                                }
                                onTextShadowVChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryCountTextShadowV:
                                            val,
                                    })
                                }
                                textShadowBlur={
                                    loopTemplatesCategoryCountTextShadowBlur
                                }
                                onTextShadowBlurChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryCountTextShadowBlur:
                                            val,
                                    })
                                }
                                textShadowColor={
                                    loopTemplatesCategoryCountTextShadowColor
                                }
                                onTextShadowColorChange={(val) =>
                                    setAttributes({
                                        loopTemplatesCategoryCountTextShadowColor:
                                            val,
                                    })
                                }
                            />
                        </PanelBody>
                    )}

                    {loopTemplatesTags && (
                        <PanelBody
                            title={__('Product Tag Font', 'divi-ajax-filter')}
                            initialOpen={false}
                        >
                            <Font
                                fontStyles={loopTemplatesTagFontStyles}
                                toggleStyle={toggleloopTemplatesTagFontStyles}
                                fontTextAlign={loopTemplatesTagTextAlign}
                                onTextAlignChange={(val) =>
                                    setAttributes({
                                        loopTemplatesTagTextAlign: val,
                                    })
                                }
                                textColor={loopTemplatesTagTextColor}
                                onTextColorChange={(val) =>
                                    setAttributes({
                                        loopTemplatesTagTextColor: val,
                                    })
                                }
                                fontSize={loopTemplatesTagFontSize}
                                onFontSizeChange={(val) =>
                                    setAttributes({
                                        loopTemplatesTagFontSize: val,
                                    })
                                }
                                fontWeight={loopTemplatesTagFontWeight}
                                onFontWeightChange={(val) =>
                                    setAttributes({
                                        loopTemplatesTagFontWeight: val,
                                    })
                                }
                                letterSpacing={loopTemplatesTagLetterSpacing}
                                onLetterSpacingChange={(val) =>
                                    setAttributes({
                                        loopTemplatesTagLetterSpacing: val,
                                    })
                                }
                                lineHeight={loopTemplatesTagLineHeight}
                                onLineHeightChange={(val) =>
                                    setAttributes({
                                        loopTemplatesTagLineHeight: val,
                                    })
                                }
                                textShadowType={loopTemplatesTagTextShadowType}
                                onTextShadowTypeChange={(val) =>
                                    setAttributes({
                                        loopTemplatesTagTextShadowType: val,
                                    })
                                }
                                textShadowH={loopTemplatesTagTextShadowH}
                                onTextShadowHChange={(val) =>
                                    setAttributes({
                                        loopTemplatesTagTextShadowH: val,
                                    })
                                }
                                textShadowV={loopTemplatesTagTextShadowV}
                                onTextShadowVChange={(val) =>
                                    setAttributes({
                                        loopTemplatesTagTextShadowV: val,
                                    })
                                }
                                textShadowBlur={loopTemplatesTagTextShadowBlur}
                                onTextShadowBlurChange={(val) =>
                                    setAttributes({
                                        loopTemplatesTagTextShadowBlur: val,
                                    })
                                }
                                textShadowColor={
                                    loopTemplatesTagTextShadowColor
                                }
                                onTextShadowColorChange={(val) =>
                                    setAttributes({
                                        loopTemplatesTagTextShadowColor: val,
                                    })
                                }
                            />
                        </PanelBody>
                    )}

                    {loopTemplatesEnableOverlay && (
                        <>
                            <PanelBody
                                title={__(
                                    'Product Overlay',
                                    'divi-ajax-filter'
                                )}
                                initialOpen={false}
                            >
                                <PanelCGS
                                    title={__(
                                        'Overlay Color',
                                        'divi-ajax-filter'
                                    )}
                                    settings={[
                                        {
                                            colorValue:
                                                loopTemplatesShopOverlayColor,
                                            onColorChange: (val) =>
                                                setAttributes({
                                                    loopTemplatesShopOverlayColor:
                                                        val,
                                                }),
                                            label: __(
                                                'Overlay Color',
                                                'divi-ajax-filter'
                                            ),
                                        },
                                    ]}
                                    colorSettings={[
                                        {
                                            value: loopTemplatesShopOverlayColor,
                                            onChange: (val) =>
                                                setAttributes({
                                                    loopTemplatesShopOverlayColor:
                                                        val,
                                                }),
                                            label: __(
                                                'Overlay Color',
                                                'divi-ajax-filter'
                                            ),
                                        },
                                    ]}
                                />

                                <p className='customize-control-title-wrapper'>
                                    <strong>
                                        {__('Overlay Icon', 'divi-ajax-filter')}
                                    </strong>
                                    <Tooltip
                                        text={__(
                                            'Overlay Icon',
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
                                <IconSelector
                                    value={loopTemplatesOverlayIcon}
                                    onChange={(val) =>
                                        setAttributes({
                                            loopTemplatesOverlayIcon: val,
                                        })
                                    }
                                />

                                <PanelCGS
                                    title={__(
                                        'Overlay Icon Color',
                                        'divi-ajax-filter'
                                    )}
                                    settings={[
                                        {
                                            colorValue:
                                                loopTemplatesOverlayIconColor,
                                            onColorChange: (val) =>
                                                setAttributes({
                                                    loopTemplatesOverlayIconColor:
                                                        val,
                                                }),
                                            label: __(
                                                'Overlay Icon Color',
                                                'divi-ajax-filter'
                                            ),
                                        },
                                    ]}
                                    colorSettings={[
                                        {
                                            value: loopTemplatesOverlayIconColor,
                                            onChange: (val) =>
                                                setAttributes({
                                                    loopTemplatesOverlayIconColor:
                                                        val,
                                                }),
                                            label: __(
                                                'Overlay Icon Color',
                                                'divi-ajax-filter'
                                            ),
                                        },
                                    ]}
                                />
                            </PanelBody>
                        </>
                    )}
                </>
            )}
        </>
    );
}
