import { __ } from '@wordpress/i18n';
import { 
    ColorPalette, 
    FontSizePicker,
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';
import { __experimentalUnitControl as UnitControl, ButtonGroup, Button, SelectControl, Tooltip } from '@wordpress/components';
import { formatItalic, formatUppercase, formatCapitalize, formatUnderline, formatStrikethrough } from '@wordpress/icons';

import TextAlignment from './TextAlignment';
import TextShadow from './TextShadow';

export default function Font({ fontStyles, toggleStyle, fontTextAlign, onTextAlignChange, textColor, onTextColorChange, fontSize, onFontSizeChange, fontWeight, onFontWeightChange, letterSpacing, onLetterSpacingChange, lineHeight, onLineHeightChange, textShadowType, onTextShadowTypeChange, textShadowH, onTextShadowHChange, textShadowV, onTextShadowVChange, textShadowBlur, onTextShadowBlurChange, textShadowColor, onTextShadowColorChange }) {

    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;

    const styles = [
		{ key: 'italic', icon: formatItalic, label: __('Italic', 'divi-ajax-filter') },
		{ key: 'uppercase', icon: formatUppercase, label: __('Uppercase', 'divi-ajax-filter') },
		{ key: 'capitalize', icon: formatCapitalize, label: __('Capitalize', 'divi-ajax-filter') },
		{ key: 'underline', icon: formatUnderline, label: __('Underline', 'divi-ajax-filter') },
		{ key: 'strikethrough', icon: formatStrikethrough, label: __('Strikethrough', 'divi-ajax-filter') },
	];

    return (
        <>
            <p className='customize-control-title-wrapper'>
                <strong>{__('Font Style', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Choose one or more font styles to apply to the content, such as italic, uppercase, underline, or strikethrough.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <ButtonGroup style={{ marginBottom: '15px' }}>
                {styles.map(({ key, icon, label }) => (
                    <Button
                        key={key}
                        icon={icon}
                        isPressed={!!fontStyles?.[key]}
                        onClick={() => toggleStyle(key)}
                        label={label}
                    />
                ))}
            </ButtonGroup>

            {typeof fontTextAlign !== 'undefined' &&
                typeof onTextAlignChange === 'function' && (
                    <div>
                        <TextAlignment
                            label={__('Text Alignment', 'divi-ajax-filter')}
                            value={fontTextAlign}
                            onChange={onTextAlignChange}
                        />
                    </div>
                )}

            {PanelCGS ? (
                <PanelCGS
                    title={__('Text Color', 'divi-ajax-filter')}
                    settings={[
                        {
                            colorValue: textColor,
                            onColorChange: onTextColorChange,
                            label: __('Text Color', 'divi-ajax-filter'),
                        },
                    ]}
                    colorSettings={[
                        {
                            value: textColor,
                            onChange: onTextColorChange,
                            label: __('Text Color', 'divi-ajax-filter'),
                        },
                    ]}
                />
            ) : (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>{__('Text Color', 'divi-ajax-filter')}</strong>
                        <Tooltip
                            text={__(
                                'Select a custom text color to apply to the content displayed in the loop.',
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{ cursor: 'pointer', marginLeft: '5px' }}
                            ></span>
                        </Tooltip>
                    </p>
                    <ColorPalette value={textColor} onChange={onTextColorChange} />
                </>
            )}

            <p className='customize-control-title-wrapper'>
                <strong>{__('Text Size', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Set the font size for the text content displayed in the loop. Use a unit like px, em, or rem.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <div style={{ marginBottom: '16px' }}>
                <FontSizePicker
                    value={fontSize}
                    onChange={onFontSizeChange}
                    withSlider
                    fallbackFontSize={14}
                    fontSizes={[
                        { name: __('Small'), slug: 'small', size: 12 },
                        { name: __('Normal'), slug: 'normal', size: 16 },
                        { name: __('Large'), slug: 'large', size: 24 },
                        { name: __('Huge'), slug: 'huge', size: 36 },
                    ]}
                    __next40pxDefaultSize={true}
                />
            </div>

            <p className='customize-control-title-wrapper'>
                <strong>{__('Font Weight', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Select the thickness of the font. Higher values result in bolder text.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <SelectControl
                value={fontWeight}
                options={[
                    { label: 'Thin (100)', value: '100' },
                    { label: 'Extra Light (200)', value: '200' },
                    { label: 'Light (300)', value: '300' },
                    { label: 'Normal (400)', value: '400' },
                    { label: 'Medium (500)', value: '500' },
                    { label: 'Semi Bold (600)', value: '600' },
                    { label: 'Bold (700)', value: '700' },
                    { label: 'Extra Bold (800)', value: '800' },
                    { label: 'Black (900)', value: '900' },
                ]}
                onChange={onFontWeightChange}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            />

            <p className='customize-control-title-wrapper'>
                <strong>{__('Letter Spacing', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Adjust the spacing between characters in your text. Use units like px, em, or % for precise control.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <UnitControl
                value={letterSpacing}
                onChange={onLetterSpacingChange}
                units={[
                    { value: '%', label: '%' },
                    { value: 'em', label: 'em' },
                    { value: 'rem', label: 'rem' },
                    { value: 'px', label: 'px' },
                    { value: 'cm', label: 'cm' },
                    { value: 'mm', label: 'mm' },
                    { value: 'in', label: 'in' },
                    { value: 'pt', label: 'pt' },
                    { value: 'pc', label: 'pc' },
                    { value: 'ex', label: 'ex' },
                    { value: 'vh', label: 'vh' },
                    { value: 'vw', label: 'vw' },
                ]}
                __next40pxDefaultSize={true}
            />

            <p className='customize-control-title-wrapper'>
                <strong>{__('Line Height', 'divi-ajax-filter')}</strong>
                <Tooltip
                    text={__(
                        'Control the vertical spacing between lines of text. Use units like px, em, or % to fine-tune readability.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <UnitControl
                value={lineHeight}
                onChange={onLineHeightChange}
                units={[
                    { value: '%', label: '%' },
                    { value: 'em', label: 'em' },
                    { value: 'rem', label: 'rem' },
                    { value: 'px', label: 'px' },
                    { value: 'cm', label: 'cm' },
                    { value: 'mm', label: 'mm' },
                    { value: 'in', label: 'in' },
                    { value: 'pt', label: 'pt' },
                    { value: 'pc', label: 'pc' },
                    { value: 'ex', label: 'ex' },
                    { value: 'vh', label: 'vh' },
                    { value: 'vw', label: 'vw' },
                ]}
                __next40pxDefaultSize={true}
            />

            <TextShadow
                shadowType={textShadowType}
                setShadowType={onTextShadowTypeChange}
                shadowH={textShadowH}
                setShadowH={onTextShadowHChange}
                shadowV={textShadowV}
                setShadowV={onTextShadowVChange}
                shadowBlur={textShadowBlur}
                setShadowBlur={onTextShadowBlurChange}
                shadowColor={textShadowColor}
                setShadowColor={onTextShadowColorChange}
            />
        </>
    );
}
