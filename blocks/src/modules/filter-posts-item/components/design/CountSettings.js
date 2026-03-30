import { __ } from '@wordpress/i18n';
import { PanelBody, RangeControl, SelectControl, Tooltip } from '@wordpress/components';

import Font from '../../../global/Font';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';
export default function CountSettings({ attributes, setAttributes }) {
    const {
        filterCountDistanceTop,
        filterCountUnit,
        filterCountFontStyles,
        filterCountTextAlign,
        filterCountTextColor,
        filterCountFontSize,
        filterCountFontWeight,
        filterCountLetterSpacing,
        filterCountLineHeight,
        filterCountTextShadowType,
        filterCountTextShadowH,
        filterCountTextShadowV,
        filterCountTextShadowBlur,
        filterCountTextShadowColor,
    } = attributes;

    const unitOptions = [
        { value: 'px', label: 'px' },
        { value: 'em', label: 'em' },
        { value: 'rem', label: 'rem' },
        { value: '%', label: '%' },
        { value: 'vh', label: 'vh' },
        { value: 'vw', label: 'vw' },
        { value: 'cm', label: 'cm' },
        { value: 'mm', label: 'mm' },
        { value: 'in', label: 'in' },
        { value: 'pt', label: 'pt' },
        { value: 'pc', label: 'pc' },
        { value: 'ex', label: 'ex' },
    ];

    const toggleFilterCountFontStyles = (key) => {
        let newStyles = {
            ...filterCountFontStyles,
            [key]: !filterCountFontStyles?.[key],
        };
        if (key === 'uppercase' && newStyles.uppercase) {
            newStyles.capitalize = false;
        }
        if (key === 'capitalize' && newStyles.capitalize) {
            newStyles.uppercase = false;
        }
        setAttributes({
            filterCountFontStyles: newStyles,
        });
    };
    const isDifferentFromDefault = () => {
        return (
            filterCountDistanceTop !==
                blockJSON.attributes.filterCountDistanceTop.default ||
            filterCountUnit !== blockJSON.attributes.filterCountUnit.default ||
            filterCountFontStyles.uppercase !==
                blockJSON.attributes.filterCountFontStyles.default.uppercase ||
            filterCountFontStyles.italic !==
                blockJSON.attributes.filterCountFontStyles.default.italic ||
            filterCountFontStyles.underline !==
                blockJSON.attributes.filterCountFontStyles.default.underline ||
            filterCountFontStyles.capitalize !==
                blockJSON.attributes.filterCountFontStyles.default.capitalize ||
            filterCountFontStyles.strikethrough !==
                blockJSON.attributes.filterCountFontStyles.default
                    .strikethrough ||
            filterCountTextAlign !==
                blockJSON.attributes.filterCountTextAlign.default ||
            filterCountTextColor !==
                blockJSON.attributes.filterCountTextColor.default ||
            filterCountFontSize !==
                blockJSON.attributes.filterCountFontSize.default ||
            filterCountFontWeight !==
                blockJSON.attributes.filterCountFontWeight.default ||
            filterCountLetterSpacing !==
                blockJSON.attributes.filterCountLetterSpacing.default ||
            filterCountLineHeight !==
                blockJSON.attributes.filterCountLineHeight.default ||
            filterCountTextShadowType !==
                blockJSON.attributes.filterCountTextShadowType.default ||
            filterCountTextShadowH !==
                blockJSON.attributes.filterCountTextShadowH.default ||
            filterCountTextShadowV !==
                blockJSON.attributes.filterCountTextShadowV.default ||
            filterCountTextShadowBlur !==
                blockJSON.attributes.filterCountTextShadowBlur.default ||
            filterCountTextShadowColor !==
                blockJSON.attributes.filterCountTextShadowColor.default
        );
    };

    const resetSettings = () => {
        setAttributes({
            filterCountDistanceTop:
                blockJSON.attributes.filterCountDistanceTop.default,
            filterCountUnit: blockJSON.attributes.filterCountUnit.default,
            filterCountFontStyles:
                blockJSON.attributes.filterCountFontStyles.default,
            filterCountTextAlign:
                blockJSON.attributes.filterCountTextAlign.default,
            filterCountTextColor:
                blockJSON.attributes.filterCountTextColor.default,
            filterCountFontSize:
                blockJSON.attributes.filterCountFontSize.default,
            filterCountFontWeight:
                blockJSON.attributes.filterCountFontWeight.default,
            filterCountLetterSpacing:
                blockJSON.attributes.filterCountLetterSpacing.default,
            filterCountLineHeight:
                blockJSON.attributes.filterCountLineHeight.default,
            filterCountTextShadowType:
                blockJSON.attributes.filterCountTextShadowType.default,
            filterCountTextShadowH:
                blockJSON.attributes.filterCountTextShadowH.default,
            filterCountTextShadowV:
                blockJSON.attributes.filterCountTextShadowV.default,
            filterCountTextShadowBlur:
                blockJSON.attributes.filterCountTextShadowBlur.default,
            filterCountTextShadowColor:
                blockJSON.attributes.filterCountTextShadowColor.default,
        });
    };

    return (
        <PanelBody
            title={__('Count Settings', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p className='customize-control-title-wrapper'>
                <strong>{__('Distance from Top', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Set the distance from the top of the filter.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <RangeControl
                value={parseInt(filterCountDistanceTop)}
                onChange={(val) =>
                    setAttributes({ filterCountDistanceTop: val })
                }
                min={0}
                max={200}
                step={1}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <p className='customize-control-title-wrapper'>
                <strong>{__('Unit', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the unit (e.g., px, %, em) to apply to the distance from the top.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <SelectControl
                value={filterCountUnit}
                options={unitOptions}
                onChange={(val) => setAttributes({ filterCountUnit: val })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <Font
                fontStyles={filterCountFontStyles}
                toggleStyle={toggleFilterCountFontStyles}
                fontTextAlign={filterCountTextAlign}
                onTextAlignChange={(val) =>
                    setAttributes({ filterCountTextAlign: val })
                }
                textColor={filterCountTextColor}
                onTextColorChange={(val) =>
                    setAttributes({ filterCountTextColor: val })
                }
                fontSize={filterCountFontSize}
                onFontSizeChange={(val) =>
                    setAttributes({ filterCountFontSize: val })
                }
                fontWeight={filterCountFontWeight}
                onFontWeightChange={(val) =>
                    setAttributes({ filterCountFontWeight: val })
                }
                letterSpacing={filterCountLetterSpacing}
                onLetterSpacingChange={(val) =>
                    setAttributes({ filterCountLetterSpacing: val })
                }
                lineHeight={filterCountLineHeight}
                onLineHeightChange={(val) =>
                    setAttributes({ filterCountLineHeight: val })
                }
                textShadowType={filterCountTextShadowType}
                onTextShadowTypeChange={(val) =>
                    setAttributes({ filterCountTextShadowType: val })
                }
                textShadowH={filterCountTextShadowH}
                onTextShadowHChange={(val) =>
                    setAttributes({ filterCountTextShadowH: val })
                }
                textShadowV={filterCountTextShadowV}
                onTextShadowVChange={(val) =>
                    setAttributes({ filterCountTextShadowV: val })
                }
                textShadowBlur={filterCountTextShadowBlur}
                onTextShadowBlurChange={(val) =>
                    setAttributes({ filterCountTextShadowBlur: val })
                }
                textShadowColor={filterCountTextShadowColor}
                onTextShadowColorChange={(val) =>
                    setAttributes({ filterCountTextShadowColor: val })
                }
            />
        </PanelBody>
    );
}