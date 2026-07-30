/**
 * Webpack entry: live search frontend (Search Posts + site forms).
 */
import '../../css/dmach-live-search.css';
import jQuery from 'jquery';
import { bootLiveSearchJquery } from './controller.js';

bootLiveSearchJquery(jQuery);
