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
export default function ButtonLoopTemplateSetting({ attributes, setAttributes, onChangeToggleControl }) {

    const { buttonLoopTemplateBackgroundType, buttonLoopTemplateVisibility, buttonLoopTemplateBackgroundColor, buttonLoopTemplateGradientPrimary, buttonLoopTemplateGradientSecondary, buttonLoopTemplateGradientType, buttonLoopTemplateBackgroundImage, buttonLoopTemplateBackgroundVideo, buttonLoopTemplateBorder, buttonLoopTemplateFontStyles, buttonLoopTemplateTextAlign, buttonLoopTemplateTextColor, buttonLoopTemplateFontSize, buttonLoopTemplateFontWeight, buttonLoopTemplateLetterSpacing, buttonLoopTemplateLineHeight, buttonLoopTemplateTextShadowType, buttonLoopTemplateTextShadowH, buttonLoopTemplateTextShadowV, buttonLoopTemplateTextShadowBlur, buttonLoopTemplateTextShadowColor, buttonLoopTemplateIconVisibility, buttonLoopTemplateIcon, buttonLoopTemplateIconColor, buttonLoopTemplateIconPlacement, buttonLoopTemplateIconShowOnHover, buttonLoopTemplateSpacing, buttonLoopTemplateBoxShadowType, buttonLoopTemplateBoxShadowH, buttonLoopTemplateBoxShadowV, buttonLoopTemplateBoxShadowBlur, buttonLoopTemplateBoxShadowSpread, buttonLoopTemplateBoxShadowColor, buttonLoopTemplateBoxShadowPosition, buttonLoopTemplateAlign } = attributes;

    const setButtonLoopTemplateBackgroundColor = (color) => {
		setAttributes({ buttonLoopTemplateBackgroundColor: color });
	};

    const getButtonLoopTemplateGradientCSS = () => {
		switch (buttonLoopTemplateGradientType) {
			case 'linear':
				return `linear-gradient(to right, ${buttonLoopTemplateGradientPrimary}, ${buttonLoopTemplateGradientSecondary})`;
			case 'radial':
				return `radial-gradient(circle, ${buttonLoopTemplateGradientPrimary}, ${buttonLoopTemplateGradientSecondary})`;
			case 'elliptical':
				return `radial-gradient(ellipse at center, ${buttonLoopTemplateGradientPrimary}, ${buttonLoopTemplateGradientSecondary})`;
			case 'conic':
				return `conic-gradient(from 180deg at center, ${buttonLoopTemplateGradientPrimary}, ${buttonLoopTemplateGradientSecondary})`;
			default:
				return '';
		}
	};

    const setButtonLoopTemplateGradientType = (type) => {
		setAttributes({ buttonLoopTemplateGradientType: type });
	};

    const setButtonLoopTemplateGradientPrimary = (color) => {
		setAttributes({ buttonLoopTemplateGradientPrimary: color });
	};

	const setButtonLoopTemplateGradientSecondary = (color) => {
		setAttributes({ buttonLoopTemplateGradientSecondary: color });
	};

    const setButtonLoopTemplateBackgroundImage = (media) => {
		if (media && media.url) {
			setAttributes({ buttonLoopTemplateBackgroundImage: media.url });
		}
	};

    const removeButtonLoopTemplateBackgroundImage = () => {
		setAttributes({ buttonLoopTemplateBackgroundImage: '' });
	};

    const setButtonLoopTemplateBackgroundVideo = (media) => {
		if (media?.url) {
			setAttributes({ buttonLoopTemplateBackgroundVideo: media.url });
		}
	};

	const removeButtonLoopTemplateBackgroundVideo = () => {
		setAttributes({ buttonLoopTemplateBackgroundVideo: '' });
	};

    const toggleButtonLoopTemplateFontStyles = (key) => {
        setAttributes({
            buttonLoopTemplateFontStyles: {
                ...buttonLoopTemplateFontStyles,
                [key]: !buttonLoopTemplateFontStyles?.[key],
            },
        });
    };

    const setButtonLoopTemplateBackgroundType = (type) => setAttributes({ buttonLoopTemplateBackgroundType: type });

    const isDifferentFromDefault = () => {
        return (
            buttonLoopTemplateBackgroundType !==
                blockJSON.attributes.buttonLoopTemplateBackgroundType.default ||
            buttonLoopTemplateVisibility !==
                blockJSON.attributes.buttonLoopTemplateVisibility.default ||
            buttonLoopTemplateBackgroundColor !==
                blockJSON.attributes.buttonLoopTemplateBackgroundColor
                    .default ||
            buttonLoopTemplateGradientType !==
                blockJSON.attributes.buttonLoopTemplateGradientType.default ||
            buttonLoopTemplateGradientPrimary !==
                blockJSON.attributes.buttonLoopTemplateGradientPrimary
                    .default ||
            buttonLoopTemplateGradientSecondary !==
                blockJSON.attributes.buttonLoopTemplateGradientSecondary
                    .default ||
            buttonLoopTemplateBackgroundImage !==
                blockJSON.attributes.buttonLoopTemplateBackgroundImage
                    .default ||
            buttonLoopTemplateBackgroundVideo !==
                blockJSON.attributes.buttonLoopTemplateBackgroundVideo
                    .default ||
            buttonLoopTemplateBorder?.width !==
                blockJSON.attributes.buttonLoopTemplateBorder.default.width ||
            buttonLoopTemplateBorder?.style !==
                blockJSON.attributes.buttonLoopTemplateBorder.default.style ||
            buttonLoopTemplateBorder?.color !==
                blockJSON.attributes.buttonLoopTemplateBorder.default.color ||
            buttonLoopTemplateBorder?.side !==
                blockJSON.attributes.buttonLoopTemplateBorder.default.side ||
            buttonLoopTemplateBorder?.radius?.topLeft !==
                blockJSON.attributes.buttonLoopTemplateBorder.default.radius.topLeft ||
            buttonLoopTemplateBorder?.radius?.topRight !==
                blockJSON.attributes.buttonLoopTemplateBorder.default.radius.topRight ||
            buttonLoopTemplateBorder?.radius?.bottomLeft !==
                blockJSON.attributes.buttonLoopTemplateBorder.default.radius.bottomLeft ||
            buttonLoopTemplateBorder?.radius?.bottomRight !==
                blockJSON.attributes.buttonLoopTemplateBorder.default.radius.bottomRight ||
            buttonLoopTemplateFontStyles.uppercase !==
                blockJSON.attributes.buttonLoopTemplateFontStyles.default
                    .uppercase ||
            buttonLoopTemplateFontStyles.italic !==
                blockJSON.attributes.buttonLoopTemplateFontStyles.default
                    .italic ||
            buttonLoopTemplateFontStyles.underline !==
                blockJSON.attributes.buttonLoopTemplateFontStyles.default
                    .underline ||
            buttonLoopTemplateFontStyles.capitalize !==
                blockJSON.attributes.buttonLoopTemplateFontStyles.default
                    .capitalize ||
            buttonLoopTemplateFontStyles.strikethrough !==
                blockJSON.attributes.buttonLoopTemplateFontStyles.default
                    .strikethrough ||
            buttonLoopTemplateTextAlign !==
                blockJSON.attributes.buttonLoopTemplateTextAlign.default ||
            buttonLoopTemplateTextColor !==
                blockJSON.attributes.buttonLoopTemplateTextColor.default ||
            buttonLoopTemplateFontSize !==
                blockJSON.attributes.buttonLoopTemplateFontSize.default ||
            buttonLoopTemplateFontWeight !==
                blockJSON.attributes.buttonLoopTemplateFontWeight.default ||
            buttonLoopTemplateLetterSpacing !==
                blockJSON.attributes.buttonLoopTemplateLetterSpacing.default ||
            buttonLoopTemplateLineHeight !==
                blockJSON.attributes.buttonLoopTemplateLineHeight.default ||
            buttonLoopTemplateTextShadowType !==
                blockJSON.attributes.buttonLoopTemplateTextShadowType.default ||
            buttonLoopTemplateTextShadowH !==
                blockJSON.attributes.buttonLoopTemplateTextShadowH.default ||
            buttonLoopTemplateTextShadowV !==
                blockJSON.attributes.buttonLoopTemplateTextShadowV.default ||
            buttonLoopTemplateTextShadowBlur !==
                blockJSON.attributes.buttonLoopTemplateTextShadowBlur.default ||
            buttonLoopTemplateTextShadowColor !==
                blockJSON.attributes.buttonLoopTemplateTextShadowColor
                    .default ||
            buttonLoopTemplateIconVisibility !==
                blockJSON.attributes.buttonLoopTemplateIconVisibility.default ||
            JSON.stringify(buttonLoopTemplateIcon) !== JSON.stringify(blockJSON.attributes.buttonLoopTemplateIcon.default) ||
            buttonLoopTemplateIconColor !==
                blockJSON.attributes.buttonLoopTemplateIconColor.default ||
            buttonLoopTemplateIconPlacement !==
                blockJSON.attributes.buttonLoopTemplateIconPlacement.default ||
            buttonLoopTemplateIconShowOnHover !==
                blockJSON.attributes.buttonLoopTemplateIconShowOnHover
                    .default ||
            buttonLoopTemplateSpacing?.margin?.top !==
                blockJSON.attributes.buttonLoopTemplateSpacing.default.margin.top ||
            buttonLoopTemplateSpacing?.margin?.right !==
                blockJSON.attributes.buttonLoopTemplateSpacing.default.margin.right ||
            buttonLoopTemplateSpacing?.margin?.bottom !==
                blockJSON.attributes.buttonLoopTemplateSpacing.default.margin.bottom ||
            buttonLoopTemplateSpacing?.margin?.left !==
                blockJSON.attributes.buttonLoopTemplateSpacing.default.margin.left ||
            buttonLoopTemplateSpacing?.padding?.top !==
                blockJSON.attributes.buttonLoopTemplateSpacing.default.padding.top ||
            buttonLoopTemplateSpacing?.padding?.right !==
                blockJSON.attributes.buttonLoopTemplateSpacing.default.padding.right ||
            buttonLoopTemplateSpacing?.padding?.bottom !==
                blockJSON.attributes.buttonLoopTemplateSpacing.default.padding.bottom ||
            buttonLoopTemplateSpacing?.padding?.left !==
                blockJSON.attributes.buttonLoopTemplateSpacing.default.padding.left ||
            buttonLoopTemplateBoxShadowType !==
                blockJSON.attributes.buttonLoopTemplateBoxShadowType.default ||
            buttonLoopTemplateBoxShadowH !==
                blockJSON.attributes.buttonLoopTemplateBoxShadowH.default ||
            buttonLoopTemplateBoxShadowV !==
                blockJSON.attributes.buttonLoopTemplateBoxShadowV.default ||
            buttonLoopTemplateBoxShadowBlur !==
                blockJSON.attributes.buttonLoopTemplateBoxShadowBlur.default ||
            buttonLoopTemplateBoxShadowSpread !==
                blockJSON.attributes.buttonLoopTemplateBoxShadowSpread
                    .default ||
            buttonLoopTemplateBoxShadowColor !==
                blockJSON.attributes.buttonLoopTemplateBoxShadowColor.default ||
            buttonLoopTemplateBoxShadowPosition !==
                blockJSON.attributes.buttonLoopTemplateBoxShadowPosition
                    .default ||
            buttonLoopTemplateAlign !==
                blockJSON.attributes.buttonLoopTemplateAlign.default
        );
    };

    const resetSettings = () => {
        setAttributes({
            buttonLoopTemplateBackgroundType:
                blockJSON.attributes.buttonLoopTemplateBackgroundType.default,
            buttonLoopTemplateVisibility:
                blockJSON.attributes.buttonLoopTemplateVisibility.default,
            buttonLoopTemplateBackgroundColor:
                blockJSON.attributes.buttonLoopTemplateBackgroundColor.default,
            buttonLoopTemplateGradientType:
                blockJSON.attributes.buttonLoopTemplateGradientType.default,
            buttonLoopTemplateGradientPrimary:
                blockJSON.attributes.buttonLoopTemplateGradientPrimary.default,
            buttonLoopTemplateGradientSecondary:
                blockJSON.attributes.buttonLoopTemplateGradientSecondary
                    .default,
            buttonLoopTemplateBackgroundImage:
                blockJSON.attributes.buttonLoopTemplateBackgroundImage.default,
            buttonLoopTemplateBackgroundVideo:
                blockJSON.attributes.buttonLoopTemplateBackgroundVideo.default,
            buttonLoopTemplateBorder:
                blockJSON.attributes.buttonLoopTemplateBorder.default,
            buttonLoopTemplateFontStyles:
                blockJSON.attributes.buttonLoopTemplateFontStyles.default,
            buttonLoopTemplateTextAlign:
                blockJSON.attributes.buttonLoopTemplateTextAlign.default,
            buttonLoopTemplateTextColor:
                blockJSON.attributes.buttonLoopTemplateTextColor.default,
            buttonLoopTemplateFontSize:
                blockJSON.attributes.buttonLoopTemplateFontSize.default,
            buttonLoopTemplateFontWeight:
                blockJSON.attributes.buttonLoopTemplateFontWeight.default,
            buttonLoopTemplateLetterSpacing:
                blockJSON.attributes.buttonLoopTemplateLetterSpacing.default,
            buttonLoopTemplateLineHeight:
                blockJSON.attributes.buttonLoopTemplateLineHeight.default,
            buttonLoopTemplateTextShadowType:
                blockJSON.attributes.buttonLoopTemplateTextShadowType.default,
            buttonLoopTemplateTextShadowH:
                blockJSON.attributes.buttonLoopTemplateTextShadowH.default,
            buttonLoopTemplateTextShadowV:
                blockJSON.attributes.buttonLoopTemplateTextShadowV.default,
            buttonLoopTemplateTextShadowBlur:
                blockJSON.attributes.buttonLoopTemplateTextShadowBlur.default,
            buttonLoopTemplateTextShadowColor:
                blockJSON.attributes.buttonLoopTemplateTextShadowColor.default,
            buttonLoopTemplateIconVisibility:
                blockJSON.attributes.buttonLoopTemplateIconVisibility.default,
            buttonLoopTemplateIcon:
                blockJSON.attributes.buttonLoopTemplateIcon.default,
            buttonLoopTemplateIconColor:
                blockJSON.attributes.buttonLoopTemplateIconColor.default,
            buttonLoopTemplateIconPlacement:
                blockJSON.attributes.buttonLoopTemplateIconPlacement.default,
            buttonLoopTemplateIconShowOnHover:
                blockJSON.attributes.buttonLoopTemplateIconShowOnHover.default,
            buttonLoopTemplateSpacing:
                blockJSON.attributes.buttonLoopTemplateSpacing.default,
            buttonLoopTemplateBoxShadowType:
                blockJSON.attributes.buttonLoopTemplateBoxShadowType.default,
            buttonLoopTemplateBoxShadowH:
                blockJSON.attributes.buttonLoopTemplateBoxShadowH.default,
            buttonLoopTemplateBoxShadowV:
                blockJSON.attributes.buttonLoopTemplateBoxShadowV.default,
            buttonLoopTemplateBoxShadowBlur:
                blockJSON.attributes.buttonLoopTemplateBoxShadowBlur.default,
            buttonLoopTemplateBoxShadowSpread:
                blockJSON.attributes.buttonLoopTemplateBoxShadowSpread.default,
            buttonLoopTemplateBoxShadowColor:
                blockJSON.attributes.buttonLoopTemplateBoxShadowColor.default,
            buttonLoopTemplateBoxShadowPosition:
                blockJSON.attributes.buttonLoopTemplateBoxShadowPosition
                    .default,
            buttonLoopTemplateAlign:
                blockJSON.attributes.buttonLoopTemplateAlign.default,
        });
    };
    
    return (
        <PanelBody
            title={__('Button Style', 'divi-ajax-filter')}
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
                        checked={buttonLoopTemplateVisibility}
                        onChange={onChangeToggleControl(
                            'buttonLoopTemplateVisibility'
                        )}
                        __nextHasNoMarginBottom={true}
                    />
                </FlexItem>
            </Flex>

            {buttonLoopTemplateVisibility && (
                <>
                    <PanelBody
                        title={__('Button Background', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Background
                            backgroundColor={buttonLoopTemplateBackgroundColor}
                            setBackgroundColor={
                                setButtonLoopTemplateBackgroundColor
                            }
                            getGradientCSS={getButtonLoopTemplateGradientCSS()}
                            gradientType={buttonLoopTemplateGradientType}
                            setGradientType={setButtonLoopTemplateGradientType}
                            gradientPrimary={buttonLoopTemplateGradientPrimary}
                            setPrimaryColor={
                                setButtonLoopTemplateGradientPrimary
                            }
                            gradientSecondary={
                                buttonLoopTemplateGradientSecondary
                            }
                            setSecondaryColor={
                                setButtonLoopTemplateGradientSecondary
                            }
                            setBackgroundImage={
                                setButtonLoopTemplateBackgroundImage
                            }
                            backgroundImage={buttonLoopTemplateBackgroundImage}
                            removebackgroundImage={
                                removeButtonLoopTemplateBackgroundImage
                            }
                            setBackgroundVideo={
                                setButtonLoopTemplateBackgroundVideo
                            }
                            backgroundVideo={buttonLoopTemplateBackgroundVideo}
                            removeBackgroundVideo={
                                removeButtonLoopTemplateBackgroundVideo
                            }
                            backgroundType={buttonLoopTemplateBackgroundType}
                            setBackgroundType={
                                setButtonLoopTemplateBackgroundType
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Border', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Border
                            value={buttonLoopTemplateBorder}
                            onChange={(newVal) =>
                                setAttributes({
                                    buttonLoopTemplateBorder: newVal || {},
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Text', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Font
                            fontStyles={buttonLoopTemplateFontStyles}
                            toggleStyle={toggleButtonLoopTemplateFontStyles}
                            fontTextAlign={buttonLoopTemplateTextAlign}
                            onTextAlignChange={(val) =>
                                setAttributes({
                                    buttonLoopTemplateTextAlign: val,
                                })
                            }
                            textColor={buttonLoopTemplateTextColor}
                            onTextColorChange={(val) =>
                                setAttributes({
                                    buttonLoopTemplateTextColor: val,
                                })
                            }
                            fontSize={buttonLoopTemplateFontSize}
                            onFontSizeChange={(val) =>
                                setAttributes({
                                    buttonLoopTemplateFontSize: val,
                                })
                            }
                            fontWeight={buttonLoopTemplateFontWeight}
                            onFontWeightChange={(val) =>
                                setAttributes({
                                    buttonLoopTemplateFontWeight: val,
                                })
                            }
                            letterSpacing={buttonLoopTemplateLetterSpacing}
                            onLetterSpacingChange={(val) =>
                                setAttributes({
                                    buttonLoopTemplateLetterSpacing: val,
                                })
                            }
                            lineHeight={buttonLoopTemplateLineHeight}
                            onLineHeightChange={(val) =>
                                setAttributes({
                                    buttonLoopTemplateLineHeight: val,
                                })
                            }
                            textShadowType={buttonLoopTemplateTextShadowType}
                            onTextShadowTypeChange={(val) =>
                                setAttributes({
                                    buttonLoopTemplateTextShadowType: val,
                                })
                            }
                            textShadowH={buttonLoopTemplateTextShadowH}
                            onTextShadowHChange={(val) =>
                                setAttributes({
                                    buttonLoopTemplateTextShadowH: val,
                                })
                            }
                            textShadowV={buttonLoopTemplateTextShadowV}
                            onTextShadowVChange={(val) =>
                                setAttributes({
                                    buttonLoopTemplateTextShadowV: val,
                                })
                            }
                            textShadowBlur={buttonLoopTemplateTextShadowBlur}
                            onTextShadowBlurChange={(val) =>
                                setAttributes({
                                    buttonLoopTemplateTextShadowBlur: val,
                                })
                            }
                            textShadowColor={buttonLoopTemplateTextShadowColor}
                            onTextShadowColorChange={(val) =>
                                setAttributes({
                                    buttonLoopTemplateTextShadowColor: val,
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
                            iconVisibility={buttonLoopTemplateIconVisibility}
                            iconVisibilityAttribute='buttonLoopTemplateIconVisibility'
                            buttonIcon={buttonLoopTemplateIcon}
                            setButtonIcon={(val) =>
                                setAttributes({ buttonLoopTemplateIcon: val })
                            }
                            buttonIconColor={buttonLoopTemplateIconColor}
                            setButtonIconColor={(val) =>
                                setAttributes({
                                    buttonLoopTemplateIconColor: val,
                                })
                            }
                            buttonIconPlacement={
                                buttonLoopTemplateIconPlacement
                            }
                            setButtonIconPlacement={(val) =>
                                setAttributes({
                                    buttonLoopTemplateIconPlacement: val,
                                })
                            }
                            buttonIconShowOnHover={
                                buttonLoopTemplateIconShowOnHover
                            }
                            buttonIconShowOnHoverAttribute='buttonLoopTemplateIconShowOnHover'
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Spacing', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <Spacing
                            value={buttonLoopTemplateSpacing}
                            onChange={(newSpacing) =>
                                setAttributes({
                                    buttonLoopTemplateSpacing: newSpacing,
                                })
                            }
                        />
                    </PanelBody>

                    <PanelBody
                        title={__('Button Box Shadow', 'divi-ajax-filter')}
                        initialOpen={false}
                    >
                        <BoxShadow
                            shadowType={buttonLoopTemplateBoxShadowType}
                            setShadowType={(val) =>
                                setAttributes({
                                    buttonLoopTemplateBoxShadowType: val,
                                })
                            }
                            shadowH={buttonLoopTemplateBoxShadowH}
                            setShadowH={(val) =>
                                setAttributes({
                                    buttonLoopTemplateBoxShadowH: val,
                                })
                            }
                            shadowV={buttonLoopTemplateBoxShadowV}
                            setShadowV={(val) =>
                                setAttributes({
                                    buttonLoopTemplateBoxShadowV: val,
                                })
                            }
                            shadowBlur={buttonLoopTemplateBoxShadowBlur}
                            setShadowBlur={(val) =>
                                setAttributes({
                                    buttonLoopTemplateBoxShadowBlur: val,
                                })
                            }
                            shadowSpread={buttonLoopTemplateBoxShadowSpread}
                            setShadowSpread={(val) =>
                                setAttributes({
                                    buttonLoopTemplateBoxShadowSpread: val,
                                })
                            }
                            shadowColor={buttonLoopTemplateBoxShadowColor}
                            setShadowColor={(val) =>
                                setAttributes({
                                    buttonLoopTemplateBoxShadowColor: val,
                                })
                            }
                            shadowPosition={buttonLoopTemplateBoxShadowPosition}
                            setShadowPosition={(val) =>
                                setAttributes({
                                    buttonLoopTemplateBoxShadowPosition: val,
                                })
                            }
                        />
                    </PanelBody>

                    <TextAlignment
                        label={__('Button Alignment', 'divi-ajax-filter')}
                        value={buttonLoopTemplateAlign}
                        onChange={(val) =>
                            setAttributes({ buttonLoopTemplateAlign: val })
                        }
                        showJustify={false}
                        style={{ marginTop: '15px' }}
                    />
                </>
            )}
        </PanelBody>
    );
}