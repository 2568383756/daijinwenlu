/* The two colourways share the current chapter, filters and playback position. */
(() => {
  const root = document.documentElement;
  const prefKey = 'daijin.atlas.appearance.v1';
  const meta = document.head.querySelector('meta[name="theme-color"]');
  const request = new URL(location.href).searchParams.get('theme');
  const valid = value => value === 'light' || value === 'dark';
  let saved;
  try { saved = localStorage.getItem(prefKey); } catch {}
  function apply(value) {
    root.dataset.theme = value;
    root.style.colorScheme = value;
    meta.content = value === 'light' ? '#fbf7ee' : '#070707';
    for (const button of document.querySelectorAll('[data-appearance]')) {
      button.setAttribute('aria-pressed', String(button.dataset.appearance === value));
    }
    window.dispatchEvent(new CustomEvent('atlas:appearance', {detail: value}));
  }
  apply(valid(request) ? request : valid(saved) ? saved : 'light');
  function mount(container) {
    const choice = document.createElement('div');
    choice.className = 'appearance';
    choice.setAttribute('role','group');
    choice.setAttribute('aria-label','展陈配色');
    choice.innerHTML = '<button type="button" data-appearance="light" aria-label="浅色" title="切换为浅色"><span>浅色</span></button>'+
                       '<button type="button" data-appearance="dark" aria-label="深色" title="切换为深色"><span>深色</span></button>';
    for (const b of choice.children) {
      b.setAttribute('aria-pressed', String(b.dataset.appearance === root.dataset.theme));
      b.addEventListener('click', () => {
        const name = b.dataset.appearance;
        apply(name);
        try { localStorage.setItem(prefKey, name); } catch {}
        const url = new URL(location.href);
        if (url.searchParams.has('theme')) {
          url.searchParams.delete('theme');
          try { history.replaceState(history.state,'',url); } catch {}
        }
      });
    }
    if (container.classList.contains('stage-actions')) container.prepend(choice);
    else container.append(choice);
  }
  addEventListener('storage', e => {
    if (e.key === prefKey && valid(e.newValue)) apply(e.newValue);
  });
  window.djAppearance = { mount };
})();
