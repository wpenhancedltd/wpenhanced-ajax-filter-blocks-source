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

export default function SearchButtonsSetting({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        searchButtonsVisibility,
        searchButtonsBackgroundType,
        searchButtonsBackgroundColor,
        searchButtonsGradientPrimary,
        searchButtonsGradientSecondary,
        searchButtonsGradientType,
        searchButtonsBackgroundImage,
        searchButtonsBackgroundVideo,
        searchButtonsBorder,
        searchButtonsFontStyles,
        searchButtonsTextAlign,
        searchButtonsTextColor,
        searchButtonsFontSize,
        searchButtonsFontWeight,
        searchButtonsLetterSpacing,
        searchButtonsLineHeight,
        searchButtonsTextShadowType,
        searchButtonsTextShadowH,
        searchButtonsTextShadowV,
        searchButtonsTextShadowBlur,
        searchButtonsTextShadowColor,
        searchButtonsIconVisibility,
        searchButtonsIcon,
        searchButtonsIconColor,
        searchButtonsIconPlacement,
        searchButtonsIconShowOnHover,
        searchButtonsSpacing,
        searchButtonsBoxShadowType,
        searchButtonsBoxShadowH,
        searchButtonsBoxShadowV,
        searchButtonsBoxShadowBlur,
        searchButtonsBoxShadowSpread,
        searchButtonsBoxShadowColor,
        searchButtonsBoxShadowPosition,
        searchButtonsAlign,
    } = attributes;

    const setSearchButtonsBackgroundType = (type) =>
        setAttributes({ searchButtonsBackgroundType: type });

    const setSearchButtonsBackgroundColor = (color) => {
        setAttributes({ searchButtonsBackgroundColor: color });
    };

    const getSearchButtonsGradientCSS = () => {
        switch (searchButtonsGradientType) {
            case 'linear':
                return `linear-gradient(to right, ${searchButtonsGradientPrimary}, ${searchButtonsGradientSecondary})`;
            case 'radial':
                return `radial-gradient(circle, ${searchButtonsGradientPrimary}, ${searchButtonsGradientSecondary})`;
            case 'elliptical':
                return `radial-gradient(ellipse at center, ${searchButtonsGradientPrimary}, ${searchButtonsGradientSecondary})`;
            case 'conic':
                return `conic-gradient(from 180deg at center, ${searchButtonsGradientPrimary}, ${searchButtonsGradientSecondary})`;
            default:
                return '';
        }
    };

    const setSearchButtonsGradientType = (type) => {
        setAttributes({ searchButtonsGradientType: type });
    };

    const setSearchButtonsGradientPrimary = (color) => {
        setAttributes({ searchButtonsGradientPrimary: color });
    };

    const setSearchButtonsGradientSecondary = (color) => {
        setAttributes({ searchButtonsGradientSecondary: color });
    };

    const setSearchButtonsBackgroundImage = (media) => {
        if (media && media.url) {
            setAttributes({ searchButtonsBackgroundImage: media.url });
        }
    };

    const removeSearchButtonsBackgroundImage = () => {
        setAttributes({ searchButtonsBackgroundImage: '' });
    };

    const setSearchButtonsBackgroundVideo = (media) => {
        if (media?.url) {
            setAttributes({ searchButtonsBackgroundVideo: media.url });
        }
    };

    const removeSearchButtonsBackgroundVideo = () => {
        setAttributes({ searchButtonsBackgroundVideo: '' });
    };

    const toggleSearchButtonsFontStyles = (key) => {
        let newStyles = {
            ...searchButtonsFontStyles,
            [key]: !searchButtonsFontStyles?.[key],
        };
        if (key === 'uppercase' && newStyles.uppercase) {
            newStyles.capitalize = false;
        }
        if (key === 'capitalize' && newStyles.capitalize) {
            newStyles.uppercase = false;
        }
        setAttributes({
            searchButtonsFontStyles: newStyles,
        });
    };

    const resetSettings = () => {
        setAttributes({
            searchButtonsVisibility:
                blockJSON.attributes.searchButtonsVisibility.default,
            searchButtonsBackgroundType:
                blockJSON.attributes.searchButtonsBackgroundType.default,
            searchButtonsBackgroundColor:
                blockJSON.attributes.searchButtonsBackgroundColor.default,
            searchButtonsGradientPrimary:
                blockJSON.attributes.searchButtonsGradientPrimary.default,
            searchButtonsGradientSecondary:
                blockJSON.attributes.searchButtonsGradientSecondary.default,
            searchButtonsGradientType:
                blockJSON.attributes.searchButtonsGradientType.default,
            searchButtonsBackgroundImage:
                blockJSON.attributes.searchButtonsBackgroundImage.default,
            searchButtonsBackgroundVideo:
                blockJSON.attributes.searchButtonsBackgroundVideo.default,
            searchButtonsBorder:
                blockJSON.attributes.searchButtonsBorder.default,
            searchButtonsFontStyles:
                blockJSON.attributes.searchButtonsFontStyles.default,
            searchButtonsTextAlign:
                blockJSON.attributes.searchButtonsTextAlign.default,
            searchButtonsTextColor:
                blockJSON.attributes.searchButtonsTextColor.default,
            searchButtonsFontSize:
                blockJSON.attributes.searchButtonsFontSize.default,
            searchButtonsFontWeight:
                blockJSON.attributes.searchButtonsFontWeight.default,
            searchButtonsLetterSpacing:
                blockJSON.attributes.searchButtonsLetterSpacing.default,
            searchButtonsLineHeight:
                blockJSON.attributes.searchButtonsLineHeight.default,
            searchButtonsTextShadowType:
                blockJSON.attributes.searchButtonsTextShadowType.default,
            searchButtonsTextShadowH:
                blockJSON.attributes.searchButtonsTextShadowH.default,
            searchButtonsTextShadowV:
                blockJSON.attributes.searchButtonsTextShadowV.default,
            searchButtonsTextShadowBlur:
                blockJSON.attributes.searchButtonsTextShadowBlur.default,
            searchButtonsTextShadowColor:
                blockJSON.attributes.searchButtonsTextShadowColor.default,
            searchButtonsIconVisibility:
                blockJSON.attributes.searchButtonsIconVisibility.default,
            searchButtonsIcon: blockJSON.attributes.searchButtonsIcon.default,
            searchButtonsIconColor:
                blockJSON.attributes.searchButtonsIconColor.default,
            searchButtonsIconPlacement:
                blockJSON.attributes.searchButtonsIconPlacement.default,
            searchButtonsIconShowOnHover:
                blockJSON.attributes.searchButtonsIconShowOnHover.default,
            searchButtonsSpacing:
                blockJSON.attributes.searchButtonsSpacing.default,
            searchButtonsBoxShadowType:
                blockJSON.attributes.searchButtonsBoxShadowType.default,
            searchButtonsBoxShadowH:
                blockJSON.attributes.searchButtonsBoxShadowH.default,
            searchButtonsBoxShadowV:
                blockJSON.attributes.searchButtonsBoxShadowV.default,
            searchButtonsBoxShadowBlur:
                blockJSON.attributes.searchButtonsBoxShadowBlur.default,
            searchButtonsBoxShadowSpread:
                blockJSON.attributes.searchButtonsBoxShadowSpread.default,
            searchButtonsBoxShadowColor:
                blockJSON.attributes.searchButtonsBoxShadowColor.default,
            searchButtonsBoxShadowPosition:
                blockJSON.attributes.searchButtonsBoxShadowPosition.default,
            searchButtonsAlign: blockJSON.attributes.searchButtonsAlign.default,
        });
    };
    const isDifferentFromDefault = () => {
        // If custom styles are disabled, no reset button needed
        if (searchButtonsVisibility === blockJSON.attributes.searchButtonsVisibility.default) {
            return false;
        }
        
        // If custom styles are enabled, check if any attribute differs from default
        return (
            searchButtonsBackgroundType !==
                blockJSON.attributes.searchButtonsBackgroundType.default ||
            searchButtonsBackgroundColor !==
                blockJSON.attributes.searchButtonsBackgroundColor.default ||
            searchButtonsGradientType !==
                blockJSON.attributes.searchButtonsGradientType.default ||
            searchButtonsGradientPrimary !==
                blockJSON.attributes.searchButtonsGradientPrimary.default ||
            searchButtonsGradientSecondary !==
                blockJSON.attributes.searchButtonsGradientSecondary.default ||
            searchButtonsBackgroundImage !==
                blockJSON.attributes.searchButtonsBackgroundImage.default ||
            searchButtonsBackgroundVideo !==
                blockJSON.attributes.searchButtonsBackgroundVideo.default ||
            searchButtonsBorder?.width !==
                blockJSON.attributes.searchButtonsBorder.default.width ||
            searchButtonsBorder?.style !==
                blockJSON.attributes.searchButtonsBorder.default.style ||
            searchButtonsBorder?.color !==
                blockJSON.attributes.searchButtonsBorder.default.color ||
            searchButtonsBorder?.side !==
                blockJSON.attributes.searchButtonsBorder.default.side ||
            searchButtonsBorder?.radius?.topLeft !==
                blockJSON.attributes.searchButtonsBorder.default.radius.topLeft ||
            searchButtonsBorder?.radius?.topRight !==
                blockJSON.attributes.searchButtonsBorder.default.radius.topRight ||
            searchButtonsBorder?.radius?.bottomLeft !==
                blockJSON.attributes.searchButtonsBorder.default.radius.bottomLeft ||
            searchButtonsBorder?.radius?.bottomRight !==
                blockJSON.attributes.searchButtonsBorder.default.radius.bottomRight ||
            searchButtonsFontStyles?.uppercase !==
                blockJSON.attributes.searchButtonsFontStyles.default.uppercase ||
            searchButtonsFontStyles?.italic !==
                blockJSON.attributes.searchButtonsFontStyles.default.italic ||
            searchButtonsFontStyles?.underline !==
                blockJSON.attributes.searchButtonsFontStyles.default.underline ||
            searchButtonsFontStyles?.capitalize !==
                blockJSON.attributes.searchButtonsFontStyles.default.capitalize ||
            searchButtonsFontStyles?.strikethrough !==
                blockJSON.attributes.searchButtonsFontStyles.default
                    .strikethrough ||
            searchButtonsTextAlign !==
                blockJSON.attributes.searchButtonsTextAlign.default ||
            searchButtonsTextColor !==
                blockJSON.attributes.searchButtonsTextColor.default ||
            searchButtonsFontSize !==
                blockJSON.attributes.searchButtonsFontSize.default ||
            searchButtonsFontWeight !==
                blockJSON.attributes.searchButtonsFontWeight.default ||
            searchButtonsLetterSpacing !==
                blockJSON.attributes.searchButtonsLetterSpacing.default ||
            searchButtonsLineHeight !==
                blockJSON.attributes.searchButtonsLineHeight.default ||
            searchButtonsTextShadowType !==
                blockJSON.attributes.searchButtonsTextShadowType.default ||
            searchButtonsTextShadowH !==
                blockJSON.attributes.searchButtonsTextShadowH.default ||
            searchButtonsTextShadowV !==
                blockJSON.attributes.searchButtonsTextShadowV.default ||
            searchButtonsTextShadowBlur !==
                blockJSON.attributes.searchButtonsTextShadowBlur.default ||
            searchButtonsTextShadowColor !==
                blockJSON.attributes.searchButtonsTextShadowColor.default ||
            searchButtonsIconVisibility !==
                blockJSON.attributes.searchButtonsIconVisibility.default ||
            JSON.stringify(searchButtonsIcon) !== JSON.stringify(blockJSON.attributes.searchButtonsIcon.default) ||
            searchButtonsIconColor !==
                blockJSON.attributes.searchButtonsIconColor.default ||
            searchButtonsIconPlacement !==
                blockJSON.attributes.searchButtonsIconPlacement.default ||
            searchButtonsIconShowOnHover !==
                blockJSON.attributes.searchButtonsIconShowOnHover.default ||
            (searchButtonsSpacing?.margin &&
                (searchButtonsSpacing.margin.top !== undefined &&
                    searchButtonsSpacing.margin.top !==
                        blockJSON.attributes.searchButtonsSpacing.default.margin
                            .top ||
                searchButtonsSpacing.margin.right !== undefined &&
                    searchButtonsSpacing.margin.right !==
                        blockJSON.attributes.searchButtonsSpacing.default.margin
                            .right ||
                searchButtonsSpacing.margin.bottom !== undefined &&
                    searchButtonsSpacing.margin.bottom !==
                        blockJSON.attributes.searchButtonsSpacing.default.margin
                            .bottom ||
                searchButtonsSpacing.margin.left !== undefined &&
                    searchButtonsSpacing.margin.left !==
                        blockJSON.attributes.searchButtonsSpacing.default.margin
                            .left)) ||
            (searchButtonsSpacing?.padding &&
                (searchButtonsSpacing.padding.top !== undefined &&
                    searchButtonsSpacing.padding.top !==
                        blockJSON.attributes.searchButtonsSpacing.default.padding
                            .top ||
                searchButtonsSpacing.padding.right !== undefined &&
                    searchButtonsSpacing.padding.right !==
                        blockJSON.attributes.searchButtonsSpacing.default.padding
                            .right ||
                searchButtonsSpacing.padding.bottom !== undefined &&
                    searchButtonsSpacing.padding.bottom !==
                        blockJSON.attributes.searchButtonsSpacing.default.padding
                            .bottom ||
                searchButtonsSpacing.padding.left !== undefined &&
                    searchButtonsSpacing.padding.left !==
                        blockJSON.attributes.searchButtonsSpacing.default.padding
                            .left)) ||
            searchButtonsBoxShadowType !==
                blockJSON.attributes.searchButtonsBoxShadowType.default ||
            searchButtonsBoxShadowH !==
                blockJSON.attributes.searchButtonsBoxShadowH.default ||
            searchButtonsBoxShadowV !==
                blockJSON.attributes.searchButtonsBoxShadowV.default ||
            searchButtonsBoxShadowBlur !==
                blockJSON.attributes.searchButtonsBoxShadowBlur.default ||
            searchButtonsBoxShadowSpread !==
                blockJSON.attributes.searchButtonsBoxShadowSpread.default ||
            searchButtonsBoxShadowColor !==
                blockJSON.attributes.searchButtonsBoxShadowColor.default ||
            searchButtonsBoxShadowPosition !==
                blockJSON.attributes.searchButtonsBoxShadowPosition.default ||
            searchButtonsAlign !==
                blockJSON.attributes.searchButtonsAlign.default
        );
    };
    return (
        <PanelBody
            title={__('Search Buttons', 'divi-ajax-filter')}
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
                        checked={searchButtonsVisibility}
                        onChange={onChangeToggleControl(
                            'searchButtonsVisibility'
                        )}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {searchButtonsVisibility && (
                <>
                    <PanelBody
                        title={__('Button Background', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Background
                            backgroundColor={searchButtonsBackgroundColor}
                            setBackgroundColor={setSearchButtonsBackgroundColor}
                            getGradientCSS={getSearchButtonsGradientCSS()}
                            gradientType={searchButtonsGradientType}
                            setGradientType={setSearchButtonsGradientType}
                            gradientPrimary={searchButtonsGradientPrimary}
                            setPrimaryColor={setSearchButtonsGradientPrimary}
                            gradientSecondary={searchButtonsGradientSecondary}
                            setSecondaryColor={
                                setSearchButtonsGradientSecondary
                            }
                            setBackgroundImage={setSearchButtonsBackgroundImage}
                            backgroundImage={searchButtonsBackgroundImage}
                            removebackgroundImage={
                                removeSearchButtonsBackgroundImage
                            }
                            setBackgroundVideo={setSearchButtonsBackgroundVideo}
                            backgroundVideo={searchButtonsBackgroundVideo}
                            removeBackgroundVideo={
                                removeSearchButtonsBackgroundVideo
                            }
                            backgroundType={searchButtonsBackgroundType}
                            setBackgroundType={setSearchButtonsBackgroundType}
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Border', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Border
                            value={searchButtonsBorder}
                            onChange={(newVal) =>
                                setAttributes({
                                    searchButtonsBorder: newVal || {},
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Text', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Font
                            fontStyles={searchButtonsFontStyles}
                            toggleStyle={toggleSearchButtonsFontStyles}
                            fontTextAlign={searchButtonsTextAlign}
                            onTextAlignChange={(val) =>
                                setAttributes({ searchButtonsTextAlign: val })
                            }
                            textColor={searchButtonsTextColor}
                            onTextColorChange={(val) =>
                                setAttributes({ searchButtonsTextColor: val })
                            }
                            fontSize={searchButtonsFontSize}
                            onFontSizeChange={(val) =>
                                setAttributes({ searchButtonsFontSize: val })
                            }
                            fontWeight={searchButtonsFontWeight}
                            onFontWeightChange={(val) =>
                                setAttributes({ searchButtonsFontWeight: val })
                            }
                            letterSpacing={searchButtonsLetterSpacing}
                            onLetterSpacingChange={(val) =>
                                setAttributes({
                                    searchButtonsLetterSpacing: val,
                                })
                            }
                            lineHeight={searchButtonsLineHeight}
                            onLineHeightChange={(val) =>
                                setAttributes({ searchButtonsLineHeight: val })
                            }
                            textShadowType={searchButtonsTextShadowType}
                            onTextShadowTypeChange={(val) =>
                                setAttributes({
                                    searchButtonsTextShadowType: val,
                                })
                            }
                            textShadowH={searchButtonsTextShadowH}
                            onTextShadowHChange={(val) =>
                                setAttributes({ searchButtonsTextShadowH: val })
                            }
                            textShadowV={searchButtonsTextShadowV}
                            onTextShadowVChange={(val) =>
                                setAttributes({ searchButtonsTextShadowV: val })
                            }
                            textShadowBlur={searchButtonsTextShadowBlur}
                            onTextShadowBlurChange={(val) =>
                                setAttributes({
                                    searchButtonsTextShadowBlur: val,
                                })
                            }
                            textShadowColor={searchButtonsTextShadowColor}
                            onTextShadowColorChange={(val) =>
                                setAttributes({
                                    searchButtonsTextShadowColor: val,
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
                            iconVisibility={searchButtonsIconVisibility}
                            iconVisibilityAttribute='searchButtonsIconVisibility'
                            buttonIcon={searchButtonsIcon}
                            setButtonIcon={(val) =>
                                setAttributes({ searchButtonsIcon: val })
                            }
                            buttonIconColor={searchButtonsIconColor}
                            setButtonIconColor={(val) =>
                                setAttributes({ searchButtonsIconColor: val })
                            }
                            buttonIconPlacement={searchButtonsIconPlacement}
                            setButtonIconPlacement={(val) =>
                                setAttributes({
                                    searchButtonsIconPlacement: val,
                                })
                            }
                            buttonIconShowOnHover={searchButtonsIconShowOnHover}
                            buttonIconShowOnHoverAttribute='searchButtonsIconShowOnHover'
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Spacing', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Spacing
                            value={searchButtonsSpacing}
                            onChange={(newSpacing) =>
                                setAttributes({
                                    searchButtonsSpacing: newSpacing,
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Box Shadow', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <BoxShadow
                            shadowType={searchButtonsBoxShadowType}
                            setShadowType={(val) =>
                                setAttributes({
                                    searchButtonsBoxShadowType: val,
                                })
                            }
                            shadowH={searchButtonsBoxShadowH}
                            setShadowH={(val) =>
                                setAttributes({ searchButtonsBoxShadowH: val })
                            }
                            shadowV={searchButtonsBoxShadowV}
                            setShadowV={(val) =>
                                setAttributes({ searchButtonsBoxShadowV: val })
                            }
                            shadowBlur={searchButtonsBoxShadowBlur}
                            setShadowBlur={(val) =>
                                setAttributes({
                                    searchButtonsBoxShadowBlur: val,
                                })
                            }
                            shadowSpread={searchButtonsBoxShadowSpread}
                            setShadowSpread={(val) =>
                                setAttributes({
                                    searchButtonsBoxShadowSpread: val,
                                })
                            }
                            shadowColor={searchButtonsBoxShadowColor}
                            setShadowColor={(val) =>
                                setAttributes({
                                    searchButtonsBoxShadowColor: val,
                                })
                            }
                            shadowPosition={searchButtonsBoxShadowPosition}
                            setShadowPosition={(val) =>
                                setAttributes({
                                    searchButtonsBoxShadowPosition: val,
                                })
                            }
                        />
                    </PanelBody>

                    <TextAlignment
                        label={__('Button Alignment', 'divi-ajax-filter')}
                        value={searchButtonsAlign}
                        onChange={(val) =>
                            setAttributes({ searchButtonsAlign: val })
                        }
                        showJustify={false}
                        style={{ marginTop: '15px' }}
                    />
                </>
            )}
        </PanelBody>
    );
}
