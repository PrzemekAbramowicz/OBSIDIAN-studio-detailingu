export function initNavigation() {
  const header = document.querySelector<HTMLElement>('[data-header]');
  const toggle = header?.querySelector<HTMLButtonElement>('.menu-toggle');
  const nav = header?.querySelector<HTMLElement>('.site-nav');
  if (!header || !toggle || !nav) return;

  const mobile = window.matchMedia('(max-width: 1000px)');
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  const setOpen = (open: boolean, restoreFocus = false) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
    nav.classList.toggle('is-open', open);
    nav.inert = mobile.matches && !open;

    if (restoreFocus) toggle.focus({ preventScroll: true });
    if (open) {
      requestAnimationFrame(() => {
        if (isOpen()) nav.querySelector('a')?.focus({ preventScroll: true });
      });
    }
  };

  header.classList.add('is-enhanced');
  toggle.hidden = false;
  setOpen(false);
  mobile.addEventListener('change', () => setOpen(false));

  const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  toggle.addEventListener('click', () => setOpen(!isOpen()));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) setOpen(false, true);
  });
  document.addEventListener('pointerdown', (event) => {
    if (isOpen() && event.target instanceof Node && !header.contains(event.target)) setOpen(false);
  });
  header.addEventListener('focusout', (event) => {
    if (isOpen() && event.relatedTarget instanceof Node && !header.contains(event.relatedTarget)) {
      setOpen(false);
    }
  });
  nav.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || !isOpen()) return;
    const link = event.target.closest('a');
    const section = link && document.getElementById(link.hash.slice(1));
    if (!section) return;

    section.tabIndex = -1;
    setOpen(false);
    section.focus({ preventScroll: true });
  });
}
