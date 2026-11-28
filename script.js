document.documentElement.classList.add('js');

const body = document.body;
const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
const toTop = document.querySelector('.to-top');

function closeMobileMenu() {
  if (!menuButton || !mobileMenu) return;
  menuButton.classList.remove('is-open');
  mobileMenu.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Открыть меню');
  body.classList.remove('menu-open');
}

menuButton?.addEventListener('click', () => {
  const shouldOpen = !mobileMenu.classList.contains('is-open');
  menuButton.classList.toggle('is-open', shouldOpen);
  mobileMenu.classList.toggle('is-open', shouldOpen);
  menuButton.setAttribute('aria-expanded', String(shouldOpen));
  menuButton.setAttribute('aria-label', shouldOpen ? 'Закрыть меню' : 'Открыть меню');
  body.classList.toggle('menu-open', shouldOpen);
});

mobileMenu?.querySelectorAll('a, button').forEach((item) => {
  item.addEventListener('click', closeMobileMenu);
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 900) closeMobileMenu();
});

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px' });

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index % 3, 2) * 70}ms`;
    revealObserver.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

const counters = document.querySelectorAll('[data-count]');
let countersStarted = false;

function animateCounters() {
  if (countersStarted) return;
  countersStarted = true;

  counters.forEach((counter) => {
    const finish = Number(counter.dataset.count);
    const duration = 1250;
    const startedAt = performance.now();

    function tick(now) {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.round(finish * eased).toLocaleString('ru-RU');
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  });
}

const impactSection = document.querySelector('.impact');
if (impactSection && 'IntersectionObserver' in window) {
  const counterObserver = new IntersectionObserver((entries, observer) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      animateCounters();
      observer.disconnect();
    }
  }, { threshold: 0.3 });
  counterObserver.observe(impactSection);
} else {
  animateCounters();
}

const tabs = [...document.querySelectorAll('.help-tab')];
const panels = [...document.querySelectorAll('.help-panel')];

function activateTab(tab) {
  const target = tab.dataset.tab;
  tabs.forEach((item) => {
    const isCurrent = item === tab;
    item.classList.toggle('is-active', isCurrent);
    item.setAttribute('aria-selected', String(isCurrent));
    item.tabIndex = isCurrent ? 0 : -1;
  });
  panels.forEach((panel) => {
    panel.hidden = panel.dataset.panel !== target;
  });
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabs.length - 1;
    activateTab(tabs[nextIndex]);
    tabs[nextIndex].focus();
  });
});

const supportDialog = document.querySelector('#support-dialog');
const petDialog = document.querySelector('#pet-dialog');

function openDialog(dialog) {
  if (!dialog) return;
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
  body.classList.add('modal-open');
}

function closeDialog(dialog) {
  if (!dialog) return;
  if (typeof dialog.close === 'function') dialog.close();
  else dialog.removeAttribute('open');
  body.classList.remove('modal-open');
}

document.querySelectorAll('.js-support').forEach((button) => {
  button.addEventListener('click', () => openDialog(supportDialog));
});

document.querySelectorAll('.js-pet').forEach((button) => {
  button.addEventListener('click', () => {
    const petName = button.dataset.pet || 'питомцем';
    const title = petDialog?.querySelector('#pet-title');
    const mailLink = petDialog?.querySelector('.pet-mail');
    if (title) title.textContent = `Познакомиться: ${petName}`;
    if (mailLink) mailLink.href = `mailto:hello@lapy-mira.example?subject=${encodeURIComponent(`Хочу познакомиться: ${petName}`)}`;
    openDialog(petDialog);
  });
});

document.querySelectorAll('.modal').forEach((dialog) => {
  dialog.querySelector('.modal__close')?.addEventListener('click', () => closeDialog(dialog));
  dialog.addEventListener('click', (event) => {
    const bounds = dialog.getBoundingClientRect();
    const outside = event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom;
    if (outside) closeDialog(dialog);
  });
  dialog.addEventListener('close', () => body.classList.remove('modal-open'));
});

document.querySelectorAll('.amounts button').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.amounts button').forEach((item) => item.classList.remove('is-active'));
    button.classList.add('is-active');
  });
});

document.querySelectorAll('.accordion details').forEach((detail) => {
  detail.addEventListener('toggle', () => {
    if (!detail.open) return;
    document.querySelectorAll('.accordion details').forEach((other) => {
      if (other !== detail) other.open = false;
    });
  });
});

const navLinks = [...document.querySelectorAll('.side-nav .nav-link')];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${visible.target.id}`);
    });
  }, { rootMargin: '-30% 0px -55%', threshold: [0, .15, .4] });
  sections.forEach((section) => sectionObserver.observe(section));
}

function updateScrollControls() {
  toTop?.classList.toggle('is-visible', window.scrollY > 600);
}

window.addEventListener('scroll', updateScrollControls, { passive: true });
updateScrollControls();

toTop?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
