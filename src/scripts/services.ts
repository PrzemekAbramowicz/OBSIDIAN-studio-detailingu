export function initServices() {
  const services = document.querySelector('.services__body');
  const select = document.querySelector<HTMLSelectElement>('#service');
  if (!services || !select) return;

  const entries = [...services.querySelectorAll<HTMLDetailsElement>('.service')].flatMap((service) => {
    const content = service.querySelector<HTMLElement>('.service__content');
    const photo = content?.querySelector<HTMLElement>('.service__photo');
    const image = photo?.querySelector('img');
    return content && photo && image ? [{ service, content, photo, image }] : [];
  });
  const desktop = window.matchMedia('(min-width: 801px)');
  const preview = document.createElement('div');
  preview.className = 'services__preview media-frame';
  type Entry = (typeof entries)[number];
  let shown: Entry | undefined;

  const showPhoto = async (entry: Entry) => {
    if (!desktop.matches || shown === entry) return;

    if (shown) {
      entry.image.loading = 'eager';
      try {
        await entry.image.decode();
      } catch {
        return;
      }
      if (!desktop.matches || !entry.service.open || shown === entry) return;
    }

    for (const candidate of entries) {
      candidate.photo.classList.toggle('is-current', candidate === entry);
      candidate.photo.classList.toggle('is-previous', candidate === shown);
      candidate.photo.inert = candidate !== entry;
    }
    shown = entry;
  };

  const placePhotos = () => {
    if (desktop.matches) {
      services.append(preview);
      for (const { photo } of entries) preview.append(photo);
      const open = entries.find(({ service }) => service.open);
      if (open) void showPhoto(open);
    } else {
      for (const { photo, content } of entries) {
        content.append(photo);
        photo.classList.remove('is-current', 'is-previous');
        photo.inert = false;
      }
      preview.remove();
      shown = undefined;
    }
  };

  for (const entry of entries) {
    entry.content.inert = !entry.service.open;
    entry.service.addEventListener('toggle', () => {
      entry.content.inert = !entry.service.open;
      if (entry.service.open) void showPhoto(entry);
    });
  }
  desktop.addEventListener('change', placePhotos);
  placePhotos();

  services.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const summary = event.target.closest('summary');
    if (summary?.parentElement instanceof HTMLDetailsElement && summary.parentElement.open) {
      event.preventDefault();
      return;
    }

    const serviceId = event.target.closest<HTMLElement>('[data-service]')?.dataset.service;
    if (!serviceId) return;

    select.value = serviceId;
    select.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
