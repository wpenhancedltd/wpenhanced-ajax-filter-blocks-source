import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    TextControl,
    ToggleControl,
    Tooltip,
    Flex,
    FlexItem,
} from '@wordpress/components';
import blockJSON from './../../block.json';
import ResetPanel from '../../../global/ResetPanel';
import { applyFilters } from '@wordpress/hooks';
import UpgradeToPro from '../../../global/UpgradeToPro';

export default function ConditionalLogicSettings({
    clientId,
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        conditionalID,
        conditionalTitle,
        conditionalEnable,
        conditionalRelation,
        conditionalRules,
    } = attributes;

    const resetSettings = () => {
        setAttributes({
            conditionalID: blockJSON.attributes.conditionalID.default,
            conditionalTitle: blockJSON.attributes.conditionalTitle.default,
            conditionalEnable: blockJSON.attributes.conditionalEnable.default,
            conditionalRelation:
                blockJSON.attributes.conditionalRelation.default,
            conditionalRules: blockJSON.attributes.conditionalRules.default,
        });
    };
    const isDifferentFromDefault = () => {
        return (
            conditionalID !== blockJSON.attributes.conditionalID.default ||
            conditionalTitle !==
                blockJSON.attributes.conditionalTitle.default ||
            conditionalEnable !==
                blockJSON.attributes.conditionalEnable.default ||
            conditionalRelation !==
                blockJSON.attributes.conditionalRelation.default ||
            JSON.stringify(conditionalRules) !==
                JSON.stringify(blockJSON.attributes.conditionalRules.default)
        );
    };

    return (
        <PanelBody
            title={__('Conditional Logic', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p className='customize-control-title-wrapper'>
                <strong>{__('Logic ID', 'divi-ajax-filter')}</strong>
                <div>
                    {applyFilters(
                        'divi_ajax_filter_upgrade_to_pro_control',
                        <UpgradeToPro
                            title={__('Logic ID', 'divi-ajax-filter')}
                        />
                    )}
                    <Tooltip
                        text={__(
                            'Define the unique ID of this field. You should use only English characters without special characters and spaces.',
                            'divi-ajax-filter'
                        )}
                    >
                        <span
                            className='dashicons dashicons-editor-help'
                            style={{ cursor: 'pointer', marginLeft: '5px' }}
                        ></span>
                    </Tooltip>
                </div>
            </p>
            {applyFilters(
                'divi_ajax_filter_fpi_conditional_id_control',
                <TextControl
                    value={conditionalID}
                    onChange={(value) =>
                        setAttributes({ conditionalID: value })
                    }
                    disabled={true}
                    __nextHasNoMarginBottom={true}
                    __next40pxDefaultSize={true}
                />,
                { conditionalID, setAttributes }
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Logic Title', 'divi-ajax-filter')}</strong>
                <div>
                    {applyFilters(
                        'divi_ajax_filter_upgrade_to_pro_control',
                        <UpgradeToPro
                            title={__('Logic Title', 'divi-ajax-filter')}
                        />
                    )}
                    <Tooltip
                        text={__(
                            'Define the title of this field. This title will be shown in the admin panel.',
                            'divi-ajax-filter'
                        )}
                    >
                        <span
                            className='dashicons dashicons-editor-help'
                            style={{ cursor: 'pointer', marginLeft: '5px' }}
                        ></span>
                    </Tooltip>
                </div>
            </p>
            {applyFilters(
                'divi_ajax_filter_fpi_conditional_title_control',
                <TextControl
                    value={conditionalTitle}
                    onChange={(value) =>
                        setAttributes({ conditionalTitle: value })
                    }
                    disabled={true}
                    __nextHasNoMarginBottom={true}
                    __next40pxDefaultSize={true}
                />,
                { conditionalTitle, setAttributes }
            )}

            <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem isBlock={true}>
                    <Flex justify='space-between' align='center'>
                        <span>{__('Enable', 'divi-ajax-filter')}</span>
                        <div>
                            {applyFilters(
                                'divi_ajax_filter_upgrade_to_pro_control',
                                <UpgradeToPro
                                    title={__('Enable', 'divi-ajax-filter')}
                                />
                            )}
                            <Tooltip
                                text={__(
                                    'Enable this setting to apply conditional logic for this field.',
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
                        'divi_ajax_filter_fpi_conditional_enable_control',
                        <ToggleControl
                            checked={false}
                            onChange={onChangeToggleControl(
                                'conditionalEnable'
                            )}
                            disabled={true}
                            __nextHasNoMarginBottom={true}
                        />,
                        { conditionalEnable, onChangeToggleControl }
                    )}
                </FlexItem>
            </Flex>

            {applyFilters('divi_ajax_filter_fpi_conditional_enable_related_controls', null, {
                clientId,
                setAttributes,
                conditionalEnable,
                conditionalRelation,
                conditionalRules,
            })}
        </PanelBody>
    );
}
