import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    SelectControl,
    ToggleControl,
    Button,
    RangeControl,
    TextControl,
    Tooltip,
    Flex,
    FlexItem,
} from '@wordpress/components';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import IconSelector from '../../../global/IconSelector';
import blockJSON from './../../block.json';
import ResetPanel from '../../../global/ResetPanel';
import { applyFilters } from '@wordpress/hooks';
import UpgradeToPro from '../../../global/UpgradeToPro';

export default function RadioSettings({
    attributes,
    setAttributes,
    onChangeToggleControl,
    fetchedACFFields,
    parentPostType,
}) {
    const {
        radioStyle,
        radioDeselect,
        multipleRelation,
        deselectParentOnChild,
        radioApperance,
        swatchSource,
        swatchAcfName,
        swatchAllImage,
        swatchEnableName,
        swatchNamePosition,
        radioDiviStyle,
        radioInline,
        radioGap,
        radioSpacingHorizontal,
        radioSpacingVertical,
        radioHideAll,
        radioAllLabel,
        radioLimitHeight,
        radioMaxHeight,
        radioMoreText,
        radioLessText,
        radioMoreIcon,
        radioLessIcon,
    } = attributes;

    const selectACFFields = [
        { value: 'none', label: 'Please select an ACF field' },
        ...Object.entries(fetchedACFFields)
            
            .flatMap(([_, fieldGroup]) =>
                Object.entries(fieldGroup.options || {}).map(
                    ([value, { label }]) => ({
                        value,
                        label,
                    })
                )
            ),
    ];

    const setSwatchAllImage = (media) => {
        if (media && media.url) {
            setAttributes({ swatchAllImage: media.url });
        }
    };

    const removeSwatchAllImage = () => {
        setAttributes({ swatchAllImage: '' });
    };

    const resetSettings = () => {
        setAttributes({
            radioStyle: blockJSON.attributes.radioStyle.default,
            radioDeselect: blockJSON.attributes.radioDeselect.default,
            multipleRelation: blockJSON.attributes.multipleRelation.default,
            deselectParentOnChild: blockJSON.attributes.deselectParentOnChild.default,
            radioApperance: blockJSON.attributes.radioApperance.default,
            swatchSource: blockJSON.attributes.swatchSource.default,
            swatchAcfName: blockJSON.attributes.swatchAcfName.default,
            swatchAllImage: blockJSON.attributes.swatchAllImage.default,
            swatchEnableName: blockJSON.attributes.swatchEnableName.default,
            swatchNamePosition: blockJSON.attributes.swatchNamePosition.default,
            radioDiviStyle: blockJSON.attributes.radioDiviStyle.default,
            radioInline: blockJSON.attributes.radioInline.default,
            radioGap: blockJSON.attributes.radioGap.default,
            radioSpacingHorizontal: blockJSON.attributes.radioSpacingHorizontal.default,
            radioSpacingVertical: blockJSON.attributes.radioSpacingVertical.default,
            radioHideAll: blockJSON.attributes.radioHideAll.default,
            radioAllLabel: blockJSON.attributes.radioAllLabel.default,
            radioLimitHeight: blockJSON.attributes.radioLimitHeight.default,
            radioMaxHeight: blockJSON.attributes.radioMaxHeight.default,
            radioMoreText: blockJSON.attributes.radioMoreText.default,
            radioLessText: blockJSON.attributes.radioLessText.default,
            radioMoreIcon: blockJSON.attributes.radioMoreIcon.default,
            radioLessIcon: blockJSON.attributes.radioLessIcon.default,
        });
    };

    const isDifferentFromDefault = () => {
        return (
            radioStyle !== blockJSON.attributes.radioStyle.default ||
            radioDeselect !== blockJSON.attributes.radioDeselect.default ||
            multipleRelation !==
                blockJSON.attributes.multipleRelation.default ||
            deselectParentOnChild !==
                blockJSON.attributes.deselectParentOnChild.default ||
            radioApperance !== blockJSON.attributes.radioApperance.default ||
            swatchSource !== blockJSON.attributes.swatchSource.default ||
            swatchAcfName !== blockJSON.attributes.swatchAcfName.default ||
            swatchAllImage !== blockJSON.attributes.swatchAllImage.default ||
            swatchEnableName !==
                blockJSON.attributes.swatchEnableName.default ||
            swatchNamePosition !==
                blockJSON.attributes.swatchNamePosition.default ||
            radioDiviStyle !== blockJSON.attributes.radioDiviStyle.default ||
            radioInline !== blockJSON.attributes.radioInline.default ||
            radioGap !== blockJSON.attributes.radioGap.default ||
            radioSpacingHorizontal !== blockJSON.attributes.radioSpacingHorizontal.default ||
            radioSpacingVertical !== blockJSON.attributes.radioSpacingVertical.default ||
            radioHideAll !== blockJSON.attributes.radioHideAll.default ||
            radioAllLabel !== blockJSON.attributes.radioAllLabel.default ||
            radioLimitHeight !==
                blockJSON.attributes.radioLimitHeight.default ||
            radioMaxHeight !== blockJSON.attributes.radioMaxHeight.default ||
            radioMoreText !== blockJSON.attributes.radioMoreText.default ||
            radioLessText !== blockJSON.attributes.radioLessText.default ||
            JSON.stringify(radioMoreIcon) !== JSON.stringify(blockJSON.attributes.radioMoreIcon.default) ||
            JSON.stringify(radioLessIcon) !== JSON.stringify(blockJSON.attributes.radioLessIcon.default)
        );
    };
    return (
        <PanelBody
            title={__('Radio / Checkbox Settings', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p className='customize-control-title-wrapper'>
                <strong>{__('Style', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the style for the radio or checkbox input.',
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
                value={radioStyle}
                options={[
                    { label: __('Radio', 'divi-ajax-filter'), value: 'radio' },
                    {
                        label: __(
                            'Checkbox (multiple select)',
                            'divi-ajax-filter'
                        ),
                        value: 'checkbox',
                    },
                ]}
                onChange={(value) => setAttributes({ radioStyle: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            {radioStyle === 'radio' && (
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
                                    'Enable Deselect of Radio Button?',
                                    'divi-ajax-filter'
                                )}
                            </span>
                            <div>
                                {applyFilters(
                                    'divi_ajax_filter_upgrade_to_pro_control',
                                    <UpgradeToPro
                                        title={__(
                                            'Enable Deselect of Radio Button?',
                                            'divi-ajax-filter'
                                        )}
                                    />
                                )}
                                <Tooltip
                                    text={__(
                                        'Enable this setting to allow deselect of radio button.',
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
                            </div>
                        </Flex>
                    </FlexItem>
                    <FlexItem style={{ maxWidth: '32px' }}>
                        {applyFilters(
                            'divi_ajax_filter_fpi_radio_deselect_control',
                            <ToggleControl
                                checked={false}
                                onChange={onChangeToggleControl(
                                    'radioDeselect'
                                )}
                                disabled={true}
                                __nextHasNoMarginBottom={true}
                            />,
                            { radioDeselect, onChangeToggleControl }
                        )}
                    </FlexItem>
                </Flex>
            )}

            {radioStyle === 'checkbox' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Multiple Select Relation', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Select the filter relation for multiple selection Checkbox.',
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
                    <SelectControl
                        value={multipleRelation}
                        options={[
                            {
                                label: __('AND', 'divi-ajax-filter'),
                                value: 'and',
                            },
                            {
                                label: __('OR', 'divi-ajax-filter'),
                                value: 'or',
                            },
                        ]}
                        onChange={(value) =>
                            setAttributes({ multipleRelation: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                    <Flex align='center' style={{ marginTop: '12px' }}>
                        <FlexItem style={{ flexGrow: 1 }}>
                            <Flex align='center' gap={1}>
                                <div className='customize-control-title-wrapper'>
                                    <strong>
                                        {__(
                                            'Deselect Parent When Child Selected',
                                            'divi-ajax-filter'
                                        )}
                                    </strong>
                                </div>
                                <div>
                                    <Tooltip
                                        text={__(
                                            'When a subcategory is selected, automatically uncheck its parent categories so results narrow to the subcategory. Sibling categories can still be multi-selected.',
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
                                </div>
                            </Flex>
                        </FlexItem>
                        <FlexItem style={{ maxWidth: '32px' }}>
                            <ToggleControl
                                checked={deselectParentOnChild}
                                onChange={onChangeToggleControl(
                                    'deselectParentOnChild'
                                )}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                    </Flex>
                </>
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Apperance', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the apperance for the radio or checkbox input.',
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
                value={radioApperance}
                options={applyFilters('divi_ajax_filter_fpi_radio_appearance_options', [
                    {
                        label: __('Normal', 'divi-ajax-filter'),
                        value: 'normal',
                    },
                    {
                        label: __('Clean [PRO]', 'divi-ajax-filter'),
                        value: 'radio_appearance_pro',
                        disabled: true,
                    },
                    {
                        label: __('Buttons', 'divi-ajax-filter'),
                        value: 'buttons',
                    },
                    {
                        label: __('Select Drop Down', 'divi-ajax-filter'),
                        value: 'select',
                    },
                    {
                        label: __(
                            'Image Swatches (Taxonomy/Term Only)',
                            'divi-ajax-filter'
                        ),
                        value: 'image_swatch',
                    },
                ])}
                onChange={(value) => setAttributes({ radioApperance: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            {radioApperance === 'image_swatch' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Image Swatch Source', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Select the source of the image swatches.',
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
                    <SelectControl
                        value={swatchSource}
                        options={[
                            {
                                label: __(
                                    'ACF Image Field',
                                    'divi-ajax-filter'
                                ),
                                value: 'acf',
                            },
                            {
                                label: __(
                                    'WooCommerce Category Image',
                                    'divi-ajax-filter'
                                ),
                                value: 'woo',
                            },
                        ]}
                        onChange={(value) =>
                            setAttributes({ swatchSource: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    {swatchSource === 'acf' && (
                        <>
                            <p className='customize-control-title-wrapper'>
                                <strong>
                                    {__(
                                        'ACF Image Field Name',
                                        'divi-ajax-filter'
                                    )}
                                </strong>
                                <Tooltip
                                    text={__(
                                        'Enter the ACF field name for the image swatches.',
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
                            <SelectControl
                                value={swatchAcfName}
                                options={selectACFFields}
                                onChange={(value) =>
                                    setAttributes({ swatchAcfName: value })
                                }
                                __nextHasNoMarginBottom={true}
                                __next40pxDefaultSize={true}
                            />
                        </>
                    )}

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('All Option Image', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose the image for the "All" option.',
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
                    <MediaUploadCheck>
                        <MediaUpload
                            onSelect={setSwatchAllImage}
                            allowedTypes={['image']}
                            render={({ open }) => (
                                <Button onClick={open} isPrimary>
                                    {swatchAllImage
                                        ? __(
                                              'Replace All Option Image',
                                              'divi-ajax-filter'
                                          )
                                        : __(
                                              'Select All Option Image',
                                              'divi-ajax-filter'
                                          )}
                                </Button>
                            )}
                        />
                    </MediaUploadCheck>
                    {swatchAllImage && (
                        <div
                            style={{ marginTop: '10px', marginBottom: '10px' }}
                        >
                            <img
                                src={swatchAllImage}
                                alt={__(
                                    'Custom Icon Preview',
                                    'divi-ajax-filter'
                                )}
                                style={{
                                    maxWidth: '100%',
                                    height: 'auto',
                                    border: '1px solid #ccc',
                                }}
                            />

                            <div style={{ marginTop: '10px' }}>
                                <Button
                                    isDestructive
                                    variant='secondary'
                                    onClick={removeSwatchAllImage}
                                >
                                    {__(
                                        'Remove All Option Image',
                                        'divi-ajax-filter'
                                    )}
                                </Button>
                            </div>
                        </div>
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
                                    {__(
                                        'Show Swatch Name?',
                                        'divi-ajax-filter'
                                    )}
                                </span>
                                <Tooltip
                                    text={__(
                                        'Enable this setting to show the name of the swatch.',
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
                                checked={swatchEnableName}
                                onChange={onChangeToggleControl(
                                    'swatchEnableName'
                                )}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                    </Flex>

                    {swatchEnableName && radioInline && (
                        <>
                            <p className='customize-control-title-wrapper'>
                                <strong>
                                    {__(
                                        'Swatch Name Position',
                                        'divi-ajax-filter'
                                    )}
                                </strong>
                                <Tooltip
                                    text={__(
                                        'Select the position of the swatch name.',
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
                            <SelectControl
                                value={swatchNamePosition}
                                options={[
                                    {
                                        label: __('Above', 'divi-ajax-filter'),
                                        value: 'above',
                                    },
                                    {
                                        label: __('Below', 'divi-ajax-filter'),
                                        value: 'below',
                                    },
                                ]}
                                onChange={(value) =>
                                    setAttributes({ swatchNamePosition: value })
                                }
                                __nextHasNoMarginBottom={true}
                                __next40pxDefaultSize={true}
                            />
                        </>
                    )}
                </>
            )}

            {radioApperance === 'tick_box' && radioStyle === 'radio' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Divi Style', 'divi-ajax-filter')}</strong>
                        <Tooltip
                            text={__(
                                'Select the style for the Divi radio to be their checkbox or radio style regardless if you have it as a checkbox or radio style.',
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
                    <SelectControl
                        value={radioDiviStyle}
                        options={[
                            {
                                label: __('Radio', 'divi-ajax-filter'),
                                value: 'radio',
                            },
                            {
                                label: __('Check', 'divi-ajax-filter'),
                                value: 'check',
                            },
                        ]}
                        onChange={(value) =>
                            setAttributes({ radioDiviStyle: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem isBlock={true}>
                    <Flex justify='space-between' align='center'>
                        <span>{__('Inline', 'divi-ajax-filter')}</span>
                        <Tooltip
                            text={__(
                                'Choose if you want the checkboxes to be inline or on their own line.',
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
                        checked={radioInline}
                        onChange={onChangeToggleControl('radioInline')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {radioInline && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Gap Between each item', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Enter the gap between each item.',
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
                    <RangeControl
                        value={radioGap}
                        onChange={(value) => setAttributes({ radioGap: value })}
                        min={0}
                        max={100}
                        step={1}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Horizontal Spacing', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Space between options (margin-right).',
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
                    <RangeControl
                        value={radioSpacingHorizontal}
                        onChange={(value) =>
                            setAttributes({ radioSpacingHorizontal: value })
                        }
                        min={0}
                        max={100}
                        step={1}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Vertical Spacing', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Space between rows (margin-bottom).',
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
                    <RangeControl
                        value={radioSpacingVertical}
                        onChange={(value) =>
                            setAttributes({ radioSpacingVertical: value })
                        }
                        min={0}
                        max={100}
                        step={1}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem isBlock={true}>
                    <Flex justify='space-between' align='center'>
                        <span>{__('Hide All option', 'divi-ajax-filter')}</span>
                        <Tooltip
                            text={__(
                                'Enable this setting to hide the "All" option.',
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
                        checked={radioHideAll}
                        onChange={onChangeToggleControl('radioHideAll')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            { !radioHideAll && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('All Label Text', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Enter the label for the "All" option.',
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
                        value={radioAllLabel}
                        onChange={(value) =>
                            setAttributes({ radioAllLabel: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem isBlock={true}>
                    <Flex justify='space-between' align='center'>
                        <span>{__('Limit Height', 'divi-ajax-filter')}</span>
                        <div>
                            {applyFilters(
                                'divi_ajax_filter_upgrade_to_pro_control',
                                <UpgradeToPro
                                    title={__(
                                        'Limit Height',
                                        'divi-ajax-filter'
                                    )}
                                />
                            )}
                            <Tooltip
                                text={__(
                                    'If you want to limit the height of the filters with an option to toggle more, enable this.',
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
                        'divi_ajax_filter_fpi_limit_height_control',
                        <ToggleControl
                            checked={false}
                            onChange={onChangeToggleControl('radioLimitHeight')}
                            disabled={true}
                            __nextHasNoMarginBottom={true}
                        />,
                        { radioLimitHeight, onChangeToggleControl }
                    )}
                </FlexItem>
            </Flex>

            {applyFilters(
                'divi_ajax_filter_fpi_limit_height_show_more_less_text_icon_controls',
                null,
                {
                    radioLimitHeight,
                    radioMaxHeight,
                    setAttributes,
                    radioMoreText,
                    radioLessText,
                    radioMoreIcon,
                    radioLessIcon,
                    IconSelector,
                }
            )}
        </PanelBody>
    );
}
