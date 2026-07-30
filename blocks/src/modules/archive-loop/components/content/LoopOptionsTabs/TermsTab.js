import { __ } from '@wordpress/i18n';
import {
    CheckboxControl,
    SelectControl,
    TextControl,
    ToggleControl,
    Tooltip,
    Spinner,
    Flex,
    FlexItem,
} from '@wordpress/components';
import { applyFilters } from '@wordpress/hooks';
import blockJSON from '../../../block.json';
import ResetPanel from '../../../../global/ResetPanel';
import UpgradeToPro from '../../../../global/UpgradeToPro';
export default function TermsTab({
    attributes,
    setAttributes,
    taxonomies,
    renderSelect,
    loading,
    categories,
    toggleCategory,
    loadingTags,
    tags,
    toggleTags,
    loadingIncludeTerms,
    includeTaxonomyTerms,
    toggleTaxonomyTerm,
}) {
    const isWooActive = window.divi_ajax_filter_global_data?.isWooActive || false;
    
    const {
        postIncludeCategories,
        postIncludeTags,
        brandFilter,
        postIncludeTaxonomyName,
        postIncludeTaxonomyTerm,
        postIncludeACFName,
        postIncludeACFValue,
        includeTermsAndLogic,
    } = attributes;
    const isDifferentFromDefault = () => {
        return (
             JSON.stringify(postIncludeCategories) !== JSON.stringify(blockJSON.attributes.postIncludeCategories.default) ||
            JSON.stringify(postIncludeTags) !== JSON.stringify(blockJSON.attributes.postIncludeTags.default) ||
            JSON.stringify(brandFilter) !== JSON.stringify(blockJSON.attributes.brandFilter.default) ||
            postIncludeTaxonomyName !==
                blockJSON.attributes.postIncludeTaxonomyName.default ||
            JSON.stringify(postIncludeTaxonomyTerm) !== JSON.stringify(blockJSON.attributes.postIncludeTaxonomyTerm.default) ||
            includeTermsAndLogic !==
                blockJSON.attributes.includeTermsAndLogic.default ||
            postIncludeACFName !==
                blockJSON.attributes.postIncludeACFName.default ||
            postIncludeACFValue !==
                blockJSON.attributes.postIncludeACFValue.default
        );
    };
    const resetSettings = () => {
        setAttributes({
            postIncludeCategories:
                blockJSON.attributes.postIncludeCategories.default,
            postIncludeTags: blockJSON.attributes.postIncludeTags.default,
            brandFilter: blockJSON.attributes.brandFilter.default,
            postIncludeTaxonomyName:
                blockJSON.attributes.postIncludeTaxonomyName.default,
            postIncludeTaxonomyTerm:
                blockJSON.attributes.postIncludeTaxonomyTerm.default,
            includeTermsAndLogic:
                blockJSON.attributes.includeTermsAndLogic.default,
            postIncludeACFName: blockJSON.attributes.postIncludeACFName.default,
            postIncludeACFValue:
                blockJSON.attributes.postIncludeACFValue.default,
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
                    'Select which categories, tags, or taxonomies to display in the loop. Useful for filtering content based on specific criteria.',
                    'divi-ajax-filter'
                )}
            </p>

            <p className='customize-control-title-wrapper'>
                <strong>{__('Include Categories', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the categories you want to include in the loop.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            {loading ? (
                <Spinner />
            ) : (
                categories.map((cat) => (
                    <CheckboxControl
                        key={cat.value}
                        label={cat.label}
                        checked={postIncludeCategories?.includes(cat.value)}
                        onChange={() =>
                            toggleCategory(cat.value, 'postIncludeCategories')
                        }
                        __nextHasNoMarginBottom={true}
                    />
                ))
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Include Tags', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the tags you want to include in the loop.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            {loadingTags ? (
                <Spinner />
            ) : (
                tags.map((tag) => (
                    <CheckboxControl
                        key={tag.value}
                        label={tag.label}
                        checked={postIncludeTags?.includes(tag.value)}
                        onChange={() =>
                            toggleTags(tag.value, 'postIncludeTags')
                        }
                        __nextHasNoMarginBottom={true}
                    />
                ))
            )}

            {isWooActive && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Brand Filter', 'divi-ajax-filter')}</strong>
                        <div>
                            {applyFilters(
                                'divi_ajax_filter_upgrade_to_pro_control',
                                <UpgradeToPro
                                    title={__('Brand Filter', 'divi-ajax-filter')}
                                />
                            )}
                            <Tooltip
                                text={__(
                                    'Select the product brands you want to include in the loop.',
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
                        'divi_ajax_filter_al_brand_filter_control',
                        <p style={{ color: '#999', fontStyle: 'italic' }}>
                            {__('Upgrade to PRO to unlock brand filtering', 'divi-ajax-filter')}
                        </p>,
                        { brandFilter, setAttributes }
                    )}
                </>
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Include Taxonomies', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the taxonomies you want to include in the loop.',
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
                value={postIncludeTaxonomyName}
                options={taxonomies.map((tax) => ({
                    label: tax.label,
                    value: tax.name,
                }))}
                onChange={(value) =>
                    setAttributes({ postIncludeTaxonomyName: value })
                }
                disabled={taxonomies.length === 0}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            {includeTaxonomyTerms &&
                includeTaxonomyTerms.length > 0 &&
                postIncludeTaxonomyName &&
                postIncludeTaxonomyName !== 'none' && (
                    <>
                        <p className='customize-control-title-wrapper'>
                            <strong>
                                {__(
                                    'Include Taxonomy Terms',
                                    'divi-ajax-filter'
                                )}
                            </strong>
                            <Tooltip
                                text={__(
                                    'Select the taxonomy terms you want to include in the loop.',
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
                        {loadingIncludeTerms ? (
                            <Spinner />
                        ) : (
                            includeTaxonomyTerms.map((term) => (
                                <CheckboxControl
                                    key={term.value}
                                    label={term.label}
                                    checked={postIncludeTaxonomyTerm?.includes(
                                        term.value
                                    )}
                                    onChange={() =>
                                        toggleTaxonomyTerm(term.value)
                                    }
                                    __nextHasNoMarginBottom={true}
                                />
                            ))
                        )}
                    </>
                )}

            {applyFilters(
                'divi_ajax_filter_al_include_terms_and_logic_control',
                <Flex direction='column' gap='8px' style={{ marginBottom: '16px' }}>
                    <FlexItem style={{ maxWidth: '100%' }}>
                        <Flex justify='space-between' align='center'>
                            <span>{__('Use AND Logic', 'divi-ajax-filter')}</span>
                            <div>
                                {applyFilters(
                                    'divi_ajax_filter_upgrade_to_pro_control',
                                    <UpgradeToPro title={__('Term AND Logic', 'divi-ajax-filter')} />
                                )}
                                <Tooltip text={__('Posts must match ALL selected terms.', 'divi-ajax-filter')}>
                                    <span className='dashicons dashicons-editor-help' style={{ cursor: 'pointer' }} />
                                </Tooltip>
                            </div>
                        </Flex>
                    </FlexItem>
                    <FlexItem style={{ maxWidth: '32px' }}>
                        <ToggleControl
                            checked={false}
                            onChange={() => {}}
                            disabled={true}
                            __nextHasNoMarginBottom={true}
                        />
                    </FlexItem>
                </Flex>,
                { includeTermsAndLogic: attributes.includeTermsAndLogic, setAttributes }
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Include ACF Field', 'divi-ajax-filter')}</strong>
                <div>
                    {applyFilters(
                        'divi_ajax_filter_upgrade_to_pro_control',
                        <UpgradeToPro
                            title={__('Include ACF Field', 'divi-ajax-filter')}
                        />
                    )}
                    <Tooltip
                        text={__(
                            'Select the ACF field you want to include in the loop.',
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
                'divi_ajax_filter_al_post_include_acf_name_control',
                renderSelect(
                    '',
                    postIncludeACFName,
                    (val) => setAttributes({ postIncludeACFName: val }),
                    true
                ),
                { postIncludeACFName, setAttributes, renderSelect }
            )}
            {postIncludeACFName &&
                postIncludeACFName != 'none' &&
                applyFilters('divi_ajax_filter_al_post_include_acf_value_control', null, {
                    postIncludeACFValue,
                    setAttributes,
                })}
        </>
    );
}
