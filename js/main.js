(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {

    /* ---------- header scroll state + scroll progress + reveal ---------- */
    var header = document.getElementById('siteHeader');
    var progress = document.getElementById('scrollProgress');
    var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    var ticking = false;

    // Scroll-position based reveal check (rather than relying solely on
    // IntersectionObserver, which can skip entries during fast/programmatic
    // scrolling). Runs on the same throttled frame as everything else, so
    // content can never end up permanently stuck invisible.
    function checkReveals() {
      var vh = window.innerHeight;
      for (var i = 0; i < revealEls.length; i++) {
        var el = revealEls[i];
        if (el.__revealed) continue;
        var rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.94 && rect.bottom > 0) {
          el.classList.add('is-visible');
          el.__revealed = true;
        }
      }
    }

    function onScroll() {
      var scrollY = window.scrollY || window.pageYOffset;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? Math.min(scrollY / docHeight, 1) : 0;

      if (progress) {
        progress.style.transform = 'scaleX(' + pct + ')';
      }
      if (header) {
        var threshold = Math.max(window.innerHeight * 0.7, 320);
        if (scrollY > threshold) {
          header.classList.add('is-scrolled');
        } else {
          header.classList.remove('is-scrolled');
        }
      }
      checkReveals();
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(onScroll);
        ticking = true;
      }
    }, { passive: true });

    window.addEventListener('resize', function () {
      if (!ticking) {
        window.requestAnimationFrame(onScroll);
        ticking = true;
      }
    }, { passive: true });

    onScroll();

    // Safety net for landing directly on a URL fragment (e.g. a shared
    // link straight to #fri): the browser's jump-to-anchor doesn't always
    // fire enough scroll events for checkReveals() to have caught content
    // positioned above the target, so re-check shortly after load.
    if (window.location.hash) {
      window.setTimeout(onScroll, 350);
    }

    /* ---------- mobile nav toggle ---------- */
    var navToggle = document.getElementById('navToggle');
    var navLinks = document.getElementById('navLinks');

    if (navToggle && navLinks) {
      navToggle.addEventListener('click', function () {
        var isOpen = navLinks.classList.toggle('is-open');
        navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });

      navLinks.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          navLinks.classList.remove('is-open');
          navToggle.setAttribute('aria-expanded', 'false');
        });
      });
    }

    /* ---------- scroll cue ---------- */
    var scrollCue = document.getElementById('scrollCue');
    if (scrollCue) {
      scrollCue.addEventListener('click', function () {
        var target = document.querySelector('.preamble');
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
    }

    /* ---------- active day pill while scrolling the programme ---------- */
    var dayBlocks = document.querySelectorAll('.day-block');
    var dayNavLinks = document.querySelectorAll('.day-nav a');

    if ('IntersectionObserver' in window && dayBlocks.length && dayNavLinks.length) {
      var dayObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.getAttribute('id');
          dayNavLinks.forEach(function (l) { l.classList.remove('active'); });
          var match = document.querySelector('.day-nav a[href="#' + id + '"]');
          if (match) match.classList.add('active');
        });
      }, { rootMargin: '-45% 0px -45% 0px' });

      dayBlocks.forEach(function (block) { dayObserver.observe(block); });
    }

    /* ---------- countdown to assembly ---------- */
    var countdownEl = document.getElementById('countdown');
    if (countdownEl) {
      var start = new Date(2026, 8, 10, 18, 0, 0);  // Thu 10 Sept 2026, 18:00
      var end = new Date(2026, 8, 13, 12, 0, 0);    // Sun 13 Sept 2026, 12:00

      var updateCountdown = function () {
        var now = new Date();
        if (now < start) {
          var msPerDay = 1000 * 60 * 60 * 24;
          var diffDays = Math.ceil((start - now) / msPerDay);
          if (diffDays <= 0) {
            countdownEl.textContent = 'Assembly is today';
          } else if (diffDays === 1) {
            countdownEl.textContent = '1 day to assembly';
          } else {
            countdownEl.textContent = diffDays + ' days to assembly';
          }
        } else if (now >= start && now <= end) {
          countdownEl.textContent = 'The Tour is underway';
        } else {
          countdownEl.textContent = '';
        }
      };

      updateCountdown();
    }

  });
})();
