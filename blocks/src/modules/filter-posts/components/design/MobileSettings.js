import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    // ToggleControl,
    Tooltip,
    // Flex,
    // FlexItem,
    // Button,
} from '@wordpress/components';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';
// import Background from '../../../global/Background';
// import Border from '../../../global/Border';
// import Font from '../../../global/Font';
// import ButtonIcon from '../../../global/ButtonIcon';
// import Spacing from '../../../global/Spacing';
// import BoxShadow from '../../../global/BoxShadow';
// import TextAlignment from '../../../global/TextAlignment';
import { 
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';

export default function MobileSettings({
    attributes,
    setAttributes,
    // onChangeToggleControl,
}) {
    const {
        mobileButtonsVisibility,
        // mobileButtonsBackgroundType,
        // mobileButtonsBackgroundColor,
        mobileButtonsGradientPrimary,
        mobileButtonsGradientSecondary,
        mobileButtonsGradientType,
        // mobileButtonsBackgroundImage,
        // mobileButtonsBackgroundVideo,
        // mobileButtonsBorder,
        mobileButtonsFontStyles,
        // mobileButtonsTextAlign,
        // mobileButtonsTextColor,
        // mobileButtonsFontSize,
        // mobileButtonsFontWeight,
        // mobileButtonsLetterSpacing,
        // mobileButtonsLineHeight,
        // mobileButtonsTextShadowType,
        // mobileButtonsTextShadowH,
        // mobileButtonsTextShadowV,
        // mobileButtonsTextShadowBlur,
        // mobileButtonsTextShadowColor,
        // mobileButtonsIconVisibility,
        // mobileButtonsIcon,
        mobileButtonsIconColor,
        // mobileButtonsIconPlacement,
        // mobileButtonsIconShowOnHover,
        // mobileButtonsSpacing,
        // mobileButtonsBoxShadowType,
        // mobileButtonsBoxShadowH,
        // mobileButtonsBoxShadowV,
        // mobileButtonsBoxShadowBlur,
        // mobileButtonsBoxShadowSpread,
        // mobileButtonsBoxShadowColor,
        // mobileButtonsBoxShadowPosition,
        // mobileButtonsAlign,
    } = attributes;

    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;

    // const setMobileButtonsBackgroundType = (type) =>
    //     setAttributes({ mobileButtonsBackgroundType: type });

    // const setMobileButtonsBackgroundColor = (color) => {
    //     setAttributes({ mobileButtonsBackgroundColor: color });
    // };

    // const getMobileButtonsGradientCSS = () => {
    //     switch (mobileButtonsGradientType) {
    //         case 'linear':
    //             return `linear-gradient(to right, ${mobileButtonsGradientPrimary}, ${mobileButtonsGradientSecondary})`;
    //         case 'radial':
    //             return `radial-gradient(circle, ${mobileButtonsGradientPrimary}, ${mobileButtonsGradientSecondary})`;
    //         case 'elliptical':
    //             return `radial-gradient(ellipse at center, ${mobileButtonsGradientPrimary}, ${mobileButtonsGradientSecondary})`;
    //         case 'conic':
    //             return `conic-gradient(from 180deg at center, ${mobileButtonsGradientPrimary}, ${mobileButtonsGradientSecondary})`;
    //         default:
    //             return '';
    //     }
    // };

    // const setMobileButtonsGradientType = (type) => {
    //     setAttributes({ mobileButtonsGradientType: type });
    // };

    // const setMobileButtonsGradientPrimary = (color) => {
    //     setAttributes({ mobileButtonsGradientPrimary: color });
    // };

    // const setMobileButtonsGradientSecondary = (color) => {
    //     setAttributes({ mobileButtonsGradientSecondary: color });
    // };

    // const setMobileButtonsBackgroundImage = (media) => {
    //     if (media && media.url) {
    //         setAttributes({ mobileButtonsBackgroundImage: media.url });
    //     }
    // };

    // const removeMobileButtonsBackgroundImage = () => {
    //     setAttributes({ mobileButtonsBackgroundImage: '' });
    // };

    // const setMobileButtonsBackgroundVideo = (media) => {
    //     if (media?.url) {
    //         setAttributes({ mobileButtonsBackgroundVideo: media.url });
    //     }
    // };

    // const removeMobileButtonsBackgroundVideo = () => {
    //     setAttributes({ mobileButtonsBackgroundVideo: '' });
    // };

    // const toggleMobileButtonsFontStyles = (key) => {
    //     setAttributes({
    //         mobileButtonsFontStyles: {
    //             ...mobileButtonsFontStyles,
    //             [key]: !mobileButtonsFontStyles?.[key],
    //         },
    //     });
    // };
    const resetSettings = () => {
        setAttributes({
            // mobileButtonsVisibility:
            //     blockJSON.attributes.mobileButtonsVisibility.default,
            // mobileButtonsIconVisibility:
            //     blockJSON.attributes.mobileButtonsIconVisibility.default,
            // mobileButtonsIcon: blockJSON.attributes.mobileButtonsIcon.default,
            mobileButtonsIconColor:
                blockJSON.attributes.mobileButtonsIconColor.default,
            // mobileButtonsIconPlacement:
            //     blockJSON.attributes.mobileButtonsIconPlacement.default,
            // mobileButtonsIconShowOnHover:
            //     blockJSON.attributes.mobileButtonsIconShowOnHover.default,
        });
    };
    const isDifferentFromDefault = () => {
        return (
            mobileButtonsIconColor !==
            blockJSON.attributes.mobileButtonsIconColor.default
        );
    };
    return (
        <PanelBody
            title={__('Mobile Settings', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            {/* <Flex align='center' justify='flex-start'>
                <FlexItem style={{ maxWidth: '32px' }}>
                    <ToggleControl
                        checked={mobileButtonsVisibility}
                        onChange={onChangeToggleControl(
                            'mobileButtonsVisibility'
                        )}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
                <FlexItem>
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
                            style={{ cursor: 'pointer', fontSize: '16px' }}
                        />
                    </Tooltip>
                </FlexItem>
            </Flex> */}

            {/* {mobileButtonsVisibility && ( */}
            <>
                {/* <PanelBody
                        title={__('Button Background', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Background
                            backgroundColor={mobileButtonsBackgroundColor}
                            setBackgroundColor={setMobileButtonsBackgroundColor}
                            getGradientCSS={getMobileButtonsGradientCSS()}
                            gradientType={mobileButtonsGradientType}
                            setGradientType={setMobileButtonsGradientType}
                            gradientPrimary={mobileButtonsGradientPrimary}
                            setPrimaryColor={setMobileButtonsGradientPrimary}
                            gradientSecondary={mobileButtonsGradientSecondary}
                            setSecondaryColor={
                                setMobileButtonsGradientSecondary
                            }
                            setBackgroundImage={setMobileButtonsBackgroundImage}
                            backgroundImage={mobileButtonsBackgroundImage}
                            removebackgroundImage={
                                removeMobileButtonsBackgroundImage
                            }
                            setBackgroundVideo={setMobileButtonsBackgroundVideo}
                            backgroundVideo={mobileButtonsBackgroundVideo}
                            removeBackgroundVideo={
                                removeMobileButtonsBackgroundVideo
                            }
                            backgroundType={mobileButtonsBackgroundType}
                            setBackgroundType={setMobileButtonsBackgroundType}
                        />
                    </PanelBody> */}

                {/* <PanelBody
                        title={__('Button Border', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Border
                            value={mobileButtonsBorder}
                            onChange={(newVal) =>
                                setAttributes({
                                    mobileButtonsBorder: newVal || {},
                                })
                            }
                        />
                    </PanelBody> */}

                {/* <PanelBody
                        title={__('Button Text', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Font
                            fontStyles={mobileButtonsFontStyles}
                            toggleStyle={toggleMobileButtonsFontStyles}
                            fontTextAlign={mobileButtonsTextAlign}
                            onTextAlignChange={(val) =>
                                setAttributes({ mobileButtonsTextAlign: val })
                            }
                            textColor={mobileButtonsTextColor}
                            onTextColorChange={(val) =>
                                setAttributes({ mobileButtonsTextColor: val })
                            }
                            fontSize={mobileButtonsFontSize}
                            onFontSizeChange={(val) =>
                                setAttributes({ mobileButtonsFontSize: val })
                            }
                            fontWeight={mobileButtonsFontWeight}
                            onFontWeightChange={(val) =>
                                setAttributes({ mobileButtonsFontWeight: val })
                            }
                            letterSpacing={mobileButtonsLetterSpacing}
                            onLetterSpacingChange={(val) =>
                                setAttributes({
                                    mobileButtonsLetterSpacing: val,
                                })
                            }
                            lineHeight={mobileButtonsLineHeight}
                            onLineHeightChange={(val) =>
                                setAttributes({ mobileButtonsLineHeight: val })
                            }
                            textShadowType={mobileButtonsTextShadowType}
                            onTextShadowTypeChange={(val) =>
                                setAttributes({
                                    mobileButtonsTextShadowType: val,
                                })
                            }
                            textShadowH={mobileButtonsTextShadowH}
                            onTextShadowHChange={(val) =>
                                setAttributes({ mobileButtonsTextShadowH: val })
                            }
                            textShadowV={mobileButtonsTextShadowV}
                            onTextShadowVChange={(val) =>
                                setAttributes({ mobileButtonsTextShadowV: val })
                            }
                            textShadowBlur={mobileButtonsTextShadowBlur}
                            onTextShadowBlurChange={(val) =>
                                setAttributes({
                                    mobileButtonsTextShadowBlur: val,
                                })
                            }
                            textShadowColor={mobileButtonsTextShadowColor}
                            onTextShadowColorChange={(val) =>
                                setAttributes({
                                    mobileButtonsTextShadowColor: val,
                                })
                            }
                        />
                    </PanelBody> */}

                {/* <PanelBody
                        title={__('Button Icon', 'divi-ajax-filter')}
                        initialOpen={false}
                    > */}
                <PanelCGS
                    title={__('Filter Toggle Icon Color', 'divi-ajax-filter')}
                    settings={[
                        {
                            colorValue: mobileButtonsIconColor,
                            onColorChange: (val) =>
                                setAttributes({ mobileButtonsIconColor: val }),
                            label: __('Filter Toggle Icon Color', 'divi-ajax-filter'),
                        },
                    ]}
                    colorSettings={[
                        {
                            value: mobileButtonsIconColor,
                            onChange: (val) =>
                                setAttributes({ mobileButtonsIconColor: val }),
                            label: __('Filter Toggle Icon Color', 'divi-ajax-filter'),
                        },
                    ]}
                />
                {/* <ButtonIcon
                        setAttributes={setAttributes}
                        onChangeToggleControl={onChangeToggleControl}
                        iconVisibility={mobileButtonsIconVisibility}
                        iconVisibilityAttribute='mobileButtonsIconVisibility'
                        buttonIcon={mobileButtonsIcon}
                        setButtonIcon={(val) =>
                            setAttributes({ mobileButtonsIcon: val })
                        }
                        buttonIconColor={mobileButtonsIconColor}
                        setButtonIconColor={(val) =>
                            setAttributes({ mobileButtonsIconColor: val })
                        }
                        buttonIconPlacement={mobileButtonsIconPlacement}
                        setButtonIconPlacement={(val) =>
                            setAttributes({
                                mobileButtonsIconPlacement: val,
                            })
                        }
                        buttonIconShowOnHover={mobileButtonsIconShowOnHover}
                        buttonIconShowOnHoverAttribute='mobileButtonsIconShowOnHover'
                    /> */}
                {/* </PanelBody> */}

                {/* <PanelBody
                        title={__('Button Spacing', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Spacing
                            value={mobileButtonsSpacing}
                            onChange={(newSpacing) =>
                                setAttributes({
                                    mobileButtonsSpacing: newSpacing,
                                })
                            }
                        />
                    </PanelBody> */}

                {/* <PanelBody
                        title={__('Button Box Shadow', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <BoxShadow
                            shadowType={mobileButtonsBoxShadowType}
                            setShadowType={(val) =>
                                setAttributes({
                                    mobileButtonsBoxShadowType: val,
                                })
                            }
                            shadowH={mobileButtonsBoxShadowH}
                            setShadowH={(val) =>
                                setAttributes({ mobileButtonsBoxShadowH: val })
                            }
                            shadowV={mobileButtonsBoxShadowV}
                            setShadowV={(val) =>
                                setAttributes({ mobileButtonsBoxShadowV: val })
                            }
                            shadowBlur={mobileButtonsBoxShadowBlur}
                            setShadowBlur={(val) =>
                                setAttributes({
                                    mobileButtonsBoxShadowBlur: val,
                                })
                            }
                            shadowSpread={mobileButtonsBoxShadowSpread}
                            setShadowSpread={(val) =>
                                setAttributes({
                                    mobileButtonsBoxShadowSpread: val,
                                })
                            }
                            shadowColor={mobileButtonsBoxShadowColor}
                            setShadowColor={(val) =>
                                setAttributes({
                                    mobileButtonsBoxShadowColor: val,
                                })
                            }
                            shadowPosition={mobileButtonsBoxShadowPosition}
                            setShadowPosition={(val) =>
                                setAttributes({
                                    mobileButtonsBoxShadowPosition: val,
                                })
                            }
                        />
                    </PanelBody> */}

                {/* <TextAlignment
                        label={__('Button Alignment', 'divi-ajax-filter')}
                        value={mobileButtonsAlign}
                        onChange={(val) =>
                            setAttributes({ mobileButtonsAlign: val })
                        }
                        showJustify={false}
                        style={{ marginTop: '15px' }}
                    /> */}
            </>
            {/* )} */}
        </PanelBody>
    );
}
