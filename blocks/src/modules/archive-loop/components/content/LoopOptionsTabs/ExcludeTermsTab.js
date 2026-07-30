import { __ } from '@wordpress/i18n';
import { CheckboxControl, SelectControl, TextControl, Spinner, Tooltip, ToggleControl, Flex, FlexItem } from '@wordpress/components';
import { applyFilters } from '@wordpress/hooks';
import blockJSON from '../../../block.json';
import ResetPanel from '../../../../global/ResetPanel';
import UpgradeToPro from '../../../../global/UpgradeToPro';
export default function ExcludeTermsTab({
    attributes,
    setAttributes,
    selectedPostTypes,
    taxonomies,
    loading,
    categories,
    toggleCategory,
    loadingTags,
    tags,
    toggleTags,
    loadingExcludeTerms,
    excludeTaxonomyTerms,
    toggleExcludeTaxonomyTerm,
    renderSelect,
    products,
    toggleProduct,
}) {
    const isWooActive = window.divi_ajax_filter_global_data?.isWooActive || false;
    
    const {
        postExcludeCategories,
        postExcludeTags,
        postExcludeTaxonomyName,
        postExcludeTaxonomyTerm,
        postExcludeACFName,
        postExcludeACFValue,
        postExcludeProducts,
        excludeTermsAndLogic,
    } =
        attributes;
    const isDifferentFromDefault = () => {
        return (
            JSON.stringify(postExcludeCategories) !== JSON.stringify(blockJSON.attributes.postExcludeCategories.default) ||
            JSON.stringify(postExcludeTags) !== JSON.stringify(blockJSON.attributes.postExcludeTags.default) ||
            postExcludeTaxonomyName !== blockJSON.attributes.postExcludeTaxonomyName.default ||
            JSON.stringify(postExcludeTaxonomyTerm) !== JSON.stringify(blockJSON.attributes.postExcludeTaxonomyTerm.default) ||
            postExcludeACFName !== blockJSON.attributes.postExcludeACFName.default ||
            postExcludeACFValue !== blockJSON.attributes.postExcludeACFValue.default ||
            JSON.stringify(postExcludeProducts) !== JSON.stringify(blockJSON.attributes.postExcludeProducts.default) ||
            excludeTermsAndLogic !==
                blockJSON.attributes.excludeTermsAndLogic.default
        );
    };
    const resetSettings = () => {
        setAttributes({
            postExcludeCategories:
                blockJSON.attributes.postExcludeCategories.default,
            postExcludeTags: blockJSON.attributes.postExcludeTags.default,
            postExcludeTaxonomyName:
                blockJSON.attributes.postExcludeTaxonomyName.default,
            postExcludeTaxonomyTerm:
                blockJSON.attributes.postExcludeTaxonomyTerm.default,
            postExcludeACFName:
                blockJSON.attributes.postExcludeACFName.default,
            postExcludeACFValue:
                blockJSON.attributes.postExcludeACFValue.default,
            postExcludeProducts:
                blockJSON.attributes.postExcludeProducts.default,
            excludeTermsAndLogic:
                blockJSON.attributes.excludeTermsAndLogic.default,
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
                    'Select which categories, tags, or taxonomies to exclude in the loop.',
                    'divi-ajax-filter'
                )}
            </p>

            <p className='customize-control-title-wrapper'>
                <strong>{__('Exclude Categories', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the categories you want to exclude from the loop.',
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
                        checked={postExcludeCategories?.includes(cat.value)}
                        onChange={() =>
                            toggleCategory(cat.value, 'postExcludeCategories')
                        }
                        __nextHasNoMarginBottom={true}
                    />
                ))
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Exclude Tags', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the tags you want to exclude from the loop.',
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
                        checked={postExcludeTags?.includes(tag.value)}
                        onChange={() =>
                            toggleTags(tag.value, 'postExcludeTags')
                        }
                        __nextHasNoMarginBottom={true}
                    />
                ))
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Exclude Taxonomies', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Choose a taxonomy to exclude terms from the loop.',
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
                value={postExcludeTaxonomyName}
                options={taxonomies.map((tax) => ({
                    label: tax.label,
                    value: tax.name,
                }))}
                onChange={(value) =>
                    setAttributes({ postExcludeTaxonomyName: value })
                }
                disabled={taxonomies.length === 0}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            {excludeTaxonomyTerms &&
                excludeTaxonomyTerms.length > 0 &&
                postExcludeTaxonomyName &&
                postExcludeTaxonomyName !== 'none' && (
                    <>
                        <p className='customize-control-title-wrapper'>
                            <strong>
                                {__(
                                    'Exclude Taxonomy Terms',
                                    'divi-ajax-filter'
                                )}
                            </strong>
                            <Tooltip
                                text={__(
                                    'Select the taxonomy terms you want to exclude from the loop.',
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
                        {loadingExcludeTerms ? (
                            <Spinner />
                        ) : (
                            excludeTaxonomyTerms.map((term) => (
                                <CheckboxControl
                                    key={term.value}
                                    label={term.label}
                                    checked={postExcludeTaxonomyTerm?.includes(
                                        term.value
                                    )}
                                    onChange={() =>
                                        toggleExcludeTaxonomyTerm(term.value)
                                    }
                                    __nextHasNoMarginBottom={true}
                                />
                            ))
                        )}
                    </>
                )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Exclude ACF Field', 'divi-ajax-filter')}</strong>
                <div>
                    {applyFilters(
                        'divi_ajax_filter_upgrade_to_pro_control',
                        <UpgradeToPro
                            title={__('Exclude ACF Field', 'divi-ajax-filter')}
                        />
                    )}
                    <Tooltip
                        text={__(
                            'Select the ACF field you want to exclude from the loop.',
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
                'divi_ajax_filter_al_post_exclude_acf_name_control',
                renderSelect(
                    '',
                    postExcludeACFName,
                    (val) => setAttributes({ postExcludeACFName: val }),
                    true
                ),
                { postExcludeACFName, setAttributes, renderSelect }
            )}
            {postExcludeACFName &&
                postExcludeACFName !== 'none' &&
                applyFilters('divi_ajax_filter_al_post_exclude_acf_value_control', null, {
                    postExcludeACFValue,
                    setAttributes,
                })}

            {applyFilters(
                'divi_ajax_filter_al_exclude_terms_and_logic_control',
                <Flex direction='column' gap='8px' style={{ marginBottom: '16px' }}>
                    <FlexItem style={{ maxWidth: '100%' }}>
                        <Flex justify='space-between' align='center'>
                            <span>{__('Use AND Logic', 'divi-ajax-filter')}</span>
                            <div>
                                {applyFilters(
                                    'divi_ajax_filter_upgrade_to_pro_control',
                                    <UpgradeToPro title={__('Term AND Logic', 'divi-ajax-filter')} />
                                )}
                                <Tooltip text={__('Stricter exclusion - posts must NOT match ALL terms.', 'divi-ajax-filter')}>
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
                { excludeTermsAndLogic: attributes.excludeTermsAndLogic, setAttributes }
            )}

            {isWooActive && selectedPostTypes.includes('product') && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Exclude Products', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Select the products you want to exclude from the loop.',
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
                    {products.map((product) => (
                        <CheckboxControl
                            key={product.value}
                            label={product.label}
                            checked={postExcludeProducts.includes(
                                product.value
                            )}
                            onChange={() => toggleProduct(product.value)}
                            __nextHasNoMarginBottom={true}
                        />
                    ))}
                </>
            )}
        </>
    );
}
