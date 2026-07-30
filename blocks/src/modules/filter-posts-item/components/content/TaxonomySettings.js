import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    SelectControl,
    ToggleControl,
    TextControl,
    Tooltip,
    Flex,
    FlexItem,
} from '@wordpress/components';
import blockJSON from './../../block.json';
import ResetPanel from '../../../global/ResetPanel';
import IconSelector from '../../../global/IconSelector';
import { applyFilters } from '@wordpress/hooks';
import UpgradeToPro from '../../../global/UpgradeToPro';

export default function TaxonomySettings({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        filterTaxonomyType,
        filterTaxonomyParentTerm,
        filterTaxonomyDisableHierarchical,
        filterTaxonomySubCategoryIdentification,
        filterTaxonomySubCatPrefix,
        filterTaxonomyCollapsibleCategories,
        filterTaxonomyDisableParentFilter,
        filterTaxonomySubCatEnableAll,
        filterTaxonomyCatCollapseIcon,
        filterTaxonomyCatCollapseCloseIcon,
    } = attributes;

    const resetSettings = () => {
        setAttributes({
            filterTaxonomyType: blockJSON.attributes.filterTaxonomyType.default,
            filterTaxonomyParentTerm:
                blockJSON.attributes.filterTaxonomyParentTerm.default,
            filterTaxonomyDisableHierarchical:
                blockJSON.attributes.filterTaxonomyDisableHierarchical.default,
            filterTaxonomySubCategoryIdentification:
                blockJSON.attributes.filterTaxonomySubCategoryIdentification
                    .default,
            filterTaxonomySubCatPrefix:
                blockJSON.attributes.filterTaxonomySubCatPrefix.default,
            filterTaxonomyCollapsibleCategories:
                blockJSON.attributes.filterTaxonomyCollapsibleCategories
                    .default,
            filterTaxonomyDisableParentFilter:
                blockJSON.attributes.filterTaxonomyDisableParentFilter.default,
            filterTaxonomySubCatEnableAll:
                blockJSON.attributes.filterTaxonomySubCatEnableAll.default,
            filterTaxonomyCatCollapseIcon:
                blockJSON.attributes.filterTaxonomyCatCollapseIcon.default,
            filterTaxonomyCatCollapseCloseIcon:
                blockJSON.attributes.filterTaxonomyCatCollapseCloseIcon.default,
        });
    };
    const isDifferentFromDefault = () => {
        return (
            filterTaxonomyType !==
                blockJSON.attributes.filterTaxonomyType.default ||
            filterTaxonomyParentTerm !==
                blockJSON.attributes.filterTaxonomyParentTerm.default ||
            filterTaxonomyDisableHierarchical !==
                blockJSON.attributes.filterTaxonomyDisableHierarchical
                    .default ||
            filterTaxonomySubCategoryIdentification !==
                blockJSON.attributes.filterTaxonomySubCategoryIdentification
                    .default ||
            filterTaxonomySubCatPrefix !==
                blockJSON.attributes.filterTaxonomySubCatPrefix.default ||
            filterTaxonomyCollapsibleCategories !==
                blockJSON.attributes.filterTaxonomyCollapsibleCategories
                    .default ||
            filterTaxonomyDisableParentFilter !==
                blockJSON.attributes.filterTaxonomyDisableParentFilter
                    .default ||
            filterTaxonomySubCatEnableAll !==
                blockJSON.attributes.filterTaxonomySubCatEnableAll.default ||
            JSON.stringify(filterTaxonomyCatCollapseIcon) !== JSON.stringify(blockJSON.attributes.filterTaxonomyCatCollapseIcon.default) ||
            JSON.stringify(filterTaxonomyCatCollapseCloseIcon) !== JSON.stringify(blockJSON.attributes.filterTaxonomyCatCollapseCloseIcon.default)
        );
    };

    return (
        <PanelBody
            title={__('Category/Tags & Taxonomy Settings', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p className='customize-control-title-wrapper'>
                <strong>
                    {__('Taxonomy Filter Type', 'divi-ajax-filter')}
                </strong>
                <Tooltip
                    text={__(
                        'Select the type of taxonomy filter.',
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
                'divi_ajax_filter_fpi_taxonomy_filter_type_control',
                <SelectControl
                    value={filterTaxonomyType}
                    options={[
                        {
                            label: __('Only Parent Terms', 'divi-ajax-filter'),
                            value: 'only_parents',
                        },
                        {
                            label: __(
                                'Only Sub Terms of Selected Term [PRO]',
                                'divi-ajax-filter'
                            ),
                            value: 'filter_taxonomy_pro',
                            disabled: true,
                        },
                        {
                            label: __(
                                'Sub Terms of Current Term (Category/Taxonomy page only) [PRO]',
                                'divi-ajax-filter'
                            ),
                            value: 'filter_taxonomy_pro',
                            disabled: true,
                        },
                        {
                            label: __(
                                'All Parent and Sub terms',
                                'divi-ajax-filter'
                            ),
                            value: 'all_cat_sub',
                        },
                    ]}
                    onChange={(value) =>
                        setAttributes({ filterTaxonomyType: value })
                    }
                    __nextHasNoMarginBottom={true}
                    __next40pxDefaultSize={true}
                />,
                { filterTaxonomyType, setAttributes }
            )}

            {applyFilters(
                'divi_ajax_filter_fpi_taxonomy_filter_type_parent_term_control',
                null,
                {
                    filterTaxonomyParentTerm,
                    setAttributes,
                    filterTaxonomyType,
                    filterTaxonomyDisableHierarchical,
                    onChangeToggleControl,
                }
            )}

            {filterTaxonomyType !== 'only_parents' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__(
                                'Sub Category Identification',
                                'divi-ajax-filter'
                            )}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose how you want your sub categories to appear, so the user knows it is a child.',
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
                        value={filterTaxonomySubCategoryIdentification}
                        options={[
                            {
                                label: __('Prefix', 'divi-ajax-filter'),
                                value: 'prefix',
                            },
                            {
                                label: __('Indent', 'divi-ajax-filter'),
                                value: 'indent',
                            },
                        ]}
                        onChange={(value) =>
                            setAttributes({
                                filterTaxonomySubCategoryIdentification: value,
                            })
                        }
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />

                    {filterTaxonomySubCategoryIdentification === 'prefix' && (
                        <>
                            <p className='customize-control-title-wrapper'>
                                <strong>
                                    {__('Prefix', 'divi-ajax-filter')}
                                </strong>
                                <Tooltip
                                    text={__(
                                        'Enter the prefix for the child terms.',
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
                                value={filterTaxonomySubCatPrefix}
                                onChange={(value) =>
                                    setAttributes({
                                        filterTaxonomySubCatPrefix: value,
                                    })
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
                                <span>
                                    {__(
                                        'Collapsible Sub Terms?',
                                        'divi-ajax-filter'
                                    )}
                                </span>
                                <div>
                                    {applyFilters(
                                        'divi_ajax_filter_upgrade_to_pro_control',
                                        <UpgradeToPro
                                            title={__(
                                                'Collapsible Sub Terms?',
                                                'divi-ajax-filter'
                                            )}
                                        />
                                    )}
                                    <Tooltip
                                        text={__(
                                            'Enable this setting to make the sub categories collapsible.',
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
                                'divi_ajax_filter_fpi_taxonomy_collapsible_categories_control',
                                <ToggleControl
                                    checked={false}
                                    onChange={onChangeToggleControl(
                                        'filterTaxonomyCollapsibleCategories'
                                    )}
                                    disabled={true}
                                    __nextHasNoMarginBottom={true}
                                />,
                                {
                                    filterTaxonomyCollapsibleCategories,
                                    onChangeToggleControl,
                                }
                            )}
                        </FlexItem>
                    </Flex>

                    {applyFilters(
                        'divi_ajax_filter_fpi_taxonomy_disable_parent_filter_sub_category_enable_control',
                        null,
                        {
                            filterTaxonomyCollapsibleCategories,
                            filterTaxonomyDisableParentFilter,
                            filterTaxonomySubCatEnableAll,
                            onChangeToggleControl,
                            filterTaxonomyCatCollapseIcon,
                            filterTaxonomyCatCollapseCloseIcon,
                            setAttributes,
                            IconSelector,
                        }
                    )}
                </>
            )}
        </PanelBody>
    );
}
