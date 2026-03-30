import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    ToggleControl,
    Tooltip,
    Flex,
    FlexItem,
    Button,
} from '@wordpress/components';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';
import Background from '../../../global/Background';
import Border from '../../../global/Border';
import Font from '../../../global/Font';
import ButtonIcon from '../../../global/ButtonIcon';
import Spacing from '../../../global/Spacing';
import BoxShadow from '../../../global/BoxShadow';
import TextAlignment from '../../../global/TextAlignment';

export default function ResetButtonsSetting({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        resetButtonsVisibility,
        resetButtonsBackgroundType,
        resetButtonsBackgroundColor,
        resetButtonsGradientPrimary,
        resetButtonsGradientSecondary,
        resetButtonsGradientType,
        resetButtonsBackgroundImage,
        resetButtonsBackgroundVideo,
        resetButtonsBorder,
        resetButtonsFontStyles,
        resetButtonsTextAlign,
        resetButtonsTextColor,
        resetButtonsFontSize,
        resetButtonsFontWeight,
        resetButtonsLetterSpacing,
        resetButtonsLineHeight,
        resetButtonsTextShadowType,
        resetButtonsTextShadowH,
        resetButtonsTextShadowV,
        resetButtonsTextShadowBlur,
        resetButtonsTextShadowColor,
        resetButtonsIconVisibility,
        resetButtonsIcon,
        resetButtonsIconColor,
        resetButtonsIconPlacement,
        resetButtonsIconShowOnHover,
        resetButtonsSpacing,
        resetButtonsBoxShadowType,
        resetButtonsBoxShadowH,
        resetButtonsBoxShadowV,
        resetButtonsBoxShadowBlur,
        resetButtonsBoxShadowSpread,
        resetButtonsBoxShadowColor,
        resetButtonsBoxShadowPosition,
        resetButtonsAlign,
    } = attributes;

    const setResetButtonsBackgroundType = (type) =>
        setAttributes({ resetButtonsBackgroundType: type });

    const setResetButtonsBackgroundColor = (color) => {
        setAttributes({ resetButtonsBackgroundColor: color });
    };

    const getResetButtonsGradientCSS = () => {
        switch (resetButtonsGradientType) {
            case 'linear':
                return `linear-gradient(to right, ${resetButtonsGradientPrimary}, ${resetButtonsGradientSecondary})`;
            case 'radial':
                return `radial-gradient(circle, ${resetButtonsGradientPrimary}, ${resetButtonsGradientSecondary})`;
            case 'elliptical':
                return `radial-gradient(ellipse at center, ${resetButtonsGradientPrimary}, ${resetButtonsGradientSecondary})`;
            case 'conic':
                return `conic-gradient(from 180deg at center, ${resetButtonsGradientPrimary}, ${resetButtonsGradientSecondary})`;
            default:
                return '';
        }
    };

    const setResetButtonsGradientType = (type) => {
        setAttributes({ resetButtonsGradientType: type });
    };

    const setResetButtonsGradientPrimary = (color) => {
        setAttributes({ resetButtonsGradientPrimary: color });
    };

    const setResetButtonsGradientSecondary = (color) => {
        setAttributes({ resetButtonsGradientSecondary: color });
    };

    const setResetButtonsBackgroundImage = (media) => {
        if (media && media.url) {
            setAttributes({ resetButtonsBackgroundImage: media.url });
        }
    };

    const removeResetButtonsBackgroundImage = () => {
        setAttributes({ resetButtonsBackgroundImage: '' });
    };

    const setResetButtonsBackgroundVideo = (media) => {
        if (media?.url) {
            setAttributes({ resetButtonsBackgroundVideo: media.url });
        }
    };

    const removeResetButtonsBackgroundVideo = () => {
        setAttributes({ resetButtonsBackgroundVideo: '' });
    };

    const toggleResetButtonsFontStyles = (key) => {
        let newStyles = {
            ...resetButtonsFontStyles,
            [key]: !resetButtonsFontStyles?.[key],
        };
        if (key === 'uppercase' && newStyles.uppercase) {
            newStyles.capitalize = false;
        }
        if (key === 'capitalize' && newStyles.capitalize) {
            newStyles.uppercase = false;
        }
        setAttributes({
            resetButtonsFontStyles: newStyles,
        });
    };
    const resetSettings = () => {
        setAttributes({
            resetButtonsVisibility:
                blockJSON.attributes.resetButtonsVisibility.default,
            resetButtonsBackgroundType:
                blockJSON.attributes.resetButtonsBackgroundType.default,
            resetButtonsBackgroundColor:
                blockJSON.attributes.resetButtonsBackgroundColor.default,
            resetButtonsGradientPrimary:
                blockJSON.attributes.resetButtonsGradientPrimary.default,
            resetButtonsGradientSecondary:
                blockJSON.attributes.resetButtonsGradientSecondary.default,
            resetButtonsGradientType:
                blockJSON.attributes.resetButtonsGradientType.default,
            resetButtonsBackgroundImage:
                blockJSON.attributes.resetButtonsBackgroundImage.default,
            resetButtonsBackgroundVideo:
                blockJSON.attributes.resetButtonsBackgroundVideo.default,
            resetButtonsBorder: blockJSON.attributes.resetButtonsBorder.default,
            resetButtonsFontStyles:
                blockJSON.attributes.resetButtonsFontStyles.default,
            resetButtonsTextAlign:
                blockJSON.attributes.resetButtonsTextAlign.default,
            resetButtonsTextColor:
                blockJSON.attributes.resetButtonsTextColor.default,
            resetButtonsFontSize:
                blockJSON.attributes.resetButtonsFontSize.default,
            resetButtonsFontWeight:
                blockJSON.attributes.resetButtonsFontWeight.default,
            resetButtonsLetterSpacing:
                blockJSON.attributes.resetButtonsLetterSpacing.default,
            resetButtonsLineHeight:
                blockJSON.attributes.resetButtonsLineHeight.default,
            resetButtonsTextShadowType:
                blockJSON.attributes.resetButtonsTextShadowType.default,
            resetButtonsTextShadowH:
                blockJSON.attributes.resetButtonsTextShadowH.default,
            resetButtonsTextShadowV:
                blockJSON.attributes.resetButtonsTextShadowV.default,
            resetButtonsTextShadowBlur:
                blockJSON.attributes.resetButtonsTextShadowBlur.default,
            resetButtonsTextShadowColor:
                blockJSON.attributes.resetButtonsTextShadowColor.default,
            resetButtonsIconVisibility:
                blockJSON.attributes.resetButtonsIconVisibility.default,
            resetButtonsIcon: blockJSON.attributes.resetButtonsIcon.default,
            resetButtonsIconColor:
                blockJSON.attributes.resetButtonsIconColor.default,
            resetButtonsIconPlacement:
                blockJSON.attributes.resetButtonsIconPlacement.default,
            resetButtonsIconShowOnHover:
                blockJSON.attributes.resetButtonsIconShowOnHover.default,
            resetButtonsSpacing:
                blockJSON.attributes.resetButtonsSpacing.default,
            resetButtonsBoxShadowType:
                blockJSON.attributes.resetButtonsBoxShadowType.default,
            resetButtonsBoxShadowH:
                blockJSON.attributes.resetButtonsBoxShadowH.default,
            resetButtonsBoxShadowV:
                blockJSON.attributes.resetButtonsBoxShadowV.default,
            resetButtonsBoxShadowBlur:
                blockJSON.attributes.resetButtonsBoxShadowBlur.default,
            resetButtonsBoxShadowSpread:
                blockJSON.attributes.resetButtonsBoxShadowSpread.default,
            resetButtonsBoxShadowColor:
                blockJSON.attributes.resetButtonsBoxShadowColor.default,
            resetButtonsBoxShadowPosition:
                blockJSON.attributes.resetButtonsBoxShadowPosition.default,
            resetButtonsAlign: blockJSON.attributes.resetButtonsAlign.default,
        });
    };
    const isDifferentFromDefault = () => {
        // If custom styles are disabled, no reset button needed
        if (resetButtonsVisibility === blockJSON.attributes.resetButtonsVisibility.default) {
            return false;
        }
        
        // If custom styles are enabled, check if any attribute differs from default
        return (
            resetButtonsBackgroundType !==
                blockJSON.attributes.resetButtonsBackgroundType.default ||
            resetButtonsBackgroundColor !==
                blockJSON.attributes.resetButtonsBackgroundColor.default ||
            resetButtonsGradientType !==
                blockJSON.attributes.resetButtonsGradientType.default ||
            resetButtonsGradientPrimary !==
                blockJSON.attributes.resetButtonsGradientPrimary.default ||
            resetButtonsGradientSecondary !==
                blockJSON.attributes.resetButtonsGradientSecondary.default ||
            resetButtonsBackgroundImage !==
                blockJSON.attributes.resetButtonsBackgroundImage.default ||
            resetButtonsBackgroundVideo !==
                blockJSON.attributes.resetButtonsBackgroundVideo.default ||
            resetButtonsBorder?.width !==
                blockJSON.attributes.resetButtonsBorder.default.width ||
            resetButtonsBorder?.style !==
                blockJSON.attributes.resetButtonsBorder.default.style ||
            resetButtonsBorder?.color !==
                blockJSON.attributes.resetButtonsBorder.default.color ||
            resetButtonsBorder?.side !==
                blockJSON.attributes.resetButtonsBorder.default.side ||
            resetButtonsBorder?.radius?.topLeft !==
                blockJSON.attributes.resetButtonsBorder.default.radius.topLeft ||
            resetButtonsBorder?.radius?.topRight !==
                blockJSON.attributes.resetButtonsBorder.default.radius.topRight ||
            resetButtonsBorder?.radius?.bottomLeft !==
                blockJSON.attributes.resetButtonsBorder.default.radius.bottomLeft ||
            resetButtonsBorder?.radius?.bottomRight !==
                blockJSON.attributes.resetButtonsBorder.default.radius.bottomRight ||
            resetButtonsFontStyles?.uppercase !==
                blockJSON.attributes.resetButtonsFontStyles.default.uppercase ||
            resetButtonsFontStyles?.italic !==
                blockJSON.attributes.resetButtonsFontStyles.default.italic ||
            resetButtonsFontStyles?.underline !==
                blockJSON.attributes.resetButtonsFontStyles.default.underline ||
            resetButtonsFontStyles?.capitalize !==
                blockJSON.attributes.resetButtonsFontStyles.default.capitalize ||
            resetButtonsFontStyles?.strikethrough !==
                blockJSON.attributes.resetButtonsFontStyles.default
                    .strikethrough ||
            resetButtonsTextAlign !==
                blockJSON.attributes.resetButtonsTextAlign.default ||
            resetButtonsTextColor !==
                blockJSON.attributes.resetButtonsTextColor.default ||
            resetButtonsFontSize !==
                blockJSON.attributes.resetButtonsFontSize.default ||
            resetButtonsFontWeight !==
                blockJSON.attributes.resetButtonsFontWeight.default ||
            resetButtonsLetterSpacing !==
                blockJSON.attributes.resetButtonsLetterSpacing.default ||
            resetButtonsLineHeight !==
                blockJSON.attributes.resetButtonsLineHeight.default ||
            resetButtonsTextShadowType !==
                blockJSON.attributes.resetButtonsTextShadowType.default ||
            resetButtonsTextShadowH !==
                blockJSON.attributes.resetButtonsTextShadowH.default ||
            resetButtonsTextShadowV !==
                blockJSON.attributes.resetButtonsTextShadowV.default ||
            resetButtonsTextShadowBlur !==
                blockJSON.attributes.resetButtonsTextShadowBlur.default ||
            resetButtonsTextShadowColor !==
                blockJSON.attributes.resetButtonsTextShadowColor.default ||
            resetButtonsIconVisibility !==
                blockJSON.attributes.resetButtonsIconVisibility.default ||
            JSON.stringify(resetButtonsIcon) !== JSON.stringify(blockJSON.attributes.resetButtonsIcon.default)  ||
            resetButtonsIconColor !==
                blockJSON.attributes.resetButtonsIconColor.default ||
            resetButtonsIconPlacement !==
                blockJSON.attributes.resetButtonsIconPlacement.default ||
            resetButtonsIconShowOnHover !==
                blockJSON.attributes.resetButtonsIconShowOnHover.default ||
            (resetButtonsSpacing?.margin &&
                (resetButtonsSpacing.margin.top !== undefined &&
                    resetButtonsSpacing.margin.top !==
                        blockJSON.attributes.resetButtonsSpacing.default.margin
                            .top ||
                resetButtonsSpacing.margin.right !== undefined &&
                    resetButtonsSpacing.margin.right !==
                        blockJSON.attributes.resetButtonsSpacing.default.margin
                            .right ||
                resetButtonsSpacing.margin.bottom !== undefined &&
                    resetButtonsSpacing.margin.bottom !==
                        blockJSON.attributes.resetButtonsSpacing.default.margin
                            .bottom ||
                resetButtonsSpacing.margin.left !== undefined &&
                    resetButtonsSpacing.margin.left !==
                        blockJSON.attributes.resetButtonsSpacing.default.margin
                            .left)) ||
            (resetButtonsSpacing?.padding &&
                (resetButtonsSpacing.padding.top !== undefined &&
                    resetButtonsSpacing.padding.top !==
                        blockJSON.attributes.resetButtonsSpacing.default.padding
                            .top ||
                resetButtonsSpacing.padding.right !== undefined &&
                    resetButtonsSpacing.padding.right !==
                        blockJSON.attributes.resetButtonsSpacing.default.padding
                            .right ||
                resetButtonsSpacing.padding.bottom !== undefined &&
                    resetButtonsSpacing.padding.bottom !==
                        blockJSON.attributes.resetButtonsSpacing.default.padding
                            .bottom ||
                resetButtonsSpacing.padding.left !== undefined &&
                    resetButtonsSpacing.padding.left !==
                        blockJSON.attributes.resetButtonsSpacing.default.padding
                            .left)) ||
            resetButtonsBoxShadowType !==
                blockJSON.attributes.resetButtonsBoxShadowType.default ||
            resetButtonsBoxShadowH !==
                blockJSON.attributes.resetButtonsBoxShadowH.default ||
            resetButtonsBoxShadowV !==
                blockJSON.attributes.resetButtonsBoxShadowV.default ||
            resetButtonsBoxShadowBlur !==
                blockJSON.attributes.resetButtonsBoxShadowBlur.default ||
            resetButtonsBoxShadowSpread !==
                blockJSON.attributes.resetButtonsBoxShadowSpread.default ||
            resetButtonsBoxShadowColor !==
                blockJSON.attributes.resetButtonsBoxShadowColor.default ||
            resetButtonsBoxShadowPosition !==
                blockJSON.attributes.resetButtonsBoxShadowPosition.default ||
            resetButtonsAlign !==
                blockJSON.attributes.resetButtonsAlign.default
        );
    };
    return (
        <PanelBody
            title={__('Reset Buttons', 'divi-ajax-filter')}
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
                        checked={resetButtonsVisibility}
                        onChange={onChangeToggleControl(
                            'resetButtonsVisibility'
                        )}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {resetButtonsVisibility && (
                <>
                    <PanelBody
                        title={__('Button Background', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Background
                            backgroundColor={resetButtonsBackgroundColor}
                            setBackgroundColor={setResetButtonsBackgroundColor}
                            getGradientCSS={getResetButtonsGradientCSS()}
                            gradientType={resetButtonsGradientType}
                            setGradientType={setResetButtonsGradientType}
                            gradientPrimary={resetButtonsGradientPrimary}
                            setPrimaryColor={setResetButtonsGradientPrimary}
                            gradientSecondary={resetButtonsGradientSecondary}
                            setSecondaryColor={setResetButtonsGradientSecondary}
                            setBackgroundImage={setResetButtonsBackgroundImage}
                            backgroundImage={resetButtonsBackgroundImage}
                            removebackgroundImage={
                                removeResetButtonsBackgroundImage
                            }
                            setBackgroundVideo={setResetButtonsBackgroundVideo}
                            backgroundVideo={resetButtonsBackgroundVideo}
                            removeBackgroundVideo={
                                removeResetButtonsBackgroundVideo
                            }
                            backgroundType={resetButtonsBackgroundType}
                            setBackgroundType={setResetButtonsBackgroundType}
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Border', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Border
                            value={resetButtonsBorder}
                            onChange={(newVal) =>
                                setAttributes({
                                    resetButtonsBorder: newVal || {},
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Text', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Font
                            fontStyles={resetButtonsFontStyles}
                            toggleStyle={toggleResetButtonsFontStyles}
                            fontTextAlign={resetButtonsTextAlign}
                            onTextAlignChange={(val) =>
                                setAttributes({ resetButtonsTextAlign: val })
                            }
                            textColor={resetButtonsTextColor}
                            onTextColorChange={(val) =>
                                setAttributes({ resetButtonsTextColor: val })
                            }
                            fontSize={resetButtonsFontSize}
                            onFontSizeChange={(val) =>
                                setAttributes({ resetButtonsFontSize: val })
                            }
                            fontWeight={resetButtonsFontWeight}
                            onFontWeightChange={(val) =>
                                setAttributes({ resetButtonsFontWeight: val })
                            }
                            letterSpacing={resetButtonsLetterSpacing}
                            onLetterSpacingChange={(val) =>
                                setAttributes({
                                    resetButtonsLetterSpacing: val,
                                })
                            }
                            lineHeight={resetButtonsLineHeight}
                            onLineHeightChange={(val) =>
                                setAttributes({ resetButtonsLineHeight: val })
                            }
                            textShadowType={resetButtonsTextShadowType}
                            onTextShadowTypeChange={(val) =>
                                setAttributes({
                                    resetButtonsTextShadowType: val,
                                })
                            }
                            textShadowH={resetButtonsTextShadowH}
                            onTextShadowHChange={(val) =>
                                setAttributes({ resetButtonsTextShadowH: val })
                            }
                            textShadowV={resetButtonsTextShadowV}
                            onTextShadowVChange={(val) =>
                                setAttributes({ resetButtonsTextShadowV: val })
                            }
                            textShadowBlur={resetButtonsTextShadowBlur}
                            onTextShadowBlurChange={(val) =>
                                setAttributes({
                                    resetButtonsTextShadowBlur: val,
                                })
                            }
                            textShadowColor={resetButtonsTextShadowColor}
                            onTextShadowColorChange={(val) =>
                                setAttributes({
                                    resetButtonsTextShadowColor: val,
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
                            iconVisibility={resetButtonsIconVisibility}
                            iconVisibilityAttribute='resetButtonsIconVisibility'
                            buttonIcon={resetButtonsIcon}
                            setButtonIcon={(val) =>
                                setAttributes({ resetButtonsIcon: val })
                            }
                            buttonIconColor={resetButtonsIconColor}
                            setButtonIconColor={(val) =>
                                setAttributes({ resetButtonsIconColor: val })
                            }
                            buttonIconPlacement={resetButtonsIconPlacement}
                            setButtonIconPlacement={(val) =>
                                setAttributes({
                                    resetButtonsIconPlacement: val,
                                })
                            }
                            buttonIconShowOnHover={resetButtonsIconShowOnHover}
                            buttonIconShowOnHoverAttribute='resetButtonsIconShowOnHover'
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Spacing', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Spacing
                            value={resetButtonsSpacing}
                            onChange={(newSpacing) =>
                                setAttributes({
                                    resetButtonsSpacing: newSpacing,
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Box Shadow', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <BoxShadow
                            shadowType={resetButtonsBoxShadowType}
                            setShadowType={(val) =>
                                setAttributes({
                                    resetButtonsBoxShadowType: val,
                                })
                            }
                            shadowH={resetButtonsBoxShadowH}
                            setShadowH={(val) =>
                                setAttributes({ resetButtonsBoxShadowH: val })
                            }
                            shadowV={resetButtonsBoxShadowV}
                            setShadowV={(val) =>
                                setAttributes({ resetButtonsBoxShadowV: val })
                            }
                            shadowBlur={resetButtonsBoxShadowBlur}
                            setShadowBlur={(val) =>
                                setAttributes({
                                    resetButtonsBoxShadowBlur: val,
                                })
                            }
                            shadowSpread={resetButtonsBoxShadowSpread}
                            setShadowSpread={(val) =>
                                setAttributes({
                                    resetButtonsBoxShadowSpread: val,
                                })
                            }
                            shadowColor={resetButtonsBoxShadowColor}
                            setShadowColor={(val) =>
                                setAttributes({
                                    resetButtonsBoxShadowColor: val,
                                })
                            }
                            shadowPosition={resetButtonsBoxShadowPosition}
                            setShadowPosition={(val) =>
                                setAttributes({
                                    resetButtonsBoxShadowPosition: val,
                                })
                            }
                        />
                    </PanelBody>

                    <TextAlignment
                        label={__('Button Alignment', 'divi-ajax-filter')}
                        value={resetButtonsAlign}
                        onChange={(val) =>
                            setAttributes({ resetButtonsAlign: val })
                        }
                        showJustify={false}
                        style={{ marginTop: '15px' }}
                    />
                </>
            )}
        </PanelBody>
    );
}
