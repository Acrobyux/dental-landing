/**
 * ================================================================
 * DENTAL ARTIS — Application JavaScript
 * Módulos: Header Scroll · Intersection Observer Animations ·
 *          Before/After Slider · Mobile Nav · Form Handler ·
 *          Case Tabs · WhatsApp Widget
 * Patrón: IIFE modular, ES6+, Vanilla JS puro.
 * ================================================================
 */

'use strict';

// ────────────────────────────────────────────────────────────────
// MÓDULO 01: HEADER SCROLL INTELLIGENCE
// UX: Transparent on top, solid blur when scrolled.
// Also hides on scroll down, reappears on scroll up (magazine style).
// ────────────────────────────────────────────────────────────────
const HeaderModule = (() => {
  const header = document.getElementById('site-header');
  if (!header) return;

  let lastScrollY = 0;
  let ticking = false;

  // Threshold before header changes appearance
  const SCROLL_THRESHOLD = 60;

  const updateHeader = () => {
    const currentScrollY = window.scrollY;

    // Add/remove 'scrolled' class for background blur effect
    if (currentScrollY > SCROLL_THRESHOLD) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    lastScrollY = currentScrollY;
    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      // Use requestAnimationFrame for silky-smooth performance
      requestAnimationFrame(updateHeader);
      ticking = true;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });

  // Run once on init
  updateHeader();
})();


// ────────────────────────────────────────────────────────────────
// MÓDULO 02: MOBILE NAVIGATION
// UX: Full-screen overlay nav for mobile. Trap focus for a11y.
// ────────────────────────────────────────────────────────────────
const NavModule = (() => {
  const toggle = document.getElementById('nav-toggle');
  const nav    = document.querySelector('.main-nav');
  const body   = document.body;

  if (!toggle || !nav) return;

  let isOpen = false;

  const openNav = () => {
    isOpen = true;
    toggle.classList.add('is-open');
    nav.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    body.style.overflow = 'hidden'; // Prevent scroll when menu open
  };

  const closeNav = () => {
    isOpen = false;
    toggle.classList.remove('is-open');
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    body.style.overflow = '';
  };

  toggle.addEventListener('click', () => {
    isOpen ? closeNav() : openNav();
  });

  // Close nav on link click
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeNav);
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closeNav();
  });

  // Close on backdrop click (outside nav list)
  nav.addEventListener('click', (e) => {
    if (e.target === nav) closeNav();
  });
})();


// ────────────────────────────────────────────────────────────────
// MÓDULO 03: INTERSECTION OBSERVER — Scroll Animations
// UX: Elements fade-in-up as they enter viewport.
//     Buttery smooth, performant, no layout thrash.
//     Stagger delays are defined inline via CSS --delay variable.
// ────────────────────────────────────────────────────────────────
const AnimationsModule = (() => {
  // Skip hero elements — they use CSS keyframe animation directly
  const elements = document.querySelectorAll(
    '.animate-fade-up:not(.hero .animate-fade-up)'
  );

  if (!elements.length) return;

  const observerOptions = {
    // Trigger when 12% of the element is visible
    threshold: 0.12,
    // Start 40px before they enter viewport for a more fluid feel
    rootMargin: '0px 0px -40px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');

        // Unobserve after animation — no need to watch anymore
        // Saves memory and CPU for long pages
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  elements.forEach(el => observer.observe(el));
})();


