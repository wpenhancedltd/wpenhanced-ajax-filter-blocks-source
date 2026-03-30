import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    ToggleControl,
    Tooltip,
    Flex,
    FlexItem,
} from '@wordpress/components';

import Background from '../../../global/Background';
import Border from '../../../global/Border';
import Font from '../../../global/Font';
import ButtonIcon from '../../../global/ButtonIcon';
import Spacing from '../../../global/Spacing';
import BoxShadow from '../../../global/BoxShadow';
import TextAlignment from '../../../global/TextAlignment';
import blockJSON from '../../block.json';
import ResetPanel from '../../../global/ResetPanel';
export default function ViewCartButtonSetting({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        viewCartButtonVisibility,
        viewCartButtonBackgroundType,
        viewCartButtonBackgroundColor,
        viewCartButtonGradientPrimary,
        viewCartButtonGradientSecondary,
        viewCartButtonGradientType,
        viewCartButtonBackgroundImage,
        viewCartButtonBackgroundVideo,
        viewCartButtonBorder,
        viewCartButtonFontStyles,
        viewCartButtonTextAlign,
        viewCartButtonTextColor,
        viewCartButtonFontSize,
        viewCartButtonFontWeight,
        viewCartButtonLetterSpacing,
        viewCartButtonLineHeight,
        viewCartButtonTextShadowType,
        viewCartButtonTextShadowH,
        viewCartButtonTextShadowV,
        viewCartButtonTextShadowBlur,
        viewCartButtonTextShadowColor,
        viewCartButtonIconVisibility,
        viewCartButtonIcon,
        viewCartButtonIconColor,
        viewCartButtonIconPlacement,
        viewCartButtonIconShowOnHover,
        viewCartButtonSpacing,
        viewCartButtonBoxShadowType,
        viewCartButtonBoxShadowH,
        viewCartButtonBoxShadowV,
        viewCartButtonBoxShadowBlur,
        viewCartButtonBoxShadowSpread,
        viewCartButtonBoxShadowColor,
        viewCartButtonBoxShadowPosition,
        viewCartButtonAlign,
    } = attributes;

    const setviewCartButtonBackgroundColor = (color) => {
        setAttributes({ viewCartButtonBackgroundColor: color });
    };

    const getviewCartButtonGradientCSS = () => {
        switch (viewCartButtonGradientType) {
            case 'linear':
                return `linear-gradient(to right, ${viewCartButtonGradientPrimary}, ${viewCartButtonGradientSecondary})`;
            case 'radial':
                return `radial-gradient(circle, ${viewCartButtonGradientPrimary}, ${viewCartButtonGradientSecondary})`;
            case 'elliptical':
                return `radial-gradient(ellipse at center, ${viewCartButtonGradientPrimary}, ${viewCartButtonGradientSecondary})`;
            case 'conic':
                return `conic-gradient(from 180deg at center, ${viewCartButtonGradientPrimary}, ${viewCartButtonGradientSecondary})`;
            default:
                return '';
        }
    };

    const setviewCartButtonGradientType = (type) => {
        setAttributes({ viewCartButtonGradientType: type });
    };

    const setviewCartButtonGradientPrimary = (color) => {
        setAttributes({ viewCartButtonGradientPrimary: color });
    };

    const setviewCartButtonGradientSecondary = (color) => {
        setAttributes({ viewCartButtonGradientSecondary: color });
    };

    const setviewCartButtonBackgroundImage = (media) => {
        if (media && media.url) {
            setAttributes({ viewCartButtonBackgroundImage: media.url });
        }
    };

    const removeviewCartButtonBackgroundImage = () => {
        setAttributes({ viewCartButtonBackgroundImage: '' });
    };

    const setviewCartButtonBackgroundVideo = (media) => {
        if (media?.url) {
            setAttributes({ viewCartButtonBackgroundVideo: media.url });
        }
    };

    const removeviewCartButtonBackgroundVideo = () => {
        setAttributes({ viewCartButtonBackgroundVideo: '' });
    };

    const toggleviewCartButtonFontStyles = (key) => {
        setAttributes({
            viewCartButtonFontStyles: {
                ...viewCartButtonFontStyles,
                [key]: !viewCartButtonFontStyles?.[key],
            },
        });
    };

    const setviewCartButtonBackgroundType = (type) =>
        setAttributes({ viewCartButtonBackgroundType: type });

    const isDifferentFromDefault = () => {
        return (
            viewCartButtonVisibility !==
                blockJSON.attributes.viewCartButtonVisibility.default ||
            viewCartButtonBackgroundType !==
                blockJSON.attributes.viewCartButtonBackgroundType.default ||
            viewCartButtonBackgroundColor !==
                blockJSON.attributes.viewCartButtonBackgroundColor.default ||
            viewCartButtonGradientType !==
                blockJSON.attributes.viewCartButtonGradientType.default ||
            viewCartButtonGradientPrimary !==
                blockJSON.attributes.viewCartButtonGradientPrimary.default ||
            viewCartButtonGradientSecondary !==
                blockJSON.attributes.viewCartButtonGradientSecondary.default ||
            viewCartButtonBackgroundImage !==
                blockJSON.attributes.viewCartButtonBackgroundImage.default ||
            viewCartButtonBackgroundVideo !==
                blockJSON.attributes.viewCartButtonBackgroundVideo.default ||
            viewCartButtonBorder?.width !==
                blockJSON.attributes.viewCartButtonBorder.default.width ||
            viewCartButtonBorder?.style !==
                blockJSON.attributes.viewCartButtonBorder.default.style ||
            viewCartButtonBorder?.color !==
                blockJSON.attributes.viewCartButtonBorder.default.color ||
            viewCartButtonBorder?.side !==
                blockJSON.attributes.viewCartButtonBorder.default.side ||
            viewCartButtonBorder?.radius?.topLeft !==
                blockJSON.attributes.viewCartButtonBorder.default.radius.topLeft ||
            viewCartButtonBorder?.radius?.topRight !==
                blockJSON.attributes.viewCartButtonBorder.default.radius.topRight ||
            viewCartButtonBorder?.radius?.bottomLeft !==
                blockJSON.attributes.viewCartButtonBorder.default.radius.bottomLeft ||
            viewCartButtonBorder?.radius?.bottomRight !==
                blockJSON.attributes.viewCartButtonBorder.default.radius.bottomRight ||
            viewCartButtonFontStyles.uppercase !==
                blockJSON.attributes.viewCartButtonFontStyles.default
                    .uppercase ||
            viewCartButtonFontStyles.italic !==
                blockJSON.attributes.viewCartButtonFontStyles.default.italic ||
            viewCartButtonFontStyles.underline !==
                blockJSON.attributes.viewCartButtonFontStyles.default
                    .underline ||
            viewCartButtonFontStyles.capitalize !==
                blockJSON.attributes.viewCartButtonFontStyles.default
                    .capitalize ||
            viewCartButtonFontStyles.strikethrough !==
                blockJSON.attributes.viewCartButtonFontStyles.default
                    .strikethrough ||
            viewCartButtonTextAlign !==
                blockJSON.attributes.viewCartButtonTextAlign.default ||
            viewCartButtonTextColor !==
                blockJSON.attributes.viewCartButtonTextColor.default ||
            viewCartButtonFontSize !==
                blockJSON.attributes.viewCartButtonFontSize.default ||
            viewCartButtonFontWeight !==
                blockJSON.attributes.viewCartButtonFontWeight.default ||
            viewCartButtonLetterSpacing !==
                blockJSON.attributes.viewCartButtonLetterSpacing.default ||
            viewCartButtonLineHeight !==
                blockJSON.attributes.viewCartButtonLineHeight.default ||
            viewCartButtonTextShadowType !==
                blockJSON.attributes.viewCartButtonTextShadowType.default ||
            viewCartButtonTextShadowH !==
                blockJSON.attributes.viewCartButtonTextShadowH.default ||
            viewCartButtonTextShadowV !==
                blockJSON.attributes.viewCartButtonTextShadowV.default ||
            viewCartButtonTextShadowBlur !==
                blockJSON.attributes.viewCartButtonTextShadowBlur.default ||
            viewCartButtonTextShadowColor !==
                blockJSON.attributes.viewCartButtonTextShadowColor.default ||
            viewCartButtonIconVisibility !==
                blockJSON.attributes.viewCartButtonIconVisibility.default ||
            JSON.stringify(viewCartButtonIcon) !== JSON.stringify(blockJSON.attributes.viewCartButtonIcon.default) ||
            viewCartButtonIconColor !==
                blockJSON.attributes.viewCartButtonIconColor.default ||
            viewCartButtonIconPlacement !==
                blockJSON.attributes.viewCartButtonIconPlacement.default ||
            viewCartButtonIconShowOnHover !==
                blockJSON.attributes.viewCartButtonIconShowOnHover.default ||
            viewCartButtonSpacing?.margin?.top !==
                blockJSON.attributes.viewCartButtonSpacing.default.margin.top ||
            viewCartButtonSpacing?.margin?.right !==
                blockJSON.attributes.viewCartButtonSpacing.default.margin.right ||
            viewCartButtonSpacing?.margin?.bottom !==
                blockJSON.attributes.viewCartButtonSpacing.default.margin.bottom ||
            viewCartButtonSpacing?.margin?.left !==
                blockJSON.attributes.viewCartButtonSpacing.default.margin.left ||
            viewCartButtonSpacing?.padding?.top !==
                blockJSON.attributes.viewCartButtonSpacing.default.padding.top ||
            viewCartButtonSpacing?.padding?.right !==
                blockJSON.attributes.viewCartButtonSpacing.default.padding.right ||
            viewCartButtonSpacing?.padding?.bottom !==
                blockJSON.attributes.viewCartButtonSpacing.default.padding.bottom ||
            viewCartButtonSpacing?.padding?.left !==
                blockJSON.attributes.viewCartButtonSpacing.default.padding.left ||
            viewCartButtonBoxShadowType !==
                blockJSON.attributes.viewCartButtonBoxShadowType.default ||
            viewCartButtonBoxShadowH !==
                blockJSON.attributes.viewCartButtonBoxShadowH.default ||
            viewCartButtonBoxShadowV !==
                blockJSON.attributes.viewCartButtonBoxShadowV.default ||
            viewCartButtonBoxShadowBlur !==
                blockJSON.attributes.viewCartButtonBoxShadowBlur.default ||
            viewCartButtonBoxShadowSpread !==
                blockJSON.attributes.viewCartButtonBoxShadowSpread.default ||
            viewCartButtonBoxShadowColor !==
                blockJSON.attributes.viewCartButtonBoxShadowColor.default ||
            viewCartButtonBoxShadowPosition !==
                blockJSON.attributes.viewCartButtonBoxShadowPosition.default ||
            viewCartButtonAlign !==
                blockJSON.attributes.viewCartButtonAlign.default
        );
    };

    const resetSettings = () => {
        setAttributes({
            viewCartButtonVisibility:
                blockJSON.attributes.viewCartButtonVisibility.default,
            viewCartButtonBackgroundType:
                blockJSON.attributes.viewCartButtonBackgroundType.default,
            viewCartButtonBackgroundColor:
                blockJSON.attributes.viewCartButtonBackgroundColor.default,
            viewCartButtonGradientType:
                blockJSON.attributes.viewCartButtonGradientType.default,
            viewCartButtonGradientPrimary:
                blockJSON.attributes.viewCartButtonGradientPrimary.default,
            viewCartButtonGradientSecondary:
                blockJSON.attributes.viewCartButtonGradientSecondary.default,
            viewCartButtonBackgroundImage:
                blockJSON.attributes.viewCartButtonBackgroundImage.default,
            viewCartButtonBackgroundVideo:
                blockJSON.attributes.viewCartButtonBackgroundVideo.default,
            viewCartButtonBorder:
                blockJSON.attributes.viewCartButtonBorder.default,
            viewCartButtonFontStyles:
                blockJSON.attributes.viewCartButtonFontStyles.default,
            viewCartButtonTextAlign:
                blockJSON.attributes.viewCartButtonTextAlign.default,
            viewCartButtonTextColor:
                blockJSON.attributes.viewCartButtonTextColor.default,
            viewCartButtonFontSize:
                blockJSON.attributes.viewCartButtonFontSize.default,
            viewCartButtonFontWeight:
                blockJSON.attributes.viewCartButtonFontWeight.default,
            viewCartButtonLetterSpacing:
                blockJSON.attributes.viewCartButtonLetterSpacing.default,
            viewCartButtonLineHeight:
                blockJSON.attributes.viewCartButtonLineHeight.default,
            viewCartButtonTextShadowType:
                blockJSON.attributes.viewCartButtonTextShadowType.default,
            viewCartButtonTextShadowH:
                blockJSON.attributes.viewCartButtonTextShadowH.default,
            viewCartButtonTextShadowV:
                blockJSON.attributes.viewCartButtonTextShadowV.default,
            viewCartButtonTextShadowBlur:
                blockJSON.attributes.viewCartButtonTextShadowBlur.default,
            viewCartButtonTextShadowColor:
                blockJSON.attributes.viewCartButtonTextShadowColor.default,
            viewCartButtonIconVisibility:
                blockJSON.attributes.viewCartButtonIconVisibility.default,
            viewCartButtonIcon: blockJSON.attributes.viewCartButtonIcon.default,
            viewCartButtonIconColor:
                blockJSON.attributes.viewCartButtonIconColor.default,
            viewCartButtonIconPlacement:
                blockJSON.attributes.viewCartButtonIconPlacement.default,
            viewCartButtonIconShowOnHover:
                blockJSON.attributes.viewCartButtonIconShowOnHover.default,
            viewCartButtonSpacing:
                blockJSON.attributes.viewCartButtonSpacing.default,
            viewCartButtonBoxShadowType:
                blockJSON.attributes.viewCartButtonBoxShadowType.default,
            viewCartButtonBoxShadowH:
                blockJSON.attributes.viewCartButtonBoxShadowH.default,
            viewCartButtonBoxShadowV:
                blockJSON.attributes.viewCartButtonBoxShadowV.default,
            viewCartButtonBoxShadowBlur:
                blockJSON.attributes.viewCartButtonBoxShadowBlur.default,
            viewCartButtonBoxShadowSpread:
                blockJSON.attributes.viewCartButtonBoxShadowSpread.default,
            viewCartButtonBoxShadowColor:
                blockJSON.attributes.viewCartButtonBoxShadowColor.default,
            viewCartButtonBoxShadowPosition:
                blockJSON.attributes.viewCartButtonBoxShadowPosition.default,
            viewCartButtonAlign:
                blockJSON.attributes.viewCartButtonAlign.default,
        });
    };

    return (
        <PanelBody
            title={__('View Cart Link Template', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <Flex
                direction='column'
                gap='8px'
                style={{ marginBottom: '16px' }}
                justify='flex-start'
            >
                <FlexItem isBlock={true}>
                    <Flex justify='space-between' align='center'>
                        <span>
                            {__(
                                'Use Custom Styles For Button',
                                'divi-ajax-filter'
                            )}
                        </span>
                        <Tooltip
                            text={__(
                                "If you would like to customize the appearance of this module's button, you must first enable custom button styles.",
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{ cursor: 'pointer' }}
                            />
                        </Tooltip>
                    </Flex>
                </FlexItem>
                <FlexItem style={{ maxWidth: '32px' }}>
                    <ToggleControl
                        checked={viewCartButtonVisibility}
                        onChange={onChangeToggleControl(
                            'viewCartButtonVisibility'
                        )}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {viewCartButtonVisibility && (
                <>
                    <PanelBody
                        title={__('Button Background', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Background
                            backgroundColor={viewCartButtonBackgroundColor}
                            setBackgroundColor={
                                setviewCartButtonBackgroundColor
                            }
                            getGradientCSS={getviewCartButtonGradientCSS()}
                            gradientType={viewCartButtonGradientType}
                            setGradientType={setviewCartButtonGradientType}
                            gradientPrimary={viewCartButtonGradientPrimary}
                            setPrimaryColor={setviewCartButtonGradientPrimary}
                            gradientSecondary={viewCartButtonGradientSecondary}
                            setSecondaryColor={
                                setviewCartButtonGradientSecondary
                            }
                            setBackgroundImage={
                                setviewCartButtonBackgroundImage
                            }
                            backgroundImage={viewCartButtonBackgroundImage}
                            removebackgroundImage={
                                removeviewCartButtonBackgroundImage
                            }
                            setBackgroundVideo={
                                setviewCartButtonBackgroundVideo
                            }
                            backgroundVideo={viewCartButtonBackgroundVideo}
                            removeBackgroundVideo={
                                removeviewCartButtonBackgroundVideo
                            }
                            backgroundType={viewCartButtonBackgroundType}
                            setBackgroundType={setviewCartButtonBackgroundType}
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Border', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Border
                            value={viewCartButtonBorder}
                            onChange={(newVal) =>
                                setAttributes({
                                    viewCartButtonBorder: newVal || {},
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Text', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Font
                            fontStyles={viewCartButtonFontStyles}
                            toggleStyle={toggleviewCartButtonFontStyles}
                            fontTextAlign={viewCartButtonTextAlign}
                            onTextAlignChange={(val) =>
                                setAttributes({ viewCartButtonTextAlign: val })
                            }
                            textColor={viewCartButtonTextColor}
                            onTextColorChange={(val) =>
                                setAttributes({ viewCartButtonTextColor: val })
                            }
                            fontSize={viewCartButtonFontSize}
                            onFontSizeChange={(val) =>
                                setAttributes({ viewCartButtonFontSize: val })
                            }
                            fontWeight={viewCartButtonFontWeight}
                            onFontWeightChange={(val) =>
                                setAttributes({ viewCartButtonFontWeight: val })
                            }
                            letterSpacing={viewCartButtonLetterSpacing}
                            onLetterSpacingChange={(val) =>
                                setAttributes({
                                    viewCartButtonLetterSpacing: val,
                                })
                            }
                            lineHeight={viewCartButtonLineHeight}
                            onLineHeightChange={(val) =>
                                setAttributes({ viewCartButtonLineHeight: val })
                            }
                            textShadowType={viewCartButtonTextShadowType}
                            onTextShadowTypeChange={(val) =>
                                setAttributes({
                                    viewCartButtonTextShadowType: val,
                                })
                            }
                            textShadowH={viewCartButtonTextShadowH}
                            onTextShadowHChange={(val) =>
                                setAttributes({
                                    viewCartButtonTextShadowH: val,
                                })
                            }
                            textShadowV={viewCartButtonTextShadowV}
                            onTextShadowVChange={(val) =>
                                setAttributes({
                                    viewCartButtonTextShadowV: val,
                                })
                            }
                            textShadowBlur={viewCartButtonTextShadowBlur}
                            onTextShadowBlurChange={(val) =>
                                setAttributes({
                                    viewCartButtonTextShadowBlur: val,
                                })
                            }
                            textShadowColor={viewCartButtonTextShadowColor}
                            onTextShadowColorChange={(val) =>
                                setAttributes({
                                    viewCartButtonTextShadowColor: val,
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Icon', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <ButtonIcon
                            setAttributes={setAttributes}
                            onChangeToggleControl={onChangeToggleControl}
                            iconVisibility={viewCartButtonIconVisibility}
                            iconVisibilityAttribute='viewCartButtonIconVisibility'
                            buttonIcon={viewCartButtonIcon}
                            setButtonIcon={(val) =>
                                setAttributes({ viewCartButtonIcon: val })
                            }
                            buttonIconColor={viewCartButtonIconColor}
                            setButtonIconColor={(val) =>
                                setAttributes({ viewCartButtonIconColor: val })
                            }
                            buttonIconPlacement={viewCartButtonIconPlacement}
                            setButtonIconPlacement={(val) =>
                                setAttributes({
                                    viewCartButtonIconPlacement: val,
                                })
                            }
                            buttonIconShowOnHover={
                                viewCartButtonIconShowOnHover
                            }
                            buttonIconShowOnHoverAttribute='viewCartButtonIconShowOnHover'
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Spacing', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Spacing
                            value={viewCartButtonSpacing}
                            onChange={(newSpacing) =>
                                setAttributes({
                                    viewCartButtonSpacing: newSpacing,
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Box Shadow', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <BoxShadow
                            shadowType={viewCartButtonBoxShadowType}
                            setShadowType={(val) =>
                                setAttributes({
                                    viewCartButtonBoxShadowType: val,
                                })
                            }
                            shadowH={viewCartButtonBoxShadowH}
                            setShadowH={(val) =>
                                setAttributes({ viewCartButtonBoxShadowH: val })
                            }
                            shadowV={viewCartButtonBoxShadowV}
                            setShadowV={(val) =>
                                setAttributes({ viewCartButtonBoxShadowV: val })
                            }
                            shadowBlur={viewCartButtonBoxShadowBlur}
                            setShadowBlur={(val) =>
                                setAttributes({
                                    viewCartButtonBoxShadowBlur: val,
                                })
                            }
                            shadowSpread={viewCartButtonBoxShadowSpread}
                            setShadowSpread={(val) =>
                                setAttributes({
                                    viewCartButtonBoxShadowSpread: val,
                                })
                            }
                            shadowColor={viewCartButtonBoxShadowColor}
                            setShadowColor={(val) =>
                                setAttributes({
                                    viewCartButtonBoxShadowColor: val,
                                })
                            }
                            shadowPosition={viewCartButtonBoxShadowPosition}
                            setShadowPosition={(val) =>
                                setAttributes({
                                    viewCartButtonBoxShadowPosition: val,
                                })
                            }
                        />
                    </PanelBody>

                    <TextAlignment
                        label={__('Button Alignment', 'divi-ajax-filter')}
                        value={viewCartButtonAlign}
                        onChange={(val) =>
                            setAttributes({ viewCartButtonAlign: val })
                        }
                        showJustify={false}
                        style={{ marginTop: '15px' }}
                    />
                </>
            )}
        </PanelBody>
    );
}