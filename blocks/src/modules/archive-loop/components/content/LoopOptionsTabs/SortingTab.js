import { __ } from '@wordpress/i18n';
import { SelectControl, TextControl, Tooltip } from '@wordpress/components';
import blockJSON from '../../../block.json';
import ResetPanel from '../../../../global/ResetPanel';
import { applyFilters } from '@wordpress/hooks';
import UpgradeToPro from '../../../../global/UpgradeToPro';

export default function SortingTab({
    attributes,
    setAttributes,
    renderSelect,
}) {
    const {
        postSortOrder,
        postOrderBy,
        postSortOrderACF,
        postSortOrderACFType,
        postSortOrderDatePicker,
        postSortOrderDatePickerMethod,
        postSortOrderDatePickerCustomDay,
        postSortOrderDatePickerEndField,
        postSecondarySortOrder,
        postSecondaryOrderBy,
        postSecondarySortOrderACF,
        postSecondarySortOrderACFType,
        postSecondarySortOrderDatePicker,
    } = attributes;

    const isDifferentFromDefault = () => {
        return (
            postSortOrder !== blockJSON.attributes.postSortOrder.default ||
            postOrderBy !== blockJSON.attributes.postOrderBy.default ||
            postSortOrderACF !==
                blockJSON.attributes.postSortOrderACF.default ||
            postSortOrderACFType !==
                blockJSON.attributes.postSortOrderACFType.default ||
            postSortOrderDatePicker !==
                blockJSON.attributes.postSortOrderDatePicker.default ||
            postSortOrderDatePickerMethod !==
                blockJSON.attributes.postSortOrderDatePickerMethod.default ||
            postSortOrderDatePickerCustomDay !==
                blockJSON.attributes.postSortOrderDatePickerCustomDay.default ||
            postSortOrderDatePickerEndField !==
                blockJSON.attributes.postSortOrderDatePickerEndField.default ||
            postSecondarySortOrder !==
                blockJSON.attributes.postSecondarySortOrder.default ||
            postSecondaryOrderBy !==
                blockJSON.attributes.postSecondaryOrderBy.default ||
            postSecondarySortOrderACF !==
                blockJSON.attributes.postSecondarySortOrderACF.default ||
            postSecondarySortOrderACFType !==
                blockJSON.attributes.postSecondarySortOrderACFType.default ||
            postSecondarySortOrderDatePicker !==
                blockJSON.attributes.postSecondarySortOrderDatePicker.default
        );
    };
    const resetSettings = () => {
        setAttributes({
            postSortOrder: blockJSON.attributes.postSortOrder.default,
            postOrderBy: blockJSON.attributes.postOrderBy.default,
            postSortOrderACF: blockJSON.attributes.postSortOrderACF.default,
            postSortOrderACFType:
                blockJSON.attributes.postSortOrderACFType.default,
            postSortOrderDatePicker:
                blockJSON.attributes.postSortOrderDatePicker.default,
            postSortOrderDatePickerMethod:
                blockJSON.attributes.postSortOrderDatePickerMethod.default,
            postSortOrderDatePickerCustomDay:
                blockJSON.attributes.postSortOrderDatePickerCustomDay.default,
            postSortOrderDatePickerEndField:
                blockJSON.attributes.postSortOrderDatePickerEndField.default,
            postSecondarySortOrder:
                blockJSON.attributes.postSecondarySortOrder.default,
            postSecondaryOrderBy:
                blockJSON.attributes.postSecondaryOrderBy.default,
            postSecondarySortOrderACF:
                blockJSON.attributes.postSecondarySortOrderACF.default,
            postSecondarySortOrderACFType:
                blockJSON.attributes.postSecondarySortOrderACFType.default,
            postSecondarySortOrderDatePicker:
                blockJSON.attributes.postSecondarySortOrderDatePicker.default,
        });
    };

    return (
        <>
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p>
                {__(
                    'Choose how the posts are sorted as well as showing posts based on date.',
                    'divi-ajax-filter'
                )}
            </p>
            <p className='customize-control-title-wrapper'>
                <strong>{__('Sort Order', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the sorting criteria for the loop.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            {applyFilters(
                'divi_ajax_filter_al_sort_order_control',
                <SelectControl
                    value={postSortOrder}
                    options={[
                        {
                            label: __('Published Date', 'divi-ajax-filter'),
                            value: 'date',
                        },
                        {
                            label: __('Relevance', 'divi-ajax-filter'),
                            value: 'relevance',
                        },
                        {
                            label: __('Title', 'divi-ajax-filter'),
                            value: 'title',
                        },
                        { label: __('ID', 'divi-ajax-filter'), value: 'ID' },
                        {
                            label: __('Random', 'divi-ajax-filter'),
                            value: 'rand',
                        },
                        {
                            label: __('Menu Order', 'divi-ajax-filter'),
                            value: 'menu_order',
                        },
                        {
                            label: __('Name', 'divi-ajax-filter'),
                            value: 'name',
                        },
                        {
                            label: __('Modified', 'divi-ajax-filter'),
                            value: 'modified',
                        },
                        // Conditionally include ACF options
                        ...(divi_ajax_filter_global_data?.isAcfActive ? [
                            {
                                label: __('ACF Field [PRO]1', 'divi-ajax-filter'),
                                value: 'acf_pro',
                                disabled: true,
                            },
                            {
                                label: __(
                                    'ACF Date Picker [PRO]1',
                                    'divi-ajax-filter'
                                ),
                                value: 'acf_date_picker_pro',
                                disabled: true,
                            },
                        ] : []),
                        {
                            label: __('Custom Field [PRO]', 'divi-ajax-filter'),
                            value: 'custom_field_pro',
                            disabled: true,
                        },
                        {
                            label: __('Linked Posts Order', 'divi-ajax-filter'),
                            value: 'post__in',
                        },
                    ]}
                    onChange={(value) =>
                        setAttributes({ postSortOrder: value })
                    }
                    __nextHasNoMarginBottom={true}
                    __next40pxDefaultSize={true}
                />,
                { postSortOrder, setAttributes }
            )}
            <p className='customize-control-title-wrapper'>
                <strong>{__('Sort Order by', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the order for the sorting criteria.',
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
                value={postOrderBy}
                options={[
                    {
                        label: __('Ascending', 'divi-ajax-filter'),
                        value: 'ASC',
                    },
                    {
                        label: __('Descending', 'divi-ajax-filter'),
                        value: 'DESC',
                    },
                ]}
                onChange={(value) => setAttributes({ postOrderBy: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />
            {postSortOrder === 'acf_field' &&
                applyFilters('divi_ajax_filter_al_sorting_acf_control', null, {
                    setAttributes,
                    postSortOrderACF,
                    postSortOrderACFType,
                    renderSelect,
                })}
            {postSortOrder === 'acf_date_picker' &&
                applyFilters('divi_ajax_filter_al_sorting_acf_date_picker_control', null, {
                    setAttributes,
                    postSortOrderDatePicker,
                    postSortOrderDatePickerMethod,
                    postSortOrderDatePickerEndField,
                    renderSelect,
                })}
            {postSortOrder === 'acf_date_picker' &&
                postSortOrderDatePickerMethod === 'today_future_ongoing' &&
                applyFilters(
                    'daf_al_sorting_acf_date_picker_end_field_control',
                    null,
                    {
                        setAttributes,
                        postSortOrderDatePickerEndField,
                        renderSelect,
                    }
                )}
            {postSortOrder === 'acf_date_picker' &&
                (postSortOrderDatePickerMethod === 'today_30' ||
                    postSortOrderDatePickerMethod === 'past_30') &&
                applyFilters(
                    'divi_ajax_filter_al_sorting_acf_date_picker_custom_day_control',
                    null,
                    {
                        postSortOrderDatePickerMethod,
                        postSortOrderDatePicker,
                        postSortOrderDatePickerCustomDay,
                        setAttributes,
                    }
                )}
            {postSortOrder === 'date' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Published Date Method', 'divi-ajax-filter')}</strong>
                        <div>
                            {applyFilters(
                                'divi_ajax_filter_upgrade_to_pro_control',
                                <UpgradeToPro title={__('Published Date Filtering', 'divi-ajax-filter')} />
                            )}
                            <Tooltip text={__('Filter posts by publication date range.', 'divi-ajax-filter')}>
                                <span className='dashicons dashicons-editor-help' style={{ cursor: 'pointer', marginLeft: '5px' }}></span>
                            </Tooltip>
                        </div>
                    </p>
                    {applyFilters(
                        'divi_ajax_filter_al_published_date_method_control',
                        <SelectControl
                            value="pro_only"
                            options={[
                                { label: __('Upgrade to PRO to unlock', 'divi-ajax-filter'), value: 'pro_only' },
                            ]}
                            onChange={() => {}}
                            disabled={true}
                            __nextHasNoMarginBottom={true}
                        />,
                        { sortOrderPublishedDateMethod: attributes.sortOrderPublishedDateMethod, sortOrderPublishedDateCustomDay: attributes.sortOrderPublishedDateCustomDay, setAttributes }
                    )}
                </>
            )}
            {postSortOrder === 'custom_field' &&
                applyFilters('divi_ajax_filter_al_custom_field_sorting_control', null, {
                    setAttributes,
                    customFieldMetaKey: attributes.customFieldMetaKey,
                    customFieldSortType: attributes.customFieldSortType,
                })}
            <p>
                {__(
                    'Secondary sorting is helpful when you wish to further organize posts after an initial sort. For instance, if you initially sort posts by date and then want to sort them again by a specific ACF Field based on the same date, you can select the appropriate field below.',
                    'divi-ajax-filter'
                )}
            </p>
            <p className='customize-control-title-wrapper'>
                <strong>
                    {__('Secondary Sort Order', 'divi-ajax-filter')}
                </strong>
                <div>
                    {applyFilters(
                        'divi_ajax_filter_upgrade_to_pro_control',
                        <UpgradeToPro
                            title={__(
                                'Secondary Sort Order',
                                'divi-ajax-filter'
                            )}
                        />
                    )}
                    <Tooltip
                        text={__(
                            'Select the sorting criteria for the loop.',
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
                'divi_ajax_filter_al_secondary_sort_order_control',
                <SelectControl
                    value={postSecondarySortOrder}
                    options={[
                        {
                            label: __('None', 'divi-ajax-filter'),
                            value: 'secondary_sortorder_pro',
                        },
                        {
                            label: __('Published Date', 'divi-ajax-filter'),
                            value: 'secondary_sortorder_pro',
                        },
                        {
                            label: __('ID', 'divi-ajax-filter'),
                            value: 'secondary_sortorder_pro',
                        },
                        {
                            label: __('Title', 'divi-ajax-filter'),
                            value: 'secondary_sortorder_pro',
                        },
                        {
                            label: __('Menu Order', 'divi-ajax-filter'),
                            value: 'secondary_sortorder_pro',
                        },
                        {
                            label: __('Slug', 'divi-ajax-filter'),
                            value: 'secondary_sortorder_pro',
                        },
                        {
                            label: __('Modified', 'divi-ajax-filter'),
                            value: 'secondary_sortorder_pro',
                        },
                        {
                            label: __('Random', 'divi-ajax-filter'),
                            value: 'secondary_sortorder_pro',
                        },
                        // Conditionally include ACF options
                        ...(divi_ajax_filter_global_data?.isAcfActive ? [
                            {
                                label: __('ACF Field', 'divi-ajax-filter'),
                                value: 'secondary_sortorder_pro',
                            },
                            {
                                label: __('ACF Date Picker', 'divi-ajax-filter'),
                                value: 'secondary_sortorder_pro',
                            },
                        ] : []),
                        {
                            label: __('Custom Field', 'divi-ajax-filter'),
                            value: 'secondary_sortorder_pro',
                        },
                    ]}
                    onChange={(value) =>
                        setAttributes({ postSecondarySortOrder: value })
                    }
                    disabled={true}
                    __nextHasNoMarginBottom={true}
                    __next40pxDefaultSize={true}
                />,
                { postSecondarySortOrder, setAttributes }
            )}
            {applyFilters('divi_ajax_filter_al_secondary_sort_order_by_control', null, {
                postSecondarySortOrder,
                setAttributes,
                postSecondaryOrderBy,
                postSecondarySortOrderDatePicker,
                renderSelect,
                postSecondarySortOrderACF,
                postSecondarySortOrderACFType,
            })}
            {postSecondarySortOrder === 'acf_field' &&
                applyFilters('divi_ajax_filter_al_secondary_sorting_acf_control', null, {
                    postSecondarySortOrder,
                    setAttributes,
                    postSecondarySortOrderACF,
                    postSecondarySortOrderACFType,
                    renderSelect,
                })}
            {postSecondarySortOrder === 'acf_date_picker' &&
                applyFilters(
                    'divi_ajax_filter_al_secondary_sorting_acf_date_picker_control',
                    null,
                    {
                        postSecondarySortOrder,
                        setAttributes,
                        postSecondarySortOrderDatePicker,
                        renderSelect,
                    }
                )}
            {postSecondarySortOrder === 'custom_field' &&
                applyFilters('divi_ajax_filter_al_secondary_custom_field_sorting_control', null, {
                    setAttributes,
                    secondaryCustomFieldMetaKey: attributes.secondaryCustomFieldMetaKey,
                    secondaryCustomFieldSortType: attributes.secondaryCustomFieldSortType,
                })}
        </>
    );
}
