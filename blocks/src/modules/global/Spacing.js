import { BoxControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

export default function Spacing({ value, onChange }) {
    
    const handleMarginChange = (newValues) => {
        const updated = {
            ...value,
            margin: newValues,
        };
        onChange(updated);
    };

    const handlePaddingChange = (newValues) => {
        const updated = {
            ...value,
            padding: newValues,
        };
        onChange(updated);
    };

    return (
        <>
            <div style={{ marginBottom: '16px' }}>
                <BoxControl
                    __next40pxDefaultSize
                    label={__('Margin', 'divi-ajax-filter')}
                    values={value?.margin || {}}
                    onChange={handleMarginChange}
                />
            </div>
            <div style={{ marginBottom: '16px' }}>
                <BoxControl
                    __next40pxDefaultSize
                    label={__('Padding', 'divi-ajax-filter')}
                    values={value?.padding || {}}
                    onChange={handlePaddingChange}
                />
            </div>
        </>
    );
}
