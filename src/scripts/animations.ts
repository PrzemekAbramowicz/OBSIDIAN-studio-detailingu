import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

export function initAnimations() {
  gsap.registerPlugin(ScrollTrigger);
  const motion = gsap.matchMedia();

  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const lenis = new Lenis({ duration: 0.95 });
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const scrollToAnchor = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || event.defaultPrevented) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || link.classList.contains('skip-link')) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;

      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      if (target !== document.body) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
      lenis.scrollTo(target === document.body ? 0 : target);
    };
    document.addEventListener('click', scrollToAnchor);

    for (const heading of document.querySelectorAll('[data-reveal]')) {
      ScrollTrigger.create({
        trigger: heading,
        start: 'top 91%',
        once: true,
        onEnter: () => gsap.from(heading, { y: 21, opacity: 0.65, duration: 0.75, ease: 'power3.out' }),
      });
    }

    gsap.fromTo(
      '[data-parallax]',
      { scale: 1.075, yPercent: -2.5 },
      {
        yPercent: 2.5,
        ease: 'none',
        scrollTrigger: {
          trigger: '.studio__photo',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      },
    );

    ScrollTrigger.create({
      trigger: '.process__grid',
      start: 'top 88%',
      once: true,
      onEnter: () =>
        gsap.from('.process__grid li', { y: 13, opacity: 0.65, duration: 0.55, stagger: 0.07 }),
    });

    return () => {
      document.removeEventListener('click', scrollToAnchor);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  });
}
