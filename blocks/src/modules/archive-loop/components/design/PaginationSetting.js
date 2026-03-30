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
export default function PaginationSetting({ attributes, setAttributes }) {

    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;
    const {
        paginationFontStyles,
        paginationTextAlign,
        paginationTextColor,
        paginationFontSize,
        paginationFontWeight,
        paginationLetterSpacing,
        paginationLineHeight,
        paginationTextShadowType,
        paginationTextShadowH,
        paginationTextShadowV,
        paginationTextShadowBlur,
        paginationTextShadowColor,
        paginationBgColor,
        paginationBorder,
        loadMoreEnable,
    } = attributes;

    const togglePaginationFontStyles = (key) => {
        setAttributes({
            paginationFontStyles: {
                ...paginationFontStyles,
                [key]: !paginationFontStyles?.[key],
            },
        });
    };
    const isDifferentFromDefault = () => {
        return (
            paginationFontStyles.uppercase !==
                blockJSON.attributes.paginationFontStyles.default.uppercase ||
            paginationFontStyles.italic !==
                blockJSON.attributes.paginationFontStyles.default.italic ||
            paginationFontStyles.underline !==
                blockJSON.attributes.paginationFontStyles.default.underline ||
            paginationFontStyles.capitalize !==
                blockJSON.attributes.paginationFontStyles.default.capitalize ||
            paginationFontStyles.strikethrough !==
                blockJSON.attributes.paginationFontStyles.default
                    .strikethrough ||
            paginationTextAlign !==
                blockJSON.attributes.paginationTextAlign.default ||
            paginationTextColor !==
                blockJSON.attributes.paginationTextColor.default ||
            paginationFontSize !==
                blockJSON.attributes.paginationFontSize.default ||
            paginationFontWeight !==
                blockJSON.attributes.paginationFontWeight.default ||
            paginationLetterSpacing !==
                blockJSON.attributes.paginationLetterSpacing.default ||
            paginationLineHeight !==
                blockJSON.attributes.paginationLineHeight.default ||
            paginationTextShadowType !==
                blockJSON.attributes.paginationTextShadowType.default ||
            paginationTextShadowH !==
                blockJSON.attributes.paginationTextShadowH.default ||
            paginationTextShadowV !==
                blockJSON.attributes.paginationTextShadowV.default ||
            paginationTextShadowBlur !==
                blockJSON.attributes.paginationTextShadowBlur.default ||
            paginationTextShadowColor !==
                blockJSON.attributes.paginationTextShadowColor.default ||
            paginationBgColor !== blockJSON.attributes.paginationBgColor.default ||
            paginationBorder?.width !==
                blockJSON.attributes.paginationBorder.default.width ||
            paginationBorder?.style !==
                blockJSON.attributes.paginationBorder.default.style ||
            paginationBorder?.color !==
                blockJSON.attributes.paginationBorder.default.color ||
            paginationBorder?.side !==
                blockJSON.attributes.paginationBorder.default.side ||
            paginationBorder?.radius?.topLeft !==
                blockJSON.attributes.paginationBorder.default.radius.topLeft ||
            paginationBorder?.radius?.topRight !==
                blockJSON.attributes.paginationBorder.default.radius.topRight ||
            paginationBorder?.radius?.bottomLeft !==
                blockJSON.attributes.paginationBorder.default.radius.bottomLeft ||
            paginationBorder?.radius?.bottomRight !==
                blockJSON.attributes.paginationBorder.default.radius.bottomRight
        );
    };

    const resetSettings = () => {
        setAttributes({
            paginationFontStyles:
                blockJSON.attributes.paginationFontStyles.default,
            paginationTextAlign:
                blockJSON.attributes.paginationTextAlign.default,
            paginationTextColor:
                blockJSON.attributes.paginationTextColor.default,
            paginationFontSize: blockJSON.attributes.paginationFontSize.default,
            paginationFontWeight:
                blockJSON.attributes.paginationFontWeight.default,
            paginationLetterSpacing:
                blockJSON.attributes.paginationLetterSpacing.default,
            paginationLineHeight:
                blockJSON.attributes.paginationLineHeight.default,
            paginationTextShadowType:
                blockJSON.attributes.paginationTextShadowType.default,
            paginationTextShadowH:
                blockJSON.attributes.paginationTextShadowH.default,
            paginationTextShadowV:
                blockJSON.attributes.paginationTextShadowV.default,
            paginationTextShadowBlur:
                blockJSON.attributes.paginationTextShadowBlur.default,
            paginationTextShadowColor:
                blockJSON.attributes.paginationTextShadowColor.default,
            paginationBgColor: blockJSON.attributes.paginationBgColor.default,
            paginationBorder: blockJSON.attributes.paginationBorder.default,
        });
    };

    return (
        <PanelBody
            title={__('Pagination', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <Font
                fontStyles={paginationFontStyles}
                toggleStyle={togglePaginationFontStyles}
                fontTextAlign={paginationTextAlign}
                onTextAlignChange={(val) =>
                    setAttributes({ paginationTextAlign: val })
                }
                textColor={paginationTextColor}
                onTextColorChange={(val) =>
                    setAttributes({ paginationTextColor: val })
                }
                fontSize={paginationFontSize}
                onFontSizeChange={(val) =>
                    setAttributes({ paginationFontSize: val })
                }
                fontWeight={paginationFontWeight}
                onFontWeightChange={(val) =>
                    setAttributes({ paginationFontWeight: val })
                }
                letterSpacing={paginationLetterSpacing}
                onLetterSpacingChange={(val) =>
                    setAttributes({ paginationLetterSpacing: val })
                }
                lineHeight={paginationLineHeight}
                onLineHeightChange={(val) =>
                    setAttributes({ paginationLineHeight: val })
                }
                textShadowType={paginationTextShadowType}
                onTextShadowTypeChange={(val) =>
                    setAttributes({ paginationTextShadowType: val })
                }
                textShadowH={paginationTextShadowH}
                onTextShadowHChange={(val) =>
                    setAttributes({ paginationTextShadowH: val })
                }
                textShadowV={paginationTextShadowV}
                onTextShadowVChange={(val) =>
                    setAttributes({ paginationTextShadowV: val })
                }
                textShadowBlur={paginationTextShadowBlur}
                onTextShadowBlurChange={(val) =>
                    setAttributes({ paginationTextShadowBlur: val })
                }
                textShadowColor={paginationTextShadowColor}
                onTextShadowColorChange={(val) =>
                    setAttributes({ paginationTextShadowColor: val })
                }
            />

            <PanelCGS
                title={__('Background Color', 'divi-ajax-filter')}
                settings={[
                    {
                        colorValue: paginationBgColor,
                        onColorChange: (val) => setAttributes({ paginationBgColor: val }),
                        label: __('Background Color', 'divi-ajax-filter'),
                    },
                ]}
                colorSettings={[
                    {
                        value: paginationBgColor,
                        onChange: (val) => setAttributes({ paginationBgColor: val }),
                        label: __('Background Color', 'divi-ajax-filter'),
                    },
                ]}
            />

            {loadMoreEnable === 'pagination' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Pagination Border', 'divi-ajax-filter')}</strong>
                        <Tooltip
                            text={__(
                                'Set border and border radius for pagination.',
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{ cursor: 'pointer', marginLeft: '5px' }}
                            ></span>
                        </Tooltip>
                    </p>
                    <Border
                        value={paginationBorder}
                        onChange={(newVal) =>
                            setAttributes({ paginationBorder: newVal || {} })
                        }
                    />
                </>
            )}
        </PanelBody>
    );
}
