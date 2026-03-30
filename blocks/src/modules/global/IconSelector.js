import { TextControl } from '@wordpress/components';
import { useState, useMemo } from '@wordpress/element';
import * as WPIcons from '@wordpress/icons';
import './icon-selector-style.css';

const IconSelector = ({ value, onChange }) => {
	const [searchTerm, setSearchTerm] = useState('');

	// Prepare icon list containing both name and SVG
	const iconList = useMemo(() => {
		return Object.entries(WPIcons)
		.filter(([name, icon]) => typeof icon === 'object' && React.isValidElement(icon))
		.map(([name, svg]) => ({ name, svg }));
	}, []);

	// Filter based on search term
	const filteredIcons = iconList.filter((icon) =>
		icon.name.toLowerCase().includes(searchTerm.toLowerCase())
	);

	// If an icon is selected and matches search, place it first
	const selectedIcon =
		value && value.name
		? filteredIcons.find((icon) => icon.name === value.name)
		: null;

	let iconsToShow = filteredIcons;
	if (selectedIcon) {
		iconsToShow = [
		selectedIcon,
		...filteredIcons.filter((icon) => icon.name !== selectedIcon.name),
		];
	}

	return (
		<div className="icon-selector-wrapper">
			<TextControl
				placeholder="Search Icons"
				value={searchTerm}
				onChange={setSearchTerm}
				style={{ marginBottom: '0' }}
				__nextHasNoMarginBottom={true}
				__next40pxDefaultSize={true}
			/>
			<div className="icon-grid">
				{iconsToShow.map((icon) => (
					<div
						key={icon.name}
						className={`icon-item ${value?.name === icon.name ? 'selected' : ''}`}
						onClick={() => onChange({ name: icon.name, svg: icon.svg })}
						title={icon.name}
					>
						{icon.svg}
					</div>
				))}
			</div>
		</div>
	);
};

export default IconSelector;