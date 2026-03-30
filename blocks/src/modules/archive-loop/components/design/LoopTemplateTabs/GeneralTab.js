import { __ } from '@wordpress/i18n';
import { PanelBody, Tooltip } from '@wordpress/components';
import { 
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';
import ButtonLoopTemplateSetting from '../ButtonLoopTemplateSetting';

import Spacing from '../../../../global/Spacing';
import Border from '../../../../global/Border';
import BoxShadow from '../../../../global/BoxShadow';
import blockJSON from '../../../block.json';
import ResetPanel from '../../../../global/ResetPanel';

export default function GeneralTab({ attributes, setAttributes, onChangeToggleControl }) {

    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;
    const {
        loopTemplates,
        loopTemplatesLoopItemBackgroundColor,
        loopTemplatesCardBorder,
        loopTemplatesCardBoxShadowType,
        loopTemplatesCardBoxShadowH,
        loopTemplatesCardBoxShadowV,
        loopTemplatesCardBoxShadowBlur,
        loopTemplatesCardBoxShadowSpread,
        loopTemplatesCardBoxShadowColor,
        loopTemplatesCardBoxShadowPosition,
        loopTemplatesCardSpacing,
        loopTemplatesCardContentSpacing,
        loopTemplatesImageBorder,
        loopTemplatesImageBoxShadowType,
        loopTemplatesImageBoxShadowH,
        loopTemplatesImageBoxShadowV,
        loopTemplatesImageBoxShadowBlur,
        loopTemplatesImageBoxShadowSpread,
        loopTemplatesImageBoxShadowColor,
        loopTemplatesImageBoxShadowPosition,
        loopTemplatesImageSpacing,
        loopTemplatesReadMore,
    } = attributes;
    const isDifferentFromDefault = () => {
        return (
            attributes.loopTemplatesLoopItemBackgroundColor !==
                blockJSON.attributes.loopTemplatesLoopItemBackgroundColor
                    .default ||
            loopTemplatesCardBorder?.width !==
                blockJSON.attributes.loopTemplatesCardBorder.default.width ||
            loopTemplatesCardBorder?.style !==
                blockJSON.attributes.loopTemplatesCardBorder.default.style ||
            loopTemplatesCardBorder?.color !==
                blockJSON.attributes.loopTemplatesCardBorder.default.color ||
            loopTemplatesCardBorder?.side !==
                blockJSON.attributes.loopTemplatesCardBorder.default.side ||
            loopTemplatesCardBorder?.radius?.topLeft !==
                blockJSON.attributes.loopTemplatesCardBorder.default.radius
                    .topLeft ||
            loopTemplatesCardBorder?.radius?.topRight !==
                blockJSON.attributes.loopTemplatesCardBorder.default.radius
                    .topRight ||
            loopTemplatesCardBorder?.radius?.bottomLeft !==
                blockJSON.attributes.loopTemplatesCardBorder.default.radius
                    .bottomLeft ||
            loopTemplatesCardBorder?.radius?.bottomRight !==
                blockJSON.attributes.loopTemplatesCardBorder.default.radius
                    .bottomRight ||
            loopTemplatesCardBoxShadowType !==
                blockJSON.attributes.loopTemplatesCardBoxShadowType.default ||
            loopTemplatesCardBoxShadowH !==
                blockJSON.attributes.loopTemplatesCardBoxShadowH.default ||
            loopTemplatesCardBoxShadowV !==
                blockJSON.attributes.loopTemplatesCardBoxShadowV.default ||
            loopTemplatesCardBoxShadowBlur !==
                blockJSON.attributes.loopTemplatesCardBoxShadowBlur.default ||
            loopTemplatesCardBoxShadowSpread !==
                blockJSON.attributes.loopTemplatesCardBoxShadowSpread.default ||
            loopTemplatesCardBoxShadowColor !==
                blockJSON.attributes.loopTemplatesCardBoxShadowColor.default ||
            loopTemplatesCardBoxShadowPosition !==
                blockJSON.attributes.loopTemplatesCardBoxShadowPosition
                    .default ||
            loopTemplatesCardContentSpacing?.margin?.top !==
                blockJSON.attributes.loopTemplatesCardContentSpacing.default.margin
                    .top ||
            loopTemplatesCardContentSpacing?.margin?.right !==
                blockJSON.attributes.loopTemplatesCardContentSpacing.default.margin
                    .right ||
            loopTemplatesCardContentSpacing?.margin?.bottom !==
                blockJSON.attributes.loopTemplatesCardContentSpacing.default.margin
                    .bottom ||
            loopTemplatesCardContentSpacing?.margin?.left !==
                blockJSON.attributes.loopTemplatesCardContentSpacing.default.margin
                    .left ||
            loopTemplatesCardContentSpacing?.padding?.top !==
                blockJSON.attributes.loopTemplatesCardContentSpacing.default.padding
                    .top ||
            loopTemplatesCardContentSpacing?.padding?.right !==
                blockJSON.attributes.loopTemplatesCardContentSpacing.default.padding
                    .right ||
            loopTemplatesCardContentSpacing?.padding?.bottom !==
                blockJSON.attributes.loopTemplatesCardContentSpacing.default.padding
                    .bottom ||
            loopTemplatesCardContentSpacing?.padding?.left !==
                blockJSON.attributes.loopTemplatesCardContentSpacing.default.padding
                    .left ||
            loopTemplatesCardSpacing?.margin?.top !==
                blockJSON.attributes.loopTemplatesCardSpacing.default.margin
                    .top ||
            loopTemplatesCardSpacing?.margin?.right !==
                blockJSON.attributes.loopTemplatesCardSpacing.default.margin
                    .right ||
            loopTemplatesCardSpacing?.margin?.bottom !==
                blockJSON.attributes.loopTemplatesCardSpacing.default.margin
                    .bottom ||
            loopTemplatesCardSpacing?.margin?.left !==
                blockJSON.attributes.loopTemplatesCardSpacing.default.margin
                    .left ||
            loopTemplatesCardSpacing?.padding?.top !==
                blockJSON.attributes.loopTemplatesCardSpacing.default.padding
                    .top ||
            loopTemplatesCardSpacing?.padding?.right !==
                blockJSON.attributes.loopTemplatesCardSpacing.default.padding
                    .right ||
            loopTemplatesCardSpacing?.padding?.bottom !==
                blockJSON.attributes.loopTemplatesCardSpacing.default.padding
                    .bottom ||
            loopTemplatesCardSpacing?.padding?.left !==
                blockJSON.attributes.loopTemplatesCardSpacing.default.padding
                    .left ||
            loopTemplatesImageBorder?.width !==
                blockJSON.attributes.loopTemplatesImageBorder.default.width ||
            loopTemplatesImageBorder?.style !==
                blockJSON.attributes.loopTemplatesImageBorder.default.style ||
            loopTemplatesImageBorder?.color !==
                blockJSON.attributes.loopTemplatesImageBorder.default.color ||
            loopTemplatesImageBorder?.side !==
                blockJSON.attributes.loopTemplatesImageBorder.default.side ||
            loopTemplatesImageBorder?.radius?.topLeft !==
                blockJSON.attributes.loopTemplatesImageBorder.default.radius
                    .topLeft ||
            loopTemplatesImageBorder?.radius?.topRight !==
                blockJSON.attributes.loopTemplatesImageBorder.default.radius
                    .topRight ||
            loopTemplatesImageBorder?.radius?.bottomLeft !==
                blockJSON.attributes.loopTemplatesImageBorder.default.radius
                    .bottomLeft ||
            loopTemplatesImageBorder?.radius?.bottomRight !==
                blockJSON.attributes.loopTemplatesImageBorder.default.radius
                    .bottomRight ||
            loopTemplatesImageBoxShadowType !==
                blockJSON.attributes.loopTemplatesImageBoxShadowType.default ||
            loopTemplatesImageBoxShadowH !==
                blockJSON.attributes.loopTemplatesImageBoxShadowH.default ||
            loopTemplatesImageBoxShadowV !==
                blockJSON.attributes.loopTemplatesImageBoxShadowV.default ||
            loopTemplatesImageBoxShadowBlur !==
                blockJSON.attributes.loopTemplatesImageBoxShadowBlur.default ||
            loopTemplatesImageBoxShadowSpread !==
                blockJSON.attributes.loopTemplatesImageBoxShadowSpread
                    .default ||
            loopTemplatesImageBoxShadowColor !==
                blockJSON.attributes.loopTemplatesImageBoxShadowColor.default ||
            loopTemplatesImageBoxShadowPosition !==
                blockJSON.attributes.loopTemplatesImageBoxShadowPosition
                    .default ||
            loopTemplatesImageSpacing?.margin?.top !==
                blockJSON.attributes.loopTemplatesImageSpacing.default.margin
                    .top ||
            loopTemplatesImageSpacing?.margin?.right !==
                blockJSON.attributes.loopTemplatesImageSpacing.default.margin
                    .right ||
            loopTemplatesImageSpacing?.margin?.bottom !==
                blockJSON.attributes.loopTemplatesImageSpacing.default.margin
                    .bottom ||
            loopTemplatesImageSpacing?.margin?.left !==
                blockJSON.attributes.loopTemplatesImageSpacing.default.margin
                    .left ||
            loopTemplatesImageSpacing?.padding?.top !==
                blockJSON.attributes.loopTemplatesImageSpacing.default.padding
                    .top ||
            loopTemplatesImageSpacing?.padding?.right !==
                blockJSON.attributes.loopTemplatesImageSpacing.default.padding
                    .right ||
            loopTemplatesImageSpacing?.padding?.bottom !==
                blockJSON.attributes.loopTemplatesImageSpacing.default.padding
                    .bottom ||
            loopTemplatesImageSpacing?.padding?.left !==
                blockJSON.attributes.loopTemplatesImageSpacing.default.padding
                    .left
        );
    };
    const resetSettings = () => {
        setAttributes({
            loopTemplatesLoopItemBackgroundColor:
                blockJSON.attributes.loopTemplatesLoopItemBackgroundColor
                    .default,
            loopTemplatesCardBorder:
                blockJSON.attributes.loopTemplatesCardBorder.default,
            loopTemplatesCardBoxShadowType:
                blockJSON.attributes.loopTemplatesCardBoxShadowType.default,
            loopTemplatesCardBoxShadowH:
                blockJSON.attributes.loopTemplatesCardBoxShadowH.default,
            loopTemplatesCardBoxShadowV:
                blockJSON.attributes.loopTemplatesCardBoxShadowV.default,
            loopTemplatesCardBoxShadowBlur:
                blockJSON.attributes.loopTemplatesCardBoxShadowBlur.default,
            loopTemplatesCardBoxShadowSpread:
                blockJSON.attributes.loopTemplatesCardBoxShadowSpread.default,
            loopTemplatesCardBoxShadowColor:
                blockJSON.attributes.loopTemplatesCardBoxShadowColor.default,
            loopTemplatesCardBoxShadowPosition:
                blockJSON.attributes.loopTemplatesCardBoxShadowPosition.default,
            loopTemplatesCardSpacing:
                blockJSON.attributes.loopTemplatesCardSpacing.default,
            loopTemplatesImageBorder:
                blockJSON.attributes.loopTemplatesImageBorder.default,
            loopTemplatesImageBoxShadowType:
                blockJSON.attributes.loopTemplatesImageBoxShadowType.default,
            loopTemplatesImageBoxShadowH:
                blockJSON.attributes.loopTemplatesImageBoxShadowH.default,
            loopTemplatesImageBoxShadowV:
                blockJSON.attributes.loopTemplatesImageBoxShadowV.default,
            loopTemplatesCardContentSpacing:
                blockJSON.attributes.loopTemplatesCardContentSpacing.default,
            loopTemplatesImageBoxShadowBlur:
                blockJSON.attributes.loopTemplatesImageBoxShadowBlur.default,
            loopTemplatesImageBoxShadowSpread:
                blockJSON.attributes.loopTemplatesImageBoxShadowSpread.default,
            loopTemplatesImageBoxShadowColor:
                blockJSON.attributes.loopTemplatesImageBoxShadowColor.default,
            loopTemplatesImageBoxShadowPosition:
                blockJSON.attributes.loopTemplatesImageBoxShadowPosition
                    .default,
            loopTemplatesImageSpacing:
                blockJSON.attributes.loopTemplatesImageSpacing.default,
        });
    };
    return (
        <>
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />

            <PanelBody
                title={__('Background & Spacing', 'divi-ajax-filter')}
                initialOpen={true}
            >
                <PanelCGS
                    title={__('Item Background Color', 'divi-ajax-filter')}
                    settings={[
                        {
                            colorValue: loopTemplatesLoopItemBackgroundColor,
                            onColorChange: (val) =>
                                setAttributes({
                                    loopTemplatesLoopItemBackgroundColor: val,
                                }),
                            label: __('Item Background Color', 'divi-ajax-filter'),
                        },
                    ]}
                    colorSettings={[
                        {
                            value: loopTemplatesLoopItemBackgroundColor,
                            onChange: (val) =>
                                setAttributes({
                                    loopTemplatesLoopItemBackgroundColor: val,
                                }),
                            label: __('Item Background Color', 'divi-ajax-filter'),
                        },
                    ]}
                />

            </PanelBody>

            {(loopTemplates === 'divi-blog' ||
                loopTemplates === 'image-background' ||
                loopTemplates === 'product-default' || loopTemplates === 'minimal-list') && (
                <>
                    <PanelBody
                        title={__('Card Design', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <p className='customize-control-title-wrapper'>
                            <strong>
                                {__('Card Border', 'divi-ajax-filter')}
                            </strong>
                                <Tooltip
                                    text={__(
                                        'Set border and border radius for loop template cards.',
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
                        <Border
                            value={loopTemplatesCardBorder}
                            onChange={(newVal) =>
                                setAttributes({
                                    loopTemplatesCardBorder: newVal || {},
                                })
                            }
                        />

                        <p className='customize-control-title-wrapper'>
                            <strong>
                                {__('Card Box Shadow', 'divi-ajax-filter')}
                            </strong>
                                <Tooltip
                                    text={__(
                                        'Add a box shadow to loop template cards.',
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
                        <BoxShadow
                            shadowType={loopTemplatesCardBoxShadowType}
                            setShadowType={(val) =>
                                setAttributes({
                                    loopTemplatesCardBoxShadowType: val,
                                })
                            }
                            shadowH={loopTemplatesCardBoxShadowH}
                            setShadowH={(val) =>
                                setAttributes({
                                    loopTemplatesCardBoxShadowH: val,
                                })
                            }
                            shadowV={loopTemplatesCardBoxShadowV}
                            setShadowV={(val) =>
                                setAttributes({
                                    loopTemplatesCardBoxShadowV: val,
                                })
                            }
                            shadowBlur={loopTemplatesCardBoxShadowBlur}
                            setShadowBlur={(val) =>
                                setAttributes({
                                    loopTemplatesCardBoxShadowBlur: val,
                                })
                            }
                            shadowSpread={loopTemplatesCardBoxShadowSpread}
                            setShadowSpread={(val) =>
                                setAttributes({
                                    loopTemplatesCardBoxShadowSpread: val,
                                })
                            }
                            shadowColor={loopTemplatesCardBoxShadowColor}
                            setShadowColor={(val) =>
                                setAttributes({
                                    loopTemplatesCardBoxShadowColor: val,
                                })
                            }
                            shadowPosition={loopTemplatesCardBoxShadowPosition}
                            setShadowPosition={(val) =>
                                setAttributes({
                                    loopTemplatesCardBoxShadowPosition: val,
                                })
                            }
                        />

                        <p className='customize-control-title-wrapper'>
                            <strong>
                                {__('Card Spacing', 'divi-ajax-filter')}
                            </strong>
                                <Tooltip
                                    text={__(
                                        'Set margin and padding for loop template cards.',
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
                        <Spacing
                            value={loopTemplatesCardSpacing}
                            onChange={(newSpacing) =>
                                setAttributes({
                                    loopTemplatesCardSpacing: newSpacing,
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Card Content Design', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <p className='customize-control-title-wrapper'>
                            <strong>
                                {__('Content Area Spacing', 'divi-ajax-filter')}
                            </strong>
                            <Tooltip
                                text={__(
                                    'Set margin and padding for the card content area.',
                                    'divi-ajax-filter'
                                )}
                            >
                                <span
                                    className='dashicons dashicons-editor-help'
                                    style={{ cursor: 'pointer', marginLeft: '5px' }}
                                ></span>
                            </Tooltip>
                        </p>
                        <Spacing
                            value={loopTemplatesCardContentSpacing}
                            onChange={(newSpacing) =>
                                setAttributes({ loopTemplatesCardContentSpacing: newSpacing })
                            }
                        />
                    </PanelBody>
                    
                     {loopTemplatesReadMore && <PanelBody
                        title={__('Read More Button', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                                <ButtonLoopTemplateSetting
                                    attributes={attributes}
                                    setAttributes={setAttributes}
                                    onChangeToggleControl={onChangeToggleControl}
                                />
                    </PanelBody>}

                    <PanelBody
                        title={__('Featured Image Design', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <p className='customize-control-title-wrapper'>
                            <strong>
                                {__(
                                    'Featured Image Border',
                                    'divi-ajax-filter'
                                )}
                            </strong>
                                <Tooltip
                                    text={__(
                                        'Set border and border radius for featured images.',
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
                        <Border
                            value={loopTemplatesImageBorder}
                            onChange={(newVal) =>
                                setAttributes({
                                    loopTemplatesImageBorder: newVal || {},
                                })
                            }
                        />

                        <p className='customize-control-title-wrapper'>
                            <strong>
                                {__(
                                    'Featured Image Box Shadow',
                                    'divi-ajax-filter'
                                )}
                            </strong>
                                <Tooltip
                                    text={__(
                                        'Add a box shadow to featured images.',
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
                        <BoxShadow
                            shadowType={loopTemplatesImageBoxShadowType}
                            setShadowType={(val) =>
                                setAttributes({
                                    loopTemplatesImageBoxShadowType: val,
                                })
                            }
                            shadowH={loopTemplatesImageBoxShadowH}
                            setShadowH={(val) =>
                                setAttributes({
                                    loopTemplatesImageBoxShadowH: val,
                                })
                            }
                            shadowV={loopTemplatesImageBoxShadowV}
                            setShadowV={(val) =>
                                setAttributes({
                                    loopTemplatesImageBoxShadowV: val,
                                })
                            }
                            shadowBlur={loopTemplatesImageBoxShadowBlur}
                            setShadowBlur={(val) =>
                                setAttributes({
                                    loopTemplatesImageBoxShadowBlur: val,
                                })
                            }
                            shadowSpread={loopTemplatesImageBoxShadowSpread}
                            setShadowSpread={(val) =>
                                setAttributes({
                                    loopTemplatesImageBoxShadowSpread: val,
                                })
                            }
                            shadowColor={loopTemplatesImageBoxShadowColor}
                            setShadowColor={(val) =>
                                setAttributes({
                                    loopTemplatesImageBoxShadowColor: val,
                                })
                            }
                            shadowPosition={loopTemplatesImageBoxShadowPosition}
                            setShadowPosition={(val) =>
                                setAttributes({
                                    loopTemplatesImageBoxShadowPosition: val,
                                })
                            }
                        />

                        <p className='customize-control-title-wrapper'>
                            <strong>
                                {__(
                                    'Featured Image Spacing',
                                    'divi-ajax-filter'
                                )}
                            </strong>
                                <Tooltip
                                    text={__(
                                        'Set margin and padding for featured images.',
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
                        <Spacing
                            value={loopTemplatesImageSpacing}
                            onChange={(newSpacing) =>
                                setAttributes({
                                    loopTemplatesImageSpacing: newSpacing,
                                })
                            }
                        />
                    </PanelBody>
                </>
            )}
        </>
    );
}