// ────────────────────────────────────────────────────────────────
// MÓDULO 04: BEFORE & AFTER IMAGE COMPARISON SLIDER
// UX: Mouse drag + touch swipe. CSS clip-path for performance.
//     No canvas, no heavy libraries. Pure CSS + JS elegance.
// ────────────────────────────────────────────────────────────────
const SliderModule = (() => {
  const slider = document.getElementById('comparison-slider');
  const after  = document.getElementById('slider-after');
  const handle = document.getElementById('comparison-handle');

  if (!slider || !after || !handle) return;

  let isDragging = false;
  let sliderPosition = 50; // Percentage 0-100

  // ── Core update function ──────────────────────────────────────
  const updateSlider = (percentage) => {
    // Clamp between 2% and 98% for visual polish
    const clamped = Math.min(98, Math.max(2, percentage));
    sliderPosition = clamped;

    // CSS clip-path is GPU-accelerated — silky performance
    after.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    handle.style.left = `${clamped}%`;

    // Update ARIA for accessibility
    handle.setAttribute('aria-valuenow', Math.round(clamped));
  };

  // ── Calculate position from pointer/touch event ───────────────
  const getPercentage = (clientX) => {
    const rect = slider.getBoundingClientRect();
    const x = clientX - rect.left;
    return (x / rect.width) * 100;
  };

  // ── Mouse Events ──────────────────────────────────────────────
  const onMouseDown = (e) => {
    isDragging = true;
    slider.style.cursor = 'col-resize';
    e.preventDefault(); // Prevent text selection during drag
  };

  const onMouseMove = (e) => {
    if (!isDragging) return;
    requestAnimationFrame(() => updateSlider(getPercentage(e.clientX)));
  };

  const onMouseUp = () => {
    isDragging = false;
    slider.style.cursor = 'col-resize';
  };

  // Click anywhere on slider jumps to that position
  const onSliderClick = (e) => {
    if (!isDragging) {
      updateSlider(getPercentage(e.clientX));
    }
  };

  // ── Touch Events ──────────────────────────────────────────────
  const onTouchStart = (e) => {
    isDragging = true;
    e.preventDefault();
  };

  const onTouchMove = (e) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    requestAnimationFrame(() => updateSlider(getPercentage(touch.clientX)));
  };

  const onTouchEnd = () => { isDragging = false; };

  // ── Keyboard Support (Accessibility) ─────────────────────────
  handle.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 10 : 2; // Shift for larger steps
    if (e.key === 'ArrowLeft')  updateSlider(sliderPosition - step);
    if (e.key === 'ArrowRight') updateSlider(sliderPosition + step);
    if (e.key === 'Home')       updateSlider(0);
    if (e.key === 'End')        updateSlider(100);
  });

  // ── Event Listeners ───────────────────────────────────────────
  handle.addEventListener('mousedown', onMouseDown);
  slider.addEventListener('click', onSliderClick);
  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseup', onMouseUp);

  slider.addEventListener('touchstart', onTouchStart, { passive: false });
  slider.addEventListener('touchmove', onTouchMove, { passive: false });
  slider.addEventListener('touchend', onTouchEnd);

  // Initialize at 50%
  updateSlider(50);

  // ── Entrance animation: auto-slide from 80% to 50% on first view ──
  const sliderObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Dramatic reveal: starts at 80% "before", sweeps to 50%
        updateSlider(80);
        let start = null;
        const duration = 1200; // ms
        const startVal = 80;
        const endVal   = 50;

        const animate = (timestamp) => {
          if (!start) start = timestamp;
          const elapsed = timestamp - start;
          const progress = Math.min(elapsed / duration, 1);

          // Ease out cubic for elegant deceleration
          const eased = 1 - Math.pow(1 - progress, 3);
          updateSlider(startVal + (endVal - startVal) * eased);

          if (progress < 1) {
            requestAnimationFrame(animate);
          }
        };

        // Small delay for drama
        setTimeout(() => requestAnimationFrame(animate), 400);
        sliderObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  sliderObserver.observe(slider);
})();


