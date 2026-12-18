(() => {
  const tabs = [...document.querySelectorAll('.pilot-tabs a')];
  const panels = [...document.querySelectorAll('main > [data-pane]')];
  const film = document.querySelector('#film');
  const preview = document.querySelector('#wall-preview');
  const guide = document.querySelector('#site-guide');

  // Sections have shareable URLs. Preserve the earlier #world and #demo deep links.
  function showSection(hash, fromLink = false) {
    const anchor = document.getElementById(hash.slice(1));
    const pane = anchor?.closest('[data-pane]')?.dataset.pane || 'intro';
    const tab = tabs.find(link => link.hash === '#' + pane);
    if (!tab) return;
    if (preview.open) preview.close();
    if (guide?.open) guide.close();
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

  // Leave the channel link available even if the browser lacks modal dialogs.
  if (!guide?.showModal) return;
  const bookmark = document.querySelector('[data-guide="bookmark"]');
  const status = guide.querySelector('[role="status"]');
  const address = guide.querySelector('.guide-url a');
  address.href = address.textContent = document.querySelector('link[rel="canonical"]').href;
  const text = (en, ko) => document.documentElement.lang === 'ko' ? ko : en;
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const samsung = /SamsungBrowser/.test(ua);

  function bookmarkTip() {
    if (ios && /CriOS/.test(ua)) return text('Tap More (…) → Add to Bookmarks.', '더보기(…) → 북마크에 추가를 누르세요.');
    if (ios) return text('In Safari, tap Share → Add to Favorites, then Save.', 'Safari에서 공유 → 즐겨찾기에 추가 → 저장을 누르세요.');
    if (samsung) return text('Tap the star beside the address to bookmark this page.', '주소 옆의 별표를 눌러 북마크에 추가하세요.');
    if (android) return text('Open the browser menu (⋮) and tap the star or Add bookmark.', '브라우저 메뉴(⋮)에서 별표 또는 북마크 추가를 누르세요.');
    return text('Press these keys to bookmark this page, or drag the link below to your bookmarks bar to save the homepage.',
      '단축키를 눌러 현재 페이지를 저장하세요. 아래 링크를 즐겨찾기 모음으로 끌어 놓으면 홈페이지 첫 화면을 저장할 수 있습니다.');
  }
  guide.querySelector('.guide-keys').hidden = ios || android;
  if (/Macintosh/.test(ua)) guide.querySelector('kbd').textContent = '⌘';

  bookmark.addEventListener('click', () => {
    guide.querySelector('#guide-title').textContent = bookmark.textContent.trim();
    guide.querySelector('#bookmark-tip').textContent = bookmarkTip();
    status.textContent = '';
    guide.showModal();
  });
  guide.querySelector('.guide-close').addEventListener('click', () => guide.close());
  guide.addEventListener('click', event => {
    if (event.target === guide) guide.close();
  });
  guide.querySelector('.guide-url button').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address.href);
      status.textContent = text('Homepage link copied.', '홈페이지 주소를 복사했습니다.');
    } catch {
      window.getSelection()?.selectAllChildren(address);
      status.textContent = text('Copy the selected link manually.', '선택한 주소를 직접 복사하세요.');
    }
  });
  bookmark.hidden = false;
})();
