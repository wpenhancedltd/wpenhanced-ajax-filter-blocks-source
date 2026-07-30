import { __ } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';

import MainSetting from './MainSetting';
import LayoutOptionsSetting from './LayoutOptionsSetting';
import RadioSettings from './RadioSettings';
import SelectSettings from './SelectSettings';
import RangeSettings from './RangeSettings';
import SearchSettings from './SearchSettings';
import TaxonomySettings from './TaxonomySettings';
import AcfSettings from './AcfSettings';
import EmptyOptionsSettings from './EmptyOptionsSettings';
import CountSettings from './CountSettings';
import ConditionalLogicSettings from './ConditionalLogicSettings';
import BackgroundSettings from './BackgroundSettings';

export default function ContentSetting({ clientId, attributes, setAttributes, onChangeToggleControl, parentPostType }) {

    const { filter, filterType } = attributes;

    const defaultOptions = {
        none: { label: __("None", "divi-ajax-filter") },
        category: { label: __("Categories", "divi-ajax-filter") },
        tags: { label: __("Tags", "divi-ajax-filter") },
        search: { label: __("Search", "divi-ajax-filter") },
        taxonomy: { label: __("Taxonomy", "divi-ajax-filter") },
        custom_meta: { label: __("Custom Meta", "divi-ajax-filter") },
        published_date: { label: __("Published Date", "divi-ajax-filter") },
        posttypes: { label: __("Post Types", "divi-ajax-filter") },
        loading: { label: __("Loading More...", "divi-ajax-filter") },
    };
    const defaultTaxonomies = defaultOptions;

    const [filterOptions, setFilterOptions] = useState(defaultOptions);
    const [filterTaxonomies, setFilterTaxonomies] = useState(defaultTaxonomies);
    const [fetchedPostTypes, setFetchedPostTypes] = useState(false);
    const [fetchedACFFields, setFetchedACFFields] = useState(false);
    const [fetchedProductAttributes, setFetchedProductAttributes] = useState(false);
    const [fetchedACFDatabase, setFetchedACFDatabase] = useState(false);

    useEffect(() => {
        apiFetch({ path: '/divi-ajax-filter/v1/get-filter-options' })
            .then((data) => {
                if (data && typeof data === 'object') {
                    const optionsWithNone = {
                        none: { label: __("None", "divi-ajax-filter") },
                        ...data
                    };
                    setFilterOptions(optionsWithNone);
                }
            })
            .catch((error) => {
                console.error('Error loading filter options:', error);
                setFilterOptions({
                    error: { label: __("Failed to load options", "divi-ajax-filter") }
                });
            });
    }, []);

    useEffect(() => {
        apiFetch({ path: '/divi-ajax-filter/v1/get-taxonomies' })
            .then((data) => {
                if (data && typeof data === 'object') {
                    setFilterTaxonomies(data);
                }
            })
            .catch((error) => {
                console.error('Error loading filter options:', error);
                setFilterTaxonomies({
                    error: { label: __("Failed to load options", "divi-ajax-filter") }
                });
            });
    }, []);

    useEffect(() => {
        apiFetch({ path: '/divi-ajax-filter/v1/get-post-types' })
            .then((data) => {
                if (data && typeof data === 'object') {
                    setFetchedPostTypes(data);
                }
            })
            .catch((error) => {
                console.error('Error loading filter options:', error);
                setFetchedPostTypes({
                    error: { label: __("Failed to load options", "divi-ajax-filter") }
                });
            });
    }, []);

    useEffect(() => {
        apiFetch({ path: '/divi-ajax-filter/v1/get-acf-fields' })
            .then((data) => {
                if (data && typeof data === 'object') {
                    setFetchedACFFields(data);
                }
            })
            .catch((error) => {
                console.error('Error loading filter options:', error);
                setFetchedACFFields({
                    error: { label: __("Failed to load options", "divi-ajax-filter") }
                });
            });
    }, []);

    useEffect(() => {
        apiFetch({ path: '/divi-ajax-filter/v1/get-product-attributes' })
            .then((data) => {
                if (data && typeof data === 'object') {
                    setFetchedProductAttributes(data);
                }
            })
            .catch((error) => {
                console.error('Error loading filter options:', error);
                setFetchedProductAttributes({
                    error: { label: __("Failed to load options", "divi-ajax-filter") }
                });
            });
    }, []);

    useEffect(() => {
        apiFetch({ path: '/divi-ajax-filter/v1/get-acf-tables' })
            .then((data) => {
                if (data && typeof data === 'object') {
                    setFetchedACFDatabase(data);
                }
            })
            .catch((error) => {
                console.error('Error loading ACF database tables:', error);
                setFetchedACFDatabase({
                    error: { label: __("Failed to load options", "divi-ajax-filter") }
                });
            });
    }, []);

    return (
        <>
            <MainSetting
                attributes={attributes}
                setAttributes={setAttributes}
                onChangeToggleControl={onChangeToggleControl}
                filterOptions={filterOptions}
                filterTaxonomies={filterTaxonomies}
                fetchedPostTypes={fetchedPostTypes}
                fetchedACFFields={fetchedACFFields}
                fetchedProductAttributes={fetchedProductAttributes}
                parentPostType={parentPostType}
                clientId={clientId}
            />

            <LayoutOptionsSetting
                attributes={attributes}
                setAttributes={setAttributes}
                onChangeToggleControl={onChangeToggleControl}
            />

            {filterType === 'radio' && (
                <RadioSettings
                    attributes={attributes}
                    setAttributes={setAttributes}
                    onChangeToggleControl={onChangeToggleControl}
                    fetchedACFFields={fetchedACFFields}
                    parentPostType={parentPostType}
                />
            )}

            {filterType === 'select' && filter !== 'search' && (
                <SelectSettings
                    attributes={attributes}
                    setAttributes={setAttributes}
                    onChangeToggleControl={onChangeToggleControl}
                />
            )}

            {filterType === 'number_range' && (
                <RangeSettings
                    attributes={attributes}
                    setAttributes={setAttributes}
                    onChangeToggleControl={onChangeToggleControl}
                />
            )}
            {filter === 'search' && (
                <SearchSettings
                    attributes={attributes}
                    setAttributes={setAttributes}
                    onChangeToggleControl={onChangeToggleControl}
                />
            )}
            {(filter === 'category' ||
                filter === 'tags' ||
                filter === 'taxonomy') && (
                <TaxonomySettings
                    attributes={attributes}
                    setAttributes={setAttributes}
                    onChangeToggleControl={onChangeToggleControl}
                />
            )}
            {(filter === 'acf' || filter === 'acf_map') && (
                <AcfSettings
                    attributes={attributes}
                    setAttributes={setAttributes}
                    onChangeToggleControl={onChangeToggleControl}
                    filterTaxonomies={filterTaxonomies}
                    fetchedACFFields={fetchedACFFields}
                    fetchedACFDatabase={fetchedACFDatabase}
                    parentPostType={parentPostType}
                />
            )}
            {!(
                filter === 'productprice' ||
                filter === 'search' ||
                filter === 'acf_map' ||
                filter === 'productweight' ||
                filterType === 'number_range'
            ) && (
                <EmptyOptionsSettings
                    attributes={attributes}
                    onChangeToggleControl={onChangeToggleControl}
                />
            )}

            {filterType === 'radio' && (
                <CountSettings
                    attributes={attributes}
                    onChangeToggleControl={onChangeToggleControl}
                />
            )}

            <ConditionalLogicSettings
                clientId={clientId}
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