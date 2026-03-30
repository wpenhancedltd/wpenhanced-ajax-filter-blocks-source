import { __ } from '@wordpress/i18n';
import {  Tooltip } from '@wordpress/components';
import { 
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';
import Font from '../../../../global/Font';

export default function RangePrimaryTab({ attributes, setAttributes }) {
    const { rangePrimaryColor, rangePrimaryFontStyles, rangePrimaryTextAlign, rangePrimaryTextColor, rangePrimaryFontSize, rangePrimaryFontWeight, rangePrimaryLetterSpacing, rangePrimaryLineHeight, rangePrimaryTextShadowType, rangePrimaryTextShadowH, rangePrimaryTextShadowV, rangePrimaryTextShadowBlur, rangePrimaryTextShadowColor } =
        attributes;

    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;

    const togglerangePrimaryFontStyles = (key) => {
        let newStyles = {
            ...rangePrimaryFontStyles,
            [key]: !rangePrimaryFontStyles?.[key],
        };
        if (key === 'uppercase' && newStyles.uppercase) {
            newStyles.capitalize = false;
        }
        if (key === 'capitalize' && newStyles.capitalize) {
            newStyles.uppercase = false;
        }
        setAttributes({
            rangePrimaryFontStyles: newStyles,
        });
    };
    return (
        <>
            <PanelCGS
                title={__('Primary Color', 'divi-ajax-filter')}
                settings={[
                    {
                        colorValue: rangePrimaryColor,
                        onColorChange: (val) => setAttributes({ rangePrimaryColor: val }),
                        label: __('Primary Color', 'divi-ajax-filter'),
                    },
                ]}
                colorSettings={[
                    {
                        value: rangePrimaryColor,
                        onChange: (val) => setAttributes({ rangePrimaryColor: val }),
                        label: __('Primary Color', 'divi-ajax-filter'),
                    },
                ]}
            />
            <p className='customize-control-title-wrapper'>
                <strong>{__('Range Primary Font', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the primary font style for the number / range filter.',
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
                fontStyles={rangePrimaryFontStyles}
                toggleStyle={togglerangePrimaryFontStyles}
                fontTextAlign={rangePrimaryTextAlign}
                onTextAlignChange={(val) =>
                    setAttributes({ rangePrimaryTextAlign: val })
                }
                textColor={rangePrimaryTextColor}
                onTextColorChange={(val) =>
                    setAttributes({ rangePrimaryTextColor: val })
                }
                fontSize={rangePrimaryFontSize}
                onFontSizeChange={(val) =>
                    setAttributes({ rangePrimaryFontSize: val })
                }
                fontWeight={rangePrimaryFontWeight}
                onFontWeightChange={(val) =>
                    setAttributes({ rangePrimaryFontWeight: val })
                }
                letterSpacing={rangePrimaryLetterSpacing}
                onLetterSpacingChange={(val) =>
                    setAttributes({ rangePrimaryLetterSpacing: val })
                }
                lineHeight={rangePrimaryLineHeight}
                onLineHeightChange={(val) =>
                    setAttributes({ rangePrimaryLineHeight: val })
                }
                textShadowType={rangePrimaryTextShadowType}
                onTextShadowTypeChange={(val) =>
                    setAttributes({ rangePrimaryTextShadowType: val })
                }
                textShadowH={rangePrimaryTextShadowH}
                onTextShadowHChange={(val) =>
                    setAttributes({ rangePrimaryTextShadowH: val })
                }
                textShadowV={rangePrimaryTextShadowV}
                onTextShadowVChange={(val) =>
                    setAttributes({ rangePrimaryTextShadowV: val })
                }
                textShadowBlur={rangePrimaryTextShadowBlur}
                onTextShadowBlurChange={(val) =>
                    setAttributes({ rangePrimaryTextShadowBlur: val })
                }
                textShadowColor={rangePrimaryTextShadowColor}
                onTextShadowColorChange={(val) =>
                    setAttributes({ rangePrimaryTextShadowColor: val })
                }
            />
        </>
    );
}
