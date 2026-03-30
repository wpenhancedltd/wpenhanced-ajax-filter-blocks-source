import { __ } from '@wordpress/i18n';
import { PanelBody, Tooltip, Flex, Button } from '@wordpress/components';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';

import Font from '../../../global/Font';

export default function FilterHeadingSettings({ attributes, setAttributes }) {
    const {
        FilterHeadingTextFontStyles,
        FilterHeadingTextFontTextAlign,
        FilterHeadingTextFontTextColor,
        FilterHeadingTextFontSize,
        FilterHeadingTextFontWeight,
        FilterHeadingTextFontLetterSpacing,
        FilterHeadingTextFontLineHeight,
        FilterHeadingTextFontTextShadowType,
        FilterHeadingTextFontTextShadowH,
        FilterHeadingTextFontTextShadowV,
        FilterHeadingTextFontTextShadowBlur,
        FilterHeadingTextFontTextShadowColor,
    } = attributes;

    const toggleFilterHeadingTextFontStyles = (key) => {
        let newStyles = {
            ...FilterHeadingTextFontStyles,
            [key]: !FilterHeadingTextFontStyles?.[key],
        };
        if (key === 'uppercase' && newStyles.uppercase) {
            newStyles.capitalize = false;
        }
        if (key === 'capitalize' && newStyles.capitalize) {
            newStyles.uppercase = false;
        }
        setAttributes({
            FilterHeadingTextFontStyles: newStyles,
        });
    };

    const resetSettings = () => {
        setAttributes({
            FilterHeadingTextFontStyles:
                blockJSON.attributes.FilterHeadingTextFontStyles.default,
            FilterHeadingTextFontTextAlign:
                blockJSON.attributes.FilterHeadingTextFontTextAlign.default,
            FilterHeadingTextFontTextColor:
                blockJSON.attributes.FilterHeadingTextFontTextColor.default,
            FilterHeadingTextFontSize:
                blockJSON.attributes.FilterHeadingTextFontSize.default,
            FilterHeadingTextFontWeight:
                blockJSON.attributes.FilterHeadingTextFontWeight.default,
            FilterHeadingTextFontLetterSpacing:
                blockJSON.attributes.FilterHeadingTextFontLetterSpacing.default,
            FilterHeadingTextFontLineHeight:
                blockJSON.attributes.FilterHeadingTextFontLineHeight.default,
            FilterHeadingTextFontTextShadowType:
                blockJSON.attributes.FilterHeadingTextFontTextShadowType
                    .default,
            FilterHeadingTextFontTextShadowH:
                blockJSON.attributes.FilterHeadingTextFontTextShadowH.default,
            FilterHeadingTextFontTextShadowV:
                blockJSON.attributes.FilterHeadingTextFontTextShadowV.default,
            FilterHeadingTextFontTextShadowBlur:
                blockJSON.attributes.FilterHeadingTextFontTextShadowBlur
                    .default,
            FilterHeadingTextFontTextShadowColor:
                blockJSON.attributes.FilterHeadingTextFontTextShadowColor
                    .default,
        });
    };

    const isDifferentFromDefault = () => {
        return (
            FilterHeadingTextFontTextAlign !==
                blockJSON.attributes.FilterHeadingTextFontTextAlign.default ||
            FilterHeadingTextFontTextColor !==
                blockJSON.attributes.FilterHeadingTextFontTextColor.default ||
            FilterHeadingTextFontSize !==
                blockJSON.attributes.FilterHeadingTextFontSize.default ||
            FilterHeadingTextFontWeight !==
                blockJSON.attributes.FilterHeadingTextFontWeight.default ||
            FilterHeadingTextFontLetterSpacing !==
                blockJSON.attributes.FilterHeadingTextFontLetterSpacing
                    .default ||
            FilterHeadingTextFontLineHeight !==
                blockJSON.attributes.FilterHeadingTextFontLineHeight.default ||
            FilterHeadingTextFontStyles?.bold !==
                blockJSON.attributes.FilterHeadingTextFontStyles.default.bold ||
            FilterHeadingTextFontStyles?.italic !==
                blockJSON.attributes.FilterHeadingTextFontStyles.default
                    .italic ||
            FilterHeadingTextFontStyles?.underline !==
                blockJSON.attributes.FilterHeadingTextFontStyles.default
                    .underline ||
            FilterHeadingTextFontStyles?.capitalize !==
                blockJSON.attributes.FilterHeadingTextFontStyles.default
                    .capitalize ||
            FilterHeadingTextFontStyles?.strikethrough !==
                blockJSON.attributes.FilterHeadingTextFontStyles.default
                    .strikethrough ||
            FilterHeadingTextFontStyles?.uppercase !==
                blockJSON.attributes.FilterHeadingTextFontStyles.default
                    .uppercase ||
            FilterHeadingTextFontStyles?.lowercase !==
                blockJSON.attributes.FilterHeadingTextFontStyles.default
                    .lowercase ||
            FilterHeadingTextFontStyles?.smallcaps !==
                blockJSON.attributes.FilterHeadingTextFontStyles.default
                    .smallcaps ||
            FilterHeadingTextFontStyles?.highlighted !==
                blockJSON.attributes.FilterHeadingTextFontStyles.default
                    .highlighted ||
            FilterHeadingTextFontStyles?.shadowed !==
                blockJSON.attributes.FilterHeadingTextFontStyles.default
                    .shadowed ||
            FilterHeadingTextFontStyles?.outline !==
                blockJSON.attributes.FilterHeadingTextFontStyles.default
                    .outline ||
            FilterHeadingTextFontStyles?.letterSpaced !==
                blockJSON.attributes.FilterHeadingTextFontStyles.default
                    .letterSpaced ||
            FilterHeadingTextFontStyles?.lineHeightAdjusted !==
                blockJSON.attributes.FilterHeadingTextFontStyles.default
                    .lineHeightAdjusted ||
            FilterHeadingTextFontTextShadowType !==
                blockJSON.attributes.FilterHeadingTextFontTextShadowType.default ||
            FilterHeadingTextFontTextShadowH !==
                blockJSON.attributes.FilterHeadingTextFontTextShadowH.default ||
            FilterHeadingTextFontTextShadowV !==
                blockJSON.attributes.FilterHeadingTextFontTextShadowV.default ||
            FilterHeadingTextFontTextShadowBlur !==
                blockJSON.attributes.FilterHeadingTextFontTextShadowBlur
                    .default ||
            FilterHeadingTextFontTextShadowColor !==
                blockJSON.attributes.FilterHeadingTextFontTextShadowColor
                    .default
        );
    };
    return (
        <PanelBody
            title={__('Filter Heading Text', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <Font
                fontStyles={FilterHeadingTextFontStyles}
                toggleStyle={toggleFilterHeadingTextFontStyles}
                fontTextAlign={FilterHeadingTextFontTextAlign}
                onTextAlignChange={(val) =>
                    setAttributes({ FilterHeadingTextFontTextAlign: val })
                }
                textColor={FilterHeadingTextFontTextColor}
                onTextColorChange={(val) =>
                    setAttributes({ FilterHeadingTextFontTextColor: val })
                }
                fontSize={FilterHeadingTextFontSize}
                onFontSizeChange={(val) =>
                    setAttributes({ FilterHeadingTextFontSize: val })
                }
                fontWeight={FilterHeadingTextFontWeight}
                onFontWeightChange={(val) =>
                    setAttributes({ FilterHeadingTextFontWeight: val })
                }
                letterSpacing={FilterHeadingTextFontLetterSpacing}
                onLetterSpacingChange={(val) =>
                    setAttributes({ FilterHeadingTextFontLetterSpacing: val })
                }
                lineHeight={FilterHeadingTextFontLineHeight}
                onLineHeightChange={(val) =>
                    setAttributes({ FilterHeadingTextFontLineHeight: val })
                }
                textShadowType={FilterHeadingTextFontTextShadowType}
                onTextShadowTypeChange={(val) =>
                    setAttributes({ FilterHeadingTextFontTextShadowType: val })
                }
                textShadowH={FilterHeadingTextFontTextShadowH}
                onTextShadowHChange={(val) =>
                    setAttributes({ FilterHeadingTextFontTextShadowH: val })
                }
                textShadowV={FilterHeadingTextFontTextShadowV}
                onTextShadowVChange={(val) =>
                    setAttributes({ FilterHeadingTextFontTextShadowV: val })
                }
                textShadowBlur={FilterHeadingTextFontTextShadowBlur}
                onTextShadowBlurChange={(val) =>
                    setAttributes({ FilterHeadingTextFontTextShadowBlur: val })
                }
                textShadowColor={FilterHeadingTextFontTextShadowColor}
                onTextShadowColorChange={(val) =>
                    setAttributes({ FilterHeadingTextFontTextShadowColor: val })
                }
            />
        </PanelBody>
    );
}
