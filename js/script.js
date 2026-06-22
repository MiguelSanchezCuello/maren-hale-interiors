/* ============================================================
   Maren Hale Interiors — script.js
   Handles: nav toggle, scroll effects, gallery filter,
            before/after slider, multi-step quiz, scroll reveal
   ============================================================ */

(function () {
  'use strict';

  /* ── 1. NAVIGATION ─────────────────────────────────────── */

  const nav       = document.querySelector('.site-nav');
  const toggle    = document.querySelector('.nav-toggle');
  const drawer    = document.querySelector('.nav-drawer');

  // Sticky shadow on scroll
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 24);
    }, { passive: true });
  }

  // Hamburger open/close
  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      const isOpen = toggle.classList.toggle('open');
      drawer.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close drawer when a link is clicked
    drawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        toggle.classList.remove('open');
        drawer.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        toggle.classList.remove('open');
        drawer.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  // Mark active nav link
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .nav-drawer a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });


  /* ── 2. SCROLL REVEAL ──────────────────────────────────── */

  const revealEls = document.querySelectorAll('.reveal');

  if (revealEls.length && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            // Stagger children slightly
            setTimeout(() => {
              entry.target.classList.add('visible');
            }, 80 * (entry.target.dataset.delay || 0));
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el, i) => {
      el.dataset.delay = i % 4; // cycle 0-3 for stagger
      revealObserver.observe(el);
    });
  } else {
    // Fallback: show everything immediately
    revealEls.forEach(el => el.classList.add('visible'));
  }


  /* ── 3. GALLERY FILTER ─────────────────────────────────── */

  const filterTabs = document.querySelectorAll('.filter-tab');
  const masonryItems = document.querySelectorAll('.masonry-item');

  if (filterTabs.length && masonryItems.length) {
    filterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        // Update active tab
        filterTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const filter = tab.dataset.filter;

        masonryItems.forEach(item => {
          const category = item.dataset.category;

          if (filter === 'all' || category === filter) {
            item.classList.remove('hidden');
            // Animate back in
            item.style.opacity = '0';
            requestAnimationFrame(() => {
              item.style.transition = 'opacity 0.4s ease';
              item.style.opacity = '1';
            });
          } else {
            item.classList.add('hidden');
          }
        });
      });
    });
  }


  /* ── 4. BEFORE / AFTER IMAGE SLIDER ────────────────────── */

  document.querySelectorAll('.slider-wrapper').forEach(wrapper => {
    const imgAfter = wrapper.querySelector('.img-after');
    const handle   = wrapper.querySelector('.slider-handle');

    if (!imgAfter || !handle) return;

    let isDragging = false;

    function setPosition(clientX) {
      const rect = wrapper.getBoundingClientRect();
      let pct = (clientX - rect.left) / rect.width;
      pct = Math.min(Math.max(pct, 0.02), 0.98); // clamp

      const rightPct = (1 - pct) * 100;
      imgAfter.style.clipPath = `inset(0 ${rightPct.toFixed(2)}% 0 0)`;
      handle.style.left = `${(pct * 100).toFixed(2)}%`;
    }

    // Mouse events
    wrapper.addEventListener('mousedown', e => {
      isDragging = true;
      setPosition(e.clientX);
      e.preventDefault();
    });

    window.addEventListener('mousemove', e => {
      if (!isDragging) return;
      setPosition(e.clientX);
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
    });

    // Touch events
    wrapper.addEventListener('touchstart', e => {
      isDragging = true;
      setPosition(e.touches[0].clientX);
    }, { passive: true });

    window.addEventListener('touchmove', e => {
      if (!isDragging) return;
      setPosition(e.touches[0].clientX);
    }, { passive: true });

    window.addEventListener('touchend', () => {
      isDragging = false;
    });

    // Keyboard accessibility
    wrapper.setAttribute('tabindex', '0');
    wrapper.setAttribute('role', 'slider');
    wrapper.setAttribute('aria-label', 'Before and after image comparison. Use left/right arrow keys.');
    wrapper.setAttribute('aria-valuemin', '0');
    wrapper.setAttribute('aria-valuemax', '100');
    wrapper.setAttribute('aria-valuenow', '50');

    wrapper.addEventListener('keydown', e => {
      const rect = wrapper.getBoundingClientRect();
      const currentX = parseFloat(handle.style.left || '50') / 100 * rect.width + rect.left;
      const step = rect.width * 0.05; // 5% per keystroke

      if (e.key === 'ArrowLeft') {
        setPosition(currentX - step);
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        setPosition(currentX + step);
        e.preventDefault();
      }
    });
  });


  /* ── 5. MULTI-STEP STYLE QUIZ ──────────────────────────── */

  const quizSteps    = document.querySelectorAll('.quiz-step');
  const quizNext     = document.querySelectorAll('.quiz-next');
  const quizBack     = document.querySelectorAll('.quiz-back');
  const quizProgress = document.querySelectorAll('.quiz-progress span');
  const quizForm     = document.getElementById('style-quiz');

  let currentStep = 0;

  function showStep(index) {
    quizSteps.forEach((step, i) => {
      step.classList.toggle('active', i === index);
    });
    quizProgress.forEach((dot, i) => {
      dot.classList.toggle('active', i <= index);
    });
    currentStep = index;
  }

  if (quizSteps.length) {
    // Initialize
    showStep(0);

    // Option selection
    document.querySelectorAll('.quiz-option').forEach(opt => {
      opt.addEventListener('click', () => {
        const group = opt.closest('.quiz-options');
        group.querySelectorAll('.quiz-option').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
      });
    });

    // Next buttons
    quizNext.forEach(btn => {
      btn.addEventListener('click', () => {
        if (currentStep < quizSteps.length - 1) {
          showStep(currentStep + 1);
        }
      });
    });

    // Back buttons
    quizBack.forEach(btn => {
      btn.addEventListener('click', () => {
        if (currentStep > 0) {
          showStep(currentStep - 1);
        }
      });
    });

    // Form submission (quiz result)
    if (quizForm) {
      quizForm.addEventListener('submit', e => {
        e.preventDefault();
        showStep(quizSteps.length - 1); // show result step
      });
    }

    // Restart quiz
    const restartBtn = document.querySelector('.quiz-restart');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        document.querySelectorAll('.quiz-option').forEach(o => o.classList.remove('selected'));
        showStep(0);
      });
    }
  }


  /* ── 6. CONTACT FORM ───────────────────────────────────── */

  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.querySelector('.form-success');

  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();

      // Simulate submission
      const submitBtn = contactForm.querySelector('[type="submit"]');
      submitBtn.textContent = 'Sending…';
      submitBtn.disabled = true;

      setTimeout(() => {
        contactForm.style.display = 'none';
        if (formSuccess) {
          formSuccess.style.display = 'block';
        }
      }, 1200);
    });
  }


  /* ── 7. HERO PARALLAX (subtle) ─────────────────────────── */

  const heroBg = document.querySelector('.hero__bg');

  if (heroBg && window.innerWidth > 900) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      heroBg.style.transform = `translateY(${scrollY * 0.3}px)`;
    }, { passive: true });
  }


  /* ── 8. PORTFOLIO CARD CLICK ──────────────────────────── */

  document.querySelectorAll('.portfolio-card').forEach(card => {
    card.addEventListener('click', () => {
      window.location.href = 'gallery.html';
    });
  });


  /* ── 9. MOOD BOARD LIGHTBOX ──────────────────────────── */

  const moodLightbox = document.getElementById('lightbox-mood');
  const moodLightboxImg = document.getElementById('lightbox-mood-img');
  const moodLightboxClose = document.getElementById('lightbox-mood-close');
  const moodLightboxPrev = document.getElementById('lightbox-mood-prev');
  const moodLightboxNext = document.getElementById('lightbox-mood-next');

  if (moodLightbox && moodLightboxImg && moodLightboxClose) {
    let moodIndex = -1;

    function getMoodItems() {
      return document.querySelectorAll('.moodboard-item');
    }

    function openMoodLightbox(index) {
      const items = getMoodItems();
      if (!items.length || index < 0 || index >= items.length) return;
      moodIndex = index;
      const item = items[moodIndex];
      const img = item.querySelector('img');
      if (!img) return;
      moodLightboxImg.src = img.src.replace(/\/id\/\d+\/(\d+)\/(\d+)/, (_, w, h) => `/id/${Math.round(Number(w) * 3)}/${Math.round(Number(h) * 3)}`);
      moodLightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
      const showNav = items.length > 1;
      if (moodLightboxPrev) moodLightboxPrev.style.display = showNav ? '' : 'none';
      if (moodLightboxNext) moodLightboxNext.style.display = showNav ? '' : 'none';
    }

    function moodNavigate(dir) {
      const items = getMoodItems();
      if (items.length < 2) return;
      let next = moodIndex + dir;
      if (next < 0) next = items.length - 1;
      if (next >= items.length) next = 0;
      openMoodLightbox(next);
    }

    function closeMoodLightbox() {
      moodLightbox.classList.remove('open');
      document.body.style.overflow = '';
      moodIndex = -1;
    }

    document.querySelectorAll('.moodboard-item').forEach(item => {
      item.addEventListener('click', () => {
        const items = getMoodItems();
        const index = Array.prototype.indexOf.call(items, item);
        if (index !== -1) openMoodLightbox(index);
      });
    });

    moodLightboxClose.addEventListener('click', closeMoodLightbox);
    moodLightbox.addEventListener('click', e => {
      if (e.target === moodLightbox) closeMoodLightbox();
    });
    if (moodLightboxPrev) moodLightboxPrev.addEventListener('click', () => moodNavigate(-1));
    if (moodLightboxNext) moodLightboxNext.addEventListener('click', () => moodNavigate(1));
    document.addEventListener('keydown', e => {
      if (!moodLightbox.classList.contains('open')) return;
      if (e.key === 'Escape') { closeMoodLightbox(); }
      else if (e.key === 'ArrowLeft') { moodNavigate(-1); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { moodNavigate(1); e.preventDefault(); }
    });
  }

})();
