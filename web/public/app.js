/* OpenLaunchPad website: theme, language, header, and scroll reveal.
   Content never depends on this file. */
(() => {
  'use strict';

  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const store = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch {
        // Storage may be unavailable in private browsing; the current page still updates.
      }
    },
  };

  const themeColor = document.querySelector('meta[name="theme-color"]');
  const themeToggle = document.querySelector('.theme-toggle');
  const backgrounds = { light: '#f5f5fa', dark: '#0d0f14' };

  function syncTheme() {
    const { theme } = root.dataset;
    if (themeColor) {
      themeColor.content = backgrounds[theme];
    }
    if (themeToggle) {
      const label = theme === 'dark'
        ? themeToggle.dataset.labelLight : themeToggle.dataset.labelDark;
      themeToggle.setAttribute('aria-label', label);
    }
  }

  function setTheme(theme) {
    const apply = () => {
      root.dataset.theme = theme;
      syncTheme();
    };
    if (!document.startViewTransition || reducedMotion.matches || !themeToggle) {
      apply();
      return;
    }

    const bounds = themeToggle.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    const end = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    document.startViewTransition(apply).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 620, easing: 'cubic-bezier(.2,.7,.2,1)', pseudoElement: '::view-transition-new(root)' },
      );
    }).catch(() => {
      // A skipped or superseded transition keeps the theme already applied by its callback.
    });
  }

  themeToggle?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    store.set('olp-theme', next);
    setTheme(next);
  });
  systemDark.addEventListener('change', (event) => {
    if (!store.get('olp-theme')) {
      setTheme(event.matches ? 'dark' : 'light');
    }
  });
  syncTheme();

  // Remember an explicit language choice.
  document.querySelectorAll('[data-lang-switch]').forEach((link) => {
    link.addEventListener('click', () => store.set('olp-lang', link.dataset.langSwitch));
  });

  const header = document.querySelector('.site-header');
  let isScrollPending = false;
  function updateHeader() {
    header?.classList.toggle('scrolled', window.scrollY > 8);
    isScrollPending = false;
  }
  window.addEventListener('scroll', () => {
    if (!isScrollPending) {
      isScrollPending = true;
      window.requestAnimationFrame(updateHeader);
    }
  }, { passive: true });
  updateHeader();

  const revealElements = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealElements.forEach((element) => observer.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add('in'));
  }

  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const bounds = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - bounds.left}px`);
        card.style.setProperty('--my', `${event.clientY - bounds.top}px`);
      });
    });
  }

  const links = new Map(
    [...document.querySelectorAll('.navlinks a[href^="#"]')].map((link) => [link.hash.slice(1), link]),
  );
  if ('IntersectionObserver' in window && links.size) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          links.forEach((link) => link.classList.remove('active'));
          links.get(entry.target.id)?.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((_, id) => {
      const section = document.getElementById(id);
      if (section) {
        observer.observe(section);
      }
    });
  }
})();
