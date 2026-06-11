/* ============================================
   BUNKER — Premium Editorial Platform
   script.js
   ============================================ */

(function () {
  'use strict';

  /* ================================================
     LOADER
     ================================================ */
  const loader = document.getElementById('loader');
  document.body.style.overflow = 'hidden';

  function dismissLoader() {
    loader.classList.add('out');
    document.body.style.overflow = '';
    initReveal();
    initCursor();
  }

  // Fire after load + short minimum display time
  let domReady = false;
  let timerDone = false;

  function checkDismiss() {
    if (domReady && timerDone) dismissLoader();
  }

  window.addEventListener('load', () => { domReady = true; checkDismiss(); });
  setTimeout(() => { timerDone = true; checkDismiss(); }, 2000);

  /* ================================================
     HEADER PIN
     ================================================ */
  const header = document.getElementById('header');

  window.addEventListener('scroll', () => {
    header.classList.toggle('pinned', window.scrollY > 60);
  }, { passive: true });

  /* ================================================
     MOBILE MENU
     ================================================ */
  const navToggle  = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  function openMenu() {
    mobileMenu.classList.add('open');
    navToggle.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    mobileMenu.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  navToggle.addEventListener('click', () => {
    mobileMenu.classList.contains('open') ? closeMenu() : openMenu();
  });

  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  /* ================================================
     SCROLL REVEAL (IntersectionObserver)
     ================================================ */
  function initReveal() {
    const els = document.querySelectorAll('[data-reveal]');

    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const delay = parseInt(entry.target.dataset.delay) || 0;
        setTimeout(() => entry.target.classList.add('visible'), delay);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -50px 0px' });

    els.forEach(el => obs.observe(el));
  }

  /* ================================================
     SUBTLE PARALLAX (hero layer only)
     ================================================ */
  (function initParallax() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    let ticking = false;

    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < window.innerHeight * 1.4) {
          // Very subtle depth — content moves slightly slower than viewport
          hero.style.transform = `translateY(${y * 0.12}px)`;
        }
        ticking = false;
      });
    }, { passive: true });
  })();

  /* ================================================
     EMAIL FORMS
     ================================================ */
  function setupForm(form) {
    if (!form) return;

    const input = form.querySelector('.field-input');
    const btn   = form.querySelector('.btn-notify');
    const msg   = form.querySelector('.field-msg');

    function setMsg(text, type) {
      msg.textContent = text;
      msg.className   = 'field-msg' + (type ? ' ' + type : '');
    }

    function resetState() {
      input.classList.remove('err', 'ok');
      setMsg('');
    }

    input.addEventListener('input', resetState);
    input.addEventListener('focus', resetState);

    function submit(e) {
      if (e && e.preventDefault) e.preventDefault();

      const val = input.value.trim();

      if (!val) {
        input.classList.add('err');
        setMsg('Please enter your email address.', 'err');
        input.focus();
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        input.classList.add('err');
        setMsg('Please enter a valid email address.', 'err');
        input.focus();
        return;
      }

      // Success state
      input.classList.add('ok');
      btn.textContent = "You're in ✓";
      btn.disabled = true;
      setMsg("You're on the list. Intelligence incoming.", 'ok');
      input.value = '';

      setTimeout(() => {
        btn.textContent = 'Notify Me';
        btn.disabled = false;
        input.classList.remove('ok');
        setMsg('');
      }, 5000);
    }

    form.addEventListener('submit', submit);
    btn.addEventListener('click', submit);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') submit(e); });
  }

  document.querySelectorAll('.email-form').forEach(setupForm);

  /* ================================================
     SMOOTH ANCHOR SCROLL
     ================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ================================================
     INTEL CARD HOVER — number counter effect on tags
     ================================================ */
  document.querySelectorAll('.i-card').forEach(card => {
    const tag = card.querySelector('.i-tag');
    if (!tag) return;
    const original = tag.textContent;

    card.addEventListener('mouseenter', () => {
      tag.textContent = '→ ' + original;
    });
    card.addEventListener('mouseleave', () => {
      tag.textContent = original;
    });
  });

  /* ================================================
     CUSTOM CURSOR (pointer devices only)
     ================================================ */
  function initCursor() {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.innerWidth < 960) return;

    document.body.classList.add('has-cursor');

    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    document.body.appendChild(dot);

    let x = -20, y = -20;
    let cx = -20, cy = -20;
    let raf;

    document.addEventListener('mousemove', e => {
      x = e.clientX;
      y = e.clientY;
    });

    function tick() {
      cx += (x - cx) * 0.14;
      cy += (y - cy) * 0.14;
      dot.style.transform = `translate(${cx}px, ${cy}px)`;
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    const hoverEls = document.querySelectorAll('a, button, input, .p-card, .i-card, .m-line');
    hoverEls.forEach(el => {
      el.addEventListener('mouseenter', () => dot.classList.add('big'));
      el.addEventListener('mouseleave', () => dot.classList.remove('big'));
    });

    // Hide when leaving window
    document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { dot.style.opacity = '1'; });
  }

  /* ================================================
     MANIFESTO — subtle character-level hover shimmer
     ================================================ */
  (function initManifestoMicro() {
    const lines = document.querySelectorAll('.m-xl, .m-lg');

    lines.forEach(line => {
      // Already visible via CSS hover — no additional JS needed
      // Add a brief "flash" on click for tactile feel
      line.addEventListener('click', () => {
        line.style.transition = 'color 0.05s';
        line.style.color = 'var(--gold)';
        setTimeout(() => {
          line.style.transition = '';
          line.style.color = '';
        }, 120);
      });
    });
  })();

  /* ================================================
     STATS COUNTER (animate numbers when in view)
     ================================================ */
  (function initCounters() {
    const stats = document.querySelectorAll('.stat-num');

    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const raw = el.textContent.trim();

        // Only animate pure numbers
        const num = parseFloat(raw);
        if (isNaN(num)) { obs.unobserve(el); return; }

        const suffix = raw.replace(/[\d.]/g, '');
        const duration = 900;
        const start = performance.now();

        function frame(now) {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
          const value = eased * num;
          el.textContent = (Number.isInteger(num) ? Math.round(value) : value.toFixed(1)) + suffix;
          if (progress < 1) requestAnimationFrame(frame);
        }

        requestAnimationFrame(frame);
        obs.unobserve(el);
      });
    }, { threshold: 0.5 });

    stats.forEach(el => obs.observe(el));
  })();

})();
