import { __ } from '@wordpress/i18n';
import { ToggleControl, RangeControl, Tooltip, Flex, FlexItem } from '@wordpress/components';
import { 
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';
import blockJSON from '../../../block.json';
import ResetPanel from '../../../../global/ResetPanel';

export default function ImageBackgroundTab({ attributes, setAttributes, onChangeToggleControl }) {

    const { loopTemplatesSameHeight, loopTemplatesImageMinHeight, loopTemplatesImageMaxHeight, loopTemplatesOverlayColor } = attributes;

    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;

    const isDifferentFromDefault = () => {
        return (
            loopTemplatesSameHeight !==
                blockJSON.attributes.loopTemplatesSameHeight.default ||
            loopTemplatesImageMinHeight !==
                blockJSON.attributes.loopTemplatesImageMinHeight.default ||
            loopTemplatesImageMaxHeight !==
                blockJSON.attributes.loopTemplatesImageMaxHeight.default ||
            loopTemplatesOverlayColor !==
                blockJSON.attributes.loopTemplatesOverlayColor.default
        );
    };
    const resetSettings = () => {
        setAttributes({
            loopTemplatesSameHeight:
                blockJSON.attributes.loopTemplatesSameHeight.default,
            loopTemplatesImageMinHeight:
                blockJSON.attributes.loopTemplatesImageMinHeight.default,
            loopTemplatesImageMaxHeight:
                blockJSON.attributes.loopTemplatesImageMaxHeight.default,
            loopTemplatesOverlayColor:
                blockJSON.attributes.loopTemplatesOverlayColor.default,
        });
    };
    return (
        <>
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
             <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem isBlock={true}>
                    <Flex justify='space-between' align='center'>
                    <span>{__('Same Height', 'divi-ajax-filter')}</span>
                    <Tooltip
                        text={__(
                            'Make all the posts the same height.',
                            'divi-ajax-filter'
                        )}
                    >
                        <span
                            className='dashicons dashicons-editor-help'
                            style={{ cursor: 'pointer' }}
                        />
                        </Tooltip>
                        </Flex>
                </FlexItem>
                <FlexItem style={{ maxWidth: '32px' }}>
                    <ToggleControl
                        checked={loopTemplatesSameHeight}
                        onChange={onChangeToggleControl(
                            'loopTemplatesSameHeight'
                        )}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            <p className='customize-control-title-wrapper'>
                <strong>{__('Min Height', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Set the minimum height for the posts.',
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
                value={loopTemplatesImageMinHeight}
                onChange={(val) =>
                    setAttributes({ loopTemplatesImageMinHeight: val })
                }
                min={0}
                max={1000}
                step={1}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <p className='customize-control-title-wrapper'>
                <strong>{__('Max Height', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Set the maximum height for the posts.',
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
                value={loopTemplatesImageMaxHeight}
                onChange={(val) =>
                    setAttributes({ loopTemplatesImageMaxHeight: val })
                }
                min={0}
                max={1000}
                step={1}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <PanelCGS
                title={__('Overlay Color', 'divi-ajax-filter')}
                settings={[
                    {
                        colorValue: loopTemplatesOverlayColor,
                        onColorChange: (val) =>
                            setAttributes({ loopTemplatesOverlayColor: val }),
                        label: __('Overlay Color', 'divi-ajax-filter'),
                    },
                ]}
                colorSettings={[
                    {
                        value: loopTemplatesOverlayColor,
                        onChange: (val) =>
                            setAttributes({ loopTemplatesOverlayColor: val }),
                        label: __('Overlay Color', 'divi-ajax-filter'),
                    },
                ]}
            />
        </>
    );
}
