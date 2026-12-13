'use strict';

const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
document.documentElement.classList.add('js-nav');
toggle.hidden = false;

function closeMenu() {
  toggle.setAttribute('aria-expanded', 'false');
  nav.classList.remove('is-open');
}
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
});
nav.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    toggle.focus();
  }
});
document.addEventListener('click', event => { if (!event.target.closest('.header')) closeMenu(); });
matchMedia('(min-width: 900px)').addEventListener('change', closeMenu);

const dialog = document.querySelector('.lightbox');
const image = dialog.querySelector('.lightbox-image');
const caption = document.querySelector('#lightbox-caption');
const title = document.querySelector('#lightbox-title');
const counter = dialog.querySelector('.lightbox-count');
const error = dialog.querySelector('.lightbox-error');
const previous = dialog.querySelector('.lightbox-prev');
const next = dialog.querySelector('.lightbox-next');
const links = [...document.querySelectorAll('[data-gallery]')];
const galleries = new Map();

// Sources come from real HTML links, which also work without JavaScript.
links.forEach(link => {
  const group = link.dataset.gallery;
  if (!galleries.has(group)) galleries.set(group, []);
  const photos = galleries.get(group);
  if (!photos.some(photo => photo.src === link.getAttribute('href'))) {
    photos.push({src: link.getAttribute('href'), caption: link.dataset.caption,
      order: Number(link.dataset.galleryOrder), title: link.dataset.galleryTitle});
  }
});
galleries.forEach(photos => photos.sort((a, b) => a.order - b.order));

let activePhotos = [];
let current = 0;
let origin;

function showPhoto(index) {
  current = (index + activePhotos.length) % activePhotos.length;
  const photo = activePhotos[current];
  error.hidden = true;
  image.src = photo.src;
  image.alt = photo.caption;
  title.textContent = photo.title;
  caption.textContent = photo.caption;
  counter.textContent = `${current + 1} / ${activePhotos.length}`;
  previous.hidden = next.hidden = activePhotos.length < 2;
}

if (typeof dialog.showModal === 'function') {
  links.forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    origin = link;
    activePhotos = galleries.get(link.dataset.gallery);
    showPhoto(activePhotos.findIndex(photo => photo.src === link.getAttribute('href')));
    dialog.showModal();
    document.body.classList.add('modal-open');
    dialog.querySelector('.lightbox-close').focus();
  }));
}
dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
previous.addEventListener('click', () => showPhoto(current - 1));
next.addEventListener('click', () => showPhoto(current + 1));
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPhoto(current + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => {
  document.body.classList.remove('modal-open');
  origin?.focus({preventScroll: true});
});
image.addEventListener('error', () => { error.hidden = false; });
image.addEventListener('load', () => { error.hidden = true; });
