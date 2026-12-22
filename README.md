# Undistracted for X

A Chrome extension that reduces X to the posts of the people you follow, newest first.

By default it:

- hides For You, opens Following and sorts it by Recent
- hides ads and suggestion blocks in the feed
- removes the right column (Today's News, What's happening, Who to follow)
- turns Explore into a plain search page
- trims the left menu to Home, Search, Bookmarks, Lists, Profile and More

Click the toolbar icon to change any of this or to pause the extension.

## Install

1. Download the zip from the latest release and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped folder.

To update, replace the folder's contents and click the reload icon on the extension's card.

## Privacy

It runs only on x.com, makes no network requests and collects nothing. Its settings are stored in Chrome's own synced storage.

## Development

There is no build step: load the `extension` folder directly.

- `settings.js` lists the options and their defaults
- `content.css` holds the hiding rules, one token per option
- `content.js` applies the options, picks the Following tab and sets the sort order

Run the tests with `npm install`, `npx playwright install chromium` and `npm test`. They load the extension in Chromium against `tests/fixture.html`, a hand-written copy of X's structure, so a passing run does not prove that the live site hasn't changed.

To release, raise `version` in `extension/manifest.json`, then push a matching tag such as `v0.1.0`.

## License

MIT. Not affiliated with or endorsed by X Corp.
