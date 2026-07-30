import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    TextControl,
    Tooltip,
    ToggleControl,
    Flex,
    FlexItem,
} from '@wordpress/components';
import blockJSON from '../../block.json';
import ResetPanel from '../../../global/ResetPanel';
import { applyFilters } from '@wordpress/hooks';
import UpgradeToPro from '../../../global/UpgradeToPro';
export default function ExtraSettingsPanel({
    attributes,
    setAttributes,
    onChangeToggleControl,
    renderSelect,
}) {
    const {
        linkWholeGrid,
        linkWholeGridExternal,
        externalACF,
        linkWholeGridNewTab,
        showInSection,
        contentSectionSelector,
        showSameRowMobile,
    } = attributes;
    const isDifferentFromDefault = () => {
        return (
            linkWholeGrid !== blockJSON.attributes.linkWholeGrid.default ||
            linkWholeGridExternal !==
                blockJSON.attributes.linkWholeGridExternal.default ||
            externalACF !== blockJSON.attributes.externalACF.default ||
            linkWholeGridNewTab !==
                blockJSON.attributes.linkWholeGridNewTab.default ||
            showInSection !== blockJSON.attributes.showInSection.default ||
            contentSectionSelector !==
                blockJSON.attributes.contentSectionSelector.default ||
            showSameRowMobile !== blockJSON.attributes.showSameRowMobile.default
        );
    };
    const resetSettings = () => {
        setAttributes({
            linkWholeGrid: blockJSON.attributes.linkWholeGrid.default,
            linkWholeGridExternal:
                blockJSON.attributes.linkWholeGridExternal.default,
            externalACF: blockJSON.attributes.externalACF.default,
            linkWholeGridNewTab:
                blockJSON.attributes.linkWholeGridNewTab.default,
            showInSection: blockJSON.attributes.showInSection.default,
            contentSectionSelector:
                blockJSON.attributes.contentSectionSelector.default,
            showSameRowMobile: blockJSON.attributes.showSameRowMobile.default,
        });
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
                        <span>
                            {__(
                                'Link Each Layout to Single Page',
                                'divi-ajax-filter'
                            )}
                        </span>
                        <Tooltip
                            text={__(
                                'Enable this if you want to link each loop layout to the single post.',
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
                        checked={linkWholeGrid}
                        onChange={onChangeToggleControl('linkWholeGrid')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {linkWholeGrid && (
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
                                        'Link to External URL',
                                        'divi-ajax-filter'
                                    )}
                                </span>
                                <div>
                                    {applyFilters(
                                        'divi_ajax_filter_upgrade_to_pro_control',
                                        <UpgradeToPro
                                            title={__(
                                                'Link to External URL',
                                                'divi-ajax-filter'
                                            )}
                                        />
                                    )}
                                    <Tooltip
                                        text={__(
                                            'Enable this if you want to open the link to an external URL instead of the single post page.',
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
                                'divi_ajax_filter_al_link_whole_grid_external_control',
                                <ToggleControl
                                    checked={linkWholeGridExternal}
                                    onChange={onChangeToggleControl(
                                        'linkWholeGridExternal'
                                    )}
                                    disabled={true}
                                    __nextHasNoMarginBottom={true}
                                />,
                                { linkWholeGridExternal, onChangeToggleControl }
                            )}
                        </FlexItem>
                    </Flex>

                    {linkWholeGridExternal &&
                        applyFilters(
                            'divi_ajax_filter_al_link_whole_grid_external_acf_control',
                            null,
                            { renderSelect, externalACF, setAttributes }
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
                                    {__('Open in New Tab', 'divi-ajax-filter')}
                                </span>
                                <Tooltip
                                    text={__(
                                        'Enable this if you want to open the link in a new tab.',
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
                                checked={linkWholeGridNewTab}
                                onChange={onChangeToggleControl(
                                    'linkWholeGridNewTab'
                                )}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                    </Flex>
                </>
            )}

            {/* <Flex align="center" justify="flex-start">
                <FlexItem style={{ maxWidth: '32px'}}>
                    <ToggleControl
                        checked={showInSection}
                        onChange={onChangeToggleControl('showInSection')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
                <FlexItem>
                    <span>
                        {__('Show Details in the Same Page', 'divi-ajax-filter')}
                    </span>
                    <Tooltip text={__('Enable this setting to show the details in the same page rather than going to a single post page to see it.', 'divi-ajax-filter')} >
                        <span
                            className="dashicons dashicons-editor-help"
                            style={{ cursor: 'pointer', fontSize: '16px' }}
                        />
                    </Tooltip>
                </FlexItem>
            </Flex>

            {showInSection && (
                <>
                    <p>
                        <strong>
                            {__('Content Wrapper Selector', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip text={__('Enter the selector (ID or Class name) where you want the content to appear on the same page.', 'divi-ajax-filter')}>
                            <span className="dashicons dashicons-editor-help" style={{ cursor: 'pointer', marginLeft: '5px' }}></span>
                        </Tooltip>
                    </p>
                    <TextControl
                        value={contentSectionSelector}
                        onChange={(value) => setAttributes({ contentSectionSelector: value })}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <Flex align="center" justify="flex-start">
                        <FlexItem style={{ maxWidth: '32px'}}>
                            <ToggleControl
                                checked={showSameRowMobile}
                                onChange={onChangeToggleControl('showSameRowMobile')}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                        <FlexItem>
                            <span>
                                {__('Show in Same Row on Mobile', 'divi-ajax-filter')}
                            </span>
                            <Tooltip text={__('Enable this setting to show the details in the same row on mobile rather than the wrapper chosen above.', 'divi-ajax-filter')} >
                                <span
                                    className="dashicons dashicons-editor-help"
                                    style={{ cursor: 'pointer', fontSize: '16px' }}
                                />
                            </Tooltip>
                        </FlexItem>
                    </Flex>
                </>
            )} */}
        </PanelBody>
    );
}
