export function initGallery() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-gallery]')];
  const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox]');
  const figure = dialog?.querySelector('figure');
  const photo = figure?.querySelector('img');
  const caption = figure?.querySelector('figcaption');
  if (!links.length || !dialog || !figure || !photo || !caption) return;

  let activeIndex = 0;
  let returnFocus: HTMLAnchorElement | undefined;
  let pointerStart: { x: number; y: number } | undefined;

  const show = (index: number) => {
    activeIndex = (index + links.length) % links.length;
    const link = links[activeIndex];
    if (!link) return;

    photo.src = link.href;
    photo.alt = link.querySelector('img')?.alt ?? '';
    const title = link.parentElement?.querySelector('figcaption')?.firstElementChild?.textContent ?? '';
    caption.textContent = `${title} · ${activeIndex + 1} / ${links.length}`;
  };

  links.forEach((link, index) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      returnFocus = link;
      show(index);
      dialog.showModal();
    });
  });

  dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-prev]')?.addEventListener('click', () => show(activeIndex - 1));
  dialog.querySelector('[data-next]')?.addEventListener('click', () => show(activeIndex + 1));
  dialog.addEventListener('close', () => returnFocus?.focus());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(activeIndex - 1);
    if (event.key === 'ArrowRight') show(activeIndex + 1);
  });

  figure.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch' && event.isPrimary) {
      pointerStart = { x: event.clientX, y: event.clientY };
    }
  });
  figure.addEventListener('pointerup', (event) => {
    if (!pointerStart || event.pointerType !== 'touch' || !event.isPrimary) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(activeIndex + (dx > 0 ? -1 : 1));
    pointerStart = undefined;
  });
  figure.addEventListener('pointercancel', () => {
    pointerStart = undefined;
  });
}
