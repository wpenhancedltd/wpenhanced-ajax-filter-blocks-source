import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    ToggleControl,
    SelectControl,
    RangeControl,
    Tooltip,
    Flex,
    FlexItem,
    Button,
} from '@wordpress/components';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';
import { applyFilters } from '@wordpress/hooks';
import UpgradeToPro from '../../../global/UpgradeToPro';
export default function ExtraSettings({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const { scroll, scrollDevice, scrollSection, scrollFineTune } = attributes;

    const resetSettings = () => {
        setAttributes({
            scroll: blockJSON?.attributes?.scroll?.default,
            scrollDevice: blockJSON?.attributes?.scrollDevice?.default,
            scrollSection: blockJSON?.attributes?.scrollSection?.default,
            scrollFineTune: blockJSON?.attributes?.scrollFineTune?.default,
        });
    };

    const isDifferentFromDefault = () => {
        return (
            scroll !== blockJSON?.attributes?.scroll?.default ||
            scrollDevice !== blockJSON?.attributes?.scrollDevice?.default ||
            scrollSection !== blockJSON?.attributes?.scrollSection?.default ||
            scrollFineTune !== blockJSON?.attributes?.scrollFineTune?.default
        );
    };

    return (
        <PanelBody
            title={__('Extra Settings', 'divi-ajax-filter')}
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
                        <span className='custom-control-label-wrapper'>
                            {__(
                                'Scroll to section after Ajax update',
                                'divi-ajax-filter'
                            )}
                        </span>
                        <div>
                            {applyFilters(
                                'divi_ajax_filter_upgrade_to_pro_control',
                                <UpgradeToPro
                                    title={__(
                                        'Scroll to section after Ajax update',
                                        'divi-ajax-filter'
                                    )}
                                />
                            )}
                            <Tooltip
                                text={__(
                                    'Enable this setting to scroll to the section where the posts are displayed after the Ajax update. This can help users quickly find relevant content and improve the overall user experience.',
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
                        'divi_ajax_filter_fp_scroll_to_section_control',
                        <ToggleControl
                            checked={false}
                            disabled={true}
                            __nextHasNoMarginBottom={true}
                        />,
                        { scroll, onChangeToggleControl }
                    )}
                </FlexItem>
            </Flex>

            {scroll &&
                applyFilters('divi_ajax_filter_fp_scroll_to_section_settings', null, {
                    scrollDevice,
                    scrollSection,
                    scrollFineTune,
                    onChangeToggleControl,
                    setAttributes,
                })}
        </PanelBody>
    );
}
