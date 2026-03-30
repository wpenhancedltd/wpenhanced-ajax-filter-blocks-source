import { __ } from '@wordpress/i18n';
import { Tooltip } from '@wordpress/components';
import { __experimentalUnitControl as UnitControl } from '@wordpress/components';

import TextAlignment from './TextAlignment';

export default function Sizing({ attributes = {}, setAttributes }) {
    
    const getAttr = (name) => attributes?.[name] ?? 0;
    const setAttr = (name, value) => {
        setAttributes({
            ...attributes,
            [name]: value,
        });
    };

    return (
        <>
            <p className='customize-control-title-wrapper'>
                <strong>{__('Width', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'By default, elements will extend the full width of their parent element. If you would like to set a custom static width, you can do so using this option.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <UnitControl
                value={getAttr('Width')}
                onChange={(val) => setAttr('Width', val)}
                units={[
                    { value: 'px', label: 'px' },
                ]}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <p className='customize-control-title-wrapper'>
                <strong>{__('Max Width', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Setting a maximum width will prevent your element from ever surpassing the defined width value. Maximum width can be used in combination with the standard width setting. Maximum width supersedes the normal width value.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <UnitControl
                value={getAttr('MaxWidth')}
                onChange={(val) => setAttr('MaxWidth', val)}
                units={[
                    { value: 'px', label: 'px' },
                ]}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <TextAlignment
                label={__('Module Alignment', 'divi-ajax-filter')}
                value={getAttr('Align')}
                onChange={(val) => setAttr('Align', val)}
                showJustify={false}
                style={{ marginTop: '15px' }}
            />

            <p className='customize-control-title-wrapper'>
                <strong>{__('Height', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'This sets a static height value for your element. Once set, the height of the element will no longer be determined by its inner content. Content that exceeds the static height of the element will overflow the element wrapper.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <UnitControl
                value={getAttr('Height')}
                onChange={(val) => setAttr('Height', val)}
                units={[
                    { value: 'px', label: 'px' },
                ]}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <p className='customize-control-title-wrapper'>
                <strong>{__('Min Height', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'When a minimum height is set, the element will always have a height of at least the amount defined. This supersedes smaller static height values. Unlike height, minimum height does not result in content overflow and will allow the height of your element to remain dynamic.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <UnitControl
                value={getAttr('MinHeight')}
                onChange={(val) => setAttr('MinHeight', val)}
                units={[
                    { value: 'px', label: 'px' },
                ]}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <p className='customize-control-title-wrapper'>
                <strong>{__('Max Height', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Setting a maximum height will prevent your element from ever surpassing the defined height value. As your module content increases and surpasses the maximum height, it will overflow the element wrapper.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <UnitControl
                value={getAttr('MaxHeight')}
                onChange={(val) => setAttr('MaxHeight', val)}
                units={[
                    { value: 'px', label: 'px' },
                ]}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />
        </>
    );
}