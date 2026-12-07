/* ==========================================================================
   Nguyễn Bình — Fluid UI Motion, Counters, Sliding Tabs & Lightbox
   Lightweight, zero-dependency, respects prefers-reduced-motion
   ========================================================================== */
(function () {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) {
    document.documentElement.classList.add('js-anim');
  }

  /* 1. Top reading progress hairline & sticky header depth */
  const progressBar = document.querySelector('.scroll-progress');
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 10);
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progressBar.style.transform = `scaleX(${pct})`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 2. Staggered scroll-reveal choreography (bulletproof on hash jumps & fast scroll) */
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  const checkVisible = () => {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const hashId = window.location.hash ? window.location.hash.slice(1) : '';
    revealEls.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 80 || (hashId && el.id === hashId)) {
        el.classList.add('is-visible');
      }
    });
  };

  if (!reduced && 'IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 80px 0px' }
    );
    revealEls.forEach((el) => {
      const delay = el.getAttribute('data-delay');
      if (delay) el.style.setProperty('--delay', delay + 'ms');
      io.observe(el);
    });
    window.addEventListener('scroll', checkVisible, { passive: true });
    window.addEventListener('hashchange', checkVisible);
    requestAnimationFrame(checkVisible);
    setTimeout(checkVisible, 250);
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* 3. Smooth count-up numbers on key impact stats */
  const counterEls = document.querySelectorAll('[data-count]');
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = (el.dataset.count.split('.')[1] || '').length;
    const suffix = el.dataset.suffix || '';
    if (reduced || Number.isNaN(target)) {
      el.textContent = el.dataset.count + suffix;
      return;
    }
    const duration = 950;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target * eased;
      el.textContent = (decimals ? val.toFixed(decimals) : Math.round(val)) + suffix;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = el.dataset.count + suffix;
    };
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window && counterEls.length) {
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            cio.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    counterEls.forEach((el) => cio.observe(el));
  } else {
    counterEls.forEach((el) => {
      el.textContent = el.dataset.count + (el.dataset.suffix || '');
    });
  }

  /* 4. Fluid sliding tab bar & category filtering */
  document.querySelectorAll('.tab-nav[data-filter-group]').forEach((nav) => {
    const group = nav.dataset.filterGroup;
    const tabs = Array.from(nav.querySelectorAll('.tab-btn'));
    const items = Array.from(document.querySelectorAll(`[data-filter-item="${group}"]`));
    if (!tabs.length) return;

    const indicator = document.createElement('span');
    indicator.className = 'tab-indicator';
    nav.appendChild(indicator);
    nav.classList.add('has-indicator');

    const moveIndicator = (btn) => {
      if (!btn) return;
      indicator.style.width = `${btn.offsetWidth}px`;
      indicator.style.transform = `translateX(${btn.offsetLeft}px)`;
    };

    const activeInitial = tabs.find((t) => t.classList.contains('active')) || tabs[0];
    requestAnimationFrame(() => moveIndicator(activeInitial));
    window.addEventListener('resize', () => {
      const cur = tabs.find((t) => t.classList.contains('active')) || tabs[0];
      moveIndicator(cur);
    });

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.filter;
        tabs.forEach((t) => {
          const isActive = t === btn;
          t.classList.toggle('active', isActive);
          t.setAttribute('aria-selected', String(isActive));
        });
        moveIndicator(btn);

        items.forEach((el) => {
          const show =
            f === 'all' ||
            (f === 'featured' && el.dataset.featured === 'true') ||
            el.dataset.category === f;
          el.classList.toggle('is-hidden', !show);
          if (show) el.classList.add('is-visible');
        });
      });
    });
  });

  /* 5. Native Lightbox Dialog for Credentials Vault */
  const dialog = document.getElementById('cert-lightbox');
  if (dialog) {
    const img = document.getElementById('lb-img');
    const title = document.getElementById('lb-title');
    const verify = document.getElementById('lb-verify');
    const closeBtn = document.getElementById('lb-close');

    document.querySelectorAll('.cert-card').forEach((card) => {
      card.addEventListener('click', () => {
        img.src = card.dataset.full;
        img.alt = card.dataset.title;
        title.textContent = card.dataset.title;
        if (card.dataset.verify) {
          verify.href = card.dataset.verify;
          verify.hidden = false;
        } else {
          verify.hidden = true;
        }
        if (typeof dialog.showModal === 'function') dialog.showModal();
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  }
})();