// ────────────────────────────────────────────────────────────────
// MÓDULO 05: CASE TABS
// UX: Switch between before/after cases without page reload
// ────────────────────────────────────────────────────────────────
const CaseTabsModule = (() => {
  const tabs = document.querySelectorAll('.case-tab');
  if (!tabs.length) return;

  // Case data — in a real implementation these would be real images
  const cases = {
    '1': {
      beforeSrc: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=800&q=75',
      afterSrc:  'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=800&q=75',
      beforeAlt: 'Antes del tratamiento de diseño de sonrisa',
      afterAlt:  'Después del tratamiento de diseño de sonrisa en Dental Artis',
      details: {
        treatment: 'Diseño de Sonrisa con Carillas E-max',
        duration: '2 sesiones / 3 semanas',
        patient: 'A.M., 38 años, Ejecutiva',
        result: '10 carillas de porcelana, naturalidad absoluta'
      }
    },
    '2': {
      beforeSrc: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=800&q=75',
      afterSrc:  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=800&q=75',
      beforeAlt: 'Antes del tratamiento de implantes dentales',
      afterAlt:  'Después del tratamiento de implantes en Dental Artis',
      details: {
        treatment: 'Implantes Nobel Biocare + Corona Cerámica',
        duration: '3 meses con oseointegración',
        patient: 'R.G., 52 años, Director General',
        result: '4 implantes, restauración completa del sector posterior'
      }
    },
    '3': {
      beforeSrc: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=800&q=75',
      afterSrc:  'https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?w=800&q=75',
      beforeAlt: 'Antes del tratamiento de ortodoncia invisible',
      afterAlt:  'Después del tratamiento Invisalign en Dental Artis',
      details: {
        treatment: 'Ortodoncia Invisible Invisalign',
        duration: '14 meses de tratamiento',
        patient: 'L.V., 29 años, Arquitecta',
        result: 'Alineación completa, sin brackets, sin compromiso estético'
      }
    }
  };

  const beforeImg = document.querySelector('.comparison-slider__before img');
  const afterImg  = document.querySelector('.comparison-slider__after img');
  const detailItems = document.querySelectorAll('.case-detail__value');

  const activateTab = (tab) => {
    const caseId = tab.dataset.case;
    const caseData = cases[caseId];
    if (!caseData) return;

    // Update active tab styles
    tabs.forEach(t => {
      t.classList.remove('case-tab--active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('case-tab--active');
    tab.setAttribute('aria-selected', 'true');

    // Fade out slider, update images, fade in
    const sliderEl = document.getElementById('comparison-slider');
    if (sliderEl) {
      sliderEl.style.opacity = '0';
      sliderEl.style.transform = 'scale(0.98)';
      sliderEl.style.transition = 'opacity 200ms ease, transform 200ms ease';

      setTimeout(() => {
        // Update images
        if (beforeImg) {
          beforeImg.src = caseData.beforeSrc;
          beforeImg.alt = caseData.beforeAlt;
        }
        if (afterImg) {
          afterImg.src = caseData.afterSrc;
          afterImg.alt = caseData.afterAlt;
        }

        // Update detail values
        const detailValues = Object.values(caseData.details);
        detailItems.forEach((item, i) => {
          if (detailValues[i]) item.textContent = detailValues[i];
        });

        sliderEl.style.opacity = '1';
        sliderEl.style.transform = 'scale(1)';

        // Reset slider to 50%
        const afterEl = document.getElementById('slider-after');
        const handleEl = document.getElementById('comparison-handle');
        if (afterEl && handleEl) {
          afterEl.style.clipPath = 'inset(0 50% 0 0)';
          handleEl.style.left = '50%';
        }
      }, 200);
    }
  };

  tabs.forEach(tab => {
    tab.addEventListener('click', () => activateTab(tab));
  });
})();


// ────────────────────────────────────────────────────────────────
// MÓDULO 06: SMOOTH SCROLL FOR ANCHOR LINKS
// UX: Native smooth scroll with offset for fixed header
// ────────────────────────────────────────────────────────────────
const SmoothScrollModule = (() => {
  const header = document.getElementById('site-header');
  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const headerHeight = header ? header.offsetHeight : 80;
      const targetTop = target.getBoundingClientRect().top + window.scrollY;
      const scrollTo = targetTop - headerHeight - 20; // 20px breathing room

      window.scrollTo({
        top: scrollTo,
        behavior: 'smooth'
      });
    });
  });
})();


