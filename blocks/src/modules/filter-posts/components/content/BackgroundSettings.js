import { __ } from '@wordpress/i18n';
import { PanelBody, Button, Flex, Tooltip } from '@wordpress/components';

import Background from '../../../global/Background';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';

export default function BackgroundSettings({ attributes, setAttributes }) {
    const {
        backgroundType,
        backgroundColor,
        gradientPrimary,
        gradientSecondary,
        gradientType,
        backgroundImage,
        backgroundVideo,
    } = attributes;

    const setFilterPostBackgroundType = (type) =>
        setAttributes({ backgroundType: type });

    const setBackgroundColor = (color) => {
        setAttributes({ backgroundColor: color });
    };

    const setPrimaryColor = (color) => {
        setAttributes({ gradientPrimary: color });
    };

    const setSecondaryColor = (color) => {
        setAttributes({ gradientSecondary: color });
    };

    const setGradientType = (type) => {
        setAttributes({ gradientType: type });
    };

    const getGradientCSS = () => {
        switch (gradientType) {
            case 'linear':
                return `linear-gradient(to right, ${gradientPrimary}, ${gradientSecondary})`;
            case 'radial':
                return `radial-gradient(circle, ${gradientPrimary}, ${gradientSecondary})`;
            case 'elliptical':
                return `radial-gradient(ellipse at center, ${gradientPrimary}, ${gradientSecondary})`;
            case 'conic':
                return `conic-gradient(from 180deg at center, ${gradientPrimary}, ${gradientSecondary})`;
            default:
                return `linear-gradient(to right, ${gradientPrimary}, ${gradientSecondary})`;
        }
    };

    const setBackgroundImage = (media) => {
        if (media && media.url) {
            setAttributes({ backgroundImage: media.url });
        }
    };

    const removebackgroundImage = () => {
        setAttributes({ backgroundImage: '' });
    };

    const setBackgroundVideo = (media) => {
        if (media?.url) {
            setAttributes({ backgroundVideo: media.url });
        }
    };

    const removeBackgroundVideo = () => {
        setAttributes({ backgroundVideo: '' });
    };

    // Reset function to restore default values
    const resetSettings = () => {
        setAttributes({
            backgroundType: blockJSON.attributes.backgroundType.default,
            backgroundColor: blockJSON.attributes.backgroundColor.default,
            gradientPrimary: blockJSON.attributes.gradientPrimary.default,
            gradientSecondary: blockJSON.attributes.gradientSecondary.default,
            gradientType: blockJSON.attributes.gradientType.default,
            backgroundImage: blockJSON.attributes.backgroundImage.default,
            backgroundVideo: blockJSON.attributes.backgroundVideo.default,
        });
    };

    // Check if attributes differ from default values
    const isDifferentFromDefault = () => {
        return (
            backgroundType !== blockJSON.attributes.backgroundType.default ||
            backgroundColor !== blockJSON.attributes.backgroundColor.default ||
            gradientPrimary !== blockJSON.attributes.gradientPrimary.default ||
            gradientSecondary !==
                blockJSON.attributes.gradientSecondary.default ||
            gradientType !== blockJSON.attributes.gradientType.default ||
            backgroundImage !== blockJSON.attributes.backgroundImage.default ||
            backgroundVideo !== blockJSON.attributes.backgroundVideo.default
        );
    };

    return (
        <PanelBody
            title={__('Background', 'divi-ajax-filter')}
            initialOpen={false}
        >
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <Background
                backgroundColor={backgroundColor}
                setBackgroundColor={setBackgroundColor}
                getGradientCSS={getGradientCSS()}
                gradientType={gradientType}
                setGradientType={setGradientType}
                gradientPrimary={gradientPrimary}
                setPrimaryColor={setPrimaryColor}
                gradientSecondary={gradientSecondary}
                setSecondaryColor={setSecondaryColor}
                setBackgroundImage={setBackgroundImage}
                backgroundImage={backgroundImage}
                removebackgroundImage={removebackgroundImage}
                setBackgroundVideo={setBackgroundVideo}
                backgroundVideo={backgroundVideo}
                removeBackgroundVideo={removeBackgroundVideo}
                backgroundType={backgroundType}
                setBackgroundType={setFilterPostBackgroundType}
            />
        </PanelBody>
    );
}
