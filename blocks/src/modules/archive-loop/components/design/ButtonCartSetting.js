import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl, Tooltip, Flex, FlexItem } from '@wordpress/components';

import Background from '../../../global/Background';
import Border from '../../../global/Border';
import Font from '../../../global/Font';
import ButtonIcon from '../../../global/ButtonIcon';
import Spacing from '../../../global/Spacing';
import BoxShadow from '../../../global/BoxShadow';
import TextAlignment from '../../../global/TextAlignment';
import blockJSON from '../../block.json';
import ResetPanel from '../../../global/ResetPanel';
export default function ButtonCartSetting({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        buttonCartVisibility,
        buttonCartBackgroundType,
        buttonCartBackgroundColor,
        buttonCartGradientPrimary,
        buttonCartGradientSecondary,
        buttonCartGradientType,
        buttonCartBackgroundImage,
        buttonCartBackgroundVideo,
        buttonCartBorder,
        buttonCartFontStyles,
        buttonCartTextAlign,
        buttonCartTextColor,
        buttonCartFontSize,
        buttonCartFontWeight,
        buttonCartLetterSpacing,
        buttonCartLineHeight,
        buttonCartTextShadowType,
        buttonCartTextShadowH,
        buttonCartTextShadowV,
        buttonCartTextShadowBlur,
        buttonCartTextShadowColor,
        buttonCartIconVisibility,
        buttonCartIcon,
        buttonCartIconColor,
        buttonCartIconPlacement,
        buttonCartIconShowOnHover,
        buttonCartSpacing,
        buttonCartBoxShadowType,
        buttonCartBoxShadowH,
        buttonCartBoxShadowV,
        buttonCartBoxShadowBlur,
        buttonCartBoxShadowSpread,
        buttonCartBoxShadowColor,
        buttonCartBoxShadowPosition,
        buttonCartAlign,
    } = attributes;

    const setButtonCartBackgroundColor = (color) => {
        setAttributes({ buttonCartBackgroundColor: color });
    };

    const getButtonCartGradientCSS = () => {
        switch (buttonCartGradientType) {
            case 'linear':
                return `linear-gradient(to right, ${buttonCartGradientPrimary}, ${buttonCartGradientSecondary})`;
            case 'radial':
                return `radial-gradient(circle, ${buttonCartGradientPrimary}, ${buttonCartGradientSecondary})`;
            case 'elliptical':
                return `radial-gradient(ellipse at center, ${buttonCartGradientPrimary}, ${buttonCartGradientSecondary})`;
            case 'conic':
                return `conic-gradient(from 180deg at center, ${buttonCartGradientPrimary}, ${buttonCartGradientSecondary})`;
            default:
                return '';
        }
    };

    const setButtonCartGradientType = (type) => {
        setAttributes({ buttonCartGradientType: type });
    };

    const setButtonCartGradientPrimary = (color) => {
        setAttributes({ buttonCartGradientPrimary: color });
    };

    const setButtonCartGradientSecondary = (color) => {
        setAttributes({ buttonCartGradientSecondary: color });
    };

    const setButtonCartBackgroundImage = (media) => {
        if (media && media.url) {
            setAttributes({ buttonCartBackgroundImage: media.url });
        }
    };

    const removeButtonCartBackgroundImage = () => {
        setAttributes({ buttonCartBackgroundImage: '' });
    };

    const setButtonCartBackgroundVideo = (media) => {
        if (media?.url) {
            setAttributes({ buttonCartBackgroundVideo: media.url });
        }
    };

    const removeButtonCartBackgroundVideo = () => {
        setAttributes({ buttonCartBackgroundVideo: '' });
    };

    const toggleButtonCartFontStyles = (key) => {
        let newStyles = {
            ...buttonCartFontStyles,
            [key]: !buttonCartFontStyles?.[key],
        };
        if (key === 'uppercase' && newStyles.uppercase) {
            newStyles.capitalize = false;
        }
        if (key === 'capitalize' && newStyles.capitalize) {
            newStyles.uppercase = false;
        }
        setAttributes({
            buttonCartFontStyles: newStyles,
        });
    };

    const setButtonCartBackgroundType = (type) =>
        setAttributes({ buttonCartBackgroundType: type });

    const isDifferentFromDefault = () => {
        return (
            buttonCartVisibility !==
                blockJSON.attributes.buttonCartVisibility.default ||
            buttonCartFontStyles.uppercase !==
                blockJSON.attributes.buttonCartFontStyles.default.uppercase ||
            buttonCartFontStyles.italic !==
                blockJSON.attributes.buttonCartFontStyles.default.italic ||
            buttonCartFontStyles.underline !==
                blockJSON.attributes.buttonCartFontStyles.default.underline ||
            buttonCartFontStyles.capitalize !==
                blockJSON.attributes.buttonCartFontStyles.default.capitalize ||
            buttonCartFontStyles.strikethrough !==
                blockJSON.attributes.buttonCartFontStyles.default
                    .strikethrough ||
            buttonCartTextAlign !==
                blockJSON.attributes.buttonCartTextAlign.default ||
            buttonCartTextColor !==
                blockJSON.attributes.buttonCartTextColor.default ||
            buttonCartFontSize !==
                blockJSON.attributes.buttonCartFontSize.default ||
            buttonCartFontWeight !==
                blockJSON.attributes.buttonCartFontWeight.default ||
            buttonCartLetterSpacing !==
                blockJSON.attributes.buttonCartLetterSpacing.default ||
            buttonCartLineHeight !==
                blockJSON.attributes.buttonCartLineHeight.default ||
            buttonCartTextShadowType !==
                blockJSON.attributes.buttonCartTextShadowType.default ||
            buttonCartTextShadowH !==
                blockJSON.attributes.buttonCartTextShadowH.default ||
            buttonCartTextShadowV !==
                blockJSON.attributes.buttonCartTextShadowV.default ||
            buttonCartTextShadowBlur !==
                blockJSON.attributes.buttonCartTextShadowBlur.default ||
            buttonCartTextShadowColor !==
                blockJSON.attributes.buttonCartTextShadowColor.default ||
            buttonCartBackgroundColor !==
                blockJSON.attributes.buttonCartBackgroundColor.default ||
            buttonCartBackgroundType !==
                blockJSON.attributes.buttonCartBackgroundType.default ||
            buttonCartBackgroundImage !==
                blockJSON.attributes.buttonCartBackgroundImage.default ||
            buttonCartBackgroundVideo !==
                blockJSON.attributes.buttonCartBackgroundVideo.default ||
            buttonCartBorder?.width !==
                blockJSON.attributes.buttonCartBorder.default.width ||
            buttonCartBorder?.style !==
                blockJSON.attributes.buttonCartBorder.default.style ||
            buttonCartBorder?.color !==
                blockJSON.attributes.buttonCartBorder.default.color ||
            buttonCartBorder?.side !==
                blockJSON.attributes.buttonCartBorder.default.side ||
            buttonCartBorder?.radius?.topLeft !==
                blockJSON.attributes.buttonCartBorder.default.radius.topLeft ||
            buttonCartBorder?.radius?.topRight !==
                blockJSON.attributes.buttonCartBorder.default.radius.topRight ||
            buttonCartBorder?.radius?.bottomLeft !==
                blockJSON.attributes.buttonCartBorder.default.radius.bottomLeft ||
            buttonCartBorder?.radius?.bottomRight !==
                blockJSON.attributes.buttonCartBorder.default.radius.bottomRight ||
            buttonCartIconVisibility !==
            blockJSON.attributes.buttonCartIconVisibility.default ||
            JSON.stringify(buttonCartIcon) !== JSON.stringify(blockJSON.attributes.buttonCartIcon.default) ||
            buttonCartIconColor !==
                blockJSON.attributes.buttonCartIconColor.default ||
            buttonCartIconPlacement !==
                blockJSON.attributes.buttonCartIconPlacement.default ||
            buttonCartIconShowOnHover !==
                blockJSON.attributes.buttonCartIconShowOnHover.default ||
            buttonCartSpacing?.margin?.top !==
                blockJSON.attributes.buttonCartSpacing.default.margin
                    .top ||
            buttonCartSpacing?.margin?.right !==
                blockJSON.attributes.buttonCartSpacing.default.margin
                    .right ||
            buttonCartSpacing?.margin?.bottom !==
                blockJSON.attributes.buttonCartSpacing.default.margin
                    .bottom ||
            buttonCartSpacing?.margin?.left !==
                blockJSON.attributes.buttonCartSpacing.default.margin
                    .left ||
            buttonCartSpacing?.padding?.top !==
                blockJSON.attributes.buttonCartSpacing.default.padding
                    .top ||
            buttonCartSpacing?.padding?.right !==
                blockJSON.attributes.buttonCartSpacing.default.padding
                    .right ||
            buttonCartSpacing?.padding?.bottom !==
                blockJSON.attributes.buttonCartSpacing.default.padding
                    .bottom ||
            buttonCartSpacing?.padding?.left !==
                blockJSON.attributes.buttonCartSpacing.default.padding.left ||
            buttonCartBoxShadowType !==
                blockJSON.attributes.buttonCartBoxShadowType.default ||
            buttonCartBoxShadowH !==
                blockJSON.attributes.buttonCartBoxShadowH.default ||
            buttonCartBoxShadowV !==
                blockJSON.attributes.buttonCartBoxShadowV.default ||
            buttonCartBoxShadowBlur !==
                blockJSON.attributes.buttonCartBoxShadowBlur.default ||
            buttonCartBoxShadowSpread !==
                blockJSON.attributes.buttonCartBoxShadowSpread.default ||
            buttonCartBoxShadowColor !==
                blockJSON.attributes.buttonCartBoxShadowColor.default ||
            buttonCartBoxShadowPosition !==
                blockJSON.attributes.buttonCartBoxShadowPosition.default ||
            buttonCartAlign !== blockJSON.attributes.buttonCartAlign.default
        );
    };

    const resetSettings = () => {
        setAttributes({
            buttonCartFontStyles:
                blockJSON.attributes.buttonCartFontStyles.default,
            buttonCartTextAlign:
                blockJSON.attributes.buttonCartTextAlign.default,
            buttonCartTextColor:
                blockJSON.attributes.buttonCartTextColor.default,
            buttonCartFontSize: blockJSON.attributes.buttonCartFontSize.default,
            buttonCartFontWeight:
                blockJSON.attributes.buttonCartFontWeight.default,
            buttonCartLetterSpacing:
                blockJSON.attributes.buttonCartLetterSpacing.default,
            buttonCartLineHeight:
                blockJSON.attributes.buttonCartLineHeight.default,
            buttonCartTextShadowType:
                blockJSON.attributes.buttonCartTextShadowType.default,
            buttonCartTextShadowH:
                blockJSON.attributes.buttonCartTextShadowH.default,
            buttonCartTextShadowV:
                blockJSON.attributes.buttonCartTextShadowV.default,
            buttonCartTextShadowBlur:
                blockJSON.attributes.buttonCartTextShadowBlur.default,
            buttonCartTextShadowColor:
                blockJSON.attributes.buttonCartTextShadowColor.default,
            buttonCartBackgroundColor:
                blockJSON.attributes.buttonCartBackgroundColor.default,
            buttonCartBackgroundType:
                blockJSON.attributes.buttonCartBackgroundType.default,
            buttonCartBackgroundImage:
                blockJSON.attributes.buttonCartBackgroundImage.default,
            buttonCartBackgroundVideo:
                blockJSON.attributes.buttonCartBackgroundVideo.default,
            buttonCartBorder: blockJSON.attributes.buttonCartBorder.default,
            buttonCartIconVisibility:
                blockJSON.attributes.buttonCartIconVisibility.default,
            buttonCartIcon: blockJSON.attributes.buttonCartIcon.default,
            buttonCartIconColor:
                blockJSON.attributes.buttonCartIconColor.default,
            buttonCartIconPlacement:
                blockJSON.attributes.buttonCartIconPlacement.default,
            buttonCartIconShowOnHover:
                blockJSON.attributes.buttonCartIconShowOnHover.default,
            buttonCartSpacing: blockJSON.attributes.buttonCartSpacing.default,
            buttonCartBoxShadowType:
                blockJSON.attributes.buttonCartBoxShadowType.default,
            buttonCartBoxShadowH:
                blockJSON.attributes.buttonCartBoxShadowH.default,
            buttonCartBoxShadowV:
                blockJSON.attributes.buttonCartBoxShadowV.default,
            buttonCartBoxShadowBlur:
                blockJSON.attributes.buttonCartBoxShadowBlur.default,
            buttonCartBoxShadowSpread:
                blockJSON.attributes.buttonCartBoxShadowSpread.default,
            buttonCartBoxShadowColor:
                blockJSON.attributes.buttonCartBoxShadowColor.default,
            buttonCartBoxShadowPosition:
                blockJSON.attributes.buttonCartBoxShadowPosition.default,
            buttonCartAlign: blockJSON.attributes.buttonCartAlign.default,
            buttonCartVisibility:
                blockJSON.attributes.buttonCartVisibility.default,
        });
    };
    return (
        <PanelBody
            title={__('Add To Cart Button Template', 'divi-ajax-filter')}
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
                        {__('Use Custom Styles For Button', 'divi-ajax-filter')}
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
                        checked={buttonCartVisibility}
                        onChange={onChangeToggleControl('buttonCartVisibility')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {buttonCartVisibility && (
                <>
                    <PanelBody
                        title={__('Button Background', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Background
                            backgroundColor={buttonCartBackgroundColor}
                            setBackgroundColor={setButtonCartBackgroundColor}
                            getGradientCSS={getButtonCartGradientCSS()}
                            gradientType={buttonCartGradientType}
                            setGradientType={setButtonCartGradientType}
                            gradientPrimary={buttonCartGradientPrimary}
                            setPrimaryColor={setButtonCartGradientPrimary}
                            gradientSecondary={buttonCartGradientSecondary}
                            setSecondaryColor={setButtonCartGradientSecondary}
                            setBackgroundImage={setButtonCartBackgroundImage}
                            backgroundImage={buttonCartBackgroundImage}
                            removebackgroundImage={
                                removeButtonCartBackgroundImage
                            }
                            setBackgroundVideo={setButtonCartBackgroundVideo}
                            backgroundVideo={buttonCartBackgroundVideo}
                            removeBackgroundVideo={
                                removeButtonCartBackgroundVideo
                            }
                            backgroundType={buttonCartBackgroundType}
                            setBackgroundType={setButtonCartBackgroundType}
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Border', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Border
                            value={buttonCartBorder}
                            onChange={(newVal) =>
                                setAttributes({
                                    buttonCartBorder: newVal || {},
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Text', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Font
                            fontStyles={buttonCartFontStyles}
                            toggleStyle={toggleButtonCartFontStyles}
                            fontTextAlign={buttonCartTextAlign}
                            onTextAlignChange={(val) =>
                                setAttributes({ buttonCartTextAlign: val })
                            }
                            textColor={buttonCartTextColor}
                            onTextColorChange={(val) =>
                                setAttributes({ buttonCartTextColor: val })
                            }
                            fontSize={buttonCartFontSize}
                            onFontSizeChange={(val) =>
                                setAttributes({ buttonCartFontSize: val })
                            }
                            fontWeight={buttonCartFontWeight}
                            onFontWeightChange={(val) =>
                                setAttributes({ buttonCartFontWeight: val })
                            }
                            letterSpacing={buttonCartLetterSpacing}
                            onLetterSpacingChange={(val) =>
                                setAttributes({ buttonCartLetterSpacing: val })
                            }
                            lineHeight={buttonCartLineHeight}
                            onLineHeightChange={(val) =>
                                setAttributes({ buttonCartLineHeight: val })
                            }
                            textShadowType={buttonCartTextShadowType}
                            onTextShadowTypeChange={(val) =>
                                setAttributes({ buttonCartTextShadowType: val })
                            }
                            textShadowH={buttonCartTextShadowH}
                            onTextShadowHChange={(val) =>
                                setAttributes({ buttonCartTextShadowH: val })
                            }
                            textShadowV={buttonCartTextShadowV}
                            onTextShadowVChange={(val) =>
                                setAttributes({ buttonCartTextShadowV: val })
                            }
                            textShadowBlur={buttonCartTextShadowBlur}
                            onTextShadowBlurChange={(val) =>
                                setAttributes({ buttonCartTextShadowBlur: val })
                            }
                            textShadowColor={buttonCartTextShadowColor}
                            onTextShadowColorChange={(val) =>
                                setAttributes({
                                    buttonCartTextShadowColor: val,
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
                            iconVisibility={buttonCartIconVisibility}
                            iconVisibilityAttribute='buttonCartIconVisibility'
                            buttonIcon={buttonCartIcon}
                            setButtonIcon={(val) =>
                                setAttributes({ buttonCartIcon: val })
                            }
                            buttonIconColor={buttonCartIconColor}
                            setButtonIconColor={(val) =>
                                setAttributes({ buttonCartIconColor: val })
                            }
                            buttonIconPlacement={buttonCartIconPlacement}
                            setButtonIconPlacement={(val) =>
                                setAttributes({ buttonCartIconPlacement: val })
                            }
                            buttonIconShowOnHover={buttonCartIconShowOnHover}
                            buttonIconShowOnHoverAttribute='buttonCartIconShowOnHover'
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Spacing', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Spacing
                            value={buttonCartSpacing}
                            onChange={(newSpacing) =>
                                setAttributes({ buttonCartSpacing: newSpacing })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Box Shadow', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <BoxShadow
                            shadowType={buttonCartBoxShadowType}
                            setShadowType={(val) =>
                                setAttributes({ buttonCartBoxShadowType: val })
                            }
                            shadowH={buttonCartBoxShadowH}
                            setShadowH={(val) =>
                                setAttributes({ buttonCartBoxShadowH: val })
                            }
                            shadowV={buttonCartBoxShadowV}
                            setShadowV={(val) =>
                                setAttributes({ buttonCartBoxShadowV: val })
                            }
                            shadowBlur={buttonCartBoxShadowBlur}
                            setShadowBlur={(val) =>
                                setAttributes({ buttonCartBoxShadowBlur: val })
                            }
                            shadowSpread={buttonCartBoxShadowSpread}
                            setShadowSpread={(val) =>
                                setAttributes({
                                    buttonCartBoxShadowSpread: val,
                                })
                            }
                            shadowColor={buttonCartBoxShadowColor}
                            setShadowColor={(val) =>
                                setAttributes({ buttonCartBoxShadowColor: val })
                            }
                            shadowPosition={buttonCartBoxShadowPosition}
                            setShadowPosition={(val) =>
                                setAttributes({
                                    buttonCartBoxShadowPosition: val,
                                })
                            }
                        />
                    </PanelBody>

                    <TextAlignment
                        label={__('Button Alignment', 'divi-ajax-filter')}
                        value={buttonCartAlign}
                        onChange={(val) =>
                            setAttributes({ buttonCartAlign: val })
                        }
                        showJustify={false}
                        style={{ marginTop: '15px' }}
                    />
                </>
            )}
        </PanelBody>
    );
}