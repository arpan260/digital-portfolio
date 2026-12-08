const menuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const iconHamburger = document.getElementById('icon-hamburger');
const iconClose = document.getElementById('icon-close');
const backToTopBtn = document.getElementById('back-to-top');

let targetScroll = window.scrollY;
let isWheeling = false;
let isAutoScrolling = false;

const toggleMenu = () => {
  if (!mobileMenu || !menuBtn) return;
  const isHidden = mobileMenu.classList.toggle('hidden');
  iconHamburger?.classList.toggle('hidden', !isHidden);
  iconClose?.classList.toggle('hidden', isHidden);
  menuBtn.setAttribute('aria-expanded', String(!isHidden));
};

const closeMenu = () => {
  if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
    toggleMenu();
  }
};

menuBtn?.addEventListener('click', toggleMenu);
document.querySelectorAll('.mobile-link').forEach((link) => {
  link.addEventListener('click', closeMenu);
});

const smoothScrollTo = (targetY, duration = 700) => {
  isWheeling = false;
  isAutoScrolling = true;
  targetScroll = Math.round(targetY);
  const startY = window.scrollY;
  const distance = targetScroll - startY;
  let startTime = null;

  const step = (now) => {
    if (!startTime) startTime = now;
    const progress = Math.min((now - startTime) / duration, 1);
    window.scrollTo(0, Math.round(startY + distance * (1 - Math.pow(1 - progress, 3))));
    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      isAutoScrolling = false;
      targetScroll = window.scrollY;
    }
  };

  requestAnimationFrame(step);
};

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    smoothScrollTo(target.getBoundingClientRect().top + window.scrollY - 72);
  });
});

window.addEventListener('scroll', () => {
  closeMenu(); // Closes menu on scrollbar drag, touch scroll, or key scroll
  backToTopBtn?.classList.toggle('hidden', window.scrollY <= 300);
  if (!isWheeling && !isAutoScrolling) targetScroll = window.scrollY;
});

window.addEventListener('mousedown', () => {
  isWheeling = false;
  isAutoScrolling = false;
  targetScroll = window.scrollY;
});

backToTopBtn?.addEventListener('click', () => smoothScrollTo(0));

window.addEventListener('wheel', (e) => {
  e.preventDefault();
  closeMenu(); // Closes menu immediately on mouse wheel movement
  if (!isWheeling) targetScroll = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  targetScroll = Math.round(Math.max(0, Math.min(maxScroll, targetScroll + e.deltaY * 0.45)));

  if (!isWheeling) {
    isWheeling = true;
    const glide = () => {
      if (!isWheeling) return;
      const diff = targetScroll - window.scrollY;
      if (Math.abs(diff) > 1) {
        const step = diff > 0 ? Math.ceil(diff * 0.08) : Math.floor(diff * 0.08);
        window.scrollBy(0, step);
        requestAnimationFrame(glide);
      } else {
        window.scrollTo(0, targetScroll);
        isWheeling = false;
      }
    };
    requestAnimationFrame(glide);
  }
}, { passive: false });
