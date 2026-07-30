import { __ } from '@wordpress/i18n';
import { PanelBody, TextControl, ToggleControl, RangeControl, Tooltip, Flex, FlexItem } from '@wordpress/components';
import blockJSON from './../../block.json';
import ResetPanel from '../../../global/ResetPanel';

export default function SearchSettings({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const { searchPlaceholder, searchMakeNumber, searchBrowserAutocomplete, searchTypingDelay } =
        attributes;

    const resetSettings = () => {
        setAttributes({
            searchPlaceholder: blockJSON.attributes.searchPlaceholder.default,
            searchMakeNumber: blockJSON.attributes.searchMakeNumber.default,
            searchBrowserAutocomplete: blockJSON.attributes.searchBrowserAutocomplete.default,
            searchTypingDelay: blockJSON.attributes.searchTypingDelay.default,
        });
    };
    const isDifferentFromDefault = () => {
        return (
            searchPlaceholder !==
                blockJSON.attributes.searchPlaceholder.default ||
            searchMakeNumber !==
                blockJSON.attributes.searchMakeNumber.default ||
            searchBrowserAutocomplete !==
                blockJSON.attributes.searchBrowserAutocomplete.default ||
            searchTypingDelay !== blockJSON.attributes.searchTypingDelay.default
        );
    };
    return (
        <PanelBody
            title={__('Search Settings', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p className='customize-control-title-wrapper'>
                <strong>{__('Placeholder Text', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Enter the placeholder text for the search input.',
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
                value={searchPlaceholder}
                onChange={(value) =>
                    setAttributes({ searchPlaceholder: value })
                }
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
                    <span>{__('Enable Number Input', 'divi-ajax-filter')}</span>
                    <Tooltip
                        text={__(
                            'Enable this setting to make the search input a number input.',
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
                        checked={searchMakeNumber}
                        onChange={onChangeToggleControl('searchMakeNumber')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem isBlock={true}>
                    <Flex justify='space-between' align='center'>
                    <span>{__('Browser Autocomplete', 'divi-ajax-filter')}</span>
                    <Tooltip
                        text={__(
                            'Allow the browser to show previous search suggestions. Turn this off if you see unwanted suggestions from WordPress or other searches.',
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
                        checked={searchBrowserAutocomplete}
                        onChange={onChangeToggleControl('searchBrowserAutocomplete')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            <p className='customize-control-title-wrapper'>
                <strong>{__('Typing Delay (ms)', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Delay in milliseconds before the search is triggered.',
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
                value={searchTypingDelay}
                onChange={(value) =>
                    setAttributes({ searchTypingDelay: value })
                }
                min={0}
                max={5000}
                step={1}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />
        </PanelBody>
    );
}