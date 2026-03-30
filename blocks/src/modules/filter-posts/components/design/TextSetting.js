import { __ } from '@wordpress/i18n';
import { PanelBody, Flex, Tooltip, Button } from '@wordpress/components';
import ResetPanel from '../../../global/ResetPanel';
import blockJSON from './../../block.json';
import TextAlignment from '../../../global/TextAlignment';
import TextShadow from '../../../global/TextShadow';

export default function TextSetting({ attributes, setAttributes }) {
    const {
        textAlign,
        textShadowType,
        textShadowH,
        textShadowV,
        textShadowBlur,
        textShadowColor,
    } = attributes;
    const resetSettings = () => {
        setAttributes({
            textAlign: blockJSON.attributes.textAlign.default,
            textShadowType: blockJSON.attributes.textShadowType.default,
            textShadowH: blockJSON.attributes.textShadowH.default,
            textShadowV: blockJSON.attributes.textShadowV.default,
            textShadowBlur: blockJSON.attributes.textShadowBlur.default,
            textShadowColor: blockJSON.attributes.textShadowColor.default,
        });
    };
    const isDifferentFromDefault = () => {
        return (
            textAlign !== blockJSON.attributes.textAlign.default ||
            textShadowType !== blockJSON.attributes.textShadowType.default ||
            textShadowH !== blockJSON.attributes.textShadowH.default ||
            textShadowV !== blockJSON.attributes.textShadowV.default ||
            textShadowBlur !== blockJSON.attributes.textShadowBlur.default ||
            textShadowColor !== blockJSON.attributes.textShadowColor.default
        );
    };
    return (
        <PanelBody title={__('Text', 'divi-ajax-filter')} initialOpen={true}>
            <ResetPanel
                isDifferent={isDifferentFromDefault()}
                onReset={resetSettings}
            />
            <TextAlignment
                label={__('Text Alignment', 'divi-ajax-filter')}
                value={textAlign}
                onChange={(val) => setAttributes({ textAlign: val })}
            />

            <TextShadow
                shadowType={textShadowType}
                setShadowType={(val) => setAttributes({ textShadowType: val })}
                shadowH={textShadowH}
                setShadowH={(val) => setAttributes({ textShadowH: val })}
                shadowV={textShadowV}
                setShadowV={(val) => setAttributes({ textShadowV: val })}
                shadowBlur={textShadowBlur}
                setShadowBlur={(val) => setAttributes({ textShadowBlur: val })}
                shadowColor={textShadowColor}
                setShadowColor={(val) =>
                    setAttributes({ textShadowColor: val })
                }
            />
        </PanelBody>
    );
}
