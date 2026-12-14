(() => {
  const $ = id => document.getElementById(id);
  const korean = () => document.documentElement.lang === 'ko';
  const film = $('film');
  const chapters = Array.from(document.querySelectorAll('.chapters button'));
  const scenes = Array.from(document.querySelectorAll('.switches button'));
  let active = scenes[0];
  function translate() {
    $('note').textContent = active.dataset[korean() ? 'noteKo' : 'noteEn'];
    // English dialogue is already drawn on the recorded flight display.
    for (const track of film.textTracks) {
      track.mode = korean() && track.language === 'ko' ? 'showing' : 'disabled';
    }
  }
  $('language').addEventListener('click', translate);
  translate();

  const media = Array.from(document.querySelectorAll('audio,video'));
  for (const item of media) item.addEventListener('play', () => {
    for (const other of media) if (other !== item) other.pause();
  });
  let pending, serial=0;
  function ready() {
    if (film.readyState>=1) return Promise.resolve();
    return new Promise((resolve,reject) => {
      film.addEventListener('loadedmetadata',resolve,{once:true});
      film.addEventListener('error',reject,{once:true});
    });
  }
  async function prepare() {
    await ready();
    if (film.seekable.length && film.seekable.end(0) > film.duration - .1) return;
    if (!/^https?:$/.test(location.protocol)) return;
    // Only needed on preview hosts without HTTP byte ranges.
    const response = await fetch(film.currentSrc);
    if (!response.ok) throw Error('Video unavailable');
    film.src = URL.createObjectURL(await response.blob());
    await ready();
  }
  chapters.forEach(button => button.addEventListener('click', async () => {
    const id = ++serial;
    try {
      await (pending ||= prepare());
      if (id !== serial) return;
      film.currentTime = Number(button.dataset.frame)/30;
      const box = film.getBoundingClientRect();
      if (box.top < -50 || box.bottom > innerHeight) film.scrollIntoView({block:'center'});
      await film.play();
    } catch {
      pending = null;
      film.focus();
    }
  }));
  film.addEventListener('timeupdate', () => {
    let current;
    for (const b of chapters) if (film.currentTime * 30 >= +b.dataset.frame - 0.01) current=b;
    for (const b of chapters) b.setAttribute('aria-pressed',String(current===b));
  });
  function cut(x) {
    $('wipe').style.setProperty('--cut', x+'%');
    $('position').value = $('wipebar').value = x;
  }
  for (const el of [$('position'),$('wipebar')]) el.oninput = () => cut(el.value);
  scenes.forEach(button => button.addEventListener('click', () => {
    active=button;
    const id=button.dataset.id;
    for (const b of scenes) b.setAttribute('aria-pressed', String(active===b));
    $('old').src = $('prev-img').href = 'assets/proxima/'+id+'-old.webp';
    $('new').src = $('now-img').href = 'assets/proxima/'+id+'-new.webp';
    $('old').alt = $('prev-label').textContent = id === 'radio' ? 'G1-R3 · 01' : 'G1-R2';
    $('wipe').style.aspectRatio = id==='radio' ? '32 / 9' : '16 / 9';
    $('note').textContent = active.dataset[korean() ? 'noteKo' : 'noteEn'];
    cut(50);
  }));

  const modal=$('screen');
  const images=Array.from(document.querySelectorAll('.plates a'));
  let index=0;
  function slide(number) {
    index=(number+images.length)%images.length;
    const photo=images[index].querySelector('img');
    const target=modal.querySelector('img');
    target.src=photo.src;
    target.alt=photo.alt;
    modal.querySelector('span').textContent=(index+1)+' / '+images.length+'　'+photo.alt;
  }
  images.forEach((link,i)=>link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !modal.showModal) return;
    event.preventDefault();
    slide(i);
    modal.showModal();
  }));
  $('back').onclick=()=>slide(index-1);
  $('next').onclick=()=>slide(index+1);
  modal.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight') slide(index+1);
    if(e.key==='ArrowLeft') slide(index-1);
  });
  modal.addEventListener('click', e=>{
    if (e.target===modal) modal.close();
  });
})();
