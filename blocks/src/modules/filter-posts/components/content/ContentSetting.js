import { __ } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';

import MainSetting from './MainSetting';
import LayoutSettings from './LayoutSettings';
import ExtraSettings from './ExtraSettings';
import MobileSettings from './MobileSettings';
import BackgroundSettings from './BackgroundSettings';

export default function ContentSetting({ attributes, setAttributes, onChangeToggleControl }) {

    const [fetchedPostTypes, setFetchedPostTypes] = useState(false);

    useEffect(() => {
            apiFetch({ path: '/divi-ajax-filter/v1/get-post-types' })
                .then((data) => {
                    if (data && typeof data === 'object') {
                        setFetchedPostTypes(data);
                    }
                })
                .catch((error) => {
                    console.error('Error loading filter options:', error);
                    setFetchedPostTypes({
                        error: { label: __("Failed to load options", "divi-ajax-filter") }
                    });
                });
        }, []);

    return (
        <>
            <MainSetting
                attributes={attributes}
                setAttributes={setAttributes}
                onChangeToggleControl={onChangeToggleControl}
                fetchedPostTypes={fetchedPostTypes}
            />

            <LayoutSettings
                attributes={attributes}
                setAttributes={setAttributes}
                onChangeToggleControl={onChangeToggleControl}
            />

            <ExtraSettings
                attributes={attributes}
                setAttributes={setAttributes}
                onChangeToggleControl={onChangeToggleControl}
            />

            <MobileSettings
                attributes={attributes}
                setAttributes={setAttributes}
                onChangeToggleControl={onChangeToggleControl}
            />

            <BackgroundSettings
                attributes={attributes}
                setAttributes={setAttributes}
            />
        </>
    );
}