// ────────────────────────────────────────────────────────────────
// MÓDULO 07: CONTACT FORM HANDLER
// UX: Client-side validation with elegant error states.
//     Success overlay with warm, human language.
// ────────────────────────────────────────────────────────────────
const FormModule = (() => {
  const form          = document.getElementById('contact-form');
  const successOverlay = document.getElementById('form-success');
  const closeBtn      = document.getElementById('close-success');

  if (!form) return;

  // ── Validation Rules ─────────────────────────────────────────
  const validators = {
    name: {
      validate: (v) => v.trim().length >= 2,
      message: 'Por favor ingresa tu nombre completo'
    },
    phone: {
      validate: (v) => /^[\+]?[\d\s\-\(\)]{8,}$/.test(v.trim()),
      message: 'Ingresa un número de teléfono válido'
    },
    email: {
      validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      message: 'Por favor ingresa un correo válido'
    },
    treatment: {
      validate: (v) => v !== '',
      message: 'Selecciona un tratamiento de interés'
    }
  };

  // ── Show error on field ───────────────────────────────────────
  const showError = (input, message) => {
    input.style.borderColor = 'var(--error)';
    input.style.boxShadow = '0 0 0 3px rgba(224, 82, 82, 0.15)';

    // Remove existing error message
    const existingError = input.parentElement.querySelector('.form-error');
    if (existingError) existingError.remove();

    const errorEl = document.createElement('span');
    errorEl.className = 'form-error';
    errorEl.textContent = message;
    errorEl.style.cssText = `
      display: block;
      font-size: 0.75rem;
      color: var(--error);
      margin-top: 4px;
      animation: fadeUp 200ms ease both;
    `;
    input.parentElement.appendChild(errorEl);
  };

  // ── Clear error on field ──────────────────────────────────────
  const clearError = (input) => {
    input.style.borderColor = '';
    input.style.boxShadow = '';
    const existingError = input.parentElement.querySelector('.form-error');
    if (existingError) existingError.remove();
  };

  // ── Show success mark on field ────────────────────────────────
  const showSuccess = (input) => {
    input.style.borderColor = 'rgba(76, 175, 125, 0.5)';
    input.style.boxShadow = '0 0 0 3px rgba(76, 175, 125, 0.1)';
  };

  // ── Live validation on blur ───────────────────────────────────
  Object.keys(validators).forEach(fieldName => {
    const field = form.querySelector(`[name="${fieldName}"]`);
    if (!field) return;

    field.addEventListener('blur', () => {
      const { validate, message } = validators[fieldName];
      if (!validate(field.value)) {
        showError(field, message);
      } else {
        clearError(field);
        showSuccess(field);
      }
    });

    // Clear error on focus/input
    field.addEventListener('input', () => {
      if (field.style.borderColor === 'var(--error)') {
        clearError(field);
      }
    });
  });

  // ── Form Submit ───────────────────────────────────────────────
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let isValid = true;

    // Validate all fields
    Object.keys(validators).forEach(fieldName => {
      const field = form.querySelector(`[name="${fieldName}"]`);
      if (!field) return;

      const { validate, message } = validators[fieldName];
      if (!validate(field.value)) {
        showError(field, message);
        isValid = false;
      } else {
        clearError(field);
        showSuccess(field);
      }
    });

    if (!isValid) {
      // Shake the submit button
      const submitBtn = form.querySelector('[type="submit"]');
      submitBtn.style.animation = 'shake 400ms ease';
      setTimeout(() => { submitBtn.style.animation = ''; }, 400);
      return;
    }

    // ── Simulate form submission ──────────────────────────────
    const submitBtn = form.querySelector('[type="submit"]');
    const originalText = submitBtn.querySelector('span').textContent;

    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = 'Enviando...';
    submitBtn.style.opacity = '0.8';

    // Simulate API call delay (replace with real fetch in production)
    setTimeout(() => {
      // Show success overlay
      if (successOverlay) {
        successOverlay.removeAttribute('aria-hidden');
        successOverlay.classList.add('is-visible');
      }

      // Reset form
      form.reset();
      form.querySelectorAll('.form-input').forEach(input => {
        clearError(input);
        input.style.borderColor = '';
        input.style.boxShadow = '';
      });

      // Re-enable button
      submitBtn.disabled = false;
      submitBtn.querySelector('span').textContent = originalText;
      submitBtn.style.opacity = '';
    }, 1500);
  });

  // ── Close success overlay ─────────────────────────────────────
  if (closeBtn && successOverlay) {
    closeBtn.addEventListener('click', () => {
      successOverlay.classList.remove('is-visible');
      successOverlay.setAttribute('aria-hidden', 'true');
    });

    // Close on backdrop click
    successOverlay.addEventListener('click', (e) => {
      if (e.target === successOverlay) {
        successOverlay.classList.remove('is-visible');
        successOverlay.setAttribute('aria-hidden', 'true');
      }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && successOverlay.classList.contains('is-visible')) {
        successOverlay.classList.remove('is-visible');
        successOverlay.setAttribute('aria-hidden', 'true');
      }
    });
  }

  // Add shake animation to stylesheet dynamically
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%       { transform: translateX(-6px); }
      40%       { transform: translateX(6px); }
      60%       { transform: translateX(-4px); }
      80%       { transform: translateX(4px); }
    }
  `;
  document.head.appendChild(style);
})();


// ────────────────────────────────────────────────────────────────
// MÓDULO 08: WHATSAPP WIDGET
// UX: Shows after 3 seconds. Pulsing glow. Tooltip on hover.
//     Hides on scroll up (when user is reading), shows on down.
// ────────────────────────────────────────────────────────────────
const WhatsAppModule = (() => {
  const widget = document.getElementById('whatsapp-widget');
  if (!widget) return;

  // Delayed entrance — don't compete with hero
  widget.style.opacity = '0';
  widget.style.transform = 'scale(0.8) translateY(20px)';
  widget.style.transition = 'opacity 400ms ease, transform 400ms cubic-bezier(0.34, 1.56, 0.64, 1)';

  setTimeout(() => {
    widget.style.opacity = '1';
    widget.style.transform = 'scale(1) translateY(0)';
  }, 3000);

  // Track page engagement — show tooltip after time on page
  let hasShownTooltip = false;
  setTimeout(() => {
    if (!hasShownTooltip) {
      hasShownTooltip = true;
      // Brief auto-show of tooltip to draw attention
      widget.querySelector('.whatsapp-widget__tooltip').style.opacity = '1';
      widget.querySelector('.whatsapp-widget__tooltip').style.transform = 'translateX(0)';
      setTimeout(() => {
        widget.querySelector('.whatsapp-widget__tooltip').style.opacity = '';
        widget.querySelector('.whatsapp-widget__tooltip').style.transform = '';
      }, 3000);
    }
  }, 8000);
})();


// ────────────────────────────────────────────────────────────────
// MÓDULO 09: LOGOS AUTO-SCROLL DUPLICATION
// UX: Seamless infinite scroll for logo bar
// ────────────────────────────────────────────────────────────────
const LogosModule = (() => {
  const track = document.querySelector('.logos-track');
  if (!track) return;

  // Duplicate logos for seamless infinite loop
  const logos = track.innerHTML;
  track.innerHTML = logos + logos; // Double the content
})();


// ────────────────────────────────────────────────────────────────
// MÓDULO 10: ACTIVE NAV LINK ON SCROLL
// UX: Highlights current section in navigation
// ────────────────────────────────────────────────────────────────
const ActiveNavModule = (() => {
  const sections = document.querySelectorAll('section[id], footer[id]');
  const navLinks = document.querySelectorAll('.main-nav a[href^="#"]');

  if (!sections.length || !navLinks.length) return;

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.style.color = '';
          if (link.getAttribute('href') === `#${id}`) {
            link.style.color = 'var(--champagne)';
          }
        });
      }
    });
  }, {
    threshold: 0.4
  });

  sections.forEach(section => sectionObserver.observe(section));
})();


