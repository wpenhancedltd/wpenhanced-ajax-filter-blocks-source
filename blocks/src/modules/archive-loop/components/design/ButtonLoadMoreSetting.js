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
export default function ButtonLoadMoreSetting({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        buttonLoadMoreVisibility,
        buttonLoadMoreBackgroundType,
        buttonLoadMoreBackgroundColor,
        buttonLoadMoreGradientPrimary,
        buttonLoadMoreGradientSecondary,
        buttonLoadMoreGradientType,
        buttonLoadMoreBackgroundImage,
        buttonLoadMoreBackgroundVideo,
        buttonLoadMoreBorder,
        buttonLoadMoreFontStyles,
        buttonLoadMoreTextAlign,
        buttonLoadMoreTextColor,
        buttonLoadMoreFontSize,
        buttonLoadMoreFontWeight,
        buttonLoadMoreLetterSpacing,
        buttonLoadMoreLineHeight,
        buttonLoadMoreTextShadowType,
        buttonLoadMoreTextShadowH,
        buttonLoadMoreTextShadowV,
        buttonLoadMoreTextShadowBlur,
        buttonLoadMoreTextShadowColor,
        buttonLoadMoreIconVisibility,
        buttonLoadMoreIcon,
        buttonLoadMoreIconColor,
        buttonLoadMoreIconPlacement,
        buttonLoadMoreIconShowOnHover,
        buttonLoadMoreSpacing,
        buttonLoadMoreBoxShadowType,
        buttonLoadMoreBoxShadowH,
        buttonLoadMoreBoxShadowV,
        buttonLoadMoreBoxShadowBlur,
        buttonLoadMoreBoxShadowSpread,
        buttonLoadMoreBoxShadowColor,
        buttonLoadMoreBoxShadowPosition,
        buttonLoadMoreAlign,
    } = attributes;

    const setButtonLoadMoreBackgroundColor = (color) => {
        setAttributes({ buttonLoadMoreBackgroundColor: color });
    };

    const getButtonLoadMoreGradientCSS = () => {
        switch (buttonLoadMoreGradientType) {
            case 'linear':
                return `linear-gradient(to right, ${buttonLoadMoreGradientPrimary}, ${buttonLoadMoreGradientSecondary})`;
            case 'radial':
                return `radial-gradient(circle, ${buttonLoadMoreGradientPrimary}, ${buttonLoadMoreGradientSecondary})`;
            case 'elliptical':
                return `radial-gradient(ellipse at center, ${buttonLoadMoreGradientPrimary}, ${buttonLoadMoreGradientSecondary})`;
            case 'conic':
                return `conic-gradient(from 180deg at center, ${buttonLoadMoreGradientPrimary}, ${buttonLoadMoreGradientSecondary})`;
            default:
                return '';
        }
    };

    const setButtonLoadMoreGradientType = (type) => {
        setAttributes({ buttonLoadMoreGradientType: type });
    };

    const setButtonLoadMoreGradientPrimary = (color) => {
        setAttributes({ buttonLoadMoreGradientPrimary: color });
    };

    const setButtonLoadMoreGradientSecondary = (color) => {
        setAttributes({ buttonLoadMoreGradientSecondary: color });
    };

    const setButtonLoadMoreBackgroundImage = (media) => {
        if (media && media.url) {
            setAttributes({ buttonLoadMoreBackgroundImage: media.url });
        }
    };

    const removeButtonLoadMoreBackgroundImage = () => {
        setAttributes({ buttonLoadMoreBackgroundImage: '' });
    };

    const setButtonLoadMoreBackgroundVideo = (media) => {
        if (media?.url) {
            setAttributes({ buttonLoadMoreBackgroundVideo: media.url });
        }
    };

    const removeButtonLoadMoreBackgroundVideo = () => {
        setAttributes({ buttonLoadMoreBackgroundVideo: '' });
    };

    const toggleButtonLoadMoreFontStyles = (key) => {
        let newStyles = {
            ...buttonLoadMoreFontStyles,
            [key]: !buttonLoadMoreFontStyles?.[key],
        };
        if (key === 'uppercase' && newStyles.uppercase) {
            newStyles.capitalize = false;
        }
        if (key === 'capitalize' && newStyles.capitalize) {
            newStyles.uppercase = false;
        }
        setAttributes({
            buttonLoadMoreFontStyles: newStyles,
        });
    };

    const setButtonLoadMoreBackgroundType = (type) =>
        setAttributes({ buttonLoadMoreBackgroundType: type });

    const isDifferentFromDefault = () => {
        return (
            buttonLoadMoreVisibility !==
                blockJSON.attributes.buttonLoadMoreVisibility.default ||
            buttonLoadMoreBackgroundType !==
                blockJSON.attributes.buttonLoadMoreBackgroundType.default ||
            buttonLoadMoreBackgroundColor !==
                blockJSON.attributes.buttonLoadMoreBackgroundColor.default ||
            buttonLoadMoreGradientType !==
                blockJSON.attributes.buttonLoadMoreGradientType.default ||
            buttonLoadMoreGradientPrimary !==
                blockJSON.attributes.buttonLoadMoreGradientPrimary.default ||
            buttonLoadMoreGradientSecondary !==
                blockJSON.attributes.buttonLoadMoreGradientSecondary.default ||
            buttonLoadMoreBackgroundImage !==
                blockJSON.attributes.buttonLoadMoreBackgroundImage.default ||
            buttonLoadMoreBackgroundVideo !==
                blockJSON.attributes.buttonLoadMoreBackgroundVideo.default ||
            buttonLoadMoreBorder?.width !==
                blockJSON.attributes.buttonLoadMoreBorder.default.width ||
            buttonLoadMoreBorder?.style !==
                blockJSON.attributes.buttonLoadMoreBorder.default.style ||
            buttonLoadMoreBorder?.color !==
                blockJSON.attributes.buttonLoadMoreBorder.default.color ||
            buttonLoadMoreBorder?.side !==
                blockJSON.attributes.buttonLoadMoreBorder.default.side ||
            buttonLoadMoreBorder?.radius?.topLeft !==
                blockJSON.attributes.buttonLoadMoreBorder.default.radius.topLeft ||
            buttonLoadMoreBorder?.radius?.topRight !==
                blockJSON.attributes.buttonLoadMoreBorder.default.radius.topRight ||
            buttonLoadMoreBorder?.radius?.bottomLeft !==
                blockJSON.attributes.buttonLoadMoreBorder.default.radius.bottomLeft ||
            buttonLoadMoreBorder?.radius?.bottomRight !==
                blockJSON.attributes.buttonLoadMoreBorder.default.radius.bottomRight ||
            buttonLoadMoreFontStyles.uppercase !==
                blockJSON.attributes.buttonLoadMoreFontStyles.default
                    .uppercase ||
            buttonLoadMoreFontStyles.italic !==
                blockJSON.attributes.buttonLoadMoreFontStyles.default.italic ||
            buttonLoadMoreFontStyles.underline !==
                blockJSON.attributes.buttonLoadMoreFontStyles.default
                    .underline ||
            buttonLoadMoreFontStyles.capitalize !==
                blockJSON.attributes.buttonLoadMoreFontStyles.default
                    .capitalize ||
            buttonLoadMoreFontStyles.strikethrough !==
                blockJSON.attributes.buttonLoadMoreFontStyles.default
                    .strikethrough ||
            buttonLoadMoreTextAlign !==
                blockJSON.attributes.buttonLoadMoreTextAlign.default ||
            buttonLoadMoreTextColor !==
                blockJSON.attributes.buttonLoadMoreTextColor.default ||
            buttonLoadMoreFontSize !==
                blockJSON.attributes.buttonLoadMoreFontSize.default ||
            buttonLoadMoreFontWeight !==
                blockJSON.attributes.buttonLoadMoreFontWeight.default ||
            buttonLoadMoreLetterSpacing !==
                blockJSON.attributes.buttonLoadMoreLetterSpacing.default ||
            buttonLoadMoreLineHeight !==
                blockJSON.attributes.buttonLoadMoreLineHeight.default ||
            buttonLoadMoreTextShadowType !==
                blockJSON.attributes.buttonLoadMoreTextShadowType.default ||
            buttonLoadMoreTextShadowH !==
                blockJSON.attributes.buttonLoadMoreTextShadowH.default ||
            buttonLoadMoreTextShadowV !==
                blockJSON.attributes.buttonLoadMoreTextShadowV.default ||
            buttonLoadMoreTextShadowBlur !==
                blockJSON.attributes.buttonLoadMoreTextShadowBlur.default ||
            buttonLoadMoreTextShadowColor !==
                blockJSON.attributes.buttonLoadMoreTextShadowColor.default ||
            buttonLoadMoreIconVisibility !==
                blockJSON.attributes.buttonLoadMoreIconVisibility.default ||
            JSON.stringify(buttonLoadMoreIcon) !== JSON.stringify(blockJSON.attributes.buttonLoadMoreIcon.default) ||
            buttonLoadMoreIconColor !==
                blockJSON.attributes.buttonLoadMoreIconColor.default ||
            buttonLoadMoreIconPlacement !==
                blockJSON.attributes.buttonLoadMoreIconPlacement.default ||
            buttonLoadMoreIconShowOnHover !==
                blockJSON.attributes.buttonLoadMoreIconShowOnHover.default ||
            buttonLoadMoreSpacing?.margin?.top !==
                blockJSON.attributes.buttonLoadMoreSpacing.default.margin
                    .top ||
            buttonLoadMoreSpacing?.margin?.right !==
                blockJSON.attributes.buttonLoadMoreSpacing.default.margin
                    .right ||
            buttonLoadMoreSpacing?.margin?.bottom !==
                blockJSON.attributes.buttonLoadMoreSpacing.default.margin
                    .bottom ||
            buttonLoadMoreSpacing?.margin?.left !==
                blockJSON.attributes.buttonLoadMoreSpacing.default.margin
                    .left ||
            buttonLoadMoreSpacing?.padding?.top !==
                blockJSON.attributes.buttonLoadMoreSpacing.default.padding
                    .top ||
            buttonLoadMoreSpacing?.padding?.right !==
                blockJSON.attributes.buttonLoadMoreSpacing.default.padding
                    .right ||
            buttonLoadMoreSpacing?.padding?.bottom !==
                blockJSON.attributes.buttonLoadMoreSpacing.default.padding
                    .bottom ||
            buttonLoadMoreSpacing?.padding?.left !==
                blockJSON.attributes.buttonLoadMoreSpacing.default.padding.left ||
            buttonLoadMoreBoxShadowType !==
                blockJSON.attributes.buttonLoadMoreBoxShadowType.default ||
            buttonLoadMoreBoxShadowH !==
                blockJSON.attributes.buttonLoadMoreBoxShadowH.default ||
            buttonLoadMoreBoxShadowV !==
                blockJSON.attributes.buttonLoadMoreBoxShadowV.default ||
            buttonLoadMoreBoxShadowBlur !==
                blockJSON.attributes.buttonLoadMoreBoxShadowBlur.default ||
            buttonLoadMoreBoxShadowSpread !==
                blockJSON.attributes.buttonLoadMoreBoxShadowSpread.default ||
            buttonLoadMoreBoxShadowColor !==
                blockJSON.attributes.buttonLoadMoreBoxShadowColor.default ||
            buttonLoadMoreBoxShadowPosition !==
                blockJSON.attributes.buttonLoadMoreBoxShadowPosition.default ||
            buttonLoadMoreAlign !==
                blockJSON.attributes.buttonLoadMoreAlign.default
        );
    };

    const resetSettings = () => {
        setAttributes({
            buttonLoadMoreVisibility:
                blockJSON.attributes.buttonLoadMoreVisibility.default,
            buttonLoadMoreBackgroundType:
                blockJSON.attributes.buttonLoadMoreBackgroundType.default,
            buttonLoadMoreBackgroundColor:
                blockJSON.attributes.buttonLoadMoreBackgroundColor.default,
            buttonLoadMoreGradientType:
                blockJSON.attributes.buttonLoadMoreGradientType.default,
            buttonLoadMoreGradientPrimary:
                blockJSON.attributes.buttonLoadMoreGradientPrimary.default,
            buttonLoadMoreGradientSecondary:
                blockJSON.attributes.buttonLoadMoreGradientSecondary.default,
            buttonLoadMoreBackgroundImage:
                blockJSON.attributes.buttonLoadMoreBackgroundImage.default,
            buttonLoadMoreBackgroundVideo:
                blockJSON.attributes.buttonLoadMoreBackgroundVideo.default,
            buttonLoadMoreBorder:
                blockJSON.attributes.buttonLoadMoreBorder.default,
            buttonLoadMoreFontStyles:
                blockJSON.attributes.buttonLoadMoreFontStyles.default,
            buttonLoadMoreTextAlign:
                blockJSON.attributes.buttonLoadMoreTextAlign.default,
            buttonLoadMoreTextColor:
                blockJSON.attributes.buttonLoadMoreTextColor.default,
            buttonLoadMoreFontSize:
                blockJSON.attributes.buttonLoadMoreFontSize.default,
            buttonLoadMoreFontWeight:
                blockJSON.attributes.buttonLoadMoreFontWeight.default,
            buttonLoadMoreLetterSpacing:
                blockJSON.attributes.buttonLoadMoreLetterSpacing.default,
            buttonLoadMoreLineHeight:
                blockJSON.attributes.buttonLoadMoreLineHeight.default,
            buttonLoadMoreTextShadowType:
                blockJSON.attributes.buttonLoadMoreTextShadowType.default,
            buttonLoadMoreTextShadowH:
                blockJSON.attributes.buttonLoadMoreTextShadowH.default,
            buttonLoadMoreTextShadowV:
                blockJSON.attributes.buttonLoadMoreTextShadowV.default,
            buttonLoadMoreTextShadowBlur:
                blockJSON.attributes.buttonLoadMoreTextShadowBlur.default,
            buttonLoadMoreTextShadowColor:
                blockJSON.attributes.buttonLoadMoreTextShadowColor.default,
            buttonLoadMoreIconVisibility:
                blockJSON.attributes.buttonLoadMoreIconVisibility.default,
            buttonLoadMoreIcon: blockJSON.attributes.buttonLoadMoreIcon.default,
            buttonLoadMoreIconColor:
                blockJSON.attributes.buttonLoadMoreIconColor.default,
            buttonLoadMoreIconPlacement:
                blockJSON.attributes.buttonLoadMoreIconPlacement.default,
            buttonLoadMoreIconShowOnHover:
                blockJSON.attributes.buttonLoadMoreIconShowOnHover.default,
            buttonLoadMoreSpacing:
                blockJSON.attributes.buttonLoadMoreSpacing.default,
            buttonLoadMoreBoxShadowType:
                blockJSON.attributes.buttonLoadMoreBoxShadowType.default,
            buttonLoadMoreBoxShadowH:
                blockJSON.attributes.buttonLoadMoreBoxShadowH.default,
            buttonLoadMoreBoxShadowV:
                blockJSON.attributes.buttonLoadMoreBoxShadowV.default,
            buttonLoadMoreBoxShadowBlur:
                blockJSON.attributes.buttonLoadMoreBoxShadowBlur.default,
            buttonLoadMoreBoxShadowSpread:
                blockJSON.attributes.buttonLoadMoreBoxShadowSpread.default,
            buttonLoadMoreBoxShadowColor:
                blockJSON.attributes.buttonLoadMoreBoxShadowColor.default,
            buttonLoadMoreBoxShadowPosition:
                blockJSON.attributes.buttonLoadMoreBoxShadowPosition.default,
            buttonLoadMoreAlign:
                blockJSON.attributes.buttonLoadMoreAlign.default,
        });
    };

    return (
        <PanelBody
            title={__('Load More Button', 'divi-ajax-filter')}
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
                        checked={buttonLoadMoreVisibility}
                        onChange={onChangeToggleControl(
                            'buttonLoadMoreVisibility'
                        )}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {buttonLoadMoreVisibility && (
                <>
                    <PanelBody
                        title={__('Button Background', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Background
                            backgroundColor={buttonLoadMoreBackgroundColor}
                            setBackgroundColor={
                                setButtonLoadMoreBackgroundColor
                            }
                            getGradientCSS={getButtonLoadMoreGradientCSS()}
                            gradientType={buttonLoadMoreGradientType}
                            setGradientType={setButtonLoadMoreGradientType}
                            gradientPrimary={buttonLoadMoreGradientPrimary}
                            setPrimaryColor={setButtonLoadMoreGradientPrimary}
                            gradientSecondary={buttonLoadMoreGradientSecondary}
                            setSecondaryColor={
                                setButtonLoadMoreGradientSecondary
                            }
                            setBackgroundImage={
                                setButtonLoadMoreBackgroundImage
                            }
                            backgroundImage={buttonLoadMoreBackgroundImage}
                            removebackgroundImage={
                                removeButtonLoadMoreBackgroundImage
                            }
                            setBackgroundVideo={
                                setButtonLoadMoreBackgroundVideo
                            }
                            backgroundVideo={buttonLoadMoreBackgroundVideo}
                            removeBackgroundVideo={
                                removeButtonLoadMoreBackgroundVideo
                            }
                            backgroundType={buttonLoadMoreBackgroundType}
                            setBackgroundType={setButtonLoadMoreBackgroundType}
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Border', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Border
                            value={buttonLoadMoreBorder}
                            onChange={(newVal) =>
                                setAttributes({
                                    buttonLoadMoreBorder: newVal || {},
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Text', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Font
                            fontStyles={buttonLoadMoreFontStyles}
                            toggleStyle={toggleButtonLoadMoreFontStyles}
                            fontTextAlign={buttonLoadMoreTextAlign}
                            onTextAlignChange={(val) =>
                                setAttributes({ buttonLoadMoreTextAlign: val })
                            }
                            textColor={buttonLoadMoreTextColor}
                            onTextColorChange={(val) =>
                                setAttributes({ buttonLoadMoreTextColor: val })
                            }
                            fontSize={buttonLoadMoreFontSize}
                            onFontSizeChange={(val) =>
                                setAttributes({ buttonLoadMoreFontSize: val })
                            }
                            fontWeight={buttonLoadMoreFontWeight}
                            onFontWeightChange={(val) =>
                                setAttributes({ buttonLoadMoreFontWeight: val })
                            }
                            letterSpacing={buttonLoadMoreLetterSpacing}
                            onLetterSpacingChange={(val) =>
                                setAttributes({
                                    buttonLoadMoreLetterSpacing: val,
                                })
                            }
                            lineHeight={buttonLoadMoreLineHeight}
                            onLineHeightChange={(val) =>
                                setAttributes({ buttonLoadMoreLineHeight: val })
                            }
                            textShadowType={buttonLoadMoreTextShadowType}
                            onTextShadowTypeChange={(val) =>
                                setAttributes({
                                    buttonLoadMoreTextShadowType: val,
                                })
                            }
                            textShadowH={buttonLoadMoreTextShadowH}
                            onTextShadowHChange={(val) =>
                                setAttributes({
                                    buttonLoadMoreTextShadowH: val,
                                })
                            }
                            textShadowV={buttonLoadMoreTextShadowV}
                            onTextShadowVChange={(val) =>
                                setAttributes({
                                    buttonLoadMoreTextShadowV: val,
                                })
                            }
                            textShadowBlur={buttonLoadMoreTextShadowBlur}
                            onTextShadowBlurChange={(val) =>
                                setAttributes({
                                    buttonLoadMoreTextShadowBlur: val,
                                })
                            }
                            textShadowColor={buttonLoadMoreTextShadowColor}
                            onTextShadowColorChange={(val) =>
                                setAttributes({
                                    buttonLoadMoreTextShadowColor: val,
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
                            iconVisibility={buttonLoadMoreIconVisibility}
                            iconVisibilityAttribute='buttonLoadMoreIconVisibility'
                            buttonIcon={buttonLoadMoreIcon}
                            setButtonIcon={(val) =>
                                setAttributes({ buttonLoadMoreIcon: val })
                            }
                            buttonIconColor={buttonLoadMoreIconColor}
                            setButtonIconColor={(val) =>
                                setAttributes({ buttonLoadMoreIconColor: val })
                            }
                            buttonIconPlacement={buttonLoadMoreIconPlacement}
                            setButtonIconPlacement={(val) =>
                                setAttributes({
                                    buttonLoadMoreIconPlacement: val,
                                })
                            }
                            buttonIconShowOnHover={
                                buttonLoadMoreIconShowOnHover
                            }
                            buttonIconShowOnHoverAttribute='buttonLoadMoreIconShowOnHover'
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Spacing', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Spacing
                            value={buttonLoadMoreSpacing}
                            onChange={(newSpacing) =>
                                setAttributes({
                                    buttonLoadMoreSpacing: newSpacing,
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Box Shadow', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <BoxShadow
                            shadowType={buttonLoadMoreBoxShadowType}
                            setShadowType={(val) =>
                                setAttributes({
                                    buttonLoadMoreBoxShadowType: val,
                                })
                            }
                            shadowH={buttonLoadMoreBoxShadowH}
                            setShadowH={(val) =>
                                setAttributes({ buttonLoadMoreBoxShadowH: val })
                            }
                            shadowV={buttonLoadMoreBoxShadowV}
                            setShadowV={(val) =>
                                setAttributes({ buttonLoadMoreBoxShadowV: val })
                            }
                            shadowBlur={buttonLoadMoreBoxShadowBlur}
                            setShadowBlur={(val) =>
                                setAttributes({
                                    buttonLoadMoreBoxShadowBlur: val,
                                })
                            }
                            shadowSpread={buttonLoadMoreBoxShadowSpread}
                            setShadowSpread={(val) =>
                                setAttributes({
                                    buttonLoadMoreBoxShadowSpread: val,
                                })
                            }
                            shadowColor={buttonLoadMoreBoxShadowColor}
                            setShadowColor={(val) =>
                                setAttributes({
                                    buttonLoadMoreBoxShadowColor: val,
                                })
                            }
                            shadowPosition={buttonLoadMoreBoxShadowPosition}
                            setShadowPosition={(val) =>
                                setAttributes({
                                    buttonLoadMoreBoxShadowPosition: val,
                                })
                            }
                        />
                    </PanelBody>

                    <TextAlignment
                        label={__('Button Alignment', 'divi-ajax-filter')}
                        value={buttonLoadMoreAlign}
                        onChange={(val) =>
                            setAttributes({ buttonLoadMoreAlign: val })
                        }
                        showJustify={false}
                        style={{ marginTop: '15px' }}
                    />
                </>
            )}
        </PanelBody>
    );
}