import { __ } from '@wordpress/i18n';
import { BorderBoxControl, RangeControl, Button, Flex, FlexItem, __experimentalBorderRadiusControl as ExperimentalBorderRadiusControl } from '@wordpress/components';
import { BorderRadiusControl as StableBorderRadiusControl } from '@wordpress/block-editor';
import { link, linkOff } from '@wordpress/icons';
import { useState } from '@wordpress/element';

const NativeBorderRadiusControl = StableBorderRadiusControl || ExperimentalBorderRadiusControl || null;

export default function Border({ value = {}, onChange }) {
	const [isLinked, setIsLinked] = useState(true);
	
	const borderValue = {
		color: value.color || '#000000',
		style: value.style || 'solid',
		width: value.width ? `${value.width}px` : '0px',
	};

	const handleBorderChange = (newBorder) => {
		if (!newBorder) {
			onChange({
				...value,
				color: undefined,
				style: undefined,
				width: undefined,
			});
			return;
		}

		onChange({
			...value,
			color: newBorder.color,
			style: newBorder.style,
			width: newBorder.width ? parseInt(newBorder.width) : 0,
		});
	};

	const radiusValue = value.radius ? {
		topLeft: value.radius.topLeft ? `${value.radius.topLeft}px` : '0px',
		topRight: value.radius.topRight ? `${value.radius.topRight}px` : '0px',
		bottomLeft: value.radius.bottomLeft ? `${value.radius.bottomLeft}px` : '0px',
		bottomRight: value.radius.bottomRight ? `${value.radius.bottomRight}px` : '0px',
	} : undefined;

	const handleRadiusChange = (newRadius) => {
		if (!newRadius) {
			onChange({
				...value,
				radius: undefined,
			});
			return;
		}

		onChange({
			...value,
			radius: {
				topLeft: newRadius.topLeft ? parseInt(newRadius.topLeft) : 0,
				topRight: newRadius.topRight ? parseInt(newRadius.topRight) : 0,
				bottomLeft: newRadius.bottomLeft ? parseInt(newRadius.bottomLeft) : 0,
				bottomRight: newRadius.bottomRight ? parseInt(newRadius.bottomRight) : 0,
			},
		});
	};

	const updateRadius = (corner, val) => {
		if (isLinked) {
			onChange({
				...value,
				radius: {
					topLeft: val,
					topRight: val,
					bottomLeft: val,
					bottomRight: val,
				},
			});
		} else {
			onChange({
				...value,
				radius: {
					...value.radius,
					[corner]: val,
				},
			});
		}
	};

	const getLinkedValue = () => {
		if (!value.radius) return 0;
		return value.radius.topLeft || 0;
	};

	const CustomRadiusControl = () => (
		<div style={{ marginTop: '16px' }}>
			<Flex justify="space-between" align="center" style={{ marginBottom: '8px' }}>
				<FlexItem>
					<strong>{__('Border Radius', 'divi-ajax-filter')}</strong>
				</FlexItem>
				<FlexItem>
					<Button
						icon={isLinked ? link : linkOff}
						label={isLinked ? __('Unlink Sides', 'divi-ajax-filter') : __('Link Sides', 'divi-ajax-filter')}
						onClick={() => setIsLinked(!isLinked)}
						isSmall
						variant="secondary"
					/>
				</FlexItem>
			</Flex>

			{isLinked ? (
				<RangeControl
					label={__('All Corners', 'divi-ajax-filter')}
					value={getLinkedValue()}
					onChange={(val) => updateRadius('topLeft', val)}
					min={0}
					max={100}
					__nextHasNoMarginBottom={true}
					__next40pxDefaultSize={true}
				/>
			) : (
				<>
					<RangeControl
						label={__('Top Left', 'divi-ajax-filter')}
						value={value.radius?.topLeft || 0}
						onChange={(val) => updateRadius('topLeft', val)}
						min={0}
						max={100}
						__nextHasNoMarginBottom={true}
						__next40pxDefaultSize={true}
					/>
					<RangeControl
						label={__('Top Right', 'divi-ajax-filter')}
						value={value.radius?.topRight || 0}
						onChange={(val) => updateRadius('topRight', val)}
						min={0}
						max={100}
						__nextHasNoMarginBottom={true}
						__next40pxDefaultSize={true}
					/>
					<RangeControl
						label={__('Bottom Left', 'divi-ajax-filter')}
						value={value.radius?.bottomLeft || 0}
						onChange={(val) => updateRadius('bottomLeft', val)}
						min={0}
						max={100}
						__nextHasNoMarginBottom={true}
						__next40pxDefaultSize={true}
					/>
					<RangeControl
						label={__('Bottom Right', 'divi-ajax-filter')}
						value={value.radius?.bottomRight || 0}
						onChange={(val) => updateRadius('bottomRight', val)}
						min={0}
						max={100}
						__nextHasNoMarginBottom={true}
						__next40pxDefaultSize={true}
					/>
				</>
			)}
		</div>
	);

	return (
        <>
            <BorderBoxControl
                __next40pxDefaultSize
                colors={[
                    { color: '#72aee6', name: 'Blue 20' },
                    { color: '#3582c4', name: 'Blue 40' },
                    { color: '#e65054', name: 'Red 40' },
                    { color: '#8a2424', name: 'Red 70' },
                    { color: '#f2d675', name: 'Yellow 10' },
                    { color: '#bd8600', name: 'Yellow 40' },
                ]}
                enableStyle
                label={__('Border', 'divi-ajax-filter')}
                onChange={handleBorderChange}
                value={borderValue}
            />

            {NativeBorderRadiusControl ? (
                <NativeBorderRadiusControl
                    values={radiusValue}
                    value={radiusValue}
                    onChange={handleRadiusChange}
                />
            ) : (
                <CustomRadiusControl />
            )}
        </>
    );
}
