(() => {
  const root = document.documentElement;
  const SORT_TIMEOUT_MS = 1500;
  let settings = { ...UX_DEFAULTS };
  let scheduled = false;
  let sortHandled = false; // one attempt per visit to Home, so a failure can't loop
  let lastPage;

  const isOn = (id) => settings.enabled && settings[id];

  function pageType(path) {
    if (path === '/home') return 'home';
    if (/^\/explore(\/|$)/.test(path)) return 'explore';
    if (/^\/[^/]+\/status\/\d+/.test(path)) return 'post';
    return 'other';
  }

  function setAttribute(element, name, value) {
    if (element.getAttribute(name) !== value) element.setAttribute(name, value);
  }

  function applySettings() {
    const active = UX_OPTIONS.filter((option) => isOn(option.id)).map((option) => option.id);
    setAttribute(root, 'data-ux-hide', active.join(' '));
  }

  function waitFor(find) {
    return new Promise((resolve) => {
      const started = Date.now();
      (function check() {
        const found = find();
        if (found || Date.now() - started > SORT_TIMEOUT_MS) resolve(found || null);
        else setTimeout(check, 50);
      })();
    });
  }

  // The selected Following tab opens a menu holding Popular and Recent.
  async function sortByRecent(tab) {
    const trigger = tab.matches('[aria-haspopup]') ? tab : tab.querySelector('[aria-haspopup]');
    if (!trigger) return;
    root.setAttribute('data-ux-sorting', '');
    try {
      trigger.click();
      const items = await waitFor(() => {
        const found = document.querySelectorAll('[role="menu"] [role^="menuitem"]');
        return found.length ? [...found] : null;
      });
      if (!items) return;
      // Match by name first; with exactly two entries Recent is the second in any language.
      const recent = items.find((item) => /\b(recent|latest)\b/i.test(item.textContent))
        ?? (items.length === 2 ? items[1] : null);
      if (recent) recent.click();
      else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    } finally {
      root.removeAttribute('data-ux-sorting');
    }
  }

  function updateHome() {
    // Tab names are translated, so rely on order: For You, Following, then pinned Lists.
    const tabs = document.querySelectorAll('[data-testid="primaryColumn"] [role="tablist"] [role="tab"]');
    if (tabs.length < 2) return;
    const [forYou, following] = tabs;
    const wrapper = forYou.closest('[role="presentation"]') ?? forYou;
    if (!wrapper.hasAttribute('data-ux-for-you')) wrapper.setAttribute('data-ux-for-you', '');

    if (isOn('for-you') && forYou.getAttribute('aria-selected') === 'true') {
      following.click();
      return; // the resulting mutation brings us back here
    }
    if (isOn('recent') && !sortHandled && following.getAttribute('aria-selected') === 'true') {
      sortHandled = true;
      sortByRecent(following);
    }
  }

  function update() {
    scheduled = false;
    const page = pageType(location.pathname);
    if (page !== lastPage) {
      lastPage = page;
      sortHandled = false;
      setAttribute(root, 'data-ux-page', page);
    }
    if (page === 'home') updateHome();
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }

  applySettings(); // defaults first, so clutter never flashes before storage answers
  update();
  new MutationObserver(schedule).observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['aria-selected'],
  });

  chrome.storage.sync.get(UX_DEFAULTS).then((stored) => {
    settings = stored;
    applySettings();
    schedule();
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    for (const [id, change] of Object.entries(changes)) settings[id] = change.newValue ?? UX_DEFAULTS[id];
    if (changes.recent || changes.enabled) sortHandled = false;
    applySettings();
    schedule();
  });
})();
