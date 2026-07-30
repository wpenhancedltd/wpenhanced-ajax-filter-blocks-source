/**
 * User-facing copy for shared collection profile UI (self-hosted Typesense vs Cloud index).
 */
export const TYPESENSE_PROFILE_COPY = {
  collectionUnit: 'Typesense collection',
  introHostedNote: '',
  addCollectionHeading: 'Add a Typesense collection',
  deleteFooterNote:
    'Delete removes the profile from plugin settings and saves automatically. You can optionally remove the matching collection from Typesense. Setup and sync use saved profiles when present, otherwise the suggestions above.',
  collectionNameHelp: 'Typesense collection slug. Default: daf_{post_type}.',
  metaFieldsIntro:
    'Choose post meta keys to store in Typesense as optional meta_* string fields.',
  wooFieldsIntro: 'Built-in product fields synced into Typesense when selected.',
  setupSuccessFallback: 'Typesense collections are ready.',
};

export const CLOUD_INDEX_PROFILE_COPY = {
  collectionUnit: 'index collection',
  introHostedNote: ' on Divi Engine\'s hosted catalog index',
  addCollectionHeading: 'Add a collection',
  deleteFooterNote:
    'Delete removes the profile from plugin settings and saves automatically. You can optionally remove the matching collection from your hosted index. Setup and sync use saved profiles when present, otherwise the suggestions above.',
  collectionNameHelp:
    'Collection slug for this post type. Divi Engine adds your site prefix when the collection is created.',
  metaFieldsIntro:
    'Choose post meta keys to store in your index as optional meta_* string fields.',
  wooFieldsIntro: 'Built-in product fields synced into your index when selected.',
  setupSuccessFallback: 'Index collections are ready.',
};
