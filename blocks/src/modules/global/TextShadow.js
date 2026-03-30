import { __ } from '@wordpress/i18n';
import { __experimentalUnitControl as UnitControl, __experimentalToggleGroupControl as ToggleGroupControl, __experimentalToggleGroupControlOption as ToggleGroupControlOption, Tooltip } from '@wordpress/components';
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

export default function TextShadow({ label = __('Text Shadow', 'divi-ajax-filter'), shadowType, setShadowType, shadowH, setShadowH, shadowV, setShadowV, shadowBlur, setShadowBlur, shadowColor, setShadowColor }) {

	const PanelCGS =
		StablePanelColorGradientSettings ||
		ExperimentalPanelColorGradientSettings ||
		PanelColorSettings;

	const shadowPresets = {
		shadow1: { h: '0em', v: '0.1em', blur: '0.1em' },
		shadow2: { h: '0.08em', v: '0.08em', blur: '0.08em' },
		shadow3: { h: '0em', v: '0em', blur: '0.3em' },
		shadow4: { h: '0em', v: '0.08em', blur: '0em' },
		shadow5: { h: '0.08em', v: '0.08em', blur: '0em' },
	};

	const handleShadowTypeChange = (type) => {
		setShadowType(type);
		if (shadowPresets[type]) {
			const preset = shadowPresets[type];
			setShadowH(preset.h);
			setShadowV(preset.v);
			setShadowBlur(preset.blur);
		}
	};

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
			default:
				return 'T';
		}
	};
	
	return (
        <div style={{ marginBottom: '16px' }}>
            <p className='customize-control-title-wrapper'>
                <strong>{label}</strong>
                <Tooltip
                    text={__(
                        'Pick a text shadow style to enable text shadow for this element. Once enabled, you will be able to customize your text shadow style further. To disable custom text shadow style, choose the None option.',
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
                value={shadowType || undefined}
                isBlock
                onChange={handleShadowTypeChange}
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
                            {__('Horizontal Length', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                "Shadow's horizontal distance from the text. A negative value places the shadow to the left of the text.",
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
                        unit='em'
                        __next40pxDefaultSize={true}
                    />

                    <p className='customize-control-title-wrapper'>
                        <strong>
                            {__('Vertical Length', 'divi-ajax-filter')}
                        </strong>
                        <Tooltip
                            text={__(
                                "Shadow's vertical distance from the text. A negative value places the shadow above the text.",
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
                        unit='em'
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
                        unit='em'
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
                </>
            )}
        </div>
    );
}
