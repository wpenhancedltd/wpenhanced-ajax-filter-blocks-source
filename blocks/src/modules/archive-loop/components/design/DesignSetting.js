import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';

import TextSetting from './TextSetting';
import PaginationSetting from './PaginationSetting';
import ActivePaginationSetting from './ActivePaginationSetting';
import ButtonLoadMoreSetting from './ButtonLoadMoreSetting';
import ViewCartButtonSetting from './ViewCartButtonSetting';
import ButtonCartSetting from './ButtonCartSetting';
import GridListButtonSetting from './GridListButtonSetting';
import LoopTemplateSettings from './LoopTemplateSettings';
import PreloaderSetting from './PreloaderSetting';
import NoResultsTextSetting from './NoResultsTextSetting';
import Sizing from '../../../global/Sizing';
import Spacing from '../../../global/Spacing';
import Border from '../../../global/Border';
import BoxShadow from '../../../global/BoxShadow';
import blockJSON from '../../block.json';
import ResetPanel from '../../../global/ResetPanel';
import { applyFilters } from '@wordpress/hooks';
import { View } from 'lucide-react';

export default function DesignSetting({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        loopTemplates,
        archiveLoopSizing,
        archiveLoopSpacing,
        archiveLoopBorder,
        archiveLoopBoxShadowType,
        archiveLoopBoxShadowH,
        archiveLoopBoxShadowV,
        archiveLoopBoxShadowBlur,
        archiveLoopBoxShadowSpread,
        archiveLoopBoxShadowColor,
        archiveLoopBoxShadowPosition,
        loadMoreEnable,
        gridStyle,
    } = attributes;

    const resetSizingSettings = () => {
        setAttributes({
            archiveLoopSizing: blockJSON.attributes.archiveLoopSizing.default,
        });
    };
    const isSizingDifferentFromDefault = () => {
        return (
            archiveLoopSizing?.Width !==
                blockJSON.attributes.archiveLoopSizing.default.Width ||
            archiveLoopSizing?.Height !==
                blockJSON.attributes.archiveLoopSizing.default.Height ||
            archiveLoopSizing?.MaxWidth !==
                blockJSON.attributes.archiveLoopSizing.default.MaxWidth ||
            archiveLoopSizing?.MinWidth !==
                blockJSON.attributes.archiveLoopSizing.default.MinWidth ||
            archiveLoopSizing?.MaxHeight !==
                blockJSON.attributes.archiveLoopSizing.default.MaxHeight ||
            archiveLoopSizing?.MinHeight !==
                blockJSON.attributes.archiveLoopSizing.default.MinHeight ||
            archiveLoopSizing?.Align !==
                blockJSON.attributes.archiveLoopSizing.default.Align
        );
    };
    const resetSpacingSettings = () => {
        setAttributes({
            archiveLoopSpacing: blockJSON.attributes.archiveLoopSpacing.default,
        });
    };
    const isSpacingDifferentFromDefault = () => {
        return (
            archiveLoopSpacing?.margin?.top !==
                blockJSON.attributes.archiveLoopSpacing.default.margin.top ||
            archiveLoopSpacing?.margin?.right !==
                blockJSON.attributes.archiveLoopSpacing.default.margin.right ||
            archiveLoopSpacing?.margin?.bottom !==
                blockJSON.attributes.archiveLoopSpacing.default.margin.bottom ||
            archiveLoopSpacing?.margin?.left !==
                blockJSON.attributes.archiveLoopSpacing.default.margin.left ||
            archiveLoopSpacing?.padding?.top !==
                blockJSON.attributes.archiveLoopSpacing.default.padding.top ||
            archiveLoopSpacing?.padding?.right !==
                blockJSON.attributes.archiveLoopSpacing.default.padding.right ||
            archiveLoopSpacing?.padding?.bottom !==
                blockJSON.attributes.archiveLoopSpacing.default.padding
                    .bottom ||
            archiveLoopSpacing?.padding?.left !==
                blockJSON.attributes.archiveLoopSpacing.default.padding.left
        );
    };
    const resetBorderSettings = () => {
        setAttributes({
            archiveLoopBorder: blockJSON.attributes.archiveLoopBorder.default,
        });
    };
    const isBorderDifferentFromDefault = () => {
        return (
            archiveLoopBorder?.width !==
                blockJSON.attributes.archiveLoopBorder.default.width ||
            archiveLoopBorder?.style !==
                blockJSON.attributes.archiveLoopBorder.default.style ||
            archiveLoopBorder?.color !==
                blockJSON.attributes.archiveLoopBorder.default.color ||
            archiveLoopBorder?.radius?.topLeft !==
                blockJSON.attributes.archiveLoopBorder.default.radius.topLeft ||
            archiveLoopBorder?.radius?.topRight !==
                blockJSON.attributes.archiveLoopBorder.default.radius
                    .topRight ||
            archiveLoopBorder?.radius?.bottomLeft !==
                blockJSON.attributes.archiveLoopBorder.default.radius
                    .bottomLeft ||
            archiveLoopBorder?.radius?.bottomRight !==
                blockJSON.attributes.archiveLoopBorder.default.radius
                    .bottomRight ||
            archiveLoopBorder?.side !==
                blockJSON.attributes.archiveLoopBorder.default.side
        );
    };
    const resetBoxShadowSettings = () => {
        setAttributes({
            archiveLoopBoxShadowType:
                blockJSON.attributes.archiveLoopBoxShadowType.default,
            archiveLoopBoxShadowH:
                blockJSON.attributes.archiveLoopBoxShadowH.default,
            archiveLoopBoxShadowV:
                blockJSON.attributes.archiveLoopBoxShadowV.default,
            archiveLoopBoxShadowBlur:
                blockJSON.attributes.archiveLoopBoxShadowBlur.default,
            archiveLoopBoxShadowSpread:
                blockJSON.attributes.archiveLoopBoxShadowSpread.default,
            archiveLoopBoxShadowColor:
                blockJSON.attributes.archiveLoopBoxShadowColor.default,
            archiveLoopBoxShadowPosition:
                blockJSON.attributes.archiveLoopBoxShadowPosition.default,
        });
    };
    const isBoxShadowDifferentFromDefault = () => {
        return (
            archiveLoopBoxShadowType !==
                blockJSON.attributes.archiveLoopBoxShadowType.default ||
            archiveLoopBoxShadowH !==
                blockJSON.attributes.archiveLoopBoxShadowH.default ||
            archiveLoopBoxShadowV !==
                blockJSON.attributes.archiveLoopBoxShadowV.default ||
            archiveLoopBoxShadowBlur !==
                blockJSON.attributes.archiveLoopBoxShadowBlur.default ||
            archiveLoopBoxShadowSpread !==
                blockJSON.attributes.archiveLoopBoxShadowSpread.default ||
            archiveLoopBoxShadowColor !==
                blockJSON.attributes.archiveLoopBoxShadowColor.default ||
            archiveLoopBoxShadowPosition !==
                blockJSON.attributes.archiveLoopBoxShadowPosition.default
        );
    };

    return (
        <>
            <TextSetting
                attributes={attributes}
                setAttributes={setAttributes}
            />
            <NoResultsTextSetting
                attributes={attributes}
                setAttributes={setAttributes}
            />
            {loadMoreEnable === 'pagination' && (
                <>
                    <PaginationSetting
                        attributes={attributes}
                        setAttributes={setAttributes}
                    />

                    <ActivePaginationSetting
                        attributes={attributes}
                        setAttributes={setAttributes}
                    />
                </>
            )}

            {applyFilters(
                'divi_ajax_filter_al_button_loadmore_setting_design_controls',
                null,
                {
                    loadMoreEnable,
                    onChangeToggleControl,
                    ButtonLoadMoreSetting,
                    attributes,
                    setAttributes,
                }
            )}

            {loopTemplates === 'product-default' && (
                <ButtonCartSetting
                    attributes={attributes}
                    setAttributes={setAttributes}
                    onChangeToggleControl={onChangeToggleControl}
                />
            )}

            {loopTemplates === 'product-default' && (
                <ViewCartButtonSetting
                    attributes={attributes}
                    setAttributes={setAttributes}
                    onChangeToggleControl={onChangeToggleControl}
                />
            )}
            
             {applyFilters('divi_ajax_filter_al_grid_list_button_setting_design_controls', null, {
                gridStyle,
                GridListButtonSetting,
                attributes,
                setAttributes,
            })}

            <LoopTemplateSettings
                attributes={attributes}
                setAttributes={setAttributes}
                onChangeToggleControl={onChangeToggleControl}
            />

            <PreloaderSetting
                attributes={attributes}
                setAttributes={setAttributes}
            />

            <PanelBody
                title={__('Sizing', 'divi-ajax-filter')}
                initialOpen={false}
            >
                <ResetPanel
                    isDifferent={isSizingDifferentFromDefault()}
                    onReset={resetSizingSettings}
                />
                <Sizing
                    attributes={archiveLoopSizing}
                    setAttributes={(newVal) =>
                        setAttributes({ archiveLoopSizing: newVal })
                    }
                />
            </PanelBody>

            <PanelBody
                title={__('Spacing', 'divi-ajax-filter')}
                initialOpen={false}
            >
                <ResetPanel
                    isDifferent={isSpacingDifferentFromDefault()}
                    onReset={resetSpacingSettings}
                />
                <Spacing
                    value={archiveLoopSpacing}
                    onChange={(newSpacing) =>
                        setAttributes({ archiveLoopSpacing: newSpacing })
                    }
                />
            </PanelBody>

            <PanelBody
                title={__('Border', 'divi-ajax-filter')}
                initialOpen={false}
            >
                <ResetPanel
                    isDifferent={isBorderDifferentFromDefault()}
                    onReset={resetBorderSettings}
                />
                <Border
                    value={archiveLoopBorder}
                    onChange={(newVal) =>
                        setAttributes({ archiveLoopBorder: newVal || {} })
                    }
                />
            </PanelBody>

            <PanelBody
                title={__('Box Shadow', 'divi-ajax-filter')}
                initialOpen={false}
            >
                <ResetPanel
                    isDifferent={isBoxShadowDifferentFromDefault()}
                    onReset={resetBoxShadowSettings}
                />
                <BoxShadow
                    shadowType={archiveLoopBoxShadowType}
                    setShadowType={(val) =>
                        setAttributes({ archiveLoopBoxShadowType: val })
                    }
                    shadowH={archiveLoopBoxShadowH}
                    setShadowH={(val) =>
                        setAttributes({ archiveLoopBoxShadowH: val })
                    }
                    shadowV={archiveLoopBoxShadowV}
                    setShadowV={(val) =>
                        setAttributes({ archiveLoopBoxShadowV: val })
                    }
                    shadowBlur={archiveLoopBoxShadowBlur}
                    setShadowBlur={(val) =>
                        setAttributes({ archiveLoopBoxShadowBlur: val })
                    }
                    shadowSpread={archiveLoopBoxShadowSpread}
                    setShadowSpread={(val) =>
                        setAttributes({ archiveLoopBoxShadowSpread: val })
                    }
                    shadowColor={archiveLoopBoxShadowColor}
                    setShadowColor={(val) =>
                        setAttributes({ archiveLoopBoxShadowColor: val })
                    }
                    shadowPosition={archiveLoopBoxShadowPosition}
                    setShadowPosition={(val) =>
                        setAttributes({ archiveLoopBoxShadowPosition: val })
                    }
                />
            </PanelBody>
        </>
    );
}