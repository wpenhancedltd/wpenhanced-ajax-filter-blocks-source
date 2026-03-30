import { useSelect } from '@wordpress/data';

/**
 * Custom hook to get the current preview device type in Gutenberg editor.
 * @returns {'Desktop' | 'Tablet' | 'Mobile'} Current device type.
 */
export const usePreviewDeviceType = () => {
  return useSelect((select) => {
    const editPost = select('core/edit-post');

    if (typeof editPost?.__experimentalGetPreviewDeviceType === 'function') {
      return editPost.__experimentalGetPreviewDeviceType();
    }

    return 'Desktop';
  }, []);
};
