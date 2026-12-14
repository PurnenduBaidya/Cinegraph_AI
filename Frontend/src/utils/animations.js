import gsap from 'gsap';

/**
 * GSAP Animation Utilities for CineGraph AI
 */

// Stagger cards entrance on load or filter change
export const animateCardsEntrance = (containerSelector, cardClass = '.movie-card') => {
  if (!containerSelector) return;
  const cards = typeof containerSelector === 'string' 
    ? document.querySelectorAll(`${containerSelector} ${cardClass}`)
    : containerSelector.querySelectorAll(cardClass);

  if (!cards || cards.length === 0) return;

  gsap.fromTo(
    cards,
    {
      opacity: 0,
      y: 35,
      scale: 0.95,
    },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.6,
      stagger: 0.05,
      ease: 'power3.out',
      clearProps: 'transform',
    }
  );
};

// Hero section entrance animation with staggered reveal
export const animateHeroEntrance = ({ badge, heading, subtitle, search, stats }) => {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

  if (badge) {
    tl.fromTo(badge, { opacity: 0, y: -20, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.7 });
  }
  if (heading) {
    tl.fromTo(heading, { opacity: 0, y: 30, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9 }, '-=0.4');
  }
  if (subtitle) {
    tl.fromTo(subtitle, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7 }, '-=0.5');
  }
  if (search) {
    tl.fromTo(search, { opacity: 0, y: 25, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.8 }, '-=0.4');
  }
  if (stats) {
    tl.fromTo(stats, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1 }, '-=0.3');
  }

  return tl;
};

// Modal pop in with backdrop fade
export const animateModalIn = (overlayRef, modalRef) => {
  if (!overlayRef || !modalRef) return;

  gsap.killTweensOf([overlayRef, modalRef]);

  gsap.fromTo(
    overlayRef,
    { opacity: 0 },
    { opacity: 1, duration: 0.3, ease: 'power2.out' }
  );

  gsap.fromTo(
    modalRef,
    { opacity: 0, scale: 0.92, y: 25 },
    { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'back.out(1.4)' }
  );
};

// Modal dismiss
export const animateModalOut = (overlayRef, modalRef, onComplete) => {
  if (!overlayRef || !modalRef) {
    if (onComplete) onComplete();
    return;
  }

  const tl = gsap.timeline({
    onComplete: () => {
      if (onComplete) onComplete();
    },
  });

  tl.to(modalRef, {
    opacity: 0,
    scale: 0.95,
    y: 15,
    duration: 0.25,
    ease: 'power2.in',
  }).to(
    overlayRef,
    {
      opacity: 0,
      duration: 0.2,
      ease: 'power2.in',
    },
    '-=0.1'
  );
};

// Floating ambient background orbs animation
export const animateFloatingOrbs = (orbs) => {
  if (!orbs || orbs.length === 0) return;

  orbs.forEach((orb, i) => {
    if (!orb) return;
    const dir = i % 2 === 0 ? 1 : -1;
    gsap.to(orb, {
      x: `+=${dir * (30 + i * 15)}`,
      y: `+=${-dir * (25 + i * 10)}`,
      rotation: dir * 15,
      duration: 6 + i * 2,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  });
};

// Toast notification bounce in
export const animateToastIn = (toastRef) => {
  if (!toastRef) return;
  gsap.fromTo(
    toastRef,
    { opacity: 0, y: 30, scale: 0.9 },
    { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(1.7)' }
  );
};

// Chat message slide in
export const animateChatMessage = (msgRef) => {
  if (!msgRef) return;
  gsap.fromTo(
    msgRef,
    { opacity: 0, y: 15, scale: 0.97 },
    { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'power2.out' }
  );
};
