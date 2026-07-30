import { __ } from '@wordpress/i18n';
import { PanelBody, RangeControl, Tooltip } from '@wordpress/components';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';
import { applyFilters } from '@wordpress/hooks';
export default function TaxonomySettings({ attributes, setAttributes }) {
    const {
        filterTaxonomyType,
        filterTaxonomySubCategoryIdentification,
        filterTaxonomyCollapsibleCategories,
        filterTaxonomySubCatIndent,
        filterTaxonomyCatCollapseIconFontSize,
        filterTaxonomyCatCollapseIconColor,
    } = attributes;
    const resetSettings = () => {
        setAttributes({
            filterTaxonomySubCatIndent:
                blockJSON.attributes.filterTaxonomySubCatIndent.default,
            filterTaxonomyCatCollapseIconFontSize:
                blockJSON.attributes.filterTaxonomyCatCollapseIconFontSize
                    .default,
            filterTaxonomyCatCollapseIconColor:
                blockJSON.attributes.filterTaxonomyCatCollapseIconColor.default,
        });
    };
    const isDifferentFromDefault = () => {
        return (
            filterTaxonomySubCatIndent !==
                blockJSON.attributes.filterTaxonomySubCatIndent.default ||
            filterTaxonomyCatCollapseIconFontSize !==
                blockJSON.attributes.filterTaxonomyCatCollapseIconFontSize
                    .default ||
            filterTaxonomyCatCollapseIconColor !==
                blockJSON.attributes.filterTaxonomyCatCollapseIconColor.default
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
                <>
                    {filterTaxonomySubCategoryIdentification === 'indent' && (
                        <>
                            <p className='customize-control-title-wrapper'>
                                <strong>
                                    {__(
                                        'Child Indent Spacing',
                                        'divi-ajax-filter'
                                    )}
                                </strong>
                                <Tooltip
                                    text={__(
                                        'Enter the spacing for the child terms on the left.',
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
                                value={Number(filterTaxonomySubCatIndent) || 0}
                                onChange={(val) =>
                                    setAttributes({
                                        filterTaxonomySubCatIndent: val,
                                    })
                                }
                                min={0}
                                max={300}
                                step={1}
                                __nextHasNoMarginBottom={true}
                                __next40pxDefaultSize={true}
                            />
                        </>
                    )}

                    {applyFilters(
                        'divi_ajax_filter_fpi_taxonomy_collapsible_categories_icon_font_size_color_settings',
                        null,
                        {
                            filterTaxonomyCollapsibleCategories,
                            setAttributes,
                            filterTaxonomyCatCollapseIconFontSize,
                            filterTaxonomyCatCollapseIconColor,
                        }
                    )}
                </>
        </PanelBody>
    );
}
