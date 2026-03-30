import { __ } from '@wordpress/i18n';
import { __experimentalToggleGroupControl as ToggleGroupControl, __experimentalToggleGroupControlOption as ToggleGroupControlOption, __experimentalUnitControl as UnitControl, SelectControl, Tooltip } from '@wordpress/components';
import { 
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
} from '@wordpress/block-editor';

const unitOptions = [
	{ value: 'px', label: 'px' },
	{ value: 'em', label: 'em' },
	{ value: 'rem', label: 'rem' },
	{ value: '%', label: '%' },
	{ value: 'vh', label: 'vh' },
	{ value: 'vw', label: 'vw' },
	{ value: 'cm', label: 'cm' },
	{ value: 'mm', label: 'mm' },
	{ value: 'in', label: 'in' },
	{ value: 'pt', label: 'pt' },
	{ value: 'pc', label: 'pc' },
	{ value: 'ex', label: 'ex' }
];

const getIconForShadowType = (type) => {
	switch (type) {
		case 'none':
			return '🚫';
		case 'shadow1':
			return 'T1';
		case 'shadow2':
			return 'T2';
		case 'shadow3':
			return 'T3';
		case 'shadow4':
			return 'T4';
		case 'shadow5':
			return 'T5';
		case 'shadow6':
			return 'T6';
		case 'shadow7':
				return 'T7';
		default:
			return 'T';
	}
};

const shadowPresets = {
    shadow1: {
        h: '0px',
        v: '2px',
        blur: '18px',
        spread: '0px',
        color: '#000000',
        inset: 'outerShadow',
    },
    shadow2: {
        h: '6px',
        v: '6px',
        blur: '18px',
        spread: '0px',
        color: '#000000',
        inset: 'outerShadow',
    },
    shadow3: {
        h: '0px',
        v: '12px',
        blur: '18px',
        spread: '-6px',
        color: '#000000',
        inset: 'outerShadow',
    },
    shadow4: {
        h: '10px',
        v: '10px',
        blur: '0px',
        spread: '0px',
        color: '#000000',
        inset: 'outerShadow',
    },
    shadow5: {
        h: '0px',
        v: '6px',
        blur: '0px',
        spread: '10px',
        color: '#000000',
        inset: 'outerShadow',
    },
    shadow6: {
        h: '0px',
        v: '0px',
        blur: '18px',
        spread: '0px',
        color: '#000000',
        inset: 'innerShadow',
    },
    shadow7: {
        h: '10px',
        v: '10px',
        blur: '0px',
        spread: '0px',
        color: '#000000',
        inset: 'innerShadow',
    },
};

export default function BoxShadow({
    label = __('Box Shadow', 'divi-ajax-filter'),
    shadowType,
    setShadowType,
    shadowH,
    setShadowH,
    shadowV,
    setShadowV,
    shadowBlur,
    setShadowBlur,
    shadowSpread,
    setShadowSpread,
    shadowColor,
    setShadowColor,
    shadowPosition,
    setShadowPosition,
}) {
    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;

    const handleShadowTypeChange = (type) => {
        setShadowType(type);
        if (shadowPresets[type]) {
            const preset = shadowPresets[type];
            setShadowH(preset.h);
            setShadowV(preset.v);
            setShadowBlur(preset.blur);
            setShadowSpread(preset.spread);
            setShadowColor(preset.color);
            setShadowPosition(preset.inset);
        }
    };
    return (
        <div style={{ marginTop: '15px' }}>
            <p className='customize-control-title-wrapper'>
                <strong>{label}</strong>
                <Tooltip
                    text={__(
                        'Pick a box shadow style to enable box shadow for this element. Once enabled, you will be able to customize your box shadow style further. To disable custom box shadow style, choose the None option.',
                        'divi-ajax-filter'
                    )}
                >
                    <span
                        className='dashicons dashicons-editor-help'
                        style={{ cursor: 'pointer', marginLeft: '5px' }}
                    ></span>
                </Tooltip>
            </p>
            <ToggleGroupControl
                value={shadowType}
                onChange={handleShadowTypeChange}
                isBlock
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            >
                {[
                    'none',
                    'shadow1',
                    'shadow2',
                    'shadow3',
                    'shadow4',
                    'shadow5',
                    'shadow6',
                    'shadow7',
                ].map((type) => (
                    <ToggleGroupControlOption
                        key={type}
                        value={type}
                        label={getIconForShadowType(type)}
                    />
                ))}
            </ToggleGroupControl>

            {shadowType !== 'none' && (
                <>
                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Horizontal Position', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                "Shadow's horizontal distance from the element. A negative value places the shadow to the left of the element.",
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{
                                    cursor: 'pointer',
                                    marginLeft: '5px',
                                }}
                            ></span>
                        </Tooltip>
                    </p>
                    <UnitControl
                        value={shadowH}
                        onChange={setShadowH}
                        units={unitOptions}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Vertical Position', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                "Shadow's vertical distance from the element. A negative value places the shadow above the element.",
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{
                                    cursor: 'pointer',
                                    marginLeft: '5px',
                                }}
                            ></span>
                        </Tooltip>
                    </p>
                    <UnitControl
                        value={shadowV}
                        onChange={setShadowV}
                        units={unitOptions}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Blur Strength', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'The higher the value, the bigger the blur, the shadow becomes wider and lighter.',
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{
                                    cursor: 'pointer',
                                    marginLeft: '5px',
                                }}
                            ></span>
                        </Tooltip>
                    </p>
                    <UnitControl
                        value={shadowBlur}
                        onChange={setShadowBlur}
                        units={unitOptions}
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Spread Strength', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Increasing the spread strength will increase the density of the box shadow. Higher density results in a more intense shadow.',
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{
                                    cursor: 'pointer',
                                    marginLeft: '5px',
                                }}
                            ></span>
                        </Tooltip>
                    </p>
                    <UnitControl
                        value={shadowSpread}
                        onChange={setShadowSpread}
                        units={unitOptions}
                        __next40pxDefaultSize={true}
                    />

                    <PanelCGS
                        title={__('Shadow Color', 'divi-ajax-filter')}
                        settings={[
                            {
                                colorValue: shadowColor,
                                onColorChange: setShadowColor,
                                label: __('Shadow Color', 'divi-ajax-filter'),
                            },
                        ]}
                        colorSettings={[
                            {
                                value: shadowColor,
                                onChange: setShadowColor,
                                label: __('Shadow Color', 'divi-ajax-filter'),
                            },
                        ]}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Shadow Position', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                'Choose whether you would like the shadow to appear outside your module, lifting the module up from the page, or inside the module, setting the module downwards within the page.',
                                'divi-ajax-filter'
                            )}
                        >
                            <span
                                className='dashicons dashicons-editor-help'
                                style={{
                                    cursor: 'pointer',
                                    marginLeft: '5px',
                                }}
                            ></span>
                        </Tooltip>
                    </p>
                    <SelectControl
                        value={shadowPosition}
                        options={[
                            { label: 'Select Shadow Position', value: '' },
                            { label: 'Outer Shadow', value: 'outerShadow' },
                            { label: 'Inner Shadow', value: 'innerShadow' },
                        ]}
                        onChange={setShadowPosition}
                        __nextHasNoMarginBottom={true}
                        __next40pxDefaultSize={true}
                    />
                </>
            )}
        </div>
    );
}
