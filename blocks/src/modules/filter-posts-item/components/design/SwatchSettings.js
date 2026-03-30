import { __ } from '@wordpress/i18n';
import { PanelBody, SelectControl, RangeControl, Tooltip } from '@wordpress/components';
import { 
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';

import TextAlignment from '../../../global/TextAlignment';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';

export default function SwatchSettings({ attributes, setAttributes }) {
    const {
        swatchStyle,
        swatchWidth,
        swatchHeight,
        swatchBackgroundColor,
        swatchActiveBackgroundColor,
        swatchBorderColor,
        swatchActiveBorderColor,
        swatchBorderWidth,
        swatchAlignment,
    } = attributes;

    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;

    const resetSettings = () => {
        setAttributes({
            swatchStyle: blockJSON.attributes.swatchStyle.default,
            swatchWidth: blockJSON.attributes.swatchWidth.default,
            swatchHeight: blockJSON.attributes.swatchHeight.default,
            swatchBackgroundColor:
                blockJSON.attributes.swatchBackgroundColor.default,
            swatchActiveBackgroundColor:
                blockJSON.attributes.swatchActiveBackgroundColor.default,
            swatchBorderColor: blockJSON.attributes.swatchBorderColor.default,
            swatchActiveBorderColor:
                blockJSON.attributes.swatchActiveBorderColor.default,
            swatchBorderWidth: blockJSON.attributes.swatchBorderWidth.default,
            swatchAlignment: blockJSON.attributes.swatchAlignment.default,
        });
    };

    const isDifferentFromDefault = () => {
        return (
            swatchStyle !== blockJSON.attributes.swatchStyle.default ||
            swatchWidth !== blockJSON.attributes.swatchWidth.default ||
            swatchHeight !== blockJSON.attributes.swatchHeight.default ||
            swatchBackgroundColor !==
                blockJSON.attributes.swatchBackgroundColor.default ||
            swatchActiveBackgroundColor !==
                blockJSON.attributes.swatchActiveBackgroundColor.default ||
            swatchBorderColor !==
                blockJSON.attributes.swatchBorderColor.default ||
            swatchActiveBorderColor !==
                blockJSON.attributes.swatchActiveBorderColor.default ||
            swatchBorderWidth !==
                blockJSON.attributes.swatchBorderWidth.default ||
            swatchAlignment !== blockJSON.attributes.swatchAlignment.default
        );
    };

    return (
        <PanelBody
            title={__('Swatch Settings', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p className='customize-control-title-wrapper'>
                <strong>{__('Swatch Style', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the style of the swatch.',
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
                value={swatchStyle}
                options={[
                    {
                        label: __('Circle', 'divi-ajax-filter'),
                        value: 'circle',
                    },
                    {
                        label: __('Square', 'divi-ajax-filter'),
                        value: 'square',
                    },
                ]}
                onChange={(value) => setAttributes({ swatchStyle: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <p className='customize-control-title-wrapper'>
                <strong>{__('Swatch Width', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Choose the width of the swatch.',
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
                value={parseInt(swatchWidth)}
                onChange={(val) => setAttributes({ swatchWidth: val })}
                min={1}
                max={300}
                step={1}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <p className='customize-control-title-wrapper'>
                <strong>{__('Swatch Height', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Choose the height of the swatch.',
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
                value={parseInt(swatchHeight)}
                onChange={(val) => setAttributes({ swatchHeight: val })}
                min={1}
                max={300}
                step={1}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <PanelCGS
                title={__('Swatch Colors', 'divi-ajax-filter')}
                settings={[
                    {
                        colorValue: swatchBackgroundColor,
                        onColorChange: (val) =>
                            setAttributes({ swatchBackgroundColor: val }),
                        label: __('Background Color', 'divi-ajax-filter'),
                    },
                    {
                        colorValue: swatchActiveBackgroundColor,
                        onColorChange: (val) =>
                            setAttributes({ swatchActiveBackgroundColor: val }),
                        label: __('Active Background Color', 'divi-ajax-filter'),
                    },
                    {
                        colorValue: swatchBorderColor,
                        onColorChange: (val) => setAttributes({ swatchBorderColor: val }),
                        label: __('Border Color', 'divi-ajax-filter'),
                    },
                    {
                        colorValue: swatchActiveBorderColor,
                        onColorChange: (val) =>
                            setAttributes({ swatchActiveBorderColor: val }),
                        label: __('Active Border Color', 'divi-ajax-filter'),
                    },
                ]}
                colorSettings={[
                    {
                        value: swatchBackgroundColor,
                        onChange: (val) =>
                            setAttributes({ swatchBackgroundColor: val }),
                        label: __('Background Color', 'divi-ajax-filter'),
                    },
                    {
                        value: swatchActiveBackgroundColor,
                        onChange: (val) =>
                            setAttributes({ swatchActiveBackgroundColor: val }),
                        label: __('Active Background Color', 'divi-ajax-filter'),
                    },
                    {
                        value: swatchBorderColor,
                        onChange: (val) => setAttributes({ swatchBorderColor: val }),
                        label: __('Border Color', 'divi-ajax-filter'),
                    },
                    {
                        value: swatchActiveBorderColor,
                        onChange: (val) =>
                            setAttributes({ swatchActiveBorderColor: val }),
                        label: __('Active Border Color', 'divi-ajax-filter'),
                    },
                ]}
            />

            <p className='customize-control-title-wrapper'>
                <strong>{__('Border Width', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Choose the border width of the swatch.',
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
                value={parseInt(swatchBorderWidth)}
                onChange={(val) => setAttributes({ swatchBorderWidth: val })}
                min={0}
                max={10}
                step={1}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <TextAlignment
                label={__('Swatch Alignment', 'divi-ajax-filter')}
                value={swatchAlignment}
                onChange={(val) => setAttributes({ swatchAlignment: val })}
                showJustify={false}
                style={{ marginTop: '15px' }}
            />
        </PanelBody>
    );
}
