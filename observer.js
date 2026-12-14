// Public itch.io project page. The site never hosts a Windows build.
const projectPublic = true;
document.querySelector('#itch').hidden = !projectPublic;

const previewLink = document.querySelector('#preview');
const viewer = document.querySelector('#viewer');
const caption = document.querySelector('#media-name');
const movie = document.querySelector('#movie');
const still = document.querySelector('#still');
const pager = document.querySelector('.pager');
const photos = Array.from(document.querySelectorAll('.screens a'));
let current = 0;
let trigger;

function openViewer(anchor) {
  trigger = anchor;
  viewer.showModal();
}
function displayPhoto(n) {
  current = (n + photos.length) % photos.length;
  const photo = photos[current];
  still.src = photo.href;
  still.alt = caption.textContent = photo.querySelector('span').textContent;
  pager.querySelector('output').textContent = (current + 1) + ' / ' + photos.length;
}
function plainClick(event) {
  return !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && typeof viewer.showModal === 'function';
}
previewLink.addEventListener('click',event => {
  if (!plainClick(event)) return;
  event.preventDefault();
  caption.textContent = document.documentElement.lang === 'ko' ? 'Alien Observer · 예고편' : 'Alien Observer · Preview';
  still.hidden = pager.hidden = true;
  movie.hidden = false;
  for (const track of movie.textTracks) {
    track.mode = track.language === document.documentElement.lang ? 'showing' : 'disabled';
  }
  openViewer(previewLink);
  movie.play().catch(() => { /* Native controls remain available. */ });
});
photos.forEach((photo,n) => photo.addEventListener('click',event => {
  if (!plainClick(event)) return;
  event.preventDefault();
  movie.hidden = true;
  still.hidden = pager.hidden = false;
  displayPhoto(n);
  openViewer(photo);
}));
pager.querySelector('button:first-child').addEventListener('click',() => displayPhoto(current - 1));
pager.querySelector('button:last-child').addEventListener('click',() => displayPhoto(current + 1));
viewer.addEventListener('keydown',event => {
  if (still.hidden) return;
  if (event.key === 'ArrowRight') displayPhoto(current + 1);
  if (event.key === 'ArrowLeft') displayPhoto(current - 1);
});
viewer.querySelector('.exit').addEventListener('click',() => viewer.close());
viewer.addEventListener('click',event => {
  const rect = viewer.getBoundingClientRect();
  if (event.target === viewer && (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom)) viewer.close();
});
viewer.addEventListener('close',() => {
  movie.pause();
  if (movie.readyState) movie.currentTime = 0;
  trigger?.focus({preventScroll:true});
});