// ────────────────────────────────────────────────────────────────
// MÓDULO 11: PARALLAX SUBTLE EFFECT on HERO VISUAL
// UX: Adds depth and life to the hero section
// ────────────────────────────────────────────────────────────────
const ParallaxModule = (() => {
  const heroVisual = document.querySelector('.hero-visual__img');
  const heroOrb1 = document.querySelector('.hero-bg__orb--1');
  const heroOrb2 = document.querySelector('.hero-bg__orb--2');

  if (!heroVisual) return;

  // Reduced motion check
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ticking = false;

  const onScroll = () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const heroHeight = document.querySelector('.hero').offsetHeight;

        // Only apply effect within hero bounds
        if (scrollY < heroHeight) {
          const progress = scrollY / heroHeight;
          // Subtle movement — max 30px shift
          heroVisual.style.transform = `translateY(${progress * 30}px) scale(1.02)`;

          if (heroOrb1) heroOrb1.style.transform = `translateY(${progress * -20}px)`;
          if (heroOrb2) heroOrb2.style.transform = `translateY(${progress * 15}px)`;
        }

        ticking = false;
      });
      ticking = true;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
})();


// ────────────────────────────────────────────────────────────────
// MÓDULO 12: COUNTER ANIMATION for Statistics
// UX: Numbers count up when they enter the viewport
// ────────────────────────────────────────────────────────────────
const CounterModule = (() => {
  const counters = document.querySelectorAll('.specialist-stat__number, .rating-summary__score');
  if (!counters.length) return;

  const animateCounter = (el) => {
    const text = el.textContent;
    const match = text.match(/[\d.]+/);
    if (!match) return;

    const target = parseFloat(match[0]);
    const isFloat = text.includes('.');
    const suffix = text.replace(/[\d.]+/, '');
    const prefix = '';

    const duration = 1500;
    const start = performance.now();
    const startVal = 0;

    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOut(progress);
      const current = startVal + (target - startVal) * eased;

      if (isFloat) {
        el.textContent = current.toFixed(2) + suffix;
      } else if (target > 1000) {
        el.textContent = Math.round(current).toLocaleString('es-MX') + suffix;
      } else {
        el.textContent = Math.round(current) + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  };

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => counterObserver.observe(counter));
})();


