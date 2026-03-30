import { __ } from '@wordpress/i18n';
import { Popover } from '@wordpress/components';
import { useState, useRef } from '@wordpress/element';
import './upgrade-to-pro.css';

export default function UpgradeToPro({
    title,
    description = __(
        'This feature is not available with the free version. Please upgrade to pro to get all the advanced features.',
        'wp-enhanced-ajax-filter-blocks'
    ),
}) {
    const [popoverAnchor, setPopoverAnchor] = useState(null);
    const h2Ref = useRef(null);
    return (
        <>
            <button
                className='pro-feature'
                ref={h2Ref}
                style={{ cursor: 'pointer' }}
                onClick={() => setPopoverAnchor(h2Ref.current)}
            >
                pro
            </button>
            {popoverAnchor && (
                <Popover
                    anchor={popoverAnchor}
                    onClose={() => setPopoverAnchor(null)}
                    noArrow={false}
                    placement='top-end'
                    offset={10}
                >
                    <div className='pro-tooltip-content'>
                        <span className='tooltip-title'>{title}</span>
                        <span>{description}</span>
                        <a
                            href='https://wpenhanced.com/products/wp-enhanced-ajax-filter-blocks-pro'
                            target='_blank'
                            rel='noopener noreferrer'
                            className='upgrade-btn'
                            style={{}}
                        >
                            Upgrade to PRO
                        </a>
                    </div>
                </Popover>
            )}
        </>
    );
}
