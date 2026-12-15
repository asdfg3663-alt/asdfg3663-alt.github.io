(() => {
  const film = document.querySelector('#film');
  const start = document.querySelector('.start-film');
  const chapters = [...document.querySelectorAll('.chapters button')];
  const clips = [...document.querySelectorAll('#world video')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  const paused = new WeakSet();

  function highlight() {
    const t = film.currentTime;
    const current = chapters.filter(button => +button.dataset.at <= t).pop();
    chapters.forEach(button => button.setAttribute('aria-current', String(t < 55 && button === current)));
  }
  function playAt(t) {
    if (Number.isFinite(t)) film.currentTime = t;
    film.play().catch(() => {start.hidden = !film.paused;});
    if (window.innerWidth < 941 && film.getBoundingClientRect().top < 0) {
      film.scrollIntoView({block:'center', behavior:'instant'});
    }
  }
  start.hidden = false;
  start.addEventListener('click', () => playAt(0));
  chapters.forEach(button => button.addEventListener('click', () => playAt(+button.dataset.at)));
  document.querySelector('.hero-actions .watch').addEventListener('click', () => playAt(0));
  film.addEventListener('play', () => {start.hidden = true;});
  film.addEventListener('ended', () => {start.hidden = false;});
  ['timeupdate','seeked','loadedmetadata'].forEach(event => film.addEventListener(event, highlight));
  highlight();

  function updateClip(v) {
    if (!visible.has(v) || document.hidden || reduced.matches) {
      v.pause();
    } else if (!paused.has(v)) {
      v.play().catch(() => {}); // Browsers may require the native play control.
    }
  }
  function translateClips() {
    const ko = document.documentElement.lang === 'ko';
    for (const v of clips) {
      const localized = ko ? v.dataset.korean : v.dataset.english;
      if (localized && v.getAttribute('src') !== localized) {
        v.poster = localized.replace('.mp4','.webp');
        v.setAttribute('src', localized);
        updateClip(v);
      }
    }
  }
  translateClips();
  document.querySelector('#language').addEventListener('click', translateClips);
  const observer = new IntersectionObserver(entries => {
    for (const {target, intersectionRatio} of entries) {
      if (intersectionRatio >= .33) {
        visible.add(target);
        target.preload = 'metadata';
      } else {
        visible.delete(target);
      }
      updateClip(target);
    }
  }, {threshold:[0,.33]});
  clips.forEach(v => {
    v.addEventListener('pause', () => {
      if (visible.has(v) && !document.hidden && !reduced.matches && v.readyState >= 2) paused.add(v);
    });
    v.addEventListener('play', () => paused.delete(v));
    observer.observe(v);
  });
  const sync = () => clips.forEach(updateClip);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
})();
