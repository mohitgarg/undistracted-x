(async () => {
  const settings = await chrome.storage.sync.get(UX_DEFAULTS);
  const container = document.getElementById('options');
  const master = document.getElementById('enabled');

  function bind(input, id) {
    input.checked = settings[id];
    input.addEventListener('change', () => chrome.storage.sync.set({ [id]: input.checked }));
  }

  function reflectMaster() {
    container.classList.toggle('off', !master.checked);
    for (const input of container.querySelectorAll('input')) input.disabled = !master.checked;
  }

  let group;
  for (const option of UX_OPTIONS) {
    if (option.group !== group) {
      group = option.group;
      const heading = document.createElement('h2');
      heading.textContent = group;
      container.append(heading);
    }
    const label = document.createElement('label');
    const text = document.createElement('span');
    text.textContent = option.label;
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = option.id;
    bind(input, option.id);
    label.append(text, input);
    container.append(label);
  }

  bind(master, 'enabled');
  master.addEventListener('change', reflectMaster);
  reflectMaster();
})();
