import { __ } from '@wordpress/i18n';
import { PanelBody, TabPanel } from '@wordpress/components';

import GeneralTab from './LoopTemplateTabs/GeneralTab';
import BlogTab from './LoopTemplateTabs/BlogTab';
import ImageBackgroundTab from './LoopTemplateTabs/ImageBackgroundTab';
import ProductsTab from './LoopTemplateTabs/ProductsTab';
import blockJSON from '../../block.json';
import ResetPanel from '../../../global/ResetPanel';
export default function LoopTemplateSettings({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    return (
        <PanelBody
            title={__('Loop Template Settings', 'divi-ajax-filter')}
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
                    ...((attributes.loopTemplates === 'divi-blog' ||
                        attributes.loopTemplates === 'minimal-list')
                        ? [
                              {
                                  name: 'blog-style',
                                  title: __('Blog', 'divi-ajax-filter'),
                                  className: 'blog-style-tab',
                              },
                          ]
                        : []),
                    ...(attributes.loopTemplates === 'image-background'
                        ? [
                              {
                                  name: 'image-background',
                                  title: __(
                                      'Image Background',
                                      'divi-ajax-filter'
                                  ),
                                  className: 'image-background-tab',
                              },
                          ]
                        : []),
                    ...(attributes.loopTemplates === 'product-default'
                        ? [
                              {
                                  name: 'products',
                                  title: __('Products', 'divi-ajax-filter'),
                                  className: 'products-tab',
                              },
                          ]
                        : []),
                ]}
            >
                {(tab) => (
                    <>
                        {tab.name === 'general' && (
                            <GeneralTab
                                attributes={attributes}
                                setAttributes={setAttributes}
                                onChangeToggleControl={onChangeToggleControl}
                            />
                        )}

                        {tab.name === 'image-background' &&
                            attributes.loopTemplates === 'image-background' && (
                            <>
                             <ImageBackgroundTab
                                    attributes={attributes}
                                    setAttributes={setAttributes}
                                    onChangeToggleControl={
                                        onChangeToggleControl
                                    }
                            />
                            <BlogTab
                                    attributes={attributes}
                                    setAttributes={setAttributes}
                                />
                            </>
                            )}

                        {tab.name === 'products' &&
                            attributes.loopTemplates === 'product-default' && (
                                <ProductsTab
                                    attributes={attributes}
                                    setAttributes={setAttributes}
                                />
                            )}
                        {tab.name === 'blog-style' &&
                            (attributes.loopTemplates === 'divi-blog' ||
                                attributes.loopTemplates === 'minimal-list' || attributes.loopTemplates === 'image-background') && (
                                <BlogTab
                                    attributes={attributes}
                                    setAttributes={setAttributes}
                                />
                            )}
                    </>
                )}
            </TabPanel>
        </PanelBody>
    );
}
