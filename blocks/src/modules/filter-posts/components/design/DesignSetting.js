import { __ } from '@wordpress/i18n';
import { PanelBody, Flex, Tooltip, Button } from '@wordpress/components';
import { RotateCcw } from 'lucide-react';
import { applyFilters } from '@wordpress/hooks';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';
import TextSetting from './TextSetting';
import FilterItemSettings from './FilterItemSettings';
import ItemTextSettings from './ItemTextSettings';
import FilterHeadingSettings from './FilterHeadingSettings';
import FilterFieldsSettings from './FilterFieldsSettings';
import AllButtonsSetting from './AllButtonsSetting';
import SearchButtonsSetting from './SearchButtonsSetting';
import ResetButtonsSetting from './ResetButtonsSetting';
import FilterParametersSetting from './FilterParametersSetting';
import MobileSettings from './MobileSettings';
import Sizing from '../../../global/Sizing';
import Spacing from '../../../global/Spacing';
import Border from '../../../global/Border';
import BoxShadow from '../../../global/BoxShadow';

export default function DesignSetting({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        toggle,
        toggleIndividualItems,
        filterPostsSizingGroup,
        filterPostsSpacing,
        filterPostsBorder,
        filterPostsBoxShadowType,
        filterPostsBoxShadowH,
        filterPostsBoxShadowV,
        filterPostsBoxShadowBlur,
        filterPostsBoxShadowSpread,
        filterPostsBoxShadowColor,
        filterPostsBoxShadowPosition,
    } = attributes;

    // Example: reset only sizing group
    const resetSizing = () => {
        setAttributes({
            filterPostsSizingGroup:
                blockJSON.attributes.filterPostsSizingGroup.default,
        });
    };
    const resetSpacing = () => {
        setAttributes({
            filterPostsSpacing: blockJSON.attributes.filterPostsSpacing.default,
        });
    };
    const resetBorder = () => {
        setAttributes({
            filterPostsBorder: blockJSON.attributes.filterPostsBorder.default,
        });
    };
    const resetBoxShadow = () => {
        setAttributes({
            filterPostsBoxShadowType:
                blockJSON.attributes.filterPostsBoxShadowType.default,
            filterPostsBoxShadowH:
                blockJSON.attributes.filterPostsBoxShadowH.default,
            filterPostsBoxShadowV:
                blockJSON.attributes.filterPostsBoxShadowV.default,
            filterPostsBoxShadowBlur:
                blockJSON.attributes.filterPostsBoxShadowBlur.default,
            filterPostsBoxShadowSpread:
                blockJSON.attributes.filterPostsBoxShadowSpread.default,
            filterPostsBoxShadowColor:
                blockJSON.attributes.filterPostsBoxShadowColor.default,
            filterPostsBoxShadowPosition:
                blockJSON.attributes.filterPostsBoxShadowPosition.default,
        });
    };

    // Example: check if box shadow is different from default
    const isBoxShadowDifferent = () => {
        return (
            filterPostsBoxShadowType !==
                blockJSON.attributes.filterPostsBoxShadowType.default ||
            filterPostsBoxShadowH !==
                blockJSON.attributes.filterPostsBoxShadowH.default ||
            filterPostsBoxShadowV !==
                blockJSON.attributes.filterPostsBoxShadowV.default ||
            filterPostsBoxShadowBlur !==
                blockJSON.attributes.filterPostsBoxShadowBlur.default ||
            filterPostsBoxShadowSpread !==
                blockJSON.attributes.filterPostsBoxShadowSpread.default ||
            filterPostsBoxShadowColor !==
                blockJSON.attributes.filterPostsBoxShadowColor.default ||
            filterPostsBoxShadowPosition !==
                blockJSON.attributes.filterPostsBoxShadowPosition.default
        );
    };
    // Example: check if border is different from default
    const isBorderDifferent = () => {
        return (
            filterPostsBorder?.width !==
                blockJSON.attributes.filterPostsBorder.default.width ||
            filterPostsBorder?.style !==
                blockJSON.attributes.filterPostsBorder.default.style ||
            filterPostsBorder?.color !==
                blockJSON.attributes.filterPostsBorder.default.color ||
            filterPostsBorder?.radius?.topLeft !==
                blockJSON.attributes.filterPostsBorder.default.radius.topLeft ||
            filterPostsBorder?.radius?.topRight !==
                blockJSON.attributes.filterPostsBorder.default.radius
                    .topRight ||
            filterPostsBorder?.radius?.bottomLeft !==
                blockJSON.attributes.filterPostsBorder.default.radius
                    .bottomLeft ||
            filterPostsBorder?.radius?.bottomRight !==
                blockJSON.attributes.filterPostsBorder.default.radius
                    .bottomRight ||
            filterPostsBorder?.side !==
                blockJSON.attributes.filterPostsBorder.default.side
        );
    };
    const isSpacingDifferent = () => {
        return (
            filterPostsSpacing?.margin?.top !==
                blockJSON.attributes.filterPostsSpacing.default.margin.top ||
            filterPostsSpacing?.margin?.right !==
                blockJSON.attributes.filterPostsSpacing.default.margin.right ||
            filterPostsSpacing?.margin?.bottom !==
                blockJSON.attributes.filterPostsSpacing.default.margin.bottom ||
            filterPostsSpacing?.margin?.left !==
                blockJSON.attributes.filterPostsSpacing.default.margin.left ||
            filterPostsSpacing?.padding?.top !==
                blockJSON.attributes.filterPostsSpacing.default.padding.top ||
            filterPostsSpacing?.padding?.right !==
                blockJSON.attributes.filterPostsSpacing.default.padding.right ||
            filterPostsSpacing?.padding?.bottom !==
                blockJSON.attributes.filterPostsSpacing.default.padding
                    .bottom ||
            filterPostsSpacing?.padding?.left !==
                blockJSON.attributes.filterPostsSpacing.default.padding.left
        );
    };

    // Example: check if sizing is different from default
    const isSizingDifferent = () => {
        return (
            filterPostsSizingGroup?.Width !==
                blockJSON.attributes.filterPostsSizingGroup.default.Width ||
            filterPostsSizingGroup?.Height !==
                blockJSON.attributes.filterPostsSizingGroup.default.Height ||
            filterPostsSizingGroup?.MaxWidth !==
                blockJSON.attributes.filterPostsSizingGroup.default.MaxWidth ||
            filterPostsSizingGroup?.MinWidth !==
                blockJSON.attributes.filterPostsSizingGroup.default.MinWidth ||
            filterPostsSizingGroup?.MaxHeight !==
                blockJSON.attributes.filterPostsSizingGroup.default.MaxHeight ||
            filterPostsSizingGroup?.MinHeight !==
                blockJSON.attributes.filterPostsSizingGroup.default.MinHeight ||
            filterPostsSizingGroup?.Align !==
                blockJSON.attributes.filterPostsSizingGroup.default.Align
        );
    };
    return (
        <>
            <TextSetting
                attributes={attributes}
                setAttributes={setAttributes}
            />

            <FilterItemSettings
                attributes={attributes}
                setAttributes={setAttributes}
            />

            {/* Not used anywhere so commented out */}
            {/* <ItemTextSettings
                attributes={attributes}
                setAttributes={setAttributes}
            /> */}

            <FilterHeadingSettings
                attributes={attributes}
                setAttributes={setAttributes}
            />

            <FilterFieldsSettings
                attributes={attributes}
                setAttributes={setAttributes}
            />

            <AllButtonsSetting
                attributes={attributes}
                setAttributes={setAttributes}
                onChangeToggleControl={onChangeToggleControl}
            />

            <SearchButtonsSetting
                attributes={attributes}
                setAttributes={setAttributes}
                onChangeToggleControl={onChangeToggleControl}
            />

            <ResetButtonsSetting
                attributes={attributes}
                setAttributes={setAttributes}
                onChangeToggleControl={onChangeToggleControl}
            />

            <FilterParametersSetting
                attributes={attributes}
                setAttributes={setAttributes}
                onChangeToggleControl={onChangeToggleControl}
            />

            {applyFilters('divi_ajax_filter_fp_toggle_mobile_design_controls', null, {
                toggle,
                onChangeToggleControl,
                MobileSettings,
                attributes,
                setAttributes,
            })}
            
            <PanelBody
                title={__('Sizing', 'divi-ajax-filter')}
                initialOpen={false}
            >
                <ResetPanel
                    isDifferent={isSizingDifferent()}
                    onReset={resetSizing}
                />
                <Sizing
                    attributes={filterPostsSizingGroup}
                    setAttributes={(newVal) =>
                        setAttributes({ filterPostsSizingGroup: newVal })
                    }
                />
            </PanelBody>

            <PanelBody
                title={__('Spacing', 'divi-ajax-filter')}
                initialOpen={false}
            >
                <ResetPanel
                    isDifferent={isSpacingDifferent()}
                    onReset={resetSpacing}
                />

                <Spacing
                    value={filterPostsSpacing}
                    onChange={(newSpacing) =>
                        setAttributes({ filterPostsSpacing: newSpacing })
                    }
                />
            </PanelBody>

            <PanelBody
                title={__('Border', 'divi-ajax-filter')}
                initialOpen={false}
            >
                <ResetPanel
                    isDifferent={isBorderDifferent()}
                    onReset={resetBorder}
                />

                <Border
                    value={filterPostsBorder}
                    onChange={(newVal) =>
                        setAttributes({ filterPostsBorder: newVal || {} })
                    }
                />
            </PanelBody>

            <PanelBody
                title={__('Box Shadow', 'divi-ajax-filter')}
                initialOpen={false}
            >
                <ResetPanel
                    isDifferent={isBoxShadowDifferent()}
                    onReset={resetBoxShadow}
                />
                <BoxShadow
                    shadowType={filterPostsBoxShadowType}
                    setShadowType={(val) =>
                        setAttributes({ filterPostsBoxShadowType: val })
                    }
                    shadowH={filterPostsBoxShadowH}
                    setShadowH={(val) =>
                        setAttributes({ filterPostsBoxShadowH: val })
                    }
                    shadowV={filterPostsBoxShadowV}
                    setShadowV={(val) =>
                        setAttributes({ filterPostsBoxShadowV: val })
                    }
                    shadowBlur={filterPostsBoxShadowBlur}
                    setShadowBlur={(val) =>
                        setAttributes({ filterPostsBoxShadowBlur: val })
                    }
                    shadowSpread={filterPostsBoxShadowSpread}
                    setShadowSpread={(val) =>
                        setAttributes({ filterPostsBoxShadowSpread: val })
                    }
                    shadowColor={filterPostsBoxShadowColor}
                    setShadowColor={(val) =>
                        setAttributes({ filterPostsBoxShadowColor: val })
                    }
                    shadowPosition={filterPostsBoxShadowPosition}
                    setShadowPosition={(val) =>
                        setAttributes({ filterPostsBoxShadowPosition: val })
                    }
                />
            </PanelBody>
        </>
    );
}