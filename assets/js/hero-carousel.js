/**
 * CC&A Abogados — Hero Carousel with Layered Architectural Zoom Transition
 * Inspired by Hoteles Único's layered curtain/frame zoom crossfade:
 * - Uses real `<img>` elements with `object-fit: cover` and per-slide `object-position`
 *   so photographs never stretch or crop awkwardly on any screen ratio.
 * - Crossfades through 5 staggered clip-path vertical panels plus concentric translucent
 *   zoom frames over the outgoing slide, followed by gentle Ken Burns breathing motion.
 * - Supports arrows, circular dots, touch swipe, keyboard navigation,
 *   pause-on-hover autoplay, rapid clicks, and prefers-reduced-motion.
 */
(function () {
  'use strict';

  var SLIDE_INTERVAL_MS = 6200;
  var TRANSITION_MS = 1150;
  var SHUTTER_COUNT = 5;

  function initHeroCarousel() {
    var root = document.getElementById('ccaHeroCarousel');
    if (!root) return;

    var slides = Array.prototype.slice.call(root.querySelectorAll('.cca-hero-slide'));
    var captions = Array.prototype.slice.call(root.querySelectorAll('.cca-hero-caption'));
    var dots = Array.prototype.slice.call(root.querySelectorAll('[data-hero-dot]'));
    var prevBtn = root.querySelector('[data-hero-prev]');
    var nextBtn = root.querySelector('[data-hero-next]');
    var shutterLayer = root.querySelector('.cca-hero-shutter');

    if (slides.length < 2) return;

    var prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var activeIndex = 0;
    var activeOutgoing = null;
    var activeIncoming = slides[0];
    var autoplayTimer = null;
    var transitionTimer = null;
    var isHovered = false;
    var isAnimating = false;
    var touchStartX = null;
    var touchStartY = null;

    // Build 5 distortion-free real-<img> curtain slices once
    var slices = [];
    if (shutterLayer && !prefersReducedMotion) {
      shutterLayer.innerHTML = '';
      for (var s = 0; s < SHUTTER_COUNT; s++) {
        var wrap = document.createElement('div');
        wrap.className = 'cca-hero-slice';
        var leftPct = (s * 100) / SHUTTER_COUNT;
        var rightPct = 100 - ((s + 1) * 100) / SHUTTER_COUNT;
        // Slight horizontal overlap prevents 1px sub-pixel seams on fractional DPR screens
        var clipLeft = Math.max(0, leftPct - 0.15).toFixed(3);
        var clipRight = Math.max(0, rightPct - 0.15).toFixed(3);
        wrap.style.clipPath = 'inset(0 ' + clipRight + '% 0 ' + clipLeft + '%)';
        wrap.style.webkitClipPath = wrap.style.clipPath;

        var sliceImg = document.createElement('img');
        sliceImg.alt = '';
        sliceImg.setAttribute('aria-hidden', 'true');
        sliceImg.draggable = false;
        wrap.appendChild(sliceImg);

        shutterLayer.appendChild(wrap);
        slices.push({ wrap: wrap, img: sliceImg });
      }
    }

    function updateDots(index) {
      dots.forEach(function (dot, i) {
        var isCurrent = i === index;
        if (isCurrent) {
          dot.classList.add('is-active');
          dot.setAttribute('aria-selected', 'true');
        } else {
          dot.classList.remove('is-active');
          dot.setAttribute('aria-selected', 'false');
        }
      });
    }

    function updateCaptions(index) {
      captions.forEach(function (cap, i) {
        if (i === index) {
          cap.classList.add('is-active');
          cap.setAttribute('aria-hidden', 'false');
        } else {
          cap.classList.remove('is-active');
          cap.setAttribute('aria-hidden', 'true');
        }
      });
    }

    function clearAutoplay() {
      if (autoplayTimer !== null) {
        window.clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    function resetAutoplay() {
      clearAutoplay();
      if (prefersReducedMotion || isHovered || document.hidden) return;
      autoplayTimer = window.setInterval(function () {
        if (!isHovered && !document.hidden && !isAnimating) {
          goToSlide(activeIndex + 1, 1);
        }
      }, SLIDE_INTERVAL_MS);
    }

    function settleTransition() {
      if (transitionTimer !== null) {
        window.clearTimeout(transitionTimer);
        transitionTimer = null;
      }
      slides.forEach(function (slide, idx) {
        slide.classList.remove('is-leaving', 'is-entering');
        if (idx === activeIndex) {
          slide.classList.add('is-active');
          slide.setAttribute('aria-hidden', 'false');
        } else {
          slide.classList.remove('is-active');
          slide.setAttribute('aria-hidden', 'true');
        }
      });
      root.classList.remove('is-transitioning');
      if (shutterLayer) {
        shutterLayer.classList.remove('is-running', 'dir-prev', 'dir-next');
      }
      slices.forEach(function (entry) {
        entry.wrap.style.transition = 'none';
        entry.wrap.style.opacity = '0';
      });
      activeOutgoing = null;
      activeIncoming = slides[activeIndex];
      isAnimating = false;
    }

    function goToSlide(targetIdx, explicitDir) {
      var total = slides.length;
      var nextIndex = ((targetIdx % total) + total) % total;
      if (nextIndex === activeIndex) return;

      // Allow snappy interruption when the user clicks rapidly
      if (isAnimating) {
        settleTransition();
      }

      var dir = explicitDir || (nextIndex > activeIndex ? 1 : -1);
      var outgoing = slides[activeIndex];
      var incoming = slides[nextIndex];
      var incomingImg = incoming.querySelector('img.cca-hero-fg') || incoming.querySelector('img');
      var imgSrc = incomingImg ? incomingImg.currentSrc || incomingImg.src : '';
      var imgPos = incomingImg && incomingImg.style.objectPosition
        ? incomingImg.style.objectPosition
        : 'center 25%';
      var isMobileViewport = (window.innerWidth || document.documentElement.clientWidth) < 768;
      var useContain = isMobileViewport && incoming.classList.contains('is-contain-mobile');

      activeIndex = nextIndex;
      activeOutgoing = outgoing;
      activeIncoming = incoming;
      updateDots(activeIndex);
      updateCaptions(activeIndex);

      if (prefersReducedMotion || !shutterLayer || !slices.length || !imgSrc) {
        settleTransition();
        resetAutoplay();
        return;
      }

      isAnimating = true;
      root.classList.add('is-transitioning');

      // Reset real-<img> curtain slices with exact incoming framing (zero distortion)
      var orderedSlices = dir > 0 ? slices : slices.slice().reverse();
      orderedSlices.forEach(function (entry, idx) {
        entry.img.src = imgSrc;
        entry.img.style.objectFit = useContain ? 'contain' : 'cover';
        entry.img.style.objectPosition = useContain ? 'center 22%' : imgPos;
        entry.img.style.padding = useContain ? '0 12px 132px' : '0';
        entry.img.style.boxSizing = 'border-box';
        entry.wrap.style.transition = 'none';
        entry.wrap.style.opacity = '0';
        entry.wrap.style.transform =
          'scale(1.09) translate3d(0, ' + (idx % 2 === 0 ? '-3.5%' : '3.5%') + ', 0)';
      });

      outgoing.classList.remove('is-active', 'is-entering');
      outgoing.classList.add('is-leaving');
      outgoing.setAttribute('aria-hidden', 'true');

      incoming.classList.remove('is-leaving');
      incoming.classList.add('is-entering', 'is-active');
      incoming.setAttribute('aria-hidden', 'false');

      shutterLayer.classList.remove('dir-prev', 'dir-next');
      shutterLayer.classList.add(dir > 0 ? 'dir-next' : 'dir-prev', 'is-running');

      // Force reflow so staggered curtain animation restarts cleanly on every slide change
      void shutterLayer.offsetWidth;

      orderedSlices.forEach(function (entry, idx) {
        var delayMs = idx * 70;
        entry.wrap.style.transition =
          'transform ' +
          (TRANSITION_MS - 200) +
          'ms cubic-bezier(0.22, 1, 0.36, 1) ' +
          delayMs +
          'ms, opacity 580ms ease ' +
          delayMs +
          'ms';
        entry.wrap.style.opacity = '0.96';
        entry.wrap.style.transform = 'scale(1) translate3d(0, 0, 0)';
      });

      transitionTimer = window.setTimeout(settleTransition, TRANSITION_MS + 180);
      resetAutoplay();
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goToSlide(activeIndex - 1, -1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goToSlide(activeIndex + 1, 1);
      });
    }

    dots.forEach(function (dot, idx) {
      dot.addEventListener('click', function () {
        goToSlide(idx, idx > activeIndex ? 1 : -1);
      });
    });

    root.addEventListener('mouseenter', function () {
      isHovered = true;
      clearAutoplay();
    });

    root.addEventListener('mouseleave', function () {
      isHovered = false;
      resetAutoplay();
    });

    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToSlide(activeIndex + 1, 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide(activeIndex - 1, -1);
      }
    });

    root.addEventListener(
      'touchstart',
      function (e) {
        if (!e.touches || !e.touches.length) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        isHovered = true;
        clearAutoplay();
      },
      { passive: true }
    );

    root.addEventListener(
      'touchend',
      function (e) {
        isHovered = false;
        if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) {
          resetAutoplay();
          return;
        }
        var dx = e.changedTouches[0].clientX - touchStartX;
        var dy = e.changedTouches[0].clientY - touchStartY;
        touchStartX = null;
        touchStartY = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          goToSlide(dx < 0 ? activeIndex + 1 : activeIndex - 1, dx < 0 ? 1 : -1);
        } else {
          resetAutoplay();
        }
      },
      { passive: true }
    );

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        clearAutoplay();
      } else {
        resetAutoplay();
      }
    });

    // Ensure clean initial state & warm cache for next photo
    slides.forEach(function (slide, idx) {
      if (idx === 0) {
        slide.classList.add('is-active');
        slide.setAttribute('aria-hidden', 'false');
      } else {
        slide.classList.remove('is-active');
        slide.setAttribute('aria-hidden', 'true');
      }
    });
    updateDots(0);
    updateCaptions(0);
    resetAutoplay();

    // Suppress unused variable linters cleanly
    void activeOutgoing;
    void activeIncoming;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeroCarousel);
  } else {
    initHeroCarousel();
  }
})();