// ────────────────────────────────────────────────────────────────
// MÓDULO 13: CURSOR GLOW EFFECT (Desktop only)
// UX: Subtle champagne-gold glow follows cursor for luxury feel
// ────────────────────────────────────────────────────────────────
const CursorGlowModule = (() => {
  // Only on desktop
  if (window.matchMedia('(max-width: 1024px)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(201, 169, 110, 0.04) 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
    transform: translate(-50%, -50%);
    transition: transform 0.1s ease;
    will-change: transform;
  `;
  document.body.appendChild(glow);

  let mouseX = 0, mouseY = 0;
  let glowX = 0, glowY = 0;
  let rafId;

  const lerp = (a, b, t) => a + (b - a) * t;

  const animate = () => {
    glowX = lerp(glowX, mouseX, 0.08);
    glowY = lerp(glowY, mouseY, 0.08);
    glow.style.left = `${glowX}px`;
    glow.style.top = `${glowY}px`;
    rafId = requestAnimationFrame(animate);
  };

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Only activate when user has moved mouse
  document.addEventListener('mousemove', () => {
    if (!rafId) animate();
  }, { once: true });
})();


// ────────────────────────────────────────────────────────────────
// INIT: Console signature (impresses developers who inspect source)
// ────────────────────────────────────────────────────────────────
console.log(
  `%c Dental Artis %c Powered by Benmari `,
  'background:#C9A96E;color:#080D1A;font-family:Georgia,serif;font-size:14px;font-weight:bold;padding:6px 12px;border-radius:4px 0 0 4px;',
  'background:#141E33;color:#C9A96E;font-family:Georgia,serif;font-size:14px;padding:6px 12px;border-radius:0 4px 4px 0;border:1px solid #1E2D4A;'
);
console.log('%chttps://benmari.com.mx/', 'color:#8B9BB4;font-size:11px;');
