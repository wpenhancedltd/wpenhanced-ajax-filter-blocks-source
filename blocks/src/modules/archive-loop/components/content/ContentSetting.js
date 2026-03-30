import { __ } from '@wordpress/i18n';
import { SelectControl } from '@wordpress/components';
import { useState, useEffect } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import { addQueryArgs } from '@wordpress/url';

import TemplatePickerPanel from './TemplatePickerPanel';
import MainSettingsPanel from './MainSettingsPanel';
import LoopOptionsPanel from './LoopOptionsPanel';
import GridSettingsPanel from './GridSettingsPanel';
import ElementSettingsPanel from './ElementSettingsPanel';
import ExtraSettingsPanel from './ExtraSettingsPanel';
import LoopTemplateSettings from './LoopTemplateSettings';
import BackgroundSettings from './BackgroundSettings';

const defaultProducts = [
    {
        label: 'Loading Products...',
        value: 'loading',
    }
];

export default function ContentSetting({ attributes, setAttributes, onChangeToggleControl, onOpenTemplateModal }) {
    const {
        postType,
        postIncludeTaxonomyName,
        postIncludeTaxonomyTerm,
        postExcludeTaxonomyName,
        postExcludeTaxonomyTerm,
        postExcludeProducts,
        postOnloadTaxonomyName,
        postOnloadTaxonomyTerm,
    } = attributes;

    const [postTypes, setPostTypes] = useState([]);
    const [selectedPostTypes, setSelectedPostTypes] = useState(
        Array.isArray(postType)
            ? postType
            : postType
            ? typeof postType === 'string'
                ? postType.split(',').filter(Boolean)
                : []
            : []
    );
    const [taxonomies, setTaxonomies] = useState([]);
    const [categories, setCategories] = useState([]);
    const [tags, setTags] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingTags, setLoadingTags] = useState(true);
    const [includeTaxonomyTerms, setIncludeTaxonomyTerms] = useState([]);
    const [excludeTaxonomyTerms, setExcludeTaxonomyTerms] = useState([]);
    const [onloadTaxonomyTerms, setOnloadTaxonomyTerms] = useState([]);
    const [loadingIncludeTerms, setLoadingIncludeTerms] = useState(false);
    const [loadingExcludeTerms, setLoadingExcludeTerms] = useState(false);
    const [loadingOnloadTerms, setLoadingOnloadTerms] = useState(false);
    const [products, setProducts] = useState(defaultProducts);
    const [fetchedProducts, setFetchedProducts] = useState(false);
    const [acfOptions, setAcfOptions] = useState([]);
    const [loopTemplatesCustomOptions, setLoopTemplatesCustomOptions] =
        useState([]);

    useEffect(() => {
        apiFetch({ path: '/divi-ajax-filter/v1/get-post-types' })
            .then((data) => {
                if (Array.isArray(data)) {
                    setPostTypes(data);
                }
            })
            .catch((error) => {
                console.error('Error fetching post types:', error);
            });
    }, []);

    useEffect(() => {
        if (!postType) return;

        apiFetch({ path: '/divi-ajax-filter/v1/get-acf-fields' })
            .then((data) => {
                if (data) {
                    const flatOptions = [];

                    // Loop through each ACF group
                    Object.entries(data).forEach(([groupKey, group]) => {
                        // Skip 'none' entry and groups that don't match current postType
                        if (
                            groupKey !== 'none' &&
                            group.post_types &&
                            !group.post_types.includes(postType)
                        ) {
                            return;
                        }

                        // If group has options, process them
                        if (group.options) {
                            Object.entries(group.options).forEach(
                                ([fieldKey, field]) => {
                                    flatOptions.push({
                                        label: field.label,
                                        value: fieldKey,
                                    });
                                }
                            );
                        }
                    });

                    // Add the default "none" option at the top
                    flatOptions.unshift({
                        label: data.none?.label || 'Please select an ACF field',
                        value: '',
                    });

                    setAcfOptions(flatOptions);
                }
            })
            .catch((error) => {
                console.error('Error fetching ACF fields:', error);
            });
    }, [postType]);

    const renderSelect = (label, value, onChange, isDisabled = false) => (
        <SelectControl
            label={label}
            value={value}
            onChange={onChange}
            options={acfOptions}
            disabled={isDisabled}
            __nextHasNoMarginBottom={true}
            __next40pxDefaultSize={true}
        />
    );

    useEffect(() => {
        if (selectedPostTypes.length > 0) {
            const postTypeQuery = selectedPostTypes.join(',');
            apiFetch({
                path: `/divi-ajax-filter/v1/get-taxonomy?post_type=${postTypeQuery}`,
            })
                .then((data) => {
                    if (Array.isArray(data)) {
                        setTaxonomies(data);
                    }
                })
                .catch((error) => {
                    console.error('Error fetching taxonomies:', error);
                    setTaxonomies([]);
                });
        } else {
            setTaxonomies([]); // Reset taxonomies if no post type is selected
        }
    }, [selectedPostTypes]);

    // Handle post type selection
    const togglePostType = (value) => {
        const updatedSelection = selectedPostTypes.includes(value)
            ? selectedPostTypes.filter((item) => item !== value)
            : [...selectedPostTypes, value];

        setSelectedPostTypes(updatedSelection);
        setAttributes({ postType: updatedSelection.join(',') });
    };

    // Load categories from REST API
    useEffect(() => {
        const filterByPostType = (categories) => {
            return categories.filter(
                (cat) =>
                    cat.object_type &&
                    selectedPostTypes.includes(cat.object_type[0])
            );
        };

        apiFetch({ path: '/divi-ajax-filter/v1/get-categories' })
            .then((data) => {
                const filtered = filterByPostType(data);
                setCategories(filtered);
            })
            .catch((err) => {
                console.error('Failed to fetch categories:', err);
                setCategories([]);
            })
            .finally(() => setLoading(false));
    }, [selectedPostTypes]);

    // Load custom loop templates from REST API
    useEffect(() => {
        apiFetch({ path: '/divi-ajax-filter/v1/get-custom-loop-templates' })
            .then((data) => {
                const result = Object.entries(data).map(([key, obj]) => ({
                    label: obj.label,
                    value: key,
                }));
                setLoopTemplatesCustomOptions(result);
            })
            .catch((err) => {
                console.error('Failed to fetch custom loop templates:', err);
                setLoopTemplatesCustomOptions([]);
            });
    }, []);

    // Handle checkbox toggle
    const toggleCategory = (value, type) => {
        const selected = attributes[type] || [];
        const updated = selected.includes(value)
            ? selected.filter((v) => v !== value)
            : [...selected, value];

        setAttributes({ [type]: updated });
    };

    // Load categories from REST API
    useEffect(() => {
        const filterByPostTypeTags = (tags) => {
            return tags.filter(
                (tag) =>
                    tag.object_type &&
                    selectedPostTypes.includes(tag.object_type[0])
            );
        };

        apiFetch({ path: '/divi-ajax-filter/v1/get-tags' })
            .then((data) => {
                const filteredTags = filterByPostTypeTags(data);
                setTags(filteredTags);
            })
            .catch((err) => {
                console.error('Failed to fetch tags:', err);
                setTags([]);
            })
            .finally(() => setLoadingTags(false));
    }, [selectedPostTypes]);

    // Handle checkbox toggle
    const toggleTags = (value, type) => {
        const selected = attributes[type] || [];
        const updated = selected.includes(value)
            ? selected.filter((v) => v !== value)
            : [...selected, value];
        setAttributes({ [type]: updated });
    };

    useEffect(() => {
        if (!postIncludeTaxonomyName) return;

        setLoadingIncludeTerms(true);
        const taxonomyTermsPath = addQueryArgs(
            '/divi-ajax-filter/v1/get-taxonomy-terms',
            {
                dynamicData: postIncludeTaxonomyName,
            }
        );

        apiFetch({ path: taxonomyTermsPath })
            .then((data) => setIncludeTaxonomyTerms(data))
            .catch((err) => {
                console.error('Failed to fetch include taxonomy terms:', err);
                setIncludeTaxonomyTerms([]);
            })
            .finally(() => setLoadingIncludeTerms(false));
    }, [postIncludeTaxonomyName]);

    useEffect(() => {
        if (!postExcludeTaxonomyName || postExcludeTaxonomyName === 'none') {
            setExcludeTaxonomyTerms([]);
            return;
        }

        setLoadingExcludeTerms(true);
        const taxonomyTermsPath = addQueryArgs(
            '/divi-ajax-filter/v1/get-taxonomy-terms',
            {
                dynamicData: postExcludeTaxonomyName,
            }
        );

        apiFetch({ path: taxonomyTermsPath })
            .then((data) => setExcludeTaxonomyTerms(data))
            .catch((err) => {
                console.error('Failed to fetch exclude taxonomy terms:', err);
                setExcludeTaxonomyTerms([]);
            })
            .finally(() => setLoadingExcludeTerms(false));
    }, [postExcludeTaxonomyName]);

    useEffect(() => {
        if (!postOnloadTaxonomyName) return;

        setLoadingOnloadTerms(true);
        const taxonomyTermsPath = addQueryArgs(
            '/divi-ajax-filter/v1/get-taxonomy-terms',
            {
                dynamicData: postOnloadTaxonomyName,
            }
        );

        apiFetch({ path: taxonomyTermsPath })
            .then((data) => setOnloadTaxonomyTerms(data))
            .catch((err) => {
                console.error('Failed to fetch onload taxonomy terms:', err);
                setOnloadTaxonomyTerms([]);
            })
            .finally(() => setLoadingOnloadTerms(false));
    }, [postOnloadTaxonomyName]);

    const toggleTaxonomyTerm = (value) => {
        const selected = postIncludeTaxonomyTerm || [];
        const updated = selected.includes(value)
            ? selected.filter((v) => v !== value)
            : [...selected, value];
        setAttributes({ postIncludeTaxonomyTerm: updated });
    };

    const toggleExcludeTaxonomyTerm = (value) => {
        const selected = postExcludeTaxonomyTerm || [];
        const updated = selected.includes(value)
            ? selected.filter((v) => v !== value)
            : [...selected, value];
        setAttributes({ postExcludeTaxonomyTerm: updated });
    };

    const toggleTaxonomyTermOnLoad = (value) => {
        const selected = postOnloadTaxonomyTerm || [];
        const updated = selected.includes(value)
            ? selected.filter((v) => v !== value)
            : [...selected, value];
        setAttributes({ postOnloadTaxonomyTerm: updated });
    };

    useEffect(() => {
        if (!fetchedProducts) {
            apiFetch({ path: 'divi-ajax-filter/v1/get-products' })
                .then((data) => {
                    setProducts(data);
                    setFetchedProducts(true);
                })
                .catch((err) => {
                    console.error('Failed to fetch products:', err);
                    setProducts([
                        {
                            label: __(
                                'Failed to load Products',
                                'divi-ajax-filter'
                            ),
                            value: 'error',
                        },
                    ]);
                });
        }
    }, [fetchedProducts]);

    const toggleProduct = (value) => {
        const newValues = postExcludeProducts.includes(value)
            ? postExcludeProducts.filter((item) => item !== value)
            : [...postExcludeProducts, value];
        setAttributes({ postExcludeProducts: newValues });
    };

    const onSelectImage = (media) => {
        if (!media || !media.url) return;
        setAttributes({ mapCustomIcon: media.url });
    };

    const onRemoveImage = () => {
        setAttributes({ mapCustomIcon: '' });
    };

    return (
        <>
            <TemplatePickerPanel 
            onOpenTemplateModal={onOpenTemplateModal}/>

            <MainSettingsPanel
                postTypes={postTypes}
                selectedPostTypes={selectedPostTypes}
                setSelectedPostTypes={setSelectedPostTypes}
                togglePostType={togglePostType}
                attributes={attributes}
                setAttributes={setAttributes}
                taxonomies={taxonomies}
                onChangeToggleControl={onChangeToggleControl}
                loopTemplatesCustomOptions={loopTemplatesCustomOptions}
            />

            <LoopOptionsPanel
                attributes={attributes}
                setAttributes={setAttributes}
                selectedPostTypes={selectedPostTypes}
                taxonomies={taxonomies}
                onChangeToggleControl={onChangeToggleControl}
                renderSelect={renderSelect}
                loading={loading}
                categories={categories}
                toggleCategory={toggleCategory}
                loadingTags={loadingTags}
                tags={tags}
                toggleTags={toggleTags}
                loadingIncludeTerms={loadingIncludeTerms}
                includeTaxonomyTerms={includeTaxonomyTerms}
                toggleTaxonomyTerm={toggleTaxonomyTerm}
                loadingExcludeTerms={loadingExcludeTerms}
                excludeTaxonomyTerms={excludeTaxonomyTerms}
                toggleExcludeTaxonomyTerm={toggleExcludeTaxonomyTerm}
                products={products}
                toggleProduct={toggleProduct}
                loadingOnloadTerms={loadingOnloadTerms}
                onloadTaxonomyTerms={onloadTaxonomyTerms}
                toggleTaxonomyTermOnLoad={toggleTaxonomyTermOnLoad}
            />

            <GridSettingsPanel
                attributes={attributes}
                setAttributes={setAttributes}
                onChangeToggleControl={onChangeToggleControl}
            />

            <ElementSettingsPanel
                attributes={attributes}
                setAttributes={setAttributes}
                onChangeToggleControl={onChangeToggleControl}
                onSelectImage={onSelectImage}
                onRemoveImage={onRemoveImage}
                renderSelect={renderSelect}
            />

            <ExtraSettingsPanel
                attributes={attributes}
                setAttributes={setAttributes}
                onChangeToggleControl={onChangeToggleControl}
                renderSelect={renderSelect}
            />

            <LoopTemplateSettings
                attributes={attributes}
                setAttributes={setAttributes}
                onChangeToggleControl={onChangeToggleControl}
            />

            <BackgroundSettings
                attributes={attributes}
                setAttributes={setAttributes}
            />
        </>
    );
}
