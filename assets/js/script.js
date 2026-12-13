(function () {
  'use strict';

  var root = document.documentElement;
  var themeToggle = document.getElementById('theme-toggle');
  var menuToggle = document.getElementById('menu-toggle');
  var siteNav = document.getElementById('site-nav');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 2400);
  }

  // Theme Toggle
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {}
    });
  }

  // Mobile Menu Toggle
  function setMenuOpen(isOpen) {
    if (!menuToggle || !siteNav) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    siteNav.classList.toggle('is-open', isOpen);
  }

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    siteNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    });
  }

  // Skills Category Filter
  var filterTabs = document.querySelectorAll('.filter-tab');
  var skillCards = document.querySelectorAll('.skill-card');

  filterTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var filter = tab.getAttribute('data-filter');

      filterTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });

      skillCards.forEach(function (card) {
        var category = card.getAttribute('data-category');
        var show = filter === 'all' || category === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // Earlier Experience Toggle
  var toggleEarlierBtn = document.getElementById('toggle-earlier-roles');
  var earlierRoles = document.getElementById('earlier-roles');

  if (toggleEarlierBtn && earlierRoles) {
    toggleEarlierBtn.addEventListener('click', function () {
      var isHidden = earlierRoles.hasAttribute('hidden');
      if (isHidden) {
        earlierRoles.removeAttribute('hidden');
        toggleEarlierBtn.setAttribute('aria-expanded', 'true');
        toggleEarlierBtn.textContent = 'Hide Earlier Roles';
      } else {
        earlierRoles.setAttribute('hidden', '');
        toggleEarlierBtn.setAttribute('aria-expanded', 'false');
        toggleEarlierBtn.textContent = 'Show Earlier Roles (2013 – 2016)';
      }
    });
  }

  // Copy Buttons
  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy');
      if (!value) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(
          function () {
            showToast('Copied: ' + value);
          },
          function () {
            showToast('Unable to copy automatically');
          }
        );
      } else {
        showToast(value);
      }
    });
  });

  // Contact Form -> mailto
  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var name = document.getElementById('sender-name').value.trim();
      var email = document.getElementById('sender-email').value.trim();
      var subject = document.getElementById('sender-subject').value.trim();
      var message = document.getElementById('sender-message').value.trim();

      var body = 'Name: ' + name + '\nEmail: ' + email + '\n\n' + message;
      var mailtoUrl =
        'mailto:alam.faiz3@gmail.com' +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      window.location.href = mailtoUrl;
      showToast('Opening your email client...');
    });
  }

  // Scroll Reveal Animation
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  // Active Nav Link on Scroll
  var sections = document.querySelectorAll('main section[id]');
  var navLinks = document.querySelectorAll('.site-nav .nav-link');

  function updateActiveNav() {
    var scrollY = window.scrollY + 120;
    var activeId = '';
    sections.forEach(function (sec) {
      if (scrollY >= sec.offsetTop) {
        activeId = sec.getAttribute('id');
      }
    });
    navLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      link.classList.toggle('active', href === '#' + activeId);
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  // Dynamic Year
  var yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Back to Top smooth scroll fix (avoids sticky header anchor trap)
  document.querySelectorAll('a[href="#top"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      setMenuOpen(false);
      var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: 0,
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
    });
  });

  // Profile Photo Fallback
  document.querySelectorAll('.profile-photo').forEach(function (img) {
    img.addEventListener('error', function () {
      img.style.display = 'none';
      if (img.nextElementSibling) {
        img.nextElementSibling.style.display = 'grid';
      }
    });
  });

  // CV Download Buttons -> Delegate to FaizCvGenerator
  document.querySelectorAll('[data-cv-download]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var format = btn.getAttribute('data-cv-download');
      var generator = window.FaizCvGenerator;
      if (!generator) {
        showToast('CV generator failed to load.');
        return;
      }

      if (format === 'pdf' || format === 'cv-pdf') {
        generator.downloadPdf();
        showToast('Downloading ATS CV (.pdf)...');
      } else if (format === 'docx' || format === 'cv-docx' || format === 'doc') {
        generator.downloadDocx();
        showToast('Downloading ATS CV (.docx)...');
      }
    });
  });
})();
