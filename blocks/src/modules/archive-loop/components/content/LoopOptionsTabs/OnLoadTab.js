import { __ } from '@wordpress/i18n';
import {
    CheckboxControl,
    SelectControl,
    Tooltip,
    Spinner,
} from '@wordpress/components';
import { RawHTML } from '@wordpress/element';
import blockJSON from '../../../block.json';
import ResetPanel from '../../../../global/ResetPanel';
export default function OnLoadTab({
    attributes,
    setAttributes,
    taxonomies,
    loading,
    categories,
    toggleCategory,
    loadingTags,
    tags,
    toggleTags,
    loadingOnloadTerms,
    onloadTaxonomyTerms,
    toggleTaxonomyTermOnLoad,
}) {
    const {
        postOnloadCategories,
        postOnloadTags,
        postOnloadTaxonomyName,
        postOnloadTaxonomyTerm,
    } = attributes;
    const isDifferentFromDefault = () => {
        return (
            JSON.stringify(postOnloadCategories) !== JSON.stringify(blockJSON.attributes.postOnloadCategories.default) ||
            JSON.stringify(postOnloadTags) !== JSON.stringify(blockJSON.attributes.postOnloadTags.default) ||
           postOnloadTaxonomyName !==
                blockJSON.attributes.postOnloadTaxonomyName.default ||
            JSON.stringify(postOnloadTaxonomyTerm) !== JSON.stringify(blockJSON.attributes.postOnloadTaxonomyTerm.default)
        );
    };
    const resetSettings = () => {
        setAttributes({
            postOnloadCategories:
                blockJSON.attributes.postOnloadCategories.default,
            postOnloadTags: blockJSON.attributes.postOnloadTags.default,
            postOnloadTaxonomyName:
                blockJSON.attributes.postOnloadTaxonomyName.default,
            postOnloadTaxonomyTerm:
                blockJSON.attributes.postOnloadTaxonomyTerm.default,
        });
    };
    return (
        <>
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <p>
                <RawHTML>
                    {__(
                        'Select which categories, tags, or taxonomies to include <u>on page load only</u>, they will not be taken into account when filtering content.',
                        'divi-ajax-filter'
                    )}
                </RawHTML>
            </p>

            <p className='customize-control-title-wrapper'>
                <strong>{__('On Load Categories', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the categories you want to include in the loop on page load only.',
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
                        checked={postOnloadCategories?.includes(cat.value)}
                        onChange={() =>
                            toggleCategory(cat.value, 'postOnloadCategories')
                        }
                        __nextHasNoMarginBottom={true}
                    />
                ))
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('On Load Tags', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the tags you want to include in the loop on page load only.',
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
                        checked={postOnloadTags?.includes(tag.value)}
                        onChange={() => toggleTags(tag.value, 'postOnloadTags')}
                        __nextHasNoMarginBottom={true}
                    />
                ))
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('On Load Taxonomies', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the taxonomies you want to include in the loop on page load only.',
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
                value={postOnloadTaxonomyName}
                options={taxonomies.map((tax) => ({
                    label: tax.label,
                    value: tax.name,
                }))}
                onChange={(value) =>
                    setAttributes({ postOnloadTaxonomyName: value })
                }
                disabled={taxonomies.length === 0}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            {onloadTaxonomyTerms.length > 0 &&
                postOnloadTaxonomyName !== 'Select Taxonomy' && (
                    <>
                        <p className='customize-control-title-wrapper'>
                            <strong>
                                {__(
                                    'On Load Taxonomy Terms',
                                    'divi-ajax-filter'
                                )}
                            </strong>
                            <Tooltip
                                text={__(
                                    'Select the terms you want to include in the loop on page load only.',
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
                        {loadingOnloadTerms ? (
                            <Spinner />
                        ) : (
                            onloadTaxonomyTerms.map((term) => (
                                <CheckboxControl
                                    key={term.value}
                                    label={term.label}
                                    checked={postOnloadTaxonomyTerm?.includes(
                                        term.value
                                    )}
                                    onChange={() =>
                                        toggleTaxonomyTermOnLoad(term.value)
                                    }
                                    __nextHasNoMarginBottom={true}
                                />
                            ))
                        )}
                    </>
                )}
        </>
    );
}