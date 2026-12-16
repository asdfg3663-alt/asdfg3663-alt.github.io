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

  // The browser owns bookmarks and startup preferences. Show native steps
  // and offer the canonical address even when a section URL is open.
  if (!guide?.showModal) return;
  const tools = document.querySelector('.site-tools');
  const browser = guide.querySelector('#guide-browser');
  const status = guide.querySelector('[role="status"]');
  const address = guide.querySelector('.guide-url a');
  address.href = address.textContent = document.querySelector('link[rel="canonical"]').href;
  const text = (en, ko) => document.documentElement.lang === 'ko' ? ko : en;
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const samsung = /SamsungBrowser/.test(ua);

  // Detection just preselects a guide. The reader can switch browsers.
  function defaultBrowser() {
    if (ios) return 'ios';
    if (samsung) return 'samsung';
    if (android) return /Chrome\//.test(ua) && !/EdgA|OPR/.test(ua) ? 'android' : 'other';
    if (/Edg\//.test(ua)) return 'edge';
    if (/Firefox\//.test(ua)) return 'firefox';
    if (/Chrome\//.test(ua)) return 'chrome';
    if (/Safari\//.test(ua)) return 'safari';
    return 'other';
  }
  browser.value = defaultBrowser();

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

  function showSteps() {
    const steps = {
      chrome: [
        text('Open Chrome Settings → On startup.', 'Chrome 설정 → 시작 그룹으로 이동하세요.'),
        text('Choose Open a specific page or set of pages → Add a new page.', '특정 페이지 또는 페이지 모음 열기 → 새 페이지 추가를 선택하세요.'),
        text('Paste the link below and click Add.', '아래 주소를 복사해 붙여넣고 추가를 누르세요.')
      ],
      edge: [
        text('Open Settings → Start, home, and new tabs.', '설정 → 시작, 홈 및 새 탭 페이지로 이동하세요.'),
        text('Under When Edge starts, choose Open these pages → Add a new page.', 'Edge 시작 시 열 페이지를 지정하고 새 페이지 추가를 선택하세요.'),
        text('Paste the link below and click Add.', '아래 주소를 복사해 붙여넣고 추가를 누르세요.')
      ],
      firefox: [
        text('Go to Settings → Home → Homepage and new windows.', '설정 → 홈 → 홈페이지와 새 창으로 이동하세요.'),
        text('Select Custom URLs and paste the link below.', '사용자 지정 URL을 선택하고 아래 주소를 붙여넣으세요.'),
        text('If Firefox restores your tabs, turn off Open previous windows and tabs in General.', '이전 탭이 다시 열린다면 일반 설정에서 이전 창과 탭 열기를 끄세요.')
      ],
      safari: [
        text('In Safari → Settings → General, paste the link below into Homepage.', 'Safari → 설정 → 일반의 홈페이지 칸에 아래 주소를 붙여넣으세요.'),
        text('Set New windows open with to Homepage.', '새로운 윈도우에서 열기 항목을 홈페이지로 설정하세요.')
      ],
      android: [
        text('In Chrome, tap ⋮ → Settings → Homepage.', 'Chrome에서 ⋮ → 설정 → 홈페이지를 누르세요.'),
        text('Turn it on and paste the link below as the custom address. Tap Home to open it.', '홈페이지를 켜고 맞춤 주소에 아래 링크를 붙여넣으세요. 홈 버튼을 누르면 열립니다.')
      ],
      samsung: [
        text('Open Menu → Settings → Homepage.', '메뉴 → 설정 → 홈페이지를 누르세요.'),
        text('Choose Custom, paste the link below and save.', '사용자 지정을 선택하고 아래 주소를 붙여넣은 뒤 저장하세요.')
      ],
      ios: [
        text('Use a Home Screen shortcut on iPhone or iPad. Open the link below in Safari.', 'iPhone과 iPad에서는 홈 화면 바로가기를 이용하세요. Safari에서 아래 주소를 여세요.'),
        text('Tap Share → Add to Home Screen → Add.', '공유 → 홈 화면에 추가 → 추가를 누르세요.')
      ],
      other: [
        text('Look for Startup or Homepage in your browser settings.', '브라우저 설정에서 시작 페이지 또는 홈페이지를 찾으세요.'),
        text('If a custom page is available, paste the link below and save it.', '페이지를 직접 지정할 수 있다면 아래 주소를 붙여넣고 저장하세요.')
      ]
    };
    guide.querySelector('#guide-steps').replaceChildren(...steps[browser.value].map(step => {
      const li = document.createElement('li');
      li.textContent = step;
      return li;
    }));
    const tip = guide.querySelector('#home-tip');
    tip.hidden = !['chrome', 'edge'].includes(browser.value);
    tip.textContent = browser.value === 'chrome'
      ? text('For the Home button, use Settings → Appearance → Show home button and enter the same link.',
        '홈 버튼에도 연결하려면 설정 → 모양 → 홈 버튼 표시에 같은 주소를 입력하세요.')
      : text('For the Home button, enter the same link under Home button on that settings page.',
        '홈 버튼에도 연결하려면 같은 설정 화면의 홈 버튼 항목에 이 주소를 입력하세요.');
  }
  browser.addEventListener('change', showSteps);
  for (const button of tools.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      const bookmark = button.dataset.guide === 'bookmark';
      guide.querySelector('#guide-title').textContent = button.textContent.trim();
      guide.querySelector('#bookmark-guide').hidden = !bookmark;
      guide.querySelector('#home-guide').hidden = bookmark;
      if (bookmark) guide.querySelector('#bookmark-tip').textContent = bookmarkTip();
      else showSteps();
      status.textContent = '';
      guide.showModal();
    });
  }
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
  tools.hidden = false;
})();
