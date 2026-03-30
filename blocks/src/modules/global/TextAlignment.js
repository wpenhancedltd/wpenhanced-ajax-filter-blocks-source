import { __ } from '@wordpress/i18n';
import { __experimentalToggleGroupControl as ToggleGroupControl, __experimentalToggleGroupControlOptionIcon as ToggleGroupControlOptionIcon, Tooltip } from '@wordpress/components';
import { alignLeft, alignCenter, alignRight, alignJustify } from '@wordpress/icons';

export default function TextAlignment({ label, value, onChange, showJustify = true }) {
	
	const options = [
		{ icon: alignLeft, value: 'left', label: __('Align Left', 'divi-ajax-filter') },
		{ icon: alignCenter, value: 'center', label: __('Align Center', 'divi-ajax-filter') },
		{ icon: alignRight, value: 'right', label: __('Align Right', 'divi-ajax-filter') },
	];

	if (showJustify) {
		options.push({
			icon: alignJustify,
			value: 'justify',
			label: __('Justify', 'divi-ajax-filter'),
		});
	}

	return (
        <div style={{ marginBottom: '15px' }}>
            <p className='customize-control-title-wrapper'>
                <strong>{label}</strong>
                <Tooltip
                    text={__(
                        'This controls how your text is aligned within the module.',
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
                value={value || undefined}
                isBlock
                onChange={onChange}
                __nextHasNoMarginBottom={true}
                __next40pxDefaultSize={true}
            >
                {options.map(({ icon, value, label }) => (
                    <ToggleGroupControlOptionIcon
                        key={value}
                        icon={icon}
                        label={label}
                        value={value}
                    />
                ))}
            </ToggleGroupControl>
        </div>
    );
}
