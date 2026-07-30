import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl, SelectControl, Tooltip, Flex, FlexItem } from '@wordpress/components';
import { applyFilters } from '@wordpress/hooks';
import blockJSON from './../../block.json';
import ResetPanel from '../../../global/ResetPanel';
export default function AcfSettings({
    attributes,
    setAttributes,
    onChangeToggleControl,
    filterTaxonomies,
    fetchedACFFields,
    fetchedACFDatabase,
    parentPostType,
}) {
    const {
        filter,
        filterType,
        filterAcfCategorize,
        filterAcfCategorizeTaxonomy,
        filterAcfCategorizeShowAll,
        filterAcfMapName,
        filterAcfMapRadiusPlaceholder,
        filterAcfMapRadiusValue,
        filterAcfMapRadiusUnit,
        filterAcfMapInline,
        filterAcfMapDropdown,
        filterAcfMapDropdownValues,
        filterAcfTrueText,
        filterAcfFalseText,
        filterAcfDatabaseQueryEnable,
        filterAcfDatabaseTableMap,
        filterAcfTableColumnMap,
    } = attributes;

    const resetSettings = () => {
        setAttributes({
            filterAcfCategorize:
                blockJSON.attributes.filterAcfCategorize.default,
            filterAcfCategorizeTaxonomy:
                blockJSON.attributes.filterAcfCategorizeTaxonomy.default,
            filterAcfCategorizeShowAll:
                blockJSON.attributes.filterAcfCategorizeShowAll.default,
            filterAcfMapName: blockJSON.attributes.filterAcfMapName.default,
            filterAcfMapRadiusPlaceholder:
                blockJSON.attributes.filterAcfMapRadiusPlaceholder.default,
            filterAcfMapRadiusValue:
                blockJSON.attributes.filterAcfMapRadiusValue.default,
            filterAcfMapRadiusUnit:
                blockJSON.attributes.filterAcfMapRadiusUnit.default,
            filterAcfMapInline: blockJSON.attributes.filterAcfMapInline.default,
            filterAcfMapDropdown:
                blockJSON.attributes.filterAcfMapDropdown.default,
            filterAcfMapDropdownValues:
                blockJSON.attributes.filterAcfMapDropdownValues.default,
            filterAcfTrueText: blockJSON.attributes.filterAcfTrueText.default,
            filterAcfFalseText: blockJSON.attributes.filterAcfFalseText.default,
            filterAcfDatabaseQueryEnable: blockJSON.attributes.filterAcfDatabaseQueryEnable.default,
            filterAcfDatabaseTableMap: blockJSON.attributes.filterAcfDatabaseTableMap.default,
            filterAcfTableColumnMap: blockJSON.attributes.filterAcfTableColumnMap.default,
        });
    };
    const isDifferentFromDefault = () => {
        return (
            filterAcfCategorize !==
                blockJSON.attributes.filterAcfCategorize.default ||
            filterAcfCategorizeTaxonomy !==
                blockJSON.attributes.filterAcfCategorizeTaxonomy.default ||
            filterAcfCategorizeShowAll !==
                blockJSON.attributes.filterAcfCategorizeShowAll.default ||
            filterAcfMapName !==
                blockJSON.attributes.filterAcfMapName.default ||
            filterAcfMapRadiusPlaceholder !==
                blockJSON.attributes.filterAcfMapRadiusPlaceholder.default ||
            filterAcfMapRadiusValue !==
                blockJSON.attributes.filterAcfMapRadiusValue.default ||
            filterAcfMapRadiusUnit !==
                blockJSON.attributes.filterAcfMapRadiusUnit.default ||
            filterAcfMapInline !==
                blockJSON.attributes.filterAcfMapInline.default ||
            filterAcfMapDropdown !==
                blockJSON.attributes.filterAcfMapDropdown.default ||
            filterAcfMapDropdownValues !==
                blockJSON.attributes.filterAcfMapDropdownValues.default ||
            filterAcfTrueText !==
                blockJSON.attributes.filterAcfTrueText.default ||
            filterAcfFalseText !==
                blockJSON.attributes.filterAcfFalseText.default ||
            filterAcfDatabaseQueryEnable !==
                blockJSON.attributes.filterAcfDatabaseQueryEnable.default ||
            filterAcfDatabaseTableMap !==
                blockJSON.attributes.filterAcfDatabaseTableMap.default ||
            filterAcfTableColumnMap !==
                blockJSON.attributes.filterAcfTableColumnMap.default
        );
    };

    return (
        <PanelBody
            title={__('ACF Settings', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />

            {applyFilters('divi_ajax_filter_fpi_acf_map_settings_controls', null, {
                setAttributes,
                filterTaxonomies,
                fetchedACFFields,
                parentPostType,
                filter,
                filterType,
                filterAcfCategorize,
                filterAcfCategorizeTaxonomy,
                filterAcfCategorizeShowAll,
                filterAcfMapName,
                filterAcfMapRadiusPlaceholder,
                filterAcfMapRadiusValue,
                filterAcfMapRadiusUnit,
                filterAcfMapInline,
                onChangeToggleControl,
                filterAcfMapDropdown,
                filterAcfMapDropdownValues,
                filterAcfTrueText,
                filterAcfFalseText,
            })}

            {filter === 'acf' && (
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
                                        'ACF Custom Database table Query',
                                        'divi-ajax-filter'
                                    )}
                                </span>
                                <Tooltip
                                    text={__(
                                        'Choose the ACF custom database query hit on front-end to filter option.',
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
                                checked={filterAcfDatabaseQueryEnable}
                                onChange={onChangeToggleControl('filterAcfDatabaseQueryEnable')}
                                __nextHasNoMarginBottom={true}
                            />
                        </FlexItem>
                    </Flex>

                    {filterAcfDatabaseQueryEnable && (
                        <>
                            <p className='customize-control-title-wrapper'>
                                <strong>
                                    {__('ACF Database Table Map', 'divi-ajax-filter')}
                                </strong>
                                <Tooltip
                                    text={__(
                                        'Choose the ACF Database table to map field.',
                                        'divi-ajax-filter'
                                    )}
                                >
                                    <span
                                        className='dashicons dashicons-editor-help'
                                        style={{
                                            cursor: 'pointer',
                                            marginLeft: '5px',
                                        }}
                                    />
                                </Tooltip>
                            </p>
                            <SelectControl
                                value={filterAcfDatabaseTableMap}
                                options={
                                    fetchedACFDatabase && typeof fetchedACFDatabase === 'object'
                                        ? Object.entries(fetchedACFDatabase).map(([key, value]) => ({
                                              value: key,
                                              label: value?.label || value || key,
                                          }))
                                        : [
                                              {
                                                  value: 'none',
                                                  label: __(
                                                      'Please select an ACF Database',
                                                      'divi-ajax-filter'
                                                  ),
                                              },
                                          ]
                                }
                                onChange={(value) =>
                                    setAttributes({ filterAcfDatabaseTableMap: value })
                                }
                                __nextHasNoMarginBottom={true}
                                __next40pxDefaultSize={true}
                            />

                            <p className='customize-control-title-wrapper'>
                                <strong>
                                    {__('Select Table Column', 'divi-ajax-filter')}
                                </strong>
                                <Tooltip
                                    text={__(
                                        'Select the table column to map.',
                                        'divi-ajax-filter'
                                    )}
                                >
                                    <span
                                        className='dashicons dashicons-editor-help'
                                        style={{
                                            cursor: 'pointer',
                                            marginLeft: '5px',
                                        }}
                                    />
                                </Tooltip>
                            </p>
                            <SelectControl
                                value={filterAcfTableColumnMap}
                                options={
                                    fetchedACFFields && typeof fetchedACFFields === 'object'
                                        ? (() => {
                                              const options = [
                                                  {
                                                      value: 'none',
                                                      label: __(
                                                          'Please select a column',
                                                          'divi-ajax-filter'
                                                      ),
                                                  },
                                              ];
                                              // Convert grouped ACF fields to flat list
                                              Object.entries(fetchedACFFields).forEach(([groupKey, group]) => {
                                                  if (groupKey === 'none' || groupKey === 'error') return;
                                                  if (group?.options && typeof group.options === 'object') {
                                                      Object.entries(group.options).forEach(([fieldKey, field]) => {
                                                          options.push({
                                                              value: fieldKey,
                                                              label: field?.label || fieldKey,
                                                          });
                                                      });
                                                  }
                                              });
                                              return options;
                                          })()
                                        : [
                                              {
                                                  value: 'none',
                                                  label: __(
                                                      'Please select a column',
                                                      'divi-ajax-filter'
                                                  ),
                                              },
                                          ]
                                }
                                onChange={(value) =>
                                    setAttributes({ filterAcfTableColumnMap: value })
                                }
                                __nextHasNoMarginBottom={true}
                                __next40pxDefaultSize={true}
                            />
                        </>
                    )}
                </>
            )}
        </PanelBody>
    );
}
