import { __ } from '@wordpress/i18n';
import { PanelBody, SelectControl, Tooltip } from '@wordpress/components';
import { 
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';
import { applyFilters } from '@wordpress/hooks';
import blockJSON from '../../block.json';
import ResetPanel from '../../../global/ResetPanel';
export default function PreloaderSetting({ attributes, setAttributes }) {
    const { preloaderAnimation, preloaderColor, preloaderBackground } =
        attributes;

    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;

    const isDifferentFromDefault = () => {
        return (
            preloaderAnimation !==
                blockJSON.attributes.preloaderAnimation.default ||
            preloaderColor !== blockJSON.attributes.preloaderColor.default ||
            preloaderBackground !==
                blockJSON.attributes.preloaderBackground.default
        );
    };

    const resetSettings = () => {
        setAttributes({
            preloaderAnimation: blockJSON.attributes.preloaderAnimation.default,
            preloaderColor: blockJSON.attributes.preloaderColor.default,
            preloaderBackground:
                blockJSON.attributes.preloaderBackground.default,
        });
    };

    return (
        <PanelBody
            title={__('Preloader Setting', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p className='customize-control-title-wrapper'>
                <strong>
                    {__(
                        'Filter/Infinite Scroll Icon Animation',
                        'divi-ajax-filter'
                    )}
                </strong>
                <Tooltip
                    text={__(
                        'Choose the animation style for when loading the posts.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            {applyFilters(
                'divi_ajax_filter_al_preloader_animation_control',
                <>
                    <SelectControl
                        value={preloaderAnimation}
                        options={[
                            {
                                label: 'Three Lines Vertical [PRO]',
                                value: 'load-pro',
                                disabled: true,
                            },
                            {
                                label: 'Three Lines Horizontal [PRO]',
                                value: 'load-pro',
                                disabled: true,
                            },
                            {
                                label: 'Three Dots Bouncing [PRO]',
                                value: 'load-pro',
                                disabled: true,
                            },
                            {
                                label: 'Donut [PRO]',
                                value: 'load-pro',
                                disabled: true,
                            },
                            {
                                label: 'Donut Multiple [PRO]',
                                value: 'load-pro',
                                disabled: true,
                            },
                            { label: 'Ripple', value: 'load-6' },
                        ]}
                        onChange={(val) =>
                            setAttributes({ preloaderAnimation: val })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>,
                { preloaderAnimation, setAttributes }
            )}

            <PanelCGS
                title={__('Preloader Colors', 'divi-ajax-filter')}
                settings={[
                    {
                        colorValue: preloaderColor,
                        onColorChange: (val) => setAttributes({ preloaderColor: val }),
                        label: __('Ajax Filter Animation Icon Color', 'divi-ajax-filter'),
                    },
                    {
                        colorValue: preloaderBackground,
                        onColorChange: (val) => setAttributes({ preloaderBackground: val }),
                        label: __('Ajax Filter Background Color', 'divi-ajax-filter'),
                    },
                ]}
                colorSettings={[
                    {
                        value: preloaderColor,
                        onChange: (val) => setAttributes({ preloaderColor: val }),
                        label: __('Ajax Filter Animation Icon Color', 'divi-ajax-filter'),
                    },
                    {
                        value: preloaderBackground,
                        onChange: (val) => setAttributes({ preloaderBackground: val }),
                        label: __('Ajax Filter Background Color', 'divi-ajax-filter'),
                    },
                ]}
            />
        </PanelBody>
    );
}
