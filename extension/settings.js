// Shared by the content script and the popup. Each option's id doubles as the
// token that content.css matches in <html data-ux-hide="...">.
globalThis.UX_OPTIONS = [
  { group: 'Feed', id: 'for-you', label: 'Hide For You', on: true },
  { group: 'Feed', id: 'recent', label: 'Sort Following by Recent', on: true },
  { group: 'Feed', id: 'ads', label: 'Hide ads', on: true },
  { group: 'Feed', id: 'suggestions', label: 'Hide suggestions', on: true },
  { group: 'Page', id: 'right-column', label: 'Hide right column', on: true },
  { group: 'Page', id: 'trends', label: 'Hide trends on Explore', on: true },
  { group: 'Page', id: 'drawers', label: 'Hide floating Grok and chat', on: true },
  { group: 'Left menu', id: 'nav-search', label: 'Hide Explore / search', on: false },
  { group: 'Left menu', id: 'nav-notifications', label: 'Hide Notifications', on: true },
  { group: 'Left menu', id: 'nav-messages', label: 'Hide Messages', on: true },
  { group: 'Left menu', id: 'nav-saved', label: 'Hide Bookmarks and Lists', on: false },
  { group: 'Left menu', id: 'nav-more', label: 'Hide More', on: false },
  { group: 'Left menu', id: 'nav-other', label: 'Hide everything else', on: true },
];

globalThis.UX_DEFAULTS = Object.fromEntries([
  ['enabled', true],
  ...globalThis.UX_OPTIONS.map((option) => [option.id, option.on]),
]);
