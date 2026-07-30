import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    TextControl,
    SelectControl,
    ToggleControl,
    Tooltip,
    Flex,
    FlexItem,
} from '@wordpress/components';
import { store as blockEditorStore } from '@wordpress/block-editor';
import { useSelect, useDispatch } from '@wordpress/data';
import blockJSON from './../../block.json';
import ResetPanel from '../../../global/ResetPanel';
import { applyFilters } from '@wordpress/hooks';

export default function MainSetting({
    attributes,
    setAttributes,
    onChangeToggleControl,
    filterOptions,
    filterTaxonomies,
    fetchedPostTypes,
    fetchedACFFields,
    fetchedProductAttributes,
    parentPostType,
    clientId,
}) {
    const {
        filter,
        filterTaxonomy,
        filterPostTypes,
        filterCustomMeta,
        filterAcf,
        filterProductAttribute,
        filterType,
        deselectIncluded,
        termOrder,
        includeOptions,
        excludeOptions,
    } = attributes;
    // Get the current block metadata
    const block = useSelect(
        (select) => select(blockEditorStore).getBlock(clientId),
        [clientId]
    );
    const metadata = block?.attributes?.metadata || {};
    const blockName = metadata.name || blockJSON?.title;

    // Dispatcher to update block attributes metadata
    const { updateBlockAttributes } = useDispatch(blockEditorStore);
    const proFilters = ['posttypes', 'acf', 'acf_map', 'productrating'];
    // When editing a regular post loop (parentPostType === 'post'), hide product-only filters
    const productOnlyKeys = ['productprice', 'productweight', 'productrating', 'stock_status', 'productattr'];

    const filteredFilterOptions = parentPostType === 'post'
        ? Object.fromEntries(
              Object.entries(filterOptions).filter(([key]) => !productOnlyKeys.includes(key))
          )
        : filterOptions;

    const selectOptions = applyFilters(
        'divi_ajax_filter_fpi_main_filter_control',
        Object.entries(filteredFilterOptions).map(([value, { label }]) => ({
            value: proFilters.includes(value) ? `filter_pro` : value,
            label: proFilters.includes(value) ? `${label} [PRO]` : label,
            disabled: proFilters.includes(value),
        })),
        { filterOptions: filteredFilterOptions }
    );

    const selectTaxonomies = [
        { value: 'none', label: 'Select Taxonomy' },
        ...Object.entries(filterTaxonomies)
            .filter(
                ([_, taxonomy]) =>
                    Array.isArray(taxonomy.object_type) &&
                    taxonomy.object_type.includes(parentPostType)
            )
            .map(([value, { label }]) => ({
                value,
                label,
            })),
    ];

    const selectProductAttributes = Object.entries(
        fetchedProductAttributes
    ).map(([value, { label }]) => ({
        value,
        label,
    }));

    const isDifferentFromDefault = () => {
        return (
            filter !== blockJSON.attributes.filter.default ||
            blockName !== blockJSON?.title ||
            termOrder !== blockJSON.attributes.termOrder.default ||
            includeOptions !== blockJSON.attributes.includeOptions.default ||
            excludeOptions !== blockJSON.attributes.excludeOptions.default
        );
    };

    const resetSettings = () => {
        setAttributes({
            metadata: {
                ...metadata,
                name: blockJSON?.title,
            },
            blockName: blockJSON?.title,
            filter: blockJSON.attributes.filter.default,
            filterTaxonomy: blockJSON.attributes.filterTaxonomy.default,
            filterPostTypes: blockJSON.attributes.filterPostTypes.default,
            filterCustomMeta: blockJSON.attributes.filterCustomMeta.default,
            filterAcf: blockJSON.attributes.filterAcf.default,
            filterProductAttribute:
                blockJSON.attributes.filterProductAttribute.default,
            deselectIncluded: blockJSON.attributes.deselectIncluded.default,
            termOrder: blockJSON.attributes.termOrder.default,
            includeOptions: blockJSON.attributes.includeOptions.default,
            excludeOptions: blockJSON.attributes.excludeOptions.default,
        });
    };
    return (
        <PanelBody title={__('Main', 'divi-ajax-filter')} initialOpen={true}>
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p className='customize-control-title-wrapper'>
                <strong>{__('Admin Label', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'This will change the label of the module in the builder for easy identification.',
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
                value={blockName}
                onChange={(newTitle) =>
                    updateBlockAttributes(clientId, {
                        metadata: {
                            ...metadata,
                            name: newTitle,
                        },
                    })
                }
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <p className='customize-control-title-wrapper'>
                <strong>
                    {__('What do you want to filter?', 'divi-ajax-filter')}
                </strong>
                <Tooltip
                    text={__(
                        'Choose the type of content you want to filter.',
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
                value={filter}
                options={selectOptions}
                onChange={(value) => setAttributes({ filter: value })}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            {filter === 'taxonomy' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Choose your taxonomy', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose the taxonomy you want to filter.',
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
                        value={filterTaxonomy}
                        options={selectTaxonomies}
                        onChange={(value) =>
                            setAttributes({ filterTaxonomy: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            {applyFilters('divi_ajax_filter_fpi_main_filter_post_type_control', null, {
                filter,
                filterPostTypes,
                fetchedPostTypes,
                setAttributes,
            })}

            {filter === 'custom_meta' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Custom Meta Name', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Enter the custom meta name you want to filter.',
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
                        value={filterCustomMeta}
                        onChange={(value) =>
                            setAttributes({ filterCustomMeta: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            {applyFilters('divi_ajax_filter_fpi_main_filter_acf_control', null, {
                filter,
                filterAcf,
                fetchedACFFields,
                setAttributes,
                parentPostType,
            })}

            {filter === 'productattr' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Product Attributes', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose the product attributes you want to filter.',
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
                        value={filterProductAttribute}
                        options={selectProductAttributes}
                        onChange={(value) =>
                            setAttributes({ filterProductAttribute: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}

            {filterType === 'radio' && (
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
                                    'Deselect Included Options by Default?',
                                    'divi-ajax-filter'
                                )}
                            </span>
                            <Tooltip
                                text={__(
                                    'When the loop module includes specific options (e.g., categories), they are auto-selected by default. Enable this option to default the selection to "All", preventing auto-selection of included options.',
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
                            checked={deselectIncluded}
                            onChange={onChangeToggleControl('deselectIncluded')}
                            __nextHasNoMarginBottom={true}
                        />
                    </FlexItem>
                </Flex>
            )}

            {(filter === 'category' ||
                filter === 'tags' ||
                filter === 'taxonomy' ||
                filter === 'acf' ||
                filter === 'custom_meta') && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Term Order', 'divi-ajax-filter')}</strong>
                        <Tooltip
                            text={__(
                                'Choose the sort by for the Category/Tag/Taxonomy/ACF/Meta/Attribute Filter options.',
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
                        value={termOrder}
                        options={[
                            {
                                label: __('ID', 'divi-ajax-filter'),
                                value: 'id',
                            },
                            {
                                label: __('Name', 'divi-ajax-filter'),
                                value: 'name',
                            },
                            {
                                label: __('Menu Order', 'divi-ajax-filter'),
                                value: 'menu_order',
                            },
                            {
                                label: __('Numeric', 'divi-ajax-filter'),
                                value: 'numeric',
                            },
                        ]}
                        onChange={(value) =>
                            setAttributes({ termOrder: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Include Options', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Input option values (slug) you want to include only for filter - comma seperated for multiple values.',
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
                        value={includeOptions}
                        onChange={(value) =>
                            setAttributes({ includeOptions: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Exclude Options', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Input option values (slug) you want to exclude for filter - comma seperated for multiple values.',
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
                        value={excludeOptions}
                        onChange={(value) =>
                            setAttributes({ excludeOptions: value })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}
        </PanelBody>
    );
}
