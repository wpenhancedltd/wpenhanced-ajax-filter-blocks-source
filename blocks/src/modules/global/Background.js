import { __ } from '@wordpress/i18n';
import { 
    PanelColorGradientSettings as StablePanelColorGradientSettings,
    __experimentalPanelColorGradientSettings as ExperimentalPanelColorGradientSettings,
    PanelColorSettings,
    MediaUpload, 
    MediaUploadCheck 
} from '@wordpress/block-editor';
import { TabPanel, Button, SelectControl, Tooltip } from '@wordpress/components';
import { PaintBucket, Blend } from 'lucide-react';
import './block-style.css';

const TABS = [
	{ name: 'color', title: <span title="Color"><PaintBucket absoluteStrokeWidth={false} size={24} strokeWidth={2} /></span>, label: 'Color' },
	{ name: 'gradient', title: <span title="Gradient"><Blend absoluteStrokeWidth={false} size={24} strokeWidth={2} /></span>, label: 'Gradient' },
	// { name: 'image', title: <span title="Image">🖼️</span>, label: 'Image' },
	// { name: 'video', title: <span title="Video">🎬</span>, label: 'Video' },
];

export default function Background({ backgroundColor, setBackgroundColor, getGradientCSS, gradientType, setGradientType, gradientPrimary, setPrimaryColor, gradientSecondary, setSecondaryColor, backgroundImage, setBackgroundImage, removebackgroundImage, setBackgroundVideo, backgroundVideo, removeBackgroundVideo, backgroundType, setBackgroundType }) {

    const PanelCGS =
        StablePanelColorGradientSettings ||
        ExperimentalPanelColorGradientSettings ||
        PanelColorSettings;

    return (
        <TabPanel
            className="my-background-tab-panel"
            activeClass="is-active"
            tabs={TABS}
            initialTabName={backgroundType}
			onSelect={setBackgroundType}
        >
            {(tab) => {
                switch (tab.name) {
                    case 'color':
                        return (
                            <div>
                                <PanelCGS
                                    title={__('Background Color', 'divi-ajax-filter')}
                                    settings={[
                                        {
                                            colorValue: backgroundColor,
                                            onColorChange: setBackgroundColor,
                                            label: __('Select Background Color', 'divi-ajax-filter'),
                                        },
                                    ]}
                                    colorSettings={[
                                        {
                                            value: backgroundColor,
                                            onChange: setBackgroundColor,
                                            label: __('Select Background Color', 'divi-ajax-filter'),
                                        },
                                    ]}
                                />
                            </div>
                        );
                    case 'gradient':
                        return (
                            <div>
                                <div
                                    style={{
                                        width: '100%',
                                        height: '120px',
                                        borderRadius: '8px',
                                        border: '1px solid #ccc',
                                        background: getGradientCSS,
                                    }}
                                ></div>

                                <p className='customize-control-title-wrapper'>
                                    <strong>
                                        {__(
                                            'Gradient Type',
                                            'divi-ajax-filter'
                                        )}
                                    </strong>
                                    <Tooltip
                                        text={__(
                                            'Linear gradients radiate in a single direction across one axis. Radial gradients radiate from the center of the background in the shape of a circle.',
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
                                    value={gradientType}
                                    options={[
                                        { label: 'Linear', value: 'linear' },
                                        { label: 'Radial', value: 'radial' },
                                        {
                                            label: 'Elliptical',
                                            value: 'elliptical',
                                        },
                                        { label: 'Conic', value: 'conic' },
                                    ]}
                                    onChange={setGradientType}
                                    __nextHasNoMarginBottom={true}
                                    __next40pxDefaultSize={true}
                                />

                                <PanelCGS
                                    title={__('Gradient Colors', 'divi-ajax-filter')}
                                    settings={[
                                        {
                                            colorValue: gradientPrimary,
                                            onColorChange: setPrimaryColor,
                                            label: __('Primary Color', 'divi-ajax-filter'),
                                        },
                                        {
                                            colorValue: gradientSecondary,
                                            onColorChange: setSecondaryColor,
                                            label: __('Secondary Color', 'divi-ajax-filter'),
                                        },
                                    ]}
                                    colorSettings={[
                                        {
                                            value: gradientPrimary,
                                            onChange: setPrimaryColor,
                                            label: __('Primary Color', 'divi-ajax-filter'),
                                        },
                                        {
                                            value: gradientSecondary,
                                            onChange: setSecondaryColor,
                                            label: __('Secondary Color', 'divi-ajax-filter'),
                                        },
                                    ]}
                                />
                            </div>
                        );
                    case 'image':
                        return (
                            <div>
                                <p className='customize-control-title-wrapper'>
                                    <strong>
                                        {__(
                                            'Background Image',
                                            'divi-ajax-filter'
                                        )}
                                    </strong>
                                    <Tooltip
                                        text={__(
                                            'Select Background Image',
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
                                <MediaUploadCheck>
                                    <MediaUpload
                                        onSelect={setBackgroundImage}
                                        allowedTypes={['image']}
                                        render={({ open }) => (
                                            <Button onClick={open} isPrimary>
                                                {backgroundImage
                                                    ? __(
                                                          'Replace Background Image',
                                                          'divi-ajax-filter'
                                                      )
                                                    : __(
                                                          'Select Background Image',
                                                          'divi-ajax-filter'
                                                      )}
                                            </Button>
                                        )}
                                    />
                                </MediaUploadCheck>
                                {backgroundImage && (
                                    <div
                                        style={{
                                            marginTop: '10px',
                                            marginBottom: '10px',
                                        }}
                                    >
                                        <img
                                            src={backgroundImage}
                                            alt={__(
                                                'Custom Icon Preview',
                                                'divi-ajax-filter'
                                            )}
                                            style={{
                                                maxWidth: '100%',
                                                height: 'auto',
                                                border: '1px solid #ccc',
                                            }}
                                        />

                                        <div style={{ marginTop: '10px' }}>
                                            <Button
                                                isDestructive
                                                variant='secondary'
                                                onClick={removebackgroundImage}
                                            >
                                                {__(
                                                    'Remove Background Image',
                                                    'divi-ajax-filter'
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    case 'video':
                        return (
                            <div>
                                <p className='customize-control-title-wrapper'>
                                    <strong>
                                        {__(
                                            'Background Video',
                                            'divi-ajax-filter'
                                        )}
                                    </strong>
                                    <Tooltip
                                        text={__(
                                            'Select Background Video',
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
                                <MediaUploadCheck>
                                    <MediaUpload
                                        onSelect={setBackgroundVideo}
                                        allowedTypes={['video']}
                                        render={({ open }) => (
                                            <Button onClick={open} isPrimary>
                                                {backgroundVideo
                                                    ? __(
                                                          'Replace Background Video',
                                                          'divi-ajax-filter'
                                                      )
                                                    : __(
                                                          'Select Background Video',
                                                          'divi-ajax-filter'
                                                      )}
                                            </Button>
                                        )}
                                    />
                                </MediaUploadCheck>
                                {backgroundVideo && (
                                    <div style={{ marginTop: '10px' }}>
                                        <video
                                            controls
                                            style={{ maxWidth: '100%' }}
                                        >
                                            <source
                                                src={backgroundVideo}
                                                type='video/mp4'
                                            />
                                            {__(
                                                'Your browser does not support the video tag.',
                                                'divi-ajax-filter'
                                            )}
                                        </video>
                                        <div style={{ marginTop: '10px' }}>
                                            <Button
                                                isDestructive
                                                variant='secondary'
                                                onClick={removeBackgroundVideo}
                                            >
                                                {__(
                                                    'Remove Background Video',
                                                    'divi-ajax-filter'
                                                )}
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                }
            }}
        </TabPanel>
    );
}
