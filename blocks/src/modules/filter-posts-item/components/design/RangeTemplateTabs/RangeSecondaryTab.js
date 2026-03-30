import { __ } from '@wordpress/i18n';
import {  Tooltip } from '@wordpress/components';
import { 
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';
import Font from '../../../../global/Font';

export default function RangeSecondaryTab({ attributes, setAttributes }) {
    const {
        rangeSecondaryColor,
        rangeSecondaryFontStyles,
        rangeSecondaryTextAlign,
        rangeSecondaryTextColor,
        rangeSecondaryFontSize,
        rangeSecondaryFontWeight,
        rangeSecondaryLetterSpacing,
        rangeSecondaryLineHeight,
        rangeSecondaryTextShadowType,
        rangeSecondaryTextShadowH,
        rangeSecondaryTextShadowV,
        rangeSecondaryTextShadowBlur,
        rangeSecondaryTextShadowColor
    } = attributes;

    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;

const togglerangeSecondaryFontStyles = (key) => {
    let newStyles = {
        ...rangeSecondaryFontStyles,
        [key]: !rangeSecondaryFontStyles?.[key],
    };
    if (key === 'uppercase' && newStyles.uppercase) {
        newStyles.capitalize = false;
    }
    if (key === 'capitalize' && newStyles.capitalize) {
        newStyles.uppercase = false;
    }
    setAttributes({
        rangeSecondaryFontStyles: newStyles,
    });
};
    return (
        <>
            <PanelCGS
                title={__('Secondary Color', 'divi-ajax-filter')}
                settings={[
                    {
                        colorValue: rangeSecondaryColor,
                        onColorChange: (val) => setAttributes({ rangeSecondaryColor: val }),
                        label: __('Secondary Color', 'divi-ajax-filter'),
                    },
                ]}
                colorSettings={[
                    {
                        value: rangeSecondaryColor,
                        onChange: (val) => setAttributes({ rangeSecondaryColor: val }),
                        label: __('Secondary Color', 'divi-ajax-filter'),
                    },
                ]}
            />
            <p className='customize-control-title-wrapper'>
                <strong>
                    {__('Range Secondary Font', 'divi-ajax-filter')}
                </strong>
                <Tooltip
                    text={__(
                        'Select the Secondary font style for the number / range filter.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <Font
                fontStyles={rangeSecondaryFontStyles}
                toggleStyle={togglerangeSecondaryFontStyles}
                fontTextAlign={rangeSecondaryTextAlign}
                onTextAlignChange={(val) =>
                    setAttributes({ rangeSecondaryTextAlign: val })
                }
                textColor={rangeSecondaryTextColor}
                onTextColorChange={(val) =>
                    setAttributes({ rangeSecondaryTextColor: val })
                }
                fontSize={rangeSecondaryFontSize}
                onFontSizeChange={(val) =>
                    setAttributes({ rangeSecondaryFontSize: val })
                }
                fontWeight={rangeSecondaryFontWeight}
                onFontWeightChange={(val) =>
                    setAttributes({ rangeSecondaryFontWeight: val })
                }
                letterSpacing={rangeSecondaryLetterSpacing}
                onLetterSpacingChange={(val) =>
                    setAttributes({ rangeSecondaryLetterSpacing: val })
                }
                lineHeight={rangeSecondaryLineHeight}
                onLineHeightChange={(val) =>
                    setAttributes({ rangeSecondaryLineHeight: val })
                }
                textShadowType={rangeSecondaryTextShadowType}
                onTextShadowTypeChange={(val) =>
                    setAttributes({ rangeSecondaryTextShadowType: val })
                }
                textShadowH={rangeSecondaryTextShadowH}
                onTextShadowHChange={(val) =>
                    setAttributes({ rangeSecondaryTextShadowH: val })
                }
                textShadowV={rangeSecondaryTextShadowV}
                onTextShadowVChange={(val) =>
                    setAttributes({ rangeSecondaryTextShadowV: val })
                }
                textShadowBlur={rangeSecondaryTextShadowBlur}
                onTextShadowBlurChange={(val) =>
                    setAttributes({ rangeSecondaryTextShadowBlur: val })
                }
                textShadowColor={rangeSecondaryTextShadowColor}
                onTextShadowColorChange={(val) =>
                    setAttributes({ rangeSecondaryTextShadowColor: val })
                }
            />
        </>
    );
}
