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

export default function FilterParametersSetting({
    attributes,
    setAttributes,
    onChangeToggleControl,
}) {
    const {
        filterParamButtonsVisibility,
        filterParamButtonsBackgroundType,
        filterParamButtonsBackgroundColor,
        filterParamButtonsGradientPrimary,
        filterParamButtonsGradientSecondary,
        filterParamButtonsGradientType,
        filterParamButtonsBackgroundImage,
        filterParamButtonsBackgroundVideo,
        filterParamButtonsBorder,
        filterParamButtonsFontStyles,
        filterParamButtonsTextAlign,
        filterParamButtonsTextColor,
        filterParamButtonsFontSize,
        filterParamButtonsFontWeight,
        filterParamButtonsLetterSpacing,
        filterParamButtonsLineHeight,
        filterParamButtonsTextShadowType,
        filterParamButtonsTextShadowH,
        filterParamButtonsTextShadowV,
        filterParamButtonsTextShadowBlur,
        filterParamButtonsTextShadowColor,
        filterParamButtonsIconVisibility,
        filterParamButtonsIcon,
        filterParamButtonsIconColor,
        filterParamButtonsIconPlacement,
        filterParamButtonsIconShowOnHover,
        filterParamButtonsSpacing,
        filterParamButtonsBoxShadowType,
        filterParamButtonsBoxShadowH,
        filterParamButtonsBoxShadowV,
        filterParamButtonsBoxShadowBlur,
        filterParamButtonsBoxShadowSpread,
        filterParamButtonsBoxShadowColor,
        filterParamButtonsBoxShadowPosition,
        filterParamButtonsAlign,
    } = attributes;

    const setFilterParamButtonsBackgroundType = (type) =>
        setAttributes({ filterParamButtonsBackgroundType: type });

    const setFilterParametersButtonsBackgroundColor = (color) => {
        setAttributes({ filterParamButtonsBackgroundColor: color });
    };

    const getFilterParametersButtonsGradientCSS = () => {
        switch (filterParamButtonsGradientType) {
            case 'linear':
                return `linear-gradient(to right, ${filterParamButtonsGradientPrimary}, ${filterParamButtonsGradientSecondary})`;
            case 'radial':
                return `radial-gradient(circle, ${filterParamButtonsGradientPrimary}, ${filterParamButtonsGradientSecondary})`;
            case 'elliptical':
                return `radial-gradient(ellipse at center, ${filterParamButtonsGradientPrimary}, ${filterParamButtonsGradientSecondary})`;
            case 'conic':
                return `conic-gradient(from 180deg at center, ${filterParamButtonsGradientPrimary}, ${filterParamButtonsGradientSecondary})`;
            default:
                return '';
        }
    };

    const setFilterParametersButtonsGradientType = (type) => {
        setAttributes({ filterParamButtonsGradientType: type });
    };

    const setFilterParametersButtonsGradientPrimary = (color) => {
        setAttributes({ filterParamButtonsGradientPrimary: color });
    };

    const setFilterParametersButtonsGradientSecondary = (color) => {
        setAttributes({ filterParamButtonsGradientSecondary: color });
    };

    const setFilterParametersButtonsBackgroundImage = (media) => {
        if (media && media.url) {
            setAttributes({ filterParamButtonsBackgroundImage: media.url });
        }
    };

    const removeFilterParametersButtonsBackgroundImage = () => {
        setAttributes({ filterParamButtonsBackgroundImage: '' });
    };

    const setFilterParametersButtonsBackgroundVideo = (media) => {
        if (media?.url) {
            setAttributes({ filterParamButtonsBackgroundVideo: media.url });
        }
    };

    const removeFilterParametersButtonsBackgroundVideo = () => {
        setAttributes({ filterParamButtonsBackgroundVideo: '' });
    };

    const toggleFilterParametersButtonsFontStyles = (key) => {
        let newStyles = {
            ...filterParamButtonsFontStyles,
            [key]: !filterParamButtonsFontStyles?.[key],
        };
        if (key === 'uppercase' && newStyles.uppercase) {
            newStyles.capitalize = false;
        }
        if (key === 'capitalize' && newStyles.capitalize) {
            newStyles.uppercase = false;
        }
        setAttributes({
            filterParamButtonsFontStyles: newStyles,
        });
    };

    const resetSettings = () => {
        setAttributes({
            filterParamButtonsVisibility:
                blockJSON.attributes.filterParamButtonsVisibility.default,
            filterParamButtonsBackgroundType:
                blockJSON.attributes.filterParamButtonsBackgroundType.default,
            filterParamButtonsBackgroundColor:
                blockJSON.attributes.filterParamButtonsBackgroundColor.default,
            filterParamButtonsGradientPrimary:
                blockJSON.attributes.filterParamButtonsGradientPrimary.default,
            filterParamButtonsGradientSecondary:
                blockJSON.attributes.filterParamButtonsGradientSecondary
                    .default,
            filterParamButtonsGradientType:
                blockJSON.attributes.filterParamButtonsGradientType.default,
            filterParamButtonsBackgroundImage:
                blockJSON.attributes.filterParamButtonsBackgroundImage.default,
            filterParamButtonsBackgroundVideo:
                blockJSON.attributes.filterParamButtonsBackgroundVideo.default,
            filterParamButtonsBorder:
                blockJSON.attributes.filterParamButtonsBorder.default,
            filterParamButtonsFontStyles:
                blockJSON.attributes.filterParamButtonsFontStyles.default,
            filterParamButtonsTextAlign:
                blockJSON.attributes.filterParamButtonsTextAlign.default,
            filterParamButtonsTextColor:
                blockJSON.attributes.filterParamButtonsTextColor.default,
            filterParamButtonsFontSize:
                blockJSON.attributes.filterParamButtonsFontSize.default,
            filterParamButtonsFontWeight:
                blockJSON.attributes.filterParamButtonsFontWeight.default,
            filterParamButtonsLetterSpacing:
                blockJSON.attributes.filterParamButtonsLetterSpacing.default,
            filterParamButtonsLineHeight:
                blockJSON.attributes.filterParamButtonsLineHeight.default,
            filterParamButtonsTextShadowType:
                blockJSON.attributes.filterParamButtonsTextShadowType.default,
            filterParamButtonsTextShadowH:
                blockJSON.attributes.filterParamButtonsTextShadowH.default,
            filterParamButtonsTextShadowV:
                blockJSON.attributes.filterParamButtonsTextShadowV.default,
            filterParamButtonsTextShadowBlur:
                blockJSON.attributes.filterParamButtonsTextShadowBlur.default,
            filterParamButtonsTextShadowColor:
                blockJSON.attributes.filterParamButtonsTextShadowColor.default,
            filterParamButtonsIconVisibility:
                blockJSON.attributes.filterParamButtonsIconVisibility.default,
            filterParamButtonsIcon:
                blockJSON.attributes.filterParamButtonsIcon.default,
            filterParamButtonsIconColor:
                blockJSON.attributes.filterParamButtonsIconColor.default,
            filterParamButtonsIconPlacement:
                blockJSON.attributes.filterParamButtonsIconPlacement.default,
            filterParamButtonsIconShowOnHover:
                blockJSON.attributes.filterParamButtonsIconShowOnHover.default,
            filterParamButtonsSpacing:
                blockJSON.attributes.filterParamButtonsSpacing.default,
            filterParamButtonsBoxShadowType:
                blockJSON.attributes.filterParamButtonsBoxShadowType.default,
            filterParamButtonsBoxShadowH:
                blockJSON.attributes.filterParamButtonsBoxShadowH.default,
            filterParamButtonsBoxShadowV:
                blockJSON.attributes.filterParamButtonsBoxShadowV.default,
            filterParamButtonsBoxShadowBlur:
                blockJSON.attributes.filterParamButtonsBoxShadowBlur.default,
            filterParamButtonsBoxShadowSpread:
                blockJSON.attributes.filterParamButtonsBoxShadowSpread.default,
            filterParamButtonsBoxShadowColor:
                blockJSON.attributes.filterParamButtonsBoxShadowColor.default,
            filterParamButtonsBoxShadowPosition:
                blockJSON.attributes.filterParamButtonsBoxShadowPosition
                    .default,
            filterParamButtonsAlign:
                blockJSON.attributes.filterParamButtonsAlign.default,
        });
    };

    const isDifferentFromDefault = () => {
        // If custom styles are disabled, no reset button needed
        if (filterParamButtonsVisibility === blockJSON.attributes.filterParamButtonsVisibility.default) {
            return false;
        }
        
        // If custom styles are enabled, check if any attribute differs from default
        return (
            filterParamButtonsBackgroundType !==
                blockJSON.attributes.filterParamButtonsBackgroundType.default ||
            filterParamButtonsBackgroundColor !==
                blockJSON.attributes.filterParamButtonsBackgroundColor.default ||
            filterParamButtonsGradientType !==
                blockJSON.attributes.filterParamButtonsGradientType.default ||
            filterParamButtonsGradientPrimary !==
                blockJSON.attributes.filterParamButtonsGradientPrimary.default ||
            filterParamButtonsGradientSecondary !==
                blockJSON.attributes.filterParamButtonsGradientSecondary
                    .default ||
            filterParamButtonsBackgroundImage !==
                blockJSON.attributes.filterParamButtonsBackgroundImage.default ||
            filterParamButtonsBackgroundVideo !==
                blockJSON.attributes.filterParamButtonsBackgroundVideo.default ||
            filterParamButtonsBorder?.width !==
                blockJSON.attributes.filterParamButtonsBorder.default.width ||
            filterParamButtonsBorder?.style !==
                blockJSON.attributes.filterParamButtonsBorder.default.style ||
            filterParamButtonsBorder?.color !==
                blockJSON.attributes.filterParamButtonsBorder.default.color ||
            filterParamButtonsBorder?.side !==
                blockJSON.attributes.filterParamButtonsBorder.default.side ||
            filterParamButtonsBorder?.radius?.topLeft !==
                blockJSON.attributes.filterParamButtonsBorder.default.radius.topLeft ||
            filterParamButtonsBorder?.radius?.topRight !==
                blockJSON.attributes.filterParamButtonsBorder.default.radius.topRight ||
            filterParamButtonsBorder?.radius?.bottomLeft !==
                blockJSON.attributes.filterParamButtonsBorder.default.radius.bottomLeft ||
            filterParamButtonsBorder?.radius?.bottomRight !==
                blockJSON.attributes.filterParamButtonsBorder.default.radius.bottomRight ||
            filterParamButtonsFontStyles?.uppercase !==
                blockJSON.attributes.filterParamButtonsFontStyles.default
                    .uppercase ||
            filterParamButtonsFontStyles?.italic !==
                blockJSON.attributes.filterParamButtonsFontStyles.default.italic ||
            filterParamButtonsFontStyles?.underline !==
                blockJSON.attributes.filterParamButtonsFontStyles.default
                    .underline ||
            filterParamButtonsFontStyles?.capitalize !==
                blockJSON.attributes.filterParamButtonsFontStyles.default
                    .capitalize ||
            filterParamButtonsFontStyles?.strikethrough !==
                blockJSON.attributes.filterParamButtonsFontStyles.default
                    .strikethrough ||
            filterParamButtonsTextAlign !==
                blockJSON.attributes.filterParamButtonsTextAlign.default ||
            filterParamButtonsTextColor !==
                blockJSON.attributes.filterParamButtonsTextColor.default ||
            filterParamButtonsFontSize !==
                blockJSON.attributes.filterParamButtonsFontSize.default ||
            filterParamButtonsFontWeight !==
                blockJSON.attributes.filterParamButtonsFontWeight.default ||
            filterParamButtonsLetterSpacing !==
                blockJSON.attributes.filterParamButtonsLetterSpacing.default ||
            filterParamButtonsLineHeight !==
                blockJSON.attributes.filterParamButtonsLineHeight.default ||
            filterParamButtonsTextShadowType !==
                blockJSON.attributes.filterParamButtonsTextShadowType.default ||
            filterParamButtonsTextShadowH !==
                blockJSON.attributes.filterParamButtonsTextShadowH.default ||
            filterParamButtonsTextShadowV !==
                blockJSON.attributes.filterParamButtonsTextShadowV.default ||
            filterParamButtonsTextShadowBlur !==
                blockJSON.attributes.filterParamButtonsTextShadowBlur.default ||
            filterParamButtonsTextShadowColor !==
                blockJSON.attributes.filterParamButtonsTextShadowColor.default ||
            filterParamButtonsIconVisibility !==
                blockJSON.attributes.filterParamButtonsIconVisibility.default ||
            JSON.stringify(filterParamButtonsIcon) !== JSON.stringify(blockJSON.attributes.filterParamButtonsIcon.default) ||
            filterParamButtonsIconColor !==
                blockJSON.attributes.filterParamButtonsIconColor.default ||
            filterParamButtonsIconPlacement !==
                blockJSON.attributes.filterParamButtonsIconPlacement.default ||
            filterParamButtonsIconShowOnHover !==
                blockJSON.attributes.filterParamButtonsIconShowOnHover.default ||
            (filterParamButtonsSpacing?.margin &&
                (filterParamButtonsSpacing.margin.top !== undefined &&
                    filterParamButtonsSpacing.margin.top !==
                        blockJSON.attributes.filterParamButtonsSpacing.default
                            .margin.top ||
                filterParamButtonsSpacing.margin.right !== undefined &&
                    filterParamButtonsSpacing.margin.right !==
                        blockJSON.attributes.filterParamButtonsSpacing.default
                            .margin.right ||
                filterParamButtonsSpacing.margin.bottom !== undefined &&
                    filterParamButtonsSpacing.margin.bottom !==
                        blockJSON.attributes.filterParamButtonsSpacing.default
                            .margin.bottom ||
                filterParamButtonsSpacing.margin.left !== undefined &&
                    filterParamButtonsSpacing.margin.left !==
                        blockJSON.attributes.filterParamButtonsSpacing.default
                            .margin.left)) ||
            (filterParamButtonsSpacing?.padding &&
                (filterParamButtonsSpacing.padding.top !== undefined &&
                    filterParamButtonsSpacing.padding.top !==
                        blockJSON.attributes.filterParamButtonsSpacing.default
                            .padding.top ||
                filterParamButtonsSpacing.padding.right !== undefined &&
                    filterParamButtonsSpacing.padding.right !==
                        blockJSON.attributes.filterParamButtonsSpacing.default
                            .padding.right ||
                filterParamButtonsSpacing.padding.bottom !== undefined &&
                    filterParamButtonsSpacing.padding.bottom !==
                        blockJSON.attributes.filterParamButtonsSpacing.default
                            .padding.bottom ||
                filterParamButtonsSpacing.padding.left !== undefined &&
                    filterParamButtonsSpacing.padding.left !==
                        blockJSON.attributes.filterParamButtonsSpacing.default
                            .padding.left)) ||
            filterParamButtonsBoxShadowType !==
                blockJSON.attributes.filterParamButtonsBoxShadowType.default ||
            filterParamButtonsBoxShadowH !==
                blockJSON.attributes.filterParamButtonsBoxShadowH.default ||
            filterParamButtonsBoxShadowV !==
                blockJSON.attributes.filterParamButtonsBoxShadowV.default ||
            filterParamButtonsBoxShadowBlur !==
                blockJSON.attributes.filterParamButtonsBoxShadowBlur.default ||
            filterParamButtonsBoxShadowSpread !==
                blockJSON.attributes.filterParamButtonsBoxShadowSpread.default ||
            filterParamButtonsBoxShadowColor !==
                blockJSON.attributes.filterParamButtonsBoxShadowColor.default ||
            filterParamButtonsBoxShadowPosition !==
                blockJSON.attributes.filterParamButtonsBoxShadowPosition.default ||
            filterParamButtonsAlign !==
                blockJSON.attributes.filterParamButtonsAlign.default
        );
    };
    return (
        <PanelBody
            title={__('Filter Parameters', 'divi-ajax-filter')}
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
                        checked={filterParamButtonsVisibility}
                        onChange={onChangeToggleControl(
                            'filterParamButtonsVisibility'
                        )}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {filterParamButtonsVisibility && (
                <>
                    <PanelBody
                        title={__('Button Background', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Background
                            backgroundColor={filterParamButtonsBackgroundColor}
                            setBackgroundColor={
                                setFilterParametersButtonsBackgroundColor
                            }
                            getGradientCSS={getFilterParametersButtonsGradientCSS()}
                            gradientType={filterParamButtonsGradientType}
                            setGradientType={
                                setFilterParametersButtonsGradientType
                            }
                            gradientPrimary={filterParamButtonsGradientPrimary}
                            setPrimaryColor={
                                setFilterParametersButtonsGradientPrimary
                            }
                            gradientSecondary={
                                filterParamButtonsGradientSecondary
                            }
                            setSecondaryColor={
                                setFilterParametersButtonsGradientSecondary
                            }
                            setBackgroundImage={
                                setFilterParametersButtonsBackgroundImage
                            }
                            backgroundImage={filterParamButtonsBackgroundImage}
                            removebackgroundImage={
                                removeFilterParametersButtonsBackgroundImage
                            }
                            setBackgroundVideo={
                                setFilterParametersButtonsBackgroundVideo
                            }
                            backgroundVideo={filterParamButtonsBackgroundVideo}
                            removeBackgroundVideo={
                                removeFilterParametersButtonsBackgroundVideo
                            }
                            backgroundType={filterParamButtonsBackgroundType}
                            setBackgroundType={
                                setFilterParamButtonsBackgroundType
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Border', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Border
                            value={filterParamButtonsBorder}
                            onChange={(newVal) =>
                                setAttributes({
                                    filterParamButtonsBorder: newVal || {},
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Text', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Font
                            fontStyles={filterParamButtonsFontStyles}
                            toggleStyle={
                                toggleFilterParametersButtonsFontStyles
                            }
                            fontTextAlign={filterParamButtonsTextAlign}
                            onTextAlignChange={(val) =>
                                setAttributes({
                                    filterParamButtonsTextAlign: val,
                                })
                            }
                            textColor={filterParamButtonsTextColor}
                            onTextColorChange={(val) =>
                                setAttributes({
                                    filterParamButtonsTextColor: val,
                                })
                            }
                            fontSize={filterParamButtonsFontSize}
                            onFontSizeChange={(val) =>
                                setAttributes({
                                    filterParamButtonsFontSize: val,
                                })
                            }
                            fontWeight={filterParamButtonsFontWeight}
                            onFontWeightChange={(val) =>
                                setAttributes({
                                    filterParamButtonsFontWeight: val,
                                })
                            }
                            letterSpacing={filterParamButtonsLetterSpacing}
                            onLetterSpacingChange={(val) =>
                                setAttributes({
                                    filterParamButtonsLetterSpacing: val,
                                })
                            }
                            lineHeight={filterParamButtonsLineHeight}
                            onLineHeightChange={(val) =>
                                setAttributes({
                                    filterParamButtonsLineHeight: val,
                                })
                            }
                            textShadowType={filterParamButtonsTextShadowType}
                            onTextShadowTypeChange={(val) =>
                                setAttributes({
                                    filterParamButtonsTextShadowType: val,
                                })
                            }
                            textShadowH={filterParamButtonsTextShadowH}
                            onTextShadowHChange={(val) =>
                                setAttributes({
                                    filterParamButtonsTextShadowH: val,
                                })
                            }
                            textShadowV={filterParamButtonsTextShadowV}
                            onTextShadowVChange={(val) =>
                                setAttributes({
                                    filterParamButtonsTextShadowV: val,
                                })
                            }
                            textShadowBlur={filterParamButtonsTextShadowBlur}
                            onTextShadowBlurChange={(val) =>
                                setAttributes({
                                    filterParamButtonsTextShadowBlur: val,
                                })
                            }
                            textShadowColor={filterParamButtonsTextShadowColor}
                            onTextShadowColorChange={(val) =>
                                setAttributes({
                                    filterParamButtonsTextShadowColor: val,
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
                            iconVisibility={filterParamButtonsIconVisibility}
                            iconVisibilityAttribute='filterParamButtonsIconVisibility'
                            buttonIcon={filterParamButtonsIcon}
                            setButtonIcon={(val) =>
                                setAttributes({ filterParamButtonsIcon: val })
                            }
                            buttonIconColor={filterParamButtonsIconColor}
                            setButtonIconColor={(val) =>
                                setAttributes({
                                    filterParamButtonsIconColor: val,
                                })
                            }
                            buttonIconPlacement={
                                filterParamButtonsIconPlacement
                            }
                            setButtonIconPlacement={(val) =>
                                setAttributes({
                                    filterParamButtonsIconPlacement: val,
                                })
                            }
                            buttonIconShowOnHover={
                                filterParamButtonsIconShowOnHover
                            }
                            buttonIconShowOnHoverAttribute='filterParamButtonsIconShowOnHover'
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Spacing', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Spacing
                            value={filterParamButtonsSpacing}
                            onChange={(newSpacing) =>
                                setAttributes({
                                    filterParamButtonsSpacing: newSpacing,
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Box Shadow', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <BoxShadow
                            shadowType={filterParamButtonsBoxShadowType}
                            setShadowType={(val) =>
                                setAttributes({
                                    filterParamButtonsBoxShadowType: val,
                                })
                            }
                            shadowH={filterParamButtonsBoxShadowH}
                            setShadowH={(val) =>
                                setAttributes({
                                    filterParamButtonsBoxShadowH: val,
                                })
                            }
                            shadowV={filterParamButtonsBoxShadowV}
                            setShadowV={(val) =>
                                setAttributes({
                                    filterParamButtonsBoxShadowV: val,
                                })
                            }
                            shadowBlur={filterParamButtonsBoxShadowBlur}
                            setShadowBlur={(val) =>
                                setAttributes({
                                    filterParamButtonsBoxShadowBlur: val,
                                })
                            }
                            shadowSpread={filterParamButtonsBoxShadowSpread}
                            setShadowSpread={(val) =>
                                setAttributes({
                                    filterParamButtonsBoxShadowSpread: val,
                                })
                            }
                            shadowColor={filterParamButtonsBoxShadowColor}
                            setShadowColor={(val) =>
                                setAttributes({
                                    filterParamButtonsBoxShadowColor: val,
                                })
                            }
                            shadowPosition={filterParamButtonsBoxShadowPosition}
                            setShadowPosition={(val) =>
                                setAttributes({
                                    filterParamButtonsBoxShadowPosition: val,
                                })
                            }
                        />
                    </PanelBody>

                    <TextAlignment
                        label={__('Button Alignment', 'divi-ajax-filter')}
                        value={filterParamButtonsAlign}
                        onChange={(val) =>
                            setAttributes({ filterParamButtonsAlign: val })
                        }
                        showJustify={false}
                        style={{ marginTop: '15px' }}
                    />
                </>
            )}
        </PanelBody>
    );
}
