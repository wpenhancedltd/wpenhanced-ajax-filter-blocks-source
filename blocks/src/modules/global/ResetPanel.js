import { __ } from '@wordpress/i18n';
import { Flex, Tooltip, Button } from '@wordpress/components';
import { RotateCcw } from "lucide-react";

export default function ResetPanel({ isDifferent, onReset }) {
    if (!isDifferent) return null;
    return (
        <p>
            <Flex
                className="reset-button-container"
                direction="row"
                justify="flex-end"
                gap="0px"
            >
                <Button icon={<RotateCcw />} onClick={onReset} size="small" />
                <Tooltip text={__("Reset to Default", "divi-ajax-filter")}>
                    <span
                        className="dashicons dashicons-editor-help"
                        style={{ cursor: "pointer", marginLeft: "5px" }}
                    ></span>
                </Tooltip>
            </Flex>
        </p>
    );
}