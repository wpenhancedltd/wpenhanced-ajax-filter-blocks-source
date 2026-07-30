import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';
import { applyFilters } from '@wordpress/hooks';

export default function StarSettings({ attributes, setAttributes }) {
    const { ratingBackgroundColor, ratingColor, ratingActiveColor } =
        attributes;

    const resetSettings = () => {
        setAttributes({
            ratingBackgroundColor:
                blockJSON.attributes.ratingBackgroundColor.default,
            ratingColor: blockJSON.attributes.ratingColor.default,
            ratingActiveColor: blockJSON.attributes.ratingActiveColor.default,
        });
    };

    const isDifferentFromDefault = () => {
        return (
            ratingBackgroundColor !==
                blockJSON.attributes.ratingBackgroundColor.default ||
            ratingColor !== blockJSON.attributes.ratingColor.default ||
            ratingActiveColor !== blockJSON.attributes.ratingActiveColor.default
        );
    };

    return (
        <PanelBody
            title={__('Star Settings', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            {applyFilters(
                'divi_ajax_filter_fpi_productrating_start_settings_controls',
                null,
                {
                    setAttributes,
                    ratingBackgroundColor,
                    ratingActiveColor,
                    ratingColor,
                }
            )}
        </PanelBody>
    );
}
