import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    SelectControl,
    TextControl,
    ToggleControl,
    Tooltip,
    Flex,
    FlexItem,
    Button,
} from '@wordpress/components';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';
import { applyFilters } from '@wordpress/hooks';
import UpgradeToPro from '../../../global/UpgradeToPro';

export default function MainSetting({
    attributes,
    setAttributes,
    onChangeToggleControl,
    fetchedPostTypes,
}) {
    const {
        postType,
        updateType,
        resetText,
        buttonText,
        inlineButtons,
        updateCount: updateCountRaw,
        initiallyLoadedPosts,
        synchronize,
    } = attributes;

    // Normalize for backward compat: old boolean true->on, false->off
    const updateCount =
        typeof updateCountRaw === 'boolean'
            ? updateCountRaw
                ? 'on'
                : 'off'
            : ['on', 'off', 'none'].includes(updateCountRaw)
              ? updateCountRaw
              : 'on';

    const selectPostTypes = Object.entries(fetchedPostTypes).map(
        ([key, { label, value }]) => ({
            value,
            label,
        })
    );

    // Reset function to restore default values
    const resetSettings = () => {
        setAttributes({
            postType: blockJSON?.attributes?.postType?.default,
            updateType: blockJSON?.attributes?.updateType?.default,
            resetText: blockJSON?.attributes?.resetText?.default,
            buttonText: blockJSON?.attributes?.buttonText?.default,
            inlineButtons: blockJSON?.attributes?.inlineButtons?.default,
            updateCount: blockJSON?.attributes?.updateCount?.default,
            initiallyLoadedPosts:
                blockJSON?.attributes?.initiallyLoadedPosts?.default,
            synchronize: blockJSON?.attributes?.synchronize?.default,
        });
    };

    // Check if attributes differ from default values
    const isDifferentFromDefault = () => {
        return (
            postType !== blockJSON?.attributes?.postType?.default ||
            updateType !== blockJSON?.attributes?.updateType?.default ||
            resetText !== blockJSON?.attributes?.resetText?.default ||
            buttonText !== blockJSON?.attributes?.buttonText?.default ||
            inlineButtons !== blockJSON?.attributes?.inlineButtons?.default ||
            updateCount !== blockJSON?.attributes?.updateCount?.default ||
            initiallyLoadedPosts !==
                blockJSON?.attributes?.initiallyLoadedPosts?.default ||
            synchronize !== blockJSON?.attributes?.synchronize?.default
        );
    };

    return (
        <PanelBody title={__('Main', 'divi-ajax-filter')} initialOpen={true}>
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p className='customize-control-title-wrapper'>
                <strong>{__('Filter Post Type', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Choose the post type you want to filter.',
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
                value={postType}
                options={selectPostTypes}
                onChange={(value) => setAttributes({ postType: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <p className='customize-control-title-wrapper'>
                <strong>
                    {__('Filter Update Method', 'divi-ajax-filter')}
                </strong>
                <Tooltip
                    text={__(
                        'Select when you want the filter to be triggered. This setting allows you to determine whether the filter updates automatically as soon as a user selects a new filter option (On change), or if a manual button click is required to apply the selected filters (On button click).',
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
                value={updateType}
                options={[
                    {
                        label: __('On button click', 'divi-ajax-filter'),
                        value: 'update_button',
                    },
                    {
                        label: __('On change', 'divi-ajax-filter'),
                        value: 'update_field',
                    },
                ]}
                onChange={(value) => setAttributes({ updateType: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <p className='customize-control-title-wrapper'>
                <strong>{__('Reset Button Text', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Enter the text you want to display on the filter button.',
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
                value={resetText}
                onChange={(value) => setAttributes({ resetText: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            {updateType == 'update_button' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Filter Button Text', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Enter the text you want to display on the reset button.',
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
                    <TextControl
                        value={buttonText}
                        onChange={(value) =>
                            setAttributes({ buttonText: value })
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
                                <span>
                                    {__('Inline Buttons?', 'divi-ajax-filter')}
                                </span>
                                <Tooltip
                                    text={__(
                                        'Enable this setting to display the filter and reset buttons side-by-side.',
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
                                checked={inlineButtons}
                                onChange={onChangeToggleControl(
                                    'inlineButtons'
                                )}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                    </Flex>
                </>
            )}

            <p className='customize-control-title-wrapper'>
                <strong>
                    {__(
                        'Update Filter Count',
                        'divi-ajax-filter'
                    )}
                </strong>
                <Tooltip
                    text={__(
                        'Update counts for all filters: Update filter count and empty options for all filter items including the selected one. Do not update the selected filter group counts: Update all filter items except the currently selected filter group. Do not update any filter counts: Do not update any filter counts.',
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
                value={updateCount}
                options={[
                    {
                        label: __(
                            'Update counts for all filters',
                            'divi-ajax-filter'
                        ),
                        value: 'on',
                    },
                    {
                        label: __(
                            'Do not update the selected filter group counts',
                            'divi-ajax-filter'
                        ),
                        value: 'off',
                    },
                    {
                        label: __(
                            'Do not update any filter counts',
                            'divi-ajax-filter'
                        ),
                        value: 'none',
                    },
                ]}
                onChange={(value) => setAttributes({ updateCount: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <p className='customize-control-title-wrapper'>
                <strong>
                    {__(
                        'Filter Initially Loaded Posts Only',
                        'divi-ajax-filter'
                    )}
                </strong>
                <Tooltip
                    text={__(
                        'Enable this option to restrict filtering to the posts initially loaded on the page. When enabled, the filter will only consider the initially loaded posts and ignore any additional posts.',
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
                value={initiallyLoadedPosts}
                options={[
                    { label: __('Yes', 'divi-ajax-filter'), value: 'on' },
                    { label: __('No', 'divi-ajax-filter'), value: 'off' },
                ]}
                onChange={(value) =>
                    setAttributes({ initiallyLoadedPosts: value })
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
                        <span>
                            {__('Synchronize filter items', 'divi-ajax-filter')}
                        </span>
                        <div>
                            {applyFilters(
                                'divi_ajax_filter_upgrade_to_pro_control',
                                <UpgradeToPro
                                    title={__(
                                        'Synchronize filter items',
                                        'divi-ajax-filter'
                                    )}
                                />
                            )}
                            <Tooltip
                                text={__(
                                    'Enable this setting to synchronize the filter items across all filters on the page. When this setting is enabled, the filter items will be synchronized across all filters on the page. This means that when a user selects a filter item in one filter, the same filter item will be selected in all other filters on the page. This setting is useful when you want to ensure that the same filter items are selected across all filters on the page.',
                                    'divi-ajax-filter'
                                )}
                            >
                                <span
                                    className='dashicons dashicons-editor-help'
                                    style={{ cursor: 'pointer' }}
                                />
                            </Tooltip>
                        </div>
                    </Flex>
                </FlexItem>
                <FlexItem style={{ maxWidth: '32px' }}>
                    {applyFilters(
                        'divi_ajax_filter_fp_synchronize_control',
                        <ToggleControl
                            checked={false}
                            disabled={true}
                            __nextHasNoMarginBottom={true}
                        />,
                        { synchronize, onChangeToggleControl }
                    )}
                </FlexItem>
            </Flex>
        </PanelBody>
    );
}
