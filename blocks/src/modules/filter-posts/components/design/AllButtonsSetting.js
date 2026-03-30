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

export default function AllButtonsSetting({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        allButtonsVisibility,
        allButtonsBackgroundType,
        allButtonsBackgroundColor,
        allButtonsGradientPrimary,
        allButtonsGradientSecondary,
        allButtonsGradientType,
        allButtonsBackgroundImage,
        allButtonsBackgroundVideo,
        allButtonsBorder,
        allButtonsFontStyles,
        allButtonsTextAlign,
        allButtonsTextColor,
        allButtonsFontSize,
        allButtonsFontWeight,
        allButtonsLetterSpacing,
        allButtonsLineHeight,
        allButtonsTextShadowType,
        allButtonsTextShadowH,
        allButtonsTextShadowV,
        allButtonsTextShadowBlur,
        allButtonsTextShadowColor,
        allButtonsIconVisibility,
        allButtonsIcon,
        allButtonsIconColor,
        allButtonsIconPlacement,
        allButtonsIconShowOnHover,
        allButtonsSpacing,
        allButtonsBoxShadowType,
        allButtonsBoxShadowH,
        allButtonsBoxShadowV,
        allButtonsBoxShadowBlur,
        allButtonsBoxShadowSpread,
        allButtonsBoxShadowColor,
        allButtonsBoxShadowPosition,
        allButtonsAlign,
    } = attributes;

    const setAllButtonsBackgroundType = (type) =>
        setAttributes({ allButtonsBackgroundType: type });

    const setAllButtonsBackgroundColor = (color) => {
        setAttributes({ allButtonsBackgroundColor: color });
    };

    const getAllButtonsGradientCSS = () => {
        switch (allButtonsGradientType) {
            case 'linear':
                return `linear-gradient(to right, ${allButtonsGradientPrimary}, ${allButtonsGradientSecondary})`;
            case 'radial':
                return `radial-gradient(circle, ${allButtonsGradientPrimary}, ${allButtonsGradientSecondary})`;
            case 'elliptical':
                return `radial-gradient(ellipse at center, ${allButtonsGradientPrimary}, ${allButtonsGradientSecondary})`;
            case 'conic':
                return `conic-gradient(from 180deg at center, ${allButtonsGradientPrimary}, ${allButtonsGradientSecondary})`;
            default:
                return '';
        }
    };

    const setAllButtonsGradientType = (type) => {
        setAttributes({ allButtonsGradientType: type });
    };

    const setAllButtonsGradientPrimary = (color) => {
        setAttributes({ allButtonsGradientPrimary: color });
    };

    const setAllButtonsGradientSecondary = (color) => {
        setAttributes({ allButtonsGradientSecondary: color });
    };

    const setAllButtonsBackgroundImage = (media) => {
        if (media && media.url) {
            setAttributes({ allButtonsBackgroundImage: media.url });
        }
    };

    const removeAllButtonsBackgroundImage = () => {
        setAttributes({ allButtonsBackgroundImage: '' });
    };

    const setAllButtonsBackgroundVideo = (media) => {
        if (media?.url) {
            setAttributes({ allButtonsBackgroundVideo: media.url });
        }
    };

    const removeAllButtonsBackgroundVideo = () => {
        setAttributes({ allButtonsBackgroundVideo: '' });
    };

    const toggleAllButtonsFontStyles = (key) => {
        let newStyles = {
            ...allButtonsFontStyles,
            [key]: !allButtonsFontStyles?.[key],
        };
        if (key === 'uppercase' && newStyles.uppercase) {
            newStyles.capitalize = false;
        }
        if (key === 'capitalize' && newStyles.capitalize) {
            newStyles.uppercase = false;
        }
        setAttributes({
            allButtonsFontStyles: newStyles,
        });
    };

    const resetSettings = () => {
        setAttributes({
            allButtonsVisibility:
                blockJSON.attributes.allButtonsVisibility.default,
            allButtonsBackgroundType:
                blockJSON.attributes.allButtonsBackgroundType.default,
            allButtonsBackgroundColor:
                blockJSON.attributes.allButtonsBackgroundColor.default,
            allButtonsGradientPrimary:
                blockJSON.attributes.allButtonsGradientPrimary.default,
            allButtonsGradientSecondary:
                blockJSON.attributes.allButtonsGradientSecondary.default,
            allButtonsGradientType:
                blockJSON.attributes.allButtonsGradientType.default,
            allButtonsBackgroundImage:
                blockJSON.attributes.allButtonsBackgroundImage.default,
            allButtonsBackgroundVideo:
                blockJSON.attributes.allButtonsBackgroundVideo.default,
            allButtonsBorder: blockJSON.attributes.allButtonsBorder.default,
            allButtonsFontStyles:
                blockJSON.attributes.allButtonsFontStyles.default,
            allButtonsTextAlign:
                blockJSON.attributes.allButtonsTextAlign.default,
            allButtonsTextColor:
                blockJSON.attributes.allButtonsTextColor.default,
            allButtonsFontSize: blockJSON.attributes.allButtonsFontSize.default,
            allButtonsFontWeight:
                blockJSON.attributes.allButtonsFontWeight.default,
            allButtonsLetterSpacing:
                blockJSON.attributes.allButtonsLetterSpacing.default,
            allButtonsLineHeight:
                blockJSON.attributes.allButtonsLineHeight.default,
            allButtonsTextShadowType:
                blockJSON.attributes.allButtonsTextShadowType.default,
            allButtonsTextShadowH:
                blockJSON.attributes.allButtonsTextShadowH.default,
            allButtonsTextShadowV:
                blockJSON.attributes.allButtonsTextShadowV.default,
            allButtonsTextShadowBlur:
                blockJSON.attributes.allButtonsTextShadowBlur.default,
            allButtonsTextShadowColor:
                blockJSON.attributes.allButtonsTextShadowColor.default,
            allButtonsIconVisibility:
                blockJSON.attributes.allButtonsIconVisibility.default,
            allButtonsIcon: blockJSON.attributes.allButtonsIcon.default,
            allButtonsIconColor:
                blockJSON.attributes.allButtonsIconColor.default,
            allButtonsIconPlacement:
                blockJSON.attributes.allButtonsIconPlacement.default,
            allButtonsIconShowOnHover:
                blockJSON.attributes.allButtonsIconShowOnHover.default,
            allButtonsSpacing: blockJSON.attributes.allButtonsSpacing.default,
            allButtonsBoxShadowType:
                blockJSON.attributes.allButtonsBoxShadowType.default,
            allButtonsBoxShadowH:
                blockJSON.attributes.allButtonsBoxShadowH.default,
            allButtonsBoxShadowV:
                blockJSON.attributes.allButtonsBoxShadowV.default,
            allButtonsBoxShadowBlur:
                blockJSON.attributes.allButtonsBoxShadowBlur.default,
            allButtonsBoxShadowSpread:
                blockJSON.attributes.allButtonsBoxShadowSpread.default,
            allButtonsBoxShadowColor:
                blockJSON.attributes.allButtonsBoxShadowColor.default,
            allButtonsBoxShadowPosition:
                blockJSON.attributes.allButtonsBoxShadowPosition.default,
            allButtonsAlign: blockJSON.attributes.allButtonsAlign.default,
        });
    };
    const isDifferentFromDefault = () => {
        // If custom styles are disabled, no reset button needed
        if (allButtonsVisibility === blockJSON.attributes.allButtonsVisibility.default) {
            return false;
        }
        
        // If custom styles are enabled, check if any attribute differs from default
        return (
            allButtonsBackgroundType !==
                blockJSON.attributes.allButtonsBackgroundType.default ||
            allButtonsBackgroundColor !==
                blockJSON.attributes.allButtonsBackgroundColor.default ||
            allButtonsGradientType !==
                blockJSON.attributes.allButtonsGradientType.default ||
            allButtonsGradientPrimary !==
                blockJSON.attributes.allButtonsGradientPrimary.default ||
            allButtonsGradientSecondary !==
                blockJSON.attributes.allButtonsGradientSecondary.default ||
            allButtonsBackgroundImage !==
                blockJSON.attributes.allButtonsBackgroundImage.default ||
            allButtonsBackgroundVideo !==
                blockJSON.attributes.allButtonsBackgroundVideo.default ||
            allButtonsBorder?.width !==
                blockJSON.attributes.allButtonsBorder.default.width ||
            allButtonsBorder?.style !==
                blockJSON.attributes.allButtonsBorder.default.style ||
            allButtonsBorder?.color !==
                blockJSON.attributes.allButtonsBorder.default.color ||
            allButtonsBorder?.side !==
                blockJSON.attributes.allButtonsBorder.default.side ||
            allButtonsBorder?.radius?.topLeft !==
                blockJSON.attributes.allButtonsBorder.default.radius.topLeft ||
            allButtonsBorder?.radius?.topRight !==
                blockJSON.attributes.allButtonsBorder.default.radius.topRight ||
            allButtonsBorder?.radius?.bottomLeft !==
                blockJSON.attributes.allButtonsBorder.default.radius.bottomLeft ||
            allButtonsBorder?.radius?.bottomRight !==
                blockJSON.attributes.allButtonsBorder.default.radius.bottomRight ||
            allButtonsFontStyles?.uppercase !==
                blockJSON.attributes.allButtonsFontStyles.default.uppercase ||
            allButtonsFontStyles?.italic !==
                blockJSON.attributes.allButtonsFontStyles.default.italic ||
            allButtonsFontStyles?.underline !==
                blockJSON.attributes.allButtonsFontStyles.default.underline ||
            allButtonsFontStyles?.capitalize !==
                blockJSON.attributes.allButtonsFontStyles.default.capitalize ||
            allButtonsFontStyles?.strikethrough !==
                blockJSON.attributes.allButtonsFontStyles.default
                    .strikethrough ||
            allButtonsTextAlign !==
                blockJSON.attributes.allButtonsTextAlign.default ||
            allButtonsTextColor !==
                blockJSON.attributes.allButtonsTextColor.default ||
            allButtonsFontSize !==
                blockJSON.attributes.allButtonsFontSize.default ||
            allButtonsFontWeight !==
                blockJSON.attributes.allButtonsFontWeight.default ||
            allButtonsLetterSpacing !==
                blockJSON.attributes.allButtonsLetterSpacing.default ||
            allButtonsLineHeight !==
                blockJSON.attributes.allButtonsLineHeight.default ||
            allButtonsTextShadowType !==
                blockJSON.attributes.allButtonsTextShadowType.default ||
            allButtonsTextShadowH !==
                blockJSON.attributes.allButtonsTextShadowH.default ||
            allButtonsTextShadowV !==
                blockJSON.attributes.allButtonsTextShadowV.default ||
            allButtonsTextShadowBlur !==
                blockJSON.attributes.allButtonsTextShadowBlur.default ||
            allButtonsTextShadowColor !==
                blockJSON.attributes.allButtonsTextShadowColor.default ||
            allButtonsIconVisibility !==
                blockJSON.attributes.allButtonsIconVisibility.default ||
            JSON.stringify(allButtonsIcon) !== JSON.stringify(blockJSON.attributes.allButtonsIcon.default)  ||
            allButtonsIconColor !==
                blockJSON.attributes.allButtonsIconColor.default ||
            allButtonsIconPlacement !==
                blockJSON.attributes.allButtonsIconPlacement.default ||
            allButtonsIconShowOnHover !==
                blockJSON.attributes.allButtonsIconShowOnHover.default ||
            (allButtonsSpacing?.margin &&
                (allButtonsSpacing.margin.top !== undefined &&
                    allButtonsSpacing.margin.top !==
                        blockJSON.attributes.allButtonsSpacing.default.margin
                            .top ||
                allButtonsSpacing.margin.right !== undefined &&
                    allButtonsSpacing.margin.right !==
                        blockJSON.attributes.allButtonsSpacing.default.margin
                            .right ||
                allButtonsSpacing.margin.bottom !== undefined &&
                    allButtonsSpacing.margin.bottom !==
                        blockJSON.attributes.allButtonsSpacing.default.margin
                            .bottom ||
                allButtonsSpacing.margin.left !== undefined &&
                    allButtonsSpacing.margin.left !==
                        blockJSON.attributes.allButtonsSpacing.default.margin.left)) ||
            (allButtonsSpacing?.padding &&
                (allButtonsSpacing.padding.top !== undefined &&
                    allButtonsSpacing.padding.top !==
                        blockJSON.attributes.allButtonsSpacing.default.padding
                            .top ||
                allButtonsSpacing.padding.right !== undefined &&
                    allButtonsSpacing.padding.right !==
                        blockJSON.attributes.allButtonsSpacing.default.padding
                            .right ||
                allButtonsSpacing.padding.bottom !== undefined &&
                    allButtonsSpacing.padding.bottom !==
                        blockJSON.attributes.allButtonsSpacing.default.padding
                            .bottom ||
                allButtonsSpacing.padding.left !== undefined &&
                    allButtonsSpacing.padding.left !==
                        blockJSON.attributes.allButtonsSpacing.default.padding
                            .left)) ||
            allButtonsBoxShadowType !==
                blockJSON.attributes.allButtonsBoxShadowType.default ||
            allButtonsBoxShadowH !==
                blockJSON.attributes.allButtonsBoxShadowH.default ||
            allButtonsBoxShadowV !==
                blockJSON.attributes.allButtonsBoxShadowV.default ||
            allButtonsBoxShadowBlur !==
                blockJSON.attributes.allButtonsBoxShadowBlur.default ||
            allButtonsBoxShadowSpread !==
                blockJSON.attributes.allButtonsBoxShadowSpread.default ||
            allButtonsBoxShadowColor !==
                blockJSON.attributes.allButtonsBoxShadowColor.default ||
            allButtonsBoxShadowPosition !==
                blockJSON.attributes.allButtonsBoxShadowPosition.default ||
            allButtonsAlign !==
                blockJSON.attributes.allButtonsAlign.default
        );
    };

    return (
        <PanelBody
            title={__('All Buttons', 'divi-ajax-filter')}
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
                        checked={allButtonsVisibility}
                        onChange={onChangeToggleControl('allButtonsVisibility')}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {allButtonsVisibility && (
                <>
                    <PanelBody
                        title={__('Button Background', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Background
                            backgroundColor={allButtonsBackgroundColor}
                            setBackgroundColor={setAllButtonsBackgroundColor}
                            getGradientCSS={getAllButtonsGradientCSS()}
                            gradientType={allButtonsGradientType}
                            setGradientType={setAllButtonsGradientType}
                            gradientPrimary={allButtonsGradientPrimary}
                            setPrimaryColor={setAllButtonsGradientPrimary}
                            gradientSecondary={allButtonsGradientSecondary}
                            setSecondaryColor={setAllButtonsGradientSecondary}
                            setBackgroundImage={setAllButtonsBackgroundImage}
                            backgroundImage={allButtonsBackgroundImage}
                            removebackgroundImage={
                                removeAllButtonsBackgroundImage
                            }
                            setBackgroundVideo={setAllButtonsBackgroundVideo}
                            backgroundVideo={allButtonsBackgroundVideo}
                            removeBackgroundVideo={
                                removeAllButtonsBackgroundVideo
                            }
                            backgroundType={allButtonsBackgroundType}
                            setBackgroundType={setAllButtonsBackgroundType}
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Border', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Border
                            value={allButtonsBorder}
                            onChange={(newVal) =>
                                setAttributes({
                                    allButtonsBorder: newVal || {},
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Text', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Font
                            fontStyles={allButtonsFontStyles}
                            toggleStyle={toggleAllButtonsFontStyles}
                            fontTextAlign={allButtonsTextAlign}
                            onTextAlignChange={(val) =>
                                setAttributes({ allButtonsTextAlign: val })
                            }
                            textColor={allButtonsTextColor}
                            onTextColorChange={(val) =>
                                setAttributes({ allButtonsTextColor: val })
                            }
                            fontSize={allButtonsFontSize}
                            onFontSizeChange={(val) =>
                                setAttributes({ allButtonsFontSize: val })
                            }
                            fontWeight={allButtonsFontWeight}
                            onFontWeightChange={(val) =>
                                setAttributes({ allButtonsFontWeight: val })
                            }
                            letterSpacing={allButtonsLetterSpacing}
                            onLetterSpacingChange={(val) =>
                                setAttributes({ allButtonsLetterSpacing: val })
                            }
                            lineHeight={allButtonsLineHeight}
                            onLineHeightChange={(val) =>
                                setAttributes({ allButtonsLineHeight: val })
                            }
                            textShadowType={allButtonsTextShadowType}
                            onTextShadowTypeChange={(val) =>
                                setAttributes({ allButtonsTextShadowType: val })
                            }
                            textShadowH={allButtonsTextShadowH}
                            onTextShadowHChange={(val) =>
                                setAttributes({ allButtonsTextShadowH: val })
                            }
                            textShadowV={allButtonsTextShadowV}
                            onTextShadowVChange={(val) =>
                                setAttributes({ allButtonsTextShadowV: val })
                            }
                            textShadowBlur={allButtonsTextShadowBlur}
                            onTextShadowBlurChange={(val) =>
                                setAttributes({ allButtonsTextShadowBlur: val })
                            }
                            textShadowColor={allButtonsTextShadowColor}
                            onTextShadowColorChange={(val) =>
                                setAttributes({
                                    allButtonsTextShadowColor: val,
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
                            iconVisibility={allButtonsIconVisibility}
                            iconVisibilityAttribute='allButtonsIconVisibility'
                            buttonIcon={allButtonsIcon}
                            setButtonIcon={(val) =>
                                setAttributes({ allButtonsIcon: val })
                            }
                            buttonIconColor={allButtonsIconColor}
                            setButtonIconColor={(val) =>
                                setAttributes({ allButtonsIconColor: val })
                            }
                            buttonIconPlacement={allButtonsIconPlacement}
                            setButtonIconPlacement={(val) =>
                                setAttributes({ allButtonsIconPlacement: val })
                            }
                            buttonIconShowOnHover={allButtonsIconShowOnHover}
                            buttonIconShowOnHoverAttribute='allButtonsIconShowOnHover'
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Spacing', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Spacing
                            value={allButtonsSpacing}
                            onChange={(newSpacing) =>
                                setAttributes({ allButtonsSpacing: newSpacing })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Box Shadow', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <BoxShadow
                            shadowType={allButtonsBoxShadowType}
                            setShadowType={(val) =>
                                setAttributes({ allButtonsBoxShadowType: val })
                            }
                            shadowH={allButtonsBoxShadowH}
                            setShadowH={(val) =>
                                setAttributes({ allButtonsBoxShadowH: val })
                            }
                            shadowV={allButtonsBoxShadowV}
                            setShadowV={(val) =>
                                setAttributes({ allButtonsBoxShadowV: val })
                            }
                            shadowBlur={allButtonsBoxShadowBlur}
                            setShadowBlur={(val) =>
                                setAttributes({ allButtonsBoxShadowBlur: val })
                            }
                            shadowSpread={allButtonsBoxShadowSpread}
                            setShadowSpread={(val) =>
                                setAttributes({
                                    allButtonsBoxShadowSpread: val,
                                })
                            }
                            shadowColor={allButtonsBoxShadowColor}
                            setShadowColor={(val) =>
                                setAttributes({ allButtonsBoxShadowColor: val })
                            }
                            shadowPosition={allButtonsBoxShadowPosition}
                            setShadowPosition={(val) =>
                                setAttributes({
                                    allButtonsBoxShadowPosition: val,
                                })
                            }
                        />
                    </PanelBody>

                    <TextAlignment
                        label={__('Button Alignment', 'divi-ajax-filter')}
                        value={allButtonsAlign}
                        onChange={(val) =>
                            setAttributes({ allButtonsAlign: val })
                        }
                        showJustify={false}
                        style={{ marginTop: '15px' }}
                    />
                </>
            )}
        </PanelBody>
    );
}
