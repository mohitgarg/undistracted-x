// Loads the real extension in Chromium and serves tests/fixture.html as x.com.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { chromium } = require('playwright');

const extension = path.join(__dirname, '..', 'extension');
const fixture = fs.readFileSync(path.join(__dirname, 'fixture.html'), 'utf8');
let context;
let profile;
let popup;

before(async () => {
  profile = fs.mkdtempSync(path.join(os.tmpdir(), 'undistracted-x-'));
  context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium',
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
  });
  await context.route('https://x.com/**', (route) => route.fulfill({ contentType: 'text/html', body: fixture }));

  const page = await context.newPage();
  await page.goto('chrome://extensions');
  const id = await page.evaluate(async () =>
    (await chrome.developerPrivate.getExtensionsInfo()).find((item) => item.name === 'Undistracted for X').id);
  popup = page;
  await popup.goto(`chrome-extension://${id}/popup.html`);
});

after(async () => {
  await context?.close();
  fs.rmSync(profile, { recursive: true, force: true });
});

async function open(url) {
  const page = await context.newPage();
  await page.goto(`https://x.com${url}`);
  return page;
}

async function expectVisible(page, expected) {
  for (const [id, visible] of Object.entries(expected)) {
    await page.locator(`#${id}`).waitFor({ state: visible ? 'visible' : 'hidden', timeout: 3000 })
      .catch(() => assert.fail(`#${id} should be ${visible ? 'visible' : 'hidden'}`));
  }
}

test('home shows Following, sorted by Recent, without clutter', async () => {
  const page = await open('/home');
  await page.waitForFunction(() => window.sort === 'recent', null, { timeout: 3000 });
  await expectVisible(page, {
    'tab-foryou': false, 'tab-following': true, 'tab-list': true,
    post: true, 'post-after': true, ad: false, 'suggest-heading': false, 'suggest-user': false, right: false,
    'nav-home': true, 'nav-explore': true, 'nav-bookmarks': true, 'nav-lists': true, 'nav-profile': true,
    'nav-more': true, 'post-button': true,
    'nav-notifications': false, 'nav-messages': false, 'nav-grok': false, 'nav-premium': false,
  });
  assert.equal(await page.evaluate(() => window.menuOpens), 1);
  await page.close();
});

test('a pinned list can be selected without being switched back', async () => {
  const page = await open('/home');
  await page.waitForFunction(() => window.sort === 'recent');
  await page.click('#tab-list [role=tab]');
  await page.waitForTimeout(300);
  assert.equal(await page.getAttribute('#tab-list [role=tab]', 'aria-selected'), 'true');
  await page.close();
});

test('explore keeps search and loses trends', async () => {
  const page = await open('/explore');
  await expectVisible(page, { search: true, 'tab-foryou': false, post: false });
  await page.close();
});

test('account lists on other pages stay visible', async () => {
  const page = await open('/someone/following');
  await expectVisible(page, { 'suggest-user': true, 'tab-foryou': true });
  await page.close();
});

test('discover more under a post is hidden', async () => {
  const page = await open('/someone/status/123');
  await expectVisible(page, { post: true, 'suggest-heading': false, 'post-after': false });
  await page.close();
});

test('popup switches apply to an open tab', async () => {
  const page = await open('/home');
  await expectVisible(page, { 'nav-notifications': false });
  await popup.uncheck('#nav-notifications');
  await expectVisible(page, { 'nav-notifications': true, right: false });
  await popup.uncheck('#enabled');
  await expectVisible(page, { right: true, ad: true, 'tab-foryou': true, 'nav-grok': true });
  await popup.check('#enabled');
  await popup.check('#nav-notifications');
  await expectVisible(page, { right: false, 'nav-notifications': false });
  await page.close();
});
