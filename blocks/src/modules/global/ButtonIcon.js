import { __ } from '@wordpress/i18n';
import {
    ToggleControl,
    SelectControl,
    Tooltip,
    Flex,
    FlexItem,
} from '@wordpress/components';
import { 
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';

import IconSelector from './IconSelector';

export default function ButtonIcon({
    onChangeToggleControl,
    iconVisibility,
    iconVisibilityAttribute,
    buttonIcon,
    setButtonIcon,
    buttonIconColor,
    setButtonIconColor,
    buttonIconPlacement,
    setButtonIconPlacement,
    buttonIconShowOnHover,
    buttonIconShowOnHoverAttribute,
}) {
    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;

    return (
        <>
            <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem isBlock={true}>
                    <Flex justify='space-between' align='center'>
                        <span>
                            {__('Show Button Icon', 'divi-ajax-filter')}
                        </span>
                        <Tooltip
                            text={__(
                                'When enabled, this will add a custom icon within the button.',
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
                        checked={iconVisibility}
                        onChange={onChangeToggleControl(
                            iconVisibilityAttribute
                        )}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {iconVisibility && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Button Icon', 'divi-ajax-filter')}</strong>
                        <Tooltip
                            text={__(
                                'Choose an icon to display inside the button. You can change or remove it as needed.',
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
                    <IconSelector value={buttonIcon} onChange={setButtonIcon} />

                    <PanelCGS
                        title={__('Button Icon Color', 'divi-ajax-filter')}
                        settings={[
                            {
                                colorValue: buttonIconColor,
                                onColorChange: setButtonIconColor,
                                label: __('Button Icon Color', 'divi-ajax-filter'),
                            },
                        ]}
                        colorSettings={[
                            {
                                value: buttonIconColor,
                                onChange: setButtonIconColor,
                                label: __('Button Icon Color', 'divi-ajax-filter'),
                            },
                        ]}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Button Icon Placement ', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose where the button icon should be displayed within the button.',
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
                    <SelectControl
                        value={buttonIconPlacement}
                        options={[
                            { label: 'Select Icon Placement', value: '' },
                            { label: 'Right', value: 'right' },
                            { label: 'Left', value: 'left' },
                        ]}
                        onChange={setButtonIconPlacement}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <Flex
                        direction='column'
                        gap='8px'
                        style={{ marginBottom: '16px' }}
                        justify='flex-start'
                    >
                        <FlexItem isBlock={true}>
                            <Flex justify='space-between' align='center'>
                                <span>
                                    {__(
                                        'Only Show Icon On Hover for Button',
                                        'divi-ajax-filter'
                                    )}
                                </span>
                                <Tooltip
                                    text={__(
                                        'By default, button icons are displayed on hover. If you would like button icons to always be displayed, then you can enable this option.',
                                        'divi-ajax-filter'
                                    )}
                                >
                                    <span
                                        className='dashicons dashicons-editor-help'
                                        style={{
                                            cursor: 'pointer'
                                        }}
                                    />
                                </Tooltip>
                            </Flex>
                        </FlexItem>
                        <FlexItem style={{ maxWidth: '32px' }}>
                            <ToggleControl
                                checked={buttonIconShowOnHover}
                                onChange={onChangeToggleControl(
                                    buttonIconShowOnHoverAttribute
                                )}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                    </Flex>
                </>
            )}
        </>
    );
}
