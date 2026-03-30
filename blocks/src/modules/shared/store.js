import { registerStore } from '@wordpress/data';

const STORE_KEY = 'divi-ajax-filter/shared';

// Use window-level flag to track registration across module imports
const REGISTRATION_FLAG = '__divi_ajax_filter_shared_store_registered__';

const DEFAULT_STATE = {
    showFilterParameters: null,
    filterPostItemsAttributes: null
};

const actions = {
    setShowFilterParameters(data) {
        return {
            type: 'SET_SHOW_FILTER_PARAMETERS',
            data,
        };
    },
    setFilterPostItemsAttributes(data) {
        return {
            type: 'SET_FILTER_POST_ITEMS_ATTRIBUTES',
            data,
        };
    },
};

const reducer = (state = DEFAULT_STATE, action) => {
    switch (action.type) {
        case 'SET_SHOW_FILTER_PARAMETERS':
            return {
                ...state,
                showFilterParameters: action.data,
            };
        case 'SET_FILTER_POST_ITEMS_ATTRIBUTES':
            return {
                ...state,
                filterPostItemsAttributes: action.data,
            };
        default:
            return state;
    }
};

const selectors = {
    getShowFilterParameters(state) {
        return state.showFilterParameters;
    },
    getFilterPostItemsAttributes(state) {
        return state.filterPostItemsAttributes;
    },
};

// Only register the store if it hasn't been registered yet
// Check both window flag and try-catch to handle all scenarios
if (!window[REGISTRATION_FLAG]) {
    try {
        registerStore(STORE_KEY, {
            reducer,
            actions,
            selectors,
        });
        // Mark as registered on window to prevent future registrations
        window[REGISTRATION_FLAG] = true;
    } catch (error) {
        // If store is already registered, mark flag and continue
        // This handles cases where store was registered by another module import
        if (error.message && error.message.includes('already registered')) {
            window[REGISTRATION_FLAG] = true;
        } else {
            // Log other errors for debugging
            console.warn('Error registering divi-ajax-filter/shared store:', error);
        }
    }
}

export default actions;