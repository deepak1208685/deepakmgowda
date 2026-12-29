const progress = document.querySelector('.scroll-progress');
const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#site-menu');
const year = document.querySelector('#year');
const stage = document.querySelector('#portrait-stage');
const portraitCard = document.querySelector('#portrait-card');
const basePortrait = document.querySelector('#portrait-base');
const revealPortrait = document.querySelector('#portrait-reveal');
const revealToggle = document.querySelector('#reveal-toggle');
const galleryCards = [...document.querySelectorAll('.gallery-card')];
const navLinks = [...document.querySelectorAll('#site-menu a')];

if (year) year.textContent = new Date().getFullYear();

function updateScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progress) progress.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + '%';
}
window.addEventListener('scroll', updateScroll, { passive: true });
updateScroll();

if (menuButton && menu) {
  menuButton.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });
  navLinks.forEach((link) => link.addEventListener('click', () => {
    menu.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open menu');
  }));
}

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((item) => revealObserver.observe(item));

  const activeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => link.classList.toggle('active', link.hash === '#' + entry.target.id));
    });
  }, { rootMargin: '-36% 0px -56% 0px' });
  document.querySelectorAll('main section[id]').forEach((section) => activeObserver.observe(section));
} else {
  document.querySelectorAll('.reveal').forEach((item) => item.classList.add('visible'));
}

if (stage && portraitCard) {
  let frame = 0;
  stage.addEventListener('pointermove', (event) => {
    const bounds = portraitCard.getBoundingClientRect();
    const px = Math.max(0, Math.min(100, (event.clientX - bounds.left) / bounds.width * 100));
    const py = Math.max(0, Math.min(100, (event.clientY - bounds.top) / bounds.height * 100));
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      portraitCard.style.setProperty('--pointer-x', px + '%');
      portraitCard.style.setProperty('--pointer-y', py + '%');
      const stageBounds = stage.getBoundingClientRect();
      const x = (event.clientX - stageBounds.left) / stageBounds.width - 0.5;
      const y = (event.clientY - stageBounds.top) / stageBounds.height - 0.5;
      portraitCard.style.setProperty('--tilt-y', (x * 10).toFixed(2) + 'deg');
      portraitCard.style.setProperty('--tilt-x', (-y * 7).toFixed(2) + 'deg');
      portraitCard.classList.add('is-revealed');
    });
  });
  stage.addEventListener('pointerleave', () => {
    portraitCard.style.setProperty('--tilt-y', '0deg');
    portraitCard.style.setProperty('--tilt-x', '0deg');
    portraitCard.classList.remove('is-revealed');
  });
  stage.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') portraitCard.classList.toggle('is-full-reveal');
  });
}

if (revealToggle && portraitCard) {
  revealToggle.addEventListener('click', () => {
    const isFull = portraitCard.classList.toggle('is-full-reveal');
    revealToggle.setAttribute('aria-pressed', String(isFull));
    revealToggle.innerHTML = isFull ? 'Reset portrait <span>↺</span>' : 'Reveal portrait <span>↗</span>';
  });
}

galleryCards.forEach((card) => {
  card.addEventListener('click', () => {
    const image = card.dataset.image;
    const alt = card.dataset.alt || 'Portrait of Deepak M Gowda';
    if (basePortrait && revealPortrait && image) {
      basePortrait.src = image;
      basePortrait.alt = alt;
      revealPortrait.src = image;
      portraitCard.classList.remove('is-full-reveal', 'is-revealed');
      if (revealToggle) {
        revealToggle.setAttribute('aria-pressed', 'false');
        revealToggle.innerHTML = 'Reveal portrait <span>↗</span>';
      }
    }
    galleryCards.forEach((item) => {
      const selected = item === card;
      item.classList.toggle('is-selected', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
  });
});

document.querySelectorAll('[data-tilt-card]:not(#portrait-card)').forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    card.style.transform = 'perspective(800px) rotateY(' + (x * 6).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg)';
  });
  card.addEventListener('pointerleave', () => { card.style.transform = ''; });
});

const ambient = document.querySelector('.ambient-glow');
if (ambient && window.matchMedia('(pointer:fine)').matches) {
  let pointerFrame = 0;
  window.addEventListener('pointermove', (event) => {
    if (pointerFrame) cancelAnimationFrame(pointerFrame);
    pointerFrame = requestAnimationFrame(() => {
      ambient.style.setProperty('--glow-x', event.clientX + 'px');
      ambient.style.setProperty('--glow-y', event.clientY + 'px');
    });
  }, { passive: true });
}