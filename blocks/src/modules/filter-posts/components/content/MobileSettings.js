import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    ToggleControl,
    SelectControl,
    TextControl,
    Tooltip,
    Flex,
    FlexItem,
    Button,
} from '@wordpress/components';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';
import IconSelector from '../../../global/IconSelector';
import { useEffect } from '@wordpress/element';
import { applyFilters } from '@wordpress/hooks';
import UpgradeToPro from '../../../global/UpgradeToPro';

export default function MobileSettings({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        toggle,
        toggleIncludeTablet,
        toggleStyle,
        toggleAutoClose,
        toggleText,
        toggleCloseText,
        toggleIndividualItems,
        toggleIcon,
        toggleStickyPosition,
        mobileButtonsIcon,
    } = attributes;

    const resetSettings = () => {
        setAttributes({
            toggle: blockJSON.attributes.toggle.default,
            toggleIncludeTablet: blockJSON.attributes.toggleIncludeTablet.default,
            toggleStyle: blockJSON.attributes.toggleStyle.default,
            toggleAutoClose: blockJSON.attributes.toggleAutoClose.default,
            toggleText: blockJSON.attributes.toggleText.default,
            toggleCloseText: blockJSON.attributes.toggleCloseText.default,
            toggleIndividualItems:
                blockJSON.attributes.toggleIndividualItems.default,
            toggleStickyPosition:
                blockJSON.attributes.toggleStickyPosition.default,
            mobileButtonsIcon: blockJSON.attributes.mobileButtonsIcon.default,
        });
    };
    useEffect(() => {
        if (!toggle && !toggleIndividualItems) {
            resetSettings();
        }
    }, [toggle, toggleIndividualItems]);

    const isDifferentFromDefault = () => {
        return (
            toggle !== blockJSON.attributes.toggle.default ||
            toggleIncludeTablet !== blockJSON.attributes.toggleIncludeTablet.default ||
            toggleStyle !== blockJSON.attributes.toggleStyle.default ||
            toggleAutoClose !== blockJSON.attributes.toggleAutoClose.default ||
            toggleText !== blockJSON.attributes.toggleText.default ||
            toggleCloseText !== blockJSON.attributes.toggleCloseText.default ||
            toggleIndividualItems !==
                blockJSON.attributes.toggleIndividualItems.default ||
            toggleStickyPosition !==
                blockJSON.attributes.toggleStickyPosition.default ||
            JSON.stringify(mobileButtonsIcon) !== JSON.stringify(blockJSON.attributes.mobileButtonsIcon.default) 
        );
    };
    return (
        <PanelBody
            title={__('Mobile Settings', 'divi-ajax-filter')}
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
                            {__('Toggle Whole Filter?', 'divi-ajax-filter')}
                        </span>
                        <div>
                            {applyFilters(
                                'divi_ajax_filter_upgrade_to_pro_control',
                                <UpgradeToPro
                                    title={__(
                                        'Toggle Whole Filter?',
                                        'divi-ajax-filter'
                                    )}
                                />
                            )}
                            <Tooltip
                                text={__(
                                    'Enable this setting to toggle the whole filter on mobile.',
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
                        </div>
                    </Flex>
                </FlexItem>
                <FlexItem style={{ maxWidth: '32px' }}>
                    {applyFilters(
                        'divi_ajax_filter_fp_mobile_toggle_whole_filter_control',
                        <ToggleControl
                            checked={false}
                            onChange={onChangeToggleControl('toggle')}
                            disabled={true}
                            __nextHasNoMarginBottom={true}
                        />,
                        { toggle, onChangeToggleControl }
                    )}
                </FlexItem>
            </Flex>

            {applyFilters(
                'divi_ajax_filter_fp_mobile_toggle_whole_filter_related_controls',
                null,
                {
                    toggle,
                    toggleIncludeTablet,
                    toggleIndividualItems,
                    setAttributes,
                    toggleStyle,
                    toggleAutoClose,
                    toggleText,
                    toggleCloseText,
                    onChangeToggleControl,
                }
            )}

            <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem isBlock={true}>
                    <Flex justify='space-between' align='center'>
                        <span>
                            {__('Toggle Individual Items?', 'divi-ajax-filter')}
                        </span>
                        <div>
                            {applyFilters(
                                'divi_ajax_filter_upgrade_to_pro_control',
                                <UpgradeToPro
                                    title={__(
                                        'Toggle Individual Items?',
                                        'divi-ajax-filter'
                                    )}
                                />
                            )}
                            <Tooltip
                                text={__(
                                    'Enable this setting to toggle individual filter items on mobile.',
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
                        </div>
                    </Flex>
                </FlexItem>
                <FlexItem style={{ maxWidth: '32px' }}>
                    {applyFilters(
                        'divi_ajax_filter_fp_mobile_toggle_individual_items_control',
                        <ToggleControl
                            checked={false}
                            onChange={onChangeToggleControl(
                                'toggleIndividualItems'
                            )}
                            disabled={true}
                            __nextHasNoMarginBottom={true}
                        />,
                        { toggleIndividualItems, onChangeToggleControl }
                    )}
                </FlexItem>
            </Flex>

            {applyFilters(
                'divi_ajax_filter_fp_mobile_toggle_whole_filter_button_icon_control',
                null,
                {
                    toggle,
                    setAttributes,
                    mobileButtonsIcon,
                    IconSelector,
                }
            )}

            {applyFilters(
                'divi_ajax_filter_fp_mobile_toggle_whole_filter_sticky_toggle_position_control',
                null,
                {
                    toggleStyle,
                    setAttributes,
                    toggleStickyPosition,
                }
            )}
        </PanelBody>
    );
}
