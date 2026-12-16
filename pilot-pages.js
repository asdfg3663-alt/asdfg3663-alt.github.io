(() => {
  const tabs = [...document.querySelectorAll('.pilot-tabs a')];
  const panels = [...document.querySelectorAll('main > [data-pane]')];
  const film = document.querySelector('#film');
  const preview = document.querySelector('#wall-preview');

  // Sections have shareable URLs. Preserve the earlier #world and #demo deep links.
  function showSection(hash, fromLink = false) {
    const anchor = document.getElementById(hash.slice(1));
    const pane = anchor?.closest('[data-pane]')?.dataset.pane || 'intro';
    const tab = tabs.find(link => link.hash === '#' + pane);
    if (!tab) return;
    if (preview.open) preview.close();
    if (pane !== 'play' && !film.paused) film.pause();
    for (const panel of panels) panel.hidden = panel.dataset.pane !== pane;
    for (const link of tabs) {
      if (link === tab) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    const deep = anchor?.closest('[data-pane]') && anchor.id !== pane;
    if (fromLink) {
      const target = deep ? anchor : document.getElementById(pane);
      target.setAttribute('tabindex', '-1');
      target.focus({preventScroll:true});
    }
    if (deep) anchor.scrollIntoView({block:'start', behavior:'instant'});
    else if (hash || fromLink) window.scrollTo({top:0, behavior:'instant'});
  }

  for (const link of document.querySelectorAll('.pilot-tabs a, main a[href^="#"]')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      showSection(link.hash, true);
    });
  }
  document.querySelector('.skip').addEventListener('click', event => {
    event.preventDefault();
    const target = document.querySelector('main > [data-pane]:not([hidden])');
    target.setAttribute('tabindex', '-1');
    target.focus();
    target.scrollIntoView({block:'start'});
  });
  document.querySelector('footer a[href="#top"]').addEventListener('click', event => {
    event.preventDefault();
    document.querySelector('.pilot-tabs a[aria-current]').focus({preventScroll:true});
    window.scrollTo({top:0, behavior:'instant'});
  });
  window.addEventListener('hashchange', () => {
    showSection(location.hash);
  });
  showSection(location.hash);
  // Native fragment positioning can run after the initial layout.
  window.addEventListener('load', () => {
    if (location.hash && tabs.some(link => link.hash === location.hash) && !preview.open && scrollY <= document.querySelector('main').offsetTop)
      window.scrollTo({top:0, behavior:'instant'});
  }, {once:true});

  for (const button of document.querySelectorAll('[data-preview]')) {
    button.addEventListener('click', () => {
      const card = button.closest('.wallpaper');
      const source = button.querySelector('img');
      const image = preview.querySelector('img');
      const download = preview.querySelector('a');
      image.src = source.src;
      image.alt = source.alt;
      download.href = source.src;
      download.download = card.querySelector('a').download;
      preview.querySelector('strong').textContent = card.querySelector('h3').textContent;
      preview.showModal();
    });
  }
  preview.querySelector('[data-close]').addEventListener('click', () => preview.close());
  preview.addEventListener('click', event => {
    if (event.target === preview) preview.close();
  });
})();
