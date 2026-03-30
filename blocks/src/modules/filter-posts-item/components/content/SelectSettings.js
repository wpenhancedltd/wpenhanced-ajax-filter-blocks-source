import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl, TextControl, Tooltip, Flex, FlexItem } from '@wordpress/components';
import blockJSON from './../../block.json';
import ResetPanel from '../../../global/ResetPanel';

export default function SelectSettings({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const { selectEnableSelect2, selectFirstOptionText } = attributes;

    const resetSettings = () => {
        setAttributes({
            selectEnableSelect2:
                blockJSON.attributes.selectEnableSelect2.default,
            selectFirstOptionText:
                blockJSON.attributes.selectFirstOptionText.default,
        });
    };
    const isDifferentFromDefault = () => {
        return (
            selectEnableSelect2 !==
                blockJSON.attributes.selectEnableSelect2.default ||
            selectFirstOptionText !==
                blockJSON.attributes.selectFirstOptionText.default
        );
    };
    return (
        <PanelBody
            title={__('Select Settings', 'divi-ajax-filter')}
            initialOpen={false}
        >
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
                        <span>{__('Enable Select2?', 'divi-ajax-filter')}</span>
                        <Tooltip
                            text={__(
                                'Enable this setting to use Select2 library for the select input. Make sure to enable on the main form module too',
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
                        checked={selectEnableSelect2}
                        onChange={onChangeToggleControl('selectEnableSelect2')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            <p className='customize-control-title-wrapper'>
                <strong>{__('First Option Text', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Enter the text for the first option of the select input.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <TextControl
                value={selectFirstOptionText}
                onChange={(value) =>
                    setAttributes({ selectFirstOptionText: value })
                }
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />
        </PanelBody>
    );
}