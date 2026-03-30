import { __ } from '@wordpress/i18n';
import {
    PanelBody,
    Button,
} from '@wordpress/components';
export default function TemplatePickerPanel({
    onOpenTemplateModal
}) {


    return (
        <PanelBody
            title={__('Template Picker', 'divi-ajax-filter')}
            initialOpen={true}
        >
            
            {onOpenTemplateModal && (
                <div style={{ marginBottom: '15px' }}>
                    <Button
                        variant="secondary"
                        onClick={onOpenTemplateModal}
                        style={{ width: '100%' }}
                    >
                        {__('Choose Templates', 'divi-ajax-filter')}
                    </Button>
                    <p style={{ fontSize: '12px', color: '#757575', marginTop: '5px', marginBottom: '0' }}>
                        {__('Use pre-designed templates to quickly configure design and query settings', 'divi-ajax-filter')}
                    </p>
                </div>
            )}
            
            
        </PanelBody>
    );
}
