import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    ToggleControl,
    Tooltip,
    Flex,
    FlexItem,
} from '@wordpress/components';
import blockJSON from './../../block.json';
import ResetPanel from '../../../global/ResetPanel';
export default function EmptyOptionsSettings({
    attributes,
    onChangeToggleControl,
}) {
    const {
        showEmptyOptions,
        hideEmptyOptionsOnLoad,
        displayCurrentTermsOnly,
        hideFilterWhenEmpty,
    } = attributes;

    const resetSettings = () => {
        setAttributes({
            showEmptyOptions: blockJSON.attributes.showEmptyOptions.default,
            hideEmptyOptionsOnLoad:
                blockJSON.attributes.hideEmptyOptionsOnLoad.default,
            displayCurrentTermsOnly:
                blockJSON.attributes.displayCurrentTermsOnly.default,
            hideFilterWhenEmpty:
                blockJSON.attributes.hideFilterWhenEmpty.default,
        });
    };
    const isDifferentFromDefault = () => {
        return (
            showEmptyOptions !==
                blockJSON.attributes.showEmptyOptions.default ||
            hideEmptyOptionsOnLoad !==
                blockJSON.attributes.hideEmptyOptionsOnLoad.default ||
            displayCurrentTermsOnly !==
                blockJSON.attributes.displayCurrentTermsOnly.default ||
            hideFilterWhenEmpty !==
                blockJSON.attributes.hideFilterWhenEmpty.default
        );
    };

    return (
        <PanelBody
            title={__('Empty Options', 'divi-ajax-filter')}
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
                        <span>
                            {__('Show Empty Options', 'divi-ajax-filter')}
                        </span>
                        <Tooltip
                            text={__(
                                'Enable this setting to display filter options that have no values. This applies only to select, radio, and checkbox fields. By default, empty options are hidden.',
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
                        checked={showEmptyOptions}
                        onChange={onChangeToggleControl('showEmptyOptions')}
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
                        <span>
                            {__(
                                'Hide empty options on page load',
                                'divi-ajax-filter'
                            )}
                        </span>
                        <Tooltip
                            text={__(
                                'Enable this setting to hide empty options when the page loads. This setting is useful when you want to display empty options only after a filter is applied.',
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
                        checked={hideEmptyOptionsOnLoad}
                        onChange={onChangeToggleControl(
                            'hideEmptyOptionsOnLoad'
                        )}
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
                        <span className='custom-control-label-wrapper'>
                            {__(
                                'Display Terms only Available to the Current Category or Archive Page? (archive/category pages only)',
                                'divi-ajax-filter'
                            )}
                        </span>
                        <Tooltip
                            text={__(
                                'Enable this setting to display only terms that are available to the current category or archive page. This setting is useful when you want to display only terms that are available in the current category or archive page.',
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
                <FlexItem style={{ maxWidth: '32px', minWidth: '32px' }}>
                    <ToggleControl
                        checked={displayCurrentTermsOnly}
                        onChange={onChangeToggleControl(
                            'displayCurrentTermsOnly'
                        )}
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
                        <span className='custom-control-label-wrapper'>
                            {__(
                                'Hide Filter Item when it has no options',
                                'divi-ajax-filter'
                            )}
                        </span>
                        <Tooltip
                            text={__(
                                'Enable this setting to automatically hide filter items that have no available options. When this setting is active, any filter with no options will be hidden from view.',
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
                        checked={hideFilterWhenEmpty}
                        onChange={onChangeToggleControl('hideFilterWhenEmpty')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>
        </PanelBody>
    );
}
