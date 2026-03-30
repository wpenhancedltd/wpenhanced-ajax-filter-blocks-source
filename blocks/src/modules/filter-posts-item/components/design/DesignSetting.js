import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';

import TextSetting from './TextSetting';
import FieldsSettings from './FieldsSettings';
import CountSettings from './CountSettings';
import RangeSettings from './RangeSettings';
import RadioSettings from './RadioSettings';
import SwatchSettings from './SwatchSettings';
import StarSettings from './StarSettings';
import TaxonomySettings from './TaxonomySettings';
import Sizing from '../../../global/Sizing';
import Spacing from '../../../global/Spacing';
import Border from '../../../global/Border';
import BoxShadow from '../../../global/BoxShadow';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';

export default function DesignSetting({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        filter,
        filterTaxonomyType,
        filterTaxonomySubCategoryIdentification,
        filterTaxonomyCollapsibleCategories,
        filterType,
        filterCountEnable,
        swatches,
        radioApperance,
        filterPostsItemSizing,
        filterPostsItemSpacing,
        filterPostsItemBorder,
        filterPostsItemBoxShadowType,
        filterPostsItemBoxShadowH,
        filterPostsItemBoxShadowV,
        filterPostsItemBoxShadowBlur,
        filterPostsItemBoxShadowSpread,
        filterPostsItemBoxShadowColor,
        filterPostsItemBoxShadowPosition,
    } = attributes;

    const resetSizingSettings = () => {
        setAttributes({
            filterPostsItemSizing:
                blockJSON.attributes.filterPostsItemSizing.default,
        });
    };
    const isSizingFromDefault = () => {
        return (
            filterPostsItemSizing?.Width !==
                blockJSON.attributes.filterPostsItemSizing.default.Width ||
            filterPostsItemSizing?.Height !==
                blockJSON.attributes.filterPostsItemSizing.default.Height ||
            filterPostsItemSizing?.MaxWidth !==
                blockJSON.attributes.filterPostsItemSizing.default.MaxWidth ||
            filterPostsItemSizing?.MinWidth !==
                blockJSON.attributes.filterPostsItemSizing.default.MinWidth ||
            filterPostsItemSizing?.MaxHeight !==
                blockJSON.attributes.filterPostsItemSizing.default.MaxHeight ||
            filterPostsItemSizing?.MinHeight !==
                blockJSON.attributes.filterPostsItemSizing.default.MinHeight ||
            filterPostsItemSizing?.Align !==
                blockJSON.attributes.filterPostsItemSizing.default.Align
        );
    };
    const resetSpacingSettings = () => {
        setAttributes({
            filterPostsItemSpacing:
                blockJSON.attributes.filterPostsItemSpacing.default,
        });
    };
    const isSpacingFromDefault = () => {
        return (
            filterPostsItemSpacing?.margin?.top !==
                blockJSON.attributes.filterPostsItemSpacing.default.margin
                    .top ||
            filterPostsItemSpacing?.margin?.right !==
                blockJSON.attributes.filterPostsItemSpacing.default.margin
                    .right ||
            filterPostsItemSpacing?.margin?.bottom !==
                blockJSON.attributes.filterPostsItemSpacing.default.margin
                    .bottom ||
            filterPostsItemSpacing?.margin?.left !==
                blockJSON.attributes.filterPostsItemSpacing.default.margin
                    .left ||
            filterPostsItemSpacing?.padding?.top !==
                blockJSON.attributes.filterPostsItemSpacing.default.padding
                    .top ||
            filterPostsItemSpacing?.padding?.right !==
                blockJSON.attributes.filterPostsItemSpacing.default.padding
                    .right ||
            filterPostsItemSpacing?.padding?.bottom !==
                blockJSON.attributes.filterPostsItemSpacing.default.padding
                    .bottom ||
            filterPostsItemSpacing?.padding?.left !==
                blockJSON.attributes.filterPostsItemSpacing.default.padding.left
        );
    };
    const resetBorderSettings = () => {
        setAttributes({
            filterPostsItemBorder:
                blockJSON.attributes.filterPostsItemBorder.default,
        });
    };
    const isBorderFromDefault = () => {
        return (
            filterPostsItemBorder?.width !==
                blockJSON.attributes.filterPostsItemBorder.default.width ||
            filterPostsItemBorder?.style !==
                blockJSON.attributes.filterPostsItemBorder.default.style ||
            filterPostsItemBorder?.color !==
                blockJSON.attributes.filterPostsItemBorder.default.color ||
            filterPostsItemBorder?.radius?.topLeft !==
                blockJSON.attributes.filterPostsItemBorder.default.radius
                    .topLeft ||
            filterPostsItemBorder?.radius?.topRight !==
                blockJSON.attributes.filterPostsItemBorder.default.radius
                    .topRight ||
            filterPostsItemBorder?.radius?.bottomLeft !==
                blockJSON.attributes.filterPostsItemBorder.default.radius
                    .bottomLeft ||
            filterPostsItemBorder?.radius?.bottomRight !==
                blockJSON.attributes.filterPostsItemBorder.default.radius
                    .bottomRight ||
            filterPostsItemBorder?.side !==
                blockJSON.attributes.filterPostsItemBorder.default.side
        );
    };
    const resetBoxShadowSettings = () => {
        setAttributes({
            filterPostsItemBoxShadowType:
                blockJSON.attributes.filterPostsItemBoxShadowType.default,
            filterPostsItemBoxShadowH:
                blockJSON.attributes.filterPostsItemBoxShadowH.default,
            filterPostsItemBoxShadowV:
                blockJSON.attributes.filterPostsItemBoxShadowV.default,
            filterPostsItemBoxShadowBlur:
                blockJSON.attributes.filterPostsItemBoxShadowBlur.default,
            filterPostsItemBoxShadowSpread:
                blockJSON.attributes.filterPostsItemBoxShadowSpread.default,
            filterPostsItemBoxShadowColor:
                blockJSON.attributes.filterPostsItemBoxShadowColor.default,
            filterPostsItemBoxShadowPosition:
                blockJSON.attributes.filterPostsItemBoxShadowPosition.default,
        });
    };
    const isBoxShadowFromDefault = () => {
        return (
            filterPostsItemBoxShadowType !==
                blockJSON.attributes.filterPostsItemBoxShadowType.default ||
            filterPostsItemBoxShadowH !==
                blockJSON.attributes.filterPostsItemBoxShadowH.default ||
            filterPostsItemBoxShadowV !==
                blockJSON.attributes.filterPostsItemBoxShadowV.default ||
            filterPostsItemBoxShadowBlur !==
                blockJSON.attributes.filterPostsItemBoxShadowBlur.default ||
            filterPostsItemBoxShadowSpread !==
                blockJSON.attributes.filterPostsItemBoxShadowSpread.default ||
            filterPostsItemBoxShadowColor !==
                blockJSON.attributes.filterPostsItemBoxShadowColor.default ||
            filterPostsItemBoxShadowPosition !==
                blockJSON.attributes.filterPostsItemBoxShadowPosition.default
        );
    };
    return (
        <>
            <TextSetting
                attributes={attributes}
                setAttributes={setAttributes}
            />

            <FieldsSettings
                attributes={attributes}
                setAttributes={setAttributes}
            />

            {filterCountEnable && (
                <CountSettings
                    attributes={attributes}
                    setAttributes={setAttributes}
                />
            )}

            {filterType === 'number_range' && (
                <RangeSettings
                    attributes={attributes}
                    setAttributes={setAttributes}
                    onChangeToggleControl={onChangeToggleControl}
                />
            )}

            {filterType === 'radio' && (
                <RadioSettings
                    attributes={attributes}
                    setAttributes={setAttributes}
                />
            )}

            {(swatches ||
                (filterType === 'radio' &&
                    radioApperance === 'image_swatch')) && filter !== 'productrating' && (
                <SwatchSettings
                    attributes={attributes}
                    setAttributes={setAttributes}
                />
            )}

            {swatches && filter === 'productrating' && (
                <StarSettings
                    attributes={attributes}
                    setAttributes={setAttributes}
                />
            )}

            {(filter === 'category' ||
                filter === 'tags' ||
                filter === 'taxonomy') &&
                filterTaxonomyType !== 'only_parents' &&
                (filterTaxonomySubCategoryIdentification === 'indent' ||
                    filterTaxonomyCollapsibleCategories) && (
                    <TaxonomySettings
                        attributes={attributes}
                        setAttributes={setAttributes}
                    />
                )}

            <PanelBody
                title={__('Sizing', 'divi-ajax-filter')}
                initialOpen={false}
            >
                <ResetPanel
                    isDifferent={isSizingFromDefault()}
                    onReset={resetSizingSettings}
                />
                <Sizing
                    attributes={filterPostsItemSizing}
                    setAttributes={(newVal) =>
                        setAttributes({ filterPostsItemSizing: newVal })
                    }
                />
            </PanelBody>

            <PanelBody
                title={__('Spacing', 'divi-ajax-filter')}
                initialOpen={false}
            >
                <ResetPanel
                    isDifferent={isSpacingFromDefault()}
                    onReset={resetSpacingSettings}
                />
                <Spacing
                    value={filterPostsItemSpacing}
                    onChange={(newSpacing) =>
                        setAttributes({ filterPostsItemSpacing: newSpacing })
                    }
                />
            </PanelBody>

            <PanelBody
                title={__('Border', 'divi-ajax-filter')}
                initialOpen={false}
            >
                <ResetPanel
                    isDifferent={isBorderFromDefault()}
                    onReset={resetBorderSettings}
                />
                <Border
                    value={filterPostsItemBorder}
                    onChange={(newVal) =>
                        setAttributes({ filterPostsItemBorder: newVal || {} })
                    }
                />
            </PanelBody>

            <PanelBody
                title={__('Box Shadow', 'divi-ajax-filter')}
                initialOpen={false}
            >
                <ResetPanel
                    isDifferent={isBoxShadowFromDefault()}
                    onReset={resetBoxShadowSettings}
                />
                <BoxShadow
                    shadowType={filterPostsItemBoxShadowType}
                    setShadowType={(val) =>
                        setAttributes({ filterPostsItemBoxShadowType: val })
                    }
                    shadowH={filterPostsItemBoxShadowH}
                    setShadowH={(val) =>
                        setAttributes({ filterPostsItemBoxShadowH: val })
                    }
                    shadowV={filterPostsItemBoxShadowV}
                    setShadowV={(val) =>
                        setAttributes({ filterPostsItemBoxShadowV: val })
                    }
                    shadowBlur={filterPostsItemBoxShadowBlur}
                    setShadowBlur={(val) =>
                        setAttributes({ filterPostsItemBoxShadowBlur: val })
                    }
                    shadowSpread={filterPostsItemBoxShadowSpread}
                    setShadowSpread={(val) =>
                        setAttributes({ filterPostsItemBoxShadowSpread: val })
                    }
                    shadowColor={filterPostsItemBoxShadowColor}
                    setShadowColor={(val) =>
                        setAttributes({ filterPostsItemBoxShadowColor: val })
                    }
                    shadowPosition={filterPostsItemBoxShadowPosition}
                    setShadowPosition={(val) =>
                        setAttributes({ filterPostsItemBoxShadowPosition: val })
                    }
                />
            </PanelBody>
        </>
    );
}