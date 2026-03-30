import { applyFilters } from '@wordpress/hooks';

export const isPro = () => !!applyFilters('daf.isPro', false);
