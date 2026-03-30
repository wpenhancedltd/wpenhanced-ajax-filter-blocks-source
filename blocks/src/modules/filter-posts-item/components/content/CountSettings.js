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
export default function CountSettings({ attributes, onChangeToggleControl }) {
    const {
        filterCountEnable,
        filterCountEnableDuplicationParent,
        filterCountEnableDuplication,
    } = attributes;

    const resetSettings = () => {
        setAttributes({
            filterCountEnable: blockJSON.attributes.filterCountEnable.default,
            filterCountEnableDuplicationParent:
                blockJSON.attributes.filterCountEnableDuplicationParent.default,
            filterCountEnableDuplication:
                blockJSON.attributes.filterCountEnableDuplication.default,
        });
    };
    const isDifferentFromDefault = () => {
        return (
            filterCountEnable !==
                blockJSON.attributes.filterCountEnable.default ||
            filterCountEnableDuplicationParent !==
                blockJSON.attributes.filterCountEnableDuplicationParent
                    .default ||
            filterCountEnableDuplication !==
                blockJSON.attributes.filterCountEnableDuplication.default
        );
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
            <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem isBlock={true}>
                    <Flex justify='space-between' align='center'>
                        <span>{__('Show Count', 'divi-ajax-filter')}</span>
                        <Tooltip
                            text={__(
                                'Display count of posts for each option.',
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
                        checked={filterCountEnable}
                        onChange={onChangeToggleControl('filterCountEnable')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {filterCountEnable && (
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
                                    {__(
                                        'Allow duplication filter count for parent option?',
                                        'divi-ajax-filter'
                                    )}
                                </span>
                                <Tooltip
                                    text={__(
                                        'If enabled, filter count of parent option will be sum of counts for sub options.',
                                        'divi-ajax-filter'
                                    )}
                                >
                                    <span
                                        className='dashicons dashicons-editor-help'
                                        style={{
                                            cursor: 'pointer',
                                        }}
                                    />
                                </Tooltip>
                            </Flex>
                        </FlexItem>
                        <FlexItem style={{ maxWidth: '32px' }}>
                            <ToggleControl
                                checked={filterCountEnableDuplicationParent}
                                onChange={onChangeToggleControl(
                                    'filterCountEnableDuplicationParent'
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
                                <span>
                                    {__(
                                        'Allow duplication filter count for All option?',
                                        'divi-ajax-filter'
                                    )}
                                </span>
                                <Tooltip
                                    text={__(
                                        'If enabled, filter count of All option will be sum of counts for sub options.',
                                        'divi-ajax-filter'
                                    )}
                                >
                                    <span
                                        className='dashicons dashicons-editor-help'
                                        style={{
                                            cursor: 'pointer',
                                        }}
                                    />
                                </Tooltip>
                            </Flex>
                        </FlexItem>
                        <FlexItem style={{ maxWidth: '32px' }}>
                            <ToggleControl
                                checked={filterCountEnableDuplication}
                                onChange={onChangeToggleControl(
                                    'filterCountEnableDuplication'
                                )}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                    </Flex>
                </>
            )}
        </PanelBody>
    );
}
