/* ============================================================================
   MOUVEMENT (GSAP + ScrollTrigger)
   - Entrée du hero (transform + opacité)
   - Révélations de sections au défilement (une seule fois)
   - Un moment épinglé dans la section « Votre sourire » (bureau uniquement)
   - prefers-reduced-motion: reduce : aucun mouvement, aucun épinglage, tout est visible
   Le défilement fluide des liens d'ancre est fait en CSS (scroll-behavior: smooth).
   ========================================================================== */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initMotion() {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out', duration: 0.9 });
  document.documentElement.classList.add('js-motion');

  /* ---------- 1. Moment épinglé de la section sourire (bureau) ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', () => {
    const intro = document.querySelector('.smile-intro');
    if (!intro) return;
    const lines = intro.querySelectorAll('.smile-line');
    const steps = intro.querySelectorAll('[data-smile-step]:not(.eyebrow)');
    // La première ligne et le sur-titre restent visibles dès l'arrivée : l'écran n'est jamais vide.
    // La seconde ligne se lève et les étapes apparaissent pendant l'épinglage.
    if (lines[1]) gsap.set(lines[1], { yPercent: 115 });
    gsap.set(steps, { autoAlpha: 0, y: 20 });
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: intro,
        start: 'top top',
        end: '+=75%',
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
      },
    });
    if (lines[1]) tl.to(lines[1], { yPercent: 0, duration: 1 }, 0);
    tl.to(steps, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.1 }, 0.45);
  });

  /* ---------- 2. Hero ---------- */
  const hero = document.querySelector('.hero');
  if (hero) {
    const items = hero.querySelectorAll('[data-hero]');
    const img = hero.querySelector('.hero__img');
    gsap.set(items, { autoAlpha: 0, y: 28 });
    if (img) gsap.set(img, { scale: 1.07 });

    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    if (img) tl.to(img, { scale: 1, duration: 2, ease: 'power2.out' }, 0);
    tl.to(items, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1 }, 0.15);

    const header = document.querySelector('.site-header');
    if (header) tl.from(header, { y: -20, autoAlpha: 0, duration: 0.7, clearProps: 'all' }, 0);

    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      tl.play();
    };
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fonts, new Promise((r) => window.setTimeout(r, 450))]).then(play);
    window.setTimeout(play, 900); // filet de sécurité si l'onglet est en arrière-plan
  }

  /* ---------- 3. Révélations (créées après l'épinglage pour mesurer juste) ---------- */
  // `targets` peut être un élément ou une liste (groupe) : le déclencheur est toujours le premier élément.
  const makeReveal = (targets, vars) => {
    const list = gsap.utils.toArray(targets);
    if (!list.length) return;
    const first = list[0];
    const rect = first.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9) {
      gsap.to(list, { ...vars, delay: 0.1 });
      return;
    }
    ScrollTrigger.create({
      trigger: first,
      start: 'top 88%',
      once: true,
      onEnter: () => gsap.to(list, vars),
    });
  };

  const groups = gsap.utils.toArray('[data-reveal-group]');
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.set(el, { autoAlpha: 0, y: 28 });
    makeReveal(el, { autoAlpha: 1, y: 0, duration: 0.95, clearProps: 'transform' });
  });
  groups.forEach((group) => {
    const items = gsap.utils.toArray(group.querySelectorAll('[data-reveal-item]'));
    if (!items.length) return;
    gsap.set(items, { autoAlpha: 0, y: 24 });
    makeReveal(items, {
      autoAlpha: 1,
      y: 0,
      duration: 0.85,
      stagger: 0.08,
      clearProps: 'transform',
      delay: 0.05,
    });
  });

  // Les faits du bandeau sous le hero ne portent pas data-reveal-group : révélation simple.
  const facts = gsap.utils.toArray('.facts [data-reveal-item]');
  if (facts.length) {
    gsap.set(facts, { autoAlpha: 0, y: 20 });
    makeReveal(facts, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1, delay: 0.6, clearProps: 'transform' });
  }

  /* ---------- 4. Ligne de la frise « premier rendez-vous » (bureau) ---------- */
  const line = document.querySelector('.steps__line');
  if (line && window.matchMedia('(min-width: 900px)').matches) {
    gsap.set(line, { scaleX: 0, transformOrigin: document.documentElement.dir === 'rtl' ? 'right center' : 'left center' });
    const steps = document.querySelector('.steps');
    ScrollTrigger.create({
      trigger: steps,
      start: 'top 80%',
      once: true,
      onEnter: () => gsap.to(line, { scaleX: 1, duration: 1.2, ease: 'power2.inOut' }),
    });
  }

  // Les mesures peuvent changer après le chargement des polices et des images.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
