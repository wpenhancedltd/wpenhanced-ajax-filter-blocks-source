import { __ } from '@wordpress/i18n';
import { PanelBody, TabPanel } from '@wordpress/components';

import GeneralTab from './LoopOptionsTabs/GeneralTab';
import TermsTab from './LoopOptionsTabs/TermsTab';
import ExcludeTermsTab from './LoopOptionsTabs/ExcludeTermsTab';
import OnLoadTab from './LoopOptionsTabs/OnLoadTab';
import SortingTab from './LoopOptionsTabs/SortingTab';
export default function LoopOptionsPanel({
    attributes,
    setAttributes,
    selectedPostTypes,
    taxonomies,
    onChangeToggleControl,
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
    loadingExcludeTerms,
    excludeTaxonomyTerms,
    toggleExcludeTaxonomyTerm,
    products,
    toggleProduct,
    loadingOnloadTerms,
    onloadTaxonomyTerms,
    toggleTaxonomyTermOnLoad,
}) {
    return (
        <PanelBody
            title={__('Loop Options', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <TabPanel
                className='loop-options-tab-panel'
                activeClass='active-tab'
                tabs={[
                    {
                        name: 'general',
                        title: __('General', 'divi-ajax-filter'),
                        className: 'general-tab',
                    },
                    {
                        name: 'terms',
                        title: __('Terms', 'divi-ajax-filter'),
                        className: 'terms-tab',
                    },
                    {
                        name: 'exclude-terms',
                        title: __('Exclude Terms', 'divi-ajax-filter'),
                        className: 'exclude-terms-tab',
                    },
                    {
                        name: 'on-load',
                        title: __('On Load', 'divi-ajax-filter'),
                        className: 'on-load-tab',
                    },
                    {
                        name: 'sorting',
                        title: __('Sorting', 'divi-ajax-filter'),
                        className: 'sorting-tab',
                    },
                ]}
            >
                {(tab) => (
                    <>
                        {tab.name === 'general' && (
                            <GeneralTab
                                attributes={attributes}
                                setAttributes={setAttributes}
                                selectedPostTypes={selectedPostTypes}
                                taxonomies={taxonomies}
                                onChangeToggleControl={onChangeToggleControl}
                                renderSelect={renderSelect}
                            />
                        )}

                        {tab.name === 'terms' && (
                            <TermsTab
                                attributes={attributes}
                                setAttributes={setAttributes}
                                taxonomies={taxonomies}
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
                            />
                        )}

                        {tab.name === 'exclude-terms' && (
                            <ExcludeTermsTab
                                attributes={attributes}
                                setAttributes={setAttributes}
                                selectedPostTypes={selectedPostTypes}
                                loading={loading}
                                categories={categories}
                                toggleCategory={toggleCategory}
                                loadingTags={loadingTags}
                                tags={tags}
                                toggleTags={toggleTags}
                                taxonomies={taxonomies}
                                loadingExcludeTerms={loadingExcludeTerms}
                                excludeTaxonomyTerms={excludeTaxonomyTerms}
                                toggleExcludeTaxonomyTerm={toggleExcludeTaxonomyTerm}
                                renderSelect={renderSelect}
                                products={products}
                                toggleProduct={toggleProduct}
                            />
                        )}

                        {tab.name === 'on-load' && (
                            <OnLoadTab
                                attributes={attributes}
                                setAttributes={setAttributes}
                                taxonomies={taxonomies}
                                loading={loading}
                                categories={categories}
                                toggleCategory={toggleCategory}
                                loadingTags={loadingTags}
                                tags={tags}
                                toggleTags={toggleTags}
                                loadingOnloadTerms={loadingOnloadTerms}
                                onloadTaxonomyTerms={onloadTaxonomyTerms}
                                toggleTaxonomyTermOnLoad={
                                    toggleTaxonomyTermOnLoad
                                }
                            />
                        )}

                        {tab.name === 'sorting' && (
                            <SortingTab
                                attributes={attributes}
                                setAttributes={setAttributes}
                                renderSelect={renderSelect}
                            />
                        )}
                    </>
                )}
            </TabPanel>
        </PanelBody>
    );
}