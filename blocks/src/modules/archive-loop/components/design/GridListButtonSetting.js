import { __ } from '@wordpress/i18n';
import { PanelBody, Tooltip, BorderBoxControl } from '@wordpress/components';
import { ColorPalette } from '@wordpress/block-editor';
import {
    PanelColorSettings as PanelColorGradientSettings,
} from '@wordpress/block-editor';
import IconSelector from '../../../global/IconSelector';
import { TabPanel } from '@wordpress/components';
import Spacing from '../../../global/Spacing';
import Border from '../../../global/Border';
import BoxShadow from '../../../global/BoxShadow';
import blockJSON from '../../block.json';
import ResetPanel from '../../../global/ResetPanel';
export default function GridListButtonSetting({ attributes, setAttributes }) {
    const {
        gridViewIcon,
        listViewIcon,
        listGridIconColor,
        listGridHoverIconColor,
        listGridActiveIconColor,
        listGridIconBackgroundColor,
        listGridHoverIconBackgroundColor,
        listGridActiveIconBackgroundColor,
        listGridIconSpacing,
        listGridIconBorder,
        listGridBoxShadowType,
        listGridBoxShadowH,
        listGridBoxShadowV,
        listGridBoxShadowBlur,
        listGridBoxShadowSpread,
        listGridBoxShadowColor,
        listGridBoxShadowPosition,
    } = attributes;

    const isDifferentFromDefault = () => {
        return (
            JSON.stringify(gridViewIcon) !== JSON.stringify(blockJSON.attributes.gridViewIcon.default) ||
            JSON.stringify(listViewIcon) !== JSON.stringify(blockJSON.attributes.listViewIcon.default) ||
            listGridIconColor !==
                blockJSON.attributes.listGridIconColor.default ||
            listGridHoverIconColor !==
                blockJSON.attributes.listGridHoverIconColor.default ||
            listGridActiveIconColor !==
                blockJSON.attributes.listGridActiveIconColor.default ||
            listGridIconBackgroundColor !==
                blockJSON.attributes.listGridIconBackgroundColor.default ||
            listGridHoverIconBackgroundColor !==
                blockJSON.attributes.listGridHoverIconBackgroundColor.default ||
            listGridActiveIconBackgroundColor !==
                blockJSON.attributes.listGridActiveIconBackgroundColor
                    .default ||
            listGridIconSpacing?.margin?.top !==
                blockJSON.attributes.listGridIconSpacing.default.margin
                    .top ||
            listGridIconSpacing?.margin?.right !==
                blockJSON.attributes.listGridIconSpacing.default.margin
                    .right ||
            listGridIconSpacing?.margin?.bottom !==
                blockJSON.attributes.listGridIconSpacing.default.margin
                    .bottom ||
            listGridIconSpacing?.margin?.left !==
                blockJSON.attributes.listGridIconSpacing.default.margin
                    .left ||
            listGridIconSpacing?.padding?.top !==
                blockJSON.attributes.listGridIconSpacing.default.padding
                    .top ||
            listGridIconSpacing?.padding?.right !==
                blockJSON.attributes.listGridIconSpacing.default.padding
                    .right ||
            listGridIconSpacing?.padding?.bottom !==
                blockJSON.attributes.listGridIconSpacing.default.padding
                    .bottom ||
            listGridIconSpacing?.padding?.left !==
                blockJSON.attributes.listGridIconSpacing.default.padding.left ||
            listGridIconBorder?.width !==
                blockJSON.attributes.listGridIconBorder.default.width ||
            listGridIconBorder?.style !==
                blockJSON.attributes.listGridIconBorder.default.style ||
            listGridIconBorder?.color !==
                blockJSON.attributes.listGridIconBorder.default.color ||
            listGridIconBorder?.side !==
                blockJSON.attributes.listGridIconBorder.default.side ||
            listGridIconBorder?.radius?.topLeft !==
                blockJSON.attributes.listGridIconBorder.default.radius.topLeft ||
            listGridIconBorder?.radius?.topRight !==
                blockJSON.attributes.listGridIconBorder.default.radius.topRight ||
            listGridIconBorder?.radius?.bottomLeft !==
                blockJSON.attributes.listGridIconBorder.default.radius.bottomLeft ||
            listGridIconBorder?.radius?.bottomRight !==
                blockJSON.attributes.listGridIconBorder.default.radius.bottomRight ||
            listGridBoxShadowType !==
                blockJSON.attributes.listGridBoxShadowType.default ||
            listGridBoxShadowH !==
                blockJSON.attributes.listGridBoxShadowH.default ||
            listGridBoxShadowV !==
                blockJSON.attributes.listGridBoxShadowV.default ||
            listGridBoxShadowBlur !==
                blockJSON.attributes.listGridBoxShadowBlur.default ||
            listGridBoxShadowSpread !==
                blockJSON.attributes.listGridBoxShadowSpread.default ||
            listGridBoxShadowColor !==
                blockJSON.attributes.listGridBoxShadowColor.default ||
            listGridBoxShadowPosition !==
                blockJSON.attributes.listGridBoxShadowPosition.default
        );
    };
    const resetSettings = () => {
        setAttributes({
            gridViewIcon: blockJSON.attributes.gridViewIcon.default,
            listViewIcon: blockJSON.attributes.listViewIcon.default,
            listGridIconColor: blockJSON.attributes.listGridIconColor.default,
            listGridHoverIconColor:
                blockJSON.attributes.listGridHoverIconColor.default,
            listGridActiveIconColor:
                blockJSON.attributes.listGridActiveIconColor.default,
            listGridIconBackgroundColor:
                blockJSON.attributes.listGridIconBackgroundColor.default,
            listGridHoverIconBackgroundColor:
                blockJSON.attributes.listGridHoverIconBackgroundColor.default,
            listGridActiveIconBackgroundColor:
                blockJSON.attributes.listGridActiveIconBackgroundColor.default,
            listGridIconSpacing:
                blockJSON.attributes.listGridIconSpacing.default,
            listGridIconBorder: blockJSON.attributes.listGridIconBorder.default,
            listGridBoxShadowType:
                blockJSON.attributes.listGridBoxShadowType.default,
            listGridBoxShadowH: blockJSON.attributes.listGridBoxShadowH.default,
            listGridBoxShadowV: blockJSON.attributes.listGridBoxShadowV.default,
            listGridBoxShadowBlur:
                blockJSON.attributes.listGridBoxShadowBlur.default,
            listGridBoxShadowSpread:
                blockJSON.attributes.listGridBoxShadowSpread.default,
            listGridBoxShadowColor:
                blockJSON.attributes.listGridBoxShadowColor.default,
            listGridBoxShadowPosition:
                blockJSON.attributes.listGridBoxShadowPosition.default,
        });
    };
    return (
        <PanelBody
            title={__('Grid/List Buttons', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <TabPanel
                className="daf-gridlist-icon-tabs"
                activeClass="is-active"
                tabs={[
                    { name: 'grid', title: __('Grid view', 'divi-ajax-filter') },
                    { name: 'list', title: __('List view', 'divi-ajax-filter') },
                ]}
            >
                {(tab) => (
                    <div key={tab.name} className={`daf-tab-panel daf-tab-${tab.name}`}>
                        <p className='customize-control-title-wrapper'>
                            <strong>{tab.title}</strong>
                            <Tooltip text={tab.title}>
                                <span
                                    className='dashicons dashicons-editor-help'
                                    style={{ cursor: 'pointer', marginLeft: '5px' }}
                                ></span>
                            </Tooltip>
                        </p>
                        <IconSelector
                            value={tab.name === 'grid' ? gridViewIcon : listViewIcon}
                            onChange={(val) => setAttributes(tab.name === 'grid' ? { gridViewIcon: val } : { listViewIcon: val })}
                        />
                    </div>
                )}
            </TabPanel>
             <PanelColorGradientSettings
                    title={__('Icon Colors', 'divi-ajax-filter')}
                    colorSettings={[
                        {
                            value: listGridIconColor,
                            label: __('Icon color', 'divi-ajax-filter'),
                            onChange: (val) => setAttributes({ listGridIconColor: val }),
                        },
                        {
                            value: listGridHoverIconColor,
                            label: __('Hover icon color', 'divi-ajax-filter'),
                            onChange: (val) =>
                                setAttributes({ listGridHoverIconColor: val }),
                        },
                        {
                            value: listGridActiveIconColor,
                            label: __('Active icon color', 'divi-ajax-filter'),
                            onChange: (val) =>
                                setAttributes({ listGridActiveIconColor: val }),
                        },
                        {
                            value: listGridIconBackgroundColor,
                            label: __('Icon background color', 'divi-ajax-filter'),
                            onChange: (val) =>
                                setAttributes({ listGridIconBackgroundColor: val }),
                        },
                        {
                            value: listGridHoverIconBackgroundColor,
                            label: __('Hover icon background color', 'divi-ajax-filter'),
                            onChange: (val) =>
                                setAttributes({ listGridHoverIconBackgroundColor: val }),
                        },
                        {
                            value: listGridActiveIconBackgroundColor,
                            label: __('Active icon background color', 'divi-ajax-filter'),
                            onChange: (val) =>
                                setAttributes({ listGridActiveIconBackgroundColor: val }),
                        },
                    ]}
                />
            <Spacing
                value={listGridIconSpacing}
                onChange={(newSpacing) =>
                    setAttributes({ listGridIconSpacing: newSpacing })
                }
            />
            <Border
                value={listGridIconBorder}
                onChange={(newVal) =>
                    setAttributes({ listGridIconBorder: newVal || {} })
                }
            />
            <BoxShadow
                shadowType={listGridBoxShadowType}
                setShadowType={(val) =>
                    setAttributes({ listGridBoxShadowType: val })
                }
                shadowH={listGridBoxShadowH}
                setShadowH={(val) => setAttributes({ listGridBoxShadowH: val })}
                shadowV={listGridBoxShadowV}
                setShadowV={(val) => setAttributes({ listGridBoxShadowV: val })}
                shadowBlur={listGridBoxShadowBlur}
                setShadowBlur={(val) =>
                    setAttributes({ listGridBoxShadowBlur: val })
                }
                shadowSpread={listGridBoxShadowSpread}
                setShadowSpread={(val) =>
                    setAttributes({ listGridBoxShadowSpread: val })
                }
                shadowColor={listGridBoxShadowColor}
                setShadowColor={(val) =>
                    setAttributes({ listGridBoxShadowColor: val })
                }
                shadowPosition={listGridBoxShadowPosition}
                setShadowPosition={(val) =>
                    setAttributes({ listGridBoxShadowPosition: val })
                }
            />
        </PanelBody>
    );
}