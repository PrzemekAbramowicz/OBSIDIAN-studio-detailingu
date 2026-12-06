import { initComparison } from './comparison';
import { initContact } from './contact';
import { initGallery } from './gallery';
import { initNavigation } from './navigation';
import { initServices } from './services';

initNavigation();
initServices();
initGallery();
initComparison();
initContact();

const motionAllowed = window.matchMedia('(prefers-reduced-motion: no-preference)');
const wideScreen = window.matchMedia('(min-width: 801px)');
const studioTitle = document.querySelector('#studio-title');
const motionObserver = new IntersectionObserver(
  ([entry]) => {
    if (entry?.isIntersecting && motionAllowed.matches) loadMotion();
  },
  { rootMargin: '24px 0px' },
);

function loadMotion() {
  motionObserver.disconnect();
  motionAllowed.removeEventListener('change', watchMotion);
  wideScreen.removeEventListener('change', watchMotion);
  void import('./animations').then(({ initAnimations }) => initAnimations());
}

function watchMotion() {
  motionObserver.disconnect();
  if (!motionAllowed.matches) return;
  if (wideScreen.matches) loadMotion();
  else if (studioTitle) motionObserver.observe(studioTitle);
}

motionAllowed.addEventListener('change', watchMotion);
wideScreen.addEventListener('change', watchMotion);
watchMotion();

const yearElement = document.querySelector<HTMLTimeElement>('[data-year]');
if (yearElement) {
  const year = String(new Date().getFullYear());
  yearElement.textContent = year;
  yearElement.dateTime = year;
}
