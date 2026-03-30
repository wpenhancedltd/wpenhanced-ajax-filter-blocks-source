import { __ } from '@wordpress/i18n';
import { PanelBody, Flex, Button, Tooltip } from '@wordpress/components';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';

import Font from '../../../global/Font';

export default function ItemTextSettings({ attributes, setAttributes }) {
    const {
        itemTextFontStyles,
        itemTextFontTextAlign,
        itemTextFontTextColor,
        itemTextFontSize,
        itemTextFontWeight,
        itemTextFontLetterSpacing,
        itemTextFontLineHeight,
        itemTextFontTextShadowType,
        itemTextFontTextShadowH,
        itemTextFontTextShadowV,
        itemTextFontTextShadowBlur,
        itemTextFontTextShadowColor,
    } = attributes;

    const toggleItemTextFontStyles = (key) => {
        let newStyles = {
            ...itemTextFontStyles,
            [key]: !itemTextFontStyles?.[key],
        };
        if (key === 'uppercase' && newStyles.uppercase) {
            newStyles.capitalize = false;
        }
        if (key === 'capitalize' && newStyles.capitalize) {
            newStyles.uppercase = false;
        }
        setAttributes({
            itemTextFontStyles: newStyles,
        });
    };

    const resetSettings = () => {
        setAttributes({
            itemTextFontStyles: blockJSON.attributes.itemTextFontStyles.default,
            itemTextFontTextAlign:
                blockJSON.attributes.itemTextFontTextAlign.default,
            itemTextFontTextColor:
                blockJSON.attributes.itemTextFontTextColor.default,
            itemTextFontSize: blockJSON.attributes.itemTextFontSize.default,
            itemTextFontWeight: blockJSON.attributes.itemTextFontWeight.default,
            itemTextFontLetterSpacing:
                blockJSON.attributes.itemTextFontLetterSpacing.default,
            itemTextFontLineHeight:
                blockJSON.attributes.itemTextFontLineHeight.default,
            itemTextFontTextShadowType:
                blockJSON.attributes.itemTextFontTextShadowType.default,
            itemTextFontTextShadowH:
                blockJSON.attributes.itemTextFontTextShadowH.default,
            itemTextFontTextShadowV:
                blockJSON.attributes.itemTextFontTextShadowV.default,
            itemTextFontTextShadowBlur:
                blockJSON.attributes.itemTextFontTextShadowBlur.default,
            itemTextFontTextShadowColor:
                blockJSON.attributes.itemTextFontTextShadowColor.default,
        });
    };

    const isDifferentFromDefault = () => {
        return (
            itemTextFontTextAlign !==
                blockJSON.attributes.itemTextFontTextAlign.default ||
            itemTextFontTextColor !==
                blockJSON.attributes.itemTextFontTextColor.default ||
            itemTextFontSize !==
                blockJSON.attributes.itemTextFontSize.default ||
            itemTextFontWeight !==
                blockJSON.attributes.itemTextFontWeight.default ||
            itemTextFontLetterSpacing !==
                blockJSON.attributes.itemTextFontLetterSpacing.default ||
            itemTextFontLineHeight !==
                blockJSON.attributes.itemTextFontLineHeight.default ||
            itemTextFontStyles?.bold !==
                blockJSON.attributes.itemTextFontStyles.default.bold ||
            itemTextFontStyles?.italic !==
                blockJSON.attributes.itemTextFontStyles.default.italic ||
            itemTextFontStyles?.capitalize !==
                blockJSON.attributes.itemTextFontStyles.default.capitalize ||
            itemTextFontStyles?.underline !==
                blockJSON.attributes.itemTextFontStyles.default.underline ||
            itemTextFontStyles?.uppercase !==
                blockJSON.attributes.itemTextFontStyles.default.uppercase ||
            itemTextFontStyles?.lowercase !==
                blockJSON.attributes.itemTextFontStyles.default.lowercase ||
            itemTextFontStyles?.strikethrough !==
                blockJSON.attributes.itemTextFontStyles.default.strikethrough ||
            itemTextFontStyles?.highlight !==
                blockJSON.attributes.itemTextFontStyles.default.highlight ||
            itemTextFontTextShadowType !==
                blockJSON.attributes.itemTextFontTextShadowType.default ||
            itemTextFontTextShadowH !==
                blockJSON.attributes.itemTextFontTextShadowH.default ||
            itemTextFontTextShadowV !==
                blockJSON.attributes.itemTextFontTextShadowV.default ||
            itemTextFontTextShadowBlur !==
                blockJSON.attributes.itemTextFontTextShadowBlur.default ||
            itemTextFontTextShadowColor !==
                blockJSON.attributes.itemTextFontTextShadowColor.default
        );
    };
    return (
        <PanelBody
            title={__('Item Text', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <Font
                fontStyles={itemTextFontStyles}
                toggleStyle={toggleItemTextFontStyles}
                fontTextAlign={itemTextFontTextAlign}
                onTextAlignChange={(val) =>
                    setAttributes({ itemTextFontTextAlign: val })
                }
                textColor={itemTextFontTextColor}
                onTextColorChange={(val) =>
                    setAttributes({ itemTextFontTextColor: val })
                }
                fontSize={itemTextFontSize}
                onFontSizeChange={(val) =>
                    setAttributes({ itemTextFontSize: val })
                }
                fontWeight={itemTextFontWeight}
                onFontWeightChange={(val) =>
                    setAttributes({ itemTextFontWeight: val })
                }
                letterSpacing={itemTextFontLetterSpacing}
                onLetterSpacingChange={(val) =>
                    setAttributes({ itemTextFontLetterSpacing: val })
                }
                lineHeight={itemTextFontLineHeight}
                onLineHeightChange={(val) =>
                    setAttributes({ itemTextFontLineHeight: val })
                }
                textShadowType={itemTextFontTextShadowType}
                onTextShadowTypeChange={(val) =>
                    setAttributes({ itemTextFontTextShadowType: val })
                }
                textShadowH={itemTextFontTextShadowH}
                onTextShadowHChange={(val) =>
                    setAttributes({ itemTextFontTextShadowH: val })
                }
                textShadowV={itemTextFontTextShadowV}
                onTextShadowVChange={(val) =>
                    setAttributes({ itemTextFontTextShadowV: val })
                }
                textShadowBlur={itemTextFontTextShadowBlur}
                onTextShadowBlurChange={(val) =>
                    setAttributes({ itemTextFontTextShadowBlur: val })
                }
                textShadowColor={itemTextFontTextShadowColor}
                onTextShadowColorChange={(val) =>
                    setAttributes({ itemTextFontTextShadowColor: val })
                }
            />
        </PanelBody>
    );
}